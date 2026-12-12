import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  isAllowedCdpMethod,
  isEligibleTarget,
  isLoopbackWsUrl,
  normalizePort,
} from '../src/cdp-transport.mjs';
import {
  appendCdpFlags,
  installPlugin,
  patchShortcutsWithBackup,
  restoreShortcutsFromBackup,
  stripCdpFlags,
  uninstallPlugin,
  updateHostConfig,
} from '../src/installer.mjs';
import { resolvePaths } from '../src/config.mjs';
import { ThemeDaemon } from '../sidecars/theme_daemon/daemon.mjs';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

test('CDP transport validates loopback URLs, ports, target filters, and method allowlist', () => {
  assert.equal(isLoopbackWsUrl('ws://127.0.0.1:9222/devtools/page/1'), true);
  assert.equal(isLoopbackWsUrl('ws://localhost:9222/devtools/page/1'), true);
  assert.equal(isLoopbackWsUrl('ws://[::1]:9222/devtools/page/1'), true);
  assert.equal(isLoopbackWsUrl('ws://192.168.1.5:9222/devtools/page/1'), false);
  assert.equal(isLoopbackWsUrl('https://127.0.0.1:9222/devtools/page/1'), false);

  assert.equal(normalizePort('9222'), 9222);
  assert.throws(() => normalizePort(0));
  assert.throws(() => normalizePort(70000));

  assert.equal(isAllowedCdpMethod('Page.enable'), true);
  assert.equal(isAllowedCdpMethod('Page.addScriptToEvaluateOnNewDocument'), true);
  assert.equal(isAllowedCdpMethod('Runtime.evaluate'), true);
  assert.equal(isAllowedCdpMethod('Network.enable'), false);
  assert.equal(isAllowedCdpMethod('Fetch.enable'), false);
  assert.equal(isAllowedCdpMethod('Storage.getCookies'), false);
  assert.equal(isAllowedCdpMethod('Browser.close'), false);
  assert.equal(isAllowedCdpMethod('DOM.getDocument'), false);

  assert.equal(isEligibleTarget({
    type: 'page',
    url: 'vscode-file://vscode-app/workbench.html',
    title: 'Antigravity',
    webSocketDebuggerUrl: 'ws://127.0.0.1:9222/devtools/page/1',
  }), true);
  assert.equal(isEligibleTarget({
    type: 'page',
    url: 'devtools://devtools/bundled/inspector.html',
    title: 'DevTools',
    webSocketDebuggerUrl: 'ws://127.0.0.1:9222/devtools/page/2',
  }), false);
  assert.equal(isEligibleTarget({
    type: 'page',
    url: 'plugin://agy-pure-theme/index.html',
    title: 'Plugin',
    webSocketDebuggerUrl: 'ws://127.0.0.1:9222/devtools/page/3',
  }), false);
  assert.equal(isEligibleTarget({
    type: 'page',
    url: 'https://example.com/',
    title: 'External',
    webSocketDebuggerUrl: 'ws://127.0.0.1:9222/devtools/page/4',
  }), false);
});

test('ThemeDaemon attaches, caches new-doc script by hash, and cleans up DOM on disable/stop', async () => {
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
    writeFileSync(paths.hostConfigFile, JSON.stringify({
      plugins: { 'agy-pure-theme': { enabled: true } },
      sidecars: { 'agy-pure-theme/theme_daemon': { enabled: true } },
    }));

    const calls = [];
    const mockSession = {
      closed: false,
      async send(method, params) {
        calls.push({ kind: 'send', method, params });
        if (method === 'Page.addScriptToEvaluateOnNewDocument') return { identifier: 'doc-script-1' };
        return {};
      },
      async evaluate(expr) {
        calls.push({ kind: 'eval', expr });
        return { ok: true };
      },
      close() {
        this.closed = true;
        calls.push({ kind: 'close' });
      },
    };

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
    });

    const r1 = await daemon.syncOnce();
    assert.equal(r1.attached, 1);
    assert.equal(calls.filter(c => c.method === 'Page.addScriptToEvaluateOnNewDocument').length, 1);

    // Second sync with unchanged config must NOT re-register new-doc script
    const r2 = await daemon.syncOnce();
    assert.equal(r2.attached, 1);
    assert.equal(calls.filter(c => c.method === 'Page.addScriptToEvaluateOnNewDocument').length, 1);

    // Disable plugin in host config -> daemon immediately cleans DOM and closes session
    writeFileSync(paths.hostConfigFile, JSON.stringify({
      plugins: { 'agy-pure-theme': { enabled: false } },
      sidecars: { 'agy-pure-theme/theme_daemon': { enabled: true } },
    }));
    const r3 = await daemon.syncOnce();
    assert.equal(r3.enabled, false);
    assert.equal(calls.some(c => c.method === 'Page.removeScriptToEvaluateOnNewDocument'), true);
    assert.equal(calls.some(c => c.kind === 'eval' && c.expr.includes('agy-pure-theme-style')), true);
    assert.equal(mockSession.closed, true);

    await daemon.stop({ cleanupDom: false });
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});

test('installer deploys plugin, merges host config cleanly, and backs up/restores shortcuts losslessly', async () => {
  const tempRoot = mkdtempSync(join(tmpdir(), 'agy-pure-install-'));
  try {
    assert.equal(appendCdpFlags('--foo bar'), '--foo bar --remote-debugging-port=0 --remote-debugging-address=127.0.0.1');
    assert.equal(appendCdpFlags('--remote-debugging-port=0 --remote-debugging-address=127.0.0.1'), '--remote-debugging-port=0 --remote-debugging-address=127.0.0.1');
    assert.equal(stripCdpFlags('--foo --remote-debugging-port=0 --remote-debugging-address=127.0.0.1 bar'), '--foo bar');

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
    const mockStore = new Map([[lnkPath, '--existing-flag']]);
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
    assert.ok(existsSync(join(paths.pluginInstallDir, 'plugin.json')));
    assert.ok(existsSync(join(paths.pluginInstallDir, 'sidecars', 'theme_daemon', 'daemon.mjs')));
    assert.ok(existsSync(paths.userConfigFile));

    const hostAfterInstall = JSON.parse(readFileSync(paths.hostConfigFile, 'utf8'));
    assert.equal(hostAfterInstall.plugins.swarm.enabled, true);
    assert.equal(hostAfterInstall.plugins['agy-pure-theme'].enabled, true);
    assert.equal(hostAfterInstall.sidecars['agy-pure-theme/theme_daemon'].enabled, true);
    assert.equal(hostAfterInstall.userSettings.foo, 1);

    assert.equal(
      mockStore.get(lnkPath),
      '--existing-flag --remote-debugging-port=0 --remote-debugging-address=127.0.0.1',
    );

    // Idempotent second patch must preserve originalArgs in backup
    patchShortcutsWithBackup(paths, { platform: 'win32', shortcutPaths: [lnkPath], adapter });
    const backup = JSON.parse(readFileSync(paths.shortcutBackupFile, 'utf8'));
    assert.equal(backup.shortcuts[lnkPath].originalArgs, '--existing-flag');

    // Uninstall restores shortcut, removes plugin entries from config.json, keeps user theme dir unless purge
    const un = await uninstallPlugin({
      paths,
      platform: 'win32',
      shortcutPaths: [lnkPath],
      adapter,
      cdpCleaner: async () => ({ port: 0, cleaned: 0 }),
    });
    assert.equal(un.ok, true);
    assert.equal(mockStore.get(lnkPath), '--existing-flag');
    assert.equal(existsSync(paths.shortcutBackupFile), false);
    assert.equal(existsSync(paths.pluginInstallDir), false);
    assert.equal(existsSync(paths.userConfigFile), true);

    const hostAfterUninstall = JSON.parse(readFileSync(paths.hostConfigFile, 'utf8'));
    assert.equal(hostAfterUninstall.plugins.swarm.enabled, true);
    assert.equal(hostAfterUninstall.plugins['agy-pure-theme'], undefined);
    assert.equal(hostAfterUninstall.sidecars['agy-pure-theme/theme_daemon'], undefined);

    // Pure helper restore check
    updateHostConfig(paths.hostConfigFile, { enable: false });
    restoreShortcutsFromBackup(paths, { platform: 'win32', shortcutPaths: [lnkPath], adapter });
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});
