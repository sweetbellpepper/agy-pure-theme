export const DEFAULT_PRESET_ID = 'sky-breeze';

export const PRESET_ORDER = Object.freeze([
  'sky-breeze',
  'glacier-mist',
  'matcha-linen',
  'apricot-cream',
  'graphite-ink',
  'forest-velvet',
  'spring-sakura',
  'summer-breeze',
  'autumn-maple',
  'winter-frost',
  'warm-manuscript',
  'stellar-cosmos',
]);

export const CANVAS_PATTERN_ORDER = Object.freeze([
  'none',
  'paper-grain',
  'notebook-lines',
  'soft-grid',
  'linen-weave',
  'margin-folio',
]);

export const DECOR_PACK_ORDER = Object.freeze([
  'none',
  'geometric',
  'botanical',
  'constellation',
  'origami',
  'spring-blossom',
  'summer-ripple',
  'autumn-leaf',
  'winter-frost',
  'ink-quill',
  'stellar-astrolabe',
]);

/* Luminous light blues & fresh accents — zero dark navy/indigo */
export const QUICK_ACCENTS = Object.freeze([
  Object.freeze({ id: 'sky', label: '晴空浅蓝', labelEn: 'Sky Blue', light: '#0EA5E9', dark: '#38BDF8' }),
  Object.freeze({ id: 'ice-blue', label: '云朵冰蓝', labelEn: 'Cloud Ice', light: '#38BDF8', dark: '#7DD3FC' }),
  Object.freeze({ id: 'periwinkle', label: '浅晴天蓝', labelEn: 'Periwinkle', light: '#60A5FA', dark: '#93C5FD' }),
  Object.freeze({ id: 'glacier', label: '冰川青蓝', labelEn: 'Glacier Cyan', light: '#06B6D4', dark: '#22D3EE' }),
  Object.freeze({ id: 'emerald', label: '翡翠绿', labelEn: 'Emerald', light: '#10B981', dark: '#34D399' }),
  Object.freeze({ id: 'terracotta', label: '暖赤陶', labelEn: 'Terracotta', light: '#EA580C', dark: '#FB923C' }),
  Object.freeze({ id: 'rose', label: '蔷薇粉', labelEn: 'Rose', light: '#F43F5E', dark: '#FB7185' }),
  Object.freeze({ id: 'amber', label: '暖琥珀', labelEn: 'Amber', light: '#D97706', dark: '#FBBF24' }),
]);

export const CANVAS_PATTERNS = Object.freeze({
  none: Object.freeze({
    id: 'none',
    label: '纯色素面',
    labelEn: 'Solid Plain',
    desc: '零纹理极简底面，专注纯文字阅读',
    descEn: 'Clean zero-texture surface for distraction-free reading',
    repeat: 'no-repeat',
    position: 'top left',
    size: 'auto',
  }),
  'paper-grain': Object.freeze({
    id: 'paper-grain',
    label: '细腻纸纹',
    labelEn: 'Fine Paper',
    desc: '仿棉质书页微纤维质感，柔和不刺眼',
    descEn: 'Subtle cotton book-page fibers, soft on the eyes',
    repeat: 'repeat',
    position: 'top left',
    size: 'auto',
  }),
  'notebook-lines': Object.freeze({
    id: 'notebook-lines',
    label: '信笺横格',
    labelEn: 'Ruled Lines',
    desc: '宽行距淡雅横线，顺滑引导横向视线阅读',
    descEn: 'Wide-spaced ruled lines that gently guide horizontal reading',
    repeat: 'repeat',
    position: 'top left',
    size: 'auto',
  }),
  'soft-grid': Object.freeze({
    id: 'soft-grid',
    label: '手账米格',
    labelEn: 'Soft Grid',
    desc: '日式极淡方格底纹，工整有序不抢文字',
    descEn: 'Delicate Japanese notebook grid, tidy and unobtrusive',
    repeat: 'repeat',
    position: 'top left',
    size: 'auto',
  }),
  'linen-weave': Object.freeze({
    id: 'linen-weave',
    label: '亚麻布纹',
    labelEn: 'Linen Weave',
    desc: '细腻平纹棉麻布面，温润护眼低疲劳',
    descEn: 'Fine woven linen texture for gentle, low-fatigue reading',
    repeat: 'repeat',
    position: 'top left',
    size: 'auto',
  }),
  'margin-folio': Object.freeze({
    id: 'margin-folio',
    label: '书页边线',
    labelEn: 'Margin Folio',
    desc: '经典笔记本左侧竖向留白边线，干净透气',
    descEn: 'Classic vertical notebook margin rule, clean and airy',
    repeat: 'repeat-y',
    position: 'left 30px top 0',
    size: '28px 64px',
  }),
});

export const DECOR_PACKS = Object.freeze({
  none: Object.freeze({ id: 'none', group: 'none', label: '关闭装饰', labelEn: 'Off', desc: '关闭画布角落、侧栏与输入框上的线稿装饰', descEn: 'Disable vector corner, sidebar, and composer accents' }),
  geometric: Object.freeze({ id: 'geometric', group: 'classic', label: '星芒轨环', labelEn: 'Starburst', desc: '画布左上角星环水印 + 输入框微星饰条', descEn: 'Corner star-ring watermark + subtle composer accent' }),
  botanical: Object.freeze({ id: 'botanical', group: 'classic', label: '清雅枝叶', labelEn: 'Botanical', desc: '画布左上角清叶线稿 + 侧栏双叶徽记', descEn: 'Delicate leaf line-art + dual-leaf sidebar mark' }),
  constellation: Object.freeze({ id: 'constellation', group: 'classic', label: '微光星图', labelEn: 'Star Map', desc: '画布左上角连线星图 + 输入框星点装饰', descEn: 'Connected constellation lines + starry composer trim' }),
  origami: Object.freeze({ id: 'origami', group: 'classic', label: '折纸千鹤', labelEn: 'Origami', desc: '画布左上角折纸几何印记 + 棱面分隔饰', descEn: 'Geometric folded-paper crest + faceted dividers' }),
  'spring-blossom': Object.freeze({ id: 'spring-blossom', group: 'season', label: '春樱落瓣', labelEn: 'Sakura', desc: '春季清雅樱枝线稿 + 花瓣微徽，素净不抢读', descEn: 'Spring cherry-blossom branch + light petal crest' }),
  'summer-ripple': Object.freeze({ id: 'summer-ripple', group: 'season', label: '夏荷清波', labelEn: 'Lotus', desc: '夏季轻柔水波荷叶线稿 + 晨露角标，清爽透气', descEn: 'Summer lotus & water ripples + morning dew mark' }),
  'autumn-leaf': Object.freeze({ id: 'autumn-leaf', group: 'season', label: '秋枫银杏', labelEn: 'Maple', desc: '秋季银杏扇叶与霜枫线稿 + 双叶分隔饰，雅致沉静', descEn: 'Autumn ginkgo & maple line-art + twin-leaf dividers' }),
  'winter-frost': Object.freeze({ id: 'winter-frost', group: 'season', label: '冬雪霜晶', labelEn: 'Frost', desc: '冬季极简六角霜花晶格线稿 + 冰晶微徽，清冽通透', descEn: 'Minimal hexagonal frost lattice + ice crystal badge' }),
  'ink-quill': Object.freeze({ id: 'ink-quill', group: 'special', label: '墨羽书笺', labelEn: 'Ink & Quill', desc: '钢笔笔尖、天青墨韵与书签纹，点缀标题与分隔线', descEn: 'Fountain nib, sky-ink stroke & bookmark divider ornament' }),
  'stellar-astrolabe': Object.freeze({ id: 'stellar-astrolabe', group: 'special', label: '星辰星轨', labelEn: 'Astrolabe', desc: '弯月、北极星芒与倾斜椭圆星轨线稿 + 星银香槟金双色点缀', descEn: 'Crescent, Polaris burst & tilted orbital ring in silver & champagne gold' }),
});

function deepFreeze(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  Object.freeze(obj);
  for (const key of Object.keys(obj)) {
    deepFreeze(obj[key]);
  }
  return obj;
}

function buildSameHueDarkVariant({
  shell,
  sidebar,
  canvas,
  surface,
  elevated,
  foreground,
  secondaryForeground,
  mutedForeground,
  placeholder,
  codeForeground = '#86EFAC',
  primary,
  primaryForeground = '#0C1418',
  link,
  bubbleBg,
  cardBg,
  codeBg,
  blockquoteBorder,
  projects,
  syntax = {},
}) {
  return {
    darkSwatches: {
      canvas,
      sidebar,
      surface,
      accent: primary,
      ink: foreground,
      code: codeForeground,
    },
    darkTokens: {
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
      codeInlineBg: rgba(codeForeground, 0.11),
      codeInlineBorder: rgba(codeForeground, 0.22),

      primary,
      primaryForeground,
      primarySoft: rgba(primary, 0.15),
      primaryRing: rgba(primary, 0.34),
      link: link || mixHex(primary, '#FFFFFF', 0.78),
      success: '#4ADE80',
      warning: '#FBBF24',
      error: '#FB7185',

      secondary: mixHex(surface, canvas, 0.68),
      muted: mixHex(surface, canvas, 0.45),
      sidebarSecondary: rgba(primary, 0.16),
      sidebarMuted: rgba(foreground, 0.055),
      hoverWash: rgba(foreground, 0.07),
      onyxFrame: mixHex(foreground, canvas, 0.14),
      onyxWell: mixHex(canvas, shell, 0.55),
      onyxSelected: rgba(primary, 0.17),
      homeGlow: rgba(primary, 0.065),

      borderHairline: mixHex(foreground, canvas, 0.10),
      borderSubtle: mixHex(foreground, canvas, 0.16),
      borderStrong: mixHex(foreground, canvas, 0.27),
      scrim: 'rgba(0, 0, 0, 0.62)',

      bubbleBg,
      bubbleBorder: rgba(primary, 0.58),
      bubbleAccent: primary,
      cardBg,

      codeBg,
      tableRowHover: rgba(primary, 0.06),
      blockquoteBorder: blockquoteBorder || mixHex(primary, foreground, 0.72),

      sidebarPalette: {
        navNew: primary,
        navNewBg: rgba(primary, 0.14),
        navNewBorder: rgba(primary, 0.30),
        navAuto: '#FBBF24',
        navAutoBg: 'rgba(251, 191, 36, 0.12)',
        navCustom: '#C4B5FD',
        navCustomBg: 'rgba(196, 181, 253, 0.12)',
        navSearch: link || '#7DD3FC',
        navSettings: codeForeground,
        pinned: '#FBBF24',
        pinnedBg: 'rgba(251, 191, 36, 0.12)',
        running: '#4ADE80',
        runningBg: 'rgba(74, 222, 128, 0.13)',
        projects: projects || [primary, '#34D399', '#C4B5FD', '#FBBF24', '#FB7185'],
      },

      syntax: {
        comment: syntax.comment || mixHex(foreground, canvas, 0.52),
        punctuation: syntax.punctuation || mixHex(foreground, canvas, 0.68),
        property: syntax.property || (link || '#7DD3FC'),
        string: codeForeground,
        keyword: syntax.keyword || '#F9A8D4',
        function: syntax.function || primary,
        variable: syntax.variable || '#FCD34D',
        defaultFg: mixHex(foreground, canvas, 0.94),
      },
      editor: {
        selection: rgba(primary, 0.25),
        commentSelection: rgba(primary, 0.14),
        diffInsertedLine: 'rgba(74, 222, 128, 0.13)',
        diffRemovedLine: 'rgba(251, 113, 133, 0.14)',
        diffInsertedText: 'rgba(74, 222, 128, 0.25)',
        diffRemovedText: 'rgba(251, 113, 133, 0.25)',
      },
      charts: [primary, '#34D399', link || '#7DD3FC', '#C4B5FD', '#FB7185', '#FBBF24'],

      titleBarSymbol: mixHex(foreground, canvas, 0.92),
      scrollbarThumb: rgba(foreground, 0.17),
      scrollbarThumbHover: rgba(foreground, 0.32),
    },
  };
}

function buildSameHueLightVariant({
  shell,
  sidebar,
  canvas,
  surface,
  chromeGlassBg = '',
  foreground,
  secondaryForeground,
  mutedForeground,
  placeholder,
  codeForeground = '#15803D',
  primary,
  link,
  bubbleBg,
  bubbleBorder,
  codeBg,
  blockquoteBorder,
  navSearch = '#0891B2',
  projects,
}) {
  return {
    lightSwatches: {
      canvas,
      sidebar,
      surface,
      accent: primary,
      ink: foreground,
      code: codeForeground,
    },
    lightTokens: {
      shell,
      sidebar,
      canvas,
      surface,
      elevated: '#FFFFFF',
      ...(chromeGlassBg ? { chromeGlassBg } : {}),

      foreground,
      secondaryForeground,
      mutedForeground,
      placeholder,

      codeForeground,
      codeInlineBg: rgba(codeForeground, 0.085),
      codeInlineBorder: rgba(codeForeground, 0.18),

      primary,
      primaryForeground: '#FFFFFF',
      primarySoft: rgba(primary, 0.11),
      primaryRing: rgba(primary, 0.28),
      link: link || primary,
      success: '#15803D',
      warning: '#D97706',
      error: '#DC2626',

      secondary: mixHex(foreground, canvas, 0.055),
      muted: mixHex(foreground, canvas, 0.035),
      sidebarSecondary: rgba(primary, 0.13),
      sidebarMuted: rgba(foreground, 0.05),
      hoverWash: rgba(primary, 0.075),
      onyxFrame: mixHex(foreground, canvas, 0.12),
      onyxWell: mixHex(foreground, canvas, 0.045),
      onyxSelected: rgba(primary, 0.14),
      homeGlow: rgba(primary, 0.06),

      borderHairline: mixHex(foreground, canvas, 0.10),
      borderSubtle: mixHex(foreground, canvas, 0.18),
      borderStrong: mixHex(foreground, canvas, 0.30),
      scrim: 'rgba(15, 28, 36, 0.22)',

      bubbleBg,
      bubbleBorder,
      bubbleAccent: primary,
      cardBg: '#FFFFFF',

      codeBg,
      tableRowHover: rgba(primary, 0.045),
      blockquoteBorder: blockquoteBorder || primary,

      sidebarPalette: {
        navNew: primary,
        navNewBg: rgba(primary, 0.10),
        navNewBorder: rgba(primary, 0.26),
        navAuto: '#D97706',
        navAutoBg: 'rgba(217, 119, 6, 0.09)',
        navCustom: '#7C3AED',
        navCustomBg: 'rgba(124, 58, 237, 0.09)',
        navSearch,
        navSettings: '#15803D',
        pinned: '#D97706',
        pinnedBg: 'rgba(217, 119, 6, 0.10)',
        running: '#15803D',
        runningBg: 'rgba(21, 128, 61, 0.10)',
        projects: projects || [primary, '#10B981', '#8B5CF6', '#D97706', '#F43F5E'],
      },

      syntax: {
        comment: mixHex(foreground, canvas, 0.48),
        punctuation: mixHex(foreground, canvas, 0.66),
        property: '#0284C7',
        string: codeForeground,
        keyword: '#BE123C',
        function: '#6D28D9',
        variable: '#B45309',
        defaultFg: mixHex(foreground, canvas, 0.94),
      },
      editor: {
        selection: rgba(primary, 0.22),
        commentSelection: rgba(primary, 0.12),
        diffInsertedLine: 'rgba(21, 128, 61, 0.11)',
        diffRemovedLine: 'rgba(220, 38, 38, 0.10)',
        diffInsertedText: 'rgba(21, 128, 61, 0.22)',
        diffRemovedText: 'rgba(220, 38, 38, 0.20)',
      },
      charts: [primary, '#15803D', '#0EA5E9', '#7C3AED', '#F43F5E', '#D97706'],

      titleBarSymbol: mixHex(foreground, canvas, 0.88),
      scrollbarThumb: rgba(foreground, 0.17),
      scrollbarThumbHover: rgba(foreground, 0.32),
    },
  };
}

export const THEME_PRESETS = deepFreeze({
  'sky-breeze': {
    id: 'sky-breeze',
    name: 'Sky Breeze',
    label: '晴空浅蓝',
    tagline: '清透浅蓝侧栏配冰蓝素白纸感画布，轻盈明快、零深蓝沉闷感',
    taglineEn: 'Crisp light-blue sidebar with airy ice-white paper canvas, zero dark blue',
    themeMode: 'light',
    cornerRadius: 11,
    proseLineHeight: 1.66,
    sidebarAccents: true,
    canvasPattern: 'paper-grain',
    patternOpacity: 0.08,
    decorPack: 'botanical',
    counterpart: 'sky-breeze',
    ...buildSameHueDarkVariant({
      shell: '#0E1012',
      sidebar: '#121518',
      canvas: '#16181A',
      surface: '#202327',
      elevated: '#282C31',
      foreground: '#EFF3F7',
      secondaryForeground: '#C4CDD6',
      mutedForeground: '#8D9AA6',
      placeholder: '#606D78',
      codeForeground: '#6EE7B7',
      primary: '#38BDF8',
      primaryForeground: '#081A24',
      link: '#7DD3FC',
      bubbleBg: '#282C30',
      cardBg: '#1C1F23',
      codeBg: '#111316',
      blockquoteBorder: '#5CAAD4',
      projects: ['#38BDF8', '#34D399', '#C4B5FD', '#FBBF24', '#FB7185'],
    }),
    swatches: {
      canvas: '#F8FCFF',
      sidebar: '#E4F2FE',
      surface: '#EEF7FF',
      accent: '#0EA5E9',
      ink: '#172530',
      code: '#15803D',
    },
    tokens: {
      shell: '#DCEEFD',
      sidebar: '#E4F2FE',
      canvas: '#F8FCFF',
      surface: '#EEF7FF',
      elevated: '#FFFFFF',

      foreground: '#172530',
      secondaryForeground: '#364F61',
      mutedForeground: '#5C778A',
      placeholder: '#8BA4B6',

      codeForeground: '#15803D',
      codeInlineBg: 'rgba(21, 128, 61, 0.085)',
      codeInlineBorder: 'rgba(21, 128, 61, 0.20)',

      primary: '#0EA5E9',
      primaryForeground: '#FFFFFF',
      primarySoft: 'rgba(14, 165, 233, 0.12)',
      primaryRing: 'rgba(14, 165, 233, 0.30)',
      link: '#0284C7',
      success: '#15803D',
      warning: '#D97706',
      error: '#DC2626',

      secondary: '#EEF4F9',
      muted: '#F3F8FC',
      sidebarSecondary: 'rgba(14, 165, 233, 0.14)',
      sidebarMuted: 'rgba(23, 37, 48, 0.05)',
      hoverWash: 'rgba(14, 165, 233, 0.08)',
      onyxFrame: '#D6E6F4',
      onyxWell: '#F1F6FA',
      onyxSelected: 'rgba(14, 165, 233, 0.15)',
      homeGlow: 'rgba(56, 189, 248, 0.08)',

      borderHairline: '#D9E8F5',
      borderSubtle: '#BFDDF5',
      borderStrong: '#8BC5F0',
      scrim: 'rgba(15, 32, 46, 0.22)',

      bubbleBg: '#CBE9FC',
      bubbleBorder: '#68BFF4',
      bubbleAccent: '#0EA5E9',
      cardBg: '#FFFFFF',

      codeBg: '#F4F7FA',
      tableRowHover: 'rgba(14, 165, 233, 0.05)',
      blockquoteBorder: '#6CB8E6',


      sidebarPalette: {
        navNew: '#0284C7',
        navNewBg: 'rgba(14, 165, 233, 0.11)',
        navNewBorder: 'rgba(14, 165, 233, 0.28)',
        navAuto: '#D97706',
        navAutoBg: 'rgba(217, 119, 6, 0.09)',
        navCustom: '#7C3AED',
        navCustomBg: 'rgba(124, 58, 237, 0.09)',
        navSearch: '#0891B2',
        navSettings: '#0F766E',
        pinned: '#D97706',
        pinnedBg: 'rgba(217, 119, 6, 0.10)',
        running: '#15803D',
        runningBg: 'rgba(21, 128, 61, 0.10)',
        projects: ['#0EA5E9', '#10B981', '#8B5CF6', '#F59E0B', '#F43F5E'],
      },

      syntax: {
        comment: '#647F91',
        punctuation: '#4A6475',
        property: '#0284C7',
        string: '#15803D',
        keyword: '#CF222E',
        function: '#7C3AED',
        variable: '#B45309',
        defaultFg: '#1D2D3A',
      },
      editor: {
        selection: 'rgba(56, 189, 248, 0.24)',
        commentSelection: 'rgba(56, 189, 248, 0.14)',
        diffInsertedLine: 'rgba(21, 128, 61, 0.11)',
        diffRemovedLine: 'rgba(220, 38, 38, 0.10)',
        diffInsertedText: 'rgba(21, 128, 61, 0.22)',
        diffRemovedText: 'rgba(220, 38, 38, 0.20)',
      },
      charts: ['#0EA5E9', '#10B981', '#06B6D4', '#8B5CF6', '#F43F5E', '#F59E0B'],

      titleBarSymbol: '#1E3242',
      scrollbarThumb: 'rgba(14, 100, 150, 0.18)',
      scrollbarThumbHover: 'rgba(14, 100, 150, 0.34)',
    },
  },

  'glacier-mist': {
    id: 'glacier-mist',
    name: 'Glacier Mist',
    label: '冰川天青',
    tagline: '纯白高亮阅读画布配冰川浅青蓝侧栏，清澈透亮、长文舒适',
    taglineEn: 'Pure-white reading canvas paired with a glacier-cyan sidebar for long sessions',
    themeMode: 'light',
    cornerRadius: 11,
    proseLineHeight: 1.66,
    sidebarAccents: true,
    canvasPattern: 'notebook-lines',
    patternOpacity: 0.08,
    decorPack: 'geometric',
    counterpart: 'glacier-mist',
    ...buildSameHueDarkVariant({
      shell: '#0A0F10',
      sidebar: '#0E1416',
      canvas: '#131819',
      surface: '#1B2325',
      elevated: '#232D30',
      foreground: '#ECF5F7',
      secondaryForeground: '#BDD0D4',
      mutedForeground: '#869FA5',
      placeholder: '#5A7278',
      codeForeground: '#6EE7B7',
      primary: '#22D3EE',
      primaryForeground: '#071B20',
      link: '#67E8F9',
      bubbleBg: '#213333',
      cardBg: '#171F21',
      codeBg: '#0E1315',
      blockquoteBorder: '#38BDF8',
      projects: ['#22D3EE', '#38BDF8', '#34D399', '#FBBF24', '#F472B6'],
    }),
    swatches: {
      canvas: '#FFFFFF',
      sidebar: '#E8F6FA',
      surface: '#F2FAFC',
      accent: '#0891B2',
      ink: '#16242B',
      code: '#137333',
    },
    tokens: {
      shell: '#DEF1F7',
      sidebar: '#E8F6FA',
      canvas: '#FFFFFF',
      surface: '#F2FAFC',
      elevated: '#FFFFFF',

      foreground: '#16242B',
      secondaryForeground: '#354E5A',
      mutedForeground: '#5C7682',
      placeholder: '#8AA3AF',

      codeForeground: '#137333',
      codeInlineBg: 'rgba(19, 115, 51, 0.08)',
      codeInlineBorder: 'rgba(19, 115, 51, 0.19)',

      primary: '#0891B2',
      primaryForeground: '#FFFFFF',
      primarySoft: 'rgba(8, 145, 178, 0.11)',
      primaryRing: 'rgba(8, 145, 178, 0.28)',
      link: '#0E7490',
      success: '#15803D',
      warning: '#D97706',
      error: '#DC2626',

      secondary: '#EFF5F7',
      muted: '#F5F9FA',
      sidebarSecondary: 'rgba(8, 145, 178, 0.13)',
      sidebarMuted: 'rgba(22, 36, 43, 0.05)',
      hoverWash: 'rgba(8, 145, 178, 0.075)',
      onyxFrame: '#D7E8EE',
      onyxWell: '#F2F7F9',
      onyxSelected: 'rgba(8, 145, 178, 0.14)',
      homeGlow: 'rgba(6, 182, 212, 0.07)',

      borderHairline: '#DCEAF0',
      borderSubtle: '#C0DFE8',
      borderStrong: '#8EC6D8',
      scrim: 'rgba(15, 32, 38, 0.22)',

      bubbleBg: '#CBEFF8',
      bubbleBorder: '#5FC3DC',
      bubbleAccent: '#0891B2',
      cardBg: '#FFFFFF',

      codeBg: '#F4F8F9',
      tableRowHover: 'rgba(8, 145, 178, 0.045)',
      blockquoteBorder: '#3CAEC8',


      sidebarPalette: {
        navNew: '#0891B2',
        navNewBg: 'rgba(8, 145, 178, 0.10)',
        navNewBorder: 'rgba(8, 145, 178, 0.26)',
        navAuto: '#D97706',
        navAutoBg: 'rgba(217, 119, 6, 0.09)',
        navCustom: '#7C3AED',
        navCustomBg: 'rgba(124, 58, 237, 0.09)',
        navSearch: '#0EA5E9',
        navSettings: '#15803D',
        pinned: '#D97706',
        pinnedBg: 'rgba(217, 119, 6, 0.10)',
        running: '#15803D',
        runningBg: 'rgba(21, 128, 61, 0.10)',
        projects: ['#0891B2', '#0EA5E9', '#10B981', '#D97706', '#EC4899'],
      },

      syntax: {
        comment: '#617C87',
        punctuation: '#47616C',
        property: '#0369A1',
        string: '#137333',
        keyword: '#C81E4A',
        function: '#6D28D9',
        variable: '#B45309',
        defaultFg: '#1A2B33',
      },
      editor: {
        selection: 'rgba(6, 182, 212, 0.22)',
        commentSelection: 'rgba(6, 182, 212, 0.13)',
        diffInsertedLine: 'rgba(21, 128, 61, 0.11)',
        diffRemovedLine: 'rgba(220, 38, 38, 0.10)',
        diffInsertedText: 'rgba(21, 128, 61, 0.22)',
        diffRemovedText: 'rgba(220, 38, 38, 0.20)',
      },
      charts: ['#0891B2', '#0EA5E9', '#15803D', '#7C3AED', '#F43F5E', '#D97706'],

      titleBarSymbol: '#1A313B',
      scrollbarThumb: 'rgba(14, 96, 118, 0.17)',
      scrollbarThumbHover: 'rgba(14, 96, 118, 0.32)',
    },
  },

  'matcha-linen': {
    id: 'matcha-linen',
    name: 'Matcha Linen',
    label: '浅茗青笺',
    tagline: '素雅玉白配清茶浅青侧栏，护眼清雅、层次分明',
    taglineEn: 'Soft jade-white canvas with pale tea-green sidebar, calm and easy on the eyes',
    themeMode: 'light',
    cornerRadius: 12,
    proseLineHeight: 1.68,
    sidebarAccents: true,
    canvasPattern: 'linen-weave',
    patternOpacity: 0.08,
    decorPack: 'botanical',
    counterpart: 'matcha-linen',
    ...buildSameHueDarkVariant({
      shell: '#0B100E',
      sidebar: '#0F1512',
      canvas: '#141A17',
      surface: '#1C2520',
      elevated: '#24302A',
      foreground: '#EAF3EE',
      secondaryForeground: '#BED2C7',
      mutedForeground: '#849E90',
      placeholder: '#597165',
      codeForeground: '#86EFAC',
      primary: '#2DD4BF',
      primaryForeground: '#071C19',
      link: '#5EEAD4',
      bubbleBg: '#233831',
      cardBg: '#18211D',
      codeBg: '#0E1411',
      blockquoteBorder: '#4EB8A6',
      projects: ['#2DD4BF', '#38BDF8', '#FBBF24', '#C4B5FD', '#FB7185'],
    }),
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

      secondary: '#EFF4F1',
      muted: '#F4F8F5',
      sidebarSecondary: 'rgba(15, 118, 110, 0.12)',
      sidebarMuted: 'rgba(19, 38, 30, 0.055)',
      hoverWash: 'rgba(19, 38, 30, 0.058)',
      onyxFrame: '#DBE7DF',
      onyxWell: '#F1F6F3',
      onyxSelected: 'rgba(15, 118, 110, 0.13)',
      homeGlow: 'rgba(15, 118, 110, 0.05)',

      borderHairline: '#DCE7E0',
      borderSubtle: '#C0D6C9',
      borderStrong: '#8FB59F',
      scrim: 'rgba(15, 34, 26, 0.24)',

      bubbleBg: '#D0EFE0',
      bubbleBorder: '#6BC49E',
      bubbleAccent: '#0F766E',
      cardBg: '#FFFFFF',

      codeBg: '#F4F7F5',
      tableRowHover: 'rgba(15, 118, 110, 0.045)',
      blockquoteBorder: '#4C9B8A',


      sidebarPalette: {
        navNew: '#0F766E',
        navNewBg: 'rgba(15, 118, 110, 0.10)',
        navNewBorder: 'rgba(15, 118, 110, 0.26)',
        navAuto: '#B45309',
        navAutoBg: 'rgba(180, 83, 9, 0.09)',
        navCustom: '#6D28D9',
        navCustomBg: 'rgba(109, 40, 217, 0.09)',
        navSearch: '#0284C7',
        navSettings: '#15803D',
        pinned: '#B45309',
        pinnedBg: 'rgba(180, 83, 9, 0.10)',
        running: '#15803D',
        runningBg: 'rgba(21, 128, 61, 0.11)',
        projects: ['#0F766E', '#0EA5E9', '#B45309', '#7C3AED', '#E11D48'],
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
      charts: ['#0F766E', '#15803D', '#0EA5E9', '#7C3AED', '#DC2626', '#D97706'],

      titleBarSymbol: '#1F3A2F',
      scrollbarThumb: 'rgba(19, 38, 30, 0.17)',
      scrollbarThumbHover: 'rgba(19, 38, 30, 0.32)',
    },
  },

  'apricot-cream': {
    id: 'apricot-cream',
    name: 'Apricot Cream',
    label: '暖杏书房',
    tagline: '温润宣纸白配燕麦暖侧栏，赤陶点缀、书卷静雅',
    taglineEn: 'Warm paper-white canvas with oat sidebar and terracotta editorial accents',
    themeMode: 'light',
    cornerRadius: 12,
    proseLineHeight: 1.68,
    sidebarAccents: true,
    canvasPattern: 'margin-folio',
    patternOpacity: 0.10,
    decorPack: 'origami',
    counterpart: 'apricot-cream',
    ...buildSameHueDarkVariant({
      shell: '#110E0C',
      sidebar: '#161210',
      canvas: '#1C1815',
      surface: '#26201B',
      elevated: '#302822',
      foreground: '#F3ECE5',
      secondaryForeground: '#CFC2B6',
      mutedForeground: '#9E8E80',
      placeholder: '#6E6054',
      codeForeground: '#86EFAC',
      primary: '#F08A5D',
      primaryForeground: '#24120A',
      link: '#F6AA87',
      bubbleBg: '#372B23',
      cardBg: '#221C18',
      codeBg: '#14110F',
      blockquoteBorder: '#DE855B',
      projects: ['#F08A5D', '#2DD4BF', '#38BDF8', '#C4B5FD', '#FBBF24'],
      syntax: { keyword: '#F6AA87', variable: '#FCD34D', property: '#C4B5FD', function: '#7DD3FC' },
    }),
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

      secondary: '#F3EEE6',
      muted: '#F7F3EC',
      sidebarSecondary: 'rgba(200, 90, 50, 0.11)',
      sidebarMuted: 'rgba(31, 26, 23, 0.055)',
      hoverWash: 'rgba(31, 26, 23, 0.055)',
      onyxFrame: '#E8E0D4',
      onyxWell: '#F5F0E8',
      onyxSelected: 'rgba(200, 90, 50, 0.12)',
      homeGlow: 'rgba(200, 90, 50, 0.05)',

      borderHairline: '#E8E0D4',
      borderSubtle: '#D6C8B8',
      borderStrong: '#B5A28E',
      scrim: 'rgba(31, 24, 18, 0.25)',

      bubbleBg: '#F7DEC9',
      bubbleBorder: '#DE966E',
      bubbleAccent: '#C85A32',
      cardBg: '#FFFFFF',

      codeBg: '#F6F3ED',
      tableRowHover: 'rgba(200, 90, 50, 0.04)',
      blockquoteBorder: '#C77A57',


      sidebarPalette: {
        navNew: '#C85A32',
        navNewBg: 'rgba(200, 90, 50, 0.10)',
        navNewBorder: 'rgba(200, 90, 50, 0.26)',
        navAuto: '#B45309',
        navAutoBg: 'rgba(180, 83, 9, 0.09)',
        navCustom: '#7C3AED',
        navCustomBg: 'rgba(124, 58, 237, 0.09)',
        navSearch: '#0284C7',
        navSettings: '#15803D',
        pinned: '#C85A32',
        pinnedBg: 'rgba(200, 90, 50, 0.11)',
        running: '#15803D',
        runningBg: 'rgba(21, 128, 61, 0.10)',
        projects: ['#C85A32', '#0F766E', '#0EA5E9', '#7C3AED', '#B45309'],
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
      charts: ['#C85A32', '#0F766E', '#15803D', '#0EA5E9', '#7C3AED', '#D97706'],

      titleBarSymbol: '#332924',
      scrollbarThumb: 'rgba(45, 32, 20, 0.17)',
      scrollbarThumbHover: 'rgba(45, 32, 20, 0.32)',
    },
  },

  'graphite-ink': {
    id: 'graphite-ink',
    name: 'Graphite Ink',
    label: '石墨纯黑',
    tagline: '纯正中性炭黑画布配极简银墨高光，零蓝偏纯黑、夜间锐利护眼',
    taglineEn: 'Pure neutral charcoal monochrome with silver-ink highlights, zero blue tint',
    themeMode: 'dark',
    cornerRadius: 11,
    proseLineHeight: 1.66,
    sidebarAccents: true,
    canvasPattern: 'paper-grain',
    patternOpacity: 0.08,
    decorPack: 'constellation',
    counterpart: 'graphite-ink',
    ...buildSameHueLightVariant({
      shell: '#DFDFE3',
      sidebar: '#E8E8EB',
      canvas: '#F5F5F6',
      surface: '#ECECEF',
      chromeGlassBg: '#E6E6EA',
      foreground: '#18181B',
      secondaryForeground: '#3F3F46',
      mutedForeground: '#686870',
      placeholder: '#9696A0',
      codeForeground: '#15803D',
      primary: '#27272A',
      link: '#3F3F46',
      bubbleBg: '#D8D8DF',
      bubbleBorder: '#A1A1AA',
      codeBg: '#EFEFF2',
      blockquoteBorder: '#71717A',
      navSearch: '#52525B',
      projects: ['#3F3F46', '#10B981', '#7C3AED', '#D97706', '#E11D48'],
    }),
    swatches: {
      canvas: '#1A1A1D',
      sidebar: '#131315',
      surface: '#232327',
      accent: '#D4D4D8',
      ink: '#F2F2F4',
      code: '#6EE7B7',
    },
    tokens: {
      shell: '#101012',
      sidebar: '#131315',
      canvas: '#1A1A1D',
      surface: '#232327',
      elevated: '#2B2B30',

      foreground: '#F2F2F4',
      secondaryForeground: '#C7C7CE',
      mutedForeground: '#8E8E97',
      placeholder: '#63636B',

      codeForeground: '#6EE7B7',
      codeInlineBg: 'rgba(110, 231, 183, 0.11)',
      codeInlineBorder: 'rgba(110, 231, 183, 0.23)',

      primary: '#E4E4E7',
      primaryForeground: '#141416',
      primarySoft: 'rgba(228, 228, 231, 0.13)',
      primaryRing: 'rgba(228, 228, 231, 0.30)',
      link: '#D4D4D8',
      success: '#4ADE80',
      warning: '#FBBF24',
      error: '#FB7185',

      secondary: '#212126',
      muted: '#1E1E22',
      sidebarSecondary: 'rgba(228, 228, 231, 0.14)',
      sidebarMuted: 'rgba(255, 255, 255, 0.055)',
      hoverWash: 'rgba(255, 255, 255, 0.075)',
      onyxFrame: '#2A2A2F',
      onyxWell: '#161619',
      onyxSelected: 'rgba(228, 228, 231, 0.15)',
      homeGlow: 'rgba(255, 255, 255, 0.045)',

      borderHairline: '#28282D',
      borderSubtle: '#35353C',
      borderStrong: '#4D4D56',
      scrim: 'rgba(0, 0, 0, 0.62)',

      bubbleBg: '#2F2F34',
      bubbleBorder: 'rgba(228, 228, 231, 0.36)',
      bubbleAccent: '#D4D4D8',
      cardBg: '#1E1E22',

      codeBg: '#131316',
      tableRowHover: 'rgba(255, 255, 255, 0.05)',
      blockquoteBorder: '#9A9AA3',


      sidebarPalette: {
        navNew: '#E4E4E7',
        navNewBg: 'rgba(228, 228, 231, 0.11)',
        navNewBorder: 'rgba(228, 228, 231, 0.28)',
        navAuto: '#FBBF24',
        navAutoBg: 'rgba(251, 191, 36, 0.12)',
        navCustom: '#C4B5FD',
        navCustomBg: 'rgba(196, 181, 253, 0.12)',
        navSearch: '#D4D4D8',
        navSettings: '#34D399',
        pinned: '#FBBF24',
        pinnedBg: 'rgba(251, 191, 36, 0.12)',
        running: '#4ADE80',
        runningBg: 'rgba(74, 222, 128, 0.13)',
        projects: ['#D4D4D8', '#34D399', '#C4B5FD', '#FBBF24', '#FB7185'],
      },

      syntax: {
        comment: '#8F8F9C',
        punctuation: '#A4A4AE',
        property: '#D4D4D8',
        string: '#6EE7B7',
        keyword: '#F9A8D4',
        function: '#E4E4E7',
        variable: '#FCD34D',
        defaultFg: '#E6E6EB',
      },
      editor: {
        selection: 'rgba(228, 228, 231, 0.22)',
        commentSelection: 'rgba(228, 228, 231, 0.14)',
        diffInsertedLine: 'rgba(74, 222, 128, 0.13)',
        diffRemovedLine: 'rgba(251, 113, 133, 0.14)',
        diffInsertedText: 'rgba(74, 222, 128, 0.25)',
        diffRemovedText: 'rgba(251, 113, 133, 0.25)',
      },
      charts: ['#D4D4D8', '#34D399', '#A1A1AA', '#C4B5FD', '#FB7185', '#FBBF24'],

      titleBarSymbol: '#E4E4E8',
      scrollbarThumb: 'rgba(255, 255, 255, 0.16)',
      scrollbarThumbHover: 'rgba(255, 255, 255, 0.32)',
    },
  },

  'forest-velvet': {
    id: 'forest-velvet',
    name: 'Forest Velvet',
    label: '深林墨绿',
    tagline: '静谧深松墨绿配翡翠提亮，极低视疲劳的夜间沉浸色',
    taglineEn: 'Quiet deep pine-ink dark surface with emerald accents for low-fatigue nights',
    themeMode: 'dark',
    cornerRadius: 12,
    proseLineHeight: 1.68,
    sidebarAccents: true,
    canvasPattern: 'linen-weave',
    patternOpacity: 0.08,
    decorPack: 'botanical',
    counterpart: 'forest-velvet',
    ...buildSameHueLightVariant({
      shell: '#D8EAE0',
      sidebar: '#E1F0E7',
      canvas: '#F4FAF6',
      surface: '#ECF5F0',
      foreground: '#12241C',
      secondaryForeground: '#324E41',
      mutedForeground: '#5B786B',
      placeholder: '#88A396',
      codeForeground: '#15803D',
      primary: '#108A64',
      link: '#0F766E',
      bubbleBg: '#C9EAD7',
      bubbleBorder: '#64C295',
      codeBg: '#EFF6F2',
      blockquoteBorder: '#3CA37A',
      projects: ['#108A64', '#0EA5E9', '#D97706', '#7C3AED', '#E11D48'],
    }),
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

      secondary: '#17231F',
      muted: '#141F1B',
      sidebarSecondary: 'rgba(52, 211, 153, 0.16)',
      sidebarMuted: 'rgba(216, 243, 232, 0.06)',
      hoverWash: 'rgba(216, 243, 232, 0.075)',
      onyxFrame: '#20302A',
      onyxWell: '#121C19',
      onyxSelected: 'rgba(52, 211, 153, 0.18)',
      homeGlow: 'rgba(52, 211, 153, 0.07)',

      borderHairline: '#1F2F29',
      borderSubtle: '#2C423A',
      borderStrong: '#436257',
      scrim: 'rgba(4, 10, 8, 0.62)',

      bubbleBg: '#1F3A30',
      bubbleBorder: 'rgba(52, 211, 153, 0.56)',
      bubbleAccent: '#34D399',
      cardBg: '#15201C',

      codeBg: '#0C1310',
      tableRowHover: 'rgba(52, 211, 153, 0.06)',
      blockquoteBorder: '#4EB892',


      sidebarPalette: {
        navNew: '#34D399',
        navNewBg: 'rgba(52, 211, 153, 0.14)',
        navNewBorder: 'rgba(52, 211, 153, 0.30)',
        navAuto: '#FBBF24',
        navAutoBg: 'rgba(251, 191, 36, 0.12)',
        navCustom: '#C4B5FD',
        navCustomBg: 'rgba(196, 181, 253, 0.13)',
        navSearch: '#5EEAD4',
        navSettings: '#7DD3FC',
        pinned: '#FBBF24',
        pinnedBg: 'rgba(251, 191, 36, 0.12)',
        running: '#4ADE80',
        runningBg: 'rgba(74, 222, 128, 0.14)',
        projects: ['#34D399', '#38BDF8', '#FBBF24', '#C4B5FD', '#FB7185'],
      },

      syntax: {
        comment: '#7FA093',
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
      charts: ['#34D399', '#5EEAD4', '#38BDF8', '#C4B5FD', '#FB7185', '#FBBF24'],

      titleBarSymbol: '#D5E9E0',
      scrollbarThumb: 'rgba(216, 243, 232, 0.18)',
      scrollbarThumbHover: 'rgba(216, 243, 232, 0.34)',
    },
  },

  /* ============================================================================
     Four Seasons Collection — Restrained, editorial seasonal palettes
     ============================================================================ */

  'spring-sakura': {
    id: 'spring-sakura',
    group: 'season',
    seasonTag: '春',
    seasonTagEn: 'Spring',
    name: 'Spring Sakura',
    label: '春 · 樱雾初晴',
    tagline: '素雅樱白纸感画布配浅绯晨雾侧栏，佐以新芽语义绿代码，温润明朗不过甜',
    taglineEn: 'Blossom-white paper canvas with soft blush mist sidebar and fresh sprout-green code',
    themeMode: 'light',
    cornerRadius: 12,
    proseLineHeight: 1.68,
    sidebarAccents: true,
    canvasPattern: 'paper-grain',
    patternOpacity: 0.07,
    decorPack: 'spring-blossom',
    counterpart: 'spring-sakura',
    ...buildSameHueDarkVariant({
      shell: '#100C0E',
      sidebar: '#151013',
      canvas: '#1B1619',
      surface: '#251E22',
      elevated: '#2F262B',
      foreground: '#F5ECF0',
      secondaryForeground: '#D1C0C8',
      mutedForeground: '#A08B95',
      placeholder: '#705D66',
      codeForeground: '#86EFAC',
      primary: '#F28FB0',
      primaryForeground: '#260E18',
      link: '#F9B4CC',
      bubbleBg: '#382831',
      cardBg: '#221B1F',
      codeBg: '#141013',
      blockquoteBorder: '#E485A5',
      projects: ['#F28FB0', '#34D399', '#7DD3FC', '#FBBF24', '#C4B5FD'],
      syntax: { keyword: '#F9A8D4', function: '#F28FB0', property: '#93C5FD', variable: '#FCD34D' },
    }),
    swatches: {
      canvas: '#FFFBFD',
      sidebar: '#F8ECEF',
      surface: '#FCF3F5',
      accent: '#D45B7E',
      ink: '#261B20',
      code: '#15803D',
    },
    tokens: {
      shell: '#F2E2E7',
      sidebar: '#F8ECEF',
      canvas: '#FFFBFD',
      surface: '#FCF3F5',
      elevated: '#FFFFFF',

      foreground: '#261B20',
      secondaryForeground: '#513D45',
      mutedForeground: '#7D6670',
      placeholder: '#A9929C',

      codeForeground: '#15803D',
      codeInlineBg: 'rgba(21, 128, 61, 0.085)',
      codeInlineBorder: 'rgba(21, 128, 61, 0.20)',

      primary: '#D45B7E',
      primaryForeground: '#FFFFFF',
      primarySoft: 'rgba(212, 91, 126, 0.11)',
      primaryRing: 'rgba(212, 91, 126, 0.28)',
      link: '#BE466A',
      success: '#15803D',
      warning: '#C87612',
      error: '#DC2626',

      secondary: '#F5EEF0',
      muted: '#FAF4F6',
      sidebarSecondary: 'rgba(212, 91, 126, 0.12)',
      sidebarMuted: 'rgba(38, 27, 32, 0.05)',
      hoverWash: 'rgba(212, 91, 126, 0.07)',
      onyxFrame: '#EDE0E4',
      onyxWell: '#F8F2F4',
      onyxSelected: 'rgba(212, 91, 126, 0.13)',
      homeGlow: 'rgba(212, 91, 126, 0.06)',

      borderHairline: '#EFE2E6',
      borderSubtle: '#E2C8D0',
      borderStrong: '#C99FAD',
      scrim: 'rgba(38, 22, 29, 0.22)',

      bubbleBg: '#FAD8E4',
      bubbleBorder: '#E48FAD',
      bubbleAccent: '#D45B7E',
      cardBg: '#FFFFFF',

      codeBg: '#F8F4F6',
      tableRowHover: 'rgba(212, 91, 126, 0.045)',
      blockquoteBorder: '#D47B97',


      sidebarPalette: {
        navNew: '#D45B7E',
        navNewBg: 'rgba(212, 91, 126, 0.10)',
        navNewBorder: 'rgba(212, 91, 126, 0.28)',
        navAuto: '#D97706',
        navAutoBg: 'rgba(217, 119, 6, 0.09)',
        navCustom: '#8B5CF6',
        navCustomBg: 'rgba(139, 92, 246, 0.09)',
        navSearch: '#0EA5E9',
        navSettings: '#15803D',
        pinned: '#D45B7E',
        pinnedBg: 'rgba(212, 91, 126, 0.10)',
        running: '#15803D',
        runningBg: 'rgba(21, 128, 61, 0.10)',
        projects: ['#D45B7E', '#10B981', '#0EA5E9', '#D97706', '#8B5CF6'],
      },

      syntax: {
        comment: '#886E78',
        punctuation: '#634D56',
        property: '#0369A1',
        string: '#15803D',
        keyword: '#BE185D',
        function: '#7C3AED',
        variable: '#B45309',
        defaultFg: '#2E2026',
      },
      editor: {
        selection: 'rgba(212, 91, 126, 0.20)',
        commentSelection: 'rgba(212, 91, 126, 0.12)',
        diffInsertedLine: 'rgba(21, 128, 61, 0.11)',
        diffRemovedLine: 'rgba(220, 38, 38, 0.10)',
        diffInsertedText: 'rgba(21, 128, 61, 0.22)',
        diffRemovedText: 'rgba(220, 38, 38, 0.20)',
      },
      charts: ['#D45B7E', '#15803D', '#0EA5E9', '#8B5CF6', '#D97706', '#06B6D4'],

      titleBarSymbol: '#3B2830',
      scrollbarThumb: 'rgba(68, 26, 40, 0.17)',
      scrollbarThumbHover: 'rgba(68, 26, 40, 0.32)',
    },
  },

  'summer-breeze': {
    id: 'summer-breeze',
    group: 'season',
    seasonTag: '夏',
    seasonTagEn: 'Summer',
    name: 'Summer Breeze',
    label: '夏 · 晴岚薄荷',
    tagline: '清凉薄荷白画布配荷风浅碧侧栏与晴空链接，清爽透气、夏日降噪护眼',
    taglineEn: 'Cool mint-white canvas with breezy lotus-aqua sidebar and sky-blue links',
    themeMode: 'light',
    cornerRadius: 11,
    proseLineHeight: 1.66,
    sidebarAccents: true,
    canvasPattern: 'notebook-lines',
    patternOpacity: 0.07,
    decorPack: 'summer-ripple',
    counterpart: 'summer-breeze',
    ...buildSameHueDarkVariant({
      shell: '#09100E',
      sidebar: '#0D1513',
      canvas: '#111A18',
      surface: '#192623',
      elevated: '#21322E',
      foreground: '#E9F5F1',
      secondaryForeground: '#BBD4CC',
      mutedForeground: '#80A096',
      placeholder: '#56756C',
      codeForeground: '#86EFAC',
      primary: '#2DD4BF',
      primaryForeground: '#061C19',
      link: '#5EEAD4',
      bubbleBg: '#1F3B36',
      cardBg: '#15211E',
      codeBg: '#0C1412',
      blockquoteBorder: '#3CC9B5',
      projects: ['#2DD4BF', '#38BDF8', '#FBBF24', '#67E8F9', '#F472B6'],
      syntax: { property: '#5EEAD4', function: '#38BDF8', keyword: '#F9A8D4', variable: '#FDE047' },
    }),
    swatches: {
      canvas: '#F5FDF9',
      sidebar: '#DFF5EE',
      surface: '#ECF9F4',
      accent: '#129C76',
      ink: '#142621',
      code: '#15803D',
    },
    tokens: {
      shell: '#D3EFE6',
      sidebar: '#DFF5EE',
      canvas: '#F5FDF9',
      surface: '#ECF9F4',
      elevated: '#FFFFFF',

      foreground: '#142621',
      secondaryForeground: '#314F47',
      mutedForeground: '#597970',
      placeholder: '#87A59C',

      codeForeground: '#15803D',
      codeInlineBg: 'rgba(21, 128, 61, 0.085)',
      codeInlineBorder: 'rgba(21, 128, 61, 0.20)',

      primary: '#129C76',
      primaryForeground: '#FFFFFF',
      primarySoft: 'rgba(18, 156, 118, 0.12)',
      primaryRing: 'rgba(18, 156, 118, 0.28)',
      link: '#0284C7',
      success: '#15803D',
      warning: '#D97706',
      error: '#DC2626',

      secondary: '#ECF5F2',
      muted: '#F2F9F6',
      sidebarSecondary: 'rgba(18, 156, 118, 0.14)',
      sidebarMuted: 'rgba(20, 38, 33, 0.05)',
      hoverWash: 'rgba(18, 156, 118, 0.075)',
      onyxFrame: '#D2EAE1',
      onyxWell: '#EFF7F4',
      onyxSelected: 'rgba(18, 156, 118, 0.14)',
      homeGlow: 'rgba(18, 156, 118, 0.06)',

      borderHairline: '#D6ECE4',
      borderSubtle: '#B5DFD0',
      borderStrong: '#82C2AD',
      scrim: 'rgba(14, 34, 28, 0.22)',

      bubbleBg: '#C9F0E3',
      bubbleBorder: '#64C8A9',
      bubbleAccent: '#129C76',
      cardBg: '#FFFFFF',

      codeBg: '#F3F8F6',
      tableRowHover: 'rgba(18, 156, 118, 0.045)',
      blockquoteBorder: '#44B593',


      sidebarPalette: {
        navNew: '#129C76',
        navNewBg: 'rgba(18, 156, 118, 0.11)',
        navNewBorder: 'rgba(18, 156, 118, 0.28)',
        navAuto: '#D97706',
        navAutoBg: 'rgba(217, 119, 6, 0.09)',
        navCustom: '#0EA5E9',
        navCustomBg: 'rgba(14, 165, 233, 0.09)',
        navSearch: '#0891B2',
        navSettings: '#15803D',
        pinned: '#D97706',
        pinnedBg: 'rgba(217, 119, 6, 0.10)',
        running: '#15803D',
        runningBg: 'rgba(21, 128, 61, 0.10)',
        projects: ['#129C76', '#0EA5E9', '#F59E0B', '#06B6D4', '#EC4899'],
      },

      syntax: {
        comment: '#5E8075',
        punctuation: '#436459',
        property: '#0284C7',
        string: '#15803D',
        keyword: '#BE123C',
        function: '#6D28D9',
        variable: '#B45309',
        defaultFg: '#193029',
      },
      editor: {
        selection: 'rgba(20, 184, 138, 0.22)',
        commentSelection: 'rgba(20, 184, 138, 0.13)',
        diffInsertedLine: 'rgba(21, 128, 61, 0.11)',
        diffRemovedLine: 'rgba(220, 38, 38, 0.10)',
        diffInsertedText: 'rgba(21, 128, 61, 0.22)',
        diffRemovedText: 'rgba(220, 38, 38, 0.20)',
      },
      charts: ['#129C76', '#0EA5E9', '#15803D', '#F59E0B', '#8B5CF6', '#F43F5E'],

      titleBarSymbol: '#1A3830',
      scrollbarThumb: 'rgba(14, 72, 56, 0.17)',
      scrollbarThumbHover: 'rgba(14, 72, 56, 0.32)',
    },
  },

  'autumn-maple': {
    id: 'autumn-maple',
    group: 'season',
    seasonTag: '秋',
    seasonTagEn: 'Autumn',
    name: 'Autumn Maple',
    label: '秋 · 银杏霜枫',
    tagline: '温煦银杏笺白画布配秋麦暖金侧栏，枫珀点睛、松针绿代码，沉静如秋日书斋',
    taglineEn: 'Warm ginkgo-paper canvas with golden wheat sidebar, amber maple & pine-green code',
    themeMode: 'light',
    cornerRadius: 12,
    proseLineHeight: 1.68,
    sidebarAccents: true,
    canvasPattern: 'margin-folio',
    patternOpacity: 0.09,
    decorPack: 'autumn-leaf',
    counterpart: 'autumn-maple',
    ...buildSameHueDarkVariant({
      shell: '#110D09',
      sidebar: '#16110C',
      canvas: '#1C1712',
      surface: '#272019',
      elevated: '#31281F',
      foreground: '#F5EFE6',
      secondaryForeground: '#D2C4B2',
      mutedForeground: '#A3907B',
      placeholder: '#736250',
      codeForeground: '#86EFAC',
      primary: '#F59E42',
      primaryForeground: '#241405',
      link: '#FBBF6E',
      bubbleBg: '#3A2D1F',
      cardBg: '#231C16',
      codeBg: '#14100C',
      blockquoteBorder: '#E5943B',
      projects: ['#F59E42', '#FB7185', '#4ADE80', '#FBBF24', '#7DD3FC'],
      syntax: { keyword: '#FB923C', function: '#F59E42', variable: '#FDE047', property: '#7DD3FC' },
    }),
    swatches: {
      canvas: '#FCF8F0',
      sidebar: '#F5E9D3',
      surface: '#F9F2E4',
      accent: '#C26410',
      ink: '#261C12',
      code: '#166534',
    },
    tokens: {
      shell: '#EDE0C7',
      sidebar: '#F5E9D3',
      canvas: '#FCF8F0',
      surface: '#F9F2E4',
      elevated: '#FFFFFF',

      foreground: '#261C12',
      secondaryForeground: '#534130',
      mutedForeground: '#826C57',
      placeholder: '#AC9680',

      codeForeground: '#166534',
      codeInlineBg: 'rgba(22, 101, 52, 0.085)',
      codeInlineBorder: 'rgba(22, 101, 52, 0.20)',

      primary: '#C26410',
      primaryForeground: '#FFFFFF',
      primarySoft: 'rgba(194, 100, 16, 0.11)',
      primaryRing: 'rgba(194, 100, 16, 0.28)',
      link: '#B45309',
      success: '#15803D',
      warning: '#B45309',
      error: '#C22A2A',

      secondary: '#F3EDE3',
      muted: '#F8F3EB',
      sidebarSecondary: 'rgba(194, 100, 16, 0.13)',
      sidebarMuted: 'rgba(38, 28, 18, 0.055)',
      hoverWash: 'rgba(194, 100, 16, 0.07)',
      onyxFrame: '#E8DEC9',
      onyxWell: '#F6F1E7',
      onyxSelected: 'rgba(194, 100, 16, 0.14)',
      homeGlow: 'rgba(217, 119, 6, 0.06)',

      borderHairline: '#EBDFC9',
      borderSubtle: '#DCC5A0',
      borderStrong: '#BE9F70',
      scrim: 'rgba(38, 26, 14, 0.24)',

      bubbleBg: '#F7E0B5',
      bubbleBorder: '#DC9F4B',
      bubbleAccent: '#C26410',
      cardBg: '#FFFFFF',

      codeBg: '#F7F3EB',
      tableRowHover: 'rgba(194, 100, 16, 0.045)',
      blockquoteBorder: '#CE8532',


      sidebarPalette: {
        navNew: '#C26410',
        navNewBg: 'rgba(194, 100, 16, 0.11)',
        navNewBorder: 'rgba(194, 100, 16, 0.28)',
        navAuto: '#D97706',
        navAutoBg: 'rgba(217, 119, 6, 0.09)',
        navCustom: '#B9382C',
        navCustomBg: 'rgba(185, 56, 44, 0.09)',
        navSearch: '#0E7490',
        navSettings: '#166534',
        pinned: '#C26410',
        pinnedBg: 'rgba(194, 100, 16, 0.11)',
        running: '#15803D',
        runningBg: 'rgba(21, 128, 61, 0.10)',
        projects: ['#C26410', '#B9382C', '#166534', '#D97706', '#0E7490'],
      },

      syntax: {
        comment: '#8A735B',
        punctuation: '#634E3A',
        property: '#9A3412',
        string: '#166534',
        keyword: '#B91C1C',
        function: '#7C3AED',
        variable: '#0369A1',
        defaultFg: '#2E2216',
      },
      editor: {
        selection: 'rgba(217, 119, 6, 0.21)',
        commentSelection: 'rgba(217, 119, 6, 0.13)',
        diffInsertedLine: 'rgba(21, 128, 61, 0.11)',
        diffRemovedLine: 'rgba(194, 42, 42, 0.10)',
        diffInsertedText: 'rgba(21, 128, 61, 0.22)',
        diffRemovedText: 'rgba(194, 42, 42, 0.20)',
      },
      charts: ['#C26410', '#B9382C', '#166534', '#D97706', '#0E7490', '#7C3AED'],

      titleBarSymbol: '#3B2B1C',
      scrollbarThumb: 'rgba(62, 40, 14, 0.17)',
      scrollbarThumbHover: 'rgba(62, 40, 14, 0.32)',
    },
  },

  'winter-frost': {
    id: 'winter-frost',
    group: 'season',
    seasonTag: '冬',
    seasonTagEn: 'Winter',
    name: 'Winter Frost',
    label: '冬 · 初雪冰蓝',
    tagline: '素净初雪白画布配霜银浅蓝侧栏与清冽冰蓝点缀，零深蓝压抑、静谧通透',
    taglineEn: 'Crisp snow-white canvas with frost-silver ice-blue sidebar, calm and luminous',
    themeMode: 'light',
    cornerRadius: 11,
    proseLineHeight: 1.66,
    sidebarAccents: true,
    canvasPattern: 'soft-grid',
    patternOpacity: 0.06,
    decorPack: 'winter-frost',
    counterpart: 'winter-frost',
    ...buildSameHueDarkVariant({
      shell: '#0E1013',
      sidebar: '#121518',
      canvas: '#16181B',
      surface: '#202328',
      elevated: '#282C32',
      foreground: '#EFF3F8',
      secondaryForeground: '#C4CDD8',
      mutedForeground: '#8D9AA8',
      placeholder: '#606D7A',
      codeForeground: '#6EE7B7',
      primary: '#60B4FF',
      primaryForeground: '#081826',
      link: '#93CEFF',
      bubbleBg: '#2B2E34',
      cardBg: '#1C1F24',
      codeBg: '#111317',
      blockquoteBorder: '#6BAFF0',
      projects: ['#60B4FF', '#38BDF8', '#4ADE80', '#C4B5FD', '#F472B6'],
      syntax: { property: '#93CEFF', function: '#60B4FF', keyword: '#F9A8D4', variable: '#FCD34D' },
    }),
    swatches: {
      canvas: '#F9FBFD',
      sidebar: '#E7F0F8',
      surface: '#F1F6FC',
      accent: '#2F8FE3',
      ink: '#1A242F',
      code: '#157A4A',
    },
    tokens: {
      shell: '#DDE9F5',
      sidebar: '#E7F0F8',
      canvas: '#F9FBFD',
      surface: '#F1F6FC',
      elevated: '#FFFFFF',

      foreground: '#1A242F',
      secondaryForeground: '#3A4C5E',
      mutedForeground: '#61768A',
      placeholder: '#90A4B7',

      codeForeground: '#157A4A',
      codeInlineBg: 'rgba(21, 122, 74, 0.085)',
      codeInlineBorder: 'rgba(21, 122, 74, 0.20)',

      primary: '#2F8FE3',
      primaryForeground: '#FFFFFF',
      primarySoft: 'rgba(47, 143, 227, 0.11)',
      primaryRing: 'rgba(47, 143, 227, 0.28)',
      link: '#2579C8',
      success: '#157A4A',
      warning: '#D97706',
      error: '#DC2626',

      secondary: '#EFF4F8',
      muted: '#F5F8FB',
      sidebarSecondary: 'rgba(47, 143, 227, 0.13)',
      sidebarMuted: 'rgba(26, 36, 47, 0.05)',
      hoverWash: 'rgba(47, 143, 227, 0.075)',
      onyxFrame: '#DAE6F2',
      onyxWell: '#F2F6FA',
      onyxSelected: 'rgba(47, 143, 227, 0.14)',
      homeGlow: 'rgba(96, 165, 250, 0.07)',

      borderHairline: '#DFE9F3',
      borderSubtle: '#C4D9EC',
      borderStrong: '#93B9DF',
      scrim: 'rgba(20, 32, 46, 0.22)',

      bubbleBg: '#D2E8FC',
      bubbleBorder: '#7BB8EE',
      bubbleAccent: '#2F8FE3',
      cardBg: '#FFFFFF',

      codeBg: '#F4F7FA',
      tableRowHover: 'rgba(47, 143, 227, 0.045)',
      blockquoteBorder: '#6BA7DE',


      sidebarPalette: {
        navNew: '#2F8FE3',
        navNewBg: 'rgba(47, 143, 227, 0.10)',
        navNewBorder: 'rgba(47, 143, 227, 0.27)',
        navAuto: '#D97706',
        navAutoBg: 'rgba(217, 119, 6, 0.09)',
        navCustom: '#7C3AED',
        navCustomBg: 'rgba(124, 58, 237, 0.09)',
        navSearch: '#0EA5E9',
        navSettings: '#157A4A',
        pinned: '#D97706',
        pinnedBg: 'rgba(217, 119, 6, 0.10)',
        running: '#157A4A',
        runningBg: 'rgba(21, 122, 74, 0.10)',
        projects: ['#2F8FE3', '#38BDF8', '#157A4A', '#8B5CF6', '#EC4899'],
      },

      syntax: {
        comment: '#687E93',
        punctuation: '#4B6175',
        property: '#0284C7',
        string: '#157A4A',
        keyword: '#C81E4A',
        function: '#6D28D9',
        variable: '#B45309',
        defaultFg: '#1F2C38',
      },
      editor: {
        selection: 'rgba(96, 165, 250, 0.23)',
        commentSelection: 'rgba(96, 165, 250, 0.14)',
        diffInsertedLine: 'rgba(21, 122, 74, 0.11)',
        diffRemovedLine: 'rgba(220, 38, 38, 0.10)',
        diffInsertedText: 'rgba(21, 122, 74, 0.22)',
        diffRemovedText: 'rgba(220, 38, 38, 0.20)',
      },
      charts: ['#2F8FE3', '#38BDF8', '#157A4A', '#8B5CF6', '#EC4899', '#D97706'],

      titleBarSymbol: '#223344',
      scrollbarThumb: 'rgba(20, 52, 84, 0.16)',
      scrollbarThumbHover: 'rgba(20, 52, 84, 0.30)',
    },
  },

  /* ============================================================================
     Collector Edition — Warm Manuscript (Warm Ivory Daylight + Candlelight Night)
     Warm hand-made paper, terracotta seal-ink accents, light sky-blue highlights,
     generous reading rhythm. ZERO dark blue in both modes.
     ============================================================================ */

  'warm-manuscript': {
    id: 'warm-manuscript',
    group: 'special',
    badgeTag: '手稿 · 昼夜双态',
    badgeTagEn: 'Manuscript · Dual',
    glyph: 'quill',
    name: 'Warm Manuscript',
    label: '暖光手稿',
    tagline: '暖象牙手稿纸配陶土墨韵与天青浅蓝点睛，宽行距耐读；切深色自动转为烛光夜读',
    taglineEn: 'Warm ivory manuscript paper with terracotta & sky-blue ink; switches to candlelight dark',
    themeMode: 'light',
    cornerRadius: 12,
    proseLineHeight: 1.72,
    sidebarAccents: true,
    canvasPattern: 'paper-grain',
    patternOpacity: 0.07,
    decorPack: 'ink-quill',
    counterpart: 'warm-manuscript',
    swatches: {
      canvas: '#FAF9F5',
      sidebar: '#F3F0E8',
      surface: '#FFFFFF',
      accent: '#C0603C',
      star: '#5AA9E0',
      ink: '#2A2722',
      code: '#1F7A47',
    },
    darkSwatches: {
      canvas: '#1E1D1A',
      sidebar: '#181715',
      surface: '#24221F',
      accent: '#E38B67',
      star: '#8CCBF2',
      ink: '#EEEAE1',
      code: '#8BD5A8',
    },
    tokens: {
      shell: '#EEEBE3',
      sidebar: '#F3F0E8',
      canvas: '#FAF9F5',
      surface: '#F4F2EB',
      elevated: '#FFFFFF',

      foreground: '#2A2722',
      secondaryForeground: '#4F4A42',
      mutedForeground: '#746D63',
      placeholder: '#A39C91',

      codeForeground: '#1F7A47',
      codeInlineBg: 'rgba(31, 122, 71, 0.075)',
      codeInlineBorder: 'rgba(31, 122, 71, 0.19)',

      primary: '#C0603C',
      primaryForeground: '#FFFFFF',
      primarySoft: 'rgba(192, 96, 60, 0.10)',
      primaryRing: 'rgba(192, 96, 60, 0.26)',
      secondaryAccent: '#5AA9E0',
      listMarker: '#C0603C',
      link: '#B5532F',
      success: '#1F7A47',
      warning: '#A86C14',
      error: '#C93A3A',

      secondary: '#F1EEE6',
      muted: '#F5F3ED',
      sidebarSecondary: 'rgba(90, 169, 224, 0.17)',
      sidebarMuted: 'rgba(42, 39, 34, 0.05)',
      hoverWash: 'rgba(42, 39, 34, 0.045)',
      onyxFrame: '#E6E1D6',
      onyxWell: '#F2EFE8',
      onyxSelected: 'rgba(90, 169, 224, 0.16)',
      homeGlow: 'rgba(192, 96, 60, 0.05)',

      borderHairline: '#E8E3D8',
      borderSubtle: '#DCD5C7',
      borderStrong: '#C2B8A6',
      scrim: 'rgba(30, 26, 20, 0.24)',

      bubbleBg: '#D3EAFD',
      chromeGlassBg: '#F3EFE6',
      bubbleBorder: '#6FB5E6',
      bubbleAccent: '#489CD8',
      cardBg: '#FFFFFF',

      codeBg: '#F4F1EA',
      tableRowHover: 'rgba(90, 169, 224, 0.06)',
      blockquoteBorder: '#D48A6A',


      sidebarPalette: {
        navNew: '#C0603C',
        navNewBg: 'rgba(192, 96, 60, 0.10)',
        navNewBorder: 'rgba(192, 96, 60, 0.26)',
        navAuto: '#3589C4',
        navAutoBg: 'rgba(90, 169, 224, 0.13)',
        navCustom: '#8B6BB8',
        navCustomBg: 'rgba(139, 107, 184, 0.10)',
        navSearch: '#3589C4',
        navSettings: '#1F7A47',
        pinned: '#A86C14',
        pinnedBg: 'rgba(168, 108, 20, 0.10)',
        running: '#1F7A47',
        runningBg: 'rgba(31, 122, 71, 0.10)',
        projects: ['#C0603C', '#3589C4', '#1F7A47', '#A86C14', '#8B6BB8'],
      },

      syntax: {
        comment: '#8F877B',
        punctuation: '#6B6459',
        property: '#7A5BA8',
        string: '#1F7A47',
        keyword: '#B4532F',
        function: '#2F80BD',
        variable: '#A86C14',
        defaultFg: '#2E2A24',
      },
      editor: {
        selection: 'rgba(90, 169, 224, 0.24)',
        commentSelection: 'rgba(192, 96, 60, 0.12)',
        diffInsertedLine: 'rgba(31, 122, 71, 0.10)',
        diffRemovedLine: 'rgba(201, 58, 58, 0.09)',
        diffInsertedText: 'rgba(31, 122, 71, 0.21)',
        diffRemovedText: 'rgba(201, 58, 58, 0.19)',
      },
      charts: ['#C0603C', '#5AA9E0', '#1F7A47', '#A86C14', '#8B6BB8', '#D97A9A'],

      titleBarSymbol: '#3A352D',
      scrollbarThumb: 'rgba(60, 45, 30, 0.16)',
      scrollbarThumbHover: 'rgba(60, 45, 30, 0.30)',
    },
    darkTokens: {
      shell: '#131210',
      sidebar: '#181715',
      canvas: '#1E1D1A',
      surface: '#262420',
      elevated: '#2D2B26',

      foreground: '#EEEAE1',
      secondaryForeground: '#CBC5B9',
      mutedForeground: '#9C968A',
      placeholder: '#6F695F',

      codeForeground: '#8BD5A8',
      codeInlineBg: 'rgba(139, 213, 168, 0.105)',
      codeInlineBorder: 'rgba(139, 213, 168, 0.23)',

      primary: '#E38B67',
      primaryForeground: '#22140D',
      primarySoft: 'rgba(227, 139, 103, 0.15)',
      primaryRing: 'rgba(227, 139, 103, 0.34)',
      secondaryAccent: '#8CCBF2',
      listMarker: '#E38B67',
      link: '#F0A88A',
      success: '#7FD19B',
      warning: '#E9BC62',
      error: '#F28B82',

      secondary: '#23221E',
      muted: '#201F1B',
      sidebarSecondary: 'rgba(140, 203, 242, 0.15)',
      sidebarMuted: 'rgba(255, 250, 240, 0.05)',
      hoverWash: 'rgba(255, 250, 240, 0.06)',
      onyxFrame: '#2C2A25',
      onyxWell: '#1A1916',
      onyxSelected: 'rgba(140, 203, 242, 0.15)',
      homeGlow: 'rgba(227, 139, 103, 0.05)',

      borderHairline: '#2A2824',
      borderSubtle: '#36332D',
      borderStrong: '#4E4A42',
      scrim: 'rgba(0, 0, 0, 0.62)',

      bubbleBg: '#362C25',
      bubbleBorder: 'rgba(227, 139, 103, 0.58)',
      bubbleAccent: '#E38B67',
      cardBg: '#21201C',

      codeBg: '#151412',
      tableRowHover: 'rgba(140, 203, 242, 0.06)',
      blockquoteBorder: '#C47B5B',


      sidebarPalette: {
        navNew: '#E38B67',
        navNewBg: 'rgba(227, 139, 103, 0.14)',
        navNewBorder: 'rgba(227, 139, 103, 0.30)',
        navAuto: '#8CCBF2',
        navAutoBg: 'rgba(140, 203, 242, 0.13)',
        navCustom: '#C9B3EC',
        navCustomBg: 'rgba(201, 179, 236, 0.12)',
        navSearch: '#8CCBF2',
        navSettings: '#8BD5A8',
        pinned: '#E9BC62',
        pinnedBg: 'rgba(233, 188, 98, 0.12)',
        running: '#7FD19B',
        runningBg: 'rgba(127, 209, 155, 0.13)',
        projects: ['#E38B67', '#8CCBF2', '#8BD5A8', '#E9BC62', '#C9B3EC'],
      },

      syntax: {
        comment: '#9A9284',
        punctuation: '#ABA498',
        property: '#C9B3EC',
        string: '#8BD5A8',
        keyword: '#F0A88A',
        function: '#8CCBF2',
        variable: '#E9BC62',
        defaultFg: '#E8E3D9',
      },
      editor: {
        selection: 'rgba(140, 203, 242, 0.22)',
        commentSelection: 'rgba(227, 139, 103, 0.15)',
        diffInsertedLine: 'rgba(127, 209, 155, 0.12)',
        diffRemovedLine: 'rgba(242, 139, 130, 0.13)',
        diffInsertedText: 'rgba(127, 209, 155, 0.24)',
        diffRemovedText: 'rgba(242, 139, 130, 0.24)',
      },
      charts: ['#E38B67', '#8CCBF2', '#8BD5A8', '#E9BC62', '#C9B3EC', '#F2A7C0'],

      titleBarSymbol: '#E8E3D9',
      scrollbarThumb: 'rgba(255, 250, 240, 0.16)',
      scrollbarThumbHover: 'rgba(255, 250, 240, 0.32)',
    },
  },

  /* ============================================================================
     Special Edition — Stellar Cosmos (Pure Obsidian Night + Starlight Stone Day,
     Champagne Star-Gold & Crisp Starlight Silver, ZERO blue tint)
     ============================================================================ */

  'stellar-cosmos': {
    id: 'stellar-cosmos',
    group: 'special',
    badgeTag: '星辰 · 昼夜双态',
    badgeTagEn: 'Stellar · Dual',
    name: 'Stellar Cosmos',
    label: '星辰曜夜',
    tagline: '纯黑曜石夜空配香槟星金与微银星芒，零蓝偏；浅色为曜石星辉纸面',
    taglineEn: 'Pure obsidian night with champagne star-gold & silver starlight; warm starlight-stone day',
    themeMode: 'dark',
    cornerRadius: 11,
    proseLineHeight: 1.66,
    sidebarAccents: true,
    canvasPattern: 'paper-grain',
    patternOpacity: 0.06,
    decorPack: 'stellar-astrolabe',
    counterpart: 'stellar-cosmos',
    swatches: {
      canvas: '#131316',
      sidebar: '#0C0C0E',
      surface: '#1C1C20',
      accent: '#E9C46A',
      star: '#F5D98E',
      ink: '#F3F2EE',
      code: '#6EE7B7',
    },
    lightSwatches: {
      canvas: '#F6F5F1',
      sidebar: '#EAE8E1',
      surface: '#EFEDE7',
      accent: '#8F6610',
      star: '#C99624',
      ink: '#1C1B19',
      code: '#15803D',
    },
    tokens: {
      shell: '#09090B',
      sidebar: '#0C0C0E',
      canvas: '#131316',
      surface: '#1C1C20',
      elevated: '#242429',

      foreground: '#F3F2EE',
      secondaryForeground: '#CCCAC4',
      mutedForeground: '#94928B',
      placeholder: '#66645F',

      codeForeground: '#6EE7B7',
      codeInlineBg: 'rgba(110, 231, 183, 0.11)',
      codeInlineBorder: 'rgba(110, 231, 183, 0.24)',

      primary: '#E9C46A',
      primaryForeground: '#181308',
      primarySoft: 'rgba(233, 196, 106, 0.14)',
      primaryRing: 'rgba(233, 196, 106, 0.34)',
      link: '#F5D98E',
      success: '#4ADE80',
      warning: '#F4CB72',
      error: '#FB7185',

      secondary: '#1C1C21',
      muted: '#18181C',
      sidebarSecondary: 'rgba(233, 196, 106, 0.14)',
      sidebarMuted: 'rgba(255, 255, 255, 0.05)',
      hoverWash: 'rgba(255, 255, 255, 0.07)',
      onyxFrame: '#26262C',
      onyxWell: '#141417',
      onyxSelected: 'rgba(233, 196, 106, 0.16)',
      homeGlow: 'rgba(233, 196, 106, 0.06)',

      borderHairline: '#232329',
      borderSubtle: '#313139',
      borderStrong: '#4A4A54',
      scrim: 'rgba(0, 0, 0, 0.66)',

      bubbleBg: '#2A2825',
      bubbleBorder: 'rgba(233, 196, 106, 0.54)',
      bubbleAccent: '#E9C46A',
      cardBg: '#18181C',

      codeBg: '#0D0D10',
      tableRowHover: 'rgba(233, 196, 106, 0.06)',
      blockquoteBorder: '#DFB760',


      sidebarPalette: {
        navNew: '#E9C46A',
        navNewBg: 'rgba(233, 196, 106, 0.13)',
        navNewBorder: 'rgba(233, 196, 106, 0.30)',
        navAuto: '#F4CB72',
        navAutoBg: 'rgba(244, 203, 114, 0.12)',
        navCustom: '#D8B4FE',
        navCustomBg: 'rgba(216, 180, 254, 0.12)',
        navSearch: '#DCDAD3',
        navSettings: '#6EE7B7',
        pinned: '#F4CB72',
        pinnedBg: 'rgba(244, 203, 114, 0.12)',
        running: '#4ADE80',
        runningBg: 'rgba(74, 222, 128, 0.13)',
        projects: ['#E9C46A', '#D4D4DC', '#6EE7B7', '#D8B4FE', '#FDA4AF'],
      },

      syntax: {
        comment: '#8E8E9E',
        punctuation: '#A5A5B2',
        property: '#E5DFCE',
        string: '#6EE7B7',
        keyword: '#F5B7D6',
        function: '#E9C46A',
        variable: '#F5D98E',
        defaultFg: '#ECEBE6',
      },
      editor: {
        selection: 'rgba(233, 196, 106, 0.24)',
        commentSelection: 'rgba(233, 196, 106, 0.14)',
        diffInsertedLine: 'rgba(74, 222, 128, 0.13)',
        diffRemovedLine: 'rgba(251, 113, 133, 0.14)',
        diffInsertedText: 'rgba(74, 222, 128, 0.25)',
        diffRemovedText: 'rgba(251, 113, 133, 0.25)',
      },
      charts: ['#E9C46A', '#D4D4DC', '#6EE7B7', '#D8B4FE', '#FDA4AF', '#F5D98E'],

      titleBarSymbol: '#ECEBE6',
      scrollbarThumb: 'rgba(255, 255, 255, 0.16)',
      scrollbarThumbHover: 'rgba(255, 255, 255, 0.32)',
    },
    lightTokens: {
      shell: '#E2DFD7',
      sidebar: '#EAE8E1',
      canvas: '#F6F5F1',
      surface: '#EFEDE7',
      elevated: '#FFFFFF',
      chromeGlassBg: '#E7E4DC',

      foreground: '#1C1B19',
      secondaryForeground: '#44413B',
      mutedForeground: '#6E6960',
      placeholder: '#99948A',

      codeForeground: '#15803D',
      codeInlineBg: 'rgba(21, 128, 61, 0.085)',
      codeInlineBorder: 'rgba(21, 128, 61, 0.20)',

      primary: '#8F6610',
      primaryForeground: '#FFFFFF',
      primarySoft: 'rgba(143, 102, 16, 0.11)',
      primaryRing: 'rgba(143, 102, 16, 0.28)',
      link: '#825B0D',
      success: '#15803D',
      warning: '#B88414',
      error: '#DC2626',

      secondary: '#ECEAE3',
      muted: '#F1EFEA',
      sidebarSecondary: 'rgba(143, 102, 16, 0.13)',
      sidebarMuted: 'rgba(28, 27, 25, 0.05)',
      hoverWash: 'rgba(143, 102, 16, 0.075)',
      onyxFrame: '#DFDDD5',
      onyxWell: '#F1EFE9',
      onyxSelected: 'rgba(143, 102, 16, 0.14)',
      homeGlow: 'rgba(184, 132, 20, 0.06)',

      borderHairline: '#E3E0D7',
      borderSubtle: '#CFCBBF',
      borderStrong: '#ACA697',
      scrim: 'rgba(28, 26, 22, 0.22)',

      bubbleBg: '#E3DCC9',
      bubbleBorder: '#C7A95F',
      bubbleAccent: '#B58924',
      cardBg: '#FFFFFF',

      codeBg: '#F0EEE8',
      tableRowHover: 'rgba(143, 102, 16, 0.045)',
      blockquoteBorder: '#B88928',


      sidebarPalette: {
        navNew: '#8F6610',
        navNewBg: 'rgba(143, 102, 16, 0.10)',
        navNewBorder: 'rgba(143, 102, 16, 0.27)',
        navAuto: '#B88414',
        navAutoBg: 'rgba(184, 132, 20, 0.10)',
        navCustom: '#7C3AED',
        navCustomBg: 'rgba(124, 58, 237, 0.09)',
        navSearch: '#57534E',
        navSettings: '#15803D',
        pinned: '#B88414',
        pinnedBg: 'rgba(184, 132, 20, 0.10)',
        running: '#15803D',
        runningBg: 'rgba(21, 128, 61, 0.10)',
        projects: ['#8F6610', '#52525B', '#15803D', '#7C3AED', '#BE185D'],
      },

      syntax: {
        comment: '#78736A',
        punctuation: '#57534B',
        property: '#8F6610',
        string: '#15803D',
        keyword: '#BE185D',
        function: '#6D28D9',
        variable: '#B45309',
        defaultFg: '#24221F',
      },
      editor: {
        selection: 'rgba(184, 132, 20, 0.22)',
        commentSelection: 'rgba(143, 102, 16, 0.13)',
        diffInsertedLine: 'rgba(21, 128, 61, 0.11)',
        diffRemovedLine: 'rgba(220, 38, 38, 0.10)',
        diffInsertedText: 'rgba(21, 128, 61, 0.22)',
        diffRemovedText: 'rgba(220, 38, 38, 0.20)',
      },
      charts: ['#8F6610', '#52525B', '#15803D', '#7C3AED', '#BE185D', '#B45309'],

      titleBarSymbol: '#262420',
      scrollbarThumb: 'rgba(42, 38, 30, 0.16)',
      scrollbarThumbHover: 'rgba(42, 38, 30, 0.30)',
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

export function pickContrastInk(bgHex, darkInk = '#162028', lightInk = '#FFFFFF') {
  return contrastRatio(bgHex, lightInk) >= contrastRatio(bgHex, darkInk) ? lightInk : darkInk;
}

function getPresetBaseTokens(preset, targetDark) {
  if (!preset) return THEME_PRESETS[DEFAULT_PRESET_ID].tokens;
  if (!targetDark && preset.lightTokens) return preset.lightTokens;
  if (targetDark && preset.darkTokens) return preset.darkTokens;
  return preset.tokens;
}

export function resolveCounterpartPresetId(presetId, targetDark) {
  const preset = THEME_PRESETS[presetId] || THEME_PRESETS[DEFAULT_PRESET_ID];
  const isPresetDark = preset.themeMode === 'dark';
  if (Boolean(targetDark) === isPresetDark) return preset.id;
  if (!targetDark && preset.lightTokens) return preset.id;
  if (targetDark && preset.darkTokens) return preset.id;
  if (preset.counterpart && THEME_PRESETS[preset.counterpart]) {
    return preset.counterpart;
  }
  return targetDark ? 'graphite-ink' : 'sky-breeze';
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
    const resolvedDark = typeof targetDark === 'boolean' ? targetDark : preset.themeMode === 'dark';
    const base = THEME_PRESETS[resolveCounterpartPresetId(preset.id, resolvedDark)] || preset;
    return {
      dark: resolvedDark,
      tokens: getPresetBaseTokens(base, resolvedDark),
    };
  }

  const dark = customCanvas
    ? isHexDark(customCanvas)
    : typeof targetDark === 'boolean'
      ? targetDark
      : preset.themeMode === 'dark';

  const base = THEME_PRESETS[resolveCounterpartPresetId(preset.id, dark)] || preset;
  const bt = getPresetBaseTokens(base, dark);

  const canvas = customCanvas || bt.canvas;
  const sidebar = customSidebar || (customCanvas ? mixHex(canvas, dark ? '#000000' : '#DCE9F5', dark ? 0.74 : 0.88) : bt.sidebar);
  const surface = customSurface || (customCanvas ? mixHex(canvas, '#FFFFFF', dark ? 0.93 : 0.35) : bt.surface);
  const accent = customAccent || bt.primary;

  const autoLightFg = mixHex('#172530', canvas, 0.94);
  const autoDarkFg = mixHex('#F2F2F4', canvas, 0.94);
  let autoFg = dark ? autoDarkFg : autoLightFg;
  if (customCanvas && contrastRatio(autoFg, canvas) < 4.5) {
    const pureCandidate = pickContrastInk(canvas, '#000000', '#FFFFFF');
    if (contrastRatio(pureCandidate, canvas) > contrastRatio(autoFg, canvas)) {
      autoFg = pureCandidate;
    }
  }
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

  const codeForeground = customCode || bt.codeForeground || (dark ? '#6EE7B7' : '#15803D');
  const primaryForeground = pickContrastInk(accent, '#081A24', '#FFFFFF');
  const link = customAccent
    ? (dark ? mixHex(accent, '#FFFFFF', 0.80) : mixHex(accent, '#000000', 0.84))
    : bt.link;

  const shell = mixHex(sidebar, dark ? '#000000' : '#CFE3F4', dark ? 0.84 : 0.90);
  const elevated = mixHex(surface, '#FFFFFF', dark ? 0.94 : 0.40);
  const titleBgHex = mixHex(sidebar, canvas, 0.82);
  const bubbleBg = customSurface || customAccent || customCanvas
    ? (dark
      ? mixHex(surface, '#FFFFFF', 0.90)
      : mixHex(accent, surface, 0.19))
    : bt.bubbleBg;
  const bubbleBorder = customSurface || customAccent || customCanvas
    ? (dark ? rgba(accent, 0.56) : mixHex(accent, surface, 0.46))
    : bt.bubbleBorder;
  const bubbleAccent = customAccent ? accent : (bt.bubbleAccent || accent);

  const borderBase = dark ? '#FFFFFF' : '#172530';
  const borderHairline = customCanvas || customSurface
    ? mixHex(borderBase, canvas, 0.11)
    : bt.borderHairline;
  const borderSubtle = customCanvas || customSurface
    ? mixHex(borderBase, canvas, 0.17)
    : bt.borderSubtle;
  const borderStrong = customCanvas || customSurface
    ? mixHex(borderBase, canvas, dark ? 0.28 : 0.30)
    : bt.borderStrong;

  const codeBg = customCanvas
    ? mixHex(canvas, dark ? '#000000' : '#DCE9F5', dark ? 0.78 : 0.88)
    : bt.codeBg;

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
      customSidebarTint: customSidebar || '',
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
      primarySoft: rgba(accent, dark ? 0.16 : 0.11),
      primaryRing: rgba(accent, dark ? 0.34 : 0.28),
      link,
      secondary: customCanvas ? mixHex(foreground, canvas, 0.08) : bt.secondary,
      muted: customCanvas ? mixHex(foreground, canvas, 0.05) : bt.muted,
      sidebarSecondary: rgba(accent, dark ? 0.16 : 0.12),
      sidebarMuted: rgba(foreground, 0.055),
      hoverWash: rgba(foreground, 0.065),
      onyxFrame: borderHairline,
      onyxWell: mixHex(foreground, canvas, 0.05),
      onyxSelected: rgba(accent, dark ? 0.17 : 0.13),
      homeGlow: rgba(accent, 0.06),
      borderHairline,
      borderSubtle,
      borderStrong,
      bubbleBg,
      bubbleBorder,
      bubbleAccent,
      cardBg: customSurface ? surface : (dark ? mixHex(canvas, surface, 0.55) : '#FFFFFF'),
      codeBg,
      tableRowHover: rgba(accent, dark ? 0.065 : 0.045),
      blockquoteBorder: accent,
      sidebarPalette: {
        ...sp,
        navNew: accent,
        navNewBg: rgba(accent, dark ? 0.14 : 0.10),
        navNewBorder: rgba(accent, dark ? 0.30 : 0.26),
        projects: nextProjects,
      },
      syntax: {
        ...bt.syntax,
        string: customCode || bt.syntax.string,
        defaultFg: customFg || customCanvas ? mixHex(foreground, canvas, 0.90) : bt.syntax.defaultFg,
      },
      editor: {
        ...bt.editor,
        selection: rgba(accent, dark ? 0.26 : 0.22),
        commentSelection: rgba(accent, dark ? 0.15 : 0.12),
      },
      titleBarSymbol: pickContrastInk(titleBgHex, '#1E3242', '#E4E4E8'),
      scrollbarThumb: rgba(foreground, dark ? 0.18 : 0.16),
      scrollbarThumbHover: rgba(foreground, dark ? 0.34 : 0.30),
    },
  };
}

function encodeSvgUri(svgMarkup) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svgMarkup.replace(/\s+/g, ' ').trim())}`;
}

function resolveSky(secondaryColor, dark) {
  return sanitizeHexColor(secondaryColor) || (dark ? '#8CCBF2' : '#5AA9E0');
}

export function buildHeadingMarkDataUri(packId, { accentColor = '#C0603C', secondaryColor = '', dark = false } = {}) {
  if (packId !== 'ink-quill') return '';
  const acc = sanitizeHexColor(accentColor) || (dark ? '#E38B67' : '#C0603C');
  const sky = resolveSky(secondaryColor, dark);
  return encodeSvgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 14 14">
      <g transform="translate(7,7) rotate(40)">
        <path d="M0 5.8 C-1.8 3 -3.8 1.4 -3.4 -1.2 L-2.1 -4.7 L2.1 -4.7 L3.4 -1.2 C3.8 1.4 1.8 3 0 5.8 Z" fill="${acc}" fill-opacity="0.24" stroke="${acc}" stroke-width="1.15" stroke-linejoin="round"/>
        <line x1="-2.2" y1="-4.7" x2="2.2" y2="-4.7" stroke="${acc}" stroke-width="1.25" stroke-linecap="round"/>
        <line x1="0" y1="5.2" x2="0" y2="0.4" stroke="${acc}" stroke-width="0.95"/>
        <circle cx="0" cy="-0.4" r="1.05" fill="${sky}"/>
      </g>
    </svg>
  `);
}

export function buildCanvasPatternDataUri(patternId, { inkColor = '#172530', accentColor = '#0EA5E9', opacity = 0.08, dark = false } = {}) {
  const id = CANVAS_PATTERNS[patternId] ? patternId : 'none';
  if (id === 'none') return '';

  const ink = sanitizeHexColor(inkColor) || (dark ? '#E6E6EB' : '#172530');
  const acc = sanitizeHexColor(accentColor) || '#0EA5E9';
  const alpha = Math.max(0.02, Math.min(0.22, Number(opacity) || 0.08));
  const faintA = Number((alpha * 0.55).toFixed(3));
  const softA = Number((alpha * 0.78).toFixed(3));
  const mainA = Number(alpha.toFixed(3));
  const accentA = Number(Math.min(0.32, alpha * 1.45).toFixed(3));

  /* 1. Fine book-paper / cotton fiber texture — calm matte reading feel */
  if (id === 'paper-grain') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="84" height="84" viewBox="0 0 84 84">
        <path d="M8 14 Q14 12 20 15" fill="none" stroke="${ink}" stroke-opacity="${faintA}" stroke-width="0.65" stroke-linecap="round"/>
        <path d="M48 22 Q54 24 61 21" fill="none" stroke="${acc}" stroke-opacity="${faintA}" stroke-width="0.6" stroke-linecap="round"/>
        <path d="M26 44 Q33 42 39 45" fill="none" stroke="${ink}" stroke-opacity="${faintA}" stroke-width="0.6" stroke-linecap="round"/>
        <path d="M62 56 Q69 54 75 58" fill="none" stroke="${ink}" stroke-opacity="${faintA}" stroke-width="0.65" stroke-linecap="round"/>
        <path d="M12 72 Q19 70 25 73" fill="none" stroke="${acc}" stroke-opacity="${faintA}" stroke-width="0.6" stroke-linecap="round"/>
        <circle cx="34" cy="18" r="0.6" fill="${ink}" fill-opacity="${softA}"/>
        <circle cx="72" cy="34" r="0.55" fill="${ink}" fill-opacity="${faintA}"/>
        <circle cx="16" cy="52" r="0.6" fill="${ink}" fill-opacity="${faintA}"/>
        <circle cx="52" cy="70" r="0.6" fill="${acc}" fill-opacity="${softA}"/>
        <circle cx="76" cy="10" r="0.55" fill="${ink}" fill-opacity="${faintA}"/>
      </svg>
    `);
  }

  /* 2. Wide-spaced Midori/Kokuyo stationery horizontal reading lines */
  if (id === 'notebook-lines') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="64" height="32" viewBox="0 0 64 32">
        <line x1="0" y1="31.5" x2="64" y2="31.5" stroke="${ink}" stroke-opacity="${softA}" stroke-width="0.75"/>
      </svg>
    `);
  }

  /* 3. Soft Hobonichi-style minimal square grid — hairline quiet strokes */
  if (id === 'soft-grid') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">
        <path d="M28 0.5 H0.5 V28" fill="none" stroke="${ink}" stroke-opacity="${faintA}" stroke-width="0.65"/>
      </svg>
    `);
  }

  /* 4. Fine woven bookbinding linen cloth texture — gentle horizontal + vertical threads */
  if (id === 'linen-weave') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
        <path d="M0 4 H10 M14 4 H24 M4 16 H16 M20 16 H24 M0 16 H2" fill="none" stroke="${ink}" stroke-opacity="${faintA}" stroke-width="0.6"/>
        <path d="M6 0 V9 M6 13 V24 M18 4 V14 M18 18 V24 M18 0 V2" fill="none" stroke="${acc}" stroke-opacity="${Number((faintA * 0.85).toFixed(3))}" stroke-width="0.55"/>
      </svg>
    `);
  }

  /* 5. Editorial reading margin line (repeat-y on left side of canvas) */
  if (id === 'margin-folio') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="28" height="64" viewBox="0 0 28 64">
        <line x1="8" y1="0" x2="8" y2="64" stroke="${acc}" stroke-opacity="${accentA}" stroke-width="1"/>
        <line x1="12" y1="0" x2="12" y2="64" stroke="${ink}" stroke-opacity="${softA}" stroke-width="0.6"/>
        <circle cx="8" cy="32" r="1.4" fill="${acc}" fill-opacity="${mainA}"/>
      </svg>
    `);
  }

  return '';
}

/* Top-left corner watermark art — ALWAYS visible even when right-hand Theme Studio drawer is open */
export function buildCornerArtDataUri(packId, { accentColor = '#0EA5E9', codeColor = '#15803D', inkColor = '#172530', highlightColor = '', secondaryColor = '', dark = false } = {}) {
  const id = DECOR_PACKS[packId] ? packId : 'none';
  if (id === 'none') return '';

  const acc = sanitizeHexColor(accentColor) || '#0EA5E9';
  const grn = sanitizeHexColor(codeColor) || (dark ? '#6EE7B7' : '#15803D');
  const ink = sanitizeHexColor(inkColor) || (dark ? '#E6E6EB' : '#172530');
  const gold = sanitizeHexColor(highlightColor) || (dark ? '#F4CB72' : '#C98A1A');
  const lineOp = dark ? 0.28 : 0.22;
  const accentOp = dark ? 0.48 : 0.38;
  const grnOp = dark ? 0.42 : 0.34;
  const goldOp = dark ? 0.56 : 0.46;

  if (id === 'geometric') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
        <circle cx="38" cy="38" r="56" fill="none" stroke="${acc}" stroke-opacity="${lineOp}" stroke-width="1" stroke-dasharray="3 5"/>
        <circle cx="38" cy="38" r="34" fill="none" stroke="${ink}" stroke-opacity="${lineOp}" stroke-width="0.9"/>
        <circle cx="38" cy="38" r="15" fill="none" stroke="${grn}" stroke-opacity="${grnOp}" stroke-width="1"/>
        <path d="M38 22 L41.5 34.5 L54 38 L41.5 41.5 L38 54 L34.5 41.5 L22 38 L34.5 34.5 Z" fill="${acc}" fill-opacity="${accentOp}"/>
        <path d="M84 64 L86 70 L92 72 L86 74 L84 80 L82 74 L76 72 L82 70 Z" fill="${grn}" fill-opacity="${grnOp}"/>
        <rect x="18" y="88" width="9" height="9" rx="2" transform="rotate(45 22.5 92.5)" fill="none" stroke="${acc}" stroke-opacity="${accentOp}" stroke-width="1.1"/>
        <path d="M108 20 H120 M114 14 V26" stroke="${ink}" stroke-opacity="${lineOp}" stroke-width="1" stroke-linecap="round"/>
      </svg>
    `);
  }

  if (id === 'botanical') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
        <path d="M10 10 C38 34 58 64 76 112" fill="none" stroke="${grn}" stroke-opacity="${accentOp}" stroke-width="1.35" stroke-linecap="round"/>
        <path d="M36 32 C54 22 68 24 80 36 C65 44 50 42 36 32 Z" fill="${grn}" fill-opacity="${lineOp}" stroke="${grn}" stroke-opacity="${accentOp}" stroke-width="1"/>
        <path d="M48 58 C30 50 18 56 10 70 C26 76 38 70 48 58 Z" fill="${acc}" fill-opacity="${lineOp}" stroke="${acc}" stroke-opacity="${accentOp}" stroke-width="1"/>
        <path d="M62 82 C82 74 96 80 104 94 C88 100 74 94 62 82 Z" fill="none" stroke="${grn}" stroke-opacity="${accentOp}" stroke-width="1.1"/>
        <path d="M26 16 C34 6 46 4 56 12 C48 20 38 22 26 16 Z" fill="none" stroke="${ink}" stroke-opacity="${lineOp}" stroke-width="1"/>
        <circle cx="94" cy="58" r="2.2" fill="${acc}" fill-opacity="${accentOp}"/>
        <circle cx="44" cy="96" r="1.8" fill="${grn}" fill-opacity="${accentOp}"/>
      </svg>
    `);
  }

  if (id === 'constellation') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
        <path d="M18 28 L56 46 L94 26 L108 68 L68 86 L56 46 M68 86 L34 106" fill="none" stroke="${acc}" stroke-opacity="${lineOp}" stroke-width="1.05" stroke-dasharray="2 3"/>
        <circle cx="18" cy="28" r="2.6" fill="${ink}" fill-opacity="${accentOp}"/>
        <circle cx="56" cy="46" r="3.4" fill="${acc}" fill-opacity="${accentOp}"/>
        <circle cx="94" cy="26" r="2.8" fill="${grn}" fill-opacity="${accentOp}"/>
        <circle cx="108" cy="68" r="3" fill="${acc}" fill-opacity="${accentOp}"/>
        <circle cx="68" cy="86" r="2.6" fill="${grn}" fill-opacity="${accentOp}"/>
        <circle cx="34" cy="106" r="2.1" fill="${ink}" fill-opacity="${lineOp}"/>
        <path d="M94 17 V35 M85 26 H103" stroke="${grn}" stroke-opacity="${grnOp}" stroke-width="0.9" stroke-linecap="round"/>
        <circle cx="56" cy="46" r="9" fill="none" stroke="${acc}" stroke-opacity="${lineOp}" stroke-width="0.85"/>
      </svg>
    `);
  }

  if (id === 'origami') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
        <polygon points="56,14 14,50 52,78" fill="${acc}" fill-opacity="${Number((lineOp * 0.72).toFixed(3))}" stroke="${acc}" stroke-opacity="${accentOp}" stroke-width="1.1"/>
        <polygon points="56,14 96,58 52,78" fill="${grn}" fill-opacity="${Number((lineOp * 0.60).toFixed(3))}" stroke="${grn}" stroke-opacity="${grnOp}" stroke-width="1.1"/>
        <polygon points="52,78 14,50 28,104" fill="none" stroke="${ink}" stroke-opacity="${lineOp}" stroke-width="1"/>
        <polygon points="96,58 52,78 76,104" fill="none" stroke="${acc}" stroke-opacity="${lineOp}" stroke-width="0.95"/>
        <circle cx="106" cy="38" r="2.3" fill="${acc}" fill-opacity="${accentOp}"/>
      </svg>
    `);
  }

  /* Restrained seasonal corner watermarks — delicate stationery line art */
  if (id === 'spring-blossom') {
    const softFill = Number((lineOp * 0.62).toFixed(3));
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
        <path d="M8 14 C36 26 62 42 96 72 M44 33 C56 22 70 18 84 16" fill="none" stroke="${ink}" stroke-opacity="${lineOp}" stroke-width="1.15" stroke-linecap="round"/>
        <g transform="translate(46,35)">
          <path d="M0,-14 C5,-13 6,-5 0,-2 C-6,-5 -5,-13 0,-14 Z" fill="${acc}" fill-opacity="${softFill}" stroke="${acc}" stroke-opacity="${accentOp}" stroke-width="0.95"/>
          <path d="M0,-14 C5,-13 6,-5 0,-2 C-6,-5 -5,-13 0,-14 Z" transform="rotate(72)" fill="${acc}" fill-opacity="${softFill}" stroke="${acc}" stroke-opacity="${accentOp}" stroke-width="0.95"/>
          <path d="M0,-14 C5,-13 6,-5 0,-2 C-6,-5 -5,-13 0,-14 Z" transform="rotate(144)" fill="${acc}" fill-opacity="${softFill}" stroke="${acc}" stroke-opacity="${accentOp}" stroke-width="0.95"/>
          <path d="M0,-14 C5,-13 6,-5 0,-2 C-6,-5 -5,-13 0,-14 Z" transform="rotate(216)" fill="${acc}" fill-opacity="${softFill}" stroke="${acc}" stroke-opacity="${accentOp}" stroke-width="0.95"/>
          <path d="M0,-14 C5,-13 6,-5 0,-2 C-6,-5 -5,-13 0,-14 Z" transform="rotate(288)" fill="${acc}" fill-opacity="${softFill}" stroke="${acc}" stroke-opacity="${accentOp}" stroke-width="0.95"/>
          <circle cx="0" cy="0" r="2.2" fill="${grn}" fill-opacity="${grnOp}"/>
        </g>
        <g transform="translate(80,58) scale(0.68)">
          <path d="M0,-14 C5,-13 6,-5 0,-2 C-6,-5 -5,-13 0,-14 Z" fill="${acc}" fill-opacity="${softFill}" stroke="${acc}" stroke-opacity="${accentOp}" stroke-width="1.1"/>
          <path d="M0,-14 C5,-13 6,-5 0,-2 C-6,-5 -5,-13 0,-14 Z" transform="rotate(72)" fill="${acc}" fill-opacity="${softFill}" stroke="${acc}" stroke-opacity="${accentOp}" stroke-width="1.1"/>
          <path d="M0,-14 C5,-13 6,-5 0,-2 C-6,-5 -5,-13 0,-14 Z" transform="rotate(144)" fill="${acc}" fill-opacity="${softFill}" stroke="${acc}" stroke-opacity="${accentOp}" stroke-width="1.1"/>
          <path d="M0,-14 C5,-13 6,-5 0,-2 C-6,-5 -5,-13 0,-14 Z" transform="rotate(216)" fill="${acc}" fill-opacity="${softFill}" stroke="${acc}" stroke-opacity="${accentOp}" stroke-width="1.1"/>
          <path d="M0,-14 C5,-13 6,-5 0,-2 C-6,-5 -5,-13 0,-14 Z" transform="rotate(288)" fill="${acc}" fill-opacity="${softFill}" stroke="${acc}" stroke-opacity="${accentOp}" stroke-width="1.1"/>
          <circle cx="0" cy="0" r="2.2" fill="${grn}" fill-opacity="${grnOp}"/>
        </g>
        <path d="M22 22 C30 12 40 12 46 19 C38 24 30 25 22 22 Z" fill="${grn}" fill-opacity="${softFill}" stroke="${grn}" stroke-opacity="${grnOp}" stroke-width="0.95"/>
        <path d="M28 74 C34 70 40 72 41 78 C35 81 29 79 28 74 Z" fill="${acc}" fill-opacity="${softFill}" stroke="${acc}" stroke-opacity="${accentOp}" stroke-width="0.9"/>
        <path d="M96 90 C101 86 107 88 108 93 C103 96 98 94 96 90 Z" fill="none" stroke="${acc}" stroke-opacity="${accentOp}" stroke-width="0.9"/>
      </svg>
    `);
  }

  if (id === 'summer-ripple') {
    const softFill = Number((lineOp * 0.56).toFixed(3));
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
        <circle cx="44" cy="44" r="52" fill="none" stroke="${acc}" stroke-opacity="${lineOp}" stroke-width="0.85" stroke-dasharray="4 5"/>
        <circle cx="44" cy="44" r="34" fill="none" stroke="${acc}" stroke-opacity="${accentOp}" stroke-width="0.9"/>
        <path d="M58 26 C66 32 69 44 64 55 C58 65 44 70 33 65 C22 60 18 47 22 36 C26 25 38 19 50 22 L46 39 Z" fill="${grn}" fill-opacity="${softFill}" stroke="${grn}" stroke-opacity="${grnOp}" stroke-width="1.05" stroke-linejoin="round"/>
        <path d="M46 39 L30 33 M46 39 L29 48 M46 39 L39 59 M46 39 L57 54" fill="none" stroke="${grn}" stroke-opacity="${grnOp}" stroke-width="0.8" stroke-linecap="round"/>
        <circle cx="38" cy="44" r="2.2" fill="${acc}" fill-opacity="${accentOp}"/>
        <ellipse cx="96" cy="76" rx="18" ry="8" fill="none" stroke="${acc}" stroke-opacity="${lineOp}" stroke-width="0.85"/>
        <ellipse cx="96" cy="76" rx="8" ry="3.5" fill="none" stroke="${acc}" stroke-opacity="${accentOp}" stroke-width="0.85"/>
        <path d="M76 22 Q86 18 96 22 T116 22" fill="none" stroke="${ink}" stroke-opacity="${lineOp}" stroke-width="0.9" stroke-linecap="round"/>
      </svg>
    `);
  }

  if (id === 'autumn-leaf') {
    const softFill = Number((lineOp * 0.58).toFixed(3));
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
        <g transform="translate(46,44) rotate(28)">
          <path d="M0 15 L0 36" fill="none" stroke="${acc}" stroke-opacity="${accentOp}" stroke-width="1.2" stroke-linecap="round"/>
          <path d="M0 15 L-26 -14 C-18 -24 -6 -24 -1.5 -14 L0 -8 L1.5 -14 C6 -24 18 -24 26 -14 Z" fill="${acc}" fill-opacity="${softFill}" stroke="${acc}" stroke-opacity="${accentOp}" stroke-width="1.1" stroke-linejoin="round"/>
          <path d="M0 13 L-14 -14 M0 13 L-5 -15 M0 13 L5 -15 M0 13 L14 -14" fill="none" stroke="${acc}" stroke-opacity="${lineOp}" stroke-width="0.75" stroke-linecap="round"/>
        </g>
        <g transform="translate(88,78) rotate(-24) scale(0.66)">
          <path d="M0 15 L0 34" fill="none" stroke="${grn}" stroke-opacity="${grnOp}" stroke-width="1.25" stroke-linecap="round"/>
          <path d="M0 15 L-26 -14 C-18 -24 -6 -24 -1.5 -14 L0 -8 L1.5 -14 C6 -24 18 -24 26 -14 Z" fill="${grn}" fill-opacity="${softFill}" stroke="${grn}" stroke-opacity="${grnOp}" stroke-width="1.2" stroke-linejoin="round"/>
          <path d="M0 13 L-12 -13 M0 13 L12 -13" fill="none" stroke="${grn}" stroke-opacity="${lineOp}" stroke-width="0.85" stroke-linecap="round"/>
        </g>
        <path d="M18 82 C26 78 34 80 38 88 C30 92 22 90 18 82 Z" fill="none" stroke="${ink}" stroke-opacity="${lineOp}" stroke-width="0.95"/>
        <circle cx="98" cy="28" r="2.2" fill="${acc}" fill-opacity="${accentOp}"/>
      </svg>
    `);
  }

  if (id === 'winter-frost') {
    const softFill = Number((lineOp * 0.55).toFixed(3));
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
        <g transform="translate(46,46)" stroke="${acc}" stroke-opacity="${accentOp}" stroke-width="1.05" stroke-linecap="round" fill="none">
          <line x1="0" y1="-28" x2="0" y2="28"/>
          <line x1="-24.2" y1="-14" x2="24.2" y2="14"/>
          <line x1="-24.2" y1="14" x2="24.2" y2="-14"/>
          <path d="M-5 -21 L0 -16 L5 -21 M-5 21 L0 16 L5 21"/>
          <path d="M-5 -21 L0 -16 L5 -21 M-5 21 L0 16 L5 21" transform="rotate(60)"/>
          <path d="M-5 -21 L0 -16 L5 -21 M-5 21 L0 16 L5 21" transform="rotate(120)"/>
          <polygon points="0,-7 6,-3.5 6,3.5 0,7 -6,3.5 -6,-3.5" fill="${acc}" fill-opacity="${softFill}" stroke="${acc}" stroke-opacity="${accentOp}" stroke-width="0.95"/>
        </g>
        <g transform="translate(94,76)" stroke="${grn}" stroke-opacity="${grnOp}" stroke-width="0.95" stroke-linecap="round" fill="none">
          <line x1="0" y1="-12" x2="0" y2="12"/>
          <line x1="-10.4" y1="-6" x2="10.4" y2="6"/>
          <line x1="-10.4" y1="6" x2="10.4" y2="-6"/>
          <circle cx="0" cy="0" r="2.2" fill="${grn}" fill-opacity="${grnOp}" stroke="none"/>
        </g>
        <path d="M26 94 L28 99 L33 101 L28 103 L26 108 L24 103 L19 101 L24 99 Z" fill="${acc}" fill-opacity="${accentOp}"/>
        <circle cx="96" cy="24" r="2" fill="${ink}" fill-opacity="${lineOp}"/>
      </svg>
    `);
  }

  /* Bespoke Ink Quill — sculptural fountain-pen nib & flowing sky-blue calligraphy ribbon inside bookplate corner arch */
  if (id === 'ink-quill') {
    const sky = resolveSky(secondaryColor, dark);
    const nibFill = dark ? 0.28 : 0.20;
    const nibStroke = dark ? 0.64 : 0.54;
    const skyOp = dark ? 0.58 : 0.50;
    const skySoftOp = Number((skyOp * 0.52).toFixed(3));
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
        <path d="M16 90 A58 58 0 0 1 92 16" fill="none" stroke="${sky}" stroke-opacity="${skyOp}" stroke-width="1.35" stroke-linecap="round"/>
        <path d="M23 82 A49 49 0 0 1 84 23" fill="none" stroke="${sky}" stroke-opacity="${skySoftOp}" stroke-width="0.8" stroke-dasharray="3 4" stroke-linecap="round"/>
        <g transform="translate(59,55) rotate(40)">
          <path d="M0 30 C-5 16 -13.5 9 -12.5 -2.5 C-11.5 -10 -8.5 -17.5 -7.5 -23 L7.5 -23 C8.5 -17.5 11.5 -10 12.5 -2.5 C13.5 9 5 16 0 30 Z" fill="${acc}" fill-opacity="${nibFill}" stroke="${acc}" stroke-opacity="${nibStroke}" stroke-width="1.25" stroke-linejoin="round"/>
          <path d="M-8.5 -23 H8.5 M-7 -27.5 H7" fill="none" stroke="${acc}" stroke-opacity="${nibStroke}" stroke-width="1.2" stroke-linecap="round"/>
          <line x1="0" y1="29" x2="0" y2="3.5" stroke="${acc}" stroke-opacity="${nibStroke}" stroke-width="1.05" stroke-linecap="round"/>
          <circle cx="0" cy="1.2" r="2.5" fill="none" stroke="${sky}" stroke-opacity="${skyOp}" stroke-width="1.15"/>
          <path d="M-6.5 4 C-6.5 -3 -5 -10 -4.2 -17 M6.5 4 C6.5 -3 5 -10 4.2 -17" fill="none" stroke="${acc}" stroke-opacity="${Number((nibStroke * 0.45).toFixed(3))}" stroke-width="0.8" stroke-linecap="round"/>
        </g>
        <path d="M39.5 78.5 C53 84 70 76 92 82 C108 86 121 81 134 77" fill="none" stroke="${sky}" stroke-opacity="${skyOp}" stroke-width="1.3" stroke-linecap="round"/>
        <path d="M46 84.5 C64 88 80 83 102 87" fill="none" stroke="${ink}" stroke-opacity="${lineOp}" stroke-width="0.85" stroke-linecap="round"/>
        <path d="M100 32 L104.5 36.5 L100 41 L95.5 36.5 Z" fill="${sky}" fill-opacity="${skySoftOp}" stroke="${sky}" stroke-opacity="${skyOp}" stroke-width="0.95"/>
        <circle cx="140" cy="75.5" r="1.8" fill="${acc}" fill-opacity="${nibStroke}"/>
        <circle cx="26" cy="96" r="1.8" fill="${grn}" fill-opacity="${grnOp}"/>
        <circle cx="114" cy="54" r="1.4" fill="${ink}" fill-opacity="${lineOp}"/>
      </svg>
    `);
  }

  /* Bespoke Stellar Astrolabe — crescent moon, Polaris 4-point star & tilted celestial orbit */
  if (id === 'stellar-astrolabe') {
    const softGold = Number((goldOp * 0.36).toFixed(3));
    const starSilver = dark ? '#E6E4DC' : '#4E4A42';
    const silverOp = dark ? 0.54 : 0.42;
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
        <circle cx="54" cy="52" r="46" fill="none" stroke="${ink}" stroke-opacity="${Number((lineOp * 0.72).toFixed(3))}" stroke-width="0.8" stroke-dasharray="2 5"/>
        <ellipse cx="54" cy="52" rx="48" ry="18" transform="rotate(-28 54 52)" fill="none" stroke="${starSilver}" stroke-opacity="${silverOp}" stroke-width="1"/>
        <ellipse cx="54" cy="52" rx="34" ry="12" transform="rotate(24 54 52)" fill="none" stroke="${gold}" stroke-opacity="${Number((goldOp * 0.68).toFixed(3))}" stroke-width="0.85" stroke-dasharray="3 4"/>
        <path d="M36 26 A16 16 0 1 0 51 49 A12.5 12.5 0 1 1 36 26 Z" fill="${gold}" fill-opacity="${softGold}" stroke="${gold}" stroke-opacity="${goldOp}" stroke-width="1.05" stroke-linejoin="round"/>
        <path d="M72 20 L74.8 30.2 L85 33 L74.8 35.8 L72 46 L69.2 35.8 L59 33 L69.2 30.2 Z" fill="${starSilver}" fill-opacity="${silverOp}" stroke="${starSilver}" stroke-opacity="${silverOp}" stroke-width="0.5"/>
        <circle cx="72" cy="33" r="2.2" fill="${gold}" fill-opacity="${goldOp}"/>
        <path d="M94 64 L95.8 69.2 L101 71 L95.8 72.8 L94 78 L92.2 72.8 L87 71 L92.2 69.2 Z" fill="${gold}" fill-opacity="${goldOp}"/>
        <path d="M26 86 L27.4 90.2 L31.6 91.6 L27.4 93 L26 97.2 L24.6 93 L20.4 91.6 L24.6 90.2 Z" fill="${starSilver}" fill-opacity="${silverOp}"/>
        <circle cx="15" cy="70" r="2.3" fill="${acc}" fill-opacity="${accentOp}"/>
        <circle cx="94" cy="30" r="1.9" fill="${grn}" fill-opacity="${grnOp}"/>
        <circle cx="56" cy="94" r="1.7" fill="${grn}" fill-opacity="${grnOp}"/>
        <circle cx="108" cy="48" r="1.5" fill="${gold}" fill-opacity="${goldOp}"/>
      </svg>
    `);
  }

  return '';
}

export function buildComposerBadgeDataUri(packId, { accentColor = '#0EA5E9', codeColor = '#15803D', highlightColor = '', secondaryColor = '', dark = false } = {}) {
  const id = DECOR_PACKS[packId] ? packId : 'none';
  if (id === 'none') return '';

  const acc = sanitizeHexColor(accentColor) || '#0EA5E9';
  const grn = sanitizeHexColor(codeColor) || (dark ? '#6EE7B7' : '#15803D');
  const gold = sanitizeHexColor(highlightColor) || (dark ? '#F4CB72' : '#C98A1A');
  const op = dark ? 0.78 : 0.68;

  if (id === 'geometric') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22">
        <circle cx="11" cy="11" r="8" fill="none" stroke="${acc}" stroke-opacity="${op}" stroke-width="1"/>
        <path d="M11 5 L12.5 9.5 L17 11 L12.5 12.5 L11 17 L9.5 12.5 L5 11 L9.5 9.5 Z" fill="${grn}" fill-opacity="${op}"/>
      </svg>
    `);
  }
  if (id === 'botanical') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22">
        <path d="M4 17 C5 9 11 4 18 4 C17 11 12 16 4 17 Z" fill="${grn}" fill-opacity="0.22" stroke="${grn}" stroke-opacity="${op}" stroke-width="1.2"/>
        <path d="M4 17 C9 12 13 8 18 4" fill="none" stroke="${acc}" stroke-opacity="${op}" stroke-width="1"/>
      </svg>
    `);
  }
  if (id === 'constellation') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22">
        <path d="M4 15 L10 7 L17 12" fill="none" stroke="${acc}" stroke-opacity="${op}" stroke-width="1" stroke-dasharray="2 2"/>
        <circle cx="4" cy="15" r="1.8" fill="${acc}" fill-opacity="${op}"/>
        <circle cx="10" cy="7" r="2.2" fill="${grn}" fill-opacity="${op}"/>
        <circle cx="17" cy="12" r="1.8" fill="${acc}" fill-opacity="${op}"/>
      </svg>
    `);
  }
  if (id === 'spring-blossom') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22">
        <g transform="translate(11,11)">
          <path d="M0,-7.5 C2.6,-6.8 3,-2.5 0,-1 C-3,-2.5 -2.6,-6.8 0,-7.5 Z" fill="${acc}" fill-opacity="0.24" stroke="${acc}" stroke-opacity="${op}" stroke-width="0.9"/>
          <path d="M0,-7.5 C2.6,-6.8 3,-2.5 0,-1 C-3,-2.5 -2.6,-6.8 0,-7.5 Z" transform="rotate(72)" fill="${acc}" fill-opacity="0.24" stroke="${acc}" stroke-opacity="${op}" stroke-width="0.9"/>
          <path d="M0,-7.5 C2.6,-6.8 3,-2.5 0,-1 C-3,-2.5 -2.6,-6.8 0,-7.5 Z" transform="rotate(144)" fill="${acc}" fill-opacity="0.24" stroke="${acc}" stroke-opacity="${op}" stroke-width="0.9"/>
          <path d="M0,-7.5 C2.6,-6.8 3,-2.5 0,-1 C-3,-2.5 -2.6,-6.8 0,-7.5 Z" transform="rotate(216)" fill="${acc}" fill-opacity="0.24" stroke="${acc}" stroke-opacity="${op}" stroke-width="0.9"/>
          <path d="M0,-7.5 C2.6,-6.8 3,-2.5 0,-1 C-3,-2.5 -2.6,-6.8 0,-7.5 Z" transform="rotate(288)" fill="${acc}" fill-opacity="0.24" stroke="${acc}" stroke-opacity="${op}" stroke-width="0.9"/>
          <circle cx="0" cy="0" r="1.6" fill="${grn}" fill-opacity="${op}"/>
        </g>
      </svg>
    `);
  }
  if (id === 'summer-ripple') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22">
        <path d="M3 14.5 Q7 11 11 14.5 T19 14.5" fill="none" stroke="${acc}" stroke-opacity="${op}" stroke-width="1.15" stroke-linecap="round"/>
        <path d="M11 4.5 C13.5 7 14.2 10 11 12.2 C7.8 10 8.5 7 11 4.5 Z" fill="${grn}" fill-opacity="0.26" stroke="${grn}" stroke-opacity="${op}" stroke-width="1.05" stroke-linejoin="round"/>
        <path d="M7.5 11.8 C5.6 10.5 5.4 8.2 7.2 7.2 C8.4 8.5 8.6 10.4 7.5 11.8 Z M14.5 11.8 C16.4 10.5 16.6 8.2 14.8 7.2 C13.6 8.5 13.4 10.4 14.5 11.8 Z" fill="${acc}" fill-opacity="0.18" stroke="${acc}" stroke-opacity="${op}" stroke-width="0.9"/>
      </svg>
    `);
  }
  if (id === 'autumn-leaf') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22">
        <path d="M11 14.5 L11 19.5" fill="none" stroke="${acc}" stroke-opacity="${op}" stroke-width="1.15" stroke-linecap="round"/>
        <path d="M11 14.5 L3.5 6.8 C6 3.5 9.2 3.5 10.5 6.2 L11 8.2 L11.5 6.2 C12.8 3.5 16 3.5 18.5 6.8 Z" fill="${acc}" fill-opacity="0.22" stroke="${acc}" stroke-opacity="${op}" stroke-width="1.05" stroke-linejoin="round"/>
        <path d="M11 13.5 L7.2 6.8 M11 13.5 L14.8 6.8" fill="none" stroke="${acc}" stroke-opacity="0.45" stroke-width="0.75" stroke-linecap="round"/>
      </svg>
    `);
  }
  if (id === 'winter-frost') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22">
        <g transform="translate(11,11)" stroke="${acc}" stroke-opacity="${op}" stroke-width="1.15" stroke-linecap="round">
          <line x1="0" y1="-7.5" x2="0" y2="7.5"/>
          <line x1="-6.5" y1="-3.75" x2="6.5" y2="3.75"/>
          <line x1="-6.5" y1="3.75" x2="6.5" y2="-3.75"/>
          <circle cx="0" cy="0" r="2" fill="${grn}" fill-opacity="${op}" stroke="none"/>
        </g>
      </svg>
    `);
  }
  if (id === 'ink-quill') {
    const sky = resolveSky(secondaryColor, dark);
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22">
        <g transform="translate(11.4,9.8) rotate(40)">
          <path d="M0 7.6 C-2.2 4 -4.5 1.8 -4.1 -1.5 L-2.6 -6.2 L2.6 -6.2 L4.1 -1.5 C4.5 1.8 2.2 4 0 7.6 Z" fill="${acc}" fill-opacity="0.24" stroke="${acc}" stroke-opacity="${dark ? 0.88 : 0.80}" stroke-width="1.15" stroke-linejoin="round"/>
          <line x1="0" y1="6.8" x2="0" y2="0.6" stroke="${acc}" stroke-opacity="${op}" stroke-width="0.95"/>
          <circle cx="0" cy="-0.4" r="1.15" fill="${sky}" fill-opacity="${op}"/>
        </g>
        <path d="M4.5 17.6 Q10.5 15.8 18.2 17.6" fill="none" stroke="${sky}" stroke-opacity="${op}" stroke-width="1.15" stroke-linecap="round"/>
      </svg>
    `);
  }
  if (id === 'stellar-astrolabe') {
    const starSilver = dark ? '#E6E4DC' : '#4E4A42';
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22">
        <path d="M10.5 4.2 A6.8 6.8 0 1 0 16.4 14.5 A5.3 5.3 0 1 1 10.5 4.2 Z" fill="${gold}" fill-opacity="0.28" stroke="${gold}" stroke-opacity="${op}" stroke-width="1.05" stroke-linejoin="round"/>
        <path d="M15.6 4.2 L16.5 6.8 L19.1 7.7 L16.5 8.6 L15.6 11.2 L14.7 8.6 L12.1 7.7 L14.7 6.8 Z" fill="${starSilver}" fill-opacity="${op}"/>
        <circle cx="17.8" cy="12.2" r="1.1" fill="${grn}" fill-opacity="${op}"/>
      </svg>
    `);
  }
  return encodeSvgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22">
      <polygon points="11,3 19,11 11,19 3,11" fill="${acc}" fill-opacity="0.18" stroke="${acc}" stroke-opacity="${op}" stroke-width="1.15"/>
      <polygon points="11,6 15,11 11,16 7,11" fill="${grn}" fill-opacity="${op}"/>
    </svg>
  `);
}

export function buildSidebarDecorDataUri(packId, { accentColor = '#0EA5E9', codeColor = '#15803D', highlightColor = '', secondaryColor = '', dark = false } = {}) {
  const id = DECOR_PACKS[packId] ? packId : 'none';
  if (id === 'none') return '';

  const acc = sanitizeHexColor(accentColor) || '#0EA5E9';
  const grn = sanitizeHexColor(codeColor) || (dark ? '#6EE7B7' : '#15803D');
  const gold = sanitizeHexColor(highlightColor) || (dark ? '#F4CB72' : '#C98A1A');
  const op1 = dark ? 0.42 : 0.34;
  const op2 = dark ? 0.30 : 0.24;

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

  if (id === 'spring-blossom') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="220" height="36" viewBox="0 0 220 36">
        <path d="M24 22 C70 14 150 14 196 22" fill="none" stroke="${acc}" stroke-opacity="${op2}" stroke-width="1" stroke-linecap="round"/>
        <g transform="translate(110,17)">
          <circle cx="0" cy="-5" r="2.5" fill="${acc}" fill-opacity="${op1}"/>
          <circle cx="4.8" cy="-1.5" r="2.5" fill="${acc}" fill-opacity="${op1}"/>
          <circle cx="3" cy="4" r="2.5" fill="${acc}" fill-opacity="${op1}"/>
          <circle cx="-3" cy="4" r="2.5" fill="${acc}" fill-opacity="${op1}"/>
          <circle cx="-4.8" cy="-1.5" r="2.5" fill="${acc}" fill-opacity="${op1}"/>
          <circle cx="0" cy="0" r="1.6" fill="${grn}" fill-opacity="${op1}"/>
        </g>
        <path d="M84 18 C88 13 94 13 97 17 C92 20 88 20 84 18 Z" fill="${grn}" fill-opacity="${op1}"/>
        <path d="M136 18 C132 13 126 13 123 17 C128 20 132 20 136 18 Z" fill="${grn}" fill-opacity="${op1}"/>
      </svg>
    `);
  }

  if (id === 'summer-ripple') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="220" height="36" viewBox="0 0 220 36">
        <path d="M20 20 Q46 13 72 20 T124 20 T176 20 T200 18" fill="none" stroke="${acc}" stroke-opacity="${op2}" stroke-width="1" stroke-linecap="round"/>
        <circle cx="110" cy="18" r="7" fill="none" stroke="${acc}" stroke-opacity="${op1}" stroke-width="1"/>
        <circle cx="110" cy="18" r="2.4" fill="${grn}" fill-opacity="${op1}"/>
        <circle cx="80" cy="18" r="1.7" fill="${acc}" fill-opacity="${op1}"/>
        <circle cx="140" cy="18" r="1.7" fill="${acc}" fill-opacity="${op1}"/>
      </svg>
    `);
  }

  if (id === 'autumn-leaf') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="220" height="36" viewBox="0 0 220 36">
        <path d="M24 21 H84 M136 21 H196" stroke="${acc}" stroke-opacity="${op2}" stroke-width="1" stroke-linecap="round"/>
        <path d="M110 24 L110 29" stroke="${acc}" stroke-opacity="${op1}" stroke-width="1.1" stroke-linecap="round"/>
        <path d="M110 24 L100 13 C103 9 107.5 9.5 109.2 13 L110 15.5 L110.8 13 C112.5 9.5 117 9 120 13 Z" fill="${acc}" fill-opacity="${op1}"/>
        <circle cx="91" cy="21" r="1.8" fill="${grn}" fill-opacity="${op1}"/>
        <circle cx="129" cy="21" r="1.8" fill="${grn}" fill-opacity="${op1}"/>
      </svg>
    `);
  }

  if (id === 'winter-frost') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="220" height="36" viewBox="0 0 220 36">
        <path d="M22 18 H88 M132 18 H198" stroke="${acc}" stroke-opacity="${op2}" stroke-width="1" stroke-dasharray="3 4" stroke-linecap="round"/>
        <g transform="translate(110,18)" stroke="${acc}" stroke-opacity="${op1}" stroke-width="1.1" stroke-linecap="round">
          <line x1="0" y1="-8" x2="0" y2="8"/>
          <line x1="-6.9" y1="-4" x2="6.9" y2="4"/>
          <line x1="-6.9" y1="4" x2="6.9" y2="-4"/>
          <circle cx="0" cy="0" r="1.8" fill="${grn}" fill-opacity="${op1}" stroke="none"/>
        </g>
        <path d="M94 14 L95.5 17 L98.5 18 L95.5 19 L94 22 L92.5 19 L89.5 18 L92.5 17 Z" fill="${acc}" fill-opacity="${op1}"/>
        <path d="M126 14 L127.5 17 L130.5 18 L127.5 19 L126 22 L124.5 19 L121.5 18 L124.5 17 Z" fill="${acc}" fill-opacity="${op1}"/>
      </svg>
    `);
  }

  if (id === 'ink-quill') {
    const sky = resolveSky(secondaryColor, dark);
    const nibOp = dark ? 0.64 : 0.54;
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="220" height="36" viewBox="0 0 220 36">
        <path d="M22 20 Q62 14 92 18 M128 18 Q158 14 198 20" fill="none" stroke="${sky}" stroke-opacity="${op1}" stroke-width="1" stroke-linecap="round"/>
        <g transform="translate(110,18) rotate(38)">
          <path d="M0 9.5 C-2.6 5 -5.4 2.2 -4.9 -1.8 L-3.1 -7.6 L3.1 -7.6 L4.9 -1.8 C5.4 2.2 2.6 5 0 9.5 Z" fill="${acc}" fill-opacity="0.22" stroke="${acc}" stroke-opacity="${nibOp}" stroke-width="1.15" stroke-linejoin="round"/>
          <line x1="0" y1="8.6" x2="0" y2="0.8" stroke="${acc}" stroke-opacity="${nibOp}" stroke-width="0.95"/>
          <circle cx="0" cy="-0.4" r="1.3" fill="${sky}" fill-opacity="${nibOp}"/>
        </g>
        <circle cx="84" cy="18.6" r="1.6" fill="${sky}" fill-opacity="${op1}"/>
        <circle cx="136" cy="18.6" r="1.6" fill="${sky}" fill-opacity="${op1}"/>
      </svg>
    `);
  }

  if (id === 'stellar-astrolabe') {
    const goldOp = dark ? 0.56 : 0.46;
    const starSilver = dark ? '#E6E4DC' : '#4E4A42';
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="220" height="36" viewBox="0 0 220 36">
        <path d="M22 21 Q110 11 198 21" fill="none" stroke="${starSilver}" stroke-opacity="${op2}" stroke-width="1" stroke-dasharray="3 4" stroke-linecap="round"/>
        <path d="M84 12.5 A5.5 5.5 0 1 0 90 21 A4.3 4.3 0 1 1 84 12.5 Z" fill="${gold}" fill-opacity="${goldOp}"/>
        <path d="M110 7 L112.4 14.6 L120 17 L112.4 19.4 L110 27 L107.6 19.4 L100 17 L107.6 14.6 Z" fill="${starSilver}" fill-opacity="${goldOp}"/>
        <circle cx="110" cy="17" r="1.7" fill="${gold}" fill-opacity="${goldOp}"/>
        <path d="M134 12 L135.4 15.6 L139 17 L135.4 18.4 L134 22 L132.6 18.4 L129 17 L132.6 15.6 Z" fill="${gold}" fill-opacity="${goldOp}"/>
        <circle cx="66" cy="18" r="1.5" fill="${grn}" fill-opacity="${op1}"/>
        <circle cx="154" cy="18" r="1.5" fill="${grn}" fill-opacity="${op1}"/>
      </svg>
    `);
  }

  return '';
}

export function buildDividerOrnamentDataUri(packId, { accentColor = '#0EA5E9', codeColor = '#15803D', highlightColor = '', secondaryColor = '', dark = false } = {}) {
  const id = DECOR_PACKS[packId] ? packId : 'none';
  if (id === 'none') return '';
  const acc = sanitizeHexColor(accentColor) || '#0EA5E9';
  const grn = sanitizeHexColor(codeColor) || '#15803D';
  const gold = sanitizeHexColor(highlightColor) || (dark ? '#F4CB72' : '#C98A1A');

  if (id === 'botanical') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="44" height="14" viewBox="0 0 44 14">
        <path d="M6 7 C11 2 17 2 22 7 C17 12 11 12 6 7 Z" fill="${grn}" fill-opacity="0.58"/>
        <path d="M38 7 C33 2 27 2 22 7 C27 12 33 12 38 7 Z" fill="${acc}" fill-opacity="0.58"/>
      </svg>
    `);
  }

  if (id === 'spring-blossom') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="44" height="14" viewBox="0 0 44 14">
        <circle cx="9" cy="7" r="1.5" fill="${grn}" fill-opacity="0.55"/>
        <g transform="translate(22,7)">
          <circle cx="0" cy="-3.4" r="1.8" fill="${acc}" fill-opacity="0.62"/>
          <circle cx="3.2" cy="-1" r="1.8" fill="${acc}" fill-opacity="0.62"/>
          <circle cx="2" cy="2.8" r="1.8" fill="${acc}" fill-opacity="0.62"/>
          <circle cx="-2" cy="2.8" r="1.8" fill="${acc}" fill-opacity="0.62"/>
          <circle cx="-3.2" cy="-1" r="1.8" fill="${acc}" fill-opacity="0.62"/>
          <circle cx="0" cy="0" r="1.2" fill="${grn}" fill-opacity="0.72"/>
        </g>
        <circle cx="35" cy="7" r="1.5" fill="${grn}" fill-opacity="0.55"/>
      </svg>
    `);
  }

  if (id === 'summer-ripple') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="44" height="14" viewBox="0 0 44 14">
        <path d="M4 7 Q10 3 16 7 T28 7 T40 7" fill="none" stroke="${acc}" stroke-opacity="0.65" stroke-width="1.2" stroke-linecap="round"/>
        <circle cx="22" cy="7" r="2.2" fill="${grn}" fill-opacity="0.68"/>
      </svg>
    `);
  }

  if (id === 'autumn-leaf') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="44" height="14" viewBox="0 0 44 14">
        <path d="M22 11.5 L15.5 4.8 C17.5 2 20.4 2.2 21.5 4.8 L22 6.4 L22.5 4.8 C23.6 2.2 26.5 2 28.5 4.8 Z" fill="${acc}" fill-opacity="0.66"/>
        <circle cx="9" cy="7" r="1.5" fill="${grn}" fill-opacity="0.55"/>
        <circle cx="35" cy="7" r="1.5" fill="${grn}" fill-opacity="0.55"/>
      </svg>
    `);
  }

  if (id === 'winter-frost') {
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="44" height="14" viewBox="0 0 44 14">
        <circle cx="9" cy="7" r="1.4" fill="${acc}" fill-opacity="0.55"/>
        <g transform="translate(22,7)" stroke="${acc}" stroke-opacity="0.72" stroke-width="1.1" stroke-linecap="round">
          <line x1="0" y1="-5.2" x2="0" y2="5.2"/>
          <line x1="-4.5" y1="-2.6" x2="4.5" y2="2.6"/>
          <line x1="-4.5" y1="2.6" x2="4.5" y2="-2.6"/>
        </g>
        <circle cx="22" cy="7" r="1.4" fill="${grn}" fill-opacity="0.75"/>
        <circle cx="35" cy="7" r="1.4" fill="${acc}" fill-opacity="0.55"/>
      </svg>
    `);
  }

  if (id === 'ink-quill') {
    const sky = resolveSky(secondaryColor, dark);
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="44" height="14" viewBox="0 0 44 14">
        <circle cx="9" cy="7" r="1.5" fill="${sky}" fill-opacity="0.78"/>
        <path d="M15 7 L22 2.4 L29 7 L22 11.6 Z" fill="${acc}" fill-opacity="0.22" stroke="${acc}" stroke-opacity="0.82" stroke-width="1.1" stroke-linejoin="round"/>
        <circle cx="22" cy="7" r="1.45" fill="${acc}" fill-opacity="0.90"/>
        <circle cx="35" cy="7" r="1.5" fill="${sky}" fill-opacity="0.78"/>
      </svg>
    `);
  }

  if (id === 'stellar-astrolabe') {
    const starSilver = dark ? '#E6E4DC' : '#4E4A42';
    return encodeSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" width="44" height="14" viewBox="0 0 44 14">
        <path d="M10.5 3.6 A3.6 3.6 0 1 0 14 9.2 A2.9 2.9 0 1 1 10.5 3.6 Z" fill="${gold}" fill-opacity="0.76"/>
        <path d="M22 1 L24 5.2 L28.2 7 L24 8.8 L22 13 L20 8.8 L15.8 7 L20 5.2 Z" fill="${starSilver}" fill-opacity="0.78"/>
        <circle cx="22" cy="7" r="1.3" fill="${gold}" fill-opacity="0.88"/>
        <circle cx="34" cy="7" r="1.5" fill="${grn}" fill-opacity="0.65"/>
      </svg>
    `);
  }

  return encodeSvgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" width="44" height="14" viewBox="0 0 44 14">
      <circle cx="8" cy="7" r="1.6" fill="${acc}" fill-opacity="0.55"/>
      <path d="M22 1 L24.2 5.2 L28.5 7 L24.2 8.8 L22 13 L19.8 8.8 L15.5 7 L19.8 5.2 Z" fill="${grn}" fill-opacity="0.68"/>
      <circle cx="36" cy="7" r="1.6" fill="${acc}" fill-opacity="0.55"/>
    </svg>
  `);
}

export function getPresetCatalog() {
  return PRESET_ORDER.map(id => {
    const p = THEME_PRESETS[id];
    return {
      id: p.id,
      group: p.group || 'classic',
      seasonTag: p.seasonTag || '',
      seasonTagEn: p.seasonTagEn || '',
      badgeTag: p.badgeTag || '',
      badgeTagEn: p.badgeTagEn || '',
      glyph: p.glyph || '',
      name: p.name,
      label: p.label,
      tagline: p.tagline,
      taglineEn: p.taglineEn || '',
      themeMode: p.themeMode,
      cornerRadius: p.cornerRadius,
      proseLineHeight: p.proseLineHeight,
      sidebarAccents: p.sidebarAccents,
      canvasPattern: p.canvasPattern,
      patternOpacity: p.patternOpacity,
      decorPack: p.decorPack,
      counterpart: p.counterpart || '',
      swatches: p.swatches,
      lightSwatches: p.lightSwatches || null,
      darkSwatches: p.darkSwatches || null,
    };
  });
}

export function getPatternCatalog() {
  return CANVAS_PATTERN_ORDER.map(id => CANVAS_PATTERNS[id]);
}

export function getDecorCatalog() {
  return DECOR_PACK_ORDER.map(id => DECOR_PACKS[id]);
}
