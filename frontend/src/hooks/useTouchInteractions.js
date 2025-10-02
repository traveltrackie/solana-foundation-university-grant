/**
 * React Hook for Touch Interactions
 * Provides touch-optimized interface elements with gesture recognition and haptic feedback
 */

import { useEffect, useRef, useCallback, useState } from 'react';
import { 
  GestureRecognizer, 
  GESTURE_TYPES, 
  triggerHapticFeedback, 
  validateTouchTarget,
  TOUCH_TARGETS 
} from '../utils/touchInteractions';

/**
 * Hook for basic touch interactions with haptic feedback
 * @param {Object} options - Configuration options
 * @returns {Object} Touch interaction utilities
 */
export const useTouchInteractions = (options = {}) => {
  const {
    enableHapticFeedback = true,
    gestureTypes = [GESTURE_TYPES.TAP],
    touchTargetSize = TOUCH_TARGETS.COMFORTABLE,
    onGesture = () => {},
    validateAccessibility = true
  } = options;

  const elementRef = useRef(null);
  const gestureRecognizerRef = useRef(null);
  const [isPressed, setIsPressed] = useState(false);
  const [accessibilityIssues, setAccessibilityIssues] = useState([]);

  // Initialize gesture recognizer
  useEffect(() => {
    if (!elementRef.current) return;

    const element = elementRef.current;
    
    // Apply touch-optimized styles
    element.style.minHeight = `${touchTargetSize}px`;
    element.style.minWidth = `${touchTargetSize}px`;
    element.style.touchAction = 'manipulation';
    element.style.userSelect = 'none';
    element.style.webkitTapHighlightColor = 'transparent';
    
    // Validate accessibility if enabled
    if (validateAccessibility) {
      const validation = validateTouchTarget(element);
      if (!validation.isAccessible) {
        setAccessibilityIssues(validation.recommendations);
        console.warn('Touch accessibility issues:', validation.recommendations);
      }
    }

    // Create gesture recognizer
    gestureRecognizerRef.current = new GestureRecognizer(element);

    // Set up gesture listeners
    gestureTypes.forEach(gestureType => {
      gestureRecognizerRef.current.on(gestureType, (data) => {
        if (enableHapticFeedback) {
          const hapticType = getHapticTypeForGesture(gestureType);
          triggerHapticFeedback(hapticType);
        }
        
        onGesture(gestureType, data);
      });
    });

    // Cleanup
    return () => {
      if (gestureRecognizerRef.current) {
        gestureRecognizerRef.current.destroy();
      }
    };
  }, [gestureTypes, enableHapticFeedback, touchTargetSize, onGesture, validateAccessibility]);

  // Get haptic feedback type for gesture
  const getHapticTypeForGesture = (gestureType) => {
    const hapticMap = {
      [GESTURE_TYPES.TAP]: 'light',
      [GESTURE_TYPES.DOUBLE_TAP]: 'selection',
      [GESTURE_TYPES.LONG_PRESS]: 'medium',
      [GESTURE_TYPES.SWIPE_LEFT]: 'medium',
      [GESTURE_TYPES.SWIPE_RIGHT]: 'medium',
      [GESTURE_TYPES.SWIPE_UP]: 'medium',
      [GESTURE_TYPES.SWIPE_DOWN]: 'medium'
    };
    
    return hapticMap[gestureType] || 'light';
  };

  // Manual haptic feedback trigger
  const triggerHaptic = useCallback((type = 'light', intensity = 0.5) => {
    if (enableHapticFeedback) {
      triggerHapticFeedback(type, intensity);
    }
  }, [enableHapticFeedback]);

  // Press state handlers
  const handlePressStart = useCallback(() => {
    setIsPressed(true);
    if (enableHapticFeedback) {
      triggerHapticFeedback('light');
    }
  }, [enableHapticFeedback]);

  const handlePressEnd = useCallback(() => {
    setIsPressed(false);
  }, []);

  return {
    elementRef,
    isPressed,
    accessibilityIssues,
    triggerHaptic,
    handlePressStart,
    handlePressEnd
  };
};

/**
 * Hook for enhanced button interactions
 * @param {Object} options - Configuration options
 * @returns {Object} Enhanced button utilities
 */
export const useEnhancedButton = (options = {}) => {
  const {
    variant = 'primary',
    size = 'medium',
    disabled = false,
    loading = false,
    onClick = () => {},
    onLongPress = null,
    hapticFeedback = true,
    ...touchOptions
  } = options;

  const [isLoading, setIsLoading] = useState(loading);
  const [buttonState, setButtonState] = useState('idle'); // idle, pressed, loading, disabled

  const gestureTypes = onLongPress 
    ? [GESTURE_TYPES.TAP, GESTURE_TYPES.LONG_PRESS]
    : [GESTURE_TYPES.TAP];

  const touchSize = {
    small: TOUCH_TARGETS.MINIMUM,
    medium: TOUCH_TARGETS.COMFORTABLE,
    large: TOUCH_TARGETS.LARGE
  }[size] || TOUCH_TARGETS.COMFORTABLE;

  const {
    elementRef,
    isPressed,
    accessibilityIssues,
    triggerHaptic
  } = useTouchInteractions({
    ...touchOptions,
    gestureTypes,
    touchTargetSize: touchSize,
    enableHapticFeedback: hapticFeedback && !disabled,
    onGesture: (gestureType, data) => {
      if (disabled || isLoading) return;

      switch (gestureType) {
        case GESTURE_TYPES.TAP:
          onClick(data);
          break;
        case GESTURE_TYPES.LONG_PRESS:
          if (onLongPress) {
            onLongPress(data);
          }
          break;
      }
    }
  });

  // Update button state
  useEffect(() => {
    if (disabled) {
      setButtonState('disabled');
    } else if (isLoading) {
      setButtonState('loading');
    } else if (isPressed) {
      setButtonState('pressed');
    } else {
      setButtonState('idle');
    }
  }, [disabled, isLoading, isPressed]);

  // Get button classes
  const getButtonClasses = () => {
    const baseClasses = ['enhanced-touch-button'];
    
    baseClasses.push(`enhanced-touch-button--${variant}`);
    baseClasses.push(`touch-target-${size}`);
    
    if (buttonState === 'loading') {
      baseClasses.push('enhanced-touch-button--loading');
    }
    
    if (hapticFeedback) {
      baseClasses.push('touch-feedback');
    }
    
    return baseClasses.join(' ');
  };

  // Async click handler
  const handleAsyncClick = useCallback(async (asyncFunction) => {
    if (disabled || isLoading) return;

    setIsLoading(true);
    try {
      await asyncFunction();
      if (hapticFeedback) {
        triggerHaptic('success');
      }
    } catch (error) {
      console.error('Button action failed:', error);
      if (hapticFeedback) {
        triggerHaptic('error');
      }
    } finally {
      setIsLoading(false);
    }
  }, [disabled, isLoading, hapticFeedback, triggerHaptic]);

  return {
    elementRef,
    buttonState,
    isPressed,
    isLoading,
    accessibilityIssues,
    getButtonClasses,
    handleAsyncClick,
    triggerHaptic
  };
};

/**
 * Hook for keypad interactions
 * @param {Object} options - Configuration options
 * @returns {Object} Keypad utilities
 */
export const useKeypadInteractions = (options = {}) => {
  const {
    onKeyPress = () => {},
    onSubmit = () => {},
    onClear = () => {},
    hapticFeedback = true,
    maxLength = null,
    allowedKeys = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']
  } = options;

  const [value, setValue] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleKeyPress = useCallback((key) => {
    if (isSubmitting) return;

    if (key === 'clear') {
      setValue('');
      onClear();
      if (hapticFeedback) {
        triggerHapticFeedback('medium');
      }
      return;
    }

    if (key === 'backspace') {
      setValue(prev => prev.slice(0, -1));
      if (hapticFeedback) {
        triggerHapticFeedback('light');
      }
      return;
    }

    if (key === 'submit') {
      handleSubmit();
      return;
    }

    // Handle number input
    if (allowedKeys.includes(key)) {
      if (maxLength && value.length >= maxLength) {
        if (hapticFeedback) {
          triggerHapticFeedback('warning');
        }
        return;
      }

      const newValue = value + key;
      setValue(newValue);
      onKeyPress(key, newValue);
      
      if (hapticFeedback) {
        triggerHapticFeedback('light');
      }
    }
  }, [value, isSubmitting, maxLength, allowedKeys, onKeyPress, onClear, hapticFeedback]);

  const handleSubmit = useCallback(async () => {
    if (isSubmitting || !value) return;

    setIsSubmitting(true);
    try {
      await onSubmit(value);
      if (hapticFeedback) {
        triggerHapticFeedback('success');
      }
    } catch (error) {
      console.error('Keypad submit failed:', error);
      if (hapticFeedback) {
        triggerHapticFeedback('error');
      }
    } finally {
      setIsSubmitting(false);
    }
  }, [value, isSubmitting, onSubmit, hapticFeedback]);

  const clearValue = useCallback(() => {
    setValue('');
    onClear();
    if (hapticFeedback) {
      triggerHapticFeedback('medium');
    }
  }, [onClear, hapticFeedback]);

  return {
    value,
    isSubmitting,
    handleKeyPress,
    handleSubmit,
    clearValue,
    setValue
  };
};

/**
 * Hook for swipe gestures
 * @param {Object} options - Configuration options
 * @returns {Object} Swipe utilities
 */
export const useSwipeGestures = (options = {}) => {
  const {
    onSwipeLeft = null,
    onSwipeRight = null,
    onSwipeUp = null,
    onSwipeDown = null,
    threshold = 50,
    hapticFeedback = true
  } = options;

  const gestureTypes = [];
  if (onSwipeLeft) gestureTypes.push(GESTURE_TYPES.SWIPE_LEFT);
  if (onSwipeRight) gestureTypes.push(GESTURE_TYPES.SWIPE_RIGHT);
  if (onSwipeUp) gestureTypes.push(GESTURE_TYPES.SWIPE_UP);
  if (onSwipeDown) gestureTypes.push(GESTURE_TYPES.SWIPE_DOWN);

  const {
    elementRef,
    triggerHaptic
  } = useTouchInteractions({
    gestureTypes,
    enableHapticFeedback: hapticFeedback,
    onGesture: (gestureType, data) => {
      // Check if swipe meets threshold
      const distance = Math.sqrt(
        Math.pow(data.deltaX, 2) + Math.pow(data.deltaY, 2)
      );
      
      if (distance < threshold) return;

      switch (gestureType) {
        case GESTURE_TYPES.SWIPE_LEFT:
          if (onSwipeLeft) onSwipeLeft(data);
          break;
        case GESTURE_TYPES.SWIPE_RIGHT:
          if (onSwipeRight) onSwipeRight(data);
          break;
        case GESTURE_TYPES.SWIPE_UP:
          if (onSwipeUp) onSwipeUp(data);
          break;
        case GESTURE_TYPES.SWIPE_DOWN:
          if (onSwipeDown) onSwipeDown(data);
          break;
      }
    }
  });

  return {
    elementRef,
    triggerHaptic
  };
};

/**
 * Hook for card interactions
 * @param {Object} options - Configuration options
 * @returns {Object} Card interaction utilities
 */
export const useCardInteractions = (options = {}) => {
  const {
    onClick = null,
    onLongPress = null,
    onSwipe = null,
    hapticFeedback = true,
    interactive = true
  } = options;

  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  const gestureTypes = [];
  if (onClick) gestureTypes.push(GESTURE_TYPES.TAP);
  if (onLongPress) gestureTypes.push(GESTURE_TYPES.LONG_PRESS);
  if (onSwipe) {
    gestureTypes.push(
      GESTURE_TYPES.SWIPE_LEFT,
      GESTURE_TYPES.SWIPE_RIGHT,
      GESTURE_TYPES.SWIPE_UP,
      GESTURE_TYPES.SWIPE_DOWN
    );
  }

  const {
    elementRef,
    accessibilityIssues,
    triggerHaptic
  } = useTouchInteractions({
    gestureTypes,
    enableHapticFeedback: hapticFeedback && interactive,
    validateAccessibility: interactive,
    onGesture: (gestureType, data) => {
      if (!interactive) return;

      switch (gestureType) {
        case GESTURE_TYPES.TAP:
          if (onClick) onClick(data);
          break;
        case GESTURE_TYPES.LONG_PRESS:
          if (onLongPress) onLongPress(data);
          break;
        case GESTURE_TYPES.SWIPE_LEFT:
        case GESTURE_TYPES.SWIPE_RIGHT:
        case GESTURE_TYPES.SWIPE_UP:
        case GESTURE_TYPES.SWIPE_DOWN:
          if (onSwipe) onSwipe(gestureType, data);
          break;
      }
    }
  });

  // Mouse event handlers for desktop
  const handleMouseEnter = useCallback(() => {
    if (interactive) setIsHovered(true);
  }, [interactive]);

  const handleMouseLeave = useCallback(() => {
    if (interactive) {
      setIsHovered(false);
      setIsPressed(false);
    }
  }, [interactive]);

  const handleMouseDown = useCallback(() => {
    if (interactive) setIsPressed(true);
  }, [interactive]);

  const handleMouseUp = useCallback(() => {
    if (interactive) setIsPressed(false);
  }, [interactive]);

  // Get card classes
  const getCardClasses = () => {
    const baseClasses = ['touch-card'];
    
    if (interactive) {
      baseClasses.push('touch-card--interactive');
    }
    
    if (isHovered) {
      baseClasses.push('touch-card--hovered');
    }
    
    if (isPressed) {
      baseClasses.push('touch-card--pressed');
    }
    
    return baseClasses.join(' ');
  };

  return {
    elementRef,
    isHovered,
    isPressed,
    accessibilityIssues,
    getCardClasses,
    triggerHaptic,
    mouseHandlers: {
      onMouseEnter: handleMouseEnter,
      onMouseLeave: handleMouseLeave,
      onMouseDown: handleMouseDown,
      onMouseUp: handleMouseUp
    }
  };
};

export default {
  useTouchInteractions,
  useEnhancedButton,
  useKeypadInteractions,
  useSwipeGestures,
  useCardInteractions
};