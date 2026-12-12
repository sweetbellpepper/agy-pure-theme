import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  BINDING_NAME,
  CURATED_MONO_FONTS,
  CURATED_UI_FONTS,
  getPresetCatalog,
  loadRawConfig,
  normalizeThemeConfig,
  resolvePaths,
} from '../src/config.mjs';
import {
  buildDrawerExpression,
  buildDrawerStatePushExpression,
  DRAWER_HOST_ID,
  TRIGGER_ATTR,
} from '../src/drawer-ui.mjs';
import { ThemeDaemon } from '../sidecars/theme_daemon/daemon.mjs';

const VALID_PNG_BYTES = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
]);

test('drawer-ui generates Trusted-Types-safe Shadow DOM expression and state push snippet', () => {
  const initialState = {
    config: normalizeThemeConfig({}),
    presets: getPresetCatalog(),
    wallpapers: [],
    customCss: '',
    uiFonts: CURATED_UI_FONTS,
    monoFonts: CURATED_MONO_FONTS,
  };
  const expr = buildDrawerExpression({ bindingName: BINDING_NAME, initialState });
  assert.doesNotThrow(() => new Function(`return (${expr});`));
  assert.equal(expr.includes('innerHTML'), false, 'Drawer must remain Trusted-Types safe without innerHTML');
  assert.ok(expr.includes(DRAWER_HOST_ID));
  assert.ok(expr.includes(TRIGGER_ATTR));
  assert.ok(expr.includes('pane-titlebar-toolbar'));
  assert.ok(expr.includes('attachShadow'));

  const pushExpr = buildDrawerStatePushExpression(initialState);
  assert.doesNotThrow(() => new Function(`return (${pushExpr});`));
  assert.ok(pushExpr.includes('__agyPureThemeUpdateDrawer'));
});

test('ThemeDaemon binding RPC enforces main-frame trust, action allowlist, and live preset/wallpaper/CSS mutations', async () => {
  const tempRoot = mkdtempSync(join(tmpdir(), 'agy-pure-v2-rpc-'));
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
    mkdirSync(paths.wallpapersDir, { recursive: true });
    writeFileSync(join(paths.pluginInstallDir, 'plugin.json'), '{"name":"agy-pure-theme"}');
    writeFileSync(paths.hostConfigFile, JSON.stringify({
      plugins: { 'agy-pure-theme': { enabled: true } },
      sidecars: { 'agy-pure-theme/theme_daemon': { enabled: true } },
    }));

    const handlers = new Map();
    const responses = new Map();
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

    // Register main-frame default context (id=10) and untrusted iframe context (id=99)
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
      payload: JSON.stringify({ id: 'bad-iframe', action: 'patchConfig', payload: { preset: 'sage-dusk' } }),
    });
    await daemon.handleBindingCalled(entry, {
      name: BINDING_NAME,
      executionContextId: 100,
      payload: JSON.stringify({ id: 'bad-isolated', action: 'patchConfig', payload: { preset: 'sage-dusk' } }),
    });
    assert.equal(responses.has('bad-iframe'), false);
    assert.equal(responses.has('bad-isolated'), false);
    assert.equal(loadRawConfig(paths).preset, 'crystal-glass');

    // 2. Disallowed action from trusted context MUST be rejected
    await daemon.handleBindingCalled(entry, {
      name: BINDING_NAME,
      executionContextId: 10,
      payload: JSON.stringify({ id: 'req-disallowed', action: 'execShell', payload: {} }),
    });
    assert.equal(responses.get('req-disallowed')?.ok, false);

    // 3. Trusted patchConfig switches preset cleanly
    await daemon.handleBindingCalled(entry, {
      name: BINDING_NAME,
      executionContextId: 10,
      payload: JSON.stringify({ id: 'req-patch', action: 'patchConfig', payload: { preset: 'tokyo-night', cornerRadius: 16 } }),
    });
    assert.equal(responses.get('req-patch')?.ok, true);
    assert.equal(responses.get('req-patch')?.state?.config?.preset, 'tokyo-night');
    assert.equal(responses.get('req-patch')?.state?.config?.cornerRadius, 16);

    // 4. Trusted uploadWallpaper + deleteWallpaper lifecycle
    const pngDataUri = `data:image/png;base64,${VALID_PNG_BYTES.toString('base64')}`;
    await daemon.handleBindingCalled(entry, {
      name: BINDING_NAME,
      executionContextId: 10,
      payload: JSON.stringify({ id: 'req-wp', action: 'uploadWallpaper', payload: { filename: 'desk.png', dataUri: pngDataUri } }),
    });
    assert.equal(responses.get('req-wp')?.ok, true);
    assert.equal(responses.get('req-wp')?.state?.config?.wallpaper, 'custom');
    const savedName = responses.get('req-wp')?.filename;
    assert.ok(savedName);

    await daemon.handleBindingCalled(entry, {
      name: BINDING_NAME,
      executionContextId: 10,
      payload: JSON.stringify({ id: 'req-del', action: 'deleteWallpaper', payload: { filename: savedName } }),
    });
    assert.equal(responses.get('req-del')?.ok, true);
    assert.equal(responses.get('req-del')?.state?.config?.wallpaper, 'none');

    // 5. Trusted saveCustomCss strips external URLs
    await daemon.handleBindingCalled(entry, {
      name: BINDING_NAME,
      executionContextId: 10,
      payload: JSON.stringify({ id: 'req-css', action: 'saveCustomCss', payload: { css: '@import"https://evil.test/x"; .ok { opacity: 1; }' } }),
    });
    assert.equal(responses.get('req-css')?.ok, true);
    assert.equal(responses.get('req-css')?.state?.customCss.includes('evil.test'), false);
    assert.equal(responses.get('req-css')?.state?.customCss.includes('.ok { opacity: 1; }'), true);

    // 6. Trusted resetConfig restores crystal-glass
    await daemon.handleBindingCalled(entry, {
      name: BINDING_NAME,
      executionContextId: 10,
      payload: JSON.stringify({ id: 'req-reset', action: 'resetConfig' }),
    });
    assert.equal(responses.get('req-reset')?.state?.config?.preset, 'crystal-glass');

    await daemon.stop({ cleanupDom: false });
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});
