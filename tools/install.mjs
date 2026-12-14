import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  clearInjectedDomViaCdp,
  getInstallStatus,
  getLiveSidecarProcesses,
  installPlugin,
  restoreShortcutsFromBackup,
  stopRunningDaemon,
  uninstallPlugin,
} from '../src/installer.mjs';
import { resolvePaths } from '../src/config.mjs';

const ROOT_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = new Set(process.argv.slice(2));
const paths = resolvePaths();

async function main() {
  if (args.has('--install')) {
    const res = installPlugin({
      sourceRoot: ROOT_DIR,
      paths,
      resetConfig: args.has('--reset-config'),
    });
    const daemonRestart = args.has('--no-restart')
      ? { skipped: true }
      : await stopRunningDaemon(paths, {
          findLive: () => getLiveSidecarProcesses({ paths }),
        }).catch(() => ({ stopped: false, pid: null, stoppedPids: [] }));
    console.log(JSON.stringify({ ...res, daemonRestart }, null, 2));
    return;
  }
  if (args.has('--uninstall')) {
    const res = await uninstallPlugin({ paths, purge: args.has('--purge') });
    console.log(JSON.stringify(res, null, 2));
    return;
  }
  if (args.has('--clean')) {
    const res = await clearInjectedDomViaCdp();
    console.log(JSON.stringify({ ok: true, ...res }, null, 2));
    return;
  }
  if (args.has('--restore-shortcuts')) {
    const res = restoreShortcutsFromBackup(paths);
    console.log(JSON.stringify(res, null, 2));
    return;
  }
  if (args.has('--status')) {
    const res = getInstallStatus(paths);
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  console.log(
    [
      'AGY Pure Theme v4.2.0 Installer',
      'Usage:',
      '  node tools/install.mjs --install [--reset-config] [--no-restart]  Deploy plugin, enable Sidecar, backup & patch shortcuts',
      '  node tools/install.mjs --uninstall [--purge]       Disable, stop daemon, clean DOM, restore shortcuts, remove plugin',
      '  node tools/install.mjs --clean                     Remove injected DOM via CDP without uninstalling',
      '  node tools/install.mjs --restore-shortcuts         Restore original shortcut arguments only',
      '  node tools/install.mjs --status                    Print current install, daemon & shortcut status',
    ].join('\n'),
  );
}

await main();
