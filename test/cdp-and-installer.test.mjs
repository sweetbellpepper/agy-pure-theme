import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  locateDevToolsPortFiles,
  parseSafePort,
  shouldAttachPage,
  validateCdpCommand,
  isLocalWsEndpoint,
} from '../src/cdp-transport.mjs';
import {
  appendCdpFlags,
  installPlugin,
  isAntigravityShortcutTarget,
  patchShortcutsWithBackup,
  splitArgsQuoteAware,
  stripCdpFlags,
  uninstallPlugin,
} from '../src/installer.mjs';
import { applyThemeCliUpdate } from '../tools/theme.mjs';
import { resolvePaths } from '../src/config.mjs';
import { ThemeDaemon } from '../sidecars/theme_daemon/daemon.mjs';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

test('clean-room CDP transport enforces loopback endpoints, strict Page/Runtime commands, and port discovery hygiene', () => {
  assert.equal(isLocalWsEndpoint('ws://127.0.0.1:9222/devtools/page/1'), true);
  assert.equal(isLocalWsEndpoint('ws://localhost:9222/devtools/page/1'), true);
  assert.equal(isLocalWsEndpoint('ws://[::1]:9222/devtools/page/1'), true);
  assert.equal(isLocalWsEndpoint('ws://10.0.0.5:9222/devtools/page/1'), false);
  assert.equal(isLocalWsEndpoint('http://127.0.0.1:9222/devtools/page/1'), false);

  assert.equal(parseSafePort('51515'), 51515);
  assert.throws(() => parseSafePort(0));
  assert.throws(() => parseSafePort(65536));

  assert.equal(validateCdpCommand('Page.enable'), true);
  assert.equal(validateCdpCommand('Page.getFrameTree'), true);
  assert.equal(validateCdpCommand('Runtime.enable'), true);
  assert.equal(validateCdpCommand('Runtime.addBinding'), true);
  assert.equal(validateCdpCommand('Runtime.evaluate'), true);
  assert.equal(validateCdpCommand('Network.enable'), false);
  assert.equal(validateCdpCommand('Fetch.enable'), false);
  assert.equal(validateCdpCommand('Storage.getCookies'), false);
  assert.equal(validateCdpCommand('Browser.close'), false);
  assert.equal(validateCdpCommand('DOM.getDocument'), false);

  // ANTIGRAVITY_EXECUTABLE_DATA_DIR is sidecar data dir, NOT Electron userData!
  const candidates = locateDevToolsPortFiles({
    platform: 'win32',
    home: 'C:\\Users\\demo',
    env: {
      APPDATA: 'C:\\Users\\demo\\AppData\\Roaming',
      ANTIGRAVITY_EXECUTABLE_DATA_DIR: 'C:\\Users\\demo\\.gemini\\antigravity\\sidecar_data\\agy-pure-theme\\data',
    },
  });
  assert.equal(candidates.some(p => p.includes('sidecar_data')), false);

  assert.equal(shouldAttachPage({
    type: 'page',
    url: 'vscode-file://vscode-app/workbench.html',
    title: 'Antigravity',
    webSocketDebuggerUrl: 'ws://127.0.0.1:51515/devtools/page/1',
  }), true);
  assert.equal(shouldAttachPage({
    type: 'page',
    url: 'devtools://devtools/bundled/inspector.html',
    title: 'DevTools',
    webSocketDebuggerUrl: 'ws://127.0.0.1:51515/devtools/page/2',
  }), false);
  assert.equal(shouldAttachPage({
    type: 'page',
    url: 'https://google.com/',
    title: 'Google',
    webSocketDebuggerUrl: 'ws://127.0.0.1:51515/devtools/page/3',
  }), false);
});

test('ThemeDaemon avoids redundant full evaluations on unchanged polls and cleans up on disable', async () => {
  const tempRoot = mkdtempSync(join(tmpdir(), 'agy-pure-v2-daemon-'));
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

    const calls = [];
    let domHash = '';
    const mockSession = {
      closed: false,
      handlers: new Map(),
      on(evt, fn) {
        if (!this.handlers.has(evt)) this.handlers.set(evt, []);
        this.handlers.get(evt).push(fn);
      },
      async send(method, params) {
        calls.push({ kind: 'send', method, params });
        if (method === 'Page.getFrameTree') return { frameTree: { frame: { id: 'main-frame-1' } } };
        if (method === 'Page.addScriptToEvaluateOnNewDocument') return { identifier: 'doc-script-1' };
        return {};
      },
      async evaluate(expr) {
        calls.push({ kind: 'eval', len: expr.length, expr });
        if (expr.includes('agyPureThemeHash || ""')) {
          return { hash: domHash, drawer: true };
        }
        const m = /"hash":"([0-9a-f]+)"/.exec(expr);
        if (m) domHash = m[1];
        return { applied: true };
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
        id: 'page-1',
        type: 'page',
        url: 'vscode-file://workbench.html',
        title: 'Antigravity',
        webSocketDebuggerUrl: 'ws://127.0.0.1:51515/devtools/page/1',
      }],
      connectSession: async () => mockSession,
    });

    // First sync attaches, registers binding & new-doc script, injects theme + drawer
    const r1 = await daemon.syncOnce();
    assert.equal(r1.attached, 1);
    assert.equal(r1.injected, 1);
    assert.equal(calls.some(c => c.method === 'Runtime.addBinding'), true);
    assert.equal(calls.filter(c => c.method === 'Page.addScriptToEvaluateOnNewDocument').length, 1);

    // Next two routine polls with unchanged config MUST NOT resend full CSS/drawer bundles!
    const evalsBefore = calls.filter(c => c.kind === 'eval').length;
    const r2 = await daemon.syncOnce();
    const r3 = await daemon.syncOnce();
    assert.equal(r2.injected, 0);
    assert.equal(r3.injected, 0);
    const pollEvals = calls.filter(c => c.kind === 'eval').slice(evalsBefore);
    assert.equal(pollEvals.length, 2);
    assert.ok(pollEvals.every(e => e.len < 300), 'Routine polls must only execute tiny hash probes');

    // Removing plugin key from host config immediately tears down DOM & closes session
    writeFileSync(paths.hostConfigFile, JSON.stringify({ plugins: {}, sidecars: {} }));
    const r4 = await daemon.syncOnce();
    assert.equal(r4.enabled, false);
    assert.equal(mockSession.closed, true);
    assert.equal(calls.some(c => c.method === 'Page.removeScriptToEvaluateOnNewDocument'), true);

    await daemon.stop({ cleanupDom: false });
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});

test('installer handles quoted shortcut args, deploys all 10 files, writes minimal config, and uninstalls cleanly', async () => {
  const quoted = '--user-data-dir="C:\\My Profiles\\AGY" --flag';
  assert.deepEqual(splitArgsQuoteAware(quoted), ['--user-data-dir="C:\\My Profiles\\AGY"', '--flag']);
  const patchedArgs = appendCdpFlags(quoted);
  assert.equal(
    patchedArgs,
    '--user-data-dir="C:\\My Profiles\\AGY" --flag --remote-debugging-port=0 --remote-debugging-address=127.0.0.1',
  );
  assert.equal(stripCdpFlags(patchedArgs), quoted);

  const tempRoot = mkdtempSync(join(tmpdir(), 'agy-pure-v2-install-'));
  try {
    const paths = resolvePaths({
      home: tempRoot,
      env: {
        AGY_PURE_GEMINI_CONFIG_DIR: join(tempRoot, 'gemini-config'),
        AGY_PURE_THEME_DIR: join(tempRoot, 'theme-dir'),
      },
    });
    mkdirSync(paths.geminiConfigDir, { recursive: true });
    writeFileSync(paths.hostConfigFile, JSON.stringify({
      plugins: { swarm: { enabled: true } },
      userSettings: { keepMe: 42 },
    }));

    const lnkPath = join(tempRoot, 'Antigravity.lnk');
    writeFileSync(lnkPath, 'mock-lnk');
    const store = new Map([[lnkPath, quoted]]);
    const adapter = {
      readArgs: p => store.get(p) || '',
      writeArgs: (p, v) => store.set(p, v),
    };

    const res = installPlugin({
      sourceRoot: REPO_ROOT,
      paths,
      platform: 'win32',
      shortcutPaths: [lnkPath],
      adapter,
    });
    assert.equal(res.ok, true);
    assert.equal(res.deployed.copied.length, 10);
    assert.ok(existsSync(join(paths.pluginInstallDir, 'src', 'palettes.mjs')));
    assert.ok(existsSync(join(paths.pluginInstallDir, 'src', 'drawer-ui.mjs')));

    // Fresh config.json is minimal (only { preset: 'sky-breeze' })
    const userCfg = JSON.parse(readFileSync(paths.userConfigFile, 'utf8'));
    assert.deepEqual(userCfg, { preset: 'sky-breeze' });

    // Re-patching preserves original quoted args in backup
    patchShortcutsWithBackup(paths, { platform: 'win32', shortcutPaths: [lnkPath], adapter });
    const backup = JSON.parse(readFileSync(paths.shortcutBackupFile, 'utf8'));
    assert.equal(backup.shortcuts[lnkPath].originalArgs, quoted);

    // Safe uninstall ordering: stop daemon BEFORE DOM clean & rmSync
    const order = [];
    const un = await uninstallPlugin({
      paths,
      platform: 'win32',
      shortcutPaths: [lnkPath],
      adapter,
      daemonStopper: async () => { order.push('stopDaemon'); return { stopped: true }; },
      cdpCleaner: async () => { order.push('cleanDom'); return { port: 0, cleaned: 0 }; },
    });
    assert.equal(un.ok, true);
    assert.deepEqual(order, ['stopDaemon', 'cleanDom']);
    assert.equal(store.get(lnkPath), quoted);
    assert.equal(existsSync(paths.pluginInstallDir), false);

    const hostAfter = JSON.parse(readFileSync(paths.hostConfigFile, 'utf8'));
    assert.equal(hostAfter.plugins.swarm.enabled, true);
    assert.equal(hostAfter.plugins['agy-pure-theme'], undefined);
    assert.equal(hostAfter.userSettings.keepMe, 42);

    // TargetPath filtering rejects uninstallers & non-Antigravity shortcuts
    assert.equal(isAntigravityShortcutTarget('a.lnk', { readTargetPath: () => 'C:\\Apps\\Antigravity\\Antigravity.exe' }), true);
    assert.equal(isAntigravityShortcutTarget('b.lnk', { readTargetPath: () => 'C:\\Apps\\Antigravity\\unins000.exe' }), false);
    assert.equal(isAntigravityShortcutTarget('c.lnk', { readTargetPath: () => 'C:\\Program Files\\Google\\Chrome\\chrome.exe' }), false);

    // CLI --reset preserves savedThemes and uiLanguage by default
    applyThemeCliUpdate({ preset: 'graphite-ink', uiLanguage: 'en' }, paths);
    writeFileSync(paths.userConfigFile, JSON.stringify({
      preset: 'graphite-ink',
      uiLanguage: 'en',
      savedThemes: [{ id: 's1', name: 'KeepMe', preset: 'graphite-ink', themeMode: 'dark', customColors: {}, canvasPattern: 'paper-grain', decorPack: 'constellation' }],
    }));
    const afterReset = applyThemeCliUpdate({ reset: true }, paths);
    assert.equal(afterReset.effective.preset, 'sky-breeze');
    assert.equal(afterReset.effective.uiLanguage, 'en');
    assert.equal(afterReset.effective.savedThemes.length, 1);
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});
