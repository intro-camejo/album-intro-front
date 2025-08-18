/**
 * UI-specific constants for styling and dimensions
 */

// Layout constants
export const LAYOUT = {
  BORDER_RADIUS: {
    SM: '8px',
    MD: '12px',
    LG: '16px',
    XL: '24px',
  },
  SPACING: {
    XS: 1,
    SM: 2,
    MD: 4,
    LG: 6,
    XL: 8,
  },
  TRANSITION_DURATION: {
    FAST: 0.2,
    NORMAL: 0.3,
    SLOW: 0.8,
  },
} as const;

// Modal and dialog constants
export const MODAL = {
  MAX_WIDTH: 700,
  WIDTHS: ['90vw', '70vw', '50vw'],
  REVEAL_DELAY: 0.1,
} as const;

// Animation constants
export const ANIMATION = {
  SLIDE_DISTANCE: 1000,
  REVEAL_DELAY_MULTIPLIER: 0.1,
  PACK_OPENING_DURATION: 0.8,
} as const;

// Grid layout constants
export const GRID = {
  MOBILE_COLUMNS: {
    SINGLE: 1,
    DOUBLE: 2,
  },
  DESKTOP_ROWS: 2,
  MAX_DESKTOP_COLUMN_WIDTH: 150,
  DESKTOP_SPACING: 32,
} as const;

// Button constants
export const BUTTON = {
  MIN_HEIGHT: {
    MOBILE: '40px',
    DESKTOP: '48px',
  },
  MIN_WIDTH: {
    MOBILE: '120px',
    DESKTOP: '140px',
  },
  PADDING: 6,
} as const;

// Page minimum heights
export const PAGE_HEIGHT = {
  MOBILE_MIN: '150px',
  DESKTOP_MIN: '400px',
} as const;

// Pack constants
export const PACK = {
  AVAILABLE_COUNT: 3,
  REVEAL_COLUMNS: {
    EPIC_MOBILE: 2,
    EPIC_TABLET: 3,
    NORMAL_MOBILE: 2,
    NORMAL_TABLET: 3,
    NORMAL_DESKTOP: 5,
  },
} as const;