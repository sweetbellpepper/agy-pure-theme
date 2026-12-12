import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  isLoopbackWsEndpoint,
  isPermittedCdpMethod,
  shouldAttachTarget,
  validateDebugPort,
  resolveDevToolsPortPaths,
} from '../src/cdp-transport.mjs';
import {
  appendCdpFlags,
  installPlugin,
  patchShortcutsWithBackup,
  splitArgsQuoteAware,
  stripCdpFlags,
  uninstallPlugin,
} from '../src/installer.mjs';
import { resolvePaths } from '../src/config.mjs';
import { isMainEntry, ThemeDaemon } from '../sidecars/theme_daemon/daemon.mjs';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

test('CDP transport validates loopback URLs, ports, target filters, and excludes ANTIGRAVITY_EXECUTABLE_DATA_DIR', () => {
  assert.equal(isLoopbackWsEndpoint('ws://127.0.0.1:9222/devtools/page/1'), true);
  assert.equal(isLoopbackWsEndpoint('ws://localhost:9222/devtools/page/1'), true);
  assert.equal(isLoopbackWsEndpoint('ws://[::1]:9222/devtools/page/1'), true);
  assert.equal(isLoopbackWsEndpoint('ws://192.168.1.5:9222/devtools/page/1'), false);
  assert.equal(isLoopbackWsEndpoint('https://127.0.0.1:9222/devtools/page/1'), false);

  assert.equal(validateDebugPort('9222'), 9222);
  assert.throws(() => validateDebugPort(0));
  assert.throws(() => validateDebugPort(70000));

  assert.equal(isPermittedCdpMethod('Page.enable'), true);
  assert.equal(isPermittedCdpMethod('Page.addScriptToEvaluateOnNewDocument'), true);
  assert.equal(isPermittedCdpMethod('Runtime.evaluate'), true);
  assert.equal(isPermittedCdpMethod('Network.enable'), false);
  assert.equal(isPermittedCdpMethod('Fetch.enable'), false);
  assert.equal(isPermittedCdpMethod('Storage.getCookies'), false);
  assert.equal(isPermittedCdpMethod('Browser.close'), false);
  assert.equal(isPermittedCdpMethod('DOM.getDocument'), false);

  assert.equal(shouldAttachTarget({
    type: 'page',
    url: 'vscode-file://vscode-app/workbench.html',
    title: 'Antigravity',
    webSocketDebuggerUrl: 'ws://127.0.0.1:9222/devtools/page/1',
  }), true);
  assert.equal(shouldAttachTarget({
    type: 'page',
    url: 'devtools://devtools/bundled/inspector.html',
    title: 'DevTools',
    webSocketDebuggerUrl: 'ws://127.0.0.1:9222/devtools/page/2',
  }), false);
  assert.equal(shouldAttachTarget({
    type: 'page',
    url: 'plugin://agy-pure-theme/index.html',
    title: 'Plugin',
    webSocketDebuggerUrl: 'ws://127.0.0.1:9222/devtools/page/3',
  }), false);
  assert.equal(shouldAttachTarget({
    type: 'page',
    url: 'https://example.com/',
    title: 'External',
    webSocketDebuggerUrl: 'ws://127.0.0.1:9222/devtools/page/4',
  }), false);

  const portPaths = resolveDevToolsPortPaths({
    platform: 'win32',
    home: 'C:\\Users\\Demo',
    env: {
      APPDATA: 'C:\\Users\\Demo\\AppData\\Roaming',
      ANTIGRAVITY_EXECUTABLE_DATA_DIR: 'C:\\SidecarDataShouldNotAppear',
    },
  });
  assert.equal(portPaths.some(p => p.includes('SidecarDataShouldNotAppear')), false);
});

test('ThemeDaemon probes hash cheaply without resending full CSS on idle ticks, handles PID lock, and cleans up on disable', async () => {
  const tempRoot = mkdtempSync(join(tmpdir(), 'agy-pure-daemon-'));
  try {
    const paths = resolvePaths({
      home: tempRoot,
      env: {
        AGY_PURE_GEMINI_CONFIG_DIR: join(tempRoot, 'gemini-config'),
        AGY_PURE_THEME_DIR: join(tempRoot, 'theme-dir'),
      },
    });
    mkdirSync(paths.geminiConfigDir, { recursive: true });
    mkdirSync(paths.userThemeDir, { recursive: true });
    mkdirSync(paths.pluginInstallDir, { recursive: true });
    writeFileSync(join(paths.pluginInstallDir, 'plugin.json'), '{"name":"agy-pure-theme"}');
    writeFileSync(paths.hostConfigFile, JSON.stringify({
      plugins: { 'agy-pure-theme': { enabled: true } },
      sidecars: { 'agy-pure-theme/theme_daemon': { enabled: true } },
    }));

    const evalCalls = [];
    const sendCalls = [];
    let domHashState = '';
    const eventMap = new Map();

    const mockSession = {
      closed: false,
      onEvent(ev, fn) { eventMap.set(ev, fn); },
      async send(method, params) {
        sendCalls.push({ method, params });
        if (method === 'Page.addScriptToEvaluateOnNewDocument') return { identifier: 'doc-script-1' };
        return {};
      },
      async evaluate(expr) {
        evalCalls.push(expr);
        if (expr.includes('agyPureThemeHash || ""')) {
          return domHashState;
        }
        if (expr.includes('agy-pure-theme-style') && expr.includes('removed: true')) {
          domHashState = '';
          return { removed: true };
        }
        const m = /"hash":"([0-9a-f]+)"/.exec(expr);
        if (m) domHashState = m[1];
        return { applied: true, hash: domHashState };
      },
      close() {
        this.closed = true;
      },
    };

    const logs = [];
    const daemon = new ThemeDaemon({
      paths,
      readPort: () => ({ port: 9333, file: 'mock' }),
      listPages: async () => [{
        id: 'page-1',
        type: 'page',
        url: 'vscode-file://workbench.html',
        webSocketDebuggerUrl: 'ws://127.0.0.1:9333/devtools/page/1',
      }],
      connectSession: async () => mockSession,
      logger: {
        info: m => logs.push(`INFO:${m}`),
        warn: m => logs.push(`WARN:${m}`),
        error: m => logs.push(`ERROR:${m}`),
      },
    });

    daemon.acquirePidLock();
    assert.equal(existsSync(paths.pidLockFile), true);

    const r1 = await daemon.syncOnce();
    assert.equal(r1.attached, 1);
    assert.equal(r1.injected, 1);
    assert.equal(sendCalls.filter(c => c.method === 'Page.addScriptToEvaluateOnNewDocument').length, 1);
    assert.equal(evalCalls.length, 1);

    // Second sync with matching DOM hash must ONLY run tiny HASH_PROBE_EXPR, NOT resend full CSS!
    const r2 = await daemon.syncOnce();
    assert.equal(r2.attached, 1);
    assert.equal(r2.injected, 0);
    assert.equal(evalCalls.length, 2);
    assert.ok(evalCalls[1].length < 100);

    // If DOM loses hash (e.g. reload wiped it), next sync detects mismatch and re-injects
    domHashState = '';
    const r3 = await daemon.syncOnce();
    assert.equal(r3.injected, 1);
    assert.ok(evalCalls.at(-1).length > 500);

    // Disable plugin -> cleans DOM and closes session
    writeFileSync(paths.hostConfigFile, JSON.stringify({
      plugins: { 'agy-pure-theme': { enabled: false } },
      sidecars: { 'agy-pure-theme/theme_daemon': { enabled: true } },
    }));
    const r4 = await daemon.syncOnce();
    assert.equal(r4.enabled, false);
    assert.equal(sendCalls.some(c => c.method === 'Page.removeScriptToEvaluateOnNewDocument'), true);
    assert.equal(mockSession.closed, true);

    await daemon.stop({ cleanupDom: false });
    assert.equal(existsSync(paths.pidLockFile), false);
    assert.ok(logs.some(l => l.includes('Attached CDP target')));

    // isMainEntry handles Windows path comparison cleanly
    const daemonFile = join(REPO_ROOT, 'sidecars', 'theme_daemon', 'daemon.mjs');
    assert.equal(isMainEntry(daemonFile, new URL(`file:///${daemonFile.replace(/\\/g, '/')}`).href), true);
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});

test('quote-aware shortcut args and strict uninstall ordering prevent EBUSY and preserve quoted spaces', async () => {
  const quotedArgs = '--user-data-dir="C:\\My Folder\\Data" --flag "arg with spaces"';
  assert.deepEqual(splitArgsQuoteAware(quotedArgs), [
    '--user-data-dir="C:\\My Folder\\Data"',
    '--flag',
    '"arg with spaces"',
  ]);
  const appended = appendCdpFlags(quotedArgs);
  assert.equal(
    appended,
    '--user-data-dir="C:\\My Folder\\Data" --flag "arg with spaces" --remote-debugging-port=0 --remote-debugging-address=127.0.0.1',
  );
  assert.equal(stripCdpFlags(appended), quotedArgs);

  const tempRoot = mkdtempSync(join(tmpdir(), 'agy-pure-install-'));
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
      sidecars: { 'swarm/swarm_board': { projectId: 'abc' } },
      userSettings: { foo: 1 },
    }));

    const lnkPath = join(tempRoot, 'Antigravity.lnk');
    writeFileSync(lnkPath, 'mock-lnk');
    const mockStore = new Map([[lnkPath, '--user-data-dir="C:\\My Folder"']]);
    const adapter = {
      readArgs: p => mockStore.get(p) || '',
      writeArgs: (p, v) => mockStore.set(p, v),
    };

    const res = installPlugin({
      sourceRoot: REPO_ROOT,
      paths,
      platform: 'win32',
      shortcutPaths: [lnkPath],
      adapter,
    });
    assert.equal(res.ok, true);
    // Minimal override model: config.json must only contain preset
    const defaultUserCfg = JSON.parse(readFileSync(paths.userConfigFile, 'utf8'));
    assert.deepEqual(defaultUserCfg, { preset: 'liquid-light' });

    patchShortcutsWithBackup(paths, { platform: 'win32', shortcutPaths: [lnkPath], adapter });
    assert.equal(
      mockStore.get(lnkPath),
      '--user-data-dir="C:\\My Folder" --remote-debugging-port=0 --remote-debugging-address=127.0.0.1',
    );

    const sequence = [];
    const un = await uninstallPlugin({
      paths,
      platform: 'win32',
      shortcutPaths: [lnkPath],
      adapter,
      daemonStopper: async () => {
        // Host config must already be disabled before daemonStopper runs!
        const hc = JSON.parse(readFileSync(paths.hostConfigFile, 'utf8'));
        assert.equal(hc.plugins['agy-pure-theme'], undefined);
        sequence.push('stop-daemon');
        return { stopped: true, pid: 1234 };
      },
      cdpCleaner: async () => {
        sequence.push('clean-cdp');
        return { port: 9333, cleaned: 1 };
      },
    });
    assert.equal(un.ok, true);
    assert.deepEqual(sequence, ['stop-daemon', 'clean-cdp']);
    assert.equal(mockStore.get(lnkPath), '--user-data-dir="C:\\My Folder"');
    assert.equal(existsSync(paths.pluginInstallDir), false);
    assert.equal(existsSync(paths.userConfigFile), true);
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});
