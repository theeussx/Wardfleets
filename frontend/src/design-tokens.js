// Design Tokens — WardFleets
// Single source of truth for colors, spacing, typography, radii, shadows, and states.
// All UI components and pages should import from here.

export const tokens = {
  // ── Color palette (semantic) ──────────────────────────────────
  color: {
    // Brand / identity
    brand: {
      primary: '#26c6b0',       // turquesa — identidade, disponível, ação primária, foco
      primaryStrong: '#43dfc7', // hover/active/focus ring
      primaryDim: 'rgba(38,198,176,0.12)',
      primaryDimStrong: 'rgba(38,198,176,0.28)',
    },
    // Status / feedback
    success: {
      base: '#22c55e',
      strong: '#4ade80',
      dim: 'rgba(34,197,94,0.12)',
      dimStrong: 'rgba(34,197,94,0.28)',
      text: '#15803d',
      bg: '#dcfce7',
    },
    warning: {
      base: '#f4b942',          // âmbar — manutenção, pendência, atenção
      strong: '#fde047',
      dim: 'rgba(244,185,66,0.12)',
      dimStrong: 'rgba(244,185,66,0.28)',
      text: '#a16207',
      bg: '#fef9c3',
    },
    danger: {
      base: '#f07178',          // vermelho — risco, erro, ação destrutiva
      strong: '#fca5a5',
      dim: 'rgba(240,113,120,0.12)',
      dimStrong: 'rgba(240,113,120,0.28)',
      text: '#b91c1c',
      bg: '#fee2e2',
    },
    info: {
      base: '#6ca8ff',          // azul/violeta — informação secundária
      strong: '#93bbff',
      dim: 'rgba(108,168,255,0.12)',
      dimStrong: 'rgba(108,168,255,0.28)',
      text: '#1d4ed8',
      bg: '#dbeafe',
    },

    // Neutral structure
    neutral: {
      bg: '#09111f',            // page background
      surface: '#111c2f',       // primary surface (cards, sidebar, header)
      surfaceRaised: '#16243a', // elevated surface (modals, dropdowns, hover rows)
      surfaceSunken: '#0b1628', // input backgrounds
      border: '#263751',        // default border
      borderSoft: 'rgba(144,165,196,0.14)', // subtle divider
      borderStrong: '#334155',  // stronger border for inputs, tables
      text: '#f4f7fb',          // primary text
      textSecondary: '#cbd5e1', // secondary text
      muted: '#91a1b7',         // muted/placeholder text
      mutedStrong: '#64748b',   // stronger muted (labels, timestamps)
      inverse: '#06141a',       // text on brand primary
    },
  },

  // ── Surfaces & elevation ──────────────────────────────────────
  surface: {
    level0: 'var(--wf-bg)',           // page bg
    level1: 'var(--wf-surface)',      // cards, panels, sidebar
    level2: 'var(--wf-surface-raised)', // modals, dropdowns, hovered rows
    level3: 'var(--wf-surface-sunken)', // inputs, textareas
  },

  // ── Border radius ─────────────────────────────────────────────
  radius: {
    none: 0,
    xs: 4,
    sm: 6,
    md: 8,
    lg: 10,
    xl: 12,
    '2xl': 16,
    full: 9999,
  },

  // ── Spacing scale (4px base) ──────────────────────────────────
  space: {
    0: 0,
    1: 4,
    2: 8,
    3: 12,
    4: 16,
    5: 20,
    6: 24,
    7: 28,
    8: 32,
    10: 40,
    12: 48,
    16: 64,
  },

  // ── Typography ────────────────────────────────────────────────
  font: {
    family: {
      body: '"DM Sans", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
      display: '"Syne", "DM Sans", ui-sans-serif, sans-serif',
      mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    },
    size: {
      xs: 11,
      sm: 12,
      base: 13,
      md: 14,
      lg: 15,
      xl: 16,
      '2xl': 18,
      '3xl': 22,
      '4xl': 28,
      '5xl': 36,
    },
    weight: {
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
      extrabold: 750,
    },
    lineHeight: {
      tight: 1.1,
      snug: 1.35,
      normal: 1.5,
      relaxed: 1.65,
    },
    letterSpacing: {
      tight: '-0.025em',
      normal: '0',
      wide: '0.025em',
      wider: '0.05em',
      uppercase: '0.08em',
    },
  },

  // ── Shadows (minimal, purposeful) ─────────────────────────────
  shadow: {
    none: 'none',
    xs: '0 1px 2px rgba(0,0,0,0.3)',
    sm: '0 2px 8px rgba(0,0,0,0.35)',
    md: '0 4px 16px rgba(0,0,0,0.4)',
    lg: '0 8px 32px rgba(0,0,0,0.45)',
    xl: '0 16px 48px rgba(0,0,0,0.5)',
    focus: '0 0 0 3px var(--wf-brand-primary-dim)',
    inset: 'inset 0 1px 2px rgba(0,0,0,0.3)',
  },

  // ── Transitions ───────────────────────────────────────────────
  transition: {
    fast: '120ms ease',
    base: '150ms ease',
    slow: '200ms ease',
  },

  // ── Breakpoints ───────────────────────────────────────────────
  breakpoint: {
    sm: 360,
    md: 390,
    lg: 768,
    xl: 1024,
    '2xl': 1440,
  },

  // ── Z-index layers ────────────────────────────────────────────
  zIndex: {
    base: 0,
    dropdown: 30,
    sticky: 40,
    overlay: 50,
    drawer: 60,
    modal: 1000,
    toast: 1100,
  },

  // ── Component-specific defaults ───────────────────────────────
  component: {
    button: {
      height: { sm: 32, md: 40, lg: 48 },
      paddingX: { sm: 12, md: 16, lg: 22 },
      fontSize: { sm: 12, md: 13, lg: 14 },
      radius: 9,
    },
    input: {
      height: 40,
      paddingX: 12,
      paddingY: 9,
      fontSize: 13,
      radius: 10,
    },
    card: {
      padding: 20,
      radius: 12,
    },
    badge: {
      height: 22,
      paddingX: 10,
      fontSize: 10,
      radius: 9999,
    },
    table: {
      headerHeight: 36,
      rowHeight: 48,
      cellPaddingX: 16,
      cellPaddingY: 12,
    },
  },

  // ── Focus ring (consistent across all interactive elements) ───
  focusRing: {
    width: 2,
    offset: 2,
    color: 'var(--wf-brand-primary-strong)',
  },

  // ── Layout constants ──────────────────────────────────────────
  layout: {
    sidebarWidth: 232,
    headerHeight: 52,
    mobileHeaderHeight: 56,
    bottomNavHeight: 64,
  },
};

// ── CSS Custom Properties (for global stylesheet) ─────────────
export const cssVariables = `
  :root {
    /* Colors */
    --wf-bg: ${tokens.color.neutral.bg};
    --wf-surface: ${tokens.color.neutral.surface};
    --wf-surface-raised: ${tokens.color.neutral.surfaceRaised};
    --wf-surface-sunken: ${tokens.color.neutral.surfaceSunken};
    --wf-border: ${tokens.color.neutral.border};
    --wf-border-soft: ${tokens.color.neutral.borderSoft};
    --wf-border-strong: ${tokens.color.neutral.borderStrong};
    --wf-text: ${tokens.color.neutral.text};
    --wf-text-secondary: ${tokens.color.neutral.textSecondary};
    --wf-muted: ${tokens.color.neutral.muted};
    --wf-muted-strong: ${tokens.color.neutral.mutedStrong};
    --wf-inverse: ${tokens.color.neutral.inverse};

    --wf-brand-primary: ${tokens.color.brand.primary};
    --wf-brand-primary-strong: ${tokens.color.brand.primaryStrong};
    --wf-brand-primary-dim: ${tokens.color.brand.primaryDim};
    --wf-brand-primary-dim-strong: ${tokens.color.brand.primaryDimStrong};

    --wf-success: ${tokens.color.success.base};
    --wf-success-strong: ${tokens.color.success.strong};
    --wf-success-dim: ${tokens.color.success.dim};
    --wf-success-dim-strong: ${tokens.color.success.dimStrong};
    --wf-success-text: ${tokens.color.success.text};
    --wf-success-bg: ${tokens.color.success.bg};

    --wf-warning: ${tokens.color.warning.base};
    --wf-warning-strong: ${tokens.color.warning.strong};
    --wf-warning-dim: ${tokens.color.warning.dim};
    --wf-warning-dim-strong: ${tokens.color.warning.dimStrong};
    --wf-warning-text: ${tokens.color.warning.text};
    --wf-warning-bg: ${tokens.color.warning.bg};

    --wf-danger: ${tokens.color.danger.base};
    --wf-danger-strong: ${tokens.color.danger.strong};
    --wf-danger-dim: ${tokens.color.danger.dim};
    --wf-danger-dim-strong: ${tokens.color.danger.dimStrong};
    --wf-danger-text: ${tokens.color.danger.text};
    --wf-danger-bg: ${tokens.color.danger.bg};

    --wf-info: ${tokens.color.info.base};
    --wf-info-strong: ${tokens.color.info.strong};
    --wf-info-dim: ${tokens.color.info.dim};
    --wf-info-dim-strong: ${tokens.color.info.dimStrong};
    --wf-info-text: ${tokens.color.info.text};
    --wf-info-bg: ${tokens.color.info.bg};

    /* Spacing */
    --wf-space-1: ${tokens.space[1]}px;
    --wf-space-2: ${tokens.space[2]}px;
    --wf-space-3: ${tokens.space[3]}px;
    --wf-space-4: ${tokens.space[4]}px;
    --wf-space-5: ${tokens.space[5]}px;
    --wf-space-6: ${tokens.space[6]}px;
    --wf-space-8: ${tokens.space[8]}px;
    --wf-space-10: ${tokens.space[10]}px;
    --wf-space-12: ${tokens.space[12]}px;

    /* Radius */
    --wf-radius-xs: ${tokens.radius.xs}px;
    --wf-radius-sm: ${tokens.radius.sm}px;
    --wf-radius-md: ${tokens.radius.md}px;
    --wf-radius-lg: ${tokens.radius.lg}px;
    --wf-radius-xl: ${tokens.radius.xl}px;
    --wf-radius-2xl: ${tokens.radius['2xl']}px;
    --wf-radius-full: ${tokens.radius.full}px;

    /* Typography */
    --wf-font-body: ${tokens.font.family.body};
    --wf-font-display: ${tokens.font.family.display};
    --wf-font-mono: ${tokens.font.family.mono};

    /* Shadows */
    --wf-shadow-xs: ${tokens.shadow.xs};
    --wf-shadow-sm: ${tokens.shadow.sm};
    --wf-shadow-md: ${tokens.shadow.md};
    --wf-shadow-lg: ${tokens.shadow.lg};
    --wf-shadow-xl: ${tokens.shadow.xl};
    --wf-shadow-focus: ${tokens.shadow.focus};

    /* Transitions */
    --wf-transition-fast: ${tokens.transition.fast};
    --wf-transition-base: ${tokens.transition.base};
    --wf-transition-slow: ${tokens.transition.slow};

    /* Layout */
    --wf-sidebar-width: ${tokens.layout.sidebarWidth}px;
    --wf-header-height: ${tokens.layout.headerHeight}px;
    --wf-mobile-header-height: ${tokens.layout.mobileHeaderHeight}px;
    --wf-bottom-nav-height: ${tokens.layout.bottomNavHeight}px;
  }
`;

export default tokens;