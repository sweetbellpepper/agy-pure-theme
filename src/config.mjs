import {
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { dirname, extname, isAbsolute, join, relative, resolve } from 'node:path';
import {
  buildAmbientWallpaperDataUri,
  DEFAULT_PRESET_ID,
  getPresetCatalog,
  PRESET_ORDER,
  THEME_PRESETS,
} from './palettes.mjs';

export { DEFAULT_PRESET_ID, PRESET_ORDER, THEME_PRESETS, getPresetCatalog };

export const PLUGIN_ID = 'agy-pure-theme';
export const SIDECAR_KEY = 'agy-pure-theme/theme_daemon';
export const BINDING_NAME = '__agyPureThemeCall';
export const MAX_CUSTOM_CSS_BYTES = 64 * 1024;
export const MAX_WALLPAPER_BYTES = 10 * 1024 * 1024;

export const NATIVE_SANS_FALLBACK =
  '"Segoe UI Variable", "Segoe UI", "PingFang SC", "Microsoft YaHei UI", system-ui, -apple-system, sans-serif';
export const NATIVE_MONO_FALLBACK =
  '"JetBrains Mono", "Cascadia Mono", "SF Mono", Consolas, ui-monospace, monospace';

export const CURATED_UI_FONTS = Object.freeze([
  Object.freeze({ label: 'System Default', value: '' }),
  Object.freeze({ label: 'Segoe UI Variable', value: 'Segoe UI Variable' }),
  Object.freeze({ label: 'Inter', value: 'Inter' }),
  Object.freeze({ label: 'PingFang SC', value: 'PingFang SC' }),
  Object.freeze({ label: 'Microsoft YaHei UI', value: 'Microsoft YaHei UI' }),
  Object.freeze({ label: 'Noto Sans SC', value: 'Noto Sans SC' }),
  Object.freeze({ label: 'HarmonyOS Sans SC', value: 'HarmonyOS Sans SC' }),
  Object.freeze({ label: 'LXGW WenKai', value: 'LXGW WenKai' }),
]);

export const CURATED_MONO_FONTS = Object.freeze([
  Object.freeze({ label: 'System Default', value: '' }),
  Object.freeze({ label: 'JetBrains Mono', value: 'JetBrains Mono' }),
  Object.freeze({ label: 'Cascadia Code', value: 'Cascadia Code' }),
  Object.freeze({ label: 'Cascadia Mono', value: 'Cascadia Mono' }),
  Object.freeze({ label: 'Fira Code', value: 'Fira Code' }),
  Object.freeze({ label: 'Maple Mono', value: 'Maple Mono' }),
  Object.freeze({ label: 'Consolas', value: 'Consolas' }),
]);

export const DEFAULT_RAW_CONFIG = Object.freeze({ preset: DEFAULT_PRESET_ID });

export const PRESET_CONTROLLED_KEYS = Object.freeze([
  'themeMode',
  'surface',
  'glassBlur',
  'cornerRadius',
  'proseLineHeight',
  'readingBackdrop',
  'wallpaper',
  'wallpaperOpacity',
  'wallpaperBlur',
  'wallpaperScrim',
]);

const LEGACY_PRESET_ALIASES = Object.freeze({
  'porcelain-daylight': 'crystal-glass',
  'porcelain-minimal': 'crystal-glass',
  'nordic-frost': 'crystal-glass',
  'liquid-light': 'crystal-glass',
  'obsidian-ceramic': 'obsidian-prism',
  'obsidian-minimal': 'obsidian-prism',
  'midnight-mist': 'tokyo-night',
  'liquid-dark': 'tokyo-night',
  'sage-dusk': 'velvet-mocha',
  'kyoto-paper': 'blossom-ivory',
});

export const SURFACE_ORDER = Object.freeze(['solid', 'frosted', 'liquid']);

const LEGACY_SURFACE_ALIASES = Object.freeze({
  ceramic: 'solid',
  mist: 'frosted',
  glass: 'liquid',
  solid: 'solid',
  frosted: 'frosted',
  liquid: 'liquid',
});

const VALID_THEME_MODES = Object.freeze(new Set(['light', 'dark', 'system']));
const VALID_SURFACES = Object.freeze(new Set(SURFACE_ORDER));
const VALID_WALLPAPERS = Object.freeze(new Set(['none', 'ambient', 'custom']));

const MIME_BY_EXT = Object.freeze({
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
});

const MAX_WALLPAPER_CACHE_ENTRIES = 8;
const wallpaperCache = new Map();

function getPresetDefault(preset, key, fallback) {
  if (preset?.defaults && preset.defaults[key] !== undefined) return preset.defaults[key];
  if (preset && preset[key] !== undefined) return preset[key];
  return fallback;
}

export function resolvePresetId(rawPreset) {
  if (typeof rawPreset !== 'string') return '';
  const trimmed = rawPreset.trim().toLowerCase();
  if (!trimmed) return '';
  const mapped = LEGACY_PRESET_ALIASES[trimmed] || trimmed;
  return THEME_PRESETS[mapped] ? mapped : '';
}

export function resolveSurfaceId(rawSurface) {
  if (typeof rawSurface !== 'string') return '';
  const trimmed = rawSurface.trim().toLowerCase();
  if (!trimmed) return '';
  const mapped = LEGACY_SURFACE_ALIASES[trimmed] || trimmed;
  return VALID_SURFACES.has(mapped) ? mapped : '';
}

export function clampNumber(value, min, max, fallback) {
  if (value === null || value === undefined || value === '' || typeof value === 'boolean') {
    return fallback;
  }
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, num));
}

export function sanitizeFontFamily(raw) {
  return String(raw || '')
    .replace(/[\r\n\t;{}<>\\/*`"']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);
}

export function truncateUtf8Safe(text, maxBytes = MAX_CUSTOM_CSS_BYTES) {
  const buf = Buffer.from(String(text || ''), 'utf8');
  if (buf.length <= maxBytes) return buf.toString('utf8');
  let end = maxBytes;
  if (end > 0 && (buf[end] & 0xc0) === 0x80) {
    while (end > 0 && (buf[end - 1] & 0xc0) === 0x80) {
      end -= 1;
    }
    if (end > 0 && (buf[end - 1] & 0xc0) === 0xc0) {
      end -= 1;
    }
  }
  return buf.subarray(0, end).toString('utf8');
}

function decodeCssEscapes(str) {
  return String(str || '').replace(
    /\\([0-9a-fA-F]{1,6})[ \t\r\n\f]?|\\([^\r\n\f])/g,
    (_, hex, ch) => {
      if (hex) {
        const cp = Number.parseInt(hex, 16);
        if (cp > 0 && cp <= 0x10ffff) {
          try {
            return String.fromCodePoint(cp);
          } catch {
            return '';
          }
        }
        return '';
      }
      return ch || '';
    },
  );
}

function isRemoteCssUrlTarget(rawArg) {
  const withoutComments = String(rawArg || '').replace(/\/\*[\s\S]*?\*\//g, '').trim();
  const unquoted =
    (withoutComments.startsWith('"') && withoutComments.endsWith('"'))
    || (withoutComments.startsWith("'") && withoutComments.endsWith("'"))
      ? withoutComments.slice(1, -1)
      : withoutComments;
  const decoded = decodeCssEscapes(unquoted)
    .replace(/[\u0000-\u0020]+/g, '')
    .toLowerCase();
  return /^(?:https?:|\/\/|ftp:|wss?:|javascript:)/.test(decoded);
}

export function sanitizeCustomCss(raw) {
  const text = String(raw || '');
  if (!text) return '';
  let out = truncateUtf8Safe(text, MAX_CUSTOM_CSS_BYTES);

  // Strip all @import directives (escaped, uppercase, no space before quote, missing semicolon at EOF)
  out = out.replace(
    /@((?:[a-zA-Z_-]|\\(?:[0-9a-fA-F]{1,6}[ \t\f]?|[^\r\n\f]))+)(?:\s*url\s*\([^)]*\)[^;\r\n]*;?|[^\r\n;]*(?:;|\r?\n|$))/gi,
    (full, atName) => (decodeCssEscapes(atName).toLowerCase() === 'import' ? '/* stripped @import */\n' : full),
  );

  // Strip all remote url(...) calls including CSS backslash-escaped function/protocol letters
  out = out.replace(
    /((?:[a-zA-Z_-]|\\(?:[0-9a-fA-F]{1,6}[ \t\f]?|[^\r\n\f]))+)\s*\(\s*("(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|[^)]*)\s*\)/g,
    (full, fnName, rawArg) => {
      if (decodeCssEscapes(fnName).toLowerCase() !== 'url') return full;
      return isRemoteCssUrlTarget(rawArg) ? 'none' : full;
    },
  );

  return out;
}

export function readJsonSafeWithError(filePath, fallback = null) {
  try {
    if (!existsSync(filePath)) return { data: fallback, error: null };
    const raw = readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
    return { data: JSON.parse(raw), error: null };
  } catch (error) {
    return { data: fallback, error };
  }
}

export function readJsonSafe(filePath, fallback = null) {
  return readJsonSafeWithError(filePath, fallback).data;
}

export function writeJsonAtomic(filePath, data) {
  mkdirSync(dirname(filePath), { recursive: true });
  const suffix = `${process.pid}.${Date.now()}.${Math.random().toString(16).slice(2, 8)}`;
  const tmpPath = `${filePath}.${suffix}.tmp`;
  try {
    writeFileSync(tmpPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
    renameSync(tmpPath, filePath);
  } catch (err) {
    try {
      if (existsSync(tmpPath)) unlinkSync(tmpPath);
    } catch {}
    throw err;
  }
}

export function resolvePaths({ home = homedir(), env = process.env } = {}) {
  const geminiConfigDir = env.AGY_PURE_GEMINI_CONFIG_DIR
    ? resolve(env.AGY_PURE_GEMINI_CONFIG_DIR)
    : join(home, '.gemini', 'config');
  const userThemeDir = env.AGY_PURE_THEME_DIR
    ? resolve(env.AGY_PURE_THEME_DIR)
    : join(geminiConfigDir, PLUGIN_ID);
  const sidecarDataDir = env.ANTIGRAVITY_EXECUTABLE_DATA_DIR
    ? resolve(env.ANTIGRAVITY_EXECUTABLE_DATA_DIR)
    : env.AGY_PURE_THEME_DIR
      ? join(userThemeDir, 'runtime')
      : join(home, '.gemini', 'antigravity', 'sidecar_data', PLUGIN_ID, 'theme_daemon', 'data');

  return {
    home,
    geminiConfigDir,
    hostConfigFile: join(geminiConfigDir, 'config.json'),
    pluginsDir: join(geminiConfigDir, 'plugins'),
    pluginInstallDir: join(geminiConfigDir, 'plugins', PLUGIN_ID),
    userThemeDir,
    userConfigFile: join(userThemeDir, 'config.json'),
    customCssFile: join(userThemeDir, 'custom.css'),
    wallpapersDir: join(userThemeDir, 'wallpapers'),
    shortcutBackupFile: join(userThemeDir, 'shortcut-backup.json'),
    sidecarDataDir,
    pidFile: join(sidecarDataDir, 'daemon.pid'),
  };
}

export function normalizeThemeConfig(raw = {}) {
  const obj = raw && typeof raw === 'object' ? raw : {};
  const merged = {
    ...obj,
    ...(obj.overrides && typeof obj.overrides === 'object' ? obj.overrides : {}),
  };

  const presetId = resolvePresetId(merged.preset) || DEFAULT_PRESET_ID;
  const preset = THEME_PRESETS[presetId];

  const themeMode = VALID_THEME_MODES.has(merged.themeMode)
    ? merged.themeMode
    : getPresetDefault(preset, 'themeMode', 'light');

  const rawSurfaceInput =
    merged.surface !== undefined
      ? merged.surface
      : merged.material !== undefined
        ? merged.material
        : undefined;
  const surface =
    resolveSurfaceId(rawSurfaceInput)
    || resolveSurfaceId(getPresetDefault(preset, 'surface', 'solid'))
    || 'solid';

  let rawGlassBlur = merged.glassBlur;
  if (rawGlassBlur === undefined && merged.glassStrength !== undefined) {
    const legacyStrength = clampNumber(merged.glassStrength, 0.2, 1.0, null);
    if (legacyStrength !== null) {
      rawGlassBlur = surface === 'solid' ? 0 : Math.round(legacyStrength * 24);
    }
  }
  const glassBlur = clampNumber(rawGlassBlur, 0, 28, getPresetDefault(preset, 'glassBlur', 14));

  const cornerRadius = clampNumber(
    merged.cornerRadius,
    6,
    20,
    getPresetDefault(preset, 'cornerRadius', 12),
  );
  const proseLineHeight = clampNumber(
    merged.proseLineHeight,
    1.45,
    1.85,
    getPresetDefault(preset, 'proseLineHeight', 1.65),
  );

  let readingBackdrop;
  if (typeof merged.readingBackdrop === 'boolean') {
    readingBackdrop = merged.readingBackdrop;
  } else if (typeof merged.readingSurface === 'boolean') {
    readingBackdrop = merged.readingSurface;
  } else {
    readingBackdrop = Boolean(getPresetDefault(preset, 'readingBackdrop', false));
  }

  const rawWallpaper = merged.wallpaper === 'builtin' ? 'ambient' : merged.wallpaper;
  const wallpaper = VALID_WALLPAPERS.has(rawWallpaper)
    ? rawWallpaper
    : getPresetDefault(preset, 'wallpaper', 'none');

  const wallpaperPath =
    typeof merged.wallpaperPath === 'string' ? merged.wallpaperPath.trim().slice(0, 512) : '';
  const wallpaperOpacity = clampNumber(
    merged.wallpaperOpacity,
    0.1,
    1.0,
    getPresetDefault(preset, 'wallpaperOpacity', 0.92),
  );
  const wallpaperBlur = clampNumber(
    merged.wallpaperBlur,
    0,
    24,
    getPresetDefault(preset, 'wallpaperBlur', 0),
  );
  const wallpaperScrim = clampNumber(
    merged.wallpaperScrim,
    0,
    0.85,
    getPresetDefault(preset, 'wallpaperScrim', 0.24),
  );

  const uiFont = sanitizeFontFamily(merged.uiFont);
  const monoFont = sanitizeFontFamily(merged.monoFont);
  const showTriggerButton =
    typeof merged.showTriggerButton === 'boolean' ? merged.showTriggerButton : true;
  const paused = typeof merged.paused === 'boolean' ? merged.paused : false;

  return {
    preset: presetId,
    themeMode,
    surface,
    glassBlur,
    cornerRadius,
    proseLineHeight,
    readingBackdrop,
    wallpaper,
    wallpaperPath,
    wallpaperOpacity,
    wallpaperBlur,
    wallpaperScrim,
    uiFont,
    monoFont,
    showTriggerButton,
    paused,
  };
}

export function patchRawConfig(currentRaw = {}, patch = {}) {
  const curNorm = normalizeThemeConfig(currentRaw);
  const incoming = patch && typeof patch === 'object' ? patch : {};

  const resolvedPatchPreset =
    typeof incoming.preset === 'string' ? resolvePresetId(incoming.preset) : '';
  const nextPreset = resolvedPatchPreset || curNorm.preset;
  const presetChanged = Boolean(resolvedPatchPreset) && nextPreset !== curNorm.preset;

  const candidate = presetChanged
    ? {
        preset: nextPreset,
        uiFont: curNorm.uiFont,
        monoFont: curNorm.monoFont,
        showTriggerButton: curNorm.showTriggerButton,
        wallpaperPath: curNorm.wallpaperPath,
        paused: curNorm.paused,
      }
    : { ...curNorm, preset: nextPreset };

  const overlay = { ...incoming };
  delete overlay.preset;
  delete overlay.overrides;
  if ('material' in overlay && overlay.surface === undefined) delete candidate.surface;
  if ('readingSurface' in overlay && overlay.readingBackdrop === undefined) delete candidate.readingBackdrop;
  if ('glassStrength' in overlay && overlay.glassBlur === undefined) delete candidate.glassBlur;
  Object.assign(candidate, overlay);

  const nextNorm = normalizeThemeConfig(candidate);
  const baseNorm = normalizeThemeConfig({ preset: nextNorm.preset });

  const minimized = { preset: nextNorm.preset };
  for (const key of PRESET_CONTROLLED_KEYS) {
    if (nextNorm[key] !== baseNorm[key]) {
      minimized[key] = nextNorm[key];
    }
  }
  if (nextNorm.uiFont) minimized.uiFont = nextNorm.uiFont;
  if (nextNorm.monoFont) minimized.monoFont = nextNorm.monoFont;
  if (nextNorm.wallpaperPath) minimized.wallpaperPath = nextNorm.wallpaperPath;
  if (nextNorm.showTriggerButton === false) minimized.showTriggerButton = false;
  if (nextNorm.paused === true) minimized.paused = true;

  return minimized;
}

export function loadRawConfig(paths = resolvePaths()) {
  const data = readJsonSafe(paths.userConfigFile, null);
  return data && typeof data === 'object' && !Array.isArray(data)
    ? data
    : { ...DEFAULT_RAW_CONFIG };
}

export function loadThemeConfigWithStatus(paths = resolvePaths()) {
  const { data, error } = readJsonSafeWithError(paths.userConfigFile, null);
  const raw =
    data && typeof data === 'object' && !Array.isArray(data) ? data : { ...DEFAULT_RAW_CONFIG };
  return {
    config: normalizeThemeConfig(raw),
    raw,
    parseError: error,
  };
}

export function loadThemeConfig(paths = resolvePaths()) {
  return loadThemeConfigWithStatus(paths).config;
}

export function saveRawConfig(paths = resolvePaths(), rawObj = DEFAULT_RAW_CONFIG) {
  const toSave =
    rawObj && typeof rawObj === 'object' && !Array.isArray(rawObj)
      ? rawObj
      : { ...DEFAULT_RAW_CONFIG };
  writeJsonAtomic(paths.userConfigFile, toSave);
  return toSave;
}

export function loadCustomCss(paths = resolvePaths()) {
  try {
    if (!existsSync(paths.customCssFile)) return '';
    const stat = lstatSync(paths.customCssFile);
    if (!stat.isFile() || stat.isSymbolicLink()) return '';
    const raw = readFileSync(paths.customCssFile, 'utf8');
    return sanitizeCustomCss(raw);
  } catch {
    return '';
  }
}

export function saveCustomCss(paths = resolvePaths(), rawCss = '') {
  const sanitized = sanitizeCustomCss(rawCss);
  mkdirSync(dirname(paths.customCssFile), { recursive: true });
  const suffix = `${process.pid}.${Date.now()}.${Math.random().toString(16).slice(2, 8)}`;
  const tmpPath = `${paths.customCssFile}.${suffix}.tmp`;
  try {
    writeFileSync(tmpPath, sanitized, 'utf8');
    renameSync(tmpPath, paths.customCssFile);
  } catch (err) {
    try {
      if (existsSync(tmpPath)) unlinkSync(tmpPath);
    } catch {}
    throw err;
  }
  return {
    ok: true,
    css: sanitized,
    bytes: Buffer.byteLength(sanitized, 'utf8'),
  };
}

export function isPluginEnabledInHostConfig(hostConfigFile, pluginInstallDir = null) {
  if (pluginInstallDir && !existsSync(join(pluginInstallDir, 'plugin.json'))) {
    return false;
  }

  const { data: cfg } = readJsonSafeWithError(hostConfigFile, null);
  if (!cfg || typeof cfg !== 'object') return true;

  const plugins = cfg.plugins && typeof cfg.plugins === 'object' ? cfg.plugins : null;
  const sidecars = cfg.sidecars && typeof cfg.sidecars === 'object' ? cfg.sidecars : null;
  const pluginEntry = plugins ? plugins[PLUGIN_ID] : undefined;
  const sidecarEntry = sidecars ? sidecars[SIDECAR_KEY] : undefined;

  if (pluginEntry?.enabled === false || pluginEntry?.disabled === true) {
    return false;
  }
  if (sidecarEntry?.enabled === false) {
    return false;
  }
  if (plugins && !Object.prototype.hasOwnProperty.call(plugins, PLUGIN_ID) && sidecarEntry?.enabled !== true) {
    return false;
  }
  return true;
}

function isStrictlyInsideDir(baseDir, candidatePath, platform = process.platform) {
  const normBase = platform === 'win32' ? baseDir.toLowerCase() : baseDir;
  const normCand = platform === 'win32' ? candidatePath.toLowerCase() : candidatePath;
  const rel = relative(normBase, normCand);
  return Boolean(rel) && !rel.startsWith('..') && !isAbsolute(rel);
}

export function resolveConfinedWallpaperPath(wallpapersDir, rawFilename) {
  if (!wallpapersDir || typeof rawFilename !== 'string') return null;
  const trimmed = rawFilename.trim();
  if (!trimmed || trimmed.includes('\0')) return null;

  const baseDir = resolve(wallpapersDir);
  const candidate = resolve(baseDir, trimmed);
  if (!isStrictlyInsideDir(baseDir, candidate)) return null;

  try {
    const stat = lstatSync(candidate);
    if (stat.isSymbolicLink() || !stat.isFile()) return null;
    const realBase = realpathSync(baseDir);
    const realCand = realpathSync(candidate);
    if (!isStrictlyInsideDir(realBase, realCand)) return null;
    return realCand;
  } catch {
    return null;
  }
}

export function clearWallpaperCache() {
  wallpaperCache.clear();
}

export function resolveWallpaperDataUri(
  config,
  paths = resolvePaths(),
  dark = false,
  { cache = wallpaperCache, onError = null } = {},
) {
  if (!config || config.wallpaper === 'none') return '';

  if (config.wallpaper === 'ambient') {
    return buildAmbientWallpaperDataUri(config.preset, Boolean(dark), { force: true });
  }

  if (config.wallpaper === 'custom') {
    if (!config.wallpaperPath) {
      onError?.('wallpaper is set to custom but wallpaperPath is empty');
      return '';
    }
    const absPath = resolveConfinedWallpaperPath(paths.wallpapersDir, config.wallpaperPath);
    if (!absPath) {
      onError?.(`wallpaperPath rejected or not found inside wallpapersDir: ${config.wallpaperPath}`);
      return '';
    }
    const ext = extname(absPath).toLowerCase();
    const mime = MIME_BY_EXT[ext];
    if (!mime) {
      onError?.(`unsupported wallpaper extension "${ext}"`);
      return '';
    }
    try {
      const stat = lstatSync(absPath);
      if (stat.isSymbolicLink() || !stat.isFile()) {
        onError?.(`wallpaper is not a regular file: ${absPath}`);
        return '';
      }
      if (stat.size <= 0 || stat.size > MAX_WALLPAPER_BYTES) {
        onError?.(`wallpaper size out of bounds (${stat.size} bytes, max ${MAX_WALLPAPER_BYTES})`);
        return '';
      }
      const cacheKey = `${absPath}|${stat.mtimeMs}|${stat.size}`;
      const cached = cache.get(cacheKey);
      if (cached !== undefined) {
        return cached;
      }
      const b64 = readFileSync(absPath).toString('base64');
      const dataUri = `data:${mime};base64,${b64}`;
      if (cache.size >= MAX_WALLPAPER_CACHE_ENTRIES) {
        const oldestKey = cache.keys().next().value;
        if (oldestKey !== undefined) cache.delete(oldestKey);
      }
      cache.set(cacheKey, dataUri);
      return dataUri;
    } catch (err) {
      onError?.(`failed reading wallpaper ${absPath}: ${err?.message || err}`);
      return '';
    }
  }

  return '';
}

export function listWallpapers(paths = resolvePaths()) {
  if (!paths?.wallpapersDir || !existsSync(paths.wallpapersDir)) return [];
  const items = [];
  try {
    for (const entryName of readdirSync(paths.wallpapersDir)) {
      const ext = extname(entryName).toLowerCase();
      if (!MIME_BY_EXT[ext]) continue;
      const fullPath = join(paths.wallpapersDir, entryName);
      try {
        const stat = lstatSync(fullPath);
        if (stat.isSymbolicLink() || !stat.isFile()) continue;
        if (stat.size <= 0 || stat.size > MAX_WALLPAPER_BYTES) continue;
        items.push({
          name: entryName,
          size: stat.size,
          mtimeMs: Math.round(stat.mtimeMs),
        });
      } catch {}
    }
  } catch {
    return [];
  }
  items.sort((a, b) => a.name.localeCompare(b.name));
  return items;
}

function detectImageFormatFromMagic(buf) {
  if (!Buffer.isBuffer(buf)) return null;
  if (
    buf.length >= 4
    && buf[0] === 0x89
    && buf[1] === 0x50
    && buf[2] === 0x4e
    && buf[3] === 0x47
  ) {
    return { mime: 'image/png', ext: '.png' };
  }
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { mime: 'image/jpeg', ext: '.jpg' };
  }
  if (
    buf.length >= 12
    && buf.subarray(0, 4).toString('ascii') === 'RIFF'
    && buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { mime: 'image/webp', ext: '.webp' };
  }
  return null;
}

function sanitizeWallpaperStem(rawName) {
  const base = String(rawName || '').replace(/\0/g, '').split(/[/\\]/).pop() || '';
  const ext = extname(base);
  const rawStem = ext ? base.slice(0, -ext.length) : base;
  const cleaned = rawStem
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^[.-]+|[.-]+$/g, '')
    .slice(0, 64);
  return cleaned || 'wallpaper';
}

export function saveUploadedWallpaper(paths = resolvePaths(), { filename = '', dataUri = '' } = {}) {
  if (typeof dataUri !== 'string') {
    throw new Error('Invalid wallpaper payload: dataUri must be a string');
  }
  const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=\s]+)$/i.exec(dataUri.trim());
  if (!match) {
    throw new Error('Invalid wallpaper data URI (only PNG, JPEG, and WEBP base64 images are allowed)');
  }
  const declaredSubtype = match[1].toLowerCase();
  const declaredMime = `image/${declaredSubtype}`;
  const b64Payload = match[2].replace(/\s+/g, '');

  const maxB64Len = Math.ceil((MAX_WALLPAPER_BYTES * 4) / 3) + 16;
  if (b64Payload.length === 0 || b64Payload.length > maxB64Len) {
    throw new Error(`Wallpaper payload exceeds limit (${MAX_WALLPAPER_BYTES} bytes)`);
  }

  const buffer = Buffer.from(b64Payload, 'base64');
  if (buffer.length <= 0 || buffer.length > MAX_WALLPAPER_BYTES) {
    throw new Error(`Wallpaper size out of bounds (${buffer.length} bytes, max ${MAX_WALLPAPER_BYTES})`);
  }

  const detected = detectImageFormatFromMagic(buffer);
  if (!detected || detected.mime !== declaredMime) {
    throw new Error(`Wallpaper file signature does not match declared ${declaredMime}`);
  }

  mkdirSync(paths.wallpapersDir, { recursive: true });
  const baseDir = resolve(paths.wallpapersDir);
  const stem = sanitizeWallpaperStem(filename);

  let finalName = `${stem}${detected.ext}`;
  let destPath = resolve(baseDir, finalName);
  let counter = 2;
  while (existsSync(destPath)) {
    finalName = `${stem}-${counter}${detected.ext}`;
    destPath = resolve(baseDir, finalName);
    counter += 1;
    if (counter > 1000) {
      finalName = `${stem}-${Date.now()}${detected.ext}`;
      destPath = resolve(baseDir, finalName);
      break;
    }
  }

  if (!isStrictlyInsideDir(baseDir, destPath)) {
    throw new Error('Resolved wallpaper path escaped wallpapersDir');
  }

  const suffix = `${process.pid}.${Date.now()}.${Math.random().toString(16).slice(2, 8)}`;
  const tmpPath = `${destPath}.${suffix}.tmp`;
  try {
    writeFileSync(tmpPath, buffer);
    renameSync(tmpPath, destPath);
  } catch (err) {
    try {
      if (existsSync(tmpPath)) unlinkSync(tmpPath);
    } catch {}
    throw err;
  }

  return { ok: true, filename: finalName, size: buffer.length };
}

export function deleteWallpaper(paths = resolvePaths(), filename) {
  const absPath = resolveConfinedWallpaperPath(paths.wallpapersDir, filename);
  if (!absPath) {
    return { ok: true, deleted: false };
  }
  unlinkSync(absPath);
  const prefix = `${absPath}|`;
  for (const key of [...wallpaperCache.keys()]) {
    if (key.startsWith(prefix)) wallpaperCache.delete(key);
  }
  return { ok: true, deleted: true };
}
