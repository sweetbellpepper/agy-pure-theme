import { createHash } from 'node:crypto';
import { NATIVE_MONO_FALLBACK, NATIVE_SANS_FALLBACK } from './config.mjs';

function buildPaletteCss(dark, hasWp, preset) {
  if (preset === 'obsidian-minimal') {
    return `
      :root, html, body {
        color-scheme: dark !important;
        --background: #0b0c0e !important;
        --foreground: #e4e4e7 !important;
        --primary: #d4d4d8 !important;
        --primary-foreground: #09090b !important;
        --link: #a1a1aa !important;
        --error: #f87171 !important;
        --warning: #fbbf24 !important;
        --success: #4ade80 !important;
        --secondary: rgba(255, 255, 255, 0.06) !important;
        --secondary-foreground: #d4d4d8 !important;
        --muted: rgba(255, 255, 255, 0.04) !important;
        --muted-foreground: #a1a1aa !important;
        --placeholder: #71717a !important;
        --sidebar: #111215 !important;
        --sidebar-secondary: rgba(255, 255, 255, 0.08) !important;
        --sidebar-muted: rgba(255, 255, 255, 0.045) !important;
        --content: ${hasWp ? 'transparent' : '#0b0c0e'} !important;
        --card: #16181d !important;
        --card-border: rgba(255, 255, 255, 0.09) !important;
        --card-edge: rgba(255, 255, 255, 0.08) !important;
        --border: rgba(255, 255, 255, 0.085) !important;
        --shell: ${hasWp ? 'transparent' : '#090a0c'} !important;
        --shell-canvas: ${hasWp ? 'transparent' : '#090a0c'} !important;
        --scrim: rgba(0, 0, 0, 0.62) !important;
        --glass: rgba(22, 24, 29, 0.92) !important;
        --glass-border: rgba(255, 255, 255, 0.1) !important;
        --glass-highlight: rgba(255, 255, 255, 0.14) !important;
        --onyx-frame: rgba(255, 255, 255, 0.07) !important;
        --onyx-well: rgba(255, 255, 255, 0.05) !important;
        --onyx-raised: #1c1e24 !important;
        --onyx-selected: rgba(255, 255, 255, 0.11) !important;
        --onyx-key: #22252c !important;
        --home-glow: rgba(255, 255, 255, 0.04) !important;
        --code-foreground: #e4e4e7 !important;
        --syntax-comment: #71717a !important;
        --syntax-punctuation: #a1a1aa !important;
        --syntax-property: #f472b6 !important;
        --syntax-string: #86efac !important;
        --syntax-keyword: #93c5fd !important;
        --syntax-function: #d8b4fe !important;
        --syntax-variable: #fde047 !important;
        --syntax-default-fg: #e4e4e7 !important;
      }
      [data-testid="conversation-row-sidebar"][aria-current="page"],
      [data-testid="conversation-row-sidebar"].bg-sidebar-secondary {
        background: rgba(255, 255, 255, 0.1) !important;
      }
    `;
  }

  if (preset === 'porcelain-minimal') {
    return `
      :root, html, body {
        color-scheme: light !important;
        --background: #faf8f5 !important;
        --foreground: #1c1917 !important;
        --primary: #44403c !important;
        --primary-foreground: #faf8f5 !important;
        --link: #292524 !important;
        --error: #dc2626 !important;
        --warning: #b45309 !important;
        --success: #15803d !important;
        --secondary: rgba(28, 25, 23, 0.055) !important;
        --secondary-foreground: #44403c !important;
        --muted: rgba(28, 25, 23, 0.04) !important;
        --muted-foreground: #57534e !important;
        --placeholder: #78716c !important;
        --sidebar: #f3f0ea !important;
        --sidebar-secondary: rgba(28, 25, 23, 0.075) !important;
        --sidebar-muted: rgba(28, 25, 23, 0.045) !important;
        --content: ${hasWp ? 'transparent' : '#faf8f5'} !important;
        --card: #ffffff !important;
        --card-border: rgba(28, 25, 23, 0.1) !important;
        --card-edge: rgba(28, 25, 23, 0.09) !important;
        --border: rgba(28, 25, 23, 0.09) !important;
        --shell: ${hasWp ? 'transparent' : '#f3f0ea'} !important;
        --shell-canvas: ${hasWp ? 'transparent' : '#f3f0ea'} !important;
        --scrim: rgba(28, 25, 23, 0.2) !important;
        --glass: rgba(255, 255, 255, 0.92) !important;
        --glass-border: rgba(28, 25, 23, 0.09) !important;
        --glass-highlight: #ffffff !important;
        --onyx-frame: #ebe6de !important;
        --onyx-well: rgba(28, 25, 23, 0.05) !important;
        --onyx-raised: #ffffff !important;
        --onyx-selected: rgba(120, 113, 108, 0.14) !important;
        --onyx-key: #ffffff !important;
        --home-glow: rgba(120, 113, 108, 0.06) !important;
        --code-foreground: #1c1917 !important;
        --syntax-comment: #78716c !important;
        --syntax-punctuation: #57534e !important;
        --syntax-property: #9f1239 !important;
        --syntax-string: #166534 !important;
        --syntax-keyword: #1e40af !important;
        --syntax-function: #6b21a8 !important;
        --syntax-variable: #9a3412 !important;
        --syntax-default-fg: #1c1917 !important;
      }
      [role="dialog"],
      [role="menu"],
      .agy-fastpick,
      .quick-input-widget {
        color: #1c1917 !important;
        background-color: #ffffff !important;
        border-color: rgba(28, 25, 23, 0.12) !important;
      }
      [data-testid="conversation-row-sidebar"][aria-current="page"],
      [data-testid="conversation-row-sidebar"].bg-sidebar-secondary {
        background: rgba(120, 113, 108, 0.14) !important;
        color: #1c1917 !important;
      }
    `;
  }

  if (dark) {
    return `
      :root, html, body {
        color-scheme: dark !important;
        --background: #0c101b !important;
        --foreground: #f1f5f9 !important;
        --primary: #60a5fa !important;
        --primary-foreground: #090d16 !important;
        --link: #93c5fd !important;
        --error: #f87171 !important;
        --warning: #fbbf24 !important;
        --success: #4ade80 !important;
        --secondary: rgba(255, 255, 255, 0.085) !important;
        --secondary-foreground: #cbd5e1 !important;
        --muted: rgba(255, 255, 255, 0.05) !important;
        --muted-foreground: #a8b7cc !important;
        --placeholder: #94a3b8 !important;
        --sidebar: #0e1320 !important;
        --sidebar-secondary: rgba(255, 255, 255, 0.095) !important;
        --sidebar-muted: rgba(255, 255, 255, 0.055) !important;
        --content: ${hasWp ? 'transparent' : '#0c101b'} !important;
        --card: rgba(18, 24, 38, 0.88) !important;
        --card-border: rgba(255, 255, 255, 0.13) !important;
        --card-edge: rgba(255, 255, 255, 0.12) !important;
        --border: rgba(255, 255, 255, 0.1) !important;
        --shell: ${hasWp ? 'transparent' : '#090d17'} !important;
        --shell-canvas: ${hasWp ? 'transparent' : '#090d17'} !important;
        --scrim: rgba(2, 6, 18, 0.56) !important;
        --glass: rgba(18, 24, 38, 0.82) !important;
        --glass-border: rgba(255, 255, 255, 0.14) !important;
        --glass-highlight: rgba(255, 255, 255, 0.22) !important;
        --onyx-frame: rgba(255, 255, 255, 0.09) !important;
        --onyx-well: rgba(255, 255, 255, 0.07) !important;
        --onyx-raised: rgba(24, 31, 48, 0.9) !important;
        --onyx-selected: rgba(96, 165, 250, 0.2) !important;
        --onyx-key: rgba(30, 38, 58, 0.92) !important;
        --home-glow: rgba(96, 165, 250, 0.12) !important;
        --editor-selection-background: rgba(96, 165, 250, 0.3) !important;
        --editor-comment-selection-background: rgba(96, 165, 250, 0.2) !important;
        --editor-diff-inserted-line-background: rgba(34, 197, 94, 0.15) !important;
        --editor-diff-removed-line-background: rgba(248, 113, 113, 0.18) !important;
        --editor-diff-inserted-text-background: rgba(34, 197, 94, 0.28) !important;
        --editor-diff-removed-text-background: rgba(248, 113, 113, 0.3) !important;
        --chart-1: #60a5fa !important;
        --chart-2: #fbbf24 !important;
        --chart-3: #34d399 !important;
        --chart-4: #c084fc !important;
        --chart-5: #fb7185 !important;
        --chart-6: #38bdf8 !important;
        --code-foreground: #e2e8f0 !important;
        --syntax-comment: #7f8ea3 !important;
        --syntax-punctuation: #94a3b8 !important;
        --syntax-property: #f472b6 !important;
        --syntax-string: #86efac !important;
        --syntax-keyword: #7dd3fc !important;
        --syntax-function: #c4b5fd !important;
        --syntax-variable: #fcd34d !important;
        --syntax-default-fg: #e2e8f0 !important;
      }
      [data-testid="conversation-row-sidebar"][aria-current="page"],
      [data-testid="conversation-row-sidebar"].bg-sidebar-secondary {
        background: rgba(96, 165, 250, 0.18) !important;
      }
    `;
  }

  return `
    :root, html, body {
      color-scheme: light !important;
      --background: #ffffff !important;
      --foreground: #0f172a !important;
      --primary: #2563eb !important;
      --primary-foreground: #ffffff !important;
      --link: #1d4ed8 !important;
      --error: #dc2626 !important;
      --warning: #b45309 !important;
      --success: #15803d !important;
      --secondary: rgba(15, 23, 42, 0.065) !important;
      --secondary-foreground: #334155 !important;
      --muted: rgba(15, 23, 42, 0.048) !important;
      --muted-foreground: #475569 !important;
      --placeholder: #64748b !important;
      --sidebar: #f8fafc !important;
      --sidebar-secondary: rgba(15, 23, 42, 0.08) !important;
      --sidebar-muted: rgba(15, 23, 42, 0.05) !important;
      --content: ${hasWp ? 'transparent' : '#ffffff'} !important;
      --card: ${hasWp ? 'rgba(255, 255, 255, 0.84)' : '#ffffff'} !important;
      --card-border: rgba(15, 23, 42, 0.11) !important;
      --card-edge: rgba(15, 23, 42, 0.12) !important;
      --border: rgba(15, 23, 42, 0.1) !important;
      --shell: ${hasWp ? 'transparent' : '#f8fafc'} !important;
      --shell-canvas: ${hasWp ? 'transparent' : '#f8fafc'} !important;
      --scrim: rgba(15, 23, 42, 0.24) !important;
      --glass: rgba(255, 255, 255, 0.84) !important;
      --glass-border: rgba(15, 23, 42, 0.1) !important;
      --glass-highlight: rgba(255, 255, 255, 0.96) !important;
      --onyx-frame: rgba(241, 245, 249, 0.88) !important;
      --onyx-well: rgba(15, 23, 42, 0.06) !important;
      --onyx-raised: rgba(255, 255, 255, 0.94) !important;
      --onyx-selected: rgba(37, 99, 235, 0.13) !important;
      --onyx-key: rgba(255, 255, 255, 0.96) !important;
      --home-glow: rgba(37, 99, 235, 0.08) !important;
      --editor-selection-background: rgba(47, 117, 195, 0.3) !important;
      --editor-comment-selection-background: rgba(47, 117, 195, 0.2) !important;
      --editor-diff-inserted-line-background: rgba(34, 197, 94, 0.16) !important;
      --editor-diff-removed-line-background: rgba(239, 68, 68, 0.16) !important;
      --editor-diff-inserted-text-background: rgba(34, 197, 94, 0.28) !important;
      --editor-diff-removed-text-background: rgba(239, 68, 68, 0.28) !important;
      --chart-1: #1d4ed8 !important;
      --chart-2: #b45309 !important;
      --chart-3: #15803d !important;
      --chart-4: #7e22ce !important;
      --chart-5: #be123c !important;
      --chart-6: #0369a1 !important;
      --code-foreground: #0f172a !important;
      --syntax-comment: #64748b !important;
      --syntax-punctuation: #475569 !important;
      --syntax-property: #be185d !important;
      --syntax-string: #15803d !important;
      --syntax-keyword: #0369a1 !important;
      --syntax-function: #6d28d9 !important;
      --syntax-variable: #b45309 !important;
      --syntax-default-fg: #0f172a !important;
    }
    [role="dialog"],
    [role="menu"],
    .agy-fastpick,
    .quick-input-widget,
    body[data-agy-theme] .surface-opaque,
    body[data-agy-theme] .surface-glass {
      color: #0f172a !important;
    }
    [role="dialog"],
    [role="menu"],
    .agy-fastpick.surface-glass,
    .quick-input-widget.surface-glass {
      background-color: rgba(255, 255, 255, 0.94) !important;
      border-color: rgba(15, 23, 42, 0.12) !important;
    }
    [data-testid="conversation-row-sidebar"][aria-current="page"],
    [data-testid="conversation-row-sidebar"].bg-sidebar-secondary {
      background: rgba(37, 99, 235, 0.13) !important;
      color: #0f172a !important;
    }
  `;
}

function buildImmersionCss(dark, material, blurPx, satPct, hasWp) {
  if (!hasWp) return '';
  const auxBg = material === 'solid'
    ? (dark ? '#111827' : '#ffffff')
    : material === 'frosted'
      ? (dark ? 'rgba(15, 21, 35, 0.86)' : 'rgba(255, 255, 255, 0.86)')
      : (dark
        ? 'linear-gradient(165deg, rgba(14,20,35,0.74), rgba(10,15,28,0.64))'
        : 'linear-gradient(165deg, rgba(255,255,255,0.74), rgba(246,249,255,0.62))');
  return `
    html, body { background-color: transparent !important; }
    #root,
    .agy-shell,
    body[data-agy-theme] .agy-shell,
    .agy-inset-shell,
    body[data-agy-theme] .agy-inset-shell,
    .agy-sheet,
    .agy-sheet[data-sheet-inset],
    .agy-sheet[data-sheet-inset] [data-main-content-body],
    [data-main-content-body],
    [data-testid="conversation-view"],
    .browser-hole-opaque > .flex-1.min-h-0.flex.flex-col {
      background: transparent !important;
      background-color: transparent !important;
    }
    .agy-sheet[data-sheet-inset] [data-main-content-body]::after {
      box-shadow: inset 0 0 0 0.5px ${dark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)'} !important;
    }
    .agy-inset-shell [data-side-panel-body] {
      background: ${auxBg} !important;
      ${material !== 'solid' ? `backdrop-filter: blur(${Math.max(12, blurPx - 4)}px) saturate(${satPct}%) !important;` : ''}
      border-color: ${dark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.1)'} !important;
    }
    .agy-inset-shell [data-side-panel-strip] {
      background: transparent !important;
      border-bottom-color: ${dark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)'} !important;
    }
    #root { position: relative !important; z-index: 1 !important; }
    [data-testid="conversation-list-sidebar"],
    [data-testid="conversation-list-sidebar"] .bg-sidebar {
      background: transparent !important;
    }
    .absolute.bottom-0.z-10.pointer-events-none.left-4,
    .absolute.bottom-0.z-10.pointer-events-none {
      background: transparent !important;
      background-image: none !important;
    }
  `;
}

function buildMaterialCss(dark, material, blurPx, satPct, readingOn, hasWp, preset) {
  const isNeutralMinimal = preset === 'obsidian-minimal' || preset === 'porcelain-minimal';
  if (material === 'liquid') {
    const titleBg = dark
      ? 'linear-gradient(180deg, rgba(14,19,34,0.72), rgba(12,17,30,0.58))'
      : 'linear-gradient(180deg, rgba(255,255,255,0.68), rgba(246,249,255,0.52))';
    const sidebarBg = dark
      ? 'linear-gradient(180deg, rgba(16,22,38,0.66) 0%, rgba(11,16,30,0.56) 100%)'
      : 'linear-gradient(180deg, rgba(255,255,255,0.64) 0%, rgba(246,249,255,0.48) 100%)';
    const composerBg = dark
      ? 'linear-gradient(145deg, rgba(28,35,58,0.72) 0%, rgba(16,22,38,0.58) 54%, rgba(24,31,52,0.68) 100%)'
      : 'linear-gradient(145deg, rgba(255,255,255,0.76) 0%, rgba(246,249,255,0.56) 54%, rgba(240,245,255,0.66) 100%)';
    const bubbleBg = dark
      ? 'linear-gradient(135deg, rgba(40,52,86,0.74) 0%, rgba(26,34,58,0.62) 100%)'
      : 'linear-gradient(135deg, rgba(255,255,255,0.82) 0%, rgba(242,247,255,0.66) 100%)';
    const cardBg = dark
      ? 'linear-gradient(145deg, rgba(22,29,48,0.72) 0%, rgba(14,19,34,0.64) 100%)'
      : 'linear-gradient(145deg, rgba(255,255,255,0.82) 0%, rgba(246,249,255,0.72) 100%)';
    // Translucent tinted glass without per-message backdrop-filter for butter-smooth long conversation scrolling
    const readingBg = dark
      ? 'linear-gradient(160deg, rgba(14,19,33,0.74) 0%, rgba(11,15,27,0.66) 100%)'
      : 'linear-gradient(160deg, rgba(255,255,255,0.76) 0%, rgba(248,250,255,0.68) 100%)';
    const rim = dark ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.82)';
    const innerTop = dark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.95)';
    const innerBot = dark ? 'rgba(129,140,248,0.18)' : 'rgba(99,102,241,0.13)';
    const shadow = dark
      ? '0 16px 42px rgba(0,0,0,0.44), 0 2px 10px rgba(0,0,0,0.24)'
      : '0 14px 36px rgba(15,23,42,0.12), 0 2px 8px rgba(15,23,42,0.05)';
    const softShadow = dark ? '0 10px 26px rgba(0,0,0,0.34)' : '0 8px 24px rgba(15,23,42,0.08)';

    return `
      .shrink-0.flex.bg-sidebar {
        position: relative !important;
        z-index: 90 !important;
        background: ${titleBg} !important;
        backdrop-filter: blur(${Math.max(12, blurPx - 4)}px) saturate(${satPct}%) !important;
        border-bottom: 1px solid ${dark ? 'rgba(255,255,255,0.09)' : 'rgba(255,255,255,0.62)'} !important;
        box-shadow: inset 0 -1px 0 ${dark ? 'rgba(0,0,0,0.25)' : 'rgba(15,23,42,0.04)'} !important;
      }
      [data-testid="title-menu-bar"] {
        background: transparent !important;
        backdrop-filter: none !important;
        border: 0 !important;
        box-shadow: none !important;
      }
      [data-testid="sidebar-split"] > div:first-child .bg-sidebar.h-full {
        background: ${sidebarBg} !important;
        backdrop-filter: blur(${blurPx}px) saturate(${satPct}%) !important;
        border-right: 1px solid ${dark ? 'rgba(255,255,255,0.11)' : 'rgba(255,255,255,0.7)'} !important;
        box-shadow: inset -1px 0 0 ${dark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.85)'} !important;
      }
      [data-testid="sidebar-split"] > div:first-child .bg-background,
      [data-testid="sidebar-split"] > div:first-child .bg-card {
        background: ${dark ? 'rgba(255,255,255,0.085)' : 'rgba(255,255,255,0.68)'} !important;
        border: 1px solid ${dark ? 'rgba(255,255,255,0.13)' : 'rgba(255,255,255,0.84)'} !important;
        box-shadow: ${dark ? 'inset 0 1px 0 rgba(255,255,255,0.14)' : '0 2px 8px rgba(15,23,42,0.05), inset 0 1px 0 rgba(255,255,255,0.92)'} !important;
        backdrop-filter: blur(12px) saturate(160%) !important;
      }
      [data-testid="conversation-row-sidebar"][data-active="true"],
      [data-testid="conversation-row-sidebar"][aria-current="page"],
      [data-testid="conversation-row-sidebar"].bg-onyx-selected {
        background: ${dark ? 'rgba(99,102,241,0.22)' : 'rgba(255,255,255,0.72)'} !important;
        box-shadow: inset 0 1px 0 ${dark ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.9)'} !important;
      }
      [data-testid="agent-input-box"] { background: transparent !important; backdrop-filter: none !important; }
      .surface-composer { background: transparent !important; padding: 0 !important; border-radius: 22px !important; }
      .surface-composer-card {
        background: ${composerBg} !important;
        backdrop-filter: blur(${blurPx}px) saturate(${satPct}%) brightness(${dark ? 1.04 : 1.05}) !important;
        border: 1px solid ${rim} !important;
        border-radius: 21px !important;
        box-shadow: ${shadow}, inset 0 1.5px 1px ${innerTop}, inset 0 -1px 2px ${innerBot} !important;
        transition: box-shadow .2s ease, border-color .2s ease !important;
      }
      .surface-composer-card:focus-within {
        border-color: ${dark ? 'rgba(129,140,248,0.52)' : 'rgba(99,102,241,0.45)'} !important;
        box-shadow: ${shadow}, 0 0 0 1px ${dark ? 'rgba(129,140,248,0.25)' : 'rgba(99,102,241,0.18)'}, inset 0 1.5px 1px ${innerTop} !important;
      }
      [data-testid="user-message-bubble"], .agy-user-bubble {
        background: ${bubbleBg} !important;
        border: 1px solid ${rim} !important;
        box-shadow: ${softShadow}, inset 0 1px 0 ${innerTop}, inset 0 -1px 1px ${innerBot} !important;
      }
      .artifact-card,
      [data-testid="step-plan"],
      [data-testid="changed-files-card"] > div,
      [data-testid="changed-files-card-header"] {
        background: ${cardBg} !important;
        border-color: ${rim} !important;
        box-shadow: ${softShadow}, inset 0 1px 0 ${innerTop} !important;
      }
      ${readingOn && hasWp ? `
      [data-testid="planner-response-text"],
      [data-testid="agent-response"] > div:has(> .prose, > .markdown-body) {
        background: ${readingBg} !important;
        border: 1px solid ${dark ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.68)'} !important;
        border-radius: 16px !important;
        padding: 12px 16px !important;
        box-shadow: ${dark ? '0 8px 24px rgba(0,0,0,0.22)' : '0 6px 20px rgba(15,23,42,0.06)'}, inset 0 1px 0 ${dark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.85)'} !important;
      }
      ` : ''}
      [data-testid="planner-response-text"] pre {
        background: ${dark ? 'rgba(9,13,24,0.82)' : 'rgba(248,250,255,0.86)'} !important;
        border: 1px solid ${dark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.08)'} !important;
        border-radius: 12px !important;
      }
    `;
  }

  if (material === 'frosted') {
    const fBg = dark ? 'rgba(18, 24, 39, 0.86)' : 'rgba(255, 255, 255, 0.86)';
    const fSide = dark ? 'rgba(14, 19, 32, 0.88)' : 'rgba(248, 250, 252, 0.88)';
    const fBorder = dark ? 'rgba(148, 163, 184, 0.22)' : 'rgba(15, 23, 42, 0.11)';
    const fBlur = Math.max(8, blurPx);
    return `
      .shrink-0.flex.bg-sidebar {
        position: relative !important;
        z-index: 90 !important;
        background: ${fSide} !important;
        backdrop-filter: blur(${fBlur}px) saturate(118%) !important;
        border-color: ${fBorder} !important;
        box-shadow: none !important;
      }
      [data-testid="title-menu-bar"] { background: transparent !important; backdrop-filter: none !important; border: 0 !important; box-shadow: none !important; }
      [data-testid="sidebar-split"] > div:first-child .bg-sidebar.h-full {
        background: ${fSide} !important;
        backdrop-filter: blur(${fBlur}px) saturate(118%) !important;
        border-color: ${fBorder} !important;
        box-shadow: none !important;
      }
      [data-testid="sidebar-split"] > div:first-child .bg-background,
      [data-testid="sidebar-split"] > div:first-child .bg-card {
        background: ${dark ? 'rgba(30, 38, 56, 0.84)' : 'rgba(255, 255, 255, 0.86)'} !important;
        border: 1px solid ${fBorder} !important;
        box-shadow: none !important;
      }
      [data-testid="agent-input-box"] { background: transparent !important; backdrop-filter: none !important; }
      .surface-composer { background: transparent !important; padding: 0 !important; border-radius: 16px !important; }
      .surface-composer-card {
        background: ${fBg} !important;
        backdrop-filter: blur(${fBlur}px) saturate(118%) !important;
        border: 1px solid ${fBorder} !important;
        box-shadow: 0 4px 14px rgba(0, 0, 0, ${dark ? '0.26' : '0.06'}) !important;
      }
      [data-testid="user-message-bubble"], .agy-user-bubble,
      .artifact-card, [data-testid="step-plan"], [data-testid="changed-files-card"] > div, [data-testid="changed-files-card-header"] {
        background: ${fBg} !important;
        border: 1px solid ${fBorder} !important;
        box-shadow: 0 4px 14px rgba(0, 0, 0, ${dark ? '0.24' : '0.05'}) !important;
      }
      ${readingOn && hasWp ? `
      [data-testid="planner-response-text"],
      [data-testid="agent-response"] > div:has(> .prose, > .markdown-body) {
        background: ${dark ? 'rgba(16, 22, 36, 0.84)' : 'rgba(255, 255, 255, 0.86)'} !important;
        border: 1px solid ${fBorder} !important;
        border-radius: 14px !important;
        padding: 12px 15px !important;
        box-shadow: none !important;
      }
      ` : ''}
    `;
  }

  // solid
  const sSide = isNeutralMinimal ? (dark ? '#111215' : '#f3f0ea') : (dark ? '#0f1422' : '#f8fafc');
  const sCard = isNeutralMinimal ? (dark ? '#16181d' : '#ffffff') : (dark ? '#161e31' : '#ffffff');
  const sBubble = isNeutralMinimal ? (dark ? '#1d2027' : '#efece6') : (dark ? '#1e2942' : '#f1f5f9');
  const sBorder = isNeutralMinimal
    ? (dark ? 'rgba(255, 255, 255, 0.09)' : 'rgba(28, 25, 23, 0.1)')
    : (dark ? 'rgba(148, 163, 184, 0.2)' : 'rgba(15, 23, 42, 0.12)');
  return `
    .shrink-0.flex.bg-sidebar {
      position: relative !important;
      z-index: 90 !important;
      background: ${sSide} !important;
      backdrop-filter: none !important;
      border-color: ${sBorder} !important;
      box-shadow: none !important;
    }
    [data-testid="title-menu-bar"] { background: transparent !important; backdrop-filter: none !important; border: 0 !important; box-shadow: none !important; }
    [data-testid="sidebar-split"] > div:first-child .bg-sidebar.h-full {
      background: ${sSide} !important;
      backdrop-filter: none !important;
      border-color: ${sBorder} !important;
      box-shadow: none !important;
    }
    [data-testid="sidebar-split"] > div:first-child .bg-background,
    [data-testid="sidebar-split"] > div:first-child .bg-card {
      background: ${sCard} !important;
      border: 1px solid ${sBorder} !important;
      backdrop-filter: none !important;
      box-shadow: none !important;
    }
    [data-testid="agent-input-box"] { background: transparent !important; backdrop-filter: none !important; }
    .surface-composer { background: transparent !important; padding: 0 !important; border-radius: 16px !important; }
    .surface-composer-card, .artifact-card, [data-testid="step-plan"],
    [data-testid="changed-files-card"] > div, [data-testid="changed-files-card-header"] {
      background: ${sCard} !important;
      backdrop-filter: none !important;
      border: 1px solid ${sBorder} !important;
      box-shadow: 0 2px 10px rgba(0, 0, 0, ${dark ? '0.28' : '0.05'}) !important;
    }
    [data-testid="user-message-bubble"], .agy-user-bubble {
      background: ${sBubble} !important;
      backdrop-filter: none !important;
      border: 1px solid ${sBorder} !important;
      box-shadow: none !important;
    }
    ${readingOn && hasWp ? `
    [data-testid="planner-response-text"],
    [data-testid="agent-response"] > div:has(> .prose, > .markdown-body) {
      background: ${sCard} !important;
      backdrop-filter: none !important;
      border: 1px solid ${sBorder} !important;
      border-radius: 14px !important;
      padding: 12px 16px !important;
      box-shadow: none !important;
    }
    ` : ''}
  `;
}

function buildScrollbarAndContainmentCss(dark, preset) {
  const thumb = dark ? 'rgba(255, 255, 255, 0.18)' : 'rgba(15, 23, 42, 0.18)';
  const thumbHover = dark ? 'rgba(255, 255, 255, 0.34)' : 'rgba(15, 23, 42, 0.34)';
  const linkColor = preset === 'obsidian-minimal'
    ? '#a1a1aa'
    : preset === 'porcelain-minimal'
      ? '#57534e'
      : (dark ? '#67e8f9' : '#0369a1');
  const menuBg = preset === 'obsidian-minimal'
    ? 'rgba(22, 24, 29, 0.96)'
    : preset === 'porcelain-minimal'
      ? 'rgba(255, 255, 255, 0.98)'
      : (dark ? 'rgba(18, 24, 38, 0.94)' : 'rgba(255, 255, 255, 0.96)');

  return `
    /* Sleek thin rounded scrollbars */
    ::-webkit-scrollbar { width: 6px; height: 6px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb {
      background: ${thumb};
      border-radius: 999px;
      border: 1px solid transparent;
    }
    ::-webkit-scrollbar-thumb:hover { background: ${thumbHover}; }
    ::-webkit-scrollbar-corner { background: transparent; }

    /* Wide Markdown table & code block containment */
    [data-testid="planner-response-text"],
    [data-testid="agent-response"] > div:has(> .prose, > .markdown-body) {
      max-width: 100% !important;
      min-width: 0 !important;
      box-sizing: border-box !important;
      overflow-x: clip !important;
    }
    .md-table-bleed [data-testid="planner-response-text"] .md-table-host,
    .md-table-bleed [data-testid="planner-response-text"] .md-table-host[data-width-mode],
    .md-table-bleed [data-testid="agent-response"] .md-table-host[data-width-mode],
    [data-testid="planner-response-text"] .md-table-host {
      width: 100% !important;
      min-width: 0 !important;
      max-width: 100% !important;
      margin-inline: 0 !important;
      margin-inline-start: 0 !important;
      transform: none !important;
    }
    [data-testid="planner-response-text"] .md-table-scroll {
      width: 100% !important;
      max-width: 100% !important;
      overflow-x: auto !important;
      box-sizing: border-box !important;
    }
    [data-testid="planner-response-text"] .agy-md-table {
      background: ${dark ? 'rgba(15, 23, 42, 0.52)' : 'rgba(255, 255, 255, 0.88)'} !important;
      border-color: ${dark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(15, 23, 42, 0.13)'} !important;
    }
    [data-testid="planner-response-text"] table.md-table-el thead th {
      background: ${dark ? 'rgba(30, 41, 59, 0.72)' : 'rgba(241, 245, 249, 0.92)'} !important;
      color: ${dark ? '#f1f5f9' : '#0f172a'} !important;
    }
    [data-testid="planner-response-text"] :is(pre, img, svg, .katex-display, .md-math-display, blockquote) {
      max-width: 100% !important;
      box-sizing: border-box !important;
    }
    [data-testid="planner-response-text"] pre { overflow-x: auto !important; }
    [data-testid="tool-group-collapsible"],
    [data-testid="worked-for-collapsible"] {
      color: ${linkColor} !important;
      font-weight: 500 !important;
    }
    [data-testid="title-menu-bar"] .border-menu-border {
      background: ${menuBg} !important;
      backdrop-filter: blur(18px) saturate(160%) !important;
      border-color: ${dark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(15, 23, 42, 0.12)'} !important;
      box-shadow: ${dark ? '0 14px 36px rgba(0, 0, 0, 0.5)' : '0 10px 28px rgba(15, 23, 42, 0.14)'} !important;
    }
  `;
}

function buildFontCss(uiFont, monoFont) {
  if (!uiFont && !monoFont) return '';
  const uiStack = uiFont ? `"${uiFont}", ${NATIVE_SANS_FALLBACK}` : '';
  const monoStack = monoFont ? `"${monoFont}", ${NATIVE_MONO_FALLBACK}` : '';
  return `
    ${uiStack ? `
    :root, html, body {
      --font-sans: ${uiStack} !important;
      --default-font-family: ${uiStack} !important;
      --sdk-font-family: ${uiStack} !important;
      font-family: ${uiStack} !important;
    }
    body, button, input, textarea, select, [contenteditable="true"],
    [data-testid="conversation-view"], [data-testid="planner-response-text"] > :not(.katex):not(.katex-display),
    [data-testid="user-message-bubble"], [data-testid="sidebar-split"],
    [data-testid="title-menu-bar"], [role="menu"], [role="dialog"] {
      font-family: ${uiStack} !important;
    }` : ''}
    ${monoStack ? `
    :root, html, body {
      --font-mono: ${monoStack} !important;
      --default-mono-font-family: ${monoStack} !important;
      --sdk-font-family-mono: ${monoStack} !important;
    }
    code:not(.katex *), pre, pre code, kbd, samp, .font-mono,
    [data-testid="planner-response-text"] code:not(.katex *),
    [data-testid="planner-response-text"] pre {
      font-family: ${monoStack} !important;
    }` : ''}
    /* Preserve KaTeX math glyph hierarchy (KaTeX_Math, KaTeX_Size1..4) and icon fonts */
    .katex { font-family: KaTeX_Main, "Times New Roman", serif; }
    .codicon { font-family: codicon !important; }
    .material-symbols-outlined { font-family: "Material Symbols Outlined" !important; }
  `;
}

function buildSingleVariant(config, { dark, customCss = '', wallpaperDataUri = '' }) {
  const hasWp = Boolean(wallpaperDataUri);
  const strength = config.glassStrength;
  const blurPx = config.material === 'liquid'
    ? Math.round(14 + strength * 14)
    : config.material === 'frosted'
      ? Math.round(8 + strength * 10)
      : 0;
  const satPct = config.material === 'liquid' ? Math.round(150 + strength * 55) : 120;

  const css = [
    buildPaletteCss(dark, hasWp, config.preset),
    buildImmersionCss(dark, config.material, blurPx, satPct, hasWp),
    buildMaterialCss(dark, config.material, blurPx, satPct, config.readingSurface, hasWp, config.preset),
    buildScrollbarAndContainmentCss(dark, config.preset),
    buildFontCss(config.uiFont, config.monoFont),
    customCss ? `/* User custom.css */\n${customCss}` : '',
  ].filter(Boolean).join('\n');

  const wallpaper = hasWp
    ? {
        dataUri: wallpaperDataUri,
        opacity: config.wallpaperOpacity,
        blur: config.wallpaperBlur,
        scrim: config.wallpaperScrim,
        baseColor: dark ? '#090d16' : '#f4f7fc',
        veil: dark
          ? `linear-gradient(180deg, rgba(7,11,22,${(config.wallpaperScrim * 0.94).toFixed(3)}) 0%, rgba(9,13,26,${config.wallpaperScrim.toFixed(3)}) 55%, rgba(6,10,20,${Math.min(0.95, config.wallpaperScrim + 0.1).toFixed(3)}) 100%)`
          : `linear-gradient(180deg, rgba(248,250,255,${(config.wallpaperScrim * 0.88).toFixed(3)}) 0%, rgba(245,248,255,${config.wallpaperScrim.toFixed(3)}) 55%, rgba(242,246,255,${Math.min(0.93, config.wallpaperScrim + 0.08).toFixed(3)}) 100%)`,
      }
    : null;

  const symbolColor = config.preset === 'porcelain-minimal'
    ? '#292524'
    : config.preset === 'obsidian-minimal'
      ? '#e4e4e7'
      : (dark ? '#e2e8f0' : '#1e293b');

  return {
    dark,
    css,
    wallpaper,
    titleBar: { color: '#00000000', symbolColor },
  };
}

export function buildThemeBundle(config, {
  customCss = '',
  wallpaperDataUri = '',
  wallpaperLightUri = '',
  wallpaperDarkUri = '',
  resolvedDark = null,
} = {}) {
  let payload;

  if (config.themeMode === 'system') {
    const lightUri = wallpaperLightUri || wallpaperDataUri;
    const darkUri = wallpaperDarkUri || wallpaperDataUri;
    payload = {
      themeMode: 'system',
      variants: {
        light: buildSingleVariant(config, { dark: false, customCss, wallpaperDataUri: lightUri }),
        dark: buildSingleVariant(config, { dark: true, customCss, wallpaperDataUri: darkUri }),
      },
    };
  } else {
    const dark = typeof resolvedDark === 'boolean' ? resolvedDark : config.themeMode === 'dark';
    const single = buildSingleVariant(config, {
      dark,
      customCss,
      wallpaperDataUri: wallpaperDataUri || (dark ? wallpaperDarkUri : wallpaperLightUri),
    });
    payload = {
      themeMode: config.themeMode,
      ...single,
    };
  }

  const hash = createHash('sha256')
    .update(JSON.stringify(payload))
    .digest('hex')
    .slice(0, 16);

  return { ...payload, hash };
}

export function buildApplyExpression(bundle) {
  const serialized = JSON.stringify(bundle);
  return `(() => {
    const B = ${serialized};
    const STYLE_ID = 'agy-pure-theme-style';
    const WP_ID = 'agy-pure-theme-wallpaper';
    const root = document.documentElement;
    if (!root) return { applied: false, reason: 'no-root' };

    const mq = B.themeMode === 'system' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)')
      : null;

    const pickVariant = () => {
      if (B.variants) {
        return mq?.matches ? B.variants.dark : B.variants.light;
      }
      return B;
    };

    const applyVariant = (V, force = false) => {
      const body = document.body;
      const activeDark = Boolean(V.dark);
      const prevHash = root.dataset.agyPureThemeHash || '';
      const prevMode = root.getAttribute('data-agy-pure-theme') || '';
      const existingStyle = document.getElementById(STYLE_ID);
      const existingWp = document.getElementById(WP_ID);

      if (!force && prevHash === B.hash && prevMode === (activeDark ? 'dark' : 'light') && existingStyle && (!V.wallpaper || !body || existingWp)) {
        return { applied: false, reason: 'unchanged', hash: B.hash };
      }

      if (!window.__agyPureThemeSaved) {
        const cs = typeof getComputedStyle === 'function' ? getComputedStyle(root) : null;
        window.__agyPureThemeSaved = {
          htmlClasses: {
            dark: root.classList.contains('dark'),
            darkTheme: root.classList.contains('dark-theme'),
            themeDark: root.classList.contains('theme-dark'),
            themeLight: root.classList.contains('theme-light'),
          },
          bodyClasses: body ? {
            dark: body.classList.contains('dark'),
            darkTheme: body.classList.contains('dark-theme'),
            themeDark: body.classList.contains('theme-dark'),
            themeLight: body.classList.contains('theme-light'),
          } : null,
          titleBar: {
            sidebarBg: cs?.getPropertyValue('--sidebar')?.trim() || '',
            fgColor: cs?.getPropertyValue('--secondary-foreground')?.trim() || '',
          },
        };
      } else if (body && !window.__agyPureThemeSaved.bodyClasses) {
        window.__agyPureThemeSaved.bodyClasses = {
          dark: body.classList.contains('dark'),
          darkTheme: body.classList.contains('dark-theme'),
          themeDark: body.classList.contains('theme-dark'),
          themeLight: body.classList.contains('theme-light'),
        };
      }

      root.classList.toggle('dark', activeDark);
      root.classList.toggle('dark-theme', activeDark);
      root.classList.toggle('theme-dark', activeDark);
      root.classList.toggle('theme-light', !activeDark);
      root.setAttribute('data-agy-pure-theme', activeDark ? 'dark' : 'light');

      const styleEl = existingStyle || document.createElement('style');
      styleEl.id = STYLE_ID;
      styleEl.textContent = V.css;
      if (!styleEl.isConnected) {
        (document.head || root).appendChild(styleEl);
      }

      const mountBodyNodes = b => {
        if (!b) return;
        b.classList.toggle('dark', activeDark);
        b.classList.toggle('dark-theme', activeDark);
        b.classList.toggle('theme-dark', activeDark);
        b.classList.toggle('theme-light', !activeDark);

        if (V.wallpaper) {
          let wp = document.getElementById(WP_ID);
          if (!wp) {
            wp = document.createElement('div');
            wp.id = WP_ID;
            b.prepend(wp);
          }
          wp.style.cssText = 'position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;';
          const base = document.createElement('div');
          base.style.cssText = 'position:absolute;inset:0;background:' + V.wallpaper.baseColor + ';';
          const img = document.createElement('div');
          img.style.cssText = [
            'position:absolute',
            'inset:-' + Math.max(0, V.wallpaper.blur * 2) + 'px',
            'background-image:url("' + V.wallpaper.dataUri + '")',
            'background-size:cover',
            'background-position:center center',
            'background-repeat:no-repeat',
            'opacity:' + V.wallpaper.opacity,
            'filter:blur(' + V.wallpaper.blur + 'px)',
          ].join(';');
          const scrim = document.createElement('div');
          scrim.style.cssText = 'position:absolute;inset:0;background:' + V.wallpaper.veil + ';';
          wp.replaceChildren(base, img, scrim);
        } else {
          document.getElementById(WP_ID)?.remove();
        }

        const tbo = window.electronNative?.setTitleBarOverlay;
        if (typeof tbo === 'function' && window.electronNative?.customWindowControls !== true) {
          try {
            const bar = document.querySelector('[data-testid="title-menu-bar"]');
            const height = Math.max(24, Math.min(48, Math.round(bar?.getBoundingClientRect()?.height || 29)));
            tbo({ color: V.titleBar.color, symbolColor: V.titleBar.symbolColor, height });
          } catch {}
        }
      };

      if (body) {
        mountBodyNodes(body);
      } else {
        window.__agyPureThemeBodyObserver?.disconnect?.();
        const tryComplete = () => {
          if (!document.body) return false;
          window.__agyPureThemeBodyObserver?.disconnect?.();
          window.__agyPureThemeBodyObserver = null;
          if (!window.__agyPureThemeSaved?.bodyClasses) {
            window.__agyPureThemeSaved = window.__agyPureThemeSaved || {};
            window.__agyPureThemeSaved.bodyClasses = {
              dark: document.body.classList.contains('dark'),
              darkTheme: document.body.classList.contains('dark-theme'),
              themeDark: document.body.classList.contains('theme-dark'),
              themeLight: document.body.classList.contains('theme-light'),
            };
          }
          mountBodyNodes(document.body);
          return true;
        };
        if (typeof MutationObserver === 'function') {
          const obs = new MutationObserver(() => { tryComplete(); });
          window.__agyPureThemeBodyObserver = obs;
          obs.observe(root, { childList: true });
        }
        document.addEventListener('DOMContentLoaded', () => { tryComplete(); }, { once: true });
      }

      root.dataset.agyPureThemeHash = B.hash;
      return { applied: true, hash: B.hash, dark: activeDark, deferredBody: !body };
    };

    // Clean up prior system color-scheme listener before registering current one
    if (window.__agyPureThemeMedia?.mq && window.__agyPureThemeMedia?.onChange) {
      window.__agyPureThemeMedia.mq.removeEventListener?.('change', window.__agyPureThemeMedia.onChange);
      window.__agyPureThemeMedia = null;
    }

    if (mq) {
      const onChange = () => { applyVariant(pickVariant(), true); };
      mq.addEventListener?.('change', onChange);
      window.__agyPureThemeMedia = { mq, onChange };
    }

    return applyVariant(pickVariant(), false);
  })()`;
}

export const REMOVE_EXPRESSION = `(() => {
  const root = document.documentElement;
  const body = document.body;
  window.__agyPureThemeBodyObserver?.disconnect?.();
  window.__agyPureThemeBodyObserver = null;
  if (window.__agyPureThemeMedia?.mq && window.__agyPureThemeMedia?.onChange) {
    window.__agyPureThemeMedia.mq.removeEventListener?.('change', window.__agyPureThemeMedia.onChange);
    window.__agyPureThemeMedia = null;
  }
  document.getElementById('agy-pure-theme-style')?.remove();
  document.getElementById('agy-pure-theme-wallpaper')?.remove();
  if (root) {
    delete root.dataset.agyPureThemeHash;
    root.removeAttribute('data-agy-pure-theme');
  }
  const saved = window.__agyPureThemeSaved;
  if (saved && root) {
    root.classList.toggle('dark', Boolean(saved.htmlClasses?.dark));
    root.classList.toggle('dark-theme', Boolean(saved.htmlClasses?.darkTheme));
    root.classList.toggle('theme-dark', Boolean(saved.htmlClasses?.themeDark));
    root.classList.toggle('theme-light', Boolean(saved.htmlClasses?.themeLight));
    if (body && saved.bodyClasses) {
      body.classList.toggle('dark', Boolean(saved.bodyClasses.dark));
      body.classList.toggle('dark-theme', Boolean(saved.bodyClasses.darkTheme));
      body.classList.toggle('theme-dark', Boolean(saved.bodyClasses.themeDark));
      body.classList.toggle('theme-light', Boolean(saved.bodyClasses.themeLight));
    }
  }
  const tbo = window.electronNative?.setTitleBarOverlay;
  if (typeof tbo === 'function' && window.electronNative?.customWindowControls !== true) {
    try {
      const hostDark = Boolean(saved?.bodyClasses?.dark || saved?.htmlClasses?.dark || window.matchMedia?.('(prefers-color-scheme: dark)')?.matches);
      const isHex = s => /^#[0-9a-f]{6}$/i.test(String(s || ''));
      const savedBg = saved?.titleBar?.sidebarBg;
      const savedFg = saved?.titleBar?.fgColor;
      const bar = document.querySelector('[data-testid="title-menu-bar"]');
      const height = Math.max(24, Math.min(48, Math.round(bar?.getBoundingClientRect()?.height || 29)));
      tbo({
        color: isHex(savedBg) ? savedBg : (hostDark ? '#131313' : '#FAFAFA'),
        symbolColor: isHex(savedFg) ? savedFg : (hostDark ? '#FAFAFA' : '#3F3F46'),
        height,
      });
    } catch {}
  }
  if (saved) delete window.__agyPureThemeSaved;
  return { removed: true };
})()`;
