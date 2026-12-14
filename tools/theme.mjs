import { realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CANVAS_PATTERN_ORDER,
  CURATED_MONO_FONTS,
  CURATED_UI_FONTS,
  DECOR_PACK_ORDER,
  DEFAULT_RAW_CONFIG,
  GLASS_PANEL_OPACITY_KEYS,
  getDecorCatalog,
  getPatternCatalog,
  getPresetCatalog,
  loadRawConfig,
  normalizeThemeConfig,
  patchRawConfig,
  PRESET_ORDER,
  QUICK_ACCENTS,
  resolveDecorPackId,
  resolvePaths,
  resolvePatternId,
  resolvePresetId,
  sanitizeFontFamily,
  sanitizeHexColor,
  saveRawConfig,
} from '../src/config.mjs';

const VALID_MODES = new Set(['light', 'dark', 'system']);

export function parseThemeCliArgs(argv = process.argv.slice(2)) {
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--show') opts.show = true;
    else if (arg === '--list') opts.list = true;
    else if (arg === '--reset') opts.reset = true;
    else if (arg === '--purge-saved') opts.purgeSaved = true;
    else if (arg === '--clear-colors') opts.clearColors = true;
    else if (arg === '--pause') opts.paused = true;
    else if (arg === '--resume') opts.paused = false;
    else if (arg === '--sidebar-accents') opts.sidebarAccents = true;
    else if (arg === '--no-sidebar-accents') opts.sidebarAccents = false;
    else if (arg === '--response-glass') opts.glassResponseEnabled = true;
    else if (arg === '--no-response-glass') opts.glassResponseEnabled = false;
    else if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--preset' && argv[i + 1] !== undefined) opts.preset = argv[++i];
    else if (arg === '--mode' && argv[i + 1] !== undefined) opts.themeMode = argv[++i];
    else if (arg === '--lang' && argv[i + 1] !== undefined) opts.uiLanguage = argv[++i];
    else if (arg === '--pattern' && argv[i + 1] !== undefined) opts.canvasPattern = argv[++i];
    else if (arg === '--decor' && argv[i + 1] !== undefined) opts.decorPack = argv[++i];
    else if (arg === '--canvas' && argv[i + 1] !== undefined) opts.canvas = argv[++i];
    else if (arg === '--sidebar' && argv[i + 1] !== undefined) opts.sidebar = argv[++i];
    else if (arg === '--surface' && argv[i + 1] !== undefined) opts.surface = argv[++i];
    else if (arg === '--accent' && argv[i + 1] !== undefined) opts.accent = argv[++i];
    else if (arg === '--foreground' && argv[i + 1] !== undefined) opts.foreground = argv[++i];
    else if (arg === '--code-color' && argv[i + 1] !== undefined) opts.codeColor = argv[++i];
    else if (arg === '--ui-font' && argv[i + 1] !== undefined) opts.uiFont = argv[++i];
    else if (arg === '--mono-font' && argv[i + 1] !== undefined) opts.monoFont = argv[++i];
    else if (arg === '--radius' && argv[i + 1] !== undefined) opts.cornerRadius = argv[++i];
    else if (arg === '--wallpaper' && argv[i + 1] !== undefined) opts.wallpaper = argv[++i];
    else if (arg === '--wallpaper-path' && argv[i + 1] !== undefined) opts.wallpaperPath = argv[++i];
    else if (arg === '--wallpaper-scrim' && argv[i + 1] !== undefined) opts.wallpaperScrim = argv[++i];
    else if (arg === '--wallpaper-opacity' && argv[i + 1] !== undefined) opts.wallpaperOpacity = argv[++i];
    else if (arg === '--wallpaper-blur' && argv[i + 1] !== undefined) opts.wallpaperBlur = argv[++i];
    else if (arg === '--titlebar-opacity' && argv[i + 1] !== undefined) opts.glassTitlebarOpacity = argv[++i];
    else if (arg === '--toolbar-opacity' && argv[i + 1] !== undefined) opts.glassToolbarOpacity = argv[++i];
    else if (arg === '--sidebar-opacity' && argv[i + 1] !== undefined) opts.glassSidebarOpacity = argv[++i];
    else if (arg === '--right-panel-opacity' && argv[i + 1] !== undefined) opts.glassRightPanelOpacity = argv[++i];
    else if (arg === '--terminal-opacity' && argv[i + 1] !== undefined) opts.glassTerminalOpacity = argv[++i];
    else if (arg === '--bubble-opacity' && argv[i + 1] !== undefined) opts.glassBubbleOpacity = argv[++i];
    else if (arg === '--composer-opacity' && argv[i + 1] !== undefined) opts.glassComposerOpacity = argv[++i];
    else if (arg === '--cards-opacity' && argv[i + 1] !== undefined) opts.glassCardsOpacity = argv[++i];
    else if (arg === '--code-opacity' && argv[i + 1] !== undefined) opts.glassCodeOpacity = argv[++i];
    else if (arg === '--overlay-opacity' && argv[i + 1] !== undefined) opts.glassOverlayOpacity = argv[++i];
    else if (arg === '--drawer-opacity' && argv[i + 1] !== undefined) opts.glassDrawerOpacity = argv[++i];
    else if (arg === '--all-glass-opacity' && argv[i + 1] !== undefined) opts.allGlassOpacity = argv[++i];
    else if (arg === '--panel-opacity' && argv[i + 1] !== undefined) opts.glassPanelOpacity = argv[++i];
    else if (arg === '--glass-blur' && argv[i + 1] !== undefined) opts.glassBlur = argv[++i];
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

function parseHexOption(raw, flagName) {
  const clean = sanitizeHexColor(raw);
  if (!clean) {
    throw new Error(`Invalid ${flagName} "${raw}". Expected #RRGGBB hex color`);
  }
  return clean;
}

export function applyThemeCliUpdate(opts = {}, paths = resolvePaths()) {
  const existingRaw = loadRawConfig(paths);
  let baseRaw;
  if (opts.reset) {
    baseRaw = { ...DEFAULT_RAW_CONFIG };
    if (!opts.purgeSaved) {
      if (Array.isArray(existingRaw.savedThemes) && existingRaw.savedThemes.length > 0) {
        baseRaw.savedThemes = existingRaw.savedThemes;
      }
      if (existingRaw.uiLanguage === 'en') {
        baseRaw.uiLanguage = 'en';
      }
    }
  } else {
    baseRaw = existingRaw;
  }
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

  if (opts.uiLanguage !== undefined) {
    if (!['zh', 'en'].includes(opts.uiLanguage)) {
      throw new Error(`Invalid --lang "${opts.uiLanguage}". Allowed: zh, en`);
    }
    patch.uiLanguage = opts.uiLanguage;
  }

  if (opts.canvasPattern !== undefined) {
    const resolved = resolvePatternId(opts.canvasPattern);
    if (!resolved) {
      throw new Error(`Invalid --pattern "${opts.canvasPattern}". Allowed: ${CANVAS_PATTERN_ORDER.join(', ')}`);
    }
    patch.canvasPattern = resolved;
  }

  if (opts.decorPack !== undefined) {
    const resolved = resolveDecorPackId(opts.decorPack);
    if (!resolved) {
      throw new Error(`Invalid --decor "${opts.decorPack}". Allowed: ${DECOR_PACK_ORDER.join(', ')}`);
    }
    patch.decorPack = resolved;
  }

  if (typeof opts.sidebarAccents === 'boolean') {
    patch.sidebarAccents = opts.sidebarAccents;
  }

  if (opts.cornerRadius !== undefined) {
    patch.cornerRadius = parseBoundedNumber(opts.cornerRadius, 6, 18, '--radius');
  }

  if (opts.wallpaper !== undefined) {
    if (!['none', 'custom'].includes(opts.wallpaper)) {
      throw new Error(`Invalid --wallpaper "${opts.wallpaper}". Allowed: none, custom`);
    }
    patch.wallpaper = opts.wallpaper;
  }
  if (opts.wallpaperPath !== undefined) {
    patch.wallpaperPath = String(opts.wallpaperPath).trim();
    if (patch.wallpaperPath && opts.wallpaper === undefined) patch.wallpaper = 'custom';
  }
  if (opts.wallpaperScrim !== undefined) {
    patch.wallpaperScrim = parseBoundedNumber(opts.wallpaperScrim, 0, 1.0, '--wallpaper-scrim');
  }
  if (opts.wallpaperOpacity !== undefined) {
    patch.wallpaperOpacity = parseBoundedNumber(opts.wallpaperOpacity, 0.15, 1.0, '--wallpaper-opacity');
  }
  if (opts.wallpaperBlur !== undefined) {
    patch.wallpaperBlur = parseBoundedNumber(opts.wallpaperBlur, 0, 20, '--wallpaper-blur');
  }
  if (typeof opts.glassResponseEnabled === 'boolean') {
    patch.glassResponseEnabled = opts.glassResponseEnabled;
  }
  if (opts.allGlassOpacity !== undefined) {
    const val = parseBoundedNumber(opts.allGlassOpacity, 0, 1.0, '--all-glass-opacity');
    for (const key of GLASS_PANEL_OPACITY_KEYS) patch[key] = val;
  }
  if (opts.glassPanelOpacity !== undefined) {
    patch.glassPanelOpacity = parseBoundedNumber(opts.glassPanelOpacity, 0, 1.0, '--panel-opacity');
  }
  for (const [optKey, flagName] of [
    ['glassTitlebarOpacity', '--titlebar-opacity'],
    ['glassToolbarOpacity', '--toolbar-opacity'],
    ['glassSidebarOpacity', '--sidebar-opacity'],
    ['glassRightPanelOpacity', '--right-panel-opacity'],
    ['glassTerminalOpacity', '--terminal-opacity'],
    ['glassBubbleOpacity', '--bubble-opacity'],
    ['glassComposerOpacity', '--composer-opacity'],
    ['glassCardsOpacity', '--cards-opacity'],
    ['glassCodeOpacity', '--code-opacity'],
    ['glassOverlayOpacity', '--overlay-opacity'],
    ['glassDrawerOpacity', '--drawer-opacity'],
  ]) {
    if (opts[optKey] !== undefined) {
      patch[optKey] = parseBoundedNumber(opts[optKey], 0, 1.0, flagName);
    }
  }
  if (opts.glassBlur !== undefined) {
    patch.glassBlur = parseBoundedNumber(opts.glassBlur, 0, 20, '--glass-blur');
  }

  if (opts.clearColors) {
    patch.customColors = null;
  } else {
    const customColors = {};
    if (opts.canvas !== undefined) customColors.canvas = parseHexOption(opts.canvas, '--canvas');
    if (opts.sidebar !== undefined) customColors.sidebar = parseHexOption(opts.sidebar, '--sidebar');
    if (opts.surface !== undefined) customColors.surface = parseHexOption(opts.surface, '--surface');
    if (opts.accent !== undefined) customColors.accent = parseHexOption(opts.accent, '--accent');
    if (opts.foreground !== undefined) customColors.foreground = parseHexOption(opts.foreground, '--foreground');
    if (opts.codeColor !== undefined) customColors.codeColor = parseHexOption(opts.codeColor, '--code-color');
    if (Object.keys(customColors).length > 0) {
      patch.customColors = customColors;
    }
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
      'AGY Pure Theme v4.5.0 CLI',
      'Usage:',
      '  npm run theme -- --show',
      '  npm run theme -- --list',
      `  npm run theme -- --preset <${PRESET_ORDER.join('|')}>`,
      '  npm run theme -- --mode <light|dark|system> --lang <zh|en>',
      '  npm run theme -- --canvas <#RRGGBB> --sidebar <#RRGGBB> --accent <#RRGGBB> --surface <#RRGGBB> --code-color <#RRGGBB>',
      '  npm run theme -- --clear-colors',
      `  npm run theme -- --pattern <${CANVAS_PATTERN_ORDER.join('|')}>`,
      `  npm run theme -- --decor <${DECOR_PACK_ORDER.join('|')}>`,
      '  npm run theme -- --wallpaper <none|custom> --wallpaper-path <filename> --wallpaper-scrim <0-1> --wallpaper-opacity <0.15-1> --wallpaper-blur <0-20>',
      '  npm run theme -- --all-glass-opacity <0-1> --glass-blur <0-20>',
      '  npm run theme -- --titlebar-opacity <0-1> --toolbar-opacity <0-1> --sidebar-opacity <0-1> --right-panel-opacity <0-1>',
      '  npm run theme -- --bubble-opacity <0-1> --composer-opacity <0-1> --cards-opacity <0-1> --code-opacity <0-1>',
      '  npm run theme -- --terminal-opacity <0-1> --overlay-opacity <0-1> --drawer-opacity <0-1>',
      '  npm run theme -- --sidebar-accents | --no-sidebar-accents',
      '  npm run theme -- --radius <6-18> --ui-font <name|none> --mono-font <name|none>',
      '  npm run theme -- --pause | --resume | --reset',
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
          patterns: getPatternCatalog(),
          decorPacks: getDecorCatalog(),
          quickAccents: QUICK_ACCENTS,
          uiFonts: CURATED_UI_FONTS,
          monoFonts: CURATED_MONO_FONTS,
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
