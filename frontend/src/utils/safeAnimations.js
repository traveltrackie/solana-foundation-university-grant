// Safe Animation Utilities
// Provides safe wrappers for styled-components animations to prevent extension conflicts

import { keyframes } from 'styled-components';

/**
 * Safe keyframes wrapper that handles extension conflicts
 */
export const safeKeyframes = (strings, ...values) => {
  try {
    // Check if keyframes is available and working
    if (typeof keyframes !== 'function') {
      console.warn('Keyframes not available, using fallback');
      return '';
    }
    
    return keyframes(strings, ...values);
  } catch (error) {
    console.warn('Keyframes animation failed, using fallback:', error);
    return '';
  }
};

/**
 * Safe animation property generator
 */
export const safeAnimation = (animationKeyframes, duration = '0.3s', easing = 'ease', fillMode = 'forwards') => {
  if (!animationKeyframes || animationKeyframes === '') {
    return 'none';
  }
  
  try {
    return `${animationKeyframes} ${duration} ${easing} ${fillMode}`;
  } catch (error) {
    console.warn('Animation property generation failed:', error);
    return 'none';
  }
};

/**
 * Safe CSS animation checker
 */
export const hasAnimationSupport = () => {
  try {
    const testElement = document.createElement('div');
    return 'animation' in testElement.style;
  } catch (error) {
    return false;
  }
};

/**
 * Fallback animation styles for when keyframes fail
 */
export const fallbackAnimations = {
  fadeIn: 'opacity: 1; transition: opacity 0.3s ease;',
  slideIn: 'transform: translateY(0); transition: transform 0.3s ease;',
  scaleIn: 'transform: scale(1); transition: transform 0.3s ease;',
  spin: 'transform: rotate(360deg); transition: transform 1s linear;'
};

/**
 * Get animation with fallback
 */
export const getAnimationWithFallback = (keyframeAnimation, fallbackType = 'fadeIn') => {
  if (keyframeAnimation && keyframeAnimation !== '') {
    return keyframeAnimation;
  }
  
  return fallbackAnimations[fallbackType] || fallbackAnimations.fadeIn;
};