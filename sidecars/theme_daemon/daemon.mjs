import {
  existsSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  unlinkSync,
  watch,
  writeFileSync,
} from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  isPluginEnabledInHostConfig,
  loadCustomCss,
  loadThemeConfigWithStatus,
  resolvePaths,
  resolveWallpaperDataUri,
} from '../../src/config.mjs';
import {
  CdpClient,
  discoverDebugPort,
  fetchDebugTargets,
  resolveDevToolsPortPaths,
} from '../../src/cdp-transport.mjs';
import { buildApplyExpression, buildThemeBundle, REMOVE_EXPRESSION } from '../../src/theme-css.mjs';

const HASH_PROBE_EXPR = 'document.documentElement?.dataset?.agyPureThemeHash || ""';

export function createLogger(stream = process.stdout, errStream = process.stderr) {
  const fmt = (level, msg) => `[${new Date().toISOString()}] [agy-pure-theme] [${level}] ${msg}\n`;
  return {
    info(msg) { try { stream.write(fmt('INFO', msg)); } catch {} },
    warn(msg) { try { errStream.write(fmt('WARN', msg)); } catch {} },
    error(msg) { try { errStream.write(fmt('ERROR', msg)); } catch {} },
  };
}

function isPidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return err?.code === 'EPERM';
  }
}

export class ThemeDaemon {
  constructor({
    paths = resolvePaths(),
    readPort = () => discoverDebugPort(resolveDevToolsPortPaths()),
    listPages = fetchDebugTargets,
    connectSession = wsUrl => CdpClient.connect(wsUrl),
    pollIntervalMs = 8000,
    debounceMs = 30,
    logger = createLogger(),
    usePidLock = true,
  } = {}) {
    this.paths = paths;
    this.readPort = readPort;
    this.listPages = listPages;
    this.connectSession = connectSession;
    this.pollIntervalMs = pollIntervalMs;
    this.debounceMs = debounceMs;
    this.logger = logger;
    this.usePidLock = usePidLock;

    this.sessions = new Map(); // pageId -> { session, wsUrl, newDocId, hash }
    this.watchers = [];
    this.pollTimer = null;
    this.debounceTimer = null;
    this.stopped = false;
    this.syncInFlight = null;
    this.cachedBundle = null;
    this.cachedApplyExpr = '';
    this.cachedSignature = '';
    this.lastConfigErrorMsg = '';
    this.lastWallpaperErrorMsg = '';
    this.ownsPidLock = false;
  }

  acquirePidLock() {
    if (!this.usePidLock || !this.paths.pidLockFile) return true;
    try {
      if (existsSync(this.paths.pidLockFile)) {
        const existing = JSON.parse(readFileSync(this.paths.pidLockFile, 'utf8'));
        if (existing?.pid && existing.pid !== process.pid && isPidAlive(existing.pid)) {
          this.logger.warn(`Existing theme_daemon detected (pid=${existing.pid}); taking over lock`);
        }
      }
      mkdirSync(dirname(this.paths.pidLockFile), { recursive: true });
      writeFileSync(
        this.paths.pidLockFile,
        JSON.stringify({ pid: process.pid, script: 'theme_daemon', startedAt: new Date().toISOString() }),
        'utf8',
      );
      this.ownsPidLock = true;
      return true;
    } catch (err) {
      this.logger.warn(`Failed acquiring PID lock: ${err?.message || err}`);
      return false;
    }
  }

  releasePidLock() {
    if (!this.ownsPidLock || !this.paths.pidLockFile) return;
    this.ownsPidLock = false;
    try {
      if (existsSync(this.paths.pidLockFile)) {
        const existing = JSON.parse(readFileSync(this.paths.pidLockFile, 'utf8'));
        if (existing?.pid === process.pid) {
          unlinkSync(this.paths.pidLockFile);
        }
      }
    } catch {}
  }

  buildCurrentBundle() {
    const { config: cfg, parseError } = loadThemeConfigWithStatus(this.paths);
    if (parseError) {
      const msg = parseError.message || String(parseError);
      if (msg !== this.lastConfigErrorMsg) {
        this.lastConfigErrorMsg = msg;
        this.logger.error(`config.json parse error (falling back to defaults): ${msg}`);
      }
    } else {
      this.lastConfigErrorMsg = '';
    }

    const customCss = loadCustomCss(this.paths);
    let wpErr = '';
    const onWpError = reason => { wpErr = reason; };

    let wallpaperLightUri = '';
    let wallpaperDarkUri = '';
    if (cfg.themeMode === 'system') {
      wallpaperLightUri = resolveWallpaperDataUri(cfg, this.paths, false, { onError: onWpError });
      wallpaperDarkUri = resolveWallpaperDataUri(cfg, this.paths, true, { onError: onWpError });
    } else {
      const isDark = cfg.themeMode === 'dark';
      const uri = resolveWallpaperDataUri(cfg, this.paths, isDark, { onError: onWpError });
      wallpaperLightUri = isDark ? '' : uri;
      wallpaperDarkUri = isDark ? uri : '';
    }

    if (wpErr) {
      if (wpErr !== this.lastWallpaperErrorMsg) {
        this.lastWallpaperErrorMsg = wpErr;
        this.logger.warn(`Wallpaper load warning: ${wpErr}`);
      }
    } else {
      this.lastWallpaperErrorMsg = '';
    }

    const sig = JSON.stringify({
      cfg,
      customCss,
      lightLen: wallpaperLightUri.length,
      darkLen: wallpaperDarkUri.length,
      lightHead: wallpaperLightUri.slice(0, 64),
      darkHead: wallpaperDarkUri.slice(0, 64),
    });

    if (sig === this.cachedSignature && this.cachedBundle) {
      return { bundle: this.cachedBundle, applyExpr: this.cachedApplyExpr, changed: false };
    }

    const bundle = buildThemeBundle(cfg, {
      customCss,
      wallpaperLightUri,
      wallpaperDarkUri,
    });
    const applyExpr = buildApplyExpression(bundle);
    const changed = Boolean(this.cachedSignature);
    this.cachedSignature = sig;
    this.cachedBundle = bundle;
    this.cachedApplyExpr = applyExpr;
    if (changed) {
      this.logger.info(`Theme config hot-reloaded (preset=${cfg.preset}, mode=${cfg.themeMode}, hash=${bundle.hash})`);
    }
    return { bundle, applyExpr, changed };
  }

  async ensureEntry(page) {
    const existing = this.sessions.get(page.id);
    if (existing && !existing.session.closed && existing.wsUrl === page.webSocketDebuggerUrl) {
      return { entry: existing, isNew: false };
    }
    if (existing) {
      existing.session.close();
      this.sessions.delete(page.id);
    }
    const session = await this.connectSession(page.webSocketDebuggerUrl);
    await session.send('Page.enable').catch(() => {});
    const entry = { session, wsUrl: page.webSocketDebuggerUrl, newDocId: null, hash: '' };

    const handleNavigation = () => {
      if (!this.stopped) this.scheduleSync(page.id);
    };
    session.onEvent?.('Page.domContentEventFired', handleNavigation);
    session.onEvent?.('Page.loadEventFired', handleNavigation);

    this.sessions.set(page.id, entry);
    this.logger.info(`Attached CDP target ${page.id} (${page.title || page.url})`);
    return { entry, isNew: true };
  }

  async removeFromAll() {
    if (this.sessions.size === 0) return;
    const count = this.sessions.size;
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
    this.logger.info(`Cleaned injected DOM across ${count} target(s)`);
  }

  async syncOnce({ forcePageId = null } = {}) {
    if (this.stopped) return { ok: false, reason: 'stopped' };
    if (this.syncInFlight) return this.syncInFlight;

    this.syncInFlight = (async () => {
      try {
        if (!isPluginEnabledInHostConfig(this.paths.hostConfigFile, this.paths.pluginInstallDir)) {
          if (this.sessions.size > 0) {
            this.logger.info('Plugin/Sidecar disabled or uninstalled in host config; cleaning up');
            await this.removeFromAll();
          }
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
            this.logger.info(`Detached closed/stale CDP target ${id}`);
          }
        }

        if (!pages.length) return { ok: true, enabled: true, port, attached: 0 };

        const { bundle, applyExpr } = this.buildCurrentBundle();
        let attachedCount = 0;
        let injectedCount = 0;

        for (const page of pages) {
          try {
            const { entry, isNew } = await this.ensureEntry(page);
            const hashChanged = entry.hash !== bundle.hash;
            let needsEvaluate = isNew || hashChanged || forcePageId === page.id;

            if (hashChanged) {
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
            } else if (!needsEvaluate) {
              // Lightweight hash probe: never resend full CSS/wallpaper string when DOM matches
              const domHash = await entry.session.evaluate(HASH_PROBE_EXPR);
              if (domHash !== bundle.hash) {
                needsEvaluate = true;
              }
            }

            if (needsEvaluate) {
              await entry.session.evaluate(applyExpr);
              injectedCount += 1;
            }
            attachedCount += 1;
          } catch (err) {
            this.logger.warn(`Failed syncing target ${page.id}: ${err?.message || err}`);
            const stale = this.sessions.get(page.id);
            if (stale) {
              stale.session.close();
              this.sessions.delete(page.id);
            }
          }
        }

        return { ok: true, enabled: true, port, attached: attachedCount, injected: injectedCount, hash: bundle.hash };
      } finally {
        this.syncInFlight = null;
      }
    })();

    return this.syncInFlight;
  }

  scheduleSync(forcePageId = null) {
    if (this.stopped) return;
    clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => {
      void this.syncOnce({ forcePageId });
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
    watchTarget(this.paths.wallpapersDir);
    watchTarget(this.paths.geminiConfigDir);
  }

  start() {
    this.stopped = false;
    this.acquirePidLock();
    this.logger.info(`ThemeDaemon started (pid=${process.pid}, poll=${this.pollIntervalMs}ms)`);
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
    this.releasePidLock();
    this.logger.info('ThemeDaemon stopped');
  }
}

export function isMainEntry(argv1 = process.argv[1], metaUrl = import.meta.url) {
  if (!argv1) return false;
  try {
    const a = realpathSync(resolve(argv1));
    const b = realpathSync(fileURLToPath(metaUrl));
    return process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b;
  } catch {
    return false;
  }
}

if (isMainEntry()) {
  const daemon = new ThemeDaemon();
  daemon.start();

  const shutdown = async signal => {
    daemon.logger.info(`Received ${signal}; shutting down`);
    await daemon.stop({ cleanupDom: true });
    process.exit(0);
  };
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGHUP', () => void shutdown('SIGHUP'));
}
