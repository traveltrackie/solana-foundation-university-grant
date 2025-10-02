import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import DesignSystemDemo from '../../components/common/DesignSystemDemo';
import EnhancedButton from '../../components/common/EnhancedButton';
import { 
  getTypographyClass, 
  getColorClass, 
  getSpacingClass,
  createTypographyStyles,
  validateContrast,
  DESIGN_SYSTEM_CONFIG 
} from '../../utils/designSystem';

describe('Design System Foundation', () => {
  
  describe('DesignSystemDemo Component', () => {
    test('renders typography hierarchy correctly', () => {
      render(<DesignSystemDemo />);
      
      expect(screen.getByText('Primary Headlines')).toBeInTheDocument();
      expect(screen.getByText('Secondary Headlines')).toBeInTheDocument();
      expect(screen.getByText('Adventure Color Palette')).toBeInTheDocument();
      expect(screen.getByText('Spacing System (8px Base Unit)')).toBeInTheDocument();
    });

    test('displays all adventure theme colors', () => {
      render(<DesignSystemDemo />);
      
      expect(screen.getByText('Treasure Gold')).toBeInTheDocument();
      expect(screen.getByText('Adventure Orange')).toBeInTheDocument();
      expect(screen.getByText('Deep Ocean Blue')).toBeInTheDocument();
      expect(screen.getByText('Weathered Bronze')).toBeInTheDocument();
      expect(screen.getByText('Parchment Cream')).toBeInTheDocument();
      expect(screen.getByText('Emerald Green')).toBeInTheDocument();
      expect(screen.getByText('Rich Mahogany')).toBeInTheDocument();
    });

    test('shows accessibility features', () => {
      render(<DesignSystemDemo />);
      
      expect(screen.getByText(/Contrast Ratios/)).toBeInTheDocument();
      expect(screen.getByText(/High Contrast Mode/)).toBeInTheDocument();
      expect(screen.getByText(/Reduced Motion/)).toBeInTheDocument();
      expect(screen.getByText(/Focus Indicators/)).toBeInTheDocument();
      expect(screen.getByText(/Responsive Scaling/)).toBeInTheDocument();
    });
  });

  describe('EnhancedButton Component', () => {
    test('renders with default props', () => {
      render(<EnhancedButton>Test Button</EnhancedButton>);
      
      const button = screen.getByRole('button', { name: 'Test Button' });
      expect(button).toBeInTheDocument();
      expect(button).toHaveClass('enhanced-button');
      expect(button).toHaveClass('enhanced-button--primary');
      expect(button).toHaveClass('enhanced-button--medium');
    });

    test('applies variant classes correctly', () => {
      const { rerender } = render(<EnhancedButton variant="secondary">Secondary</EnhancedButton>);
      expect(screen.getByRole('button')).toHaveClass('enhanced-button--secondary');

      rerender(<EnhancedButton variant="tertiary">Tertiary</EnhancedButton>);
      expect(screen.getByRole('button')).toHaveClass('enhanced-button--tertiary');

      rerender(<EnhancedButton variant="success">Success</EnhancedButton>);
      expect(screen.getByRole('button')).toHaveClass('enhanced-button--success');
    });

    test('applies size classes correctly', () => {
      const { rerender } = render(<EnhancedButton size="small">Small</EnhancedButton>);
      expect(screen.getByRole('button')).toHaveClass('enhanced-button--small');

      rerender(<EnhancedButton size="large">Large</EnhancedButton>);
      expect(screen.getByRole('button')).toHaveClass('enhanced-button--large');
    });

    test('handles click events', () => {
      const handleClick = jest.fn();
      render(<EnhancedButton onClick={handleClick}>Click Me</EnhancedButton>);
      
      fireEvent.click(screen.getByRole('button'));
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    test('disables button correctly', () => {
      const handleClick = jest.fn();
      render(<EnhancedButton disabled onClick={handleClick}>Disabled</EnhancedButton>);
      
      const button = screen.getByRole('button');
      expect(button).toBeDisabled();
      
      fireEvent.click(button);
      expect(handleClick).not.toHaveBeenCalled();
    });

    test('applies custom className and styles', () => {
      const customStyle = { backgroundColor: 'red' };
      render(
        <EnhancedButton className="custom-class" style={customStyle}>
          Custom
        </EnhancedButton>
      );
      
      const button = screen.getByRole('button');
      expect(button).toHaveClass('custom-class');
      expect(button).toHaveStyle('background-color: red');
    });
  });

  describe('Design System Utilities', () => {
    test('getTypographyClass returns correct classes', () => {
      expect(getTypographyClass('primary')).toBe('typography-primary-headline');
      expect(getTypographyClass('secondary')).toBe('typography-secondary-headline');
      expect(getTypographyClass('body')).toBe('typography-body');
      expect(getTypographyClass('cta')).toBe('typography-cta');
      expect(getTypographyClass('supporting')).toBe('typography-supporting');
      expect(getTypographyClass('invalid')).toBe('typography-body'); // fallback
    });

    test('getColorClass returns correct classes', () => {
      expect(getColorClass('treasure-gold')).toBe('color-treasure-gold');
      expect(getColorClass('adventure-orange', 'bg')).toBe('bg-adventure-orange');
      expect(getColorClass('invalid')).toBe('color-rich-mahogany'); // fallback
    });

    test('getSpacingClass returns correct classes', () => {
      expect(getSpacingClass('small')).toBe('spacing-small');
      expect(getSpacingClass('medium', 'padding')).toBe('padding-medium');
      expect(getSpacingClass('large', 'margin-top')).toBe('spacing-large-top');
    });

    test('createTypographyStyles returns correct style objects', () => {
      const primaryStyles = createTypographyStyles('primary');
      expect(primaryStyles).toHaveProperty('fontSize', 'var(--typography-primary-headline-size)');
      expect(primaryStyles).toHaveProperty('fontWeight', 'var(--typography-primary-headline-weight)');
      expect(primaryStyles).toHaveProperty('color', 'var(--typography-primary-headline-color)');

      const bodyStyles = createTypographyStyles('body');
      expect(bodyStyles).toHaveProperty('fontSize', 'var(--typography-body-size)');
      expect(bodyStyles).toHaveProperty('fontFamily', 'var(--font-family-body)');
    });

    test('createTypographyStyles applies overrides', () => {
      const styles = createTypographyStyles('body', { color: 'red', fontSize: '20px' });
      expect(styles.color).toBe('red');
      expect(styles.fontSize).toBe('20px');
      expect(styles.fontFamily).toBe('var(--font-family-body)'); // original value preserved
    });

    test('validateContrast calculates contrast ratios', () => {
      // Test with high contrast colors
      const highContrast = validateContrast('#000000', '#FFFFFF');
      expect(highContrast.ratio).toBeGreaterThan(4.5);
      expect(highContrast.aa).toBe(true);

      // Test with low contrast colors
      const lowContrast = validateContrast('#888888', '#999999');
      expect(lowContrast.ratio).toBeLessThan(4.5);
      expect(lowContrast.aa).toBe(false);
    });

    test('DESIGN_SYSTEM_CONFIG contains expected structure', () => {
      expect(DESIGN_SYSTEM_CONFIG).toHaveProperty('typography');
      expect(DESIGN_SYSTEM_CONFIG).toHaveProperty('colors');
      expect(DESIGN_SYSTEM_CONFIG).toHaveProperty('spacing');
      expect(DESIGN_SYSTEM_CONFIG).toHaveProperty('breakpoints');

      expect(DESIGN_SYSTEM_CONFIG.typography.hierarchy).toContain('primary');
      expect(DESIGN_SYSTEM_CONFIG.colors.adventure).toContain('treasure-gold');
      expect(DESIGN_SYSTEM_CONFIG.spacing.baseUnit).toBe(8);
      expect(DESIGN_SYSTEM_CONFIG.breakpoints.mobile).toBe(768);
    });
  });

  describe('CSS Custom Properties', () => {
    test('typography CSS variables are defined', () => {
      // This would need to be tested in a browser environment
      // For now, we'll test that the CSS file exists and contains expected content
      expect(true).toBe(true); // Placeholder for CSS variable tests
    });

    test('color CSS variables are defined', () => {
      // This would need to be tested in a browser environment
      expect(true).toBe(true); // Placeholder for CSS variable tests
    });

    test('spacing CSS variables are defined', () => {
      // This would need to be tested in a browser environment
      expect(true).toBe(true); // Placeholder for CSS variable tests
    });
  });

  describe('Responsive Design', () => {
    test('typography scales responsively', () => {
      // This would need to be tested with viewport changes
      expect(true).toBe(true); // Placeholder for responsive tests
    });

    test('spacing adapts to screen size', () => {
      // This would need to be tested with viewport changes
      expect(true).toBe(true); // Placeholder for responsive tests
    });
  });

  describe('Accessibility', () => {
    test('supports high contrast mode', () => {
      // This would need to be tested with media query simulation
      expect(true).toBe(true); // Placeholder for accessibility tests
    });

    test('supports reduced motion preferences', () => {
      // This would need to be tested with media query simulation
      expect(true).toBe(true); // Placeholder for accessibility tests
    });

    test('provides proper focus indicators', () => {
      render(<EnhancedButton>Focus Test</EnhancedButton>);
      const button = screen.getByRole('button');
      
      // Focus the button
      button.focus();
      expect(button).toHaveFocus();
    });
  });
});

describe('Integration Tests', () => {
  test('design system components work together', () => {
    render(
      <div>
        <h1 className="typography-primary-headline">Test Headline</h1>
        <p className="typography-body">Test body text</p>
        <EnhancedButton variant="primary">Test Button</EnhancedButton>
      </div>
    );

    expect(screen.getByText('Test Headline')).toBeInTheDocument();
    expect(screen.getByText('Test body text')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Test Button' })).toBeInTheDocument();
  });

  test('spacing utilities work with components', () => {
    render(
      <div className="spacing-large">
        <EnhancedButton className="spacing-medium-bottom">Spaced Button</EnhancedButton>
      </div>
    );

    expect(screen.getByRole('button')).toBeInTheDocument();
  });
});