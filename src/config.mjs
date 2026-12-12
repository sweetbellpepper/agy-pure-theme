import { existsSync, lstatSync, readFileSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { extname, isAbsolute, join, relative, resolve } from 'node:path';

export const PLUGIN_ID = 'agy-pure-theme';
export const SIDECAR_KEY = 'agy-pure-theme/theme_daemon';
export const MAX_CUSTOM_CSS_BYTES = 64 * 1024;
export const MAX_WALLPAPER_BYTES = 15 * 1024 * 1024;

export const NATIVE_SANS_FALLBACK = '"Segoe UI", "PingFang SC", "Microsoft YaHei", system-ui, -apple-system, sans-serif';
export const NATIVE_MONO_FALLBACK = '"JetBrains Mono", "Cascadia Mono", Consolas, ui-monospace, SFMono-Regular, monospace';

export const PRESET_OVERRIDE_KEYS = Object.freeze([
  'themeMode',
  'material',
  'glassStrength',
  'readingSurface',
  'wallpaper',
  'wallpaperPath',
  'wallpaperOpacity',
  'wallpaperBlur',
  'wallpaperScrim',
]);

export const PRESETS = Object.freeze({
  'liquid-light': {
    id: 'liquid-light',
    label: '琉璃浅色 · Liquid Light',
    themeMode: 'light',
    material: 'liquid',
    glassStrength: 0.84,
    readingSurface: true,
    wallpaper: 'builtin',
    wallpaperOpacity: 0.96,
    wallpaperBlur: 0,
    wallpaperScrim: 0.20,
  },
  'liquid-dark': {
    id: 'liquid-dark',
    label: '深海液态 · Liquid Dark',
    themeMode: 'dark',
    material: 'liquid',
    glassStrength: 0.84,
    readingSurface: true,
    wallpaper: 'builtin',
    wallpaperOpacity: 0.95,
    wallpaperBlur: 0,
    wallpaperScrim: 0.34,
  },
  'obsidian-minimal': {
    id: 'obsidian-minimal',
    label: '黑曜极简 · Obsidian Minimal',
    themeMode: 'dark',
    material: 'solid',
    glassStrength: 0.5,
    readingSurface: false,
    wallpaper: 'none',
    wallpaperOpacity: 0.95,
    wallpaperBlur: 0,
    wallpaperScrim: 0.4,
  },
  'porcelain-minimal': {
    id: 'porcelain-minimal',
    label: '暖瓷极简 · Porcelain Minimal',
    themeMode: 'light',
    material: 'solid',
    glassStrength: 0.5,
    readingSurface: false,
    wallpaper: 'none',
    wallpaperOpacity: 0.95,
    wallpaperBlur: 0,
    wallpaperScrim: 0.2,
  },
});

export const DEFAULT_CONFIG = Object.freeze({
  preset: 'liquid-light',
  ...PRESETS['liquid-light'],
  wallpaperPath: '',
  uiFont: '',
  monoFont: '',
});

const MIME_BY_EXT = Object.freeze({
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
});

const SVG_LIQUID_LIGHT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080">
  <defs>
    <linearGradient id="base" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ECF4FF"/>
      <stop offset="48%" stop-color="#F5EFFF"/>
      <stop offset="100%" stop-color="#E5F8FC"/>
    </linearGradient>
    <radialGradient id="glow1" cx="18%" cy="22%" r="48%">
      <stop offset="0%" stop-color="#60A5FA" stop-opacity="0.58"/>
      <stop offset="60%" stop-color="#818CF8" stop-opacity="0.20"/>
      <stop offset="100%" stop-color="#ECF4FF" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow2" cx="82%" cy="26%" r="46%">
      <stop offset="0%" stop-color="#C084FC" stop-opacity="0.48"/>
      <stop offset="56%" stop-color="#F472B6" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#F5EFFF" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow3" cx="54%" cy="82%" r="52%">
      <stop offset="0%" stop-color="#22D3EE" stop-opacity="0.48"/>
      <stop offset="58%" stop-color="#38BDF8" stop-opacity="0.20"/>
      <stop offset="100%" stop-color="#E5F8FC" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="ribbon" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.68"/>
      <stop offset="50%" stop-color="#BAE6FD" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="#DDD6FE" stop-opacity="0.46"/>
    </linearGradient>
  </defs>
  <rect width="1920" height="1080" fill="url(#base)"/>
  <rect width="1920" height="1080" fill="url(#glow1)"/>
  <rect width="1920" height="1080" fill="url(#glow2)"/>
  <rect width="1920" height="1080" fill="url(#glow3)"/>
  <path d="M-120,760 C280,520 560,920 1020,620 C1420,360 1660,520 2040,260 L2040,560 C1660,820 1400,640 990,890 C540,1160 260,780 -120,980 Z" fill="url(#ribbon)"/>
  <circle cx="1440" cy="760" r="240" fill="#FFFFFF" fill-opacity="0.22"/>
  <circle cx="420" cy="280" r="190" fill="#FFFFFF" fill-opacity="0.26"/>
</svg>`;

const SVG_LIQUID_DARK = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080">
  <defs>
    <linearGradient id="sea" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#030712"/>
      <stop offset="50%" stop-color="#0A192F"/>
      <stop offset="100%" stop-color="#0D152E"/>
    </linearGradient>
    <radialGradient id="wave1" cx="22%" cy="26%" r="52%">
      <stop offset="0%" stop-color="#0EA5E9" stop-opacity="0.48"/>
      <stop offset="55%" stop-color="#2563EB" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#030712" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="wave2" cx="78%" cy="68%" r="54%">
      <stop offset="0%" stop-color="#6366F1" stop-opacity="0.44"/>
      <stop offset="55%" stop-color="#8B5CF6" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#0D152E" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="wave3" cx="56%" cy="22%" r="44%">
      <stop offset="0%" stop-color="#14B8A6" stop-opacity="0.30"/>
      <stop offset="100%" stop-color="#0A192F" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1920" height="1080" fill="url(#sea)"/>
  <rect width="1920" height="1080" fill="url(#wave1)"/>
  <rect width="1920" height="1080" fill="url(#wave2)"/>
  <rect width="1920" height="1080" fill="url(#wave3)"/>
</svg>`;

const wallpaperDataCache = new Map();

export function clampNumber(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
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
  // Walk backwards past UTF-8 continuation bytes (10xxxxxx) and the leading byte of a multi-byte sequence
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

export function sanitizeCustomCss(raw) {
  const text = String(raw || '');
  if (!text) return '';
  const capped = truncateUtf8Safe(text, MAX_CUSTOM_CSS_BYTES);
  // Strip all @import variants (no-space, missing semicolon, uppercase) and external/protocol-relative url()
  return capped
    .replace(/@import\b[\s\S]*?(?:;|\r?\n|$)/gi, '/* stripped external @import */\n')
    .replace(/url\s*\(\s*(?:['"]\s*(?:https?:)?\/\/[^'"]*['"]|(?:https?:)?\/\/[^)]*)\s*\)/gi, 'none');
}

export function resolvePaths({ home = homedir(), env = process.env } = {}) {
  const geminiConfigDir = env.AGY_PURE_GEMINI_CONFIG_DIR
    ? resolve(env.AGY_PURE_GEMINI_CONFIG_DIR)
    : join(home, '.gemini', 'config');
  const userThemeDir = env.AGY_PURE_THEME_DIR
    ? resolve(env.AGY_PURE_THEME_DIR)
    : join(geminiConfigDir, PLUGIN_ID);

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
    pidLockFile: join(userThemeDir, 'daemon.pid'),
  };
}

export function normalizeThemeConfig(raw = {}) {
  const obj = raw && typeof raw === 'object' ? raw : {};
  const merged = {
    ...obj,
    ...(obj.overrides && typeof obj.overrides === 'object' ? obj.overrides : {}),
  };

  const presetKey = typeof merged.preset === 'string' && PRESETS[merged.preset]
    ? merged.preset
    : DEFAULT_CONFIG.preset;
  const preset = PRESETS[presetKey];

  const themeMode = ['light', 'dark', 'system'].includes(merged.themeMode)
    ? merged.themeMode
    : preset.themeMode;
  const material = ['liquid', 'frosted', 'solid'].includes(merged.material)
    ? merged.material
    : preset.material;
  const wallpaper = ['builtin', 'custom', 'none'].includes(merged.wallpaper)
    ? merged.wallpaper
    : preset.wallpaper;

  return {
    preset: presetKey,
    themeMode,
    material,
    glassStrength: clampNumber(merged.glassStrength, 0.2, 1.0, preset.glassStrength),
    readingSurface: typeof merged.readingSurface === 'boolean' ? merged.readingSurface : preset.readingSurface,
    wallpaper,
    wallpaperPath: typeof merged.wallpaperPath === 'string' ? merged.wallpaperPath.trim().slice(0, 512) : '',
    wallpaperOpacity: clampNumber(merged.wallpaperOpacity, 0.1, 1.0, preset.wallpaperOpacity),
    wallpaperBlur: clampNumber(merged.wallpaperBlur, 0, 24, preset.wallpaperBlur),
    wallpaperScrim: clampNumber(merged.wallpaperScrim, 0.0, 0.9, preset.wallpaperScrim),
    uiFont: sanitizeFontFamily(merged.uiFont),
    monoFont: sanitizeFontFamily(merged.monoFont),
  };
}

export function readJsonSafeWithError(filePath, fallback = null) {
  try {
    if (!existsSync(filePath)) return { data: fallback, error: null };
    const raw = readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
    return { data: JSON.parse(raw), error: null };
  } catch (err) {
    return { data: fallback, error: err };
  }
}

export function readJsonSafe(filePath, fallback = null) {
  return readJsonSafeWithError(filePath, fallback).data;
}

export function loadThemeConfigWithStatus(paths = resolvePaths()) {
  const { data, error } = readJsonSafeWithError(paths.userConfigFile, {});
  return {
    config: normalizeThemeConfig(data),
    raw: data && typeof data === 'object' ? data : {},
    parseError: error,
  };
}

export function loadThemeConfig(paths = resolvePaths()) {
  return loadThemeConfigWithStatus(paths).config;
}

export function loadCustomCss(paths = resolvePaths()) {
  try {
    if (!existsSync(paths.customCssFile)) return '';
    const st = lstatSync(paths.customCssFile);
    if (!st.isFile() || st.isSymbolicLink()) return '';
    const raw = readFileSync(paths.customCssFile, 'utf8');
    return sanitizeCustomCss(raw);
  } catch {
    return '';
  }
}

export function isPluginEnabledInHostConfig(hostConfigFile, pluginInstallDir = null) {
  if (pluginInstallDir && !existsSync(join(pluginInstallDir, 'plugin.json'))) {
    return false;
  }
  const { data: cfg } = readJsonSafeWithError(hostConfigFile, null);
  if (!cfg || typeof cfg !== 'object') return true;
  if (cfg.plugins && typeof cfg.plugins === 'object') {
    const entry = cfg.plugins[PLUGIN_ID];
    if (!entry || entry.enabled === false || entry.disabled === true) return false;
  }
  if (cfg.sidecars?.[SIDECAR_KEY]?.enabled === false) return false;
  return true;
}

function isStrictlyInsideDir(baseDir, candidatePath, platform = process.platform) {
  const normBase = platform === 'win32' ? baseDir.toLowerCase() : baseDir;
  const normCand = platform === 'win32' ? candidatePath.toLowerCase() : candidatePath;
  const rel = relative(normBase, normCand);
  return Boolean(rel) && !rel.startsWith('..') && !isAbsolute(rel);
}

export function clearWallpaperCache() {
  wallpaperDataCache.clear();
}

export function resolveWallpaperDataUri(
  config,
  paths = resolvePaths(),
  isDark = false,
  { cache = wallpaperDataCache, onError = null } = {},
) {
  if (config.wallpaper === 'none') return '';

  if (config.wallpaper === 'custom') {
    if (!config.wallpaperPath) {
      onError?.('wallpaper is set to custom but wallpaperPath is empty');
      return '';
    }
    const baseDir = resolve(paths.wallpapersDir);
    const candidate = resolve(baseDir, config.wallpaperPath);
    if (!isStrictlyInsideDir(baseDir, candidate)) {
      onError?.(`wallpaperPath rejected (outside wallpapersDir): ${config.wallpaperPath}`);
      return '';
    }
    const ext = extname(candidate).toLowerCase();
    const mime = MIME_BY_EXT[ext];
    if (!mime) {
      onError?.(`unsupported wallpaper extension "${ext}" (allowed: .png, .jpg, .jpeg, .webp)`);
      return '';
    }
    if (!existsSync(candidate)) {
      onError?.(`wallpaper file not found: ${candidate}`);
      return '';
    }
    try {
      const st = lstatSync(candidate);
      if (!st.isFile() || st.isSymbolicLink()) {
        onError?.(`wallpaper rejected (not a regular non-symlink file): ${candidate}`);
        return '';
      }
      const realBase = realpathSync(baseDir);
      const realCand = realpathSync(candidate);
      if (!isStrictlyInsideDir(realBase, realCand)) {
        onError?.(`wallpaper symlink/junction escaped wallpapersDir: ${candidate}`);
        return '';
      }
      if (st.size <= 0 || st.size > MAX_WALLPAPER_BYTES) {
        onError?.(`wallpaper size out of bounds (${st.size} bytes, max ${MAX_WALLPAPER_BYTES}): ${candidate}`);
        return '';
      }
      const cached = cache.get(realCand);
      if (cached && cached.mtimeMs === st.mtimeMs && cached.size === st.size) {
        return cached.dataUri;
      }
      const b64 = readFileSync(realCand).toString('base64');
      const dataUri = `data:${mime};base64,${b64}`;
      cache.set(realCand, { mtimeMs: st.mtimeMs, size: st.size, dataUri });
      return dataUri;
    } catch (err) {
      onError?.(`failed reading wallpaper ${candidate}: ${err?.message || err}`);
      return '';
    }
  }

  if (config.wallpaper === 'builtin') {
    if (config.preset === 'obsidian-minimal' || config.preset === 'porcelain-minimal') {
      return '';
    }
    const svg = isDark ? SVG_LIQUID_DARK : SVG_LIQUID_LIGHT;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  return '';
}
