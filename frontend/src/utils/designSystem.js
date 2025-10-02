/**
 * Design System Utilities
 * Helper functions and constants for the enhanced typography and design system
 */

// Typography hierarchy constants
export const TYPOGRAPHY_CLASSES = {
  PRIMARY_HEADLINE: 'typography-primary-headline',
  SECONDARY_HEADLINE: 'typography-secondary-headline', 
  BODY: 'typography-body',
  CTA: 'typography-cta',
  SUPPORTING: 'typography-supporting'
};

// Color constants
export const COLORS = {
  TREASURE_GOLD: 'var(--color-treasure-gold)',
  ADVENTURE_ORANGE: 'var(--color-adventure-orange)',
  DEEP_OCEAN_BLUE: 'var(--color-deep-ocean-blue)',
  WEATHERED_BRONZE: 'var(--color-weathered-bronze)',
  PARCHMENT_CREAM: 'var(--color-parchment-cream)',
  EMERALD_GREEN: 'var(--color-emerald-green)',
  RICH_MAHOGANY: 'var(--color-rich-mahogany)'
};

// Spacing constants
export const SPACING = {
  SMALL: 'var(--spacing-small)',
  MEDIUM: 'var(--spacing-medium)',
  LARGE: 'var(--spacing-large)',
  EXTRA_LARGE: 'var(--spacing-extra-large)',
  HUGE: 'var(--spacing-huge)',
  MASSIVE: 'var(--spacing-massive)'
};

/**
 * Get typography class name for a given hierarchy level
 * @param {string} level - Typography level (primary, secondary, body, cta, supporting)
 * @returns {string} CSS class name
 */
export const getTypographyClass = (level) => {
  const levelMap = {
    'primary': TYPOGRAPHY_CLASSES.PRIMARY_HEADLINE,
    'secondary': TYPOGRAPHY_CLASSES.SECONDARY_HEADLINE,
    'body': TYPOGRAPHY_CLASSES.BODY,
    'cta': TYPOGRAPHY_CLASSES.CTA,
    'supporting': TYPOGRAPHY_CLASSES.SUPPORTING
  };
  
  return levelMap[level] || TYPOGRAPHY_CLASSES.BODY;
};

/**
 * Get color utility class name
 * @param {string} color - Color name
 * @param {string} type - 'text' or 'bg' for text color or background color
 * @returns {string} CSS class name
 */
export const getColorClass = (color, type = 'text') => {
  const colorMap = {
    'treasure-gold': 'treasure-gold',
    'adventure-orange': 'adventure-orange',
    'deep-ocean-blue': 'deep-ocean-blue',
    'weathered-bronze': 'weathered-bronze',
    'parchment-cream': 'parchment-cream',
    'emerald-green': 'emerald-green',
    'rich-mahogany': 'rich-mahogany'
  };
  
  const prefix = type === 'bg' ? 'bg-' : 'color-';
  return prefix + (colorMap[color] || 'rich-mahogany');
};

/**
 * Get spacing utility class name
 * @param {string} size - Spacing size (small, medium, large, extra-large)
 * @param {string} type - Type of spacing (margin, padding, top, bottom, etc.)
 * @returns {string} CSS class name
 */
export const getSpacingClass = (size, type = 'margin') => {
  const sizeMap = {
    'small': 'small',
    'medium': 'medium', 
    'large': 'large',
    'extra-large': 'extra-large'
  };
  
  const typeMap = {
    'margin': 'spacing',
    'padding': 'padding',
    'margin-top': 'spacing-small-top',
    'margin-bottom': 'spacing-small-bottom'
  };
  
  if (type === 'margin-top' || type === 'margin-bottom') {
    return type.replace('small', sizeMap[size] || 'medium');
  }
  
  return `${typeMap[type] || 'spacing'}-${sizeMap[size] || 'medium'}`;
};

/**
 * Check if user prefers reduced motion
 * @returns {boolean} True if user prefers reduced motion
 */
export const prefersReducedMotion = () => {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

/**
 * Check if user prefers high contrast
 * @returns {boolean} True if user prefers high contrast
 */
export const prefersHighContrast = () => {
  return window.matchMedia('(prefers-contrast: high)').matches;
};

/**
 * Get responsive font size based on viewport
 * @param {string} level - Typography level
 * @returns {string} CSS font-size value
 */
export const getResponsiveFontSize = (level) => {
  const fontSizeMap = {
    'primary': 'var(--typography-primary-headline-size)',
    'secondary': 'var(--typography-secondary-headline-size)',
    'body': 'var(--typography-body-size)',
    'cta': 'var(--typography-cta-size)',
    'supporting': 'var(--typography-supporting-size)'
  };
  
  return fontSizeMap[level] || fontSizeMap.body;
};

/**
 * Create inline styles for typography
 * @param {string} level - Typography level
 * @param {Object} overrides - Style overrides
 * @returns {Object} Inline style object
 */
export const createTypographyStyles = (level, overrides = {}) => {
  const baseStyles = {
    primary: {
      fontSize: 'var(--typography-primary-headline-size)',
      fontWeight: 'var(--typography-primary-headline-weight)',
      color: 'var(--typography-primary-headline-color)',
      lineHeight: 'var(--typography-primary-headline-line-height)',
      letterSpacing: 'var(--typography-primary-headline-letter-spacing)',
      fontFamily: 'var(--font-family-primary-heading)'
    },
    secondary: {
      fontSize: 'var(--typography-secondary-headline-size)',
      fontWeight: 'var(--typography-secondary-headline-weight)',
      color: 'var(--typography-secondary-headline-color)',
      lineHeight: 'var(--typography-secondary-headline-line-height)',
      letterSpacing: 'var(--typography-secondary-headline-letter-spacing)',
      fontFamily: 'var(--font-family-secondary-heading)'
    },
    body: {
      fontSize: 'var(--typography-body-size)',
      fontWeight: 'var(--typography-body-weight)',
      color: 'var(--typography-body-color)',
      lineHeight: 'var(--typography-body-line-height)',
      letterSpacing: 'var(--typography-body-letter-spacing)',
      fontFamily: 'var(--font-family-body)'
    },
    cta: {
      fontSize: 'var(--typography-cta-size)',
      fontWeight: 'var(--typography-cta-weight)',
      color: 'var(--typography-cta-color)',
      lineHeight: 'var(--typography-cta-line-height)',
      letterSpacing: 'var(--typography-cta-letter-spacing)',
      fontFamily: 'var(--font-family-secondary-heading)'
    },
    supporting: {
      fontSize: 'var(--typography-supporting-size)',
      fontWeight: 'var(--typography-supporting-weight)',
      color: 'var(--typography-supporting-color)',
      lineHeight: 'var(--typography-supporting-line-height)',
      letterSpacing: 'var(--typography-supporting-letter-spacing)',
      fontFamily: 'var(--font-family-body)'
    }
  };
  
  return {
    ...baseStyles[level] || baseStyles.body,
    ...overrides
  };
};

/**
 * Validate contrast ratio for accessibility
 * @param {string} foreground - Foreground color (hex)
 * @param {string} background - Background color (hex)
 * @returns {Object} Contrast ratio and compliance info
 */
export const validateContrast = (foreground, background) => {
  // Simplified contrast calculation - in production, use a proper color library
  const getLuminance = (hex) => {
    const rgb = parseInt(hex.slice(1), 16);
    const r = (rgb >> 16) & 0xff;
    const g = (rgb >> 8) & 0xff;
    const b = (rgb >> 0) & 0xff;
    
    const [rs, gs, bs] = [r, g, b].map(c => {
      c = c / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    
    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
  };
  
  const l1 = getLuminance(foreground);
  const l2 = getLuminance(background);
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  
  return {
    ratio: Math.round(ratio * 100) / 100,
    aa: ratio >= 4.5,
    aaa: ratio >= 7,
    aaLarge: ratio >= 3
  };
};

/**
 * Design system configuration object
 */
export const DESIGN_SYSTEM_CONFIG = {
  typography: {
    hierarchy: ['primary', 'secondary', 'body', 'cta', 'supporting'],
    fontFamilies: {
      primary: 'var(--font-family-primary-heading)',
      secondary: 'var(--font-family-secondary-heading)',
      body: 'var(--font-family-body)',
      accent: 'var(--font-family-accent)',
      monospace: 'var(--font-family-monospace)'
    }
  },
  colors: {
    adventure: ['treasure-gold', 'adventure-orange', 'deep-ocean-blue', 'weathered-bronze', 'parchment-cream', 'emerald-green', 'rich-mahogany'],
    semantic: ['success', 'error', 'warning', 'info']
  },
  spacing: {
    scale: ['small', 'medium', 'large', 'extra-large', 'huge', 'massive'],
    baseUnit: 8 // pixels
  },
  breakpoints: {
    mobile: 768,
    tablet: 1024,
    desktop: 1200
  }
};

export default {
  TYPOGRAPHY_CLASSES,
  COLORS,
  SPACING,
  getTypographyClass,
  getColorClass,
  getSpacingClass,
  prefersReducedMotion,
  prefersHighContrast,
  getResponsiveFontSize,
  createTypographyStyles,
  validateContrast,
  DESIGN_SYSTEM_CONFIG
};