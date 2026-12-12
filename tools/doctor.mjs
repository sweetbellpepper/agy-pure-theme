import { resolvePaths } from '../src/config.mjs';
import {
  discoverDebugPort,
  fetchDebugTargets,
  resolveDevToolsPortPaths,
} from '../src/cdp-transport.mjs';
import { getInstallStatus } from '../src/installer.mjs';
import { ThemeDaemon } from '../sidecars/theme_daemon/daemon.mjs';

async function main() {
  const paths = resolvePaths();
  const status = getInstallStatus(paths);
  const candidates = resolveDevToolsPortPaths();
  const portInfo = discoverDebugPort(candidates);
  let eligiblePages = [];
  if (portInfo.port) {
    eligiblePages = await fetchDebugTargets(portInfo.port).catch(() => []);
  }

  const silentLogger = { info() {}, warn() {}, error() {} };
  const probeDaemon = new ThemeDaemon({
    paths,
    pollIntervalMs: 60_000,
    logger: silentLogger,
    usePidLock: false,
  });
  const { bundle } = probeDaemon.buildCurrentBundle();
  const selfMem = process.memoryUsage();
  await probeDaemon.stop({ cleanupDom: false });

  const cssBytes = bundle.variants
    ? Buffer.byteLength(bundle.variants.light.css, 'utf8') + Buffer.byteLength(bundle.variants.dark.css, 'utf8')
    : Buffer.byteLength(bundle.css, 'utf8');

  console.log(JSON.stringify({
    nodeVersion: process.version,
    status,
    cdp: {
      port: portInfo.port,
      portFile: portInfo.file || null,
      eligiblePageCount: eligiblePages.length,
    },
    bundle: {
      hash: bundle.hash,
      themeMode: bundle.themeMode,
      cssBytes,
      hasWallpaper: Boolean(bundle.wallpaper || bundle.variants?.light?.wallpaper || bundle.variants?.dark?.wallpaper),
    },
    runningSidecarMemoryMB: status.daemon?.running
      ? { pid: status.daemon.pid, workingSetMB: status.daemon.workingSetMB }
      : { running: false, note: 'Sidecar is not running yet (starts on next Antigravity launch with CDP port)' },
    selfCheckMemoryMB: {
      rss: Number((selfMem.rss / 1048576).toFixed(1)),
      heapUsed: Number((selfMem.heapUsed / 1048576).toFixed(1)),
      external: Number((selfMem.external / 1048576).toFixed(1)),
    },
  }, null, 2));
}

await main();
