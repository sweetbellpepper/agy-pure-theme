import {
  existsSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  unlinkSync,
  watch,
} from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BINDING_NAME,
  CURATED_MONO_FONTS,
  CURATED_UI_FONTS,
  DEFAULT_RAW_CONFIG,
  deleteUserCustomTheme,
  deleteWallpaper,
  getDecorCatalog,
  getPatternCatalog,
  getPresetCatalog,
  isPluginEnabledInHostConfig,
  listWallpapers,
  loadCustomCss,
  loadRawConfig,
  loadThemeConfigWithStatus,
  patchRawConfig,
  QUICK_ACCENTS,
  resolvePaths,
  resolveWallpaperDataUri,
  saveCustomCss,
  saveRawConfig,
  saveUploadedWallpaper,
  saveUserCustomTheme,
  writeJsonAtomic,
} from '../../src/config.mjs';
import {
  CdpClient,
  discoverDevToolsPort,
  fetchAttachablePages,
  locateDevToolsPortFiles,
} from '../../src/cdp-transport.mjs';
import {
  buildApplyExpression,
  buildThemeBundle,
  REMOVE_EXPRESSION,
  resolveDrawerGlassVariants,
} from '../../src/theme-css.mjs';
import {
  buildDrawerExpression,
  buildDrawerStatePushExpression,
  DRAWER_HOST_ID,
} from '../../src/drawer-ui.mjs';

const MAX_BINDING_PAYLOAD_BYTES = 16 * 1024 * 1024;

const ALLOWED_RPC_ACTIONS = Object.freeze(
  new Set([
    'getState',
    'patchConfig',
    'resetConfig',
    'saveCustomTheme',
    'deleteCustomTheme',
    'listWallpapers',
    'uploadWallpaper',
    'deleteWallpaper',
    'saveCustomCss',
  ]),
);

const STATE_PROBE_EXPR = `(() => ({ hash: document.documentElement?.dataset?.agyPureThemeHash || "", wpHash: document.documentElement?.dataset?.agyPureThemeWpHash || "", drawer: Boolean(!document.body || document.getElementById(${JSON.stringify(DRAWER_HOST_ID)})?.getAttribute?.("data-agy-drawer-ver") === "4.5.0") }))()`;

export function createLogger({ silent = false, out = process.stdout, err = process.stderr } = {}) {
  if (silent) {
    return {
      info() {},
      warn() {},
      error() {},
    };
  }
  const line = (level, msg) => `[agy-pure-theme ${new Date().toISOString()}] [${level}] ${msg}\n`;
  return {
    info(msg) {
      try { out.write(line('INFO', msg)); } catch {}
    },
    warn(msg) {
      try { err.write(line('WARN', msg)); } catch {}
    },
    error(msg) {
      try { err.write(line('ERROR', msg)); } catch {}
    },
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
    pluginInstallDir = paths.pluginInstallDir,
    readPort = () => discoverDevToolsPort(locateDevToolsPortFiles()),
    listPages = fetchAttachablePages,
    connectSession = wsUrl => CdpClient.connect(wsUrl),
    pollIntervalMs = 8000,
    debounceMs = 40,
    logger = createLogger(),
    silent = false,
    usePidLock = true,
  } = {}) {
    this.paths = paths;
    this.pluginInstallDir = pluginInstallDir;
    this.readPort = readPort;
    this.listPages = listPages;
    this.connectSession = connectSession;
    this.pollIntervalMs = pollIntervalMs;
    this.debounceMs = debounceMs;
    this.logger = silent ? createLogger({ silent: true }) : logger;
    this.usePidLock = usePidLock;

    this.sessions = new Map();
    this.watchers = [];
    this.watchedDirs = new Set();
    this.pollTimer = null;
    this.debounceTimer = null;
    this.stopped = false;
    this.syncInFlight = null;
    this.resyncRequested = false;
    this.pendingForcePageId = null;
    this.suppressWatchUntil = 0;

    this.cachedSignature = '';
    this.cachedBundle = null;
    this.cachedConfig = null;
    this.cachedApplyExpr = '';
    this.cachedApplyExprLight = '';
    this.lastConfigErrorMsg = '';
    this.lastWallpaperErrorMsg = '';
    this.ownsPidLock = false;
  }

  acquirePidLock() {
    if (!this.usePidLock || !this.paths.pidFile) return true;
    try {
      if (existsSync(this.paths.pidFile)) {
        const existing = JSON.parse(readFileSync(this.paths.pidFile, 'utf8'));
        if (existing?.pid && existing.pid !== process.pid && isPidAlive(existing.pid)) {
          this.logger.warn(`Existing theme_daemon detected (pid=${existing.pid}); replacing PID lock`);
        }
      }
      writeJsonAtomic(this.paths.pidFile, {
        pid: process.pid,
        startedAt: new Date().toISOString(),
        script: fileURLToPath(import.meta.url),
      });
      this.ownsPidLock = true;
      return true;
    } catch (err) {
      this.logger.warn(`Failed acquiring PID lock: ${err?.message || err}`);
      return false;
    }
  }

  releasePidLock() {
    if (!this.ownsPidLock || !this.paths.pidFile) return;
    this.ownsPidLock = false;
    try {
      if (existsSync(this.paths.pidFile)) {
        const existing = JSON.parse(readFileSync(this.paths.pidFile, 'utf8'));
        if (existing?.pid === process.pid) {
          unlinkSync(this.paths.pidFile);
        }
      }
    } catch {}
  }

  buildDrawerDeltaState(configOverride = null, customCssOverride = null) {
    const config = configOverride || loadThemeConfigWithStatus(this.paths).config;
    const customCss = typeof customCssOverride === 'string' ? customCssOverride : loadCustomCss(this.paths);
    const hasWallpaper = !config.paused && config.wallpaper === 'custom' && Boolean(config.wallpaperPath);
    return {
      config,
      wallpapers: listWallpapers(this.paths),
      customCss,
      hasWallpaper,
      drawerGlass: resolveDrawerGlassVariants(config, { hasWallpaper }),
    };
  }

  buildDrawerState(configOverride = null, customCssOverride = null) {
    const delta = this.buildDrawerDeltaState(configOverride, customCssOverride);
    return {
      ...delta,
      presets: getPresetCatalog(),
      patterns: getPatternCatalog(),
      decorPacks: getDecorCatalog(),
      quickAccents: QUICK_ACCENTS,
      uiFonts: CURATED_UI_FONTS,
      monoFonts: CURATED_MONO_FONTS,
    };
  }

  buildCurrentBundle() {
    const { config, parseError } = loadThemeConfigWithStatus(this.paths);
    if (parseError) {
      const msg = parseError.message || String(parseError);
      if (msg !== this.lastConfigErrorMsg) {
        this.lastConfigErrorMsg = msg;
        this.logger.error(`config.json parse error (using safe defaults): ${msg}`);
      }
    } else {
      this.lastConfigErrorMsg = '';
    }

    const customCss = loadCustomCss(this.paths);
    let wpErr = '';
    let wallpaperDataUri = '';
    if (!config.paused && config.wallpaper === 'custom') {
      wallpaperDataUri = resolveWallpaperDataUri(config, this.paths, {
        onError: reason => { wpErr = reason; },
      });
    }
    if (wpErr) {
      if (wpErr !== this.lastWallpaperErrorMsg) {
        this.lastWallpaperErrorMsg = wpErr;
        this.logger.warn(`Wallpaper warning: ${wpErr}`);
      }
    } else {
      this.lastWallpaperErrorMsg = '';
    }

    const drawerDelta = this.buildDrawerDeltaState(config, customCss);
    const drawerStateSig = JSON.stringify({
      config: drawerDelta.config,
      wallpapers: drawerDelta.wallpapers,
      customCss: drawerDelta.customCss,
    });

    const bundleSig = JSON.stringify({
      config,
      customCss,
      wallpapers: drawerDelta.wallpapers,
      wpLen: wallpaperDataUri.length,
      wpTail: wallpaperDataUri.slice(-32),
    });

    if (bundleSig === this.cachedSignature && this.cachedBundle) {
      return {
        config,
        bundle: this.cachedBundle,
        applyExpr: this.cachedApplyExpr,
        applyExprLight: this.cachedApplyExprLight,
        drawerDelta,
        drawerStateSig,
        changed: false,
      };
    }

    const bundle = buildThemeBundle(config, {
      customCss,
      wallpaperDataUri,
      activeOnly: config.themeMode !== 'system',
    });
    const applyExpr = buildApplyExpression(bundle);
    const applyExprLight = bundle.wallpaperDataUri
      ? buildApplyExpression(bundle, { omitWallpaperData: true })
      : applyExpr;
    const changed = Boolean(this.cachedSignature);

    this.cachedSignature = bundleSig;
    this.cachedConfig = config;
    this.cachedBundle = bundle;
    this.cachedApplyExpr = applyExpr;
    this.cachedApplyExprLight = applyExprLight;

    if (changed) {
      this.logger.info(
        `Theme updated (preset=${config.preset}, mode=${config.themeMode}, pattern=${config.canvasPattern}, decor=${config.decorPack}, wallpaper=${config.wallpaper}, paused=${config.paused}, hash=${bundle.hash})`,
      );
    }

    return {
      config,
      bundle,
      applyExpr,
      applyExprLight,
      drawerDelta,
      drawerStateSig,
      changed,
    };
  }

  isTrustedExecutionContext(entry, executionContextId) {
    if (!Number.isInteger(executionContextId)) return false;
    const ctx = entry.contexts.get(executionContextId);
    if (entry.mainFrameId) {
      return Boolean(ctx && ctx.isDefault && ctx.frameId === entry.mainFrameId);
    }
    if (entry.contexts.size > 0) {
      return Boolean(ctx && ctx.isDefault);
    }
    return false;
  }

  async executeRpcAction(action, payload, callerPageId = null) {
    if (!ALLOWED_RPC_ACTIONS.has(action)) {
      return { ok: false, error: `Action not allowed: ${action}` };
    }

    if (action === 'getState') {
      return { ok: true, state: this.buildDrawerState() };
    }

    if (action === 'listWallpapers') {
      const wallpapers = listWallpapers(this.paths);
      return { ok: true, wallpapers, state: this.buildDrawerDeltaState() };
    }

    if (action === 'patchConfig') {
      if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
        return { ok: false, error: 'patchConfig payload must be an object' };
      }
      const nextRaw = patchRawConfig(loadRawConfig(this.paths), payload);
      this.suppressWatchUntil = Date.now() + 250;
      saveRawConfig(this.paths, nextRaw);
      await this.syncOnce({ skipDrawerPushPageId: callerPageId });
      return { ok: true, state: this.buildDrawerDeltaState() };
    }

    if (action === 'resetConfig') {
      const currentRaw = loadRawConfig(this.paths);
      const nextRaw = { ...DEFAULT_RAW_CONFIG };
      if (Array.isArray(currentRaw.savedThemes) && currentRaw.savedThemes.length > 0) {
        nextRaw.savedThemes = currentRaw.savedThemes;
      }
      if (currentRaw.uiLanguage === 'en') {
        nextRaw.uiLanguage = 'en';
      }
      this.suppressWatchUntil = Date.now() + 250;
      saveRawConfig(this.paths, nextRaw);
      await this.syncOnce({ skipDrawerPushPageId: callerPageId });
      return { ok: true, state: this.buildDrawerDeltaState() };
    }

    if (action === 'saveCustomTheme') {
      const name = typeof payload?.name === 'string' ? payload.name : '';
      const { raw, saved } = saveUserCustomTheme(loadRawConfig(this.paths), { name });
      this.suppressWatchUntil = Date.now() + 250;
      saveRawConfig(this.paths, raw);
      await this.syncOnce({ skipDrawerPushPageId: callerPageId });
      return { ok: true, saved, state: this.buildDrawerDeltaState() };
    }

    if (action === 'deleteCustomTheme') {
      const id = typeof payload?.id === 'string' ? payload.id : '';
      const { raw, deleted } = deleteUserCustomTheme(loadRawConfig(this.paths), id);
      this.suppressWatchUntil = Date.now() + 250;
      saveRawConfig(this.paths, raw);
      await this.syncOnce({ skipDrawerPushPageId: callerPageId });
      return { ok: true, deleted, state: this.buildDrawerDeltaState() };
    }

    if (action === 'uploadWallpaper') {
      const dataUri = typeof payload?.dataUri === 'string'
        ? payload.dataUri
        : typeof payload?.dataUrl === 'string'
          ? payload.dataUrl
          : '';
      if (!dataUri || Buffer.byteLength(dataUri, 'utf8') > MAX_BINDING_PAYLOAD_BYTES) {
        return { ok: false, error: 'Image exceeds 10 MB limit' };
      }
      const filename = payload?.filename || payload?.name || 'wallpaper';
      const thumbDataUri = typeof payload?.thumbDataUri === 'string' ? payload.thumbDataUri : '';
      this.suppressWatchUntil = Date.now() + 300;
      const saved = saveUploadedWallpaper(this.paths, { filename, dataUri, thumbDataUri });
      this.ensureWatchDir(this.paths.wallpapersDir, true);
      const nextRaw = patchRawConfig(loadRawConfig(this.paths), {
        wallpaper: 'custom',
        wallpaperPath: saved.filename,
        paused: false,
      });
      saveRawConfig(this.paths, nextRaw);
      await this.syncOnce({ skipDrawerPushPageId: callerPageId });
      return { ok: true, filename: saved.filename, state: this.buildDrawerDeltaState() };
    }

    if (action === 'deleteWallpaper') {
      const filename = typeof payload?.filename === 'string'
        ? payload.filename
        : typeof payload?.name === 'string'
          ? payload.name
          : '';
      this.suppressWatchUntil = Date.now() + 250;
      const result = deleteWallpaper(this.paths, filename);
      const currentRaw = loadRawConfig(this.paths);
      const currentWp = String(currentRaw.wallpaperPath || '');
      const sameFile =
        process.platform === 'win32'
          ? currentWp.toLowerCase() === filename.toLowerCase()
          : currentWp === filename;
      if (result.deleted && sameFile) {
        const nextRaw = patchRawConfig(currentRaw, { wallpaper: 'none', wallpaperPath: '' });
        saveRawConfig(this.paths, nextRaw);
      }
      await this.syncOnce({ skipDrawerPushPageId: callerPageId });
      return { ok: true, deleted: result.deleted, state: this.buildDrawerDeltaState() };
    }

    if (action === 'saveCustomCss') {
      const rawCss = typeof payload?.css === 'string' ? payload.css : '';
      this.suppressWatchUntil = Date.now() + 250;
      const saved = saveCustomCss(this.paths, rawCss);
      await this.syncOnce({ skipDrawerPushPageId: callerPageId });
      return { ok: true, bytes: saved.bytes, state: this.buildDrawerDeltaState() };
    }

    return { ok: false, error: `Unhandled action: ${action}` };
  }

  async handleBindingCalled(entry, params) {
    if (!params || params.name !== BINDING_NAME) return;

    if (!this.isTrustedExecutionContext(entry, params.executionContextId)) {
      this.logger.warn(
        `Rejected ${BINDING_NAME} call from untrusted executionContextId=${params.executionContextId}`,
      );
      return;
    }

    const rawPayload = params.payload;
    if (
      typeof rawPayload !== 'string'
      || Buffer.byteLength(rawPayload, 'utf8') > MAX_BINDING_PAYLOAD_BYTES
    ) {
      this.logger.warn(`Rejected oversized or invalid ${BINDING_NAME} payload`);
      return;
    }

    let request;
    try {
      request = JSON.parse(rawPayload);
    } catch {
      this.logger.warn(`Rejected malformed JSON in ${BINDING_NAME}`);
      return;
    }

    const id = typeof request?.id === 'string' && request.id.length <= 128 ? request.id : '';
    const action = typeof request?.action === 'string' ? request.action : '';
    const payload = request?.payload;

    let response;
    try {
      response = await this.executeRpcAction(action, payload, entry?.pageId || null);
    } catch (err) {
      response = { ok: false, error: err?.message || String(err) };
      this.logger.warn(`RPC action "${action}" failed: ${response.error}`);
    }

    if (id && !entry.session.closed) {
      const resolveExpr = `window.__agyPureThemeResolve?.(${JSON.stringify(id)}, ${JSON.stringify(response)})`;
      await entry.session.evaluate(resolveExpr).catch(() => {});
    }
  }

  async ensureEntry(page) {
    const existing = this.sessions.get(page.id);
    if (existing && !existing.session.closed && existing.wsUrl === page.webSocketDebuggerUrl) {
      return { entry: existing, isNew: false };
    }
    if (existing) {
      clearTimeout(existing.newDocTimer);
      existing.newDocTimer = null;
      existing.session.close();
      this.sessions.delete(page.id);
    }

    const session = await this.connectSession(page.webSocketDebuggerUrl);
    const entry = {
      pageId: page.id,
      session,
      wsUrl: page.webSocketDebuggerUrl,
      mainFrameId: null,
      contexts: new Map(),
      newDocId: null,
      newDocHash: '',
      newDocTimer: null,
      hash: '',
      wallpaperHash: '',
      drawerMounted: false,
      drawerStateSig: '',
    };

    const register = (eventName, fn) => {
      if (typeof session.on === 'function') session.on(eventName, fn);
      else if (typeof session.onEvent === 'function') session.onEvent(eventName, fn);
    };

    register('Runtime.executionContextCreated', params => {
      const ctx = params?.context;
      if (ctx && Number.isInteger(ctx.id)) {
        const aux = ctx.auxData || {};
        entry.contexts.set(ctx.id, {
          frameId: typeof aux.frameId === 'string' ? aux.frameId : null,
          isDefault: aux.isDefault === true,
        });
      }
    });

    register('Runtime.executionContextDestroyed', params => {
      if (Number.isInteger(params?.executionContextId)) {
        entry.contexts.delete(params.executionContextId);
      }
    });

    register('Runtime.executionContextsCleared', () => {
      entry.contexts.clear();
      entry.drawerMounted = false;
      entry.wallpaperHash = '';
    });

    register('Runtime.bindingCalled', params => {
      void this.handleBindingCalled(entry, params);
    });

    register('Page.frameNavigated', params => {
      const frame = params?.frame;
      if (frame && !frame.parentId && typeof frame.id === 'string') {
        entry.mainFrameId = frame.id;
        entry.drawerMounted = false;
        entry.wallpaperHash = '';
        if (!this.stopped) this.scheduleSync(page.id);
      }
    });

    const onDomLifecycle = () => {
      if (!this.stopped) this.scheduleSync(page.id);
    };
    register('Page.domContentEventFired', onDomLifecycle);
    register('Page.loadEventFired', onDomLifecycle);

    await session.send('Page.enable').catch(() => {});
    const frameTree = await session.send('Page.getFrameTree').catch(() => null);
    if (frameTree?.frameTree?.frame?.id) {
      entry.mainFrameId = frameTree.frameTree.frame.id;
    }
    await session.send('Runtime.enable').catch(() => {});
    await session.send('Runtime.addBinding', { name: BINDING_NAME }).catch(() => {});

    this.sessions.set(page.id, entry);
    this.logger.info(`Attached CDP target ${page.id} (${page.title || page.url})`);
    return { entry, isNew: true };
  }

  async refreshNewDocScript(entry, bundleHash, combinedSource) {
    if (this.stopped || entry.session.closed) return;
    if (entry.newDocHash === bundleHash && entry.newDocId) return;
    if (entry.newDocId) {
      await entry.session
        .send('Page.removeScriptToEvaluateOnNewDocument', {
          identifier: entry.newDocId,
        })
        .catch(() => {});
      entry.newDocId = null;
    }
    const added = await entry.session
      .send('Page.addScriptToEvaluateOnNewDocument', {
        source: combinedSource,
      })
      .catch(() => null);
    if (added?.identifier) {
      entry.newDocId = added.identifier;
      entry.newDocHash = bundleHash;
    }
  }

  scheduleNewDocRefresh(entry, bundleHash, getCombinedSource) {
    clearTimeout(entry.newDocTimer);
    entry.newDocTimer = setTimeout(() => {
      entry.newDocTimer = null;
      if (this.stopped || entry.session.closed) return;
      void this.refreshNewDocScript(entry, bundleHash, getCombinedSource());
    }, 2500);
  }

  async removeFromAll() {
    if (this.sessions.size === 0) return;
    const count = this.sessions.size;
    const tasks = [];
    for (const [id, entry] of this.sessions.entries()) {
      clearTimeout(entry.newDocTimer);
      entry.newDocTimer = null;
      tasks.push(
        (async () => {
          try {
            if (entry.newDocId) {
              await entry.session
                .send('Page.removeScriptToEvaluateOnNewDocument', {
                  identifier: entry.newDocId,
                })
                .catch(() => {});
              entry.newDocId = null;
            }
            await entry.session.evaluate(REMOVE_EXPRESSION).catch(() => {});
            entry.hash = '';
            entry.newDocHash = '';
            entry.wallpaperHash = '';
            entry.drawerMounted = false;
          } finally {
            entry.session.close();
            this.sessions.delete(id);
          }
        })(),
      );
    }
    await Promise.allSettled(tasks);
    this.logger.info(`Removed injected theme & drawer from ${count} target(s)`);
  }

  async _runSyncOnce({ forcePageId = null, skipDrawerPushPageId = null } = {}) {
    if (!isPluginEnabledInHostConfig(this.paths.hostConfigFile, this.pluginInstallDir)) {
      if (this.sessions.size > 0) {
        this.logger.info('Plugin disabled or uninstalled in host config; cleaning up targets');
        await this.removeFromAll();
      }
      return { ok: true, enabled: false, attached: 0, injected: 0 };
    }

    const { port } = this.readPort();
    if (!port) return { ok: true, enabled: true, port: 0, attached: 0, injected: 0 };

    const pages = await this.listPages(port).catch(() => []);
    const activeIds = new Set(pages.map(p => p.id));
    for (const [id, entry] of this.sessions.entries()) {
      if (!activeIds.has(id) || entry.session.closed) {
        clearTimeout(entry.newDocTimer);
        entry.newDocTimer = null;
        entry.session.close();
        this.sessions.delete(id);
        this.logger.info(`Detached stale CDP target ${id}`);
      }
    }

    if (!pages.length) return { ok: true, enabled: true, port, attached: 0, injected: 0 };

    const { config, bundle, applyExpr, applyExprLight, drawerDelta, drawerStateSig } = this.buildCurrentBundle();
    let drawerExprCache = '';
    const getDrawerExpr = () => {
      if (!drawerExprCache) {
        drawerExprCache = buildDrawerExpression({
          bindingName: BINDING_NAME,
          initialState: this.buildDrawerState(config, drawerDelta.customCss),
        });
      }
      return drawerExprCache;
    };

    let attachedCount = 0;
    let injectedCount = 0;

    for (const page of pages) {
      try {
        const { entry, isNew } = await this.ensureEntry(page);
        const hashChanged = entry.hash !== bundle.hash;
        const drawerStateChanged = entry.drawerStateSig !== drawerStateSig;
        let needsThemeApply = isNew || hashChanged || forcePageId === page.id;
        let needsFullWallpaper = isNew || !bundle.wallpaperHash || entry.wallpaperHash !== bundle.wallpaperHash;
        let needsDrawerMount = isNew || !entry.drawerMounted;

        if (isNew) {
          await this.refreshNewDocScript(entry, bundle.hash, `${applyExpr};\n${getDrawerExpr()}`);
          entry.hash = bundle.hash;
        } else if (hashChanged) {
          entry.hash = bundle.hash;
          this.scheduleNewDocRefresh(entry, bundle.hash, () => `${applyExpr};\n${getDrawerExpr()}`);
        } else if (!needsThemeApply) {
          const probe = await entry.session.evaluate(STATE_PROBE_EXPR);
          const domHash = typeof probe === 'string' ? probe : String(probe?.hash || '');
          const domWpHash = typeof probe === 'string' ? bundle.wallpaperHash : String(probe?.wpHash || '');
          const hasDrawer = typeof probe === 'string' ? true : Boolean(probe?.drawer);
          if (domHash !== bundle.hash) needsThemeApply = true;
          if (bundle.wallpaperHash && domWpHash !== bundle.wallpaperHash) {
            needsThemeApply = true;
            needsFullWallpaper = true;
          }
          if (!hasDrawer) needsDrawerMount = true;
        }

        if (needsThemeApply) {
          const exprToRun = needsFullWallpaper ? applyExpr : applyExprLight;
          await entry.session.evaluate(exprToRun);
          entry.wallpaperHash = bundle.wallpaperHash || '';
          injectedCount += 1;
        }

        if (needsDrawerMount) {
          await entry.session.evaluate(getDrawerExpr());
          entry.drawerMounted = true;
          entry.drawerStateSig = drawerStateSig;
        } else if (drawerStateChanged || needsThemeApply) {
          if (skipDrawerPushPageId && page.id === skipDrawerPushPageId) {
            entry.drawerStateSig = drawerStateSig;
          } else {
            await entry.session.evaluate(buildDrawerStatePushExpression(drawerDelta));
            entry.drawerStateSig = drawerStateSig;
          }
        }

        attachedCount += 1;
      } catch (err) {
        this.logger.warn(`Failed syncing target ${page.id}: ${err?.message || err}`);
        const stale = this.sessions.get(page.id);
        if (stale) {
          clearTimeout(stale.newDocTimer);
          stale.newDocTimer = null;
          stale.session.close();
          this.sessions.delete(page.id);
        }
      }
    }

    return {
      ok: true,
      enabled: true,
      port,
      attached: attachedCount,
      injected: injectedCount,
      hash: bundle.hash,
    };
  }

  /* Strictly non-recursive coalescing sync loop — immune to concurrent-caller livelocks & heap leaks */
  async syncOnce({ forcePageId = null, skipDrawerPushPageId = null } = {}) {
    if (this.stopped) return { ok: false, reason: 'stopped' };

    if (this.syncInFlight) {
      this.resyncRequested = true;
      if (forcePageId) this.pendingForcePageId = forcePageId;
      return this.syncInFlight;
    }

    let nextForce = forcePageId;
    let nextSkipDrawer = skipDrawerPushPageId;
    let result = { ok: true };
    const runLoop = (async () => {
      try {
        while (!this.stopped) {
          this.resyncRequested = false;
          this.pendingForcePageId = null;
          result = await this._runSyncOnce({ forcePageId: nextForce, skipDrawerPushPageId: nextSkipDrawer });
          if (!this.resyncRequested || this.stopped) break;
          nextForce = this.pendingForcePageId;
          nextSkipDrawer = null;
        }
        return result;
      } finally {
        this.syncInFlight = null;
      }
    })();

    this.syncInFlight = runLoop;
    return runLoop;
  }

  scheduleSync(forcePageId = null) {
    if (this.stopped) return;
    clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => {
      void this.syncOnce({ forcePageId });
    }, this.debounceMs);
  }

  ensureWatchDir(dir, respectSelfWrite = false) {
    if (!dir) return;
    const key = process.platform === 'win32' ? resolve(dir).toLowerCase() : resolve(dir);
    if (this.watchedDirs.has(key) || !existsSync(dir)) return;
    try {
      const watcher = watch(dir, { persistent: false }, () => {
        if (respectSelfWrite && Date.now() < this.suppressWatchUntil) return;
        this.scheduleSync();
      });
      watcher.on('error', () => {});
      this.watchers.push(watcher);
      this.watchedDirs.add(key);
    } catch {}
  }

  startWatchers() {
    try {
      if (this.paths.wallpapersDir && !existsSync(this.paths.wallpapersDir)) {
        mkdirSync(this.paths.wallpapersDir, { recursive: true });
      }
    } catch {}
    this.ensureWatchDir(this.paths.userThemeDir, true);
    this.ensureWatchDir(this.paths.wallpapersDir, true);
    this.ensureWatchDir(this.paths.geminiConfigDir, false);
  }

  start() {
    this.stopped = false;
    this.acquirePidLock();
    this.logger.info(`ThemeDaemon v4.2.1 started (pid=${process.pid}, poll=${this.pollIntervalMs}ms)`);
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
    for (const watcher of this.watchers) {
      try { watcher.close(); } catch {}
    }
    this.watchers = [];
    this.watchedDirs.clear();
    if (cleanupDom) {
      await this.removeFromAll();
    } else {
      for (const entry of this.sessions.values()) {
        clearTimeout(entry.newDocTimer);
        entry.newDocTimer = null;
        entry.session.close();
      }
      this.sessions.clear();
    }
    this.releasePidLock();
    this.logger.info('ThemeDaemon stopped');
  }
}

export function isMainEntry(argv1 = process.argv[1], metaUrl = import.meta.url) {
  if (!argv1) return false;
  const normalizePath = p => {
    try {
      return realpathSync(p);
    } catch {
      return resolve(p);
    }
  };
  const a = normalizePath(resolve(argv1));
  const b = normalizePath(fileURLToPath(metaUrl));
  return process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b;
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
