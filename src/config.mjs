import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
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
export const MAX_SAVED_THEMES = 6;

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
  'themeMode',
  'cornerRadius',
  'proseLineHeight',
  'sidebarAccents',
  'canvasPattern',
  'patternOpacity',
  'decorPack',
]);

const LEGACY_PRESET_ALIASES = Object.freeze({
  'crystal-glass': 'nordic-paper',
  'porcelain-daylight': 'nordic-paper',
  'porcelain-minimal': 'nordic-paper',
  'nordic-frost': 'nordic-paper',
  'liquid-light': 'nordic-paper',
  'native-optical': 'nordic-paper',
  'blossom-ivory': 'apricot-cream',
  'kyoto-paper': 'apricot-cream',
  'obsidian-prism': 'slate-midnight',
  'obsidian-ceramic': 'slate-midnight',
  'obsidian-minimal': 'slate-midnight',
  'tokyo-night': 'tokyo-indigo',
  'midnight-mist': 'tokyo-indigo',
  'liquid-dark': 'tokyo-indigo',
  'velvet-mocha': 'forest-velvet',
  'sage-dusk': 'forest-velvet',
});

const VALID_THEME_MODES = Object.freeze(new Set(['light', 'dark', 'system']));
const VALID_PATTERNS = Object.freeze(new Set(CANVAS_PATTERN_ORDER));
const VALID_DECOR_PACKS = Object.freeze(new Set(DECOR_PACK_ORDER));

function getPresetDefault(preset, key, fallback) {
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

export function resolvePatternId(rawPattern) {
  if (typeof rawPattern !== 'string') return '';
  const trimmed = rawPattern.trim().toLowerCase();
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
    const themeMode = VALID_THEME_MODES.has(item.themeMode) ? item.themeMode : THEME_PRESETS[preset].themeMode;
    const customColors = sanitizeCustomColors(item.customColors);
    const canvasPattern = resolvePatternId(item.canvasPattern) || THEME_PRESETS[preset].canvasPattern;
    const decorPack = resolveDecorPackId(item.decorPack) || THEME_PRESETS[preset].decorPack;

    out.push({
      id,
      name: sanitizeThemeName(item.name, `方案 ${out.length + 1}`),
      preset,
      themeMode,
      customColors,
      canvasPattern,
      decorPack,
    });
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
    || getPresetDefault(preset, 'canvasPattern', 'dots');
  const patternOpacity = Number(
    clampNumber(merged.patternOpacity, 0.03, 0.20, getPresetDefault(preset, 'patternOpacity', 0.08)).toFixed(2),
  );
  const decorPack =
    resolveDecorPackId(merged.decorPack)
    || getPresetDefault(preset, 'decorPack', 'geometric');

  const customColors = sanitizeCustomColors(merged.customColors);
  const savedThemes = sanitizeSavedThemes(merged.savedThemes);

  const uiFont = sanitizeFontFamily(merged.uiFont);
  const monoFont = sanitizeFontFamily(merged.monoFont);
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
    customColors,
    savedThemes,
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
        savedThemes: curNorm.savedThemes,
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
  for (const key of PRESET_CONTROLLED_KEYS) {
    if (nextNorm[key] !== baseNorm[key]) {
      minimized[key] = nextNorm[key];
    }
  }
  if (Object.keys(nextNorm.customColors).length > 0) {
    minimized.customColors = nextNorm.customColors;
  }
  if (nextNorm.savedThemes.length > 0) {
    minimized.savedThemes = nextNorm.savedThemes;
  }
  if (nextNorm.uiFont) minimized.uiFont = nextNorm.uiFont;
  if (nextNorm.monoFont) minimized.monoFont = nextNorm.monoFont;
  if (nextNorm.showTriggerButton === false) minimized.showTriggerButton = false;
  if (nextNorm.paused === true) minimized.paused = true;

  return minimized;
}

export function saveUserCustomTheme(currentRaw = {}, { name = '' } = {}) {
  const curNorm = normalizeThemeConfig(currentRaw);
  const existing = [...curNorm.savedThemes];
  const baseLabel = THEME_PRESETS[curNorm.preset]?.label || '自定义';
  const cleanName = sanitizeThemeName(name, `${baseLabel} · 方案 ${existing.length + 1}`);
  const id = `ut-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  const entry = {
    id,
    name: cleanName,
    preset: curNorm.preset,
    themeMode: curNorm.themeMode,
    customColors: { ...curNorm.customColors },
    canvasPattern: curNorm.canvasPattern,
    decorPack: curNorm.decorPack,
  };

  const nextList = [entry, ...existing].slice(0, MAX_SAVED_THEMES);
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
