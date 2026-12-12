import { copyFileSync, existsSync, mkdirSync, realpathSync, renameSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, isAbsolute, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  normalizeThemeConfig,
  PRESET_OVERRIDE_KEYS,
  PRESETS,
  readJsonSafe,
  resolvePaths,
  sanitizeFontFamily,
} from '../src/config.mjs';

function writeJsonAtomic(filePath, data) {
  mkdirSync(dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  writeFileSync(tmpPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  renameSync(tmpPath, filePath);
}

export function parseThemeCliArgs(argv = process.argv.slice(2)) {
  const opts = { show: false, resetOverrides: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--show') opts.show = true;
    else if (a === '--reset') opts.resetOverrides = true;
    else if (a === '--preset' && argv[i + 1] !== undefined) opts.preset = argv[++i];
    else if (a === '--mode' && argv[i + 1] !== undefined) opts.themeMode = argv[++i];
    else if (a === '--material' && argv[i + 1] !== undefined) opts.material = argv[++i];
    else if (a === '--wallpaper' && argv[i + 1] !== undefined) opts.wallpaper = argv[++i];
    else if (a === '--ui-font' && argv[i + 1] !== undefined) opts.uiFont = argv[++i];
    else if (a === '--mono-font' && argv[i + 1] !== undefined) opts.monoFont = argv[++i];
    else if (a === '--help' || a === '-h') opts.help = true;
  }
  return opts;
}

export function applyThemeCliUpdate(opts, paths = resolvePaths()) {
  const existing = readJsonSafe(paths.userConfigFile, {});
  const next = existing && typeof existing === 'object' ? { ...existing } : {};

  if (opts.resetOverrides) {
    for (const k of PRESET_OVERRIDE_KEYS) delete next[k];
    delete next.uiFont;
    delete next.monoFont;
    delete next.overrides;
  }

  if (opts.preset !== undefined) {
    if (!PRESETS[opts.preset]) {
      throw new Error(`Unknown preset "${opts.preset}". Available: ${Object.keys(PRESETS).join(', ')}`);
    }
    next.preset = opts.preset;
    // Clear stale visual overrides so preset switch takes effect cleanly
    for (const k of PRESET_OVERRIDE_KEYS) delete next[k];
    if (!next.uiFont) delete next.uiFont;
    if (!next.monoFont) delete next.monoFont;
    delete next.overrides;
  } else if (!next.preset || !PRESETS[next.preset]) {
    next.preset = 'liquid-light';
  }

  if (opts.themeMode !== undefined) {
    if (!['light', 'dark', 'system'].includes(opts.themeMode)) {
      throw new Error(`Invalid --mode "${opts.themeMode}". Allowed: light, dark, system`);
    }
    next.themeMode = opts.themeMode;
  }

  if (opts.material !== undefined) {
    if (!['liquid', 'frosted', 'solid'].includes(opts.material)) {
      throw new Error(`Invalid --material "${opts.material}". Allowed: liquid, frosted, solid`);
    }
    next.material = opts.material;
  }

  if (opts.wallpaper !== undefined) {
    const val = String(opts.wallpaper).trim();
    if (val === 'builtin' || val === 'none') {
      next.wallpaper = val;
      delete next.wallpaperPath;
    } else {
      const ext = extname(val).toLowerCase();
      if (!['.png', '.jpg', '.jpeg', '.webp'].includes(ext)) {
        throw new Error(`Unsupported wallpaper "${val}". Use builtin, none, or a .png/.jpg/.jpeg/.webp file`);
      }
      mkdirSync(paths.wallpapersDir, { recursive: true });
      const baseDir = resolve(paths.wallpapersDir);
      const insideCandidate = resolve(baseDir, val);
      const rel = relative(
        process.platform === 'win32' ? baseDir.toLowerCase() : baseDir,
        process.platform === 'win32' ? insideCandidate.toLowerCase() : insideCandidate,
      );
      let fileName = basename(val);
      if (rel && !rel.startsWith('..') && !isAbsolute(rel) && existsSync(insideCandidate)) {
        fileName = val;
      } else {
        const absSource = resolve(val);
        if (!existsSync(absSource)) {
          throw new Error(`Wallpaper file not found: ${absSource}`);
        }
        const dest = resolve(paths.wallpapersDir, fileName);
        if (absSource !== dest) copyFileSync(absSource, dest);
      }
      next.wallpaper = 'custom';
      next.wallpaperPath = fileName;
    }
  }

  if (opts.uiFont !== undefined) {
    const cleaned = opts.uiFont === 'none' ? '' : sanitizeFontFamily(opts.uiFont);
    if (cleaned) next.uiFont = cleaned;
    else delete next.uiFont;
  }

  if (opts.monoFont !== undefined) {
    const cleaned = opts.monoFont === 'none' ? '' : sanitizeFontFamily(opts.monoFont);
    if (cleaned) next.monoFont = cleaned;
    else delete next.monoFont;
  }

  writeJsonAtomic(paths.userConfigFile, next);
  return {
    configFile: paths.userConfigFile,
    overrides: next,
    effective: normalizeThemeConfig(next),
  };
}

function main() {
  const opts = parseThemeCliArgs();
  if (opts.help) {
    console.log([
      'AGY Pure Theme Config CLI',
      'Usage:',
      '  npm run theme -- --show',
      '  npm run theme -- --preset <liquid-light|liquid-dark|obsidian-minimal|porcelain-minimal>',
      '  npm run theme -- --mode <light|dark|system>',
      '  npm run theme -- --material <liquid|frosted|solid>',
      '  npm run theme -- --wallpaper <builtin|none|path-to-image>',
      '  npm run theme -- --ui-font <font-name|none> --mono-font <font-name|none>',
      '  npm run theme -- --reset',
    ].join('\n'));
    return;
  }

  const paths = resolvePaths();
  if (opts.show && Object.keys(opts).length === 1) {
    const overrides = readJsonSafe(paths.userConfigFile, { preset: 'liquid-light' });
    console.log(JSON.stringify({
      configFile: paths.userConfigFile,
      overrides,
      effective: normalizeThemeConfig(overrides),
    }, null, 2));
    return;
  }

  const res = applyThemeCliUpdate(opts, paths);
  console.log(JSON.stringify(res, null, 2));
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
