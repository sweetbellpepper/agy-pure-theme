import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import {
  DEFAULT_RAW_CONFIG,
  PLUGIN_ID,
  readJsonSafe,
  resolvePaths,
  SIDECAR_KEY,
  writeJsonAtomic,
} from './config.mjs';
import {
  CdpClient,
  discoverDevToolsPort,
  fetchAttachablePages,
  locateDevToolsPortFiles,
} from './cdp-transport.mjs';
import { REMOVE_EXPRESSION } from './theme-css.mjs';

export const CDP_FLAGS = Object.freeze([
  '--remote-debugging-port=0',
  '--remote-debugging-address=127.0.0.1',
]);

export const DEPLOY_FILES = Object.freeze([
  'plugin.json',
  'package.json',
  'assets/logo.svg',
  'sidecars/theme_daemon/sidecar.json',
  'sidecars/theme_daemon/daemon.mjs',
  'src/palettes.mjs',
  'src/config.mjs',
  'src/theme-css.mjs',
  'src/drawer-ui.mjs',
  'src/cdp-transport.mjs',
]);

export function splitArgsQuoteAware(rawArgs = '') {
  const input = String(rawArgs || '').trim();
  if (!input) return [];
  const tokens = [];
  let token = '';
  let quoteChar = '';

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quoteChar) {
      token += ch;
      if (ch === quoteChar && input[i - 1] !== '\\') {
        quoteChar = '';
      }
    } else if (ch === '"' || ch === "'") {
      quoteChar = ch;
      token += ch;
    } else if (/\s/.test(ch)) {
      if (token) {
        tokens.push(token);
        token = '';
      }
    } else {
      token += ch;
    }
  }
  if (token) tokens.push(token);
  return tokens;
}

function unquoteArgToken(token) {
  const s = String(token || '');
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1);
  }
  return s;
}

export function appendCdpFlags(rawArgs = '') {
  const tokens = splitArgsQuoteAware(rawArgs);
  const hasPort = tokens.some(t => /^--remote-debugging-port(?:=|$)/i.test(unquoteArgToken(t)));
  const hasAddr = tokens.some(t => /^--remote-debugging-address(?:=|$)/i.test(unquoteArgToken(t)));
  if (!hasPort) tokens.push('--remote-debugging-port=0');
  if (!hasAddr) tokens.push('--remote-debugging-address=127.0.0.1');
  return tokens.join(' ');
}

export function stripCdpFlags(rawArgs = '') {
  const tokens = splitArgsQuoteAware(rawArgs);
  const kept = [];
  for (let i = 0; i < tokens.length; i++) {
    const clean = unquoteArgToken(tokens[i]);
    if (/^--remote-debugging-(?:port|address)=/i.test(clean)) {
      continue;
    }
    if (/^--remote-debugging-(?:port|address)$/i.test(clean)) {
      if (i + 1 < tokens.length && !unquoteArgToken(tokens[i + 1]).startsWith('-')) {
        i += 1;
      }
      continue;
    }
    kept.push(tokens[i]);
  }
  return kept.join(' ');
}

function collectAntigravityLinks(dir, maxDepth = 2, depth = 0, out = []) {
  if (!dir || depth > maxDepth || !existsSync(dir)) return out;
  try {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const abs = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (depth < maxDepth) {
          collectAntigravityLinks(abs, maxDepth, depth + 1, out);
        }
      } else if (entry.isFile() && /^antigravity.*\.lnk$/i.test(entry.name)) {
        out.push(abs);
      }
    }
  } catch {
    // Skip inaccessible folders
  }
  return out;
}

export function findWindowsShortcuts({ home, env = process.env } = {}) {
  const appData = env.APPDATA || join(home, 'AppData', 'Roaming');
  const found = [];
  const pushUnique = lnkPath => {
    if (lnkPath && existsSync(lnkPath) && !found.some(x => x.toLowerCase() === lnkPath.toLowerCase())) {
      found.push(lnkPath);
    }
  };

  for (const lnk of collectAntigravityLinks(join(home, 'Desktop'), 0)) pushUnique(lnk);
  for (const lnk of collectAntigravityLinks(join(home, 'OneDrive', 'Desktop'), 0)) pushUnique(lnk);
  if (env.OneDrive) {
    for (const lnk of collectAntigravityLinks(join(env.OneDrive, 'Desktop'), 0)) pushUnique(lnk);
  }

  const startMenuDir = join(appData, 'Microsoft', 'Windows', 'Start Menu', 'Programs');
  for (const lnk of collectAntigravityLinks(startMenuDir, 2)) pushUnique(lnk);

  const taskbarDir = join(
    appData,
    'Microsoft',
    'Internet Explorer',
    'Quick Launch',
    'User Pinned',
    'TaskBar',
  );
  for (const lnk of collectAntigravityLinks(taskbarDir, 0)) pushUnique(lnk);

  return found;
}

function runPowerShellEncoded(script, timeoutMs = 10000) {
  const fullScript = `$ProgressPreference = 'SilentlyContinue'; ${script}`;
  const encoded = Buffer.from(fullScript, 'utf16le').toString('base64');
  return execFileSync(
    'powershell.exe',
    ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', encoded],
    { encoding: 'utf8', windowsHide: true, timeout: timeoutMs, stdio: ['ignore', 'pipe', 'pipe'] },
  ).trim();
}

export const defaultShortcutAdapter = {
  readTargetPath(lnkPath) {
    const b64Path = Buffer.from(lnkPath, 'utf8').toString('base64');
    const ps = [
      `$p = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('${b64Path}'))`,
      '$ws = New-Object -ComObject WScript.Shell',
      '$sc = $ws.CreateShortcut($p)',
      'Write-Output $sc.TargetPath',
    ].join('; ');
    try {
      return runPowerShellEncoded(ps);
    } catch {
      return '';
    }
  },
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

export function isAntigravityShortcutTarget(lnkPath, adapter = defaultShortcutAdapter) {
  if (!adapter || typeof adapter.readTargetPath !== 'function') return true;
  const target = String(adapter.readTargetPath(lnkPath) || '').trim();
  if (!target) return false;
  return /(?:^|[\\/])antigravity[^\\/]*\.exe$/i.test(target) && !/unins/i.test(target);
}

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

export function ensureUserThemeDefaults(paths = resolvePaths(), { resetConfig = false } = {}) {
  mkdirSync(paths.userThemeDir, { recursive: true });
  let createdConfig = false;
  let createdCustomCss = false;

  if (resetConfig || !existsSync(paths.userConfigFile)) {
    writeJsonAtomic(paths.userConfigFile, { ...DEFAULT_RAW_CONFIG });
    createdConfig = true;
  }

  if (!existsSync(paths.customCssFile)) {
    writeFileSync(
      paths.customCssFile,
      [
        '/* AGY Pure Theme v4.1.1 — Optional custom CSS overrides (hot-reloaded automatically) */',
        '/* External @import and remote url() are stripped for strict offline safety. */',
        '',
      ].join('\n'),
      'utf8',
    );
    createdCustomCss = true;
  }

  return {
    userThemeDir: paths.userThemeDir,
    createdConfig,
    resetConfig: Boolean(resetConfig),
    createdCustomCss,
  };
}

export function updateHostConfig(hostConfigFile, { enable = true } = {}) {
  const existing = readJsonSafe(hostConfigFile, {});
  const next = existing && typeof existing === 'object' ? { ...existing } : {};
  next.plugins = next.plugins && typeof next.plugins === 'object' ? { ...next.plugins } : {};
  next.sidecars = next.sidecars && typeof next.sidecars === 'object' ? { ...next.sidecars } : {};

  if (enable) {
    const prevPlugin = next.plugins[PLUGIN_ID];
    next.plugins[PLUGIN_ID] =
      prevPlugin && typeof prevPlugin === 'object'
        ? { ...prevPlugin, enabled: true }
        : { enabled: true };
    const prevSidecar = next.sidecars[SIDECAR_KEY];
    next.sidecars[SIDECAR_KEY] =
      prevSidecar && typeof prevSidecar === 'object'
        ? { ...prevSidecar, enabled: true }
        : { enabled: true };
  } else {
    delete next.plugins[PLUGIN_ID];
    delete next.sidecars[SIDECAR_KEY];
  }

  writeJsonAtomic(hostConfigFile, next);
  return { hostConfigFile, enabled: enable };
}

export function patchShortcutsWithBackup(
  paths = resolvePaths(),
  { platform = process.platform, shortcutPaths = null, adapter = defaultShortcutAdapter } = {},
) {
  if (platform !== 'win32') {
    return { supported: false, patched: [], backupFile: paths.shortcutBackupFile };
  }

  const rawTargets = Array.isArray(shortcutPaths)
    ? shortcutPaths.filter(p => existsSync(p))
    : findWindowsShortcuts({ home: paths.home });
  const targets = rawTargets.filter(p => isAntigravityShortcutTarget(p, adapter));

  const existingBackup = readJsonSafe(paths.shortcutBackupFile, null);
  const backup =
    existingBackup && typeof existingBackup === 'object' && existingBackup.shortcuts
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
    patched.push({
      path: lnk,
      originalArgs: backup.shortcuts[lnk].originalArgs,
      currentArgs: nextArgs,
    });
  }

  if (patched.length > 0) {
    writeJsonAtomic(paths.shortcutBackupFile, backup);
  }
  return { supported: true, patched, backupFile: paths.shortcutBackupFile };
}

export function restoreShortcutsFromBackup(
  paths = resolvePaths(),
  { platform = process.platform, shortcutPaths = null, adapter = defaultShortcutAdapter } = {},
) {
  if (platform !== 'win32') {
    return { supported: false, restored: [] };
  }

  const backup = readJsonSafe(paths.shortcutBackupFile, null);
  const restored = [];

  if (backup?.shortcuts && typeof backup.shortcuts === 'object') {
    for (const [lnk, rec] of Object.entries(backup.shortcuts)) {
      if (!existsSync(lnk)) continue;
      const orig =
        typeof rec?.originalArgs === 'string'
          ? rec.originalArgs
          : stripCdpFlags(adapter.readArgs(lnk));
      adapter.writeArgs(lnk, orig);
      restored.push({ path: lnk, restoredArgs: orig });
    }
    try {
      unlinkSync(paths.shortcutBackupFile);
    } catch {}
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
  readPort = () => discoverDevToolsPort(locateDevToolsPortFiles()),
  listPages = fetchAttachablePages,
  connectSession = wsUrl => CdpClient.connect(wsUrl),
} = {}) {
  const { port } = readPort();
  if (!port) return { port: 0, cleaned: 0 };
  const pages = await listPages(port).catch(() => []);
  let cleaned = 0;
  for (const page of pages) {
    let session = null;
    try {
      session = await connectSession(page.webSocketDebuggerUrl);
      await session.evaluate(REMOVE_EXPRESSION);
      cleaned += 1;
    } catch {
      // Ignore closed/inaccessible pages
    } finally {
      session?.close();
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

function inspectProcessByPid(pid) {
  if (process.platform === 'win32') {
    try {
      const ps = [
        `$p = Get-CimInstance Win32_Process -Filter "ProcessId=${Number(pid)}" -ErrorAction SilentlyContinue`,
        'if ($p) {',
        '  $gp = Get-Process -Id $p.ProcessId -ErrorAction SilentlyContinue',
        '  $ws = if ($gp) { $gp.WorkingSet64 } else { [int64]$p.WorkingSetSize }',
        '  $priv = if ($gp) { $gp.PrivateMemorySize64 } else { [int64]$p.PrivatePageCount }',
        '  @{ pid=[int]$p.ProcessId; cmd=[string]$p.CommandLine; ws=$ws; priv=$priv } | ConvertTo-Json -Compress',
        '}',
      ].join('; ');
      const out = runPowerShellEncoded(ps, 8000);
      if (!out) return null;
      const parsed = JSON.parse(out);
      return {
        pid: Number(parsed?.pid) || Number(pid),
        commandLine: String(parsed?.cmd || ''),
        workingSetBytes: Number(parsed?.ws) || 0,
        privateBytes: Number(parsed?.priv) || 0,
      };
    } catch {
      return null;
    }
  }
  return null;
}

export function getLiveSidecarProcesses({
  platform = process.platform,
  runner = runPowerShellEncoded,
  paths = resolvePaths(),
} = {}) {
  if (platform !== 'win32') return [];
  const lock = paths?.pidFile ? readJsonSafe(paths.pidFile, null) : null;
  const lockPid = Number.isInteger(Number(lock?.pid)) && Number(lock.pid) > 0 ? Number(lock.pid) : 0;
  try {
    const ps = [
      '$all = Get-CimInstance Win32_Process -ErrorAction SilentlyContinue',
      `$lockPid = ${lockPid}`,
      "$procs = $all | Where-Object { ($_.Name -match '^(?:node|Antigravity)\\.exe$') -and $_.CommandLine -and ($_.CommandLine -match 'daemon\\.mjs') -and (($_.CommandLine -match 'agy-pure-theme|theme_daemon') -or ($lockPid -gt 0 -and [int]$_.ProcessId -eq $lockPid)) }",
      '$items = @()',
      'foreach ($p in $procs) {',
      '  $gp = Get-Process -Id $p.ProcessId -ErrorAction SilentlyContinue',
      '  $ws = if ($gp) { [int64]$gp.WorkingSet64 } else { [int64]$p.WorkingSetSize }',
      '  $priv = if ($gp) { [int64]$gp.PrivateMemorySize64 } else { [int64]$p.PrivatePageCount }',
      '  $items += @{ pid=[int]$p.ProcessId; ws=$ws; priv=$priv; cmd=[string]$p.CommandLine }',
      '}',
      'ConvertTo-Json -InputObject $items -Compress',
    ].join('; ');
    const out = runner(ps, 8000);
    if (!out) return [];
    const parsed = JSON.parse(out);
    const list = Array.isArray(parsed) ? parsed : [parsed];
    return list
      .filter(item => item && Number.isInteger(Number(item.pid)) && Number(item.pid) !== process.pid)
      .map(item => ({
        pid: Number(item.pid),
        workingSetMB: Number(((Number(item.ws) || 0) / 1048576).toFixed(1)),
        privateMB: Number(((Number(item.priv) || 0) / 1048576).toFixed(1)),
        commandLine: String(item.cmd || ''),
      }));
  } catch {
    return [];
  }
}

export function inspectRunningDaemon(paths = resolvePaths(), inspector = inspectProcessByPid) {
  const lock = readJsonSafe(paths.pidFile, null);
  const pid = Number(lock?.pid);
  if (!Number.isInteger(pid) || pid <= 0 || !isPidRunning(pid)) {
    return { running: false, pid: null, workingSetMB: null, privateMB: null };
  }
  const info = inspector(pid);
  if (info && info.commandLine && !/theme_daemon|daemon\.mjs/i.test(info.commandLine)) {
    return { running: false, pid: null, workingSetMB: null, privateMB: null };
  }
  return {
    running: true,
    pid,
    workingSetMB: info?.workingSetBytes ? Number((info.workingSetBytes / 1048576).toFixed(1)) : null,
    privateMB: info?.privateBytes ? Number((info.privateBytes / 1048576).toFixed(1)) : null,
  };
}

export async function stopRunningDaemon(
  paths = resolvePaths(),
  {
    inspector = inspectProcessByPid,
    killFn = (pid, sig) => process.kill(pid, sig),
    sleepMs = ms => new Promise(r => setTimeout(r, ms)),
    maxWaitMs = 2000,
    findLive = null,
  } = {},
) {
  const pidsToStop = new Set();
  const status = inspectRunningDaemon(paths, inspector);
  if (status.running && status.pid) {
    pidsToStop.add(status.pid);
  }
  if (typeof findLive === 'function') {
    for (const proc of findLive()) {
      if (proc?.pid) pidsToStop.add(proc.pid);
    }
  }

  if (pidsToStop.size === 0) {
    try {
      if (paths.pidFile && existsSync(paths.pidFile)) unlinkSync(paths.pidFile);
    } catch {}
    return { stopped: false, pid: null, stoppedPids: [] };
  }

  const stoppedPids = [];
  for (const pid of pidsToStop) {
    try {
      killFn(pid, 'SIGTERM');
    } catch {
      // Ignore already exited
    }
  }

  const deadline = Date.now() + maxWaitMs;
  while (Date.now() < deadline) {
    const remaining = [...pidsToStop].filter(pid => isPidRunning(pid));
    if (remaining.length === 0) break;
    await sleepMs(60);
  }

  for (const pid of pidsToStop) {
    if (!isPidRunning(pid)) stoppedPids.push(pid);
  }

  try {
    if (paths.pidFile && existsSync(paths.pidFile)) unlinkSync(paths.pidFile);
  } catch {}

  return {
    stopped: stoppedPids.length > 0,
    pid: stoppedPids[0] ?? [...pidsToStop][0] ?? null,
    stoppedPids,
  };
}

async function rmDirWithRetry(dirPath, { retries = 5, delayMs = 150 } = {}) {
  let lastErr = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      rmSync(dirPath, { recursive: true, force: true });
      return true;
    } catch (err) {
      lastErr = err;
      const transient = err?.code === 'EBUSY' || err?.code === 'EPERM' || err?.code === 'ENOTEMPTY';
      if (!transient || attempt === retries) throw err;
      await new Promise(r => setTimeout(r, delayMs * (attempt + 1)));
    }
  }
  if (lastErr) throw lastErr;
  return false;
}

export function installPlugin({
  sourceRoot,
  paths = resolvePaths(),
  platform = process.platform,
  resetConfig = false,
  shortcutPaths = null,
  adapter = defaultShortcutAdapter,
} = {}) {
  const deployed = deployPluginFiles(sourceRoot, paths);
  const userDefaults = ensureUserThemeDefaults(paths, { resetConfig });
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
  daemonStopper = p => stopRunningDaemon(p, { findLive: () => getLiveSidecarProcesses({ platform, paths: p }) }),
} = {}) {
  // 1. Disable in host config first so host/daemon cease restarting or re-injecting immediately
  updateHostConfig(paths.hostConfigFile, { enable: false });

  // 2. Stop running daemon process and wait for handle release
  const daemonStop = await daemonStopper(paths).catch(() => ({ stopped: false, pid: null, stoppedPids: [] }));

  // 3. Remove any injected DOM via CDP
  const domCleanup = await cdpCleaner().catch(() => ({ port: 0, cleaned: 0 }));

  // 4. Restore shortcut arguments from backup
  const shortcuts = restoreShortcutsFromBackup(paths, { platform, shortcutPaths, adapter });

  // 5. Ensure host config keys remain cleanly removed
  const host = updateHostConfig(paths.hostConfigFile, { enable: false });

  // 6. Remove installed plugin directory (with Windows EBUSY retry)
  let removedInstallDir = false;
  if (existsSync(paths.pluginInstallDir)) {
    await rmDirWithRetry(paths.pluginInstallDir);
    removedInstallDir = true;
  }

  let purgedUserDir = false;
  if (purge && existsSync(paths.userThemeDir)) {
    await rmDirWithRetry(paths.userThemeDir);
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

export function getInstallStatus(
  paths = resolvePaths(),
  { platform = process.platform, adapter = defaultShortcutAdapter, inspector = inspectProcessByPid } = {},
) {
  const hostCfg = readJsonSafe(paths.hostConfigFile, {});
  const backup = readJsonSafe(paths.shortcutBackupFile, null);
  const userCfg = readJsonSafe(paths.userConfigFile, null);
  const daemon = inspectRunningDaemon(paths, inspector);
  const liveSidecarProcesses = getLiveSidecarProcesses({ platform, paths });
  const shortcuts =
    platform === 'win32'
      ? findWindowsShortcuts({ home: paths.home })
          .filter(p => isAntigravityShortcutTarget(p, adapter))
          .map(p => ({
            path: p,
            args: adapter.readArgs(p),
            hasBackup: Boolean(backup?.shortcuts?.[p]),
          }))
      : [];

  return {
    pluginId: PLUGIN_ID,
    sidecarKey: SIDECAR_KEY,
    installed:
      existsSync(join(paths.pluginInstallDir, 'plugin.json'))
      && existsSync(join(paths.pluginInstallDir, 'sidecars', 'theme_daemon', 'sidecar.json')),
    installDir: paths.pluginInstallDir,
    pluginEnabledInHostConfig: hostCfg?.plugins?.[PLUGIN_ID]?.enabled === true,
    sidecarEnabledInHostConfig: hostCfg?.sidecars?.[SIDECAR_KEY]?.enabled === true,
    daemon,
    liveSidecarProcesses,
    userThemeDir: paths.userThemeDir,
    userConfig: userCfg,
    shortcuts,
  };
}
