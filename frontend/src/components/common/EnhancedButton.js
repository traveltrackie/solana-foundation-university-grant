import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { getTypographyClass, createTypographyStyles, prefersReducedMotion } from '../../utils/designSystem';
import { useEnhancedButton } from '../../hooks/useTouchInteractions';
import '../../styles/touch-interactions.css';

/**
 * Enhanced Adventure-Themed Button Component
 * Implements the adventure-themed button system with touch-friendly interactions
 * Requirements: 2.1, 2.2, 4.1
 */
const EnhancedButton = ({ 
  variant = 'primary', 
  size = 'medium',
  children, 
  onClick, 
  onLongPress = null,
  disabled = false,
  className = '',
  style = {},
  icon = null,
  loading = false,
  hapticFeedback = true,
  fullWidth = false,
  ariaLabel,
  type = 'button',
  ...props 
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const reducedMotion = prefersReducedMotion();

  // Use enhanced touch interactions
  const {
    elementRef,
    buttonState,
    isPressed,
    isLoading,
    getButtonClasses: getTouchButtonClasses,
    handleAsyncClick,
    triggerHaptic
  } = useEnhancedButton({
    variant,
    size,
    disabled,
    loading,
    onClick,
    onLongPress,
    hapticFeedback
  });

  // Handle mouse interactions for desktop
  const handleMouseEnter = () => {
    if (!disabled) {
      setIsHovered(true);
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  // Handle click with async support
  const handleClick = async (e) => {
    if (disabled || isLoading) return;
    
    if (onClick) {
      const result = onClick(e);
      if (result && typeof result.then === 'function') {
        await handleAsyncClick(() => result);
      }
    }
  };

  // Base button styles using the new design system with touch optimizations
  const getBaseStyles = () => {
    const sizeConfig = {
      small: {
        minHeight: '44px', // 44px minimum for accessibility (fallback)
        minWidth: '44px',  // Ensure minimum width as well
        padding: 'var(--spacing-small, 8px) var(--spacing-medium, 16px)',
        fontSize: 'calc(var(--typography-cta-size, 1rem) * 0.875)',
        borderRadius: '18px'
      },
      medium: {
        minHeight: '48px', // 48px for comfortable touch (fallback)
        minWidth: '48px',  // Ensure minimum width as well
        padding: 'var(--spacing-medium, 16px) var(--spacing-large, 24px)',
        fontSize: 'var(--typography-cta-size, 1rem)',
        borderRadius: '22px'
      },
      large: {
        minHeight: '52px', // 52px for large touch targets (fallback)
        minWidth: '52px',  // Ensure minimum width as well
        padding: 'var(--spacing-medium, 16px) var(--spacing-extra-large, 32px)',
        fontSize: 'calc(var(--typography-cta-size, 1rem) * 1.125)',
        borderRadius: '26px'
      }
    };

    return {
      ...createTypographyStyles('cta'),
      ...sizeConfig[size],
      border: 'none',
      cursor: disabled ? 'not-allowed' : 'pointer',
      transition: reducedMotion ? 'none' : 'all 150ms cubic-bezier(0.4, 0, 0.2, 1)',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 'var(--spacing-small, 8px)',
      position: 'relative',
      overflow: 'hidden',
      textDecoration: 'none',
      fontWeight: '700',
      letterSpacing: '0.01em',
      userSelect: 'none',
      WebkitTapHighlightColor: 'transparent',
      touchAction: 'manipulation',
      width: fullWidth ? '100%' : 'auto',
      // Ensure minimum spacing between touch targets
      margin: 'var(--touch-spacing-minimum, 8px)',
      ...style
    };
  };

  // Variant-specific styles according to task requirements
  const getVariantStyles = () => {
    const variants = {
      primary: {
        // Treasure Gold background, pill shape (24px border radius), minimum 48px height
        background: 'linear-gradient(135deg, var(--color-treasure-gold) 0%, #FFE55C 100%)',
        color: 'var(--color-rich-mahogany)',
        borderRadius: '24px',
        minHeight: '48px',
        minWidth: '48px',  // Ensure minimum width as well
        boxShadow: 'var(--elevation-2), 0 0 15px rgba(var(--color-treasure-gold-rgb), 0.3)',
        textShadow: '1px 1px 2px rgba(0, 0, 0, 0.1)'
      },
      secondary: {
        // Adventure Orange background, 22px border radius, 44px height
        background: 'linear-gradient(135deg, var(--color-adventure-orange) 0%, #FF8C42 100%)',
        color: 'var(--color-parchment-cream)',
        borderRadius: '22px',
        minHeight: '44px',
        minWidth: '44px',  // Ensure minimum width as well
        border: '1px solid rgba(var(--color-weathered-bronze-rgb), 0.2)',
        boxShadow: 'var(--elevation-1), 0 0 10px rgba(var(--color-adventure-orange-rgb), 0.2)',
        textShadow: '1px 1px 2px rgba(0, 0, 0, 0.2)'
      },
      tertiary: {
        // Transparent background, Weathered Bronze border, 20px border radius, minimum 44px height
        backgroundColor: 'transparent',
        color: 'var(--color-weathered-bronze)',
        border: '2px solid var(--color-weathered-bronze)',
        borderRadius: '20px',
        minHeight: '44px', // 44px minimum for accessibility (fallback)
        minWidth: '44px',  // Ensure minimum width as well
        boxShadow: 'none',
        fontWeight: '600',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      },
      success: {
        backgroundColor: 'var(--color-emerald-green)',
        color: 'var(--color-parchment-cream)',
        borderRadius: '22px',
        minHeight: '44px',
        minWidth: '44px',  // Ensure minimum width as well
        boxShadow: 'var(--elevation-1)'
      },
      outline: {
        backgroundColor: 'transparent',
        color: 'var(--color-deep-ocean-blue)',
        border: '2px solid var(--color-deep-ocean-blue)',
        borderRadius: '20px',
        minHeight: '44px', // 44px minimum for accessibility (fallback)
        minWidth: '44px',  // Ensure minimum width as well
        boxShadow: 'none'
      }
    };

    return variants[variant] || variants.primary;
  };

  // Interactive state styles with enhanced touch feedback
  const getInteractiveStyles = () => {
    if (disabled || buttonState === 'disabled') {
      return {
        opacity: 0.5,
        cursor: 'not-allowed',
        boxShadow: 'none',
        background: 'rgba(var(--color-weathered-bronze-rgb), 0.3)',
        color: 'rgba(var(--color-rich-mahogany-rgb), 0.6)',
        transform: 'none'
      };
    }

    if (buttonState === 'loading' || isLoading) {
      return {
        opacity: 0.8,
        cursor: 'wait',
        pointerEvents: 'none'
      };
    }

    let interactiveStyles = {};

    // Hover effects (desktop)
    if (isHovered && !reducedMotion) {
      interactiveStyles.transform = 'translateY(-2px) scale(1.02)';
      
      if (variant === 'primary') {
        interactiveStyles.boxShadow = 'var(--elevation-3), 0 0 20px rgba(var(--color-treasure-gold-rgb), 0.4)';
      } else if (variant === 'secondary') {
        interactiveStyles.boxShadow = 'var(--elevation-2), 0 0 15px rgba(var(--color-adventure-orange-rgb), 0.3)';
      } else if (variant === 'tertiary') {
        interactiveStyles.backgroundColor = 'rgba(var(--color-weathered-bronze-rgb), 0.08)';
        interactiveStyles.transform = 'none';
      }
    }

    // Touch/press feedback
    if ((isPressed || buttonState === 'pressed') && !reducedMotion) {
      interactiveStyles.transform = 'scale(0.95)';
      interactiveStyles.transition = 'all var(--touch-feedback-duration) var(--touch-feedback-easing)';
    }

    return interactiveStyles;
  };

  // Combine all styles
  const buttonStyles = {
    ...getBaseStyles(),
    ...getVariantStyles(),
    ...getInteractiveStyles()
  };

  // CSS classes combining touch and adventure theming
  const buttonClasses = [
    'enhanced-button',
    'enhanced-touch-button', // Add touch optimization classes
    'touch-optimized',
    'touch-feedback',
    `enhanced-button--${variant}`,
    `enhanced-touch-button--${variant}`,
    `enhanced-button--${size}`,
    `touch-target-${size}`,
    getTypographyClass('cta'),
    (loading || isLoading) && 'enhanced-button--loading',
    fullWidth && 'touch-button--full-width',
    className
  ].filter(Boolean).join(' ');

  return (
    <button
      ref={elementRef}
      type={type}
      className={buttonClasses}
      style={buttonStyles}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      disabled={disabled || loading || isLoading}
      aria-label={ariaLabel}
      aria-pressed={isPressed}
      aria-busy={isLoading || loading}
      {...props}
    >
      {/* Shimmer effect overlay for primary and secondary buttons */}
      {!disabled && !loading && (variant === 'primary' || variant === 'secondary') && !reducedMotion && (
        <span 
          className="button-shimmer"
          style={{
            content: '""',
            position: 'absolute',
            top: 0,
            left: isHovered ? '100%' : '-100%',
            width: '100%',
            height: '100%',
            background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent)',
            transition: 'left var(--transition-medium)',
            pointerEvents: 'none',
            zIndex: 1
          }}
        />
      )}

      {/* Loading spinner */}
      {(loading || isLoading) && (
        <span 
          className="button-loading-spinner touch-button__spinner"
          style={{
            width: '16px',
            height: '16px',
            border: '2px solid transparent',
            borderTop: '2px solid currentColor',
            borderRadius: '50%',
            animation: reducedMotion ? 'none' : 'spin 1s linear infinite',
            marginRight: children ? 'var(--spacing-small)' : '0'
          }}
        />
      )}

      {/* Icon */}
      {icon && !loading && !isLoading && (
        <span className="button-icon touch-button__icon" style={{ display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          lineHeight: 1,
          fontSize: 'inherit' }}>
          {icon}
        </span>
      )}
      
      {/* Button content */}
      <span 
        className={`touch-button__content ${(loading || isLoading) ? 'touch-button__content--loading' : ''}`}
        style={{ position: 'relative', zIndex: 2 }}
      >
        {children}
      </span>

      {/* Touch ripple effect */}
      <span className="touch-button__ripple" aria-hidden="true" />
    </button>
  );
};

EnhancedButton.propTypes = {
  variant: PropTypes.oneOf(['primary', 'secondary', 'tertiary', 'success', 'outline']),
  size: PropTypes.oneOf(['small', 'medium', 'large']),
  children: PropTypes.node.isRequired,
  onClick: PropTypes.func,
  onLongPress: PropTypes.func,
  disabled: PropTypes.bool,
  className: PropTypes.string,
  style: PropTypes.object,
  icon: PropTypes.node,
  loading: PropTypes.bool,
  hapticFeedback: PropTypes.bool,
  fullWidth: PropTypes.bool,
  ariaLabel: PropTypes.string,
  type: PropTypes.oneOf(['button', 'submit', 'reset'])
};

export default EnhancedButton;