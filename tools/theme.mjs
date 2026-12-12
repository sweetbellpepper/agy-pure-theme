import { copyFileSync, existsSync, lstatSync, mkdirSync, realpathSync } from 'node:fs';
import { basename, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CURATED_MONO_FONTS,
  CURATED_UI_FONTS,
  DEFAULT_RAW_CONFIG,
  getPresetCatalog,
  listWallpapers,
  loadRawConfig,
  MAX_WALLPAPER_BYTES,
  normalizeThemeConfig,
  patchRawConfig,
  PRESET_ORDER,
  resolveConfinedWallpaperPath,
  resolvePaths,
  resolvePresetId,
  resolveSurfaceId,
  sanitizeFontFamily,
  saveRawConfig,
  SURFACE_ORDER,
} from '../src/config.mjs';

const VALID_MODES = new Set(['light', 'dark', 'system']);
const VALID_WP_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp']);

export function parseThemeCliArgs(argv = process.argv.slice(2)) {
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--show') opts.show = true;
    else if (arg === '--list') opts.list = true;
    else if (arg === '--reset') opts.reset = true;
    else if (arg === '--pause') opts.paused = true;
    else if (arg === '--resume') opts.paused = false;
    else if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--preset' && argv[i + 1] !== undefined) opts.preset = argv[++i];
    else if (arg === '--mode' && argv[i + 1] !== undefined) opts.themeMode = argv[++i];
    else if (arg === '--surface' && argv[i + 1] !== undefined) opts.surface = argv[++i];
    else if (arg === '--material' && argv[i + 1] !== undefined) opts.material = argv[++i];
    else if (arg === '--wallpaper' && argv[i + 1] !== undefined) opts.wallpaper = argv[++i];
    else if (arg === '--ui-font' && argv[i + 1] !== undefined) opts.uiFont = argv[++i];
    else if (arg === '--mono-font' && argv[i + 1] !== undefined) opts.monoFont = argv[++i];
    else if (arg === '--blur' && argv[i + 1] !== undefined) opts.glassBlur = argv[++i];
    else if (arg === '--radius' && argv[i + 1] !== undefined) opts.cornerRadius = argv[++i];
    else if (arg.startsWith('--')) {
      throw new Error(`Unknown or incomplete option: ${arg}`);
    }
  }
  return opts;
}

function parseBoundedNumber(raw, min, max, flagName) {
  const num = Number(raw);
  if (!Number.isFinite(num) || num < min || num > max) {
    throw new Error(`Invalid ${flagName} "${raw}". Expected number between ${min} and ${max}`);
  }
  return num;
}

function resolveWallpaperOption(rawVal, paths) {
  const val = String(rawVal || '').trim();
  if (val === 'none') return { wallpaper: 'none' };
  if (val === 'ambient' || val === 'builtin') return { wallpaper: 'ambient' };

  const ext = extname(val).toLowerCase();
  if (!VALID_WP_EXTS.has(ext)) {
    throw new Error(
      `Unsupported --wallpaper "${val}". Use none, ambient, or a .png/.jpg/.jpeg/.webp filename/path`,
    );
  }

  mkdirSync(paths.wallpapersDir, { recursive: true });
  const existingInside = resolveConfinedWallpaperPath(paths.wallpapersDir, val);
  if (existingInside) {
    return { wallpaper: 'custom', wallpaperPath: basename(existingInside) };
  }

  const absSource = resolve(val);
  if (!existsSync(absSource)) {
    throw new Error(`Wallpaper file not found: ${absSource}`);
  }
  const stat = lstatSync(absSource);
  if (!stat.isFile() || stat.isSymbolicLink()) {
    throw new Error(`Wallpaper must be a regular non-symlink file: ${absSource}`);
  }
  if (stat.size <= 0 || stat.size > MAX_WALLPAPER_BYTES) {
    throw new Error(`Wallpaper size exceeds limit (${MAX_WALLPAPER_BYTES} bytes): ${absSource}`);
  }

  const cleanName = basename(absSource)
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^[.-]+/, '') || `wallpaper${ext}`;
  const dest = resolve(paths.wallpapersDir, cleanName);
  if (absSource.toLowerCase() !== dest.toLowerCase()) {
    copyFileSync(absSource, dest);
  }
  return { wallpaper: 'custom', wallpaperPath: cleanName };
}

export function applyThemeCliUpdate(opts = {}, paths = resolvePaths()) {
  let baseRaw = opts.reset ? { ...DEFAULT_RAW_CONFIG } : loadRawConfig(paths);
  const patch = {};

  if (opts.preset !== undefined) {
    const resolved = resolvePresetId(opts.preset);
    if (!resolved) {
      throw new Error(`Unknown preset "${opts.preset}". Available: ${PRESET_ORDER.join(', ')}`);
    }
    patch.preset = resolved;
  }

  if (opts.themeMode !== undefined) {
    if (!VALID_MODES.has(opts.themeMode)) {
      throw new Error(`Invalid --mode "${opts.themeMode}". Allowed: light, dark, system`);
    }
    patch.themeMode = opts.themeMode;
  }

  if (opts.surface !== undefined) {
    const resolvedSurface = resolveSurfaceId(opts.surface);
    if (!resolvedSurface) {
      throw new Error(`Invalid --surface "${opts.surface}". Allowed: ${SURFACE_ORDER.join(', ')}`);
    }
    patch.surface = resolvedSurface;
  } else if (opts.material !== undefined) {
    const resolvedMaterial = resolveSurfaceId(opts.material);
    if (!resolvedMaterial) {
      throw new Error(`Invalid --material "${opts.material}". Allowed: ${SURFACE_ORDER.join(', ')}`);
    }
    patch.surface = resolvedMaterial;
  }

  if (opts.glassBlur !== undefined) {
    patch.glassBlur = parseBoundedNumber(opts.glassBlur, 0, 28, '--blur');
  }

  if (opts.cornerRadius !== undefined) {
    patch.cornerRadius = parseBoundedNumber(opts.cornerRadius, 6, 20, '--radius');
  }

  if (opts.wallpaper !== undefined) {
    Object.assign(patch, resolveWallpaperOption(opts.wallpaper, paths));
  }

  if (opts.uiFont !== undefined) {
    patch.uiFont = opts.uiFont === 'none' ? '' : sanitizeFontFamily(opts.uiFont);
  }

  if (opts.monoFont !== undefined) {
    patch.monoFont = opts.monoFont === 'none' ? '' : sanitizeFontFamily(opts.monoFont);
  }

  if (typeof opts.paused === 'boolean') {
    patch.paused = opts.paused;
  }

  const nextRaw = Object.keys(patch).length > 0 ? patchRawConfig(baseRaw, patch) : baseRaw;
  saveRawConfig(paths, nextRaw);

  return {
    configFile: paths.userConfigFile,
    overrides: nextRaw,
    effective: normalizeThemeConfig(nextRaw),
  };
}

function printUsage() {
  console.log(
    [
      'AGY Pure Theme v2.1 CLI',
      'Usage:',
      '  npm run theme -- --show',
      '  npm run theme -- --list',
      `  npm run theme -- --preset <${PRESET_ORDER.join('|')}>`,
      '  npm run theme -- --mode <light|dark|system>',
      `  npm run theme -- --surface <${SURFACE_ORDER.join('|')}>`,
      '  npm run theme -- --blur <0-28> --radius <6-20>',
      '  npm run theme -- --wallpaper <none|ambient|filename-or-path>',
      '  npm run theme -- --ui-font <font-name|none> --mono-font <font-name|none>',
      '  npm run theme -- --pause | --resume',
      '  npm run theme -- --reset',
    ].join('\n'),
  );
}

function main() {
  const opts = parseThemeCliArgs();
  if (opts.help || Object.keys(opts).length === 0) {
    printUsage();
    return;
  }

  const paths = resolvePaths();

  if (opts.list) {
    console.log(
      JSON.stringify(
        {
          presets: getPresetCatalog(),
          surfaces: SURFACE_ORDER,
          uiFonts: CURATED_UI_FONTS,
          monoFonts: CURATED_MONO_FONTS,
          wallpapers: listWallpapers(paths),
        },
        null,
        2,
      ),
    );
    return;
  }

  const hasMutations = Object.keys(opts).some(k => k !== 'show');
  if (opts.show && !hasMutations) {
    const raw = loadRawConfig(paths);
    console.log(
      JSON.stringify(
        {
          configFile: paths.userConfigFile,
          overrides: raw,
          effective: normalizeThemeConfig(raw),
          wallpapers: listWallpapers(paths),
        },
        null,
        2,
      ),
    );
    return;
  }

  const result = applyThemeCliUpdate(opts, paths);
  console.log(JSON.stringify(result, null, 2));
}

function isMainEntry() {
  if (!process.argv[1]) return false;
  try {
    const a = realpathSync(resolve(process.argv[1]));
    const b = realpathSync(fileURLToPath(import.meta.url));
    return process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b;
  } catch {
    return false;
  }
}

if (isMainEntry()) {
  main();
}
