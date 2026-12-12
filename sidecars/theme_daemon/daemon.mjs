import { existsSync, watch } from 'node:fs';
import { pathToFileURL } from 'node:url';
import {
  isPluginEnabledInHostConfig,
  loadCustomCss,
  loadThemeConfig,
  resolvePaths,
  resolveWallpaperDataUri,
} from '../../src/config.mjs';
import {
  CdpSession,
  listEligiblePages,
  readDevToolsPort,
  resolveDevToolsPortCandidates,
} from '../../src/cdp-transport.mjs';
import { buildApplyExpression, buildThemeBundle, REMOVE_EXPRESSION } from '../../src/theme-css.mjs';

export class ThemeDaemon {
  constructor({
    paths = resolvePaths(),
    readPort = () => readDevToolsPort(resolveDevToolsPortCandidates()),
    listPages = listEligiblePages,
    connectSession = wsUrl => CdpSession.connect(wsUrl),
    pollIntervalMs = 2500,
    debounceMs = 150,
  } = {}) {
    this.paths = paths;
    this.readPort = readPort;
    this.listPages = listPages;
    this.connectSession = connectSession;
    this.pollIntervalMs = pollIntervalMs;
    this.debounceMs = debounceMs;

    this.sessions = new Map(); // pageId -> { session, wsUrl, newDocId, hash }
    this.watchers = [];
    this.pollTimer = null;
    this.debounceTimer = null;
    this.stopped = false;
    this.syncInFlight = null;
    this.cachedBundle = null;
    this.cachedSignature = '';
  }

  buildCurrentBundle() {
    const cfg = loadThemeConfig(this.paths);
    const customCss = loadCustomCss(this.paths);
    const isDark = cfg.themeMode === 'dark';
    const wpUri = resolveWallpaperDataUri(cfg, this.paths, isDark);
    const sig = JSON.stringify({ cfg, customCss, hasWp: Boolean(wpUri), wpLen: wpUri.length });
    if (sig === this.cachedSignature && this.cachedBundle) {
      return this.cachedBundle;
    }
    const bundle = buildThemeBundle(cfg, { customCss, wallpaperDataUri: wpUri });
    this.cachedSignature = sig;
    this.cachedBundle = bundle;
    return bundle;
  }

  async ensureEntry(page) {
    const existing = this.sessions.get(page.id);
    if (existing && !existing.session.closed && existing.wsUrl === page.webSocketDebuggerUrl) {
      return existing;
    }
    if (existing) {
      existing.session.close();
      this.sessions.delete(page.id);
    }
    const session = await this.connectSession(page.webSocketDebuggerUrl);
    await session.send('Page.enable').catch(() => {});
    const entry = { session, wsUrl: page.webSocketDebuggerUrl, newDocId: null, hash: '' };
    this.sessions.set(page.id, entry);
    return entry;
  }

  async removeFromAll() {
    const tasks = [];
    for (const [id, entry] of this.sessions.entries()) {
      tasks.push((async () => {
        try {
          if (entry.newDocId) {
            await entry.session.send('Page.removeScriptToEvaluateOnNewDocument', {
              identifier: entry.newDocId,
            }).catch(() => {});
            entry.newDocId = null;
          }
          await entry.session.evaluate(REMOVE_EXPRESSION).catch(() => {});
          entry.hash = '';
        } finally {
          entry.session.close();
          this.sessions.delete(id);
        }
      })());
    }
    await Promise.allSettled(tasks);
  }

  async syncOnce() {
    if (this.stopped) return { ok: false, reason: 'stopped' };
    if (this.syncInFlight) return this.syncInFlight;

    this.syncInFlight = (async () => {
      try {
        if (!isPluginEnabledInHostConfig(this.paths.hostConfigFile)) {
          await this.removeFromAll();
          return { ok: true, enabled: false, attached: 0 };
        }

        const { port } = this.readPort();
        if (!port) return { ok: true, enabled: true, port: 0, attached: 0 };

        const pages = await this.listPages(port).catch(() => []);
        const activeIds = new Set(pages.map(p => p.id));
        for (const [id, entry] of this.sessions.entries()) {
          if (!activeIds.has(id) || entry.session.closed) {
            entry.session.close();
            this.sessions.delete(id);
          }
        }

        if (!pages.length) return { ok: true, enabled: true, port, attached: 0 };

        const bundle = this.buildCurrentBundle();
        const applyExpr = buildApplyExpression(bundle);
        let appliedCount = 0;

        for (const page of pages) {
          try {
            const entry = await this.ensureEntry(page);
            if (entry.hash !== bundle.hash) {
              if (entry.newDocId) {
                await entry.session.send('Page.removeScriptToEvaluateOnNewDocument', {
                  identifier: entry.newDocId,
                }).catch(() => {});
                entry.newDocId = null;
              }
              const added = await entry.session.send('Page.addScriptToEvaluateOnNewDocument', {
                source: applyExpr,
              }).catch(() => null);
              if (added?.identifier) entry.newDocId = added.identifier;
              entry.hash = bundle.hash;
            }
            await entry.session.evaluate(applyExpr);
            appliedCount += 1;
          } catch {
            const stale = this.sessions.get(page.id);
            if (stale) {
              stale.session.close();
              this.sessions.delete(page.id);
            }
          }
        }

        return { ok: true, enabled: true, port, attached: appliedCount, hash: bundle.hash };
      } finally {
        this.syncInFlight = null;
      }
    })();

    return this.syncInFlight;
  }

  scheduleSync() {
    if (this.stopped) return;
    clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => {
      void this.syncOnce();
    }, this.debounceMs);
  }

  startWatchers() {
    const watchTarget = dir => {
      if (!existsSync(dir)) return;
      try {
        const w = watch(dir, { persistent: false }, () => this.scheduleSync());
        w.on('error', () => {});
        this.watchers.push(w);
      } catch {}
    };
    watchTarget(this.paths.userThemeDir);
    watchTarget(this.paths.geminiConfigDir);
  }

  start() {
    this.stopped = false;
    this.startWatchers();
    this.pollTimer = setInterval(() => {
      void this.syncOnce();
    }, this.pollIntervalMs);
    void this.syncOnce();
  }

  async stop({ cleanupDom = true } = {}) {
    if (this.stopped) return;
    this.stopped = true;
    clearTimeout(this.debounceTimer);
    clearInterval(this.pollTimer);
    for (const w of this.watchers) {
      try { w.close(); } catch {}
    }
    this.watchers = [];
    if (cleanupDom) {
      await this.removeFromAll();
    } else {
      for (const entry of this.sessions.values()) entry.session.close();
      this.sessions.clear();
    }
  }
}

function isMainEntry() {
  if (!process.argv[1]) return false;
  return import.meta.url === pathToFileURL(process.argv[1]).href;
}

if (isMainEntry()) {
  const daemon = new ThemeDaemon();
  daemon.start();

  const shutdown = async () => {
    await daemon.stop({ cleanupDom: true });
    process.exit(0);
  };
  process.on('SIGTERM', () => void shutdown());
  process.on('SIGINT', () => void shutdown());
  process.on('SIGHUP', () => void shutdown());
}
