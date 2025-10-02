/**
 * Touch Interaction Utilities
 * Provides touch-optimized interface elements with gesture recognition and haptic feedback
 */

// Touch target size constants (minimum 44px for accessibility)
export const TOUCH_TARGETS = {
  MINIMUM: 44, // px - WCAG AA standard
  COMFORTABLE: 48, // px - recommended for better UX
  LARGE: 52, // px - for primary actions
  SPACING: 8 // px - minimum spacing between touch targets
};

// Gesture recognition types
export const GESTURE_TYPES = {
  TAP: 'tap',
  DOUBLE_TAP: 'double_tap',
  LONG_PRESS: 'long_press',
  SWIPE_LEFT: 'swipe_left',
  SWIPE_RIGHT: 'swipe_right',
  SWIPE_UP: 'swipe_up',
  SWIPE_DOWN: 'swipe_down',
  PINCH_ZOOM: 'pinch_zoom',
  PULL_REFRESH: 'pull_refresh'
};

// Haptic feedback patterns
export const HAPTIC_PATTERNS = {
  LIGHT: { pattern: 'light', duration: 10 },
  MEDIUM: { pattern: 'medium', duration: 20 },
  HEAVY: { pattern: 'heavy', duration: 30 },
  SUCCESS: { pattern: 'success', duration: 25 },
  WARNING: { pattern: 'warning', duration: 40 },
  ERROR: { pattern: 'error', duration: 50 },
  SELECTION: { pattern: 'selection', duration: 15 },
  IMPACT: { pattern: 'impact', duration: 35 }
};

/**
 * Check if device supports haptic feedback
 * @returns {boolean} True if haptic feedback is supported
 */
export const supportsHapticFeedback = () => {
  return 'vibrate' in navigator || 
         ('hapticActuators' in navigator && navigator.hapticActuators.length > 0) ||
         (window.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission === 'function');
};

/**
 * Trigger haptic feedback
 * @param {string} pattern - Haptic pattern type
 * @param {number} intensity - Intensity level (0-1)
 */
export const triggerHapticFeedback = (pattern = 'light', intensity = 0.5) => {
  if (!supportsHapticFeedback()) return;

  const hapticPattern = HAPTIC_PATTERNS[pattern.toUpperCase()] || HAPTIC_PATTERNS.LIGHT;
  
  try {
    // Modern Haptic API (if available)
    if ('hapticActuators' in navigator && navigator.hapticActuators.length > 0) {
      navigator.hapticActuators[0].pulse(intensity, hapticPattern.duration);
      return;
    }

    // Fallback to vibration API
    if ('vibrate' in navigator) {
      const vibrationPattern = getVibrationPattern(pattern);
      navigator.vibrate(vibrationPattern);
    }
  } catch (error) {
    console.warn('Haptic feedback failed:', error);
  }
};

/**
 * Get vibration pattern for different haptic types
 * @param {string} pattern - Haptic pattern type
 * @returns {number|number[]} Vibration pattern
 */
const getVibrationPattern = (pattern) => {
  const patterns = {
    light: 10,
    medium: 20,
    heavy: 30,
    success: [10, 50, 10],
    warning: [20, 100, 20, 100, 20],
    error: [50, 100, 50, 100, 50],
    selection: 15,
    impact: 35
  };
  
  return patterns[pattern.toLowerCase()] || patterns.light;
};

/**
 * Enhanced gesture recognizer class
 */
export class GestureRecognizer {
  constructor(element, options = {}) {
    this.element = element;
    this.options = {
      tapThreshold: 10, // px
      longPressDelay: 500, // ms
      swipeThreshold: 50, // px
      swipeVelocity: 0.3, // px/ms
      doubleTapDelay: 300, // ms
      ...options
    };
    
    this.startPoint = null;
    this.endPoint = null;
    this.startTime = null;
    this.endTime = null;
    this.lastTap = null;
    this.longPressTimer = null;
    this.isLongPress = false;
    
    this.listeners = new Map();
    this.bindEvents();
  }

  bindEvents() {
    // Touch events
    this.element.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: false });
    this.element.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: false });
    this.element.addEventListener('touchend', this.handleTouchEnd.bind(this), { passive: false });
    this.element.addEventListener('touchcancel', this.handleTouchCancel.bind(this), { passive: false });
    
    // Mouse events for desktop testing
    this.element.addEventListener('mousedown', this.handleMouseDown.bind(this));
    this.element.addEventListener('mousemove', this.handleMouseMove.bind(this));
    this.element.addEventListener('mouseup', this.handleMouseUp.bind(this));
    
    // Prevent context menu on long press
    this.element.addEventListener('contextmenu', (e) => {
      if (this.isLongPress) {
        e.preventDefault();
      }
    });
  }

  handleTouchStart(event) {
    const touch = event.touches[0];
    this.startGesture(touch.clientX, touch.clientY);
  }

  handleMouseDown(event) {
    this.startGesture(event.clientX, event.clientY);
  }

  startGesture(x, y) {
    this.startPoint = { x, y };
    this.startTime = Date.now();
    this.isLongPress = false;
    
    // Start long press timer
    this.longPressTimer = setTimeout(() => {
      this.isLongPress = true;
      this.emit(GESTURE_TYPES.LONG_PRESS, {
        point: this.startPoint,
        duration: Date.now() - this.startTime
      });
      triggerHapticFeedback('medium');
    }, this.options.longPressDelay);
  }

  handleTouchMove(event) {
    if (!this.startPoint) return;
    
    const touch = event.touches[0];
    this.updateGesture(touch.clientX, touch.clientY);
  }

  handleMouseMove(event) {
    if (!this.startPoint) return;
    this.updateGesture(event.clientX, event.clientY);
  }

  updateGesture(x, y) {
    const deltaX = x - this.startPoint.x;
    const deltaY = y - this.startPoint.y;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    
    // Cancel long press if moved too far
    if (distance > this.options.tapThreshold && this.longPressTimer) {
      clearTimeout(this.longPressTimer);
      this.longPressTimer = null;
    }
  }

  handleTouchEnd(event) {
    const touch = event.changedTouches[0];
    this.endGesture(touch.clientX, touch.clientY);
  }

  handleMouseUp(event) {
    this.endGesture(event.clientX, event.clientY);
  }

  handleTouchCancel() {
    this.cancelGesture();
  }

  endGesture(x, y) {
    if (!this.startPoint) return;
    
    this.endPoint = { x, y };
    this.endTime = Date.now();
    
    // Clear long press timer
    if (this.longPressTimer) {
      clearTimeout(this.longPressTimer);
      this.longPressTimer = null;
    }
    
    // Don't process other gestures if it was a long press
    if (this.isLongPress) {
      this.resetGesture();
      return;
    }
    
    const deltaX = this.endPoint.x - this.startPoint.x;
    const deltaY = this.endPoint.y - this.startPoint.y;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    const duration = this.endTime - this.startTime;
    const velocity = distance / duration;
    
    // Determine gesture type
    if (distance < this.options.tapThreshold) {
      this.handleTap();
    } else if (velocity > this.options.swipeVelocity && distance > this.options.swipeThreshold) {
      this.handleSwipe(deltaX, deltaY, velocity);
    }
    
    this.resetGesture();
  }

  handleTap() {
    const now = Date.now();
    
    // Check for double tap
    if (this.lastTap && (now - this.lastTap) < this.options.doubleTapDelay) {
      this.emit(GESTURE_TYPES.DOUBLE_TAP, {
        point: this.startPoint,
        duration: this.endTime - this.startTime
      });
      triggerHapticFeedback('selection');
      this.lastTap = null;
    } else {
      // Single tap
      setTimeout(() => {
        if (this.lastTap === now) {
          this.emit(GESTURE_TYPES.TAP, {
            point: this.startPoint,
            duration: this.endTime - this.startTime
          });
          triggerHapticFeedback('light');
        }
      }, this.options.doubleTapDelay);
      this.lastTap = now;
    }
  }

  handleSwipe(deltaX, deltaY, velocity) {
    const absX = Math.abs(deltaX);
    const absY = Math.abs(deltaY);
    
    let gestureType;
    if (absX > absY) {
      gestureType = deltaX > 0 ? GESTURE_TYPES.SWIPE_RIGHT : GESTURE_TYPES.SWIPE_LEFT;
    } else {
      gestureType = deltaY > 0 ? GESTURE_TYPES.SWIPE_DOWN : GESTURE_TYPES.SWIPE_UP;
    }
    
    this.emit(gestureType, {
      startPoint: this.startPoint,
      endPoint: this.endPoint,
      deltaX,
      deltaY,
      velocity,
      duration: this.endTime - this.startTime
    });
    
    triggerHapticFeedback('medium');
  }

  cancelGesture() {
    if (this.longPressTimer) {
      clearTimeout(this.longPressTimer);
      this.longPressTimer = null;
    }
    this.resetGesture();
  }

  resetGesture() {
    this.startPoint = null;
    this.endPoint = null;
    this.startTime = null;
    this.endTime = null;
    this.isLongPress = false;
  }

  on(gestureType, callback) {
    if (!this.listeners.has(gestureType)) {
      this.listeners.set(gestureType, []);
    }
    this.listeners.get(gestureType).push(callback);
  }

  off(gestureType, callback) {
    if (this.listeners.has(gestureType)) {
      const callbacks = this.listeners.get(gestureType);
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  emit(gestureType, data) {
    if (this.listeners.has(gestureType)) {
      this.listeners.get(gestureType).forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error('Gesture callback error:', error);
        }
      });
    }
  }

  destroy() {
    // Remove all event listeners
    this.element.removeEventListener('touchstart', this.handleTouchStart);
    this.element.removeEventListener('touchmove', this.handleTouchMove);
    this.element.removeEventListener('touchend', this.handleTouchEnd);
    this.element.removeEventListener('touchcancel', this.handleTouchCancel);
    this.element.removeEventListener('mousedown', this.handleMouseDown);
    this.element.removeEventListener('mousemove', this.handleMouseMove);
    this.element.removeEventListener('mouseup', this.handleMouseUp);
    
    // Clear timers
    if (this.longPressTimer) {
      clearTimeout(this.longPressTimer);
    }
    
    // Clear listeners
    this.listeners.clear();
  }
}

/**
 * Touch-optimized button component utilities
 */
export const createTouchOptimizedButton = (element, options = {}) => {
  const config = {
    minHeight: TOUCH_TARGETS.COMFORTABLE,
    minWidth: TOUCH_TARGETS.COMFORTABLE,
    hapticFeedback: true,
    gestureSupport: [GESTURE_TYPES.TAP, GESTURE_TYPES.LONG_PRESS],
    ...options
  };

  // Apply touch-friendly styles
  element.style.minHeight = `${config.minHeight}px`;
  element.style.minWidth = `${config.minWidth}px`;
  element.style.touchAction = 'manipulation';
  element.style.userSelect = 'none';
  element.style.webkitTapHighlightColor = 'transparent';
  
  // Add gesture recognition
  const gestureRecognizer = new GestureRecognizer(element);
  
  // Handle tap gestures
  if (config.gestureSupport.includes(GESTURE_TYPES.TAP)) {
    gestureRecognizer.on(GESTURE_TYPES.TAP, (data) => {
      if (config.hapticFeedback) {
        triggerHapticFeedback('light');
      }
      
      // Trigger click event for compatibility
      element.click();
    });
  }
  
  // Handle long press gestures
  if (config.gestureSupport.includes(GESTURE_TYPES.LONG_PRESS)) {
    gestureRecognizer.on(GESTURE_TYPES.LONG_PRESS, (data) => {
      if (config.hapticFeedback) {
        triggerHapticFeedback('medium');
      }
      
      // Dispatch custom long press event
      element.dispatchEvent(new CustomEvent('longpress', { detail: data }));
    });
  }
  
  return gestureRecognizer;
};

/**
 * Validate touch target accessibility
 * @param {HTMLElement} element - Element to validate
 * @returns {Object} Validation results
 */
export const validateTouchTarget = (element) => {
  const rect = element.getBoundingClientRect();
  const computedStyle = window.getComputedStyle(element);
  
  const results = {
    width: rect.width,
    height: rect.height,
    minWidthMet: rect.width >= TOUCH_TARGETS.MINIMUM,
    minHeightMet: rect.height >= TOUCH_TARGETS.MINIMUM,
    hasProperSpacing: true, // Would need to check adjacent elements
    isAccessible: false,
    recommendations: []
  };
  
  // Check minimum size requirements
  if (!results.minWidthMet) {
    results.recommendations.push(`Increase width to at least ${TOUCH_TARGETS.MINIMUM}px (currently ${Math.round(rect.width)}px)`);
  }
  
  if (!results.minHeightMet) {
    results.recommendations.push(`Increase height to at least ${TOUCH_TARGETS.MINIMUM}px (currently ${Math.round(rect.height)}px)`);
  }
  
  // Check for proper touch action
  if (computedStyle.touchAction === 'auto') {
    results.recommendations.push('Set touch-action: manipulation for better touch performance');
  }
  
  // Check for tap highlight removal
  if (computedStyle.webkitTapHighlightColor !== 'rgba(0, 0, 0, 0)') {
    results.recommendations.push('Set -webkit-tap-highlight-color: transparent for cleaner touch feedback');
  }
  
  results.isAccessible = results.minWidthMet && results.minHeightMet && results.hasProperSpacing;
  
  return results;
};

/**
 * Auto-enhance all interactive elements on page
 */
export const enhancePageTouchInteractions = () => {
  const interactiveElements = document.querySelectorAll('button, [role="button"], input[type="button"], input[type="submit"], .interactive');
  
  interactiveElements.forEach(element => {
    const validation = validateTouchTarget(element);
    
    if (!validation.isAccessible) {
      console.warn('Touch target accessibility issue:', element, validation.recommendations);
    }
    
    // Auto-enhance if needed
    if (!validation.minHeightMet) {
      element.style.minHeight = `${TOUCH_TARGETS.MINIMUM}px`;
    }
    
    if (!validation.minWidthMet) {
      element.style.minWidth = `${TOUCH_TARGETS.MINIMUM}px`;
    }
    
    // Apply touch optimizations
    element.style.touchAction = 'manipulation';
    element.style.userSelect = 'none';
    element.style.webkitTapHighlightColor = 'transparent';
  });
};

export default {
  TOUCH_TARGETS,
  GESTURE_TYPES,
  HAPTIC_PATTERNS,
  supportsHapticFeedback,
  triggerHapticFeedback,
  GestureRecognizer,
  createTouchOptimizedButton,
  validateTouchTarget,
  enhancePageTouchInteractions
};