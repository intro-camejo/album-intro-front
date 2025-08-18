/**
 * UI-specific constants for backoffice styling and dimensions
 */

// Layout constants
export const LAYOUT = {
  BORDER_RADIUS: {
    SM: '4px',
    MD: '8px',
    LG: '12px',
    XL: '16px',
  },
  SPACING: {
    XS: 1,
    SM: 2,
    MD: 4,
    LG: 6,
    XL: 8,
  },
  TRANSITION_DURATION: {
    FAST: '0.2s',
    NORMAL: '0.3s',
    SLOW: '0.5s',
  },
} as const;

// Modal and dialog constants
export const MODAL = {
  MAX_WIDTH: {
    SM: '400px',
    MD: '500px',
    LG: '680px',
  },
  BACKDROP_ALPHA: 0.6,
} as const;

// Table constants
export const TABLE = {
  PAGE_SIZES: [10, 25, 50] as const,
  DEFAULT_PAGE_SIZE: 10,
  MAX_PAGINATION_BUTTONS: 5,
} as const;

// Form constants
export const FORM = {
  INPUT_PADDING: '8px',
  SELECT_WIDTH: '100%',
  FIELD_SPACING: 4,
} as const;

// Button constants
export const BUTTON = {
  SIZES: {
    SM: 'sm',
    MD: 'md',
    LG: 'lg',
  },
  PADDING: {
    X: 4,
    Y: 2,
  },
} as const;

// Sidebar constants
export const SIDEBAR = {
  WIDTH: {
    MOBILE: 'full',
    DESKTOP: 64,
    COLLAPSED: 20,
  },
  TRANSITION: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
  TOGGLE_SIZE: 'sm',
  ICON_SIZE: '1.2em',
} as const;

// Image cropper constants
export const CROPPER = {
  ASPECT_RATIO: 1,
  INITIAL_ZOOM: 1,
  CANVAS_FORMAT: 'image/jpeg',
  CONTAINER_HEIGHT: '200px',
} as const;

// Search and filter constants
export const SEARCH = {
  DEBOUNCE_DELAY: 500,
  INPUT_MAX_WIDTH: {
    SM: '150px',
    MD: '200px',
    LG: '500px',
  },
} as const;