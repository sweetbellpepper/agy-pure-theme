import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  BINDING_NAME,
  CURATED_MONO_FONTS,
  CURATED_UI_FONTS,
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

test('drawer-ui generates Trusted-Types-safe Shadow DOM expression with zero backdrop-filter and custom color controls', () => {
  const initialState = {
    config: normalizeThemeConfig({}),
    presets: getPresetCatalog(),
    patterns: getPatternCatalog(),
    decorPacks: getDecorCatalog(),
    quickAccents: QUICK_ACCENTS,
    customCss: '',
    uiFonts: CURATED_UI_FONTS,
    monoFonts: CURATED_MONO_FONTS,
  };
  const expr = buildDrawerExpression({ bindingName: BINDING_NAME, initialState });
  assert.doesNotThrow(() => new Function(`return (${expr});`));
  assert.equal(expr.includes('innerHTML'), false, 'Drawer must remain Trusted-Types safe without innerHTML');
  assert.equal(expr.includes('backdrop-filter'), false, 'v3.0 Drawer must not use backdrop-filter glass');
  assert.ok(expr.includes(DRAWER_HOST_ID));
  assert.ok(expr.includes(TRIGGER_ATTR));
  assert.ok(expr.includes('pane-titlebar-toolbar'));
  assert.ok(expr.includes('attachShadow'));
  assert.ok(expr.includes('saveCustomTheme'));

  const pushExpr = buildDrawerStatePushExpression(initialState);
  assert.doesNotThrow(() => new Function(`return (${pushExpr});`));
  assert.ok(pushExpr.includes('__agyPureThemeUpdateDrawer'));
});

test('ThemeDaemon binding RPC enforces main-frame trust, action allowlist, custom color & saved theme mutations', async () => {
  const tempRoot = mkdtempSync(join(tmpdir(), 'agy-pure-v3-rpc-'));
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
      payload: JSON.stringify({ id: 'bad-iframe', action: 'patchConfig', payload: { preset: 'tokyo-indigo' } }),
    });
    await daemon.handleBindingCalled(entry, {
      name: BINDING_NAME,
      executionContextId: 100,
      payload: JSON.stringify({ id: 'bad-isolated', action: 'patchConfig', payload: { preset: 'tokyo-indigo' } }),
    });
    assert.equal(responses.has('bad-iframe'), false);
    assert.equal(responses.has('bad-isolated'), false);
    assert.equal(loadRawConfig(paths).preset, 'nordic-paper');

    // 2. Disallowed action from trusted context MUST be rejected
    await daemon.handleBindingCalled(entry, {
      name: BINDING_NAME,
      executionContextId: 10,
      payload: JSON.stringify({ id: 'req-disallowed', action: 'execShell', payload: {} }),
    });
    assert.equal(responses.get('req-disallowed')?.ok, false);

    // 3. Trusted patchConfig switches preset, customColors, pattern, and decor
    await daemon.handleBindingCalled(entry, {
      name: BINDING_NAME,
      executionContextId: 10,
      payload: JSON.stringify({
        id: 'req-patch',
        action: 'patchConfig',
        payload: {
          preset: 'tokyo-indigo',
          customColors: { accent: '#EC4899', codeColor: '#86EFAC' },
          canvasPattern: 'topo',
          decorPack: 'constellation',
        },
      }),
    });
    assert.equal(responses.get('req-patch')?.ok, true);
    assert.equal(responses.get('req-patch')?.state?.config?.preset, 'tokyo-indigo');
    assert.equal(responses.get('req-patch')?.state?.config?.customColors?.accent, '#EC4899');
    assert.equal(responses.get('req-patch')?.state?.config?.canvasPattern, 'topo');
    assert.equal(responses.get('req-patch')?.state?.config?.decorPack, 'constellation');

    // 4. Save and delete custom theme
    await daemon.handleBindingCalled(entry, {
      name: BINDING_NAME,
      executionContextId: 10,
      payload: JSON.stringify({ id: 'req-save', action: 'saveCustomTheme', payload: { name: '霓虹紫粉' } }),
    });
    assert.equal(responses.get('req-save')?.ok, true);
    const savedId = responses.get('req-save')?.saved?.id;
    assert.ok(savedId);
    assert.equal(responses.get('req-save')?.state?.config?.savedThemes?.length, 1);

    await daemon.handleBindingCalled(entry, {
      name: BINDING_NAME,
      executionContextId: 10,
      payload: JSON.stringify({ id: 'req-del', action: 'deleteCustomTheme', payload: { id: savedId } }),
    });
    assert.equal(responses.get('req-del')?.ok, true);
    assert.equal(responses.get('req-del')?.deleted, true);
    assert.equal(responses.get('req-del')?.state?.config?.savedThemes?.length, 0);

    // 5. Save custom CSS strips external URLs
    await daemon.handleBindingCalled(entry, {
      name: BINDING_NAME,
      executionContextId: 10,
      payload: JSON.stringify({ id: 'req-css', action: 'saveCustomCss', payload: { css: '@import"https://evil.test/x"; .ok { opacity: 1; }' } }),
    });
    assert.equal(responses.get('req-css')?.ok, true);
    assert.equal(responses.get('req-css')?.state?.customCss.includes('evil.test'), false);
    assert.equal(responses.get('req-css')?.state?.customCss.includes('.ok { opacity: 1; }'), true);

    // 6. Reset restores default nordic-paper
    await daemon.handleBindingCalled(entry, {
      name: BINDING_NAME,
      executionContextId: 10,
      payload: JSON.stringify({ id: 'req-reset', action: 'resetConfig' }),
    });
    assert.equal(responses.get('req-reset')?.state?.config?.preset, 'nordic-paper');

    await daemon.stop({ cleanupDom: false });
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});
