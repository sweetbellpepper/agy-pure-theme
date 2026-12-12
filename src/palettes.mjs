export const DEFAULT_PRESET_ID = 'nordic-paper';

export const PRESET_ORDER = Object.freeze([
  'nordic-paper',
  'matcha-linen',
  'apricot-cream',
  'slate-midnight',
  'tokyo-indigo',
  'forest-velvet',
]);

export const CANVAS_PATTERN_ORDER = Object.freeze([
  'none',
  'dots',
  'grid',
  'topo',
  'waves',
  'botanical',
]);

export const DECOR_PACK_ORDER = Object.freeze([
  'none',
  'geometric',
  'botanical',
  'constellation',
  'origami',
]);

export const QUICK_ACCENTS = Object.freeze([
  Object.freeze({ id: 'sapphire', label: '钴蓝', light: '#2563EB', dark: '#5B9BFF' }),
  Object.freeze({ id: 'emerald', label: '翡翠', light: '#0D9488', dark: '#34D399' }),
  Object.freeze({ id: 'violet', label: '紫鸢', light: '#7C3AED', dark: '#A78BFA' }),
  Object.freeze({ id: 'terracotta', label: '赤陶', light: '#C85A32', dark: '#FB923C' }),
  Object.freeze({ id: 'rose', label: '绯红', light: '#E11D48', dark: '#FB7185' }),
  Object.freeze({ id: 'amber', label: '琥珀', light: '#D97706', dark: '#FBBF24' }),
  Object.freeze({ id: 'cyan', label: '青靛', light: '#0284C7', dark: '#38BDF8' }),
  Object.freeze({ id: 'indigo', label: '靛蓝', light: '#4F46E5', dark: '#818CF8' }),
]);

export const CANVAS_PATTERNS = Object.freeze({
  none: Object.freeze({ id: 'none', label: '纯色极简', desc: '纯净无底纹' }),
  dots: Object.freeze({ id: 'dots', label: '星点矩阵', desc: '精致微点网格' }),
  grid: Object.freeze({ id: 'grid', label: '建筑网格', desc: '细腻工程方格' }),
  topo: Object.freeze({ id: 'topo', label: '等高线纹', desc: '自然起伏曲线' }),
  waves: Object.freeze({ id: 'waves', label: '几何波纹', desc: '雅致海波弧线' }),
  botanical: Object.freeze({ id: 'botanical', label: '清雅枝叶', desc: '极简叶片线稿' }),
});

export const DECOR_PACKS = Object.freeze({
  none: Object.freeze({ id: 'none', label: '关闭装饰', desc: '零装饰元素' }),
  geometric: Object.freeze({ id: 'geometric', label: '几何星轨', desc: '星芒轨道角标与顶饰' }),
  botanical: Object.freeze({ id: 'botanical', label: '东方枝叶', desc: '银杏枝叶线稿与书页饰' }),
  constellation: Object.freeze({ id: 'constellation', label: '星图坐标', desc: '连线星座与微星标记' }),
  origami: Object.freeze({ id: 'origami', label: '折纸棱面', desc: '几何山峦折面徽记' }),
});

function deepFreeze(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  Object.freeze(obj);
  for (const key of Object.keys(obj)) {
    deepFreeze(obj[key]);
  }
  return obj;
}

export const THEME_PRESETS = deepFreeze({
  'nordic-paper': {
    id: 'nordic-paper',
    name: 'Nordic Paper',
    label: '晴空素白',
    tagline: '纯白画布配冷灰蓝侧栏，清晰锐利、久看清爽',
    themeMode: 'light',
    cornerRadius: 11,
    proseLineHeight: 1.66,
    sidebarAccents: true,
    canvasPattern: 'dots',
    patternOpacity: 0.08,
    decorPack: 'geometric',
    counterpart: 'slate-midnight',
    swatches: {
      canvas: '#FFFFFF',
      sidebar: '#EFF4FA',
      surface: '#F7F9FC',
      accent: '#2563EB',
      ink: '#0F172A',
      code: '#137333',
    },
    tokens: {
      shell: '#E8EFF7',
      sidebar: '#EFF4FA',
      canvas: '#FFFFFF',
      surface: '#F7F9FC',
      elevated: '#FFFFFF',

      foreground: '#0F172A',
      secondaryForeground: '#334155',
      mutedForeground: '#64748B',
      placeholder: '#94A3B8',

      codeForeground: '#137333',
      codeInlineBg: 'rgba(19, 115, 51, 0.08)',
      codeInlineBorder: 'rgba(19, 115, 51, 0.18)',

      primary: '#2563EB',
      primaryForeground: '#FFFFFF',
      primarySoft: 'rgba(37, 99, 235, 0.10)',
      primaryRing: 'rgba(37, 99, 235, 0.26)',
      link: '#1D4ED8',
      success: '#15803D',
      warning: '#D97706',
      error: '#DC2626',

      secondary: '#EEF2F7',
      muted: '#F3F6FA',
      sidebarSecondary: 'rgba(37, 99, 235, 0.11)',
      sidebarMuted: 'rgba(15, 23, 42, 0.055)',
      hoverWash: 'rgba(15, 23, 42, 0.06)',
      onyxFrame: '#E2EAF4',
      onyxWell: '#F1F5F9',
      onyxSelected: 'rgba(37, 99, 235, 0.12)',
      homeGlow: 'rgba(37, 99, 235, 0.05)',

      borderHairline: '#E2E8F0',
      borderSubtle: '#CBD5E1',
      borderStrong: '#94A3B8',
      scrim: 'rgba(15, 23, 42, 0.24)',

      titleBg: '#EBF1F8',
      auxBg: '#F4F7FB',
      bubbleBg: '#EDF3FE',
      bubbleBorder: '#C7DCFA',
      cardBg: '#FFFFFF',
      composerBg: '#FFFFFF',
      popoverBg: '#FFFFFF',

      codeBg: '#F4F7FB',
      codeBorder: '#DFE7F1',
      tableBg: '#FFFFFF',
      tableHeaderBg: '#EFF4FA',
      tableRowHover: 'rgba(37, 99, 235, 0.04)',
      tableBorder: '#E2E8F0',
      blockquoteBg: 'rgba(37, 99, 235, 0.045)',
      blockquoteBorder: '#2563EB',

      shadowResting: '0 1px 2px rgba(15, 23, 42, 0.04), 0 3px 10px rgba(15, 23, 42, 0.03)',
      shadowComposer: '0 2px 6px rgba(15, 23, 42, 0.05), 0 10px 26px rgba(15, 23, 42, 0.07)',
      shadowComposerFocus: '0 0 0 2px rgba(37, 99, 235, 0.24), 0 12px 30px rgba(37, 99, 235, 0.12)',
      shadowPopover: '0 4px 12px rgba(15, 23, 42, 0.08), 0 18px 40px rgba(15, 23, 42, 0.14)',

      sidebarPalette: {
        navNew: '#2563EB',
        navNewBg: 'rgba(37, 99, 235, 0.09)',
        navNewBorder: 'rgba(37, 99, 235, 0.24)',
        navAuto: '#D97706',
        navAutoBg: 'rgba(217, 119, 6, 0.09)',
        navCustom: '#7C3AED',
        navCustomBg: 'rgba(124, 58, 237, 0.09)',
        navSearch: '#0284C7',
        navSettings: '#0F766E',
        pinned: '#D97706',
        pinnedBg: 'rgba(217, 119, 6, 0.10)',
        running: '#15803D',
        runningBg: 'rgba(21, 128, 61, 0.10)',
        projects: ['#2563EB', '#0D9488', '#7C3AED', '#D97706', '#E11D48'],
      },

      syntax: {
        comment: '#64748B',
        punctuation: '#475569',
        property: '#0369A1',
        string: '#137333',
        keyword: '#CF222E',
        function: '#6D28D9',
        variable: '#B45309',
        defaultFg: '#1E293B',
      },
      editor: {
        selection: 'rgba(37, 99, 235, 0.20)',
        commentSelection: 'rgba(37, 99, 235, 0.12)',
        diffInsertedLine: 'rgba(21, 128, 61, 0.11)',
        diffRemovedLine: 'rgba(220, 38, 38, 0.10)',
        diffInsertedText: 'rgba(21, 128, 61, 0.22)',
        diffRemovedText: 'rgba(220, 38, 38, 0.20)',
      },
      charts: ['#2563EB', '#0D9488', '#15803D', '#7C3AED', '#DC2626', '#D97706'],

      titleBarSymbol: '#1E293B',
      titleBarSolid: '#EBF1F8',
      scrollbarThumb: 'rgba(15, 23, 42, 0.16)',
      scrollbarThumbHover: 'rgba(15, 23, 42, 0.30)',
    },
  },

  'matcha-linen': {
    id: 'matcha-linen',
    name: 'Matcha Linen',
    label: '浅茗青笺',
    tagline: '素雅玉白配清茶浅青侧栏，护眼清雅、层次分明',
    themeMode: 'light',
    cornerRadius: 12,
    proseLineHeight: 1.68,
    sidebarAccents: true,
    canvasPattern: 'botanical',
    patternOpacity: 0.06,
    decorPack: 'botanical',
    counterpart: 'forest-velvet',
    swatches: {
      canvas: '#FBFDFB',
      sidebar: '#E8F2EC',
      surface: '#F2F8F4',
      accent: '#0F766E',
      ink: '#13261E',
      code: '#15803D',
    },
    tokens: {
      shell: '#DFECE4',
      sidebar: '#E8F2EC',
      canvas: '#FBFDFB',
      surface: '#F2F8F4',
      elevated: '#FFFFFF',

      foreground: '#13261E',
      secondaryForeground: '#334D41',
      mutedForeground: '#5B766A',
      placeholder: '#88A196',

      codeForeground: '#15803D',
      codeInlineBg: 'rgba(21, 128, 61, 0.09)',
      codeInlineBorder: 'rgba(21, 128, 61, 0.20)',

      primary: '#0F766E',
      primaryForeground: '#FFFFFF',
      primarySoft: 'rgba(15, 118, 110, 0.10)',
      primaryRing: 'rgba(15, 118, 110, 0.26)',
      link: '#0E7490',
      success: '#15803D',
      warning: '#C27803',
      error: '#DC2626',

      secondary: '#E8F2EC',
      muted: '#F0F7F3',
      sidebarSecondary: 'rgba(15, 118, 110, 0.12)',
      sidebarMuted: 'rgba(19, 38, 30, 0.055)',
      hoverWash: 'rgba(19, 38, 30, 0.058)',
      onyxFrame: '#D7E7DD',
      onyxWell: '#EAF3EE',
      onyxSelected: 'rgba(15, 118, 110, 0.13)',
      homeGlow: 'rgba(15, 118, 110, 0.05)',

      borderHairline: '#D7E6DD',
      borderSubtle: '#BDD5C7',
      borderStrong: '#8FB59F',
      scrim: 'rgba(15, 34, 26, 0.24)',

      titleBg: '#E3EFE8',
      auxBg: '#EFF6F2',
      bubbleBg: '#E7F4EE',
      bubbleBorder: '#B8DEC9',
      cardBg: '#FFFFFF',
      composerBg: '#FFFFFF',
      popoverBg: '#FFFFFF',

      codeBg: '#F1F7F4',
      codeBorder: '#D5E5DC',
      tableBg: '#FFFFFF',
      tableHeaderBg: '#E9F3ED',
      tableRowHover: 'rgba(15, 118, 110, 0.045)',
      tableBorder: '#D7E6DD',
      blockquoteBg: 'rgba(15, 118, 110, 0.05)',
      blockquoteBorder: '#0F766E',

      shadowResting: '0 1px 2px rgba(19, 38, 30, 0.04), 0 3px 10px rgba(19, 38, 30, 0.03)',
      shadowComposer: '0 2px 6px rgba(19, 38, 30, 0.05), 0 10px 26px rgba(19, 38, 30, 0.07)',
      shadowComposerFocus: '0 0 0 2px rgba(15, 118, 110, 0.24), 0 12px 30px rgba(15, 118, 110, 0.12)',
      shadowPopover: '0 4px 12px rgba(19, 38, 30, 0.08), 0 18px 40px rgba(19, 38, 30, 0.14)',

      sidebarPalette: {
        navNew: '#0F766E',
        navNewBg: 'rgba(15, 118, 110, 0.10)',
        navNewBorder: 'rgba(15, 118, 110, 0.26)',
        navAuto: '#B45309',
        navAutoBg: 'rgba(180, 83, 9, 0.09)',
        navCustom: '#6D28D9',
        navCustomBg: 'rgba(109, 40, 217, 0.09)',
        navSearch: '#0369A1',
        navSettings: '#15803D',
        pinned: '#B45309',
        pinnedBg: 'rgba(180, 83, 9, 0.10)',
        running: '#15803D',
        runningBg: 'rgba(21, 128, 61, 0.11)',
        projects: ['#0F766E', '#2563EB', '#B45309', '#7C3AED', '#BE123C'],
      },

      syntax: {
        comment: '#647F73',
        punctuation: '#476357',
        property: '#0E7490',
        string: '#15803D',
        keyword: '#BE123C',
        function: '#6D28D9',
        variable: '#B45309',
        defaultFg: '#1B3127',
      },
      editor: {
        selection: 'rgba(15, 118, 110, 0.20)',
        commentSelection: 'rgba(15, 118, 110, 0.12)',
        diffInsertedLine: 'rgba(21, 128, 61, 0.12)',
        diffRemovedLine: 'rgba(220, 38, 38, 0.10)',
        diffInsertedText: 'rgba(21, 128, 61, 0.22)',
        diffRemovedText: 'rgba(220, 38, 38, 0.20)',
      },
      charts: ['#0F766E', '#15803D', '#0284C7', '#7C3AED', '#DC2626', '#D97706'],

      titleBarSymbol: '#1F3A2F',
      titleBarSolid: '#E3EFE8',
      scrollbarThumb: 'rgba(19, 38, 30, 0.17)',
      scrollbarThumbHover: 'rgba(19, 38, 30, 0.32)',
    },
  },

  'apricot-cream': {
    id: 'apricot-cream',
    name: 'Apricot Cream',
    label: '暖杏书房',
    tagline: '温润宣纸白配燕麦暖侧栏，赤陶点缀、书卷静雅',
    themeMode: 'light',
    cornerRadius: 12,
    proseLineHeight: 1.68,
    sidebarAccents: true,
    canvasPattern: 'topo',
    patternOpacity: 0.08,
    decorPack: 'origami',
    counterpart: 'tokyo-indigo',
    swatches: {
      canvas: '#FDFBF7',
      sidebar: '#F3ECE2',
      surface: '#F8F4EC',
      accent: '#C85A32',
      ink: '#1F1A17',
      code: '#166534',
    },
    tokens: {
      shell: '#ECE3D6',
      sidebar: '#F3ECE2',
      canvas: '#FDFBF7',
      surface: '#F8F4EC',
      elevated: '#FFFFFF',

      foreground: '#1F1A17',
      secondaryForeground: '#4A3F38',
      mutedForeground: '#786A60',
      placeholder: '#A39489',

      codeForeground: '#166534',
      codeInlineBg: 'rgba(22, 101, 52, 0.085)',
      codeInlineBorder: 'rgba(22, 101, 52, 0.19)',

      primary: '#C85A32',
      primaryForeground: '#FFFFFF',
      primarySoft: 'rgba(200, 90, 50, 0.10)',
      primaryRing: 'rgba(200, 90, 50, 0.25)',
      link: '#B44B27',
      success: '#15803D',
      warning: '#B45309',
      error: '#DC2626',

      secondary: '#EFE8DC',
      muted: '#F6F1E8',
      sidebarSecondary: 'rgba(200, 90, 50, 0.11)',
      sidebarMuted: 'rgba(31, 26, 23, 0.055)',
      hoverWash: 'rgba(31, 26, 23, 0.055)',
      onyxFrame: '#E8DDD0',
      onyxWell: '#F2EBE0',
      onyxSelected: 'rgba(200, 90, 50, 0.12)',
      homeGlow: 'rgba(200, 90, 50, 0.05)',

      borderHairline: '#E7DDD0',
      borderSubtle: '#D6C8B8',
      borderStrong: '#B5A28E',
      scrim: 'rgba(31, 24, 18, 0.25)',

      titleBg: '#EFE6DA',
      auxBg: '#F6F1E9',
      bubbleBg: '#F7EBE3',
      bubbleBorder: '#E7C5B3',
      cardBg: '#FFFFFF',
      composerBg: '#FFFFFF',
      popoverBg: '#FFFFFF',

      codeBg: '#F6F1E9',
      codeBorder: '#E5DACB',
      tableBg: '#FFFFFF',
      tableHeaderBg: '#F3ECE2',
      tableRowHover: 'rgba(200, 90, 50, 0.04)',
      tableBorder: '#E7DDD0',
      blockquoteBg: 'rgba(200, 90, 50, 0.05)',
      blockquoteBorder: '#C85A32',

      shadowResting: '0 1px 2px rgba(45, 32, 20, 0.045), 0 3px 10px rgba(45, 32, 20, 0.035)',
      shadowComposer: '0 2px 6px rgba(45, 32, 20, 0.055), 0 10px 26px rgba(45, 32, 20, 0.08)',
      shadowComposerFocus: '0 0 0 2px rgba(200, 90, 50, 0.24), 0 12px 30px rgba(200, 90, 50, 0.13)',
      shadowPopover: '0 4px 12px rgba(45, 32, 20, 0.08), 0 18px 40px rgba(45, 32, 20, 0.14)',

      sidebarPalette: {
        navNew: '#C85A32',
        navNewBg: 'rgba(200, 90, 50, 0.10)',
        navNewBorder: 'rgba(200, 90, 50, 0.26)',
        navAuto: '#B45309',
        navAutoBg: 'rgba(180, 83, 9, 0.09)',
        navCustom: '#7C3AED',
        navCustomBg: 'rgba(124, 58, 237, 0.09)',
        navSearch: '#0369A1',
        navSettings: '#15803D',
        pinned: '#C85A32',
        pinnedBg: 'rgba(200, 90, 50, 0.11)',
        running: '#15803D',
        runningBg: 'rgba(21, 128, 61, 0.10)',
        projects: ['#C85A32', '#0F766E', '#2563EB', '#7C3AED', '#B45309'],
      },

      syntax: {
        comment: '#84756B',
        punctuation: '#5C4F47',
        property: '#9A3412',
        string: '#166534',
        keyword: '#B91C1C',
        function: '#6D28D9',
        variable: '#0369A1',
        defaultFg: '#2B231E',
      },
      editor: {
        selection: 'rgba(200, 90, 50, 0.20)',
        commentSelection: 'rgba(200, 90, 50, 0.12)',
        diffInsertedLine: 'rgba(21, 128, 61, 0.11)',
        diffRemovedLine: 'rgba(220, 38, 38, 0.10)',
        diffInsertedText: 'rgba(21, 128, 61, 0.22)',
        diffRemovedText: 'rgba(220, 38, 38, 0.20)',
      },
      charts: ['#C85A32', '#0F766E', '#15803D', '#2563EB', '#7C3AED', '#D97706'],

      titleBarSymbol: '#332924',
      titleBarSolid: '#EFE6DA',
      scrollbarThumb: 'rgba(45, 32, 20, 0.17)',
      scrollbarThumbHover: 'rgba(45, 32, 20, 0.32)',
    },
  },

  'slate-midnight': {
    id: 'slate-midnight',
    name: 'Slate Midnight',
    label: '极夜曜蓝',
    tagline: '深邃石墨靛黑配沉降侧栏，钴蓝提亮与薄荷代码绿',
    themeMode: 'dark',
    cornerRadius: 11,
    proseLineHeight: 1.66,
    sidebarAccents: true,
    canvasPattern: 'dots',
    patternOpacity: 0.09,
    decorPack: 'constellation',
    counterpart: 'nordic-paper',
    swatches: {
      canvas: '#11151E',
      sidebar: '#0B0E15',
      surface: '#181E2B',
      accent: '#5B9BFF',
      ink: '#EFF3FA',
      code: '#6EE7B7',
    },
    tokens: {
      shell: '#090B11',
      sidebar: '#0B0E15',
      canvas: '#11151E',
      surface: '#181E2B',
      elevated: '#1F2738',

      foreground: '#EFF3FA',
      secondaryForeground: '#C4CFE2',
      mutedForeground: '#8795AE',
      placeholder: '#5E6B84',

      codeForeground: '#6EE7B7',
      codeInlineBg: 'rgba(110, 231, 183, 0.11)',
      codeInlineBorder: 'rgba(110, 231, 183, 0.22)',

      primary: '#5B9BFF',
      primaryForeground: '#07101F',
      primarySoft: 'rgba(91, 155, 255, 0.15)',
      primaryRing: 'rgba(91, 155, 255, 0.34)',
      link: '#7CB3FF',
      success: '#4ADE80',
      warning: '#FBBF24',
      error: '#F87171',

      secondary: '#1B2231',
      muted: '#151B27',
      sidebarSecondary: 'rgba(91, 155, 255, 0.16)',
      sidebarMuted: 'rgba(226, 238, 255, 0.06)',
      hoverWash: 'rgba(226, 238, 255, 0.075)',
      onyxFrame: '#222B3D',
      onyxWell: '#141925',
      onyxSelected: 'rgba(91, 155, 255, 0.18)',
      homeGlow: 'rgba(91, 155, 255, 0.07)',

      borderHairline: '#222B3C',
      borderSubtle: '#2D384F',
      borderStrong: '#435272',
      scrim: 'rgba(3, 6, 12, 0.62)',

      titleBg: '#0B0E15',
      auxBg: '#0E121B',
      bubbleBg: '#192338',
      bubbleBorder: '#2C3F66',
      cardBg: '#171D2A',
      composerBg: '#171D2A',
      popoverBg: '#1B2232',

      codeBg: '#0D1119',
      codeBorder: '#212A3B',
      tableBg: '#141924',
      tableHeaderBg: '#1B2231',
      tableRowHover: 'rgba(91, 155, 255, 0.065)',
      tableBorder: '#222B3C',
      blockquoteBg: 'rgba(91, 155, 255, 0.07)',
      blockquoteBorder: '#5B9BFF',

      shadowResting: '0 1px 2px rgba(0, 0, 0, 0.36), 0 4px 12px rgba(0, 0, 0, 0.26)',
      shadowComposer: '0 3px 8px rgba(0, 0, 0, 0.42), 0 14px 32px rgba(0, 0, 0, 0.44)',
      shadowComposerFocus: '0 0 0 2px rgba(91, 155, 255, 0.34), 0 14px 36px rgba(0, 0, 0, 0.52)',
      shadowPopover: '0 6px 16px rgba(0, 0, 0, 0.48), 0 22px 48px rgba(0, 0, 0, 0.60)',

      sidebarPalette: {
        navNew: '#5B9BFF',
        navNewBg: 'rgba(91, 155, 255, 0.14)',
        navNewBorder: 'rgba(91, 155, 255, 0.30)',
        navAuto: '#FBBF24',
        navAutoBg: 'rgba(251, 191, 36, 0.12)',
        navCustom: '#A78BFA',
        navCustomBg: 'rgba(167, 139, 250, 0.13)',
        navSearch: '#38BDF8',
        navSettings: '#34D399',
        pinned: '#FBBF24',
        pinnedBg: 'rgba(251, 191, 36, 0.12)',
        running: '#4ADE80',
        runningBg: 'rgba(74, 222, 128, 0.13)',
        projects: ['#5B9BFF', '#34D399', '#A78BFA', '#FBBF24', '#FB7185'],
      },

      syntax: {
        comment: '#6E7F9D',
        punctuation: '#94A3B8',
        property: '#7DD3FC',
        string: '#6EE7B7',
        keyword: '#C084FC',
        function: '#60A5FA',
        variable: '#FCD34D',
        defaultFg: '#E2E8F0',
      },
      editor: {
        selection: 'rgba(91, 155, 255, 0.28)',
        commentSelection: 'rgba(91, 155, 255, 0.16)',
        diffInsertedLine: 'rgba(74, 222, 128, 0.13)',
        diffRemovedLine: 'rgba(248, 113, 113, 0.14)',
        diffInsertedText: 'rgba(74, 222, 128, 0.25)',
        diffRemovedText: 'rgba(248, 113, 113, 0.25)',
      },
      charts: ['#5B9BFF', '#38BDF8', '#4ADE80', '#C084FC', '#F87171', '#FBBF24'],

      titleBarSymbol: '#DCE6F5',
      titleBarSolid: '#0B0E15',
      scrollbarThumb: 'rgba(226, 238, 255, 0.17)',
      scrollbarThumbHover: 'rgba(226, 238, 255, 0.32)',
    },
  },

  'tokyo-indigo': {
    id: 'tokyo-indigo',
    name: 'Tokyo Indigo',
    label: '东京夜色',
    tagline: '经典霓夜靛蓝与高辨识翠绿代码，开发者口碑旗舰',
    themeMode: 'dark',
    cornerRadius: 11,
    proseLineHeight: 1.66,
    sidebarAccents: true,
    canvasPattern: 'grid',
    patternOpacity: 0.08,
    decorPack: 'geometric',
    counterpart: 'apricot-cream',
    swatches: {
      canvas: '#1A1B26',
      sidebar: '#13141C',
      surface: '#24283B',
      accent: '#7AA2F7',
      ink: '#D5DDF8',
      code: '#9ECE6A',
    },
    tokens: {
      shell: '#101118',
      sidebar: '#13141C',
      canvas: '#1A1B26',
      surface: '#24283B',
      elevated: '#2B3047',

      foreground: '#D5DDF8',
      secondaryForeground: '#A9B1D6',
      mutedForeground: '#787C99',
      placeholder: '#565F89',

      codeForeground: '#9ECE6A',
      codeInlineBg: 'rgba(158, 206, 106, 0.12)',
      codeInlineBorder: 'rgba(158, 206, 106, 0.24)',

      primary: '#7AA2F7',
      primaryForeground: '#13141C',
      primarySoft: 'rgba(122, 162, 247, 0.16)',
      primaryRing: 'rgba(122, 162, 247, 0.34)',
      link: '#7DCFFF',
      success: '#9ECE6A',
      warning: '#E0AF68',
      error: '#F7768E',

      secondary: '#24283B',
      muted: '#1F2233',
      sidebarSecondary: 'rgba(122, 162, 247, 0.16)',
      sidebarMuted: 'rgba(192, 202, 245, 0.06)',
      hoverWash: 'rgba(192, 202, 245, 0.08)',
      onyxFrame: '#292E42',
      onyxWell: '#181924',
      onyxSelected: 'rgba(122, 162, 247, 0.19)',
      homeGlow: 'rgba(122, 162, 247, 0.07)',

      borderHairline: '#292E42',
      borderSubtle: '#343B58',
      borderStrong: '#4A547A',
      scrim: 'rgba(8, 9, 16, 0.62)',

      titleBg: '#13141C',
      auxBg: '#161722',
      bubbleBg: '#252B42',
      bubbleBorder: '#3B456B',
      cardBg: '#222638',
      composerBg: '#222638',
      popoverBg: '#24283B',

      codeBg: '#151621',
      codeBorder: '#292E42',
      tableBg: '#1E2030',
      tableHeaderBg: '#25293D',
      tableRowHover: 'rgba(122, 162, 247, 0.065)',
      tableBorder: '#292E42',
      blockquoteBg: 'rgba(122, 162, 247, 0.07)',
      blockquoteBorder: '#7AA2F7',

      shadowResting: '0 1px 2px rgba(9, 10, 16, 0.36), 0 4px 12px rgba(9, 10, 16, 0.26)',
      shadowComposer: '0 3px 8px rgba(9, 10, 16, 0.42), 0 14px 32px rgba(9, 10, 16, 0.44)',
      shadowComposerFocus: '0 0 0 2px rgba(122, 162, 247, 0.36), 0 14px 36px rgba(9, 10, 16, 0.52)',
      shadowPopover: '0 6px 16px rgba(9, 10, 16, 0.48), 0 22px 48px rgba(9, 10, 16, 0.60)',

      sidebarPalette: {
        navNew: '#7AA2F7',
        navNewBg: 'rgba(122, 162, 247, 0.14)',
        navNewBorder: 'rgba(122, 162, 247, 0.30)',
        navAuto: '#E0AF68',
        navAutoBg: 'rgba(224, 175, 104, 0.12)',
        navCustom: '#BB9AF7',
        navCustomBg: 'rgba(187, 154, 247, 0.13)',
        navSearch: '#7DCFFF',
        navSettings: '#9ECE6A',
        pinned: '#E0AF68',
        pinnedBg: 'rgba(224, 175, 104, 0.12)',
        running: '#9ECE6A',
        runningBg: 'rgba(158, 206, 106, 0.13)',
        projects: ['#7AA2F7', '#9ECE6A', '#BB9AF7', '#E0AF68', '#F7768E'],
      },

      syntax: {
        comment: '#565F89',
        punctuation: '#89DDFF',
        property: '#73DACA',
        string: '#9ECE6A',
        keyword: '#BB9AF7',
        function: '#7DCFFF',
        variable: '#E0AF68',
        defaultFg: '#C0CAF5',
      },
      editor: {
        selection: 'rgba(122, 162, 247, 0.28)',
        commentSelection: 'rgba(122, 162, 247, 0.16)',
        diffInsertedLine: 'rgba(158, 206, 106, 0.13)',
        diffRemovedLine: 'rgba(247, 118, 142, 0.14)',
        diffInsertedText: 'rgba(158, 206, 106, 0.25)',
        diffRemovedText: 'rgba(247, 118, 142, 0.25)',
      },
      charts: ['#7AA2F7', '#BB9AF7', '#9ECE6A', '#7DCFFF', '#F7768E', '#E0AF68'],

      titleBarSymbol: '#C0CAF5',
      titleBarSolid: '#13141C',
      scrollbarThumb: 'rgba(192, 202, 245, 0.18)',
      scrollbarThumbHover: 'rgba(192, 202, 245, 0.34)',
    },
  },

  'forest-velvet': {
    id: 'forest-velvet',
    name: 'Forest Velvet',
    label: '深林墨绿',
    tagline: '静谧深松墨绿配翡翠提亮，极低视疲劳的夜间沉浸色',
    themeMode: 'dark',
    cornerRadius: 12,
    proseLineHeight: 1.68,
    sidebarAccents: true,
    canvasPattern: 'waves',
    patternOpacity: 0.08,
    decorPack: 'botanical',
    counterpart: 'matcha-linen',
    swatches: {
      canvas: '#111A17',
      sidebar: '#0B1210',
      surface: '#182420',
      accent: '#34D399',
      ink: '#E8F3EE',
      code: '#86EFAC',
    },
    tokens: {
      shell: '#080E0C',
      sidebar: '#0B1210',
      canvas: '#111A17',
      surface: '#182420',
      elevated: '#1F2F2A',

      foreground: '#E8F3EE',
      secondaryForeground: '#BBD2C8',
      mutedForeground: '#7F9C90',
      placeholder: '#557065',

      codeForeground: '#86EFAC',
      codeInlineBg: 'rgba(134, 239, 172, 0.11)',
      codeInlineBorder: 'rgba(134, 239, 172, 0.23)',

      primary: '#34D399',
      primaryForeground: '#071B13',
      primarySoft: 'rgba(52, 211, 153, 0.15)',
      primaryRing: 'rgba(52, 211, 153, 0.32)',
      link: '#5EEAD4',
      success: '#4ADE80',
      warning: '#FBBF24',
      error: '#FB7185',

      secondary: '#1B2924',
      muted: '#15201C',
      sidebarSecondary: 'rgba(52, 211, 153, 0.16)',
      sidebarMuted: 'rgba(216, 243, 232, 0.06)',
      hoverWash: 'rgba(216, 243, 232, 0.075)',
      onyxFrame: '#22332D',
      onyxWell: '#131D1A',
      onyxSelected: 'rgba(52, 211, 153, 0.18)',
      homeGlow: 'rgba(52, 211, 153, 0.07)',

      borderHairline: '#21322C',
      borderSubtle: '#2D433B',
      borderStrong: '#436257',
      scrim: 'rgba(4, 10, 8, 0.62)',

      titleBg: '#0B1210',
      auxBg: '#0E1614',
      bubbleBg: '#182B24',
      bubbleBorder: '#2B4E42',
      cardBg: '#17231F',
      composerBg: '#17231F',
      popoverBg: '#1B2823',

      codeBg: '#0C1411',
      codeBorder: '#20312B',
      tableBg: '#141E1B',
      tableHeaderBg: '#1B2823',
      tableRowHover: 'rgba(52, 211, 153, 0.06)',
      tableBorder: '#21322C',
      blockquoteBg: 'rgba(52, 211, 153, 0.065)',
      blockquoteBorder: '#34D399',

      shadowResting: '0 1px 2px rgba(0, 0, 0, 0.36), 0 4px 12px rgba(0, 0, 0, 0.26)',
      shadowComposer: '0 3px 8px rgba(0, 0, 0, 0.42), 0 14px 32px rgba(0, 0, 0, 0.44)',
      shadowComposerFocus: '0 0 0 2px rgba(52, 211, 153, 0.34), 0 14px 36px rgba(0, 0, 0, 0.52)',
      shadowPopover: '0 6px 16px rgba(0, 0, 0, 0.48), 0 22px 48px rgba(0, 0, 0, 0.60)',

      sidebarPalette: {
        navNew: '#34D399',
        navNewBg: 'rgba(52, 211, 153, 0.14)',
        navNewBorder: 'rgba(52, 211, 153, 0.30)',
        navAuto: '#FBBF24',
        navAutoBg: 'rgba(251, 191, 36, 0.12)',
        navCustom: '#C084FC',
        navCustomBg: 'rgba(192, 132, 252, 0.13)',
        navSearch: '#5EEAD4',
        navSettings: '#60A5FA',
        pinned: '#FBBF24',
        pinnedBg: 'rgba(251, 191, 36, 0.12)',
        running: '#4ADE80',
        runningBg: 'rgba(74, 222, 128, 0.14)',
        projects: ['#34D399', '#38BDF8', '#FBBF24', '#C084FC', '#FB7185'],
      },

      syntax: {
        comment: '#6B887C',
        punctuation: '#93B2A6',
        property: '#5EEAD4',
        string: '#86EFAC',
        keyword: '#F9A8D4',
        function: '#7DD3FC',
        variable: '#FDE047',
        defaultFg: '#DDF0E7',
      },
      editor: {
        selection: 'rgba(52, 211, 153, 0.26)',
        commentSelection: 'rgba(52, 211, 153, 0.15)',
        diffInsertedLine: 'rgba(74, 222, 128, 0.13)',
        diffRemovedLine: 'rgba(251, 113, 133, 0.14)',
        diffInsertedText: 'rgba(74, 222, 128, 0.25)',
        diffRemovedText: 'rgba(251, 113, 133, 0.25)',
      },
      charts: ['#34D399', '#5EEAD4', '#60A5FA', '#C084FC', '#FB7185', '#FBBF24'],

      titleBarSymbol: '#D5E9E0',
      titleBarSolid: '#0B1210',
      scrollbarThumb: 'rgba(216, 243, 232, 0.18)',
      scrollbarThumbHover: 'rgba(216, 243, 232, 0.34)',
    },
  },
});

export function sanitizeHexColor(raw) {
  if (typeof raw !== 'string') return '';
  const s = raw.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(s)) return s.toUpperCase();
  if (/^#[0-9a-fA-F]{3}$/.test(s)) {
    const r = s[1];
    const g = s[2];
    const b = s[3];
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return '';
}

export function hexToRgb(hex) {
  const clean = sanitizeHexColor(hex);
  if (!clean) return null;
  const n = Number.parseInt(clean.slice(1), 16);
  return {
    r: (n >> 16) & 255,
    g: (n >> 8) & 255,
    b: n & 255,
  };
}

export function rgbToHex(r, g, b) {
  const clampByte = v => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#'
    + [clampByte(r), clampByte(g), clampByte(b)]
      .map(v => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function rgba(hex, alpha) {
  const rgb = hexToRgb(hex);
  if (!rgb) return `rgba(128, 128, 128, ${alpha})`;
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${Number(alpha.toFixed(3))})`;
}

export function mixHex(hexA, hexB, weightA = 0.5) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  if (!a || !b) return sanitizeHexColor(hexA) || sanitizeHexColor(hexB) || '#888888';
  const w = Math.max(0, Math.min(1, weightA));
  return rgbToHex(
    a.r * w + b.r * (1 - w),
    a.g * w + b.g * (1 - w),
    a.b * w + b.b * (1 - w),
  );
}

export function relativeLuminance(hex) {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0.5;
  const toLinear = c => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(rgb.r) + 0.7152 * toLinear(rgb.g) + 0.0722 * toLinear(rgb.b);
}

export function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

export function isHexDark(hex) {
  return relativeLuminance(hex) < 0.22;
}

export function pickContrastInk(bgHex, darkInk = '#0F172A', lightInk = '#FFFFFF') {
  return contrastRatio(bgHex, lightInk) >= contrastRatio(bgHex, darkInk) ? lightInk : darkInk;
}

export function resolveCounterpartPresetId(presetId, targetDark) {
  const preset = THEME_PRESETS[presetId] || THEME_PRESETS[DEFAULT_PRESET_ID];
  const isPresetDark = preset.themeMode === 'dark';
  if (Boolean(targetDark) === isPresetDark) return preset.id;
  if (preset.counterpart && THEME_PRESETS[preset.counterpart]) {
    return preset.counterpart;
  }
  return targetDark ? 'slate-midnight' : 'nordic-paper';
}

export function hasCustomColors(customColors) {
  if (!customColors || typeof customColors !== 'object') return false;
  for (const key of ['canvas', 'sidebar', 'surface', 'accent', 'foreground', 'codeColor']) {
    if (sanitizeHexColor(customColors[key])) return true;
  }
  return false;
}

export function resolveEffectiveTokens(basePreset, customColors = null, targetDark = null) {
  const preset = basePreset && basePreset.tokens ? basePreset : THEME_PRESETS[DEFAULT_PRESET_ID];
  const c = customColors && typeof customColors === 'object' ? customColors : {};

  const customCanvas = sanitizeHexColor(c.canvas);
  const customSidebar = sanitizeHexColor(c.sidebar);
  const customSurface = sanitizeHexColor(c.surface);
  const customAccent = sanitizeHexColor(c.accent);
  const customFg = sanitizeHexColor(c.foreground);
  const customCode = sanitizeHexColor(c.codeColor);

  const hasAny = Boolean(
    customCanvas || customSidebar || customSurface || customAccent || customFg || customCode,
  );
  if (!hasAny) {
    return {
      dark: preset.themeMode === 'dark',
      tokens: preset.tokens,
    };
  }

  // Detect polarity automatically from custom canvas when provided, otherwise follow preset/target
  const dark = customCanvas
    ? isHexDark(customCanvas)
    : typeof targetDark === 'boolean'
      ? targetDark
      : preset.themeMode === 'dark';

  const base = THEME_PRESETS[resolveCounterpartPresetId(preset.id, dark)] || preset;
  const bt = base.tokens;

  const canvas = customCanvas || bt.canvas;
  const sidebar = customSidebar || (customCanvas ? mixHex(canvas, dark ? '#000000' : '#DCE4F0', dark ? 0.72 : 0.88) : bt.sidebar);
  const surface = customSurface || (customCanvas ? mixHex(canvas, dark ? '#FFFFFF' : '#FFFFFF', dark ? 0.93 : 0.35) : bt.surface);
  const accent = customAccent || bt.primary;

  // Guarantee legible primary ink even if user picked extreme light/dark canvas
  const autoFg = dark ? mixHex('#F3F6FC', canvas, 0.94) : mixHex('#0F172A', canvas, 0.94);
  const foreground = customFg || (customCanvas ? autoFg : bt.foreground);
  const secondaryForeground = customFg || customCanvas
    ? mixHex(foreground, canvas, dark ? 0.76 : 0.78)
    : bt.secondaryForeground;
  const mutedForeground = customFg || customCanvas
    ? mixHex(foreground, canvas, dark ? 0.54 : 0.56)
    : bt.mutedForeground;
  const placeholder = customFg || customCanvas
    ? mixHex(foreground, canvas, dark ? 0.38 : 0.40)
    : bt.placeholder;

  const codeForeground = customCode || (dark ? '#6EE7B7' : '#137333');
  const primaryForeground = pickContrastInk(accent, '#090D16', '#FFFFFF');
  const link = customAccent
    ? (dark ? mixHex(accent, '#FFFFFF', 0.82) : mixHex(accent, '#000000', 0.86))
    : bt.link;

  const shell = mixHex(sidebar, dark ? '#000000' : '#CFD9E6', dark ? 0.84 : 0.90);
  const elevated = mixHex(surface, dark ? '#FFFFFF' : '#FFFFFF', dark ? 0.94 : 0.40);
  const titleBg = mixHex(sidebar, canvas, 0.82);
  const auxBg = mixHex(sidebar, canvas, 0.55);
  const bubbleBg = customSurface || customAccent || customCanvas
    ? mixHex(accent, surface, dark ? 0.16 : 0.09)
    : bt.bubbleBg;
  const bubbleBorder = customSurface || customAccent || customCanvas
    ? mixHex(accent, surface, dark ? 0.36 : 0.24)
    : bt.bubbleBorder;

  const borderBase = dark ? '#FFFFFF' : '#0F172A';
  const borderHairline = customCanvas || customSurface
    ? mixHex(borderBase, canvas, dark ? 0.11 : 0.11)
    : bt.borderHairline;
  const borderSubtle = customCanvas || customSurface
    ? mixHex(borderBase, canvas, dark ? 0.17 : 0.18)
    : bt.borderSubtle;
  const borderStrong = customCanvas || customSurface
    ? mixHex(borderBase, canvas, dark ? 0.28 : 0.32)
    : bt.borderStrong;

  const codeBg = customCanvas
    ? mixHex(canvas, dark ? '#000000' : '#DCE4F0', dark ? 0.78 : 0.88)
    : bt.codeBg;
  const codeBorder = customCanvas ? borderHairline : bt.codeBorder;
  const tableHeaderBg = customCanvas || customSurface
    ? mixHex(sidebar, surface, 0.65)
    : bt.tableHeaderBg;

  const sp = bt.sidebarPalette;
  const nextProjects = customAccent
    ? [accent, sp.projects[1], sp.projects[2], sp.projects[3], sp.projects[4]]
    : sp.projects;

  return {
    dark,
    tokens: {
      ...bt,
      shell,
      sidebar,
      canvas,
      surface,
      elevated,
      foreground,
      secondaryForeground,
      mutedForeground,
      placeholder,
      codeForeground,
      codeInlineBg: rgba(codeForeground, dark ? 0.12 : 0.085),
      codeInlineBorder: rgba(codeForeground, dark ? 0.24 : 0.19),
      primary: accent,
      primaryForeground,
      primarySoft: rgba(accent, dark ? 0.16 : 0.10),
      primaryRing: rgba(accent, dark ? 0.34 : 0.26),
      link,
      secondary: customCanvas ? mixHex(foreground, canvas, 0.08) : bt.secondary,
      muted: customCanvas ? mixHex(foreground, canvas, 0.05) : bt.muted,
      sidebarSecondary: rgba(accent, dark ? 0.17 : 0.11),
      sidebarMuted: rgba(foreground, 0.055),
      hoverWash: rgba(foreground, 0.065),
      onyxFrame: borderHairline,
      onyxWell: mixHex(foreground, canvas, 0.05),
      onyxSelected: rgba(accent, dark ? 0.18 : 0.12),
      homeGlow: rgba(accent, 0.06),
      borderHairline,
      borderSubtle,
      borderStrong,
      titleBg,
      auxBg,
      bubbleBg,
      bubbleBorder,
      cardBg: customSurface ? surface : (dark ? surface : '#FFFFFF'),
      composerBg: customSurface ? surface : (dark ? surface : '#FFFFFF'),
      popoverBg: customSurface ? elevated : bt.popoverBg,
      codeBg,
      codeBorder,
      tableBg: customSurface ? surface : (dark ? mixHex(canvas, surface, 0.5) : '#FFFFFF'),
      tableHeaderBg,
      tableRowHover: rgba(accent, dark ? 0.065 : 0.045),
      tableBorder: borderHairline,
      blockquoteBg: rgba(accent, dark ? 0.075 : 0.048),
      blockquoteBorder: accent,
      shadowComposerFocus: `0 0 0 2px ${rgba(accent, dark ? 0.34 : 0.24)}, 0 12px 30px ${rgba(accent, 0.14)}`,
      sidebarPalette: {
        ...sp,
        navNew: accent,
        navNewBg: rgba(accent, dark ? 0.14 : 0.095),
        navNewBorder: rgba(accent, dark ? 0.30 : 0.25),
        projects: nextProjects,
      },
      syntax: {
        ...bt.syntax,
        string: customCode || bt.syntax.string,
        defaultFg: customFg || customCanvas ? mixHex(foreground, canvas, 0.90) : bt.syntax.defaultFg,
      },
      editor: {
        ...bt.editor,
        selection: rgba(accent, dark ? 0.28 : 0.20),
        commentSelection: rgba(accent, dark ? 0.16 : 0.12),
      },
      titleBarSymbol: pickContrastInk(titleBg, '#1E293B', '#DCE6F5'),
      titleBarSolid: titleBg,
      scrollbarThumb: rgba(foreground, dark ? 0.18 : 0.16),
      scrollbarThumbHover: rgba(foreground, dark ? 0.34 : 0.30),
    },
  };
}

function encodeSvgUri(svgMarkup) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svgMarkup.replace(/\s+/g, ' ').trim())}`;
}

export function buildCanvasPatternDataUri(patternId, { inkColor = '#0F172A', accentColor = '#2563EB', opacity = 0.08, dark = false } = {}) {
  const id = CANVAS_PATTERNS[patternId] ? patternId : 'none';
  if (id === 'none') return '';

  const ink = sanitizeHexColor(inkColor) || (dark ? '#E2E8F0' : '#0F172A');
  const acc = sanitizeHexColor(accentColor) || '#2563EB';
  const alpha = Math.max(0.02, Math.min(0.24, Number(opacity) || 0.08));
  const softA = Number((alpha * 0.72).toFixed(3));
  const mainA = Number(alpha.toFixed(3));
  const accentA = Number(Math.min(0.30, alpha * 1.35).toFixed(3));

  if (id === 'dots') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
        <circle cx="4" cy="4" r="1.05" fill="${ink}" fill-opacity="${mainA}"/>
        <circle cx="16" cy="16" r="1.05" fill="${acc}" fill-opacity="${accentA}"/>
      </svg>
    `);
  }

  if (id === 'grid') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
        <path d="M32 0H0V32" fill="none" stroke="${ink}" stroke-opacity="${softA}" stroke-width="0.9"/>
        <circle cx="0" cy="0" r="1.2" fill="${acc}" fill-opacity="${accentA}"/>
      </svg>
    `);
  }

  if (id === 'topo') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
        <path d="M0 30 Q30 12 60 30 T120 30" fill="none" stroke="${ink}" stroke-opacity="${softA}" stroke-width="1"/>
        <path d="M0 64 Q36 44 64 64 T120 64" fill="none" stroke="${acc}" stroke-opacity="${mainA}" stroke-width="1"/>
        <path d="M0 98 Q28 82 58 98 T120 98" fill="none" stroke="${ink}" stroke-opacity="${softA}" stroke-width="1"/>
      </svg>
    `);
  }

  if (id === 'waves') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="48" height="36" viewBox="0 0 48 36">
        <path d="M0 18 A12 12 0 0 1 24 18 A12 12 0 0 1 48 18" fill="none" stroke="${ink}" stroke-opacity="${softA}" stroke-width="0.9"/>
        <path d="M-12 36 A12 12 0 0 1 12 36 M12 36 A12 12 0 0 1 36 36 M36 36 A12 12 0 0 1 60 36" fill="none" stroke="${acc}" stroke-opacity="${mainA}" stroke-width="0.9"/>
      </svg>
    `);
  }

  if (id === 'botanical') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
        <path d="M22 68 C22 44 38 30 60 26 C55 46 41 63 22 68 Z" fill="none" stroke="${acc}" stroke-opacity="${mainA}" stroke-width="0.95"/>
        <path d="M22 68 C35 53 46 40 60 26" fill="none" stroke="${ink}" stroke-opacity="${softA}" stroke-width="0.75"/>
        <circle cx="74" cy="70" r="1.35" fill="${acc}" fill-opacity="${accentA}"/>
      </svg>
    `);
  }

  return '';
}

export function buildCornerArtDataUri(packId, { accentColor = '#2563EB', codeColor = '#137333', inkColor = '#0F172A', dark = false } = {}) {
  const id = DECOR_PACKS[packId] ? packId : 'none';
  if (id === 'none') return '';

  const acc = sanitizeHexColor(accentColor) || '#2563EB';
  const grn = sanitizeHexColor(codeColor) || (dark ? '#6EE7B7' : '#137333');
  const ink = sanitizeHexColor(inkColor) || (dark ? '#E2E8F0' : '#0F172A');
  const lineOp = dark ? 0.24 : 0.20;
  const accentOp = dark ? 0.38 : 0.32;
  const grnOp = dark ? 0.34 : 0.28;

  if (id === 'geometric') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="220" height="220" viewBox="0 0 220 220">
        <circle cx="176" cy="44" r="68" fill="none" stroke="${acc}" stroke-opacity="${lineOp}" stroke-width="1" stroke-dasharray="3 5"/>
        <circle cx="176" cy="44" r="42" fill="none" stroke="${ink}" stroke-opacity="${lineOp}" stroke-width="0.9"/>
        <circle cx="176" cy="44" r="18" fill="none" stroke="${grn}" stroke-opacity="${grnOp}" stroke-width="1"/>
        <path d="M176 26 L180 40 L194 44 L180 48 L176 62 L172 48 L158 44 L172 40 Z" fill="${acc}" fill-opacity="${accentOp}"/>
        <path d="M132 76 L134.5 83.5 L142 86 L134.5 88.5 L132 96 L129.5 88.5 L122 86 L129.5 83.5 Z" fill="${grn}" fill-opacity="${grnOp}"/>
        <path d="M96 20 H112 M104 12 V28" stroke="${ink}" stroke-opacity="${lineOp}" stroke-width="1" stroke-linecap="round"/>
        <rect x="196" y="102" width="10" height="10" rx="2" transform="rotate(45 201 107)" fill="none" stroke="${acc}" stroke-opacity="${accentOp}" stroke-width="1.1"/>
      </svg>
    `);
  }

  if (id === 'botanical') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="220" height="220" viewBox="0 0 220 220">
        <path d="M210 10 C176 38 154 74 134 124" fill="none" stroke="${grn}" stroke-opacity="${accentOp}" stroke-width="1.3" stroke-linecap="round"/>
        <path d="M178 36 C158 26 142 28 130 42 C146 50 162 48 178 36 Z" fill="${grn}" fill-opacity="${lineOp}" stroke="${grn}" stroke-opacity="${accentOp}" stroke-width="1"/>
        <path d="M164 64 C184 56 198 62 206 78 C188 84 174 78 164 64 Z" fill="${acc}" fill-opacity="${lineOp}" stroke="${acc}" stroke-opacity="${accentOp}" stroke-width="1"/>
        <path d="M148 92 C126 84 112 90 102 106 C120 112 136 106 148 92 Z" fill="none" stroke="${grn}" stroke-opacity="${accentOp}" stroke-width="1.1"/>
        <path d="M188 18 C180 6 168 4 156 12 C164 22 176 24 188 18 Z" fill="none" stroke="${ink}" stroke-opacity="${lineOp}" stroke-width="1"/>
        <circle cx="116" cy="68" r="2.2" fill="${acc}" fill-opacity="${accentOp}"/>
        <circle cx="170" cy="110" r="1.8" fill="${grn}" fill-opacity="${accentOp}"/>
      </svg>
    `);
  }

  if (id === 'constellation') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="220" height="220" viewBox="0 0 220 220">
        <path d="M106 24 L144 48 L184 30 L198 78 L156 96 L144 48 M156 96 L124 118" fill="none" stroke="${acc}" stroke-opacity="${lineOp}" stroke-width="1" stroke-dasharray="2 3"/>
        <circle cx="106" cy="24" r="2.5" fill="${ink}" fill-opacity="${accentOp}"/>
        <circle cx="144" cy="48" r="3.4" fill="${acc}" fill-opacity="${accentOp}"/>
        <circle cx="184" cy="30" r="2.8" fill="${grn}" fill-opacity="${accentOp}"/>
        <circle cx="198" cy="78" r="3" fill="${acc}" fill-opacity="${accentOp}"/>
        <circle cx="156" cy="96" r="2.6" fill="${grn}" fill-opacity="${accentOp}"/>
        <circle cx="124" cy="118" r="2" fill="${ink}" fill-opacity="${lineOp}"/>
        <path d="M184 20 V40 M174 30 H194" stroke="${grn}" stroke-opacity="${grnOp}" stroke-width="0.9" stroke-linecap="round"/>
        <circle cx="144" cy="48" r="9" fill="none" stroke="${acc}" stroke-opacity="${lineOp}" stroke-width="0.8"/>
      </svg>
    `);
  }

  if (id === 'origami') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="220" height="220" viewBox="0 0 220 220">
        <polygon points="156,16 208,58 164,88" fill="${acc}" fill-opacity="${Number((lineOp * 0.65).toFixed(3))}" stroke="${acc}" stroke-opacity="${accentOp}" stroke-width="1.1"/>
        <polygon points="156,16 116,66 164,88" fill="${grn}" fill-opacity="${Number((lineOp * 0.55).toFixed(3))}" stroke="${grn}" stroke-opacity="${grnOp}" stroke-width="1.1"/>
        <polygon points="164,88 208,58 192,118" fill="none" stroke="${ink}" stroke-opacity="${lineOp}" stroke-width="1"/>
        <polygon points="116,66 164,88 138,118" fill="none" stroke="${acc}" stroke-opacity="${lineOp}" stroke-width="0.9"/>
        <circle cx="102" cy="44" r="2.2" fill="${acc}" fill-opacity="${accentOp}"/>
      </svg>
    `);
  }

  return '';
}

export function buildSidebarDecorDataUri(packId, { accentColor = '#2563EB', codeColor = '#137333', dark = false } = {}) {
  const id = DECOR_PACKS[packId] ? packId : 'none';
  if (id === 'none') return '';

  const acc = sanitizeHexColor(accentColor) || '#2563EB';
  const grn = sanitizeHexColor(codeColor) || (dark ? '#6EE7B7' : '#137333');
  const op1 = dark ? 0.36 : 0.28;
  const op2 = dark ? 0.26 : 0.20;

  if (id === 'geometric') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="220" height="36" viewBox="0 0 220 36">
        <path d="M12 18 H68 M152 18 H208" stroke="${acc}" stroke-opacity="${op2}" stroke-width="1" stroke-linecap="round"/>
        <rect x="86" y="13" width="10" height="10" rx="2" transform="rotate(45 91 18)" fill="none" stroke="${acc}" stroke-opacity="${op1}" stroke-width="1.1"/>
        <path d="M110 8 L113 15 L120 18 L113 21 L110 28 L107 21 L100 18 L107 15 Z" fill="${grn}" fill-opacity="${op1}"/>
        <rect x="124" y="13" width="10" height="10" rx="2" transform="rotate(45 129 18)" fill="none" stroke="${acc}" stroke-opacity="${op1}" stroke-width="1.1"/>
      </svg>
    `);
  }

  if (id === 'botanical') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="220" height="36" viewBox="0 0 220 36">
        <path d="M24 22 C62 12 158 12 196 22" fill="none" stroke="${grn}" stroke-opacity="${op2}" stroke-width="1" stroke-linecap="round"/>
        <path d="M96 16 C100 8 108 6 114 14 C108 18 102 18 96 16 Z" fill="${grn}" fill-opacity="${op1}"/>
        <path d="M124 16 C120 8 112 6 106 14 C112 18 118 18 124 16 Z" fill="${acc}" fill-opacity="${op1}"/>
        <circle cx="76" cy="17" r="1.8" fill="${acc}" fill-opacity="${op1}"/>
        <circle cx="144" cy="17" r="1.8" fill="${grn}" fill-opacity="${op1}"/>
      </svg>
    `);
  }

  if (id === 'constellation') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="220" height="36" viewBox="0 0 220 36">
        <path d="M26 22 L66 12 L110 20 L154 11 L194 22" fill="none" stroke="${acc}" stroke-opacity="${op2}" stroke-width="1" stroke-dasharray="2 3"/>
        <circle cx="26" cy="22" r="2" fill="${acc}" fill-opacity="${op1}"/>
        <circle cx="66" cy="12" r="2.4" fill="${grn}" fill-opacity="${op1}"/>
        <circle cx="110" cy="20" r="2.8" fill="${acc}" fill-opacity="${op1}"/>
        <circle cx="154" cy="11" r="2.4" fill="${grn}" fill-opacity="${op1}"/>
        <circle cx="194" cy="22" r="2" fill="${acc}" fill-opacity="${op1}"/>
      </svg>
    `);
  }

  if (id === 'origami') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="220" height="36" viewBox="0 0 220 36">
        <path d="M18 24 L42 12 L66 24 L90 12 L110 22 L130 12 L154 24 L178 12 L202 24" fill="none" stroke="${acc}" stroke-opacity="${op2}" stroke-width="1.05" stroke-linejoin="round"/>
        <polygon points="110,8 118,18 110,28 102,18" fill="${grn}" fill-opacity="${op1}"/>
      </svg>
    `);
  }

  return '';
}

export function buildDividerOrnamentDataUri(packId, { accentColor = '#2563EB', codeColor = '#137333' } = {}) {
  const id = DECOR_PACKS[packId] ? packId : 'none';
  if (id === 'none') return '';
  const acc = sanitizeHexColor(accentColor) || '#2563EB';
  const grn = sanitizeHexColor(codeColor) || '#137333';

  if (id === 'botanical') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="44" height="14" viewBox="0 0 44 14">
        <path d="M6 7 C11 2 17 2 22 7 C17 12 11 12 6 7 Z" fill="${grn}" fill-opacity="0.55"/>
        <path d="M38 7 C33 2 27 2 22 7 C27 12 33 12 38 7 Z" fill="${acc}" fill-opacity="0.55"/>
      </svg>
    `);
  }

  return encodeSvgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" width="44" height="14" viewBox="0 0 44 14">
      <circle cx="8" cy="7" r="1.6" fill="${acc}" fill-opacity="0.5"/>
      <path d="M22 1 L24.2 5.2 L28.5 7 L24.2 8.8 L22 13 L19.8 8.8 L15.5 7 L19.8 5.2 Z" fill="${grn}" fill-opacity="0.65"/>
      <circle cx="36" cy="7" r="1.6" fill="${acc}" fill-opacity="0.5"/>
    </svg>
  `);
}

export function getPresetCatalog() {
  return PRESET_ORDER.map(id => {
    const p = THEME_PRESETS[id];
    return {
      id: p.id,
      name: p.name,
      label: p.label,
      tagline: p.tagline,
      themeMode: p.themeMode,
      cornerRadius: p.cornerRadius,
      proseLineHeight: p.proseLineHeight,
      sidebarAccents: p.sidebarAccents,
      canvasPattern: p.canvasPattern,
      patternOpacity: p.patternOpacity,
      decorPack: p.decorPack,
      swatches: p.swatches,
    };
  });
}

export function getPatternCatalog() {
  return CANVAS_PATTERN_ORDER.map(id => CANVAS_PATTERNS[id]);
}

export function getDecorCatalog() {
  return DECOR_PACK_ORDER.map(id => DECOR_PACKS[id]);
}
