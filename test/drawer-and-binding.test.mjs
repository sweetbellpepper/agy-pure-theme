import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  BINDING_NAME,
  CURATED_MONO_FONTS,
  CURATED_UI_FONTS,
  GLASS_PANEL_OPACITY_KEYS,
  getDecorCatalog,
  getPatternCatalog,
  getPresetCatalog,
  loadRawConfig,
  normalizeThemeConfig,
  QUICK_ACCENTS,
  resolvePaths,
} from '../src/config.mjs';
import {
  buildDrawerExpression,
  buildDrawerStatePushExpression,
  DRAWER_HOST_ID,
  TRIGGER_ATTR,
} from '../src/drawer-ui.mjs';
import { ThemeDaemon } from '../sidecars/theme_daemon/daemon.mjs';

const VALID_PNG_1X1_DATA_URI =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

test('drawer-ui generates Trusted-Types-safe Shadow DOM expression with unified soft-light glass, custom wallpaper upload & friendly errors', () => {
  const initialState = {
    config: normalizeThemeConfig({}),
    presets: getPresetCatalog(),
    patterns: getPatternCatalog(),
    decorPacks: getDecorCatalog(),
    quickAccents: QUICK_ACCENTS,
    wallpapers: [],
    customCss: '',
    uiFonts: CURATED_UI_FONTS,
    monoFonts: CURATED_MONO_FONTS,
  };
  const expr = buildDrawerExpression({ bindingName: BINDING_NAME, initialState });
  assert.doesNotThrow(() => new Function(`return (${expr});`));
  assert.equal(expr.includes('innerHTML'), false, 'Drawer must remain Trusted-Types safe without innerHTML');
  assert.ok(expr.includes('--d-glass-bg'), 'v4.0 Drawer must render with soft-light glass tokens');
  assert.ok(expr.includes('--d-glass-sheen'), 'v4.0 Drawer must apply 135deg soft-light sheen');
  assert.ok(expr.includes('--d-glass-backdrop: none'), 'v4.0 Drawer default glassBlur=0 must use zero hidden blur matching bubble standard');
  assert.equal(expr.includes('blur(18px)'), false, 'v4.0 Drawer must NOT hardcode hidden 18px blur');
  assert.equal(expr.includes('max: 0.95'), false, 'v4.0 Drawer glass opacity sliders must reach 1.0 (100% opaque), never capped at 0.95');
  assert.equal(expr.includes('max: 0.92'), false, 'v4.0 Drawer wallpaperScrim slider must reach 1.0 (100% opaque), never capped at 0.92');
  assert.equal(expr.includes('背景图片可见度'), false, 'v4.0 Drawer must remove redundant wallpaperOpacity slider');
  assert.ok(expr.includes('0% 全透 ~ 100% 完全不透'), 'v4.1 Drawer must indicate 0% to 100% full opaque range in ZH');
  assert.ok(expr.includes('0% Clear to 100% Solid'), 'v4.1 Drawer must include English soft-light glass guidance');
  assert.ok(expr.includes('data-lang-toggle'), 'v4.1 Drawer must expose Chinese/English language toggle button');
  assert.ok(expr.includes('data-agy-highlight-panel'), 'v4.1 Drawer must support hover panel highlight');
  assert.ok(expr.includes('onDblclick'), 'v4.1 Drawer sliders must support double-click reset to default');
  assert.ok(expr.includes('再次点击确认重置') && expr.includes('Click Again to Confirm'), 'v4.1 Drawer must use two-step confirmation for reset in both ZH and EN');
  assert.ok(
    expr.includes("tabThemes: '主题'") && expr.includes("tabMaterial: '材质'") && expr.includes("tabColors: '配色'") && expr.includes("tabAppearance: '外观'")
      && expr.includes("tabThemes: 'Themes'") && expr.includes("tabMaterial: 'Glass'") && expr.includes("tabColors: 'Colors'") && expr.includes("tabAppearance: 'Style'"),
    'v4.1 Drawer must expose 4 focused tabs in both Chinese and English',
  );
  for (const key of GLASS_PANEL_OPACITY_KEYS) {
    assert.ok(expr.includes(key), `v4.0 Drawer must expose dedicated per-panel slider for ${key}`);
  }
  assert.ok(expr.includes(DRAWER_HOST_ID));
  assert.ok(expr.includes(TRIGGER_ATTR));
  assert.ok(expr.includes('pane-titlebar-toolbar'));
  assert.ok(expr.includes('attachShadow'));
  assert.ok(expr.includes('saveCustomTheme'));
  assert.ok(expr.includes('uploadWallpaper'));
  assert.ok(expr.includes('deleteWallpaper'));
  assert.ok(expr.includes('春夏秋冬'));
  assert.ok(expr.includes('spring-sakura'));
  assert.ok(expr.includes('winter-frost'));
  assert.ok(expr.includes('spring-blossom'));
  assert.ok(expr.includes('stellar-cosmos'));
  assert.ok(expr.includes('stellar-astrolabe'));
  assert.ok(expr.includes('warm-manuscript'));
  assert.ok(expr.includes('ink-quill'));
  assert.ok(expr.includes('darkSwatches'));
  assert.ok(expr.includes('特别限定'));
  assert.ok(expr.includes('patchInFlight'), 'Drawer must serialize patchConfig writes');

  const pushExpr = buildDrawerStatePushExpression(initialState);
  assert.doesNotThrow(() => new Function(`return (${pushExpr});`));
  assert.ok(pushExpr.includes('__agyPureThemeUpdateDrawer'));
});

test('ThemeDaemon syncOnce coalesces 15 concurrent callers cleanly with zero livelock or infinite recursion', async () => {
  const daemon = new ThemeDaemon({ silent: true, usePidLock: false });
  let runCount = 0;
  daemon._runSyncOnce = async () => {
    runCount += 1;
    await new Promise(r => setTimeout(r, 15));
    return { ok: true, pass: runCount };
  };

  const results = await Promise.all(
    Array.from({ length: 15 }, () => daemon.syncOnce()),
  );

  assert.equal(results.length, 15);
  assert.ok(results.every(r => r && r.ok === true));
  assert.ok(runCount <= 2, `Expected at most 2 coalesced passes, got ${runCount}`);
  assert.equal(daemon.syncInFlight, null, 'syncInFlight must return to null after completion');
});

test('ThemeDaemon binding RPC enforces main-frame trust, action allowlist, custom themes, and custom wallpaper upload/delete', async () => {
  const tempRoot = mkdtempSync(join(tmpdir(), 'agy-pure-v31-rpc-'));
  try {
    const paths = resolvePaths({
      home: tempRoot,
      env: {
        AGY_PURE_GEMINI_CONFIG_DIR: join(tempRoot, 'gemini-config'),
        AGY_PURE_THEME_DIR: join(tempRoot, 'theme-dir'),
      },
    });
    mkdirSync(paths.pluginInstallDir, { recursive: true });
    mkdirSync(paths.userThemeDir, { recursive: true });
    writeFileSync(join(paths.pluginInstallDir, 'plugin.json'), '{"name":"agy-pure-theme"}');
    writeFileSync(paths.hostConfigFile, JSON.stringify({
      plugins: { 'agy-pure-theme': { enabled: true } },
      sidecars: { 'agy-pure-theme/theme_daemon': { enabled: true } },
    }));

    const handlers = new Map();
    const responses = new Map();
    const evalHistory = [];
    const mockSession = {
      closed: false,
      on(evt, fn) {
        if (!handlers.has(evt)) handlers.set(evt, []);
        handlers.get(evt).push(fn);
      },
      emit(evt, params) {
        for (const fn of handlers.get(evt) || []) fn(params);
      },
      async send(method) {
        if (method === 'Page.getFrameTree') return { frameTree: { frame: { id: 'main-frame' } } };
        if (method === 'Page.addScriptToEvaluateOnNewDocument') return { identifier: 'doc-1' };
        return {};
      },
      async evaluate(expr) {
        evalHistory.push(expr);
        const m = /__agyPureThemeResolve\?\.\("([^"]+)",\s*(\{[\s\S]*\})\)/.exec(expr);
        if (m) {
          responses.set(m[1], JSON.parse(m[2]));
        }
        return { ok: true };
      },
      close() {
        this.closed = true;
      },
    };

    const daemon = new ThemeDaemon({
      paths,
      silent: true,
      usePidLock: false,
      readPort: () => ({ port: 51515, file: 'mock' }),
      listPages: async () => [{
        id: 'p1',
        type: 'page',
        url: 'vscode-file://workbench.html',
        title: 'Antigravity',
        webSocketDebuggerUrl: 'ws://127.0.0.1:51515/devtools/page/1',
      }],
      connectSession: async () => mockSession,
    });

    await daemon.syncOnce();
    const entry = daemon.sessions.get('p1');
    assert.ok(entry);

    mockSession.emit('Runtime.executionContextCreated', {
      context: { id: 10, auxData: { frameId: 'main-frame', isDefault: true } },
    });
    mockSession.emit('Runtime.executionContextCreated', {
      context: { id: 99, auxData: { frameId: 'sub-iframe', isDefault: true } },
    });
    mockSession.emit('Runtime.executionContextCreated', {
      context: { id: 100, auxData: { frameId: 'main-frame', isDefault: false } },
    });

    // 1. Untrusted iframe & isolated world calls MUST be ignored
    await daemon.handleBindingCalled(entry, {
      name: BINDING_NAME,
      executionContextId: 99,
      payload: JSON.stringify({ id: 'bad-iframe', action: 'patchConfig', payload: { preset: 'graphite-ink' } }),
    });
    await daemon.handleBindingCalled(entry, {
      name: BINDING_NAME,
      executionContextId: 100,
      payload: JSON.stringify({ id: 'bad-isolated', action: 'patchConfig', payload: { preset: 'graphite-ink' } }),
    });
    assert.equal(responses.has('bad-iframe'), false);
    assert.equal(responses.has('bad-isolated'), false);
    assert.equal(loadRawConfig(paths).preset, 'sky-breeze');

    // 2. Disallowed action from trusted context MUST be rejected
    await daemon.handleBindingCalled(entry, {
      name: BINDING_NAME,
      executionContextId: 10,
      payload: JSON.stringify({ id: 'req-disallowed', action: 'execShell', payload: {} }),
    });
    assert.equal(responses.get('req-disallowed')?.ok, false);

    // 3. Trusted patchConfig switches preset, customColors, reading pattern, and decor
    await daemon.handleBindingCalled(entry, {
      name: BINDING_NAME,
      executionContextId: 10,
      payload: JSON.stringify({
        id: 'req-patch',
        action: 'patchConfig',
        payload: {
          preset: 'graphite-ink',
          customColors: { accent: '#7DD3FC', codeColor: '#86EFAC' },
          canvasPattern: 'notebook-lines',
          decorPack: 'constellation',
        },
      }),
    });
    assert.equal(responses.get('req-patch')?.ok, true);
    assert.equal(responses.get('req-patch')?.state?.config?.preset, 'graphite-ink');
    assert.equal(responses.get('req-patch')?.state?.presets, undefined, 'Incremental patchConfig RPC must omit static presets catalog');
    assert.equal(responses.get('req-patch')?.state?.config?.customColors?.accent, '#7DD3FC');
    assert.equal(responses.get('req-patch')?.state?.config?.canvasPattern, 'notebook-lines');
    assert.equal(responses.get('req-patch')?.state?.config?.decorPack, 'constellation');

    // 4. Upload and delete local custom wallpaper via RPC
    await daemon.handleBindingCalled(entry, {
      name: BINDING_NAME,
      executionContextId: 10,
      payload: JSON.stringify({
        id: 'req-wp-up',
        action: 'uploadWallpaper',
        payload: { filename: 'sky.png', dataUri: VALID_PNG_1X1_DATA_URI },
      }),
    });
    assert.equal(responses.get('req-wp-up')?.ok, true);
    assert.equal(responses.get('req-wp-up')?.filename, 'sky.png');
    assert.equal(responses.get('req-wp-up')?.state?.config?.wallpaper, 'custom');
    assert.equal(responses.get('req-wp-up')?.state?.wallpapers?.length, 1);

    // 4b. Subsequent scrim drag with same wallpaper must NOT retransmit Base64 wallpaper image
    const evalIdxBeforeDrag = evalHistory.length;
    await daemon.handleBindingCalled(entry, {
      name: BINDING_NAME,
      executionContextId: 10,
      payload: JSON.stringify({
        id: 'req-scrim-drag',
        action: 'patchConfig',
        payload: { wallpaperScrim: 0.44 },
      }),
    });
    assert.equal(responses.get('req-scrim-drag')?.ok, true);
    const dragEvals = evalHistory.slice(evalIdxBeforeDrag);
    assert.equal(
      dragEvals.some(e => e.includes(VALID_PNG_1X1_DATA_URI)),
      false,
      'Live slider drag with unchanged wallpaper must omit Base64 image via page cache',
    );

    await daemon.handleBindingCalled(entry, {
      name: BINDING_NAME,
      executionContextId: 10,
      payload: JSON.stringify({
        id: 'req-wp-del',
        action: 'deleteWallpaper',
        payload: { filename: 'sky.png' },
      }),
    });
    assert.equal(responses.get('req-wp-del')?.ok, true);
    assert.equal(responses.get('req-wp-del')?.deleted, true);
    assert.equal(responses.get('req-wp-del')?.state?.config?.wallpaper, 'none');

    // 5. Save custom theme, verify reset preserves savedThemes, then delete
    await daemon.handleBindingCalled(entry, {
      name: BINDING_NAME,
      executionContextId: 10,
      payload: JSON.stringify({ id: 'req-save', action: 'saveCustomTheme', payload: { name: '冰蓝炭黑' } }),
    });
    assert.equal(responses.get('req-save')?.ok, true);
    const savedId = responses.get('req-save')?.saved?.id;
    assert.ok(savedId);

    // 6. Switch UI language to English, then reset restores default sky-breeze while preserving saved snapshots and uiLanguage
    await daemon.handleBindingCalled(entry, {
      name: BINDING_NAME,
      executionContextId: 10,
      payload: JSON.stringify({ id: 'req-lang-en', action: 'patchConfig', payload: { uiLanguage: 'en' } }),
    });
    assert.equal(responses.get('req-lang-en')?.ok, true);
    assert.equal(responses.get('req-lang-en')?.state?.config?.uiLanguage, 'en');

    await daemon.handleBindingCalled(entry, {
      name: BINDING_NAME,
      executionContextId: 10,
      payload: JSON.stringify({ id: 'req-reset', action: 'resetConfig' }),
    });
    assert.equal(responses.get('req-reset')?.state?.config?.preset, 'sky-breeze');
    assert.equal(responses.get('req-reset')?.state?.config?.savedThemes?.length, 1);
    assert.equal(responses.get('req-reset')?.state?.config?.uiLanguage, 'en');

    await daemon.handleBindingCalled(entry, {
      name: BINDING_NAME,
      executionContextId: 10,
      payload: JSON.stringify({ id: 'req-del', action: 'deleteCustomTheme', payload: { id: savedId } }),
    });
    assert.equal(responses.get('req-del')?.ok, true);
    assert.equal(responses.get('req-del')?.deleted, true);

    await daemon.stop({ cleanupDom: false });
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});
