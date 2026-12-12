import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  renameSync,
  rmSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import {
  DEFAULT_CONFIG,
  PLUGIN_ID,
  readJsonSafe,
  resolvePaths,
  SIDECAR_KEY,
} from './config.mjs';
import {
  CdpClient,
  discoverDebugPort,
  fetchDebugTargets,
  resolveDevToolsPortPaths,
} from './cdp-transport.mjs';
import { REMOVE_EXPRESSION } from './theme-css.mjs';

export const CDP_FLAGS = Object.freeze([
  '--remote-debugging-port=0',
  '--remote-debugging-address=127.0.0.1',
]);

const DEPLOY_FILES = Object.freeze([
  'plugin.json',
  'package.json',
  'assets/logo.svg',
  'sidecars/theme_daemon/sidecar.json',
  'sidecars/theme_daemon/daemon.mjs',
  'src/config.mjs',
  'src/theme-css.mjs',
  'src/cdp-transport.mjs',
]);

function writeJsonAtomic(filePath, data) {
  mkdirSync(dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  writeFileSync(tmpPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  renameSync(tmpPath, filePath);
}

export function splitArgsQuoteAware(rawArgs = '') {
  const str = String(rawArgs || '').trim();
  if (!str) return [];
  const tokens = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
      current += ch;
    } else if (!inQuotes && /\s/.test(ch)) {
      if (current) {
        tokens.push(current);
        current = '';
      }
    } else {
      current += ch;
    }
  }
  if (current) tokens.push(current);
  return tokens;
}

export function appendCdpFlags(rawArgs = '') {
  const tokens = splitArgsQuoteAware(rawArgs);
  const stripQuotes = s => s.replace(/^"|"$/g, '');
  const hasPort = tokens.some(t => /^--remote-debugging-port(?:=|$)/i.test(stripQuotes(t)));
  const hasAddr = tokens.some(t => /^--remote-debugging-address(?:=|$)/i.test(stripQuotes(t)));
  if (!hasPort) tokens.push('--remote-debugging-port=0');
  if (!hasAddr) tokens.push('--remote-debugging-address=127.0.0.1');
  return tokens.join(' ');
}

export function stripCdpFlags(rawArgs = '') {
  const tokens = splitArgsQuoteAware(rawArgs);
  const stripQuotes = s => s.replace(/^"|"$/g, '');
  return tokens
    .filter(t => {
      const clean = stripQuotes(t);
      return !/^--remote-debugging-port(?:=|$)/i.test(clean)
        && !/^--remote-debugging-address(?:=|$)/i.test(clean);
    })
    .join(' ');
}

function collectAntigravityLinks(dir, out = []) {
  if (!dir || !existsSync(dir)) return out;
  try {
    for (const ent of readdirSync(dir, { withFileTypes: true })) {
      const abs = join(dir, ent.name);
      if (ent.isDirectory()) collectAntigravityLinks(abs, out);
      else if (ent.isFile() && /^antigravity.*\.lnk$/i.test(ent.name)) out.push(abs);
    }
  } catch {}
  return out;
}

export function findWindowsShortcuts({ home, env = process.env } = {}) {
  const appData = env.APPDATA || join(home, 'AppData', 'Roaming');
  const found = [];
  const push = p => {
    if (p && existsSync(p) && !found.some(x => x.toLowerCase() === p.toLowerCase())) {
      found.push(p);
    }
  };

  push(join(home, 'Desktop', 'Antigravity.lnk'));
  push(join(home, 'OneDrive', 'Desktop', 'Antigravity.lnk'));

  const startMenuDir = join(appData, 'Microsoft', 'Windows', 'Start Menu', 'Programs');
  for (const lnk of collectAntigravityLinks(startMenuDir)) push(lnk);

  const taskbarDir = join(appData, 'Microsoft', 'Internet Explorer', 'Quick Launch', 'User Pinned', 'TaskBar');
  for (const lnk of collectAntigravityLinks(taskbarDir)) push(lnk);

  return found;
}

function runPowerShellEncoded(script) {
  const fullScript = `$ProgressPreference = 'SilentlyContinue'; ${script}`;
  const encoded = Buffer.from(fullScript, 'utf16le').toString('base64');
  return execFileSync(
    'powershell.exe',
    ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', encoded],
    { encoding: 'utf8', windowsHide: true, timeout: 10000, stdio: ['ignore', 'pipe', 'pipe'] },
  ).trim();
}

export const defaultShortcutAdapter = {
  readArgs(lnkPath) {
    const b64Path = Buffer.from(lnkPath, 'utf8').toString('base64');
    const ps = [
      `$p = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('${b64Path}'))`,
      '$ws = New-Object -ComObject WScript.Shell',
      '$sc = $ws.CreateShortcut($p)',
      'Write-Output $sc.Arguments',
    ].join('; ');
    return runPowerShellEncoded(ps);
  },
  writeArgs(lnkPath, nextArgs) {
    const b64Path = Buffer.from(lnkPath, 'utf8').toString('base64');
    const b64Args = Buffer.from(String(nextArgs || ''), 'utf8').toString('base64');
    const ps = [
      `$p = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('${b64Path}'))`,
      `$a = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('${b64Args}'))`,
      '$ws = New-Object -ComObject WScript.Shell',
      '$sc = $ws.CreateShortcut($p)',
      '$sc.Arguments = $a',
      '$sc.Save()',
    ].join('; ');
    runPowerShellEncoded(ps);
  },
};

export function deployPluginFiles(sourceRoot, paths = resolvePaths()) {
  const root = resolve(sourceRoot);
  const copied = [];
  for (const rel of DEPLOY_FILES) {
    const src = join(root, rel);
    const dst = join(paths.pluginInstallDir, rel);
    if (!existsSync(src)) {
      throw new Error(`Missing plugin source file: ${src}`);
    }
    mkdirSync(dirname(dst), { recursive: true });
    copyFileSync(src, dst);
    copied.push(rel);
  }
  return { installDir: paths.pluginInstallDir, copied };
}

export function ensureUserThemeDefaults(paths = resolvePaths()) {
  mkdirSync(paths.userThemeDir, { recursive: true });
  mkdirSync(paths.wallpapersDir, { recursive: true });
  let createdConfig = false;
  let createdCustomCss = false;

  if (!existsSync(paths.userConfigFile)) {
    // Minimal override model: only write preset so switching preset never leaves stale overrides
    writeJsonAtomic(paths.userConfigFile, {
      preset: DEFAULT_CONFIG.preset,
    });
    createdConfig = true;
  }

  if (!existsSync(paths.customCssFile)) {
    writeFileSync(
      paths.customCssFile,
      [
        '/* AGY Pure Theme — Optional custom CSS overrides (hot-reloaded automatically) */',
        '/* External @import and http(s) url() are stripped for strict offline safety. */',
        '',
      ].join('\n'),
      'utf8',
    );
    createdCustomCss = true;
  }

  return { userThemeDir: paths.userThemeDir, createdConfig, createdCustomCss };
}

export function updateHostConfig(hostConfigFile, { enable = true } = {}) {
  const existing = readJsonSafe(hostConfigFile, {});
  const next = existing && typeof existing === 'object' ? { ...existing } : {};
  next.plugins = next.plugins && typeof next.plugins === 'object' ? { ...next.plugins } : {};
  next.sidecars = next.sidecars && typeof next.sidecars === 'object' ? { ...next.sidecars } : {};

  if (enable) {
    const prevPlugin = next.plugins[PLUGIN_ID];
    next.plugins[PLUGIN_ID] = prevPlugin && typeof prevPlugin === 'object'
      ? { ...prevPlugin, enabled: true }
      : { enabled: true };
    const prevSidecar = next.sidecars[SIDECAR_KEY];
    next.sidecars[SIDECAR_KEY] = prevSidecar && typeof prevSidecar === 'object'
      ? { ...prevSidecar, enabled: true }
      : { enabled: true };
  } else {
    delete next.plugins[PLUGIN_ID];
    delete next.sidecars[SIDECAR_KEY];
  }

  writeJsonAtomic(hostConfigFile, next);
  return { hostConfigFile, enabled: enable };
}

export function patchShortcutsWithBackup(paths = resolvePaths(), {
  platform = process.platform,
  shortcutPaths = null,
  adapter = defaultShortcutAdapter,
} = {}) {
  if (platform !== 'win32') {
    return { supported: false, patched: [], backupFile: paths.shortcutBackupFile };
  }

  const targets = Array.isArray(shortcutPaths)
    ? shortcutPaths.filter(p => existsSync(p))
    : findWindowsShortcuts({ home: paths.home });
  const existingBackup = readJsonSafe(paths.shortcutBackupFile, null);
  const backup = existingBackup && typeof existingBackup === 'object' && existingBackup.shortcuts
    ? { ...existingBackup, shortcuts: { ...existingBackup.shortcuts } }
    : { version: 1, createdAt: new Date().toISOString(), shortcuts: {} };

  const patched = [];
  for (const lnk of targets) {
    const currentArgs = adapter.readArgs(lnk);
    if (!Object.prototype.hasOwnProperty.call(backup.shortcuts, lnk)) {
      backup.shortcuts[lnk] = { originalArgs: currentArgs };
    }
    const nextArgs = appendCdpFlags(currentArgs);
    if (nextArgs !== String(currentArgs || '').trim()) {
      adapter.writeArgs(lnk, nextArgs);
    }
    patched.push({ path: lnk, originalArgs: backup.shortcuts[lnk].originalArgs, currentArgs: nextArgs });
  }

  if (patched.length > 0) {
    writeJsonAtomic(paths.shortcutBackupFile, backup);
  }
  return { supported: true, patched, backupFile: paths.shortcutBackupFile };
}

export function restoreShortcutsFromBackup(paths = resolvePaths(), {
  platform = process.platform,
  shortcutPaths = null,
  adapter = defaultShortcutAdapter,
} = {}) {
  if (platform !== 'win32') {
    return { supported: false, restored: [] };
  }

  const backup = readJsonSafe(paths.shortcutBackupFile, null);
  const restored = [];

  if (backup?.shortcuts && typeof backup.shortcuts === 'object') {
    for (const [lnk, rec] of Object.entries(backup.shortcuts)) {
      if (!existsSync(lnk)) continue;
      const orig = typeof rec?.originalArgs === 'string' ? rec.originalArgs : stripCdpFlags(adapter.readArgs(lnk));
      adapter.writeArgs(lnk, orig);
      restored.push({ path: lnk, restoredArgs: orig });
    }
    try { unlinkSync(paths.shortcutBackupFile); } catch {}
  } else if (Array.isArray(shortcutPaths)) {
    for (const lnk of shortcutPaths) {
      if (!existsSync(lnk)) continue;
      const cleaned = stripCdpFlags(adapter.readArgs(lnk));
      adapter.writeArgs(lnk, cleaned);
      restored.push({ path: lnk, restoredArgs: cleaned });
    }
  }

  return { supported: true, restored };
}

export async function clearInjectedDomViaCdp({
  readPort = () => discoverDebugPort(resolveDevToolsPortPaths()),
  listPages = fetchDebugTargets,
  connectSession = wsUrl => CdpClient.connect(wsUrl),
} = {}) {
  const { port } = readPort();
  if (!port) return { port: 0, cleaned: 0 };
  const pages = await listPages(port).catch(() => []);
  let cleaned = 0;
  for (const page of pages) {
    let s = null;
    try {
      s = await connectSession(page.webSocketDebuggerUrl);
      await s.evaluate(REMOVE_EXPRESSION);
      cleaned += 1;
    } catch {
    } finally {
      s?.close();
    }
  }
  return { port, cleaned };
}

function isPidRunning(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return err?.code === 'EPERM';
  }
}

function defaultProcessInspector(pid) {
  if (process.platform === 'win32') {
    try {
      const cmd = runPowerShellEncoded(
        `$p = Get-CimInstance Win32_Process -Filter "ProcessId=${Number(pid)}" -ErrorAction SilentlyContinue; if ($p) { @{ cmd=$p.CommandLine; ws=$p.WorkingSetSize } | ConvertTo-Json -Compress }`,
      );
      if (!cmd) return null;
      const parsed = JSON.parse(cmd);
      return { commandLine: String(parsed?.cmd || ''), workingSetBytes: Number(parsed?.ws) || 0 };
    } catch {
      return null;
    }
  }
  return null;
}

export function inspectRunningDaemon(paths = resolvePaths(), inspector = defaultProcessInspector) {
  const lock = readJsonSafe(paths.pidLockFile, null);
  const pid = Number(lock?.pid);
  if (!Number.isInteger(pid) || pid <= 0 || !isPidRunning(pid)) {
    return { running: false, pid: null, workingSetMB: null };
  }
  const info = inspector(pid);
  if (info && info.commandLine && !/theme_daemon|daemon\.mjs/i.test(info.commandLine)) {
    return { running: false, pid: null, workingSetMB: null };
  }
  return {
    running: true,
    pid,
    workingSetMB: info?.workingSetBytes ? Number((info.workingSetBytes / 1048576).toFixed(1)) : null,
  };
}

export async function stopRunningDaemon(paths = resolvePaths(), {
  inspector = defaultProcessInspector,
  killFn = (pid, sig) => process.kill(pid, sig),
  sleepMs = ms => new Promise(r => setTimeout(r, ms)),
  maxWaitMs = 1500,
} = {}) {
  const status = inspectRunningDaemon(paths, inspector);
  if (!status.running || !status.pid) return { stopped: false, pid: null };

  try {
    killFn(status.pid, 'SIGTERM');
  } catch {
    return { stopped: false, pid: status.pid };
  }

  const deadline = Date.now() + maxWaitMs;
  while (Date.now() < deadline) {
    if (!isPidRunning(status.pid)) break;
    await sleepMs(60);
  }

  try {
    if (existsSync(paths.pidLockFile)) unlinkSync(paths.pidLockFile);
  } catch {}
  return { stopped: !isPidRunning(status.pid), pid: status.pid };
}

export function installPlugin({
  sourceRoot,
  paths = resolvePaths(),
  platform = process.platform,
  shortcutPaths = null,
  adapter = defaultShortcutAdapter,
} = {}) {
  const deployed = deployPluginFiles(sourceRoot, paths);
  const userDefaults = ensureUserThemeDefaults(paths);
  const host = updateHostConfig(paths.hostConfigFile, { enable: true });
  const shortcuts = patchShortcutsWithBackup(paths, { platform, shortcutPaths, adapter });
  return { ok: true, deployed, userDefaults, host, shortcuts };
}

export async function uninstallPlugin({
  paths = resolvePaths(),
  platform = process.platform,
  purge = false,
  shortcutPaths = null,
  adapter = defaultShortcutAdapter,
  cdpCleaner = clearInjectedDomViaCdp,
  daemonStopper = p => stopRunningDaemon(p),
} = {}) {
  // 1. Mark disabled first so any watching daemon halts re-injection immediately
  const host = updateHostConfig(paths.hostConfigFile, { enable: false });
  // 2. Stop running daemon process before touching plugin files (prevents Windows EBUSY)
  const daemonStop = await daemonStopper(paths).catch(() => ({ stopped: false, pid: null }));
  // 3. Clean injected DOM over CDP as guarantee
  const domCleanup = await cdpCleaner().catch(() => ({ port: 0, cleaned: 0 }));
  // 4. Restore backed-up shortcut arguments
  const shortcuts = restoreShortcutsFromBackup(paths, { platform, shortcutPaths, adapter });

  let removedInstallDir = false;
  if (existsSync(paths.pluginInstallDir)) {
    rmSync(paths.pluginInstallDir, { recursive: true, force: true });
    removedInstallDir = true;
  }

  let purgedUserDir = false;
  if (purge && existsSync(paths.userThemeDir)) {
    rmSync(paths.userThemeDir, { recursive: true, force: true });
    purgedUserDir = true;
  }

  return {
    ok: true,
    host,
    daemonStop,
    domCleanup,
    shortcuts,
    removedInstallDir,
    purgedUserDir,
  };
}

export function getInstallStatus(paths = resolvePaths(), {
  platform = process.platform,
  adapter = defaultShortcutAdapter,
  inspector = defaultProcessInspector,
} = {}) {
  const hostCfg = readJsonSafe(paths.hostConfigFile, {});
  const backup = readJsonSafe(paths.shortcutBackupFile, null);
  const userCfg = readJsonSafe(paths.userConfigFile, null);
  const daemon = inspectRunningDaemon(paths, inspector);
  const shortcuts = platform === 'win32'
    ? findWindowsShortcuts({ home: paths.home }).map(p => ({
        path: p,
        args: adapter.readArgs(p),
        hasBackup: Boolean(backup?.shortcuts?.[p]),
      }))
    : [];

  return {
    pluginId: PLUGIN_ID,
    sidecarKey: SIDECAR_KEY,
    installed: existsSync(join(paths.pluginInstallDir, 'plugin.json'))
      && existsSync(join(paths.pluginInstallDir, 'sidecars', 'theme_daemon', 'sidecar.json')),
    installDir: paths.pluginInstallDir,
    pluginEnabledInHostConfig: hostCfg?.plugins?.[PLUGIN_ID]?.enabled === true,
    sidecarEnabledInHostConfig: hostCfg?.sidecars?.[SIDECAR_KEY]?.enabled === true,
    daemon,
    userThemeDir: paths.userThemeDir,
    userConfig: userCfg,
    shortcuts,
  };
}
