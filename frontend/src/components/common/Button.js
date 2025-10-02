import React from 'react';
import styled, { css } from 'styled-components';

const StyledButton = styled.button`
  /* Base M3 Button Styles */
  font-family: var(--font-family, 'Noto Sans', sans-serif);
  font-weight: var(--font-weight-medium, 500); /* M3 Label Large weight */
  font-size: var(--font-label-large, 14px); /* M3 Label Large size */
  letter-spacing: 0.1px; /* M3 Label Large letter spacing */
  text-transform: none; /* M3 uses sentence case or as-is, not uppercase default */
  border: none;
  border-radius: 20px; /* M3 often uses full radius for 40dp height, or specific values */
  cursor: pointer;
  transition: background-color 0.2s ease-in-out, box-shadow 0.2s ease-in-out, border-color 0.2s ease-in-out, color 0.2s ease-in-out;
  min-height: 40px; /* M3 standard height */
  padding: 0 24px; /* Horizontal padding for buttons with text */
  display: inline-flex; /* Changed from flex to inline-flex */
  align-items: center;
  justify-content: center;
  gap: 8px;
  user-select: none;
  vertical-align: middle; /* Better alignment with surrounding elements */
  text-decoration: none; /* Remove underline for 'as="a"' */


  &:disabled {
    opacity: 0.38; /* M3 disabled opacity for content */
    cursor: not-allowed;
    box-shadow: none;
  }

  /* Variant-specific styles */
  ${({ $variant, theme }) => {
    switch ($variant) {
      case 'filled':
        return css`
          background-color: var(--color-tan);
          color: var(--color-dark-brown); /* Or --color-light-cream if tan is dark */
          box-shadow: var(--elevation-1);

          &:hover:not(:disabled) {
            background-color: rgba(var(--color-tan-rgb), 0.9);
            box-shadow: var(--elevation-2);
          }
          &:focus:not(:disabled) {
            /* M3 focus indicator, often a subtle outline or overlay */
            box-shadow: var(--elevation-1), 0 0 0 2px rgba(var(--color-tan-rgb), 0.4);
          }
          &:active:not(:disabled) {
            background-color: rgba(var(--color-tan-rgb), 0.8);
            box-shadow: var(--elevation-1);
          }
          &:disabled {
            background-color: rgba(var(--color-dark-brown-rgb), 0.12);
            color: rgba(var(--color-dark-brown-rgb), 0.38);
          }
        `;
      case 'tonal':
        return css`
          background-color: rgba(var(--color-tan-rgb), 0.15); /* Lighter shade of primary */
          color: var(--color-tan);
          /* No shadow for tonal by default */

          &:hover:not(:disabled) {
            background-color: rgba(var(--color-tan-rgb), 0.25);
          }
          &:focus:not(:disabled) {
            background-color: rgba(var(--color-tan-rgb), 0.20);
            /* Add focus ring if needed */
          }
          &:active:not(:disabled) {
            background-color: rgba(var(--color-tan-rgb), 0.30);
          }
          &:disabled {
            background-color: rgba(var(--color-dark-brown-rgb), 0.08);
            color: rgba(var(--color-dark-brown-rgb), 0.38);
          }
        `;
      case 'outlined':
        return css`
          background-color: transparent;
          color: var(--color-tan);
          border: 1px solid var(--color-tan);
          padding: 0 23px; /* Adjust padding because of border */

          &:hover:not(:disabled) {
            background-color: rgba(var(--color-tan-rgb), 0.08); /* Slight overlay */
          }
          &:focus:not(:disabled) {
            border-color: var(--color-tan); /* Ensure border is visible on focus */
            background-color: rgba(var(--color-tan-rgb), 0.12);
          }
          &:active:not(:disabled) {
            background-color: rgba(var(--color-tan-rgb), 0.16);
          }
          &:disabled {
            border-color: rgba(var(--color-dark-brown-rgb), 0.12);
            color: rgba(var(--color-dark-brown-rgb), 0.38);
          }
        `;
      case 'text':
        return css`
          background-color: transparent;
          color: var(--color-tan);
          padding: 0 12px; /* M3 text buttons have less padding */

          &:hover:not(:disabled) {
            background-color: rgba(var(--color-tan-rgb), 0.08);
          }
          &:focus:not(:disabled) {
            background-color: rgba(var(--color-tan-rgb), 0.12);
          }
          &:active:not(:disabled) {
            background-color: rgba(var(--color-tan-rgb), 0.16);
          }
          &:disabled {
            color: rgba(var(--color-dark-brown-rgb), 0.38);
          }
        `;
      // Specific semantic variants
      case 'danger': // Example: Filled Danger Button
        return css`
          background-color: var(--color-danger-bg, #B00020); /* Define --color-danger-bg in theme.css or use a fallback */
          color: var(--color-danger-text, white);
          box-shadow: var(--elevation-1);

          &:hover:not(:disabled) {
            background-color: #900010; /* Darken for hover */
            box-shadow: var(--elevation-2);
          }
          &:focus:not(:disabled) {
            box-shadow: var(--elevation-1), 0 0 0 2px rgba(176, 0, 32, 0.4);
          }
          &:active:not(:disabled) {
            background-color: #800000;
            box-shadow: var(--elevation-1);
          }
          &:disabled {
            background-color: rgba(var(--color-dark-brown-rgb), 0.12);
            color: rgba(var(--color-dark-brown-rgb), 0.38);
          }
        `;
      case 'success': // Example: Filled Success Button (using olive for now)
        return css`
          background-color: var(--color-olive);
          color: var(--color-light-cream);
          box-shadow: var(--elevation-1);

          &:hover:not(:disabled) {
            background-color: rgba(var(--color-olive-rgb), 0.9);
            box-shadow: var(--elevation-2);
          }
          &:focus:not(:disabled) {
            box-shadow: var(--elevation-1), 0 0 0 2px rgba(var(--color-olive-rgb), 0.4);
          }
          &:active:not(:disabled) {
            background-color: rgba(var(--color-olive-rgb), 0.8);
            box-shadow: var(--elevation-1);
          }
          &:disabled {
            background-color: rgba(var(--color-dark-brown-rgb), 0.12);
            color: rgba(var(--color-dark-brown-rgb), 0.38);
          }
        `;
      case 'icon': // For icon-only buttons
        return css`
          background-color: transparent;
          color: var(--color-dark-brown); /* Default icon color, can be overridden by parent */
          min-width: 40px; /* M3 icon button touch target */
          width: 40px;
          height: 40px;
          padding: 0; /* Remove padding for icon-only */
          border-radius: 50%; /* Circular shape */

          &:hover:not(:disabled) {
            background-color: rgba(var(--color-dark-brown-rgb), 0.08); /* Subtle hover for icons */
          }
          &:focus:not(:disabled) {
            background-color: rgba(var(--color-dark-brown-rgb), 0.12);
          }
          &:active:not(:disabled) {
            background-color: rgba(var(--color-dark-brown-rgb), 0.16);
          }
          /* Disabled state for icon variant might need specific icon color adjustment */
          &:disabled {
            color: rgba(var(--color-dark-brown-rgb), 0.38);
            background-color: transparent;
          }
        `;
      default: // Fallback to a tonal-like style
        return css`
          background-color: rgba(var(--color-dark-brown-rgb), 0.1);
          color: var(--color-dark-brown);
          &:hover:not(:disabled) {
            background-color: rgba(var(--color-dark-brown-rgb), 0.2);
          }
        `;
    }
  }}

  /* Size-specific styles (simplified for M3 - primarily affects padding if not icon-only) */
  ${({ $size, $variant }) => {
    const isIconOnly = $variant === 'icon';
    switch ($size) {
      case 'small':
        return css`
          min-height: 32px;
          height: 32px; /* If fixed height desired for small */
          font-size: var(--font-label-medium, 12px);
          padding: ${isIconOnly ? '0' : '0 16px'};
          gap: 6px;
          ${isIconOnly && `
            width: 32px;
            min-width: 32px;
          `}
        `;
      case 'large':
        return css`
          min-height: 48px;
          height: 48px; /* If fixed height desired for large */
          padding: ${isIconOnly ? '0' : '0 32px'};
          font-size: var(--font-body-large, 16px); /* Larger text for larger button */
          gap: 10px;
           ${isIconOnly && `
            width: 48px;
            min-width: 48px;
          `}
        `;
      default: // Medium size (40px height is base)
        return '';
    }
  }}

  ${({ $fullWidth }) => $fullWidth && 'width: 100%;'}
`;

const IconSpan = styled.span`
  display: inherit; /* Use parent's flex properties */
  align-items: center;
  justify-content: center;
  /* Icon size should adapt to button size/font size, Material Icons typically scale with font-size */
  .material-icons-round { /* If using Material Icons component/class */
    font-size: ${({ $size }) => {
      switch ($size) {
        case 'small': return '18px';
        case 'large': return '22px';
        default: return '20px'; /* M3 default icon size in buttons often 18dp or 20dp */
      }
    }};
  }
`;

const Button = ({ 
  children, 
  variant = 'filled', // Defaulting to 'filled' as a common primary action
  size = 'medium', // 'medium' corresponds to 40px M3 standard
  fullWidth = false,
  icon,
  iconPosition = 'left', // 'left' or 'right'
  disabled = false,
  onClick,
  type = 'button',
  className,
  title, // Added title prop for accessibility, especially for icon buttons
  as, // Added 'as' prop for polymorphism (e.g., as="a")
  href, // Add href for when 'as' is 'a'
  target, // Add target for when 'as' is 'a'
  rel, // Add rel for when 'as' is 'a'
  isCorrect,
  isIncorrect,
  isDisabled,
  ...props 
}) => {
  const iconContent = typeof icon === 'string'
    ? <span className="material-icons-round">{icon}</span>
    : icon;

  // Determine the component type based on 'as' prop or if href is present
  const Component = as || (href ? 'a' : 'button');

  // Filter out non-DOM props to prevent React warnings
  const { 
    isCorrect: _isCorrect, 
    isIncorrect: _isIncorrect, 
    isDisabled: _isDisabled,
    ...domProps 
  } = props;

  return (
    <StyledButton
      as={Component}
      href={Component === 'a' ? href : undefined}
      target={Component === 'a' ? target : undefined}
      rel={Component === 'a' ? rel : undefined}
      $variant={variant}
      $size={size}
      $fullWidth={fullWidth}
      disabled={disabled || isDisabled}
      onClick={onClick}
      type={Component === 'button' ? type : undefined} // Only apply type if it's a button
      className={className}
      title={title}
      {...domProps}
    >
      {icon && iconPosition === 'left' && (
        <IconSpan $size={size}>{iconContent}</IconSpan>
      )}
      {children && <span>{children}</span>} {/* Wrap children to ensure proper spacing with icons */}
      {icon && iconPosition === 'right' && (
        <IconSpan $size={size}>{iconContent}</IconSpan>
      )}
    </StyledButton>
  );
};

export default Button;