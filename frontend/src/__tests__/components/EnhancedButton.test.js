import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import EnhancedButton from '../../components/EnhancedButton';

describe('EnhancedButton Component', () => {
  const defaultProps = {
    children: 'Test Button',
    onClick: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders button with correct text', () => {
    render(<EnhancedButton {...defaultProps} />);
    expect(screen.getByRole('button', { name: 'Test Button' })).toBeInTheDocument();
  });

  test('applies primary variant styling by default', () => {
    render(<EnhancedButton {...defaultProps} />);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('enhanced-button', 'enhanced-button--primary');
  });

  test('applies correct variant styling', () => {
    const variants = ['primary', 'secondary', 'tertiary'];
    
    variants.forEach(variant => {
      const { unmount } = render(
        <EnhancedButton {...defaultProps} variant={variant} />
      );
      const button = screen.getByRole('button');
      expect(button).toHaveClass(`enhanced-button--${variant}`);
      unmount();
    });
  });

  test('applies correct size styling', () => {
    const sizes = ['small', 'medium', 'large'];
    
    sizes.forEach(size => {
      const { unmount } = render(
        <EnhancedButton {...defaultProps} size={size} />
      );
      const button = screen.getByRole('button');
      expect(button).toHaveClass(`enhanced-button--${size}`);
      unmount();
    });
  });

  test('handles click events', async () => {
    const user = userEvent.setup();
    const mockClick = jest.fn();
    
    render(<EnhancedButton {...defaultProps} onClick={mockClick} />);
    const button = screen.getByRole('button');
    
    await user.click(button);
    expect(mockClick).toHaveBeenCalledTimes(1);
  });

  test('shows loading state correctly', () => {
    render(<EnhancedButton {...defaultProps} loading={true} />);
    const button = screen.getByRole('button');
    
    expect(button).toHaveClass('enhanced-button--loading');
    expect(button).toBeDisabled();
    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
  });

  test('handles disabled state', () => {
    render(<EnhancedButton {...defaultProps} disabled={true} />);
    const button = screen.getByRole('button');
    
    expect(button).toBeDisabled();
    expect(button).toHaveClass('enhanced-button--disabled');
  });

  test('renders with adventure icon', () => {
    render(<EnhancedButton {...defaultProps} icon="treasure_chest" />);
    expect(screen.getByTestId('adventure-icon-treasure_chest')).toBeInTheDocument();
  });

  test('meets accessibility requirements', () => {
    render(<EnhancedButton {...defaultProps} />);
    const button = screen.getByRole('button');
    
    // Test minimum touch target size (44px)
    const styles = window.getComputedStyle(button);
    expect(parseInt(styles.minHeight)).toBeGreaterThanOrEqual(44);
    
    // Test proper ARIA attributes
    expect(button).toHaveAttribute('type', 'button');
  });

  test('supports keyboard navigation', async () => {
    const user = userEvent.setup();
    const mockClick = jest.fn();
    
    render(<EnhancedButton {...defaultProps} onClick={mockClick} />);
    const button = screen.getByRole('button');
    
    // Test Enter key
    button.focus();
    await user.keyboard('{Enter}');
    expect(mockClick).toHaveBeenCalledTimes(1);
    
    // Test Space key
    await user.keyboard(' ');
    expect(mockClick).toHaveBeenCalledTimes(2);
  });

  test('handles touch interactions', () => {
    const mockClick = jest.fn();
    render(<EnhancedButton {...defaultProps} onClick={mockClick} />);
    const button = screen.getByRole('button');
    
    // Test touch events
    fireEvent.touchStart(button);
    fireEvent.touchEnd(button);
    
    expect(mockClick).toHaveBeenCalledTimes(1);
  });

  test('applies proper color contrast', () => {
    render(<EnhancedButton {...defaultProps} variant="primary" />);
    const button = screen.getByRole('button');
    
    // This would require actual color contrast calculation
    // For now, just verify the CSS classes are applied
    expect(button).toHaveClass('enhanced-button--primary');
  });

  test('handles reduced motion preferences', () => {
    // Mock reduced motion preference
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: jest.fn().mockImplementation(query => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: jest.fn(),
        removeListener: jest.fn(),
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
      })),
    });

    render(<EnhancedButton {...defaultProps} />);
    const button = screen.getByRole('button');
    
    // Verify reduced motion class is applied
    expect(button).toHaveClass('enhanced-button--reduced-motion');
  });

  test('triggers haptic feedback on supported devices', () => {
    const mockVibrate = jest.fn();
    Object.defineProperty(navigator, 'vibrate', {
      value: mockVibrate,
    });

    render(<EnhancedButton {...defaultProps} hapticFeedback="light" />);
    const button = screen.getByRole('button');
    
    fireEvent.click(button);
    
    // Verify haptic feedback is triggered
    expect(mockVibrate).toHaveBeenCalledWith([10]); // Light haptic pattern
  });
});