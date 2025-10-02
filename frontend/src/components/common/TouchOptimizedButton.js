/**
 * TouchOptimizedButton Component
 * A touch-friendly button with gesture recognition and haptic feedback
 */

import React, { forwardRef } from 'react';
import PropTypes from 'prop-types';
import { useEnhancedButton } from '../../hooks/useTouchInteractions';
import '../../styles/touch-interactions.css';

const TouchOptimizedButton = forwardRef(({
  children,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  onClick = () => {},
  onLongPress = null,
  hapticFeedback = true,
  className = '',
  type = 'button',
  ariaLabel,
  icon = null,
  fullWidth = false,
  ...props
}, ref) => {
  const {
    elementRef,
    buttonState,
    isPressed,
    isLoading,
    getButtonClasses,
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

  // Combine refs
  const combinedRef = (element) => {
    elementRef.current = element;
    if (ref) {
      if (typeof ref === 'function') {
        ref(element);
      } else {
        ref.current = element;
      }
    }
  };

  // Handle click with loading state
  const handleClick = async (event) => {
    event.preventDefault();
    
    if (disabled || isLoading) return;

    // If onClick returns a promise, handle it with loading state
    const result = onClick(event);
    if (result && typeof result.then === 'function') {
      await handleAsyncClick(() => result);
    }
  };

  // Get additional classes
  const additionalClasses = [
    getButtonClasses(),
    className,
    fullWidth ? 'touch-button--full-width' : '',
    `touch-button--${buttonState}`
  ].filter(Boolean).join(' ');

  return (
    <button
      ref={combinedRef}
      type={type}
      className={additionalClasses}
      disabled={disabled || isLoading}
      onClick={handleClick}
      aria-label={ariaLabel}
      aria-pressed={isPressed}
      aria-busy={isLoading}
      {...props}
    >
      {/* Loading spinner */}
      {isLoading && (
        <span className="touch-button__spinner" aria-hidden="true">
          <svg
            className="touch-button__spinner-icon"
            viewBox="0 0 24 24"
            width="20"
            height="20"
          >
            <circle
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
              strokeDasharray="32"
              strokeDashoffset="32"
            >
              <animate
                attributeName="stroke-dashoffset"
                values="32;0;32"
                dur="1.5s"
                repeatCount="indefinite"
              />
            </circle>
          </svg>
        </span>
      )}

      {/* Icon */}
      {icon && !isLoading && (
        <span className="touch-button__icon" aria-hidden="true">
          {icon}
        </span>
      )}

      {/* Button content */}
      <span className={`touch-button__content ${isLoading ? 'touch-button__content--loading' : ''}`}>
        {children}
      </span>

      {/* Ripple effect */}
      <span className="touch-button__ripple" aria-hidden="true" />
    </button>
  );
});

TouchOptimizedButton.displayName = 'TouchOptimizedButton';

TouchOptimizedButton.propTypes = {
  children: PropTypes.node.isRequired,
  variant: PropTypes.oneOf(['primary', 'secondary', 'tertiary', 'success', 'danger']),
  size: PropTypes.oneOf(['small', 'medium', 'large']),
  disabled: PropTypes.bool,
  loading: PropTypes.bool,
  onClick: PropTypes.func,
  onLongPress: PropTypes.func,
  hapticFeedback: PropTypes.bool,
  className: PropTypes.string,
  type: PropTypes.oneOf(['button', 'submit', 'reset']),
  ariaLabel: PropTypes.string,
  icon: PropTypes.node,
  fullWidth: PropTypes.bool
};

// Additional CSS for the component
const additionalStyles = `
.touch-button--full-width {
  width: 100%;
}

.touch-button__spinner {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-right: var(--spacing-small);
}

.touch-button__spinner-icon {
  animation: spin 1s linear infinite;
}

.touch-button__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-right: var(--spacing-small);
  font-size: 1.2em;
}

.touch-button__content {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: opacity var(--touch-feedback-duration) var(--touch-feedback-easing);
}

.touch-button__content--loading {
  opacity: 0.7;
}

.touch-button__ripple {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border-radius: inherit;
  overflow: hidden;
  pointer-events: none;
}

.touch-button__ripple::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.3);
  transform: translate(-50%, -50%);
  transition: width 0.3s ease, height 0.3s ease;
}

.enhanced-touch-button:active .touch-button__ripple::before {
  width: 200px;
  height: 200px;
}

.touch-button--pressed {
  transform: scale(0.95);
}

.touch-button--loading {
  pointer-events: none;
}

.touch-button--disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none !important;
}

/* Size variants */
.enhanced-touch-button.touch-target-small {
  min-height: var(--touch-target-minimum);
  padding: var(--spacing-small) var(--spacing-medium);
  font-size: 0.875rem;
}

.enhanced-touch-button.touch-target-small .touch-button__icon {
  font-size: 1rem;
  margin-right: calc(var(--spacing-small) * 0.75);
}

.enhanced-touch-button.touch-target-large {
  min-height: var(--touch-target-large);
  padding: var(--spacing-large) var(--spacing-extra-large);
  font-size: 1.125rem;
}

.enhanced-touch-button.touch-target-large .touch-button__icon {
  font-size: 1.4em;
  margin-right: var(--spacing-medium);
}

/* Variant-specific styles */
.enhanced-touch-button--primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #FFE55C 0%, var(--color-treasure-gold) 100%);
  box-shadow: var(--elevation-3), 0 0 20px rgba(var(--color-treasure-gold-rgb), 0.4);
}

.enhanced-touch-button--secondary:hover:not(:disabled) {
  background: linear-gradient(135deg, #FF8C42 0%, var(--color-adventure-orange) 100%);
  box-shadow: var(--elevation-2), 0 0 15px rgba(var(--color-adventure-orange-rgb), 0.3);
}

.enhanced-touch-button--tertiary:hover:not(:disabled) {
  background-color: rgba(var(--color-deep-ocean-blue-rgb), 0.08);
}

.enhanced-touch-button--success:hover:not(:disabled) {
  background-color: color-mix(in srgb, var(--color-emerald-green) 90%, black);
}

.enhanced-touch-button--danger:hover:not(:disabled) {
  background-color: color-mix(in srgb, var(--color-error) 90%, black);
}

/* Mobile optimizations */
@media (max-width: 768px) {
  .enhanced-touch-button {
    font-size: 16px; /* Prevents zoom on iOS */
  }
  
  .touch-button__icon {
    margin-right: calc(var(--spacing-small) * 0.75);
  }
}

/* Reduced motion support */
@media (prefers-reduced-motion: reduce) {
  .touch-button__spinner-icon {
    animation: none;
  }
  
  .touch-button__ripple::before {
    transition: none;
  }
  
  .enhanced-touch-button:active .touch-button__ripple::before {
    display: none;
  }
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
`;

// Inject additional styles
if (typeof document !== 'undefined') {
  const styleId = 'touch-optimized-button-styles';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = additionalStyles;
    document.head.appendChild(style);
  }
}

export default TouchOptimizedButton;