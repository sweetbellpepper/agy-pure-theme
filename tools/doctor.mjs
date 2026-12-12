import { resolvePaths } from '../src/config.mjs';
import { listEligiblePages, readDevToolsPort, resolveDevToolsPortCandidates } from '../src/cdp-transport.mjs';
import { getInstallStatus } from '../src/installer.mjs';
import { ThemeDaemon } from '../sidecars/theme_daemon/daemon.mjs';

async function main() {
  const paths = resolvePaths();
  const status = getInstallStatus(paths);
  const candidates = resolveDevToolsPortCandidates();
  const portInfo = readDevToolsPort(candidates);
  let eligiblePages = [];
  if (portInfo.port) {
    eligiblePages = await listEligiblePages(portInfo.port).catch(() => []);
  }

  // Measure real bundle + daemon memory footprint without touching host DOM
  const daemon = new ThemeDaemon({ paths, pollIntervalMs: 60_000 });
  const bundle = daemon.buildCurrentBundle();
  const mem = process.memoryUsage();
  await daemon.stop({ cleanupDom: false });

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
      dark: bundle.dark,
      cssBytes: Buffer.byteLength(bundle.css, 'utf8'),
      hasWallpaper: Boolean(bundle.wallpaper),
    },
    processMemoryMB: {
      rss: Number((mem.rss / 1048576).toFixed(1)),
      heapUsed: Number((mem.heapUsed / 1048576).toFixed(1)),
      external: Number((mem.external / 1048576).toFixed(1)),
    },
  }, null, 2));
}

await main();
