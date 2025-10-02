/**
 * Responsive Layout Hooks
 * Provides responsive layout utilities and breakpoint management
 */

import { useState, useEffect, useCallback, useMemo } from 'react';

// Breakpoint configuration
export const BREAKPOINTS = {
  mobile: 320,
  mobileLarge: 480,
  tablet: 768,
  tabletLarge: 1024,
  desktop: 1200,
  desktopLarge: 1440,
  wide: 1920
};

// Breakpoint names for easier reference
export const BREAKPOINT_NAMES = {
  xs: 'mobile',
  sm: 'mobileLarge',
  md: 'tablet',
  lg: 'tabletLarge',
  xl: 'desktop',
  xxl: 'desktopLarge',
  wide: 'wide'
};

/**
 * Hook for responsive breakpoint detection
 * @returns {Object} Current breakpoint information
 */
export const useBreakpoint = () => {
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1200,
    height: typeof window !== 'undefined' ? window.innerHeight : 800
  });

  const [orientation, setOrientation] = useState(
    typeof window !== 'undefined' 
      ? (window.innerWidth > window.innerHeight ? 'landscape' : 'portrait')
      : 'landscape'
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleResize = () => {
      const newWidth = window.innerWidth;
      const newHeight = window.innerHeight;
      
      setWindowSize({ width: newWidth, height: newHeight });
      setOrientation(newWidth > newHeight ? 'landscape' : 'portrait');
    };

    // Debounce resize events
    let timeoutId;
    const debouncedResize = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(handleResize, 100);
    };

    window.addEventListener('resize', debouncedResize);
    window.addEventListener('orientationchange', debouncedResize);

    return () => {
      window.removeEventListener('resize', debouncedResize);
      window.removeEventListener('orientationchange', debouncedResize);
      clearTimeout(timeoutId);
    };
  }, []);

  // Get current breakpoint
  const currentBreakpoint = useMemo(() => {
    const width = windowSize.width;
    
    if (width >= BREAKPOINTS.wide) return 'wide';
    if (width >= BREAKPOINTS.desktopLarge) return 'desktopLarge';
    if (width >= BREAKPOINTS.desktop) return 'desktop';
    if (width >= BREAKPOINTS.tabletLarge) return 'tabletLarge';
    if (width >= BREAKPOINTS.tablet) return 'tablet';
    if (width >= BREAKPOINTS.mobileLarge) return 'mobileLarge';
    return 'mobile';
  }, [windowSize.width]);

  // Breakpoint checks
  const isMobile = currentBreakpoint === 'mobile';
  const isMobileLarge = currentBreakpoint === 'mobileLarge';
  const isTablet = currentBreakpoint === 'tablet';
  const isTabletLarge = currentBreakpoint === 'tabletLarge';
  const isDesktop = currentBreakpoint === 'desktop';
  const isDesktopLarge = currentBreakpoint === 'desktopLarge';
  const isWide = currentBreakpoint === 'wide';

  // Range checks
  const isMobileRange = windowSize.width < BREAKPOINTS.tablet;
  const isTabletRange = windowSize.width >= BREAKPOINTS.tablet && windowSize.width < BREAKPOINTS.desktop;
  const isDesktopRange = windowSize.width >= BREAKPOINTS.desktop;

  // Orientation checks
  const isLandscape = orientation === 'landscape';
  const isPortrait = orientation === 'portrait';
  const isMobileLandscape = isMobileRange && isLandscape;

  return {
    windowSize,
    orientation,
    currentBreakpoint,
    isMobile,
    isMobileLarge,
    isTablet,
    isTabletLarge,
    isDesktop,
    isDesktopLarge,
    isWide,
    isMobileRange,
    isTabletRange,
    isDesktopRange,
    isLandscape,
    isPortrait,
    isMobileLandscape
  };
};

/**
 * Hook for responsive grid system
 * @param {Object} options - Grid configuration options
 * @returns {Object} Grid utilities and classes
 */
export const useResponsiveGrid = (options = {}) => {
  const {
    columns = 12,
    gap = 'medium',
    container = true,
    containerType = 'normal'
  } = options;

  const { currentBreakpoint, isMobileRange, isTabletRange, isDesktopRange } = useBreakpoint();

  // Get responsive column count
  const getResponsiveColumns = useCallback((columnConfig) => {
    if (typeof columnConfig === 'number') {
      return columnConfig;
    }

    if (typeof columnConfig === 'object') {
      // Return the appropriate column count based on current breakpoint
      if (isDesktopRange && columnConfig.desktop) return columnConfig.desktop;
      if (isTabletRange && columnConfig.tablet) return columnConfig.tablet;
      if (isMobileRange && columnConfig.mobile) return columnConfig.mobile;
      
      // Fallback to default
      return columnConfig.default || columns;
    }

    return columns;
  }, [currentBreakpoint, isMobileRange, isTabletRange, isDesktopRange, columns]);

  // Get grid classes
  const getGridClasses = useCallback((columnConfig = columns) => {
    const responsiveColumns = getResponsiveColumns(columnConfig);
    const classes = ['grid'];

    // Add gap class
    if (gap) {
      classes.push(`gap-${gap}`);
    }

    // Add container class
    if (container) {
      classes.push('container');
      if (containerType !== 'normal') {
        classes.push(`container--${containerType}`);
      }
    }

    // Add responsive grid template
    if (responsiveColumns !== 12) {
      classes.push(`grid-cols-${responsiveColumns}`);
    }

    return classes.join(' ');
  }, [gap, container, containerType, getResponsiveColumns]);

  // Get column span classes
  const getColumnClasses = useCallback((spanConfig) => {
    const classes = [];

    if (typeof spanConfig === 'number') {
      classes.push(`col-${spanConfig}`);
    } else if (typeof spanConfig === 'object') {
      // Add responsive column spans
      Object.entries(spanConfig).forEach(([breakpoint, span]) => {
        if (breakpoint === 'default') {
          classes.push(`col-${span}`);
        } else {
          const prefix = getBreakpointPrefix(breakpoint);
          if (prefix) {
            classes.push(`${prefix}:col-${span}`);
          }
        }
      });
    }

    return classes.join(' ');
  }, []);

  return {
    currentBreakpoint,
    getResponsiveColumns,
    getGridClasses,
    getColumnClasses
  };
};

/**
 * Hook for responsive flexbox layouts
 * @param {Object} options - Flex configuration options
 * @returns {Object} Flex utilities and classes
 */
export const useResponsiveFlex = (options = {}) => {
  const {
    direction = 'row',
    justify = 'start',
    align = 'start',
    wrap = false,
    gap = 'medium'
  } = options;

  const { currentBreakpoint, isMobileRange } = useBreakpoint();

  // Get responsive flex classes
  const getFlexClasses = useCallback((config = {}) => {
    const classes = ['flex'];

    // Direction
    const flexDirection = config.direction || direction;
    if (typeof flexDirection === 'string') {
      classes.push(`flex-${flexDirection}`);
    } else if (typeof flexDirection === 'object') {
      Object.entries(flexDirection).forEach(([breakpoint, dir]) => {
        if (breakpoint === 'default') {
          classes.push(`flex-${dir}`);
        } else {
          const prefix = getBreakpointPrefix(breakpoint);
          if (prefix) {
            classes.push(`${prefix}:flex-${dir}`);
          }
        }
      });
    }

    // Justify content
    const justifyContent = config.justify || justify;
    if (typeof justifyContent === 'string') {
      classes.push(`justify-${justifyContent}`);
    } else if (typeof justifyContent === 'object') {
      Object.entries(justifyContent).forEach(([breakpoint, just]) => {
        if (breakpoint === 'default') {
          classes.push(`justify-${just}`);
        } else {
          const prefix = getBreakpointPrefix(breakpoint);
          if (prefix) {
            classes.push(`${prefix}:justify-${just}`);
          }
        }
      });
    }

    // Align items
    const alignItems = config.align || align;
    if (typeof alignItems === 'string') {
      classes.push(`items-${alignItems}`);
    } else if (typeof alignItems === 'object') {
      Object.entries(alignItems).forEach(([breakpoint, alignment]) => {
        if (breakpoint === 'default') {
          classes.push(`items-${alignment}`);
        } else {
          const prefix = getBreakpointPrefix(breakpoint);
          if (prefix) {
            classes.push(`${prefix}:items-${alignment}`);
          }
        }
      });
    }

    // Wrap
    const flexWrap = config.wrap !== undefined ? config.wrap : wrap;
    if (flexWrap) {
      classes.push('flex-wrap');
    }

    // Gap
    const flexGap = config.gap || gap;
    if (flexGap) {
      classes.push(`gap-${flexGap}`);
    }

    return classes.join(' ');
  }, [direction, justify, align, wrap, gap]);

  return {
    currentBreakpoint,
    isMobileRange,
    getFlexClasses
  };
};

/**
 * Hook for container queries support
 * @param {string} containerName - Container name for queries
 * @returns {Object} Container query utilities
 */
export const useContainerQueries = (containerName = 'normal') => {
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const containerRef = useCallback((node) => {
    if (node) {
      // Use ResizeObserver if available
      if (typeof ResizeObserver !== 'undefined') {
        const resizeObserver = new ResizeObserver((entries) => {
          for (const entry of entries) {
            const { width, height } = entry.contentRect;
            setContainerSize({ width, height });
          }
        });

        resizeObserver.observe(node);

        return () => {
          resizeObserver.disconnect();
        };
      } else {
        // Fallback to window resize
        const updateSize = () => {
          const rect = node.getBoundingClientRect();
          setContainerSize({ width: rect.width, height: rect.height });
        };

        updateSize();
        window.addEventListener('resize', updateSize);

        return () => {
          window.removeEventListener('resize', updateSize);
        };
      }
    }
  }, []);

  // Get container query classes
  const getContainerClasses = useCallback(() => {
    const classes = ['container-query'];
    
    if (containerName !== 'normal') {
      classes.push(`container-query--${containerName}`);
    }

    return classes.join(' ');
  }, [containerName]);

  // Container size breakpoints
  const isContainerSmall = containerSize.width < 320;
  const isContainerMedium = containerSize.width >= 320 && containerSize.width < 640;
  const isContainerLarge = containerSize.width >= 640;

  return {
    containerRef,
    containerSize,
    isContainerSmall,
    isContainerMedium,
    isContainerLarge,
    getContainerClasses
  };
};

/**
 * Hook for responsive visibility
 * @param {Object} config - Visibility configuration
 * @returns {Object} Visibility utilities
 */
export const useResponsiveVisibility = (config = {}) => {
  const { currentBreakpoint } = useBreakpoint();

  // Check if element should be visible at current breakpoint
  const isVisible = useMemo(() => {
    if (!config || Object.keys(config).length === 0) return true;

    // Check if current breakpoint is in the visible list
    if (config.show && Array.isArray(config.show)) {
      return config.show.includes(currentBreakpoint);
    }

    // Check if current breakpoint is in the hidden list
    if (config.hide && Array.isArray(config.hide)) {
      return !config.hide.includes(currentBreakpoint);
    }

    // Check specific breakpoint configuration
    if (config[currentBreakpoint] !== undefined) {
      return config[currentBreakpoint];
    }

    return true;
  }, [config, currentBreakpoint]);

  // Get visibility classes
  const getVisibilityClasses = useCallback(() => {
    const classes = [];

    if (config.show && Array.isArray(config.show)) {
      classes.push('hidden');
      config.show.forEach(bp => {
        const prefix = getBreakpointPrefix(bp);
        if (prefix) {
          classes.push(`${prefix}:block`);
        }
      });
    }

    if (config.hide && Array.isArray(config.hide)) {
      config.hide.forEach(bp => {
        const prefix = getBreakpointPrefix(bp);
        if (prefix) {
          classes.push(`${prefix}:hidden`);
        }
      });
    }

    return classes.join(' ');
  }, [config]);

  return {
    isVisible,
    getVisibilityClasses
  };
};

/**
 * Hook for orientation handling
 * @returns {Object} Orientation utilities
 */
export const useOrientation = () => {
  const { orientation, isLandscape, isPortrait, isMobileLandscape, windowSize } = useBreakpoint();

  // Get orientation-specific classes
  const getOrientationClasses = useCallback((config = {}) => {
    const classes = [];

    if (config.landscape && isLandscape) {
      if (Array.isArray(config.landscape)) {
        classes.push(...config.landscape);
      } else {
        classes.push(config.landscape);
      }
    }

    if (config.portrait && isPortrait) {
      if (Array.isArray(config.portrait)) {
        classes.push(...config.portrait);
      } else {
        classes.push(config.portrait);
      }
    }

    if (config.mobileLandscape && isMobileLandscape) {
      if (Array.isArray(config.mobileLandscape)) {
        classes.push(...config.mobileLandscape);
      } else {
        classes.push(config.mobileLandscape);
      }
    }

    return classes.join(' ');
  }, [isLandscape, isPortrait, isMobileLandscape]);

  return {
    orientation,
    isLandscape,
    isPortrait,
    isMobileLandscape,
    windowSize,
    getOrientationClasses
  };
};

/**
 * Utility function to get breakpoint prefix for CSS classes
 * @param {string} breakpoint - Breakpoint name
 * @returns {string} CSS class prefix
 */
const getBreakpointPrefix = (breakpoint) => {
  const prefixMap = {
    mobile: '',
    mobileLarge: 'ml',
    tablet: 'md',
    tabletLarge: 'lg',
    desktop: 'xl',
    desktopLarge: 'xxl',
    wide: 'wide'
  };

  return prefixMap[breakpoint] || '';
};

/**
 * Utility function to create responsive configuration
 * @param {Object} config - Responsive configuration
 * @returns {Object} Normalized responsive config
 */
export const createResponsiveConfig = (config) => {
  if (typeof config === 'string' || typeof config === 'number') {
    return { default: config };
  }

  return config;
};

export default {
  useBreakpoint,
  useResponsiveGrid,
  useResponsiveFlex,
  useContainerQueries,
  useResponsiveVisibility,
  useOrientation,
  createResponsiveConfig,
  BREAKPOINTS,
  BREAKPOINT_NAMES
};