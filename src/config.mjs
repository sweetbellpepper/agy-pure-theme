import {
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { dirname, extname, isAbsolute, join, relative, resolve } from 'node:path';
import {
  CANVAS_PATTERN_ORDER,
  CANVAS_PATTERNS,
  DECOR_PACK_ORDER,
  DECOR_PACKS,
  DEFAULT_PRESET_ID,
  getDecorCatalog,
  getPatternCatalog,
  getPresetCatalog,
  PRESET_ORDER,
  QUICK_ACCENTS,
  sanitizeHexColor,
  THEME_PRESETS,
} from './palettes.mjs';

export {
  CANVAS_PATTERN_ORDER,
  CANVAS_PATTERNS,
  DECOR_PACK_ORDER,
  DECOR_PACKS,
  DEFAULT_PRESET_ID,
  PRESET_ORDER,
  QUICK_ACCENTS,
  THEME_PRESETS,
  getDecorCatalog,
  getPatternCatalog,
  getPresetCatalog,
  sanitizeHexColor,
};

export const PLUGIN_ID = 'agy-pure-theme';
export const SIDECAR_KEY = 'agy-pure-theme/theme_daemon';
export const BINDING_NAME = '__agyPureThemeCall';
export const MAX_CUSTOM_CSS_BYTES = 64 * 1024;
export const MAX_WALLPAPER_BYTES = 10 * 1024 * 1024;
export const MAX_SAVED_THEMES = 12;

export const DEFAULT_GLASS_OPACITY = 0.52;
export const DEFAULT_OVERLAY_GLASS_OPACITY = 1.0;
export const DEFAULT_DRAWER_GLASS_OPACITY = 1.0;
export const DEFAULT_WALLPAPER_OPACITY = 1.0;
export const MAX_WALLPAPER_THUMB_BYTES = 24 * 1024;
export const DEFAULT_UI_LANGUAGE = 'zh';
export const VALID_UI_LANGUAGES = Object.freeze(new Set(['zh', 'en']));

export const GLASS_PANEL_OPACITY_KEYS = Object.freeze([
  'glassTitlebarOpacity',
  'glassToolbarOpacity',
  'glassSidebarOpacity',
  'glassRightPanelOpacity',
  'glassTerminalOpacity',
  'glassBubbleOpacity',
  'glassComposerOpacity',
  'glassCardsOpacity',
  'glassCodeOpacity',
  'glassOverlayOpacity',
  'glassDrawerOpacity',
]);

export function getDefaultGlassOpacity(key) {
  if (key === 'glassOverlayOpacity') return DEFAULT_OVERLAY_GLASS_OPACITY;
  if (key === 'glassDrawerOpacity') return DEFAULT_DRAWER_GLASS_OPACITY;
  return DEFAULT_GLASS_OPACITY;
}

export const LEGACY_SPLIT_PANEL_KEYS = Object.freeze([
  'glassTitlebarOpacity',
  'glassToolbarOpacity',
  'glassRightPanelOpacity',
  'glassTerminalOpacity',
  'glassCardsOpacity',
  'glassCodeOpacity',
  'glassOverlayOpacity',
  'glassDrawerOpacity',
]);

export const CUSTOM_COLOR_KEYS = Object.freeze([
  'canvas',
  'sidebar',
  'surface',
  'accent',
  'foreground',
  'codeColor',
]);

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
  'cornerRadius',
  'proseLineHeight',
  'sidebarAccents',
  'canvasPattern',
  'patternOpacity',
  'decorPack',
]);

const VALID_THEME_MODES = Object.freeze(new Set(['light', 'dark', 'system']));
const VALID_PATTERNS = Object.freeze(new Set(CANVAS_PATTERN_ORDER));
const VALID_DECOR_PACKS = Object.freeze(new Set(DECOR_PACK_ORDER));
const VALID_WALLPAPERS = Object.freeze(new Set(['none', 'custom']));

const MIME_BY_EXT = Object.freeze({
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
});

const MAX_WALLPAPER_CACHE_ENTRIES = 3;
const MAX_WALLPAPER_CACHE_BYTES = 32 * 1024 * 1024;
const wallpaperCache = new Map();
let wallpaperCacheBytes = 0;

function getPresetDefault(preset, key, fallback) {
  if (preset && preset[key] !== undefined) return preset[key];
  return fallback;
}

export function resolvePresetId(rawPreset) {
  if (typeof rawPreset !== 'string') return '';
  const trimmed = rawPreset.trim().toLowerCase();
  if (!trimmed) return '';
  return THEME_PRESETS[trimmed] ? trimmed : '';
}

export function resolvePatternId(rawPattern) {
  if (typeof rawPattern !== 'string') return '';
  const trimmed = rawPattern.trim().toLowerCase();
  if (!trimmed) return '';
  return VALID_PATTERNS.has(trimmed) ? trimmed : '';
}

export function resolveDecorPackId(rawPack) {
  if (typeof rawPack !== 'string') return '';
  const trimmed = rawPack.trim().toLowerCase();
  return VALID_DECOR_PACKS.has(trimmed) ? trimmed : '';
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

export function sanitizeCustomColors(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out = {};
  for (const key of CUSTOM_COLOR_KEYS) {
    const clean = sanitizeHexColor(raw[key]);
    if (clean) out[key] = clean;
  }
  return out;
}

export function sanitizeThemeName(raw, fallback = '我的配色') {
  const cleaned = String(raw || '')
    .replace(/[\r\n\t<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 28);
  return cleaned || fallback;
}

export function sanitizeSavedThemes(rawList) {
  if (!Array.isArray(rawList)) return [];
  const out = [];
  const seen = new Set();
  for (const item of rawList) {
    if (!item || typeof item !== 'object') continue;
    const rawId = typeof item.id === 'string' ? item.id.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) : '';
    const id = rawId || `custom-${out.length + 1}`;
    if (seen.has(id)) continue;
    seen.add(id);

    const preset = resolvePresetId(item.preset) || DEFAULT_PRESET_ID;
    const base = THEME_PRESETS[preset];
    const themeMode = VALID_THEME_MODES.has(item.themeMode) ? item.themeMode : base.themeMode;
    const customColors = sanitizeCustomColors(item.customColors);
    const canvasPattern = resolvePatternId(item.canvasPattern) || base.canvasPattern;
    const decorPack = resolveDecorPackId(item.decorPack) || base.decorPack;

    const entry = {
      id,
      name: sanitizeThemeName(item.name, `方案 ${out.length + 1}`),
      preset,
      themeMode,
      customColors,
      canvasPattern,
      decorPack,
    };

    if (item.patternOpacity !== undefined) {
      entry.patternOpacity = Number(clampNumber(item.patternOpacity, 0.03, 0.20, base.patternOpacity).toFixed(2));
    }
    if (VALID_WALLPAPERS.has(item.wallpaper)) {
      entry.wallpaper = item.wallpaper;
    }
    if (typeof item.wallpaperPath === 'string') {
      entry.wallpaperPath = item.wallpaperPath.trim().slice(0, 512);
    }
    if (item.wallpaperOpacity !== undefined) {
      entry.wallpaperOpacity = Number(clampNumber(item.wallpaperOpacity, 0.15, 1.0, DEFAULT_WALLPAPER_OPACITY).toFixed(2));
    }
    if (item.wallpaperScrim !== undefined) {
      entry.wallpaperScrim = Number(clampNumber(item.wallpaperScrim, 0.0, 1.0, 0.62).toFixed(2));
    }
    if (item.wallpaperBlur !== undefined) {
      entry.wallpaperBlur = Math.round(clampNumber(item.wallpaperBlur, 0, 20, 0));
    }
    if (typeof item.glassResponseEnabled === 'boolean') {
      entry.glassResponseEnabled = item.glassResponseEnabled;
    }
    if (item.glassOpacities && typeof item.glassOpacities === 'object' && !Array.isArray(item.glassOpacities)) {
      const go = {};
      for (const k of GLASS_PANEL_OPACITY_KEYS) {
        if (item.glassOpacities[k] !== undefined) {
          go[k] = Number(clampNumber(item.glassOpacities[k], 0.0, 1.0, getDefaultGlassOpacity(k)).toFixed(2));
        }
      }
      if (Object.keys(go).length > 0) entry.glassOpacities = go;
    }
    if (item.glassBlur !== undefined) {
      entry.glassBlur = Math.round(clampNumber(item.glassBlur, 0, 20, 0));
    }
    if (typeof item.sidebarAccents === 'boolean') {
      entry.sidebarAccents = item.sidebarAccents;
    }
    if (item.cornerRadius !== undefined) {
      entry.cornerRadius = Math.round(clampNumber(item.cornerRadius, 6, 18, base.cornerRadius));
    }
    if (item.proseLineHeight !== undefined) {
      entry.proseLineHeight = Number(clampNumber(item.proseLineHeight, 1.45, 1.85, base.proseLineHeight).toFixed(2));
    }
    if (typeof item.uiFont === 'string') {
      entry.uiFont = sanitizeFontFamily(item.uiFont);
    }
    if (typeof item.monoFont === 'string') {
      entry.monoFont = sanitizeFontFamily(item.monoFont);
    }

    out.push(entry);
    if (out.length >= MAX_SAVED_THEMES) break;
  }
  return out;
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

  // Strip remote bare-string URLs inside CSS image-set(...) / -webkit-image-set(...)
  out = out.replace(
    /((?:[a-zA-Z_-]|\\(?:[0-9a-fA-F]{1,6}[ \t\f]?|[^\r\n\f]))+)\s*\(([^()]*)\)/g,
    (full, fnName, inner) => {
      const normalized = decodeCssEscapes(fnName).toLowerCase();
      if (normalized !== 'image-set' && normalized !== '-webkit-image-set') return full;
      let hasRemote = false;
      const cleaned = inner.replace(
        /"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'/g,
        quoted => {
          if (isRemoteCssUrlTarget(quoted)) {
            hasRemote = true;
            return '""';
          }
          return quoted;
        },
      );
      return hasRemote ? 'none' : `${fnName}(${cleaned})`;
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

  const cornerRadius = Math.round(
    clampNumber(merged.cornerRadius, 6, 18, getPresetDefault(preset, 'cornerRadius', 11)),
  );
  const proseLineHeight = Number(
    clampNumber(merged.proseLineHeight, 1.45, 1.85, getPresetDefault(preset, 'proseLineHeight', 1.66)).toFixed(2),
  );
  const sidebarAccents =
    typeof merged.sidebarAccents === 'boolean'
      ? merged.sidebarAccents
      : Boolean(getPresetDefault(preset, 'sidebarAccents', true));
  const canvasPattern =
    resolvePatternId(merged.canvasPattern)
    || getPresetDefault(preset, 'canvasPattern', 'paper-grain');
  const patternOpacity = Number(
    clampNumber(merged.patternOpacity, 0.03, 0.20, getPresetDefault(preset, 'patternOpacity', 0.08)).toFixed(2),
  );
  const decorPack =
    resolveDecorPackId(merged.decorPack)
    || getPresetDefault(preset, 'decorPack', 'botanical');

  const wallpaper = VALID_WALLPAPERS.has(merged.wallpaper) ? merged.wallpaper : 'none';
  const wallpaperPath =
    typeof merged.wallpaperPath === 'string' ? merged.wallpaperPath.trim().slice(0, 512) : '';
  const wallpaperOpacity = Number(clampNumber(merged.wallpaperOpacity, 0.15, 1.0, DEFAULT_WALLPAPER_OPACITY).toFixed(2));
  const wallpaperScrim = Number(clampNumber(merged.wallpaperScrim, 0.0, 1.0, 0.62).toFixed(2));
  const hasLegacyPanel = merged.glassPanelOpacity !== undefined;
  const legacyPanelFallback = hasLegacyPanel
    ? clampNumber(merged.glassPanelOpacity, 0.0, 1.0, DEFAULT_GLASS_OPACITY)
    : null;
  const rawGlassSidebar = merged.glassSidebarOpacity !== undefined
    ? merged.glassSidebarOpacity
    : merged.wallpaperSidebarOpacity;
  const pickGlass = key => {
    const rawVal = key === 'glassSidebarOpacity' ? rawGlassSidebar : merged[key];
    const fallback = rawVal === undefined && hasLegacyPanel && LEGACY_SPLIT_PANEL_KEYS.includes(key)
      ? legacyPanelFallback
      : getDefaultGlassOpacity(key);
    return Number(clampNumber(rawVal, 0.0, 1.0, fallback).toFixed(2));
  };
  const glassTitlebarOpacity = pickGlass('glassTitlebarOpacity');
  const glassToolbarOpacity = pickGlass('glassToolbarOpacity');
  const glassSidebarOpacity = pickGlass('glassSidebarOpacity');
  const glassRightPanelOpacity = pickGlass('glassRightPanelOpacity');
  const glassTerminalOpacity = pickGlass('glassTerminalOpacity');
  const glassBubbleOpacity = pickGlass('glassBubbleOpacity');
  const glassComposerOpacity = pickGlass('glassComposerOpacity');
  const glassCardsOpacity = pickGlass('glassCardsOpacity');
  const glassCodeOpacity = pickGlass('glassCodeOpacity');
  const glassOverlayOpacity = pickGlass('glassOverlayOpacity');
  const glassDrawerOpacity = pickGlass('glassDrawerOpacity');
  const glassBlur = Math.round(clampNumber(merged.glassBlur, 0, 20, 0));
  const wallpaperBlur = Math.round(clampNumber(merged.wallpaperBlur, 0, 20, 0));
  const glassResponseEnabled = typeof merged.glassResponseEnabled === 'boolean'
    ? merged.glassResponseEnabled
    : false;

  const customColors = sanitizeCustomColors(merged.customColors);
  const savedThemes = sanitizeSavedThemes(merged.savedThemes);

  const uiFont = sanitizeFontFamily(merged.uiFont);
  const monoFont = sanitizeFontFamily(merged.monoFont);
  const uiLanguage = VALID_UI_LANGUAGES.has(merged.uiLanguage)
    ? merged.uiLanguage
    : DEFAULT_UI_LANGUAGE;
  const showTriggerButton =
    typeof merged.showTriggerButton === 'boolean' ? merged.showTriggerButton : true;
  const paused = typeof merged.paused === 'boolean' ? merged.paused : false;

  return {
    preset: presetId,
    themeMode,
    cornerRadius,
    proseLineHeight,
    sidebarAccents,
    canvasPattern,
    patternOpacity,
    decorPack,
    wallpaper,
    wallpaperPath,
    wallpaperOpacity,
    wallpaperScrim,
    glassTitlebarOpacity,
    glassToolbarOpacity,
    glassSidebarOpacity,
    glassRightPanelOpacity,
    glassTerminalOpacity,
    glassBubbleOpacity,
    glassComposerOpacity,
    glassCardsOpacity,
    glassCodeOpacity,
    glassOverlayOpacity,
    glassDrawerOpacity,
    glassBlur,
    wallpaperBlur,
    glassResponseEnabled,
    customColors,
    savedThemes,
    uiFont,
    monoFont,
    uiLanguage,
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

  const preservedGlass = {};
  for (const key of GLASS_PANEL_OPACITY_KEYS) {
    preservedGlass[key] = curNorm[key];
  }

  const hasPriorModeContext = Boolean(
    currentRaw && typeof currentRaw === 'object' && (currentRaw.preset || currentRaw.themeMode),
  );

  const candidate = presetChanged
    ? {
        preset: nextPreset,
        ...(hasPriorModeContext ? { themeMode: curNorm.themeMode } : {}),
        uiFont: curNorm.uiFont,
        monoFont: curNorm.monoFont,
        uiLanguage: curNorm.uiLanguage,
        showTriggerButton: curNorm.showTriggerButton,
        savedThemes: curNorm.savedThemes,
        wallpaper: curNorm.wallpaper,
        wallpaperPath: curNorm.wallpaperPath,
        wallpaperOpacity: curNorm.wallpaperOpacity,
        wallpaperScrim: curNorm.wallpaperScrim,
        ...preservedGlass,
        glassBlur: curNorm.glassBlur,
        wallpaperBlur: curNorm.wallpaperBlur,
        glassResponseEnabled: curNorm.glassResponseEnabled,
        paused: curNorm.paused,
        customColors: {},
      }
    : {
        ...curNorm,
        preset: nextPreset,
        customColors: { ...curNorm.customColors },
      };

  const overlay = { ...incoming };
  delete overlay.preset;
  delete overlay.overrides;
  if (overlay.glassPanelOpacity !== undefined) {
    const legacyVal = overlay.glassPanelOpacity;
    for (const key of LEGACY_SPLIT_PANEL_KEYS) {
      if (overlay[key] === undefined) overlay[key] = legacyVal;
    }
    delete overlay.glassPanelOpacity;
  }

  if (overlay.customColors === null) {
    candidate.customColors = {};
    delete overlay.customColors;
  } else if (overlay.customColors && typeof overlay.customColors === 'object' && !Array.isArray(overlay.customColors)) {
    const mergedColors = presetChanged ? {} : { ...candidate.customColors };
    for (const key of CUSTOM_COLOR_KEYS) {
      if (Object.prototype.hasOwnProperty.call(overlay.customColors, key)) {
        const val = overlay.customColors[key];
        if (!val) {
          delete mergedColors[key];
        } else {
          const clean = sanitizeHexColor(val);
          if (clean) mergedColors[key] = clean;
        }
      }
    }
    candidate.customColors = mergedColors;
    delete overlay.customColors;
  }

  Object.assign(candidate, overlay);

  const nextNorm = normalizeThemeConfig(candidate);
  const baseNorm = normalizeThemeConfig({ preset: nextNorm.preset });

  const minimized = { preset: nextNorm.preset };
  if (nextNorm.themeMode !== baseNorm.themeMode) {
    minimized.themeMode = nextNorm.themeMode;
  }
  for (const key of PRESET_CONTROLLED_KEYS) {
    if (nextNorm[key] !== baseNorm[key]) {
      minimized[key] = nextNorm[key];
    }
  }
  if (nextNorm.wallpaper !== 'none') minimized.wallpaper = nextNorm.wallpaper;
  if (nextNorm.wallpaperPath) minimized.wallpaperPath = nextNorm.wallpaperPath;
  if (nextNorm.wallpaperOpacity !== DEFAULT_WALLPAPER_OPACITY) minimized.wallpaperOpacity = nextNorm.wallpaperOpacity;
  if (nextNorm.wallpaperScrim !== 0.62) minimized.wallpaperScrim = nextNorm.wallpaperScrim;
  for (const key of GLASS_PANEL_OPACITY_KEYS) {
    if (nextNorm[key] !== getDefaultGlassOpacity(key)) {
      minimized[key] = nextNorm[key];
    }
  }
  if (nextNorm.glassBlur !== 0) minimized.glassBlur = nextNorm.glassBlur;
  if (nextNorm.wallpaperBlur !== 0) minimized.wallpaperBlur = nextNorm.wallpaperBlur;
  if (nextNorm.glassResponseEnabled === true) {
    minimized.glassResponseEnabled = true;
  }
  if (Object.keys(nextNorm.customColors).length > 0) {
    minimized.customColors = nextNorm.customColors;
  }
  if (nextNorm.savedThemes.length > 0) {
    minimized.savedThemes = nextNorm.savedThemes;
  }
  if (nextNorm.uiFont) minimized.uiFont = nextNorm.uiFont;
  if (nextNorm.monoFont) minimized.monoFont = nextNorm.monoFont;
  if (nextNorm.uiLanguage !== DEFAULT_UI_LANGUAGE) minimized.uiLanguage = nextNorm.uiLanguage;
  if (nextNorm.showTriggerButton === false) minimized.showTriggerButton = false;
  if (nextNorm.paused === true) minimized.paused = true;

  return minimized;
}

export function saveUserCustomTheme(currentRaw = {}, { name = '' } = {}) {
  const curNorm = normalizeThemeConfig(currentRaw);
  const existing = [...curNorm.savedThemes];
  const isEn = curNorm.uiLanguage === 'en';
  const baseLabel = isEn
    ? (THEME_PRESETS[curNorm.preset]?.name || 'Custom')
    : (THEME_PRESETS[curNorm.preset]?.label || '自定义');
  const fallbackName = isEn
    ? `${baseLabel} · Preset ${existing.length + 1}`
    : `${baseLabel} · 方案 ${existing.length + 1}`;
  const cleanName = sanitizeThemeName(name, fallbackName);
  const id = `ut-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  const glassOpacities = {};
  for (const key of GLASS_PANEL_OPACITY_KEYS) {
    glassOpacities[key] = curNorm[key];
  }

  const entry = {
    id,
    name: cleanName,
    preset: curNorm.preset,
    themeMode: curNorm.themeMode,
    customColors: { ...curNorm.customColors },
    canvasPattern: curNorm.canvasPattern,
    patternOpacity: curNorm.patternOpacity,
    decorPack: curNorm.decorPack,
    wallpaper: curNorm.wallpaper,
    wallpaperPath: curNorm.wallpaperPath,
    wallpaperOpacity: curNorm.wallpaperOpacity,
    wallpaperScrim: curNorm.wallpaperScrim,
    wallpaperBlur: curNorm.wallpaperBlur,
    glassResponseEnabled: curNorm.glassResponseEnabled,
    glassOpacities,
    glassBlur: curNorm.glassBlur,
    sidebarAccents: curNorm.sidebarAccents,
    cornerRadius: curNorm.cornerRadius,
    proseLineHeight: curNorm.proseLineHeight,
    uiFont: curNorm.uiFont,
    monoFont: curNorm.monoFont,
  };

  const nextList = [entry, ...existing.filter(item => item.name !== cleanName)].slice(0, MAX_SAVED_THEMES);
  const nextRaw = patchRawConfig(currentRaw, { savedThemes: nextList });
  return { raw: nextRaw, saved: entry };
}

export function deleteUserCustomTheme(currentRaw = {}, id = '') {
  const curNorm = normalizeThemeConfig(currentRaw);
  const target = String(id || '').trim();
  const nextList = curNorm.savedThemes.filter(item => item.id !== target);
  const deleted = nextList.length !== curNorm.savedThemes.length;
  const nextRaw = patchRawConfig(currentRaw, { savedThemes: nextList });
  return { raw: nextRaw, deleted };
}

function isStrictlyInsideDir(baseDir, targetPath) {
  const rel = relative(baseDir, targetPath);
  if (!rel || rel === '.') return false;
  if (rel.startsWith('..') || isAbsolute(rel)) return false;
  return true;
}

export function resolveConfinedWallpaperPath(wallpapersDir, rawFilename) {
  if (!wallpapersDir || typeof rawFilename !== 'string') return null;
  const trimmed = rawFilename.trim();
  if (!trimmed || trimmed.includes('\0')) return null;

  const baseDir = resolve(wallpapersDir);
  const candidate = resolve(baseDir, trimmed);
  if (!isStrictlyInsideDir(baseDir, candidate)) return null;
  if (!existsSync(candidate)) return null;
  try {
    const stat = lstatSync(candidate);
    if (stat.isSymbolicLink() || !stat.isFile()) return null;
    return candidate;
  } catch {
    return null;
  }
}

export function clearWallpaperCache() {
  wallpaperCache.clear();
  wallpaperCacheBytes = 0;
}

export function resolveWallpaperDataUri(
  config,
  paths = resolvePaths(),
  { cache = wallpaperCache, onError = null } = {},
) {
  if (!config || config.wallpaper !== 'custom') return '';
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
    const cacheKey = `${absPath}|${stat.size}|${stat.mtimeMs}`;
    if (cache.has(cacheKey)) {
      const hit = cache.get(cacheKey);
      // LRU refresh: move accessed entry to tail
      cache.delete(cacheKey);
      cache.set(cacheKey, hit);
      return hit;
    }
    const b64 = readFileSync(absPath).toString('base64');
    const dataUri = `data:${mime};base64,${b64}`;
    const entryBytes = Buffer.byteLength(dataUri, 'utf8');
    const isDefaultCache = cache === wallpaperCache;
    if (isDefaultCache) {
      while (
        cache.size > 0
        && (cache.size >= MAX_WALLPAPER_CACHE_ENTRIES || wallpaperCacheBytes + entryBytes > MAX_WALLPAPER_CACHE_BYTES)
      ) {
        const oldestKey = cache.keys().next().value;
        if (oldestKey === undefined) break;
        const oldestVal = cache.get(oldestKey);
        cache.delete(oldestKey);
        wallpaperCacheBytes = Math.max(0, wallpaperCacheBytes - Buffer.byteLength(String(oldestVal || ''), 'utf8'));
      }
      cache.set(cacheKey, dataUri);
      wallpaperCacheBytes += entryBytes;
    } else {
      if (cache.size >= MAX_WALLPAPER_CACHE_ENTRIES) {
        const oldestKey = cache.keys().next().value;
        if (oldestKey !== undefined) cache.delete(oldestKey);
      }
      cache.set(cacheKey, dataUri);
    }
    return dataUri;
  } catch (err) {
    onError?.(`failed reading wallpaper ${absPath}: ${err?.message || err}`);
    return '';
  }
}

function resolveWallpaperThumbPath(wallpapersDir, filename) {
  const safeBase = String(filename || '').replace(/[/\\:\0]/g, '');
  if (!safeBase || safeBase.startsWith('.')) return '';
  return join(wallpapersDir, '.thumbs', `${safeBase}.thumb`);
}

function readWallpaperThumb(wallpapersDir, filename) {
  try {
    const thumbPath = resolveWallpaperThumbPath(wallpapersDir, filename);
    if (!thumbPath || !existsSync(thumbPath)) return '';
    const stat = lstatSync(thumbPath);
    if (stat.isSymbolicLink() || !stat.isFile() || stat.size <= 0 || stat.size > MAX_WALLPAPER_THUMB_BYTES) {
      return '';
    }
    const raw = readFileSync(thumbPath, 'utf8').trim();
    if (/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(raw)) {
      return raw;
    }
    return '';
  } catch {
    return '';
  }
}

function writeWallpaperThumb(wallpapersDir, filename, thumbDataUri) {
  if (typeof thumbDataUri !== 'string' || !thumbDataUri.trim()) return;
  const trimmed = thumbDataUri.trim();
  if (Buffer.byteLength(trimmed, 'utf8') > MAX_WALLPAPER_THUMB_BYTES) return;
  if (!/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) return;
  try {
    const thumbPath = resolveWallpaperThumbPath(wallpapersDir, filename);
    if (!thumbPath) return;
    mkdirSync(dirname(thumbPath), { recursive: true });
    writeFileSync(thumbPath, trimmed, 'utf8');
  } catch {}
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
        const thumb = readWallpaperThumb(paths.wallpapersDir, entryName);
        items.push({
          name: entryName,
          size: stat.size,
          mtimeMs: Number(stat.mtimeMs) || 0,
          ...(thumb ? { thumb } : {}),
        });
      } catch {
        // Ignore unreadable entries
      }
    }
  } catch {
    return [];
  }
  items.sort((a, b) => b.mtimeMs - a.mtimeMs);
  return items;
}

function detectImageFormatFromMagic(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 12) return null;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47
    && buf[4] === 0x0d && buf[5] === 0x0a && buf[6] === 0x1a && buf[7] === 0x0a
  ) {
    return { mime: 'image/png', ext: '.png' };
  }
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { mime: 'image/jpeg', ext: '.jpg' };
  }
  // WEBP: RIFF....WEBP
  if (
    buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46
    && buf[8] === 0x57 && buf[9] === 0x45 && buf[10] === 0x42 && buf[11] === 0x50
  ) {
    return { mime: 'image/webp', ext: '.webp' };
  }
  return null;
}

function sanitizeWallpaperStem(rawName) {
  const base = String(rawName || '').replace(/\0/g, '').split(/[/\\]/).pop() || '';
  const ext = extname(base);
  const stem = ext ? base.slice(0, -ext.length) : base;
  const cleaned = stem
    .replace(/[^a-zA-Z0-9_\u4e00-\u9fff.-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^[.-]+|[.-]+$/g, '')
    .slice(0, 64);
  return cleaned || 'wallpaper';
}

export function saveUploadedWallpaper(paths = resolvePaths(), { filename = '', dataUri = '', thumbDataUri = '' } = {}) {
  if (typeof dataUri !== 'string') {
    throw new Error('图片数据格式无效');
  }
  const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=\s]+)$/i.exec(dataUri.trim());
  if (!match) {
    throw new Error('仅支持 PNG、JPG、WEBP 格式的本地图片');
  }
  const declaredSubtype = match[1].toLowerCase();
  const declaredMime = `image/${declaredSubtype}`;
  const b64Payload = match[2].replace(/\s+/g, '');

  const maxB64Len = Math.ceil((MAX_WALLPAPER_BYTES * 4) / 3) + 16;
  if (b64Payload.length === 0 || b64Payload.length > maxB64Len) {
    throw new Error('图片体积超过 10 MB 限制');
  }

  const buffer = Buffer.from(b64Payload, 'base64');
  if (buffer.length <= 0 || buffer.length > MAX_WALLPAPER_BYTES) {
    throw new Error('图片体积超过 10 MB 限制');
  }

  const detected = detectImageFormatFromMagic(buffer);
  if (!detected || detected.mime !== declaredMime) {
    throw new Error('图片内容与格式不匹配，请选择有效的 PNG / JPG / WEBP 图片');
  }

  mkdirSync(paths.wallpapersDir, { recursive: true });
  const baseDir = resolve(paths.wallpapersDir);
  const stem = sanitizeWallpaperStem(filename);

  let finalName = `${stem}${detected.ext}`;
  let destPath = resolve(baseDir, finalName);
  let idx = 1;
  while (existsSync(destPath)) {
    finalName = `${stem}-${idx}${detected.ext}`;
    destPath = resolve(baseDir, finalName);
    idx += 1;
  }

  if (!isStrictlyInsideDir(baseDir, destPath)) {
    throw new Error('目标路径超出壁纸目录安全范围');
  }

  const suffix = `${process.pid}.${Date.now()}.${Math.random().toString(16).slice(2, 8)}`;
  const tmpPath = `${destPath}.${suffix}.tmp`;
  try {
    writeFileSync(tmpPath, buffer);
    renameSync(tmpPath, destPath);
    if (thumbDataUri) {
      writeWallpaperThumb(paths.wallpapersDir, finalName, thumbDataUri);
    }
  } catch (err) {
    try {
      if (existsSync(tmpPath)) unlinkSync(tmpPath);
    } catch {}
    throw err;
  }

  return {
    ok: true,
    filename: finalName,
    size: buffer.length,
    mime: detected.mime,
  };
}

export function deleteWallpaper(paths = resolvePaths(), filename) {
  const absPath = resolveConfinedWallpaperPath(paths.wallpapersDir, filename);
  if (!absPath) {
    return { ok: true, deleted: false };
  }
  unlinkSync(absPath);
  try {
    const thumbPath = resolveWallpaperThumbPath(paths.wallpapersDir, filename);
    if (thumbPath && existsSync(thumbPath)) unlinkSync(thumbPath);
  } catch {}
  const prefix = `${absPath}|`;
  for (const key of [...wallpaperCache.keys()]) {
    if (key.startsWith(prefix)) {
      const oldVal = wallpaperCache.get(key);
      wallpaperCache.delete(key);
      wallpaperCacheBytes = Math.max(0, wallpaperCacheBytes - Buffer.byteLength(String(oldVal || ''), 'utf8'));
    }
  }
  return { ok: true, deleted: true };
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
