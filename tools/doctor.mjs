import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readJsonSafe, resolvePaths, THEME_PRESETS } from '../src/config.mjs';
import {
  discoverDevToolsPort,
  fetchAttachablePages,
  locateDevToolsPortFiles,
} from '../src/cdp-transport.mjs';
import { getInstallStatus, getLiveSidecarProcesses } from '../src/installer.mjs';
import { ThemeDaemon } from '../sidecars/theme_daemon/daemon.mjs';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

async function main() {
  const paths = resolvePaths();
  const pkg = readJsonSafe(join(REPO_ROOT, 'package.json'), {});
  const status = getInstallStatus(paths);
  const candidates = locateDevToolsPortFiles();
  const portInfo = discoverDevToolsPort(candidates);

  let eligiblePages = [];
  if (portInfo.port) {
    eligiblePages = await fetchAttachablePages(portInfo.port).catch(() => []);
  }

  const silentLogger = { info() {}, warn() {}, error() {} };
  const probeDaemon = new ThemeDaemon({
    paths,
    pollIntervalMs: 60_000,
    logger: silentLogger,
    usePidLock: false,
  });
  const { bundle, config } = probeDaemon.buildCurrentBundle();
  const selfMem = process.memoryUsage();
  await probeDaemon.stop({ cleanupDom: false });

  const cssBytes = bundle.variants
    ? Buffer.byteLength(bundle.variants.light?.css || '', 'utf8')
      + Buffer.byteLength(bundle.variants.dark?.css || '', 'utf8')
    : Buffer.byteLength(bundle.css || '', 'utf8');

  const liveSidecarProcesses = Array.isArray(status.liveSidecarProcesses)
    ? status.liveSidecarProcesses
    : getLiveSidecarProcesses();

  console.log(
    JSON.stringify(
      {
        version: pkg?.version || '2.1.0',
        nodeVersion: process.version,
        status,
        cdp: {
          port: portInfo.port,
          portFile: portInfo.file || null,
          eligiblePageCount: eligiblePages.length,
        },
        bundle: {
          hash: bundle.hash,
          preset: config.preset,
          themeMode: bundle.themeMode,
          surface: config.surface,
          wallpaper: config.wallpaper,
          preserveHostColors: Boolean(THEME_PRESETS[config.preset]?.preserveHostColors),
          paused: Boolean(config.paused),
          cssBytes,
          hasWallpaper: Boolean(
            bundle.wallpaper
              || bundle.variants?.light?.wallpaper
              || bundle.variants?.dark?.wallpaper,
          ),
        },
        liveSidecarProcesses,
        doctorProcessMemoryMB: {
          rss: Number((selfMem.rss / 1048576).toFixed(1)),
          heapUsed: Number((selfMem.heapUsed / 1048576).toFixed(1)),
          external: Number((selfMem.external / 1048576).toFixed(1)),
        },
      },
      null,
      2,
    ),
  );
}

await main();
