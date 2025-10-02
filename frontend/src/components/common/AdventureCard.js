import React from 'react';
import PropTypes from 'prop-types';
import { getSpacingClass, prefersReducedMotion } from '../../utils/designSystem';

/**
 * Adventure-Themed Card Component
 * Implements the adventure-themed card system with treasure hunt aesthetics
 * Requirements: 3.1, 3.2, 3.3
 */

// Adventure icon components
const AdventureIcons = {
  treasure_chest: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M5 7h14l-1-2H6l-1 2zm0 0v10c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V7H5zm7 3c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
    </svg>
  ),
  compass: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l5-5-5-5v10z"/>
    </svg>
  ),
  map: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.5 3l-.16.03L15 5.1 9 3 3.36 4.9c-.21.07-.36.25-.36.48V20.5c0 .28.22.5.5.5l.16-.03L9 18.9l6 2.1 5.64-1.9c.21-.07.36-.25.36-.48V3.5c0-.28-.22-.5-.5-.5zM15 19l-6-2.11V5l6 2.11V19z"/>
    </svg>
  ),
  coin: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.31-8.86c-1.77-.45-2.34-.94-2.34-1.67 0-.84.79-1.43 2.1-1.43 1.38 0 1.9.66 1.94 1.64h1.71c-.05-1.34-.87-2.57-2.49-2.97V5H10.9v1.69c-1.51.32-2.72 1.3-2.72 2.81 0 1.79 1.49 2.69 3.66 3.21 1.95.46 2.34 1.15 2.34 1.87 0 .53-.39 1.39-2.1 1.39-1.6 0-2.23-.72-2.32-1.64H8.04c.1 1.7 1.36 2.66 2.86 2.97V19h2.34v-1.67c1.52-.29 2.72-1.16 2.73-2.77-.01-2.2-1.9-2.96-3.66-3.42z"/>
    </svg>
  ),
  trophy: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V19H7v2h10v-2h-4v-3.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z"/>
    </svg>
  ),
  key: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12.65 10C11.83 7.67 9.61 6 7 6c-3.31 0-6 2.69-6 6s2.69 6 6 6c2.61 0 4.83-1.67 5.65-4H17v4h4v-4h2v-4H12.65zM7 14c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z"/>
    </svg>
  ),
  scroll: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M6 2v6h.01L6 8.01 10 12l-4 4 .01.01H6V22h12v-5.99h-.01L18 16.01 14 12l4-4-.01-.01H18V2H6zm10 14.5V20H8v-3.5l4-4 4 4zm0-9V4h-8v3.5l4 4 4-4z"/>
    </svg>
  )
};

const AdventureCard = ({
  children,
  variant = 'default',
  elevation = 'medium',
  hoverable = false,
  className = '',
  onClick,
  icon = null,
  title = null,
  subtitle = null,
  padding = 'medium',
  style = {},
  ...props
}) => {
  const reducedMotion = prefersReducedMotion();

  // Base card styles according to task requirements
  const getBaseStyles = () => ({
    // Parchment Cream background, Treasure Gold borders, 12px corner radius
    backgroundColor: 'var(--color-parchment-cream)',
    border: '2px solid var(--color-treasure-gold)',
    borderRadius: '12px',
    position: 'relative',
    overflow: 'hidden',
    transition: reducedMotion ? 'none' : 'all var(--transition-treasure)',
    cursor: hoverable ? 'pointer' : 'default',
    ...style
  });

  // Elevation system for visual hierarchy
  const getElevationStyles = () => {
    const elevations = {
      low: {
        boxShadow: '0 2px 4px rgba(var(--color-weathered-bronze-rgb), 0.1), 0 1px 2px rgba(0, 0, 0, 0.05)'
      },
      medium: {
        boxShadow: '0 4px 8px rgba(var(--color-weathered-bronze-rgb), 0.15), 0 2px 4px rgba(0, 0, 0, 0.1)'
      },
      high: {
        boxShadow: '0 8px 16px rgba(var(--color-weathered-bronze-rgb), 0.2), 0 4px 8px rgba(0, 0, 0, 0.15)'
      }
    };

    return elevations[elevation] || elevations.medium;
  };

  // Responsive padding system using spacing tokens
  const getPaddingStyles = () => {
    const paddingMap = {
      small: 'var(--spacing-medium)',
      medium: 'var(--spacing-large)',
      large: 'var(--spacing-extra-large)',
      none: '0'
    };

    return {
      padding: paddingMap[padding] || paddingMap.medium
    };
  };

  // Hover effects for interactive cards
  const getHoverStyles = () => {
    if (!hoverable || reducedMotion) return {};

    return {
      ':hover': {
        transform: 'translateY(-4px) scale(1.02)',
        boxShadow: '0 12px 24px rgba(var(--color-weathered-bronze-rgb), 0.25), 0 6px 12px rgba(0, 0, 0, 0.2)',
        borderColor: 'var(--color-adventure-orange)'
      }
    };
  };

  // Variant-specific styles
  const getVariantStyles = () => {
    const variants = {
      default: {},
      treasure: {
        background: 'linear-gradient(135deg, var(--color-parchment-cream) 0%, #FFF8DC 100%)',
        borderColor: 'var(--color-treasure-gold)',
        borderWidth: '3px'
      },
      quest: {
        background: 'linear-gradient(135deg, var(--color-parchment-cream) 0%, rgba(var(--color-deep-ocean-blue-rgb), 0.05) 100%)',
        borderColor: 'var(--color-deep-ocean-blue)',
        borderStyle: 'dashed'
      },
      achievement: {
        background: 'linear-gradient(135deg, var(--color-parchment-cream) 0%, rgba(var(--color-emerald-green-rgb), 0.05) 100%)',
        borderColor: 'var(--color-emerald-green)',
        boxShadow: '0 0 20px rgba(var(--color-emerald-green-rgb), 0.2)'
      }
    };

    return variants[variant] || variants.default;
  };

  // Combine all styles
  const cardStyles = {
    ...getBaseStyles(),
    ...getElevationStyles(),
    ...getPaddingStyles(),
    ...getVariantStyles()
  };

  // CSS classes
  const cardClasses = [
    'adventure-card',
    `adventure-card--${variant}`,
    `adventure-card--${elevation}`,
    hoverable && 'adventure-card--hoverable',
    className
  ].filter(Boolean).join(' ');

  // Handle click events
  const handleClick = (e) => {
    if (hoverable && onClick) {
      onClick(e);
    }
  };

  return (
    <div
      className={cardClasses}
      style={cardStyles}
      onClick={handleClick}
      {...props}
    >
      {/* Parchment texture overlay */}
      <div
        className="adventure-card__texture"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: `
            radial-gradient(circle at 20% 80%, rgba(var(--color-weathered-bronze-rgb), 0.03) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(var(--color-weathered-bronze-rgb), 0.03) 0%, transparent 50%),
            radial-gradient(circle at 40% 40%, rgba(var(--color-treasure-gold-rgb), 0.02) 0%, transparent 50%)
          `,
          pointerEvents: 'none',
          zIndex: 1
        }}
      />

      {/* Card content */}
      <div style={{ position: 'relative', zIndex: 2 }}>
        {/* Header with icon and title */}
        {(icon || title || subtitle) && (
          <div className="adventure-card__header" style={{ marginBottom: title || subtitle ? 'var(--spacing-medium)' : '0' }}>
            {icon && (
              <div 
                className="adventure-card__icon"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(var(--color-treasure-gold-rgb), 0.1)',
                  color: 'var(--color-weathered-bronze)',
                  marginBottom: title || subtitle ? 'var(--spacing-small)' : '0',
                  marginRight: title || subtitle ? 'var(--spacing-small)' : '0'
                }}
              >
                {typeof icon === 'string' ? AdventureIcons[icon] || icon : icon}
              </div>
            )}
            
            {(title || subtitle) && (
              <div className="adventure-card__title-section">
                {title && (
                  <h3 
                    className="adventure-card__title typography-secondary-headline"
                    style={{
                      margin: '0 0 var(--spacing-small) 0',
                      color: 'var(--color-deep-ocean-blue)'
                    }}
                  >
                    {title}
                  </h3>
                )}
                
                {subtitle && (
                  <p 
                    className="adventure-card__subtitle typography-supporting"
                    style={{
                      margin: '0',
                      color: 'var(--color-weathered-bronze)'
                    }}
                  >
                    {subtitle}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Card body content */}
        <div className="adventure-card__body">
          {children}
        </div>
      </div>

      {/* Hover shimmer effect */}
      {hoverable && !reducedMotion && (
        <div
          className="adventure-card__shimmer"
          style={{
            position: 'absolute',
            top: 0,
            left: '-100%',
            width: '100%',
            height: '100%',
            background: 'linear-gradient(90deg, transparent, rgba(var(--color-treasure-gold-rgb), 0.1), transparent)',
            transition: 'left var(--transition-medium)',
            pointerEvents: 'none',
            zIndex: 3
          }}
        />
      )}
    </div>
  );
};

// Sub-components for structured content
const AdventureCardHeader = ({ children, className = '', style = {} }) => (
  <div 
    className={`adventure-card__header ${className}`}
    style={{
      marginBottom: 'var(--spacing-medium)',
      paddingBottom: 'var(--spacing-small)',
      borderBottom: '1px solid rgba(var(--color-treasure-gold-rgb), 0.2)',
      ...style
    }}
  >
    {children}
  </div>
);

const AdventureCardBody = ({ children, className = '', style = {} }) => (
  <div 
    className={`adventure-card__body ${className}`}
    style={style}
  >
    {children}
  </div>
);

const AdventureCardFooter = ({ children, className = '', style = {} }) => (
  <div 
    className={`adventure-card__footer ${className}`}
    style={{
      marginTop: 'var(--spacing-medium)',
      paddingTop: 'var(--spacing-small)',
      borderTop: '1px solid rgba(var(--color-treasure-gold-rgb), 0.2)',
      ...style
    }}
  >
    {children}
  </div>
);

// Attach sub-components
AdventureCard.Header = AdventureCardHeader;
AdventureCard.Body = AdventureCardBody;
AdventureCard.Footer = AdventureCardFooter;
AdventureCard.Icons = AdventureIcons;

AdventureCard.propTypes = {
  children: PropTypes.node.isRequired,
  variant: PropTypes.oneOf(['default', 'treasure', 'quest', 'achievement']),
  elevation: PropTypes.oneOf(['low', 'medium', 'high']),
  hoverable: PropTypes.bool,
  className: PropTypes.string,
  onClick: PropTypes.func,
  icon: PropTypes.oneOfType([PropTypes.string, PropTypes.node]),
  title: PropTypes.string,
  subtitle: PropTypes.string,
  padding: PropTypes.oneOf(['none', 'small', 'medium', 'large']),
  style: PropTypes.object
};

export default AdventureCard;