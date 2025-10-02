/**
 * Responsive Layout Components
 * Provides responsive layout components with mobile-first design
 */

import React, { forwardRef } from 'react';
import PropTypes from 'prop-types';
import { 
  useResponsiveGrid, 
  useResponsiveFlex, 
  useContainerQueries,
  useResponsiveVisibility,
  useOrientation 
} from '../../hooks/useResponsiveLayout';
import '../../styles/responsive-layout.css';

/**
 * Container Component
 * Responsive container with max-width and padding
 */
export const Container = forwardRef(({
  children,
  size = 'normal',
  fluid = false,
  className = '',
  ...props
}, ref) => {
  const containerClasses = [
    'container',
    fluid && 'container--fluid',
    size !== 'normal' && `container--${size}`,
    className
  ].filter(Boolean).join(' ');

  return (
    <div ref={ref} className={containerClasses} {...props}>
      {children}
    </div>
  );
});

Container.displayName = 'Container';

Container.propTypes = {
  children: PropTypes.node.isRequired,
  size: PropTypes.oneOf(['narrow', 'normal', 'wide']),
  fluid: PropTypes.bool,
  className: PropTypes.string
};

/**
 * Grid Component
 * CSS Grid layout with responsive columns
 */
export const Grid = forwardRef(({
  children,
  columns = 12,
  gap = 'medium',
  container = false,
  containerType = 'normal',
  className = '',
  ...props
}, ref) => {
  const { getGridClasses } = useResponsiveGrid({
    columns,
    gap,
    container,
    containerType
  });

  const gridClasses = [
    getGridClasses(columns),
    className
  ].filter(Boolean).join(' ');

  return (
    <div ref={ref} className={gridClasses} {...props}>
      {children}
    </div>
  );
});

Grid.displayName = 'Grid';

Grid.propTypes = {
  children: PropTypes.node.isRequired,
  columns: PropTypes.oneOfType([
    PropTypes.number,
    PropTypes.shape({
      mobile: PropTypes.number,
      tablet: PropTypes.number,
      desktop: PropTypes.number,
      default: PropTypes.number
    })
  ]),
  gap: PropTypes.oneOf(['none', 'small', 'medium', 'large']),
  container: PropTypes.bool,
  containerType: PropTypes.oneOf(['narrow', 'normal', 'wide']),
  className: PropTypes.string
};

/**
 * GridItem Component
 * Grid item with responsive column spans
 */
export const GridItem = forwardRef(({
  children,
  span = 1,
  start = null,
  className = '',
  ...props
}, ref) => {
  const { getColumnClasses } = useResponsiveGrid();

  const itemClasses = [
    getColumnClasses(span),
    start && (typeof start === 'number' ? `col-start-${start}` : getColumnClasses(start)),
    className
  ].filter(Boolean).join(' ');

  return (
    <div ref={ref} className={itemClasses} {...props}>
      {children}
    </div>
  );
});

GridItem.displayName = 'GridItem';

GridItem.propTypes = {
  children: PropTypes.node.isRequired,
  span: PropTypes.oneOfType([
    PropTypes.number,
    PropTypes.shape({
      mobile: PropTypes.number,
      tablet: PropTypes.number,
      desktop: PropTypes.number,
      default: PropTypes.number
    })
  ]),
  start: PropTypes.oneOfType([
    PropTypes.number,
    PropTypes.shape({
      mobile: PropTypes.number,
      tablet: PropTypes.number,
      desktop: PropTypes.number,
      default: PropTypes.number
    })
  ]),
  className: PropTypes.string
};

/**
 * Flex Component
 * Flexbox layout with responsive properties
 */
export const Flex = forwardRef(({
  children,
  direction = 'row',
  justify = 'start',
  align = 'start',
  wrap = false,
  gap = 'medium',
  className = '',
  ...props
}, ref) => {
  const { getFlexClasses } = useResponsiveFlex({
    direction,
    justify,
    align,
    wrap,
    gap
  });

  const flexClasses = [
    getFlexClasses(),
    className
  ].filter(Boolean).join(' ');

  return (
    <div ref={ref} className={flexClasses} {...props}>
      {children}
    </div>
  );
});

Flex.displayName = 'Flex';

Flex.propTypes = {
  children: PropTypes.node.isRequired,
  direction: PropTypes.oneOfType([
    PropTypes.oneOf(['row', 'col']),
    PropTypes.shape({
      mobile: PropTypes.oneOf(['row', 'col']),
      tablet: PropTypes.oneOf(['row', 'col']),
      desktop: PropTypes.oneOf(['row', 'col']),
      default: PropTypes.oneOf(['row', 'col'])
    })
  ]),
  justify: PropTypes.oneOfType([
    PropTypes.oneOf(['start', 'end', 'center', 'between', 'around', 'evenly']),
    PropTypes.shape({
      mobile: PropTypes.oneOf(['start', 'end', 'center', 'between', 'around', 'evenly']),
      tablet: PropTypes.oneOf(['start', 'end', 'center', 'between', 'around', 'evenly']),
      desktop: PropTypes.oneOf(['start', 'end', 'center', 'between', 'around', 'evenly']),
      default: PropTypes.oneOf(['start', 'end', 'center', 'between', 'around', 'evenly'])
    })
  ]),
  align: PropTypes.oneOfType([
    PropTypes.oneOf(['start', 'end', 'center', 'baseline', 'stretch']),
    PropTypes.shape({
      mobile: PropTypes.oneOf(['start', 'end', 'center', 'baseline', 'stretch']),
      tablet: PropTypes.oneOf(['start', 'end', 'center', 'baseline', 'stretch']),
      desktop: PropTypes.oneOf(['start', 'end', 'center', 'baseline', 'stretch']),
      default: PropTypes.oneOf(['start', 'end', 'center', 'baseline', 'stretch'])
    })
  ]),
  wrap: PropTypes.bool,
  gap: PropTypes.oneOf(['none', 'small', 'medium', 'large']),
  className: PropTypes.string
};

/**
 * ResponsiveContainer Component
 * Container with container queries support
 */
export const ResponsiveContainer = forwardRef(({
  children,
  name = 'normal',
  className = '',
  ...props
}, ref) => {
  const { containerRef, getContainerClasses } = useContainerQueries(name);

  const containerClasses = [
    getContainerClasses(),
    className
  ].filter(Boolean).join(' ');

  // Combine refs
  const combinedRef = (element) => {
    containerRef(element);
    if (ref) {
      if (typeof ref === 'function') {
        ref(element);
      } else {
        ref.current = element;
      }
    }
  };

  return (
    <div ref={combinedRef} className={containerClasses} {...props}>
      {children}
    </div>
  );
});

ResponsiveContainer.displayName = 'ResponsiveContainer';

ResponsiveContainer.propTypes = {
  children: PropTypes.node.isRequired,
  name: PropTypes.string,
  className: PropTypes.string
};

/**
 * Show Component
 * Conditionally show content based on breakpoints
 */
export const Show = ({ children, when, className = '' }) => {
  const { isVisible, getVisibilityClasses } = useResponsiveVisibility(when);

  if (!isVisible && !getVisibilityClasses()) {
    return null;
  }

  const visibilityClasses = [
    getVisibilityClasses(),
    className
  ].filter(Boolean).join(' ');

  return (
    <div className={visibilityClasses}>
      {children}
    </div>
  );
};

Show.propTypes = {
  children: PropTypes.node.isRequired,
  when: PropTypes.oneOfType([
    PropTypes.shape({
      show: PropTypes.arrayOf(PropTypes.string),
      hide: PropTypes.arrayOf(PropTypes.string)
    }),
    PropTypes.shape({
      mobile: PropTypes.bool,
      tablet: PropTypes.bool,
      desktop: PropTypes.bool
    })
  ]).isRequired,
  className: PropTypes.string
};

/**
 * Hide Component
 * Conditionally hide content based on breakpoints
 */
export const Hide = ({ children, when, className = '' }) => {
  const hideConfig = {
    hide: when.show || [],
    show: when.hide || []
  };

  return (
    <Show when={hideConfig} className={className}>
      {children}
    </Show>
  );
};

Hide.propTypes = {
  children: PropTypes.node.isRequired,
  when: PropTypes.shape({
    show: PropTypes.arrayOf(PropTypes.string),
    hide: PropTypes.arrayOf(PropTypes.string)
  }).isRequired,
  className: PropTypes.string
};

/**
 * OrientationLayout Component
 * Layout that adapts to device orientation
 */
export const OrientationLayout = forwardRef(({
  children,
  landscape = {},
  portrait = {},
  mobileLandscape = {},
  className = '',
  ...props
}, ref) => {
  const { getOrientationClasses } = useOrientation();

  const orientationClasses = [
    getOrientationClasses({ landscape, portrait, mobileLandscape }),
    className
  ].filter(Boolean).join(' ');

  return (
    <div ref={ref} className={orientationClasses} {...props}>
      {children}
    </div>
  );
});

OrientationLayout.displayName = 'OrientationLayout';

OrientationLayout.propTypes = {
  children: PropTypes.node.isRequired,
  landscape: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.arrayOf(PropTypes.string)
  ]),
  portrait: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.arrayOf(PropTypes.string)
  ]),
  mobileLandscape: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.arrayOf(PropTypes.string)
  ]),
  className: PropTypes.string
};

/**
 * AspectRatio Component
 * Maintains aspect ratio for content
 */
export const AspectRatio = forwardRef(({
  children,
  ratio = 'square',
  className = '',
  ...props
}, ref) => {
  const aspectClasses = [
    `aspect-${ratio}`,
    className
  ].filter(Boolean).join(' ');

  return (
    <div ref={ref} className={aspectClasses} {...props}>
      {children}
    </div>
  );
});

AspectRatio.displayName = 'AspectRatio';

AspectRatio.propTypes = {
  children: PropTypes.node.isRequired,
  ratio: PropTypes.oneOf(['square', 'video', 'photo', 'golden']),
  className: PropTypes.string
};

/**
 * Stack Component
 * Vertical or horizontal stack with consistent spacing
 */
export const Stack = forwardRef(({
  children,
  direction = 'vertical',
  spacing = 4,
  align = 'stretch',
  className = '',
  ...props
}, ref) => {
  const isVertical = direction === 'vertical';
  const stackClasses = [
    'flex',
    isVertical ? 'flex-col' : 'flex-row',
    isVertical ? `space-y-${spacing}` : `space-x-${spacing}`,
    `items-${align}`,
    className
  ].filter(Boolean).join(' ');

  return (
    <div ref={ref} className={stackClasses} {...props}>
      {children}
    </div>
  );
});

Stack.displayName = 'Stack';

Stack.propTypes = {
  children: PropTypes.node.isRequired,
  direction: PropTypes.oneOf(['vertical', 'horizontal']),
  spacing: PropTypes.oneOf([0, 1, 2, 3, 4, 5, 6, 8]),
  align: PropTypes.oneOf(['start', 'center', 'end', 'stretch']),
  className: PropTypes.string
};

/**
 * Center Component
 * Centers content horizontally and/or vertically
 */
export const Center = forwardRef(({
  children,
  horizontal = true,
  vertical = false,
  className = '',
  ...props
}, ref) => {
  const centerClasses = [
    'flex',
    horizontal && 'justify-center',
    vertical && 'items-center',
    vertical && 'min-h-full',
    className
  ].filter(Boolean).join(' ');

  return (
    <div ref={ref} className={centerClasses} {...props}>
      {children}
    </div>
  );
});

Center.displayName = 'Center';

Center.propTypes = {
  children: PropTypes.node.isRequired,
  horizontal: PropTypes.bool,
  vertical: PropTypes.bool,
  className: PropTypes.string
};

export default {
  Container,
  Grid,
  GridItem,
  Flex,
  ResponsiveContainer,
  Show,
  Hide,
  OrientationLayout,
  AspectRatio,
  Stack,
  Center
};