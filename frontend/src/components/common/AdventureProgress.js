import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { prefersReducedMotion } from '../../utils/designSystem';

/**
 * Enhanced Adventure Progress Indicators
 * Implements treasure-themed progress indicators with 24px diameter and completion icons
 * Requirements: 3.4, 4.2
 */

// Treasure-themed completion icons
const TreasureIcons = {
  treasure_chest: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M5 7h14l-1-2H6l-1 2zm0 0v10c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V7H5zm7 3c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
    </svg>
  ),
  coin: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm.31 15.14c-1.77-.45-2.34-.94-2.34-1.67 0-.84.79-1.43 2.1-1.43 1.38 0 1.9.66 1.94 1.64h1.71c-.05-1.34-.87-2.57-2.49-2.97V11h-1.33v1.69c-1.51.32-2.72 1.3-2.72 2.81 0 1.79 1.49 2.69 3.66 3.21z"/>
    </svg>
  ),
  gem: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M6.76 4.84l-1.8-1.79-1.41 1.41 1.79 1.79 1.42-1.41zM4 10.5H1v2h3v-2zm9-9.95h-2V3.5h2V.55zm7.45 3.91l-1.41-1.41-1.79 1.79 1.41 1.41 1.79-1.79zm-3.21 13.7l1.79 1.8 1.41-1.41-1.8-1.79-1.4 1.4zM20 10.5v2h3v-2h-3zm-8-5c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm-1 16.95h2V19.5h-2v2.95zm-7.45-3.91l1.41 1.41 1.79-1.8-1.41-1.41-1.79 1.8z"/>
    </svg>
  ),
  star: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
    </svg>
  ),
  crown: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm2.7-2h8.6l.9-5.4-2.1 1.4L12 8l-3.1 2L6.8 8.6L7.7 14z"/>
    </svg>
  )
};

// Enhanced Progress Indicator Component
const AdventureProgressIndicator = ({
  current = 0,
  total = 5,
  size = 24,
  completionIcon = 'treasure_chest',
  showLabels = true,
  animated = true,
  className = '',
  style = {}
}) => {
  const [animatedCurrent, setAnimatedCurrent] = useState(0);
  const reducedMotion = prefersReducedMotion();

  // Animate progress changes
  useEffect(() => {
    if (reducedMotion || !animated) {
      setAnimatedCurrent(current);
      return;
    }

    const timer = setTimeout(() => {
      setAnimatedCurrent(current);
    }, 100);

    return () => clearTimeout(timer);
  }, [current, reducedMotion, animated]);

  const indicators = Array.from({ length: total }, (_, index) => {
    const isCompleted = index < animatedCurrent;
    const isCurrent = index === animatedCurrent;
    const isActive = index <= animatedCurrent;

    return (
      <div
        key={index}
        className={`adventure-progress-indicator ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''}`}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          transition: reducedMotion ? 'none' : 'all var(--transition-treasure)',
          backgroundColor: isCompleted 
            ? 'var(--color-treasure-gold)' 
            : isCurrent 
              ? 'rgba(var(--color-treasure-gold-rgb), 0.3)'
              : 'rgba(var(--color-weathered-bronze-rgb), 0.2)',
          border: `2px solid ${
            isCompleted 
              ? 'var(--color-treasure-gold)' 
              : isActive 
                ? 'var(--color-adventure-orange)'
                : 'var(--color-weathered-bronze)'
          }`,
          color: isCompleted ? 'var(--color-rich-mahogany)' : 'var(--color-weathered-bronze)',
          boxShadow: isCompleted 
            ? '0 0 12px rgba(var(--color-treasure-gold-rgb), 0.4)' 
            : isCurrent 
              ? '0 0 8px rgba(var(--color-adventure-orange-rgb), 0.3)'
              : 'none',
          transform: isCompleted && !reducedMotion ? 'scale(1.1)' : 'scale(1)',
          zIndex: isCompleted ? 2 : 1
        }}
      >
        {isCompleted ? (
          <span style={{ animation: reducedMotion ? 'none' : 'treasureComplete 0.6s ease-out' }}>
            {TreasureIcons[completionIcon] || TreasureIcons.treasure_chest}
          </span>
        ) : (
          <span style={{ 
            fontSize: `${size * 0.4}px`, 
            fontWeight: 'bold',
            fontFamily: 'var(--font-family-accent)'
          }}>
            {index + 1}
          </span>
        )}

        {/* Completion celebration effect */}
        {isCompleted && !reducedMotion && (
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: `${size * 2}px`,
              height: `${size * 2}px`,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(var(--color-treasure-gold-rgb), 0.3) 0%, transparent 70%)',
              animation: 'treasureGlow 2s ease-in-out infinite alternate',
              pointerEvents: 'none',
              zIndex: -1
            }}
          />
        )}
      </div>
    );
  });

  return (
    <div 
      className={`adventure-progress-container ${className}`}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--spacing-small)',
        ...style
      }}
    >
      {indicators.map((indicator, index) => (
        <React.Fragment key={index}>
          {indicator}
          {index < total - 1 && (
            <div
              className="adventure-progress-connector"
              style={{
                flex: 1,
                height: '3px',
                backgroundColor: index < animatedCurrent 
                  ? 'var(--color-treasure-gold)' 
                  : 'rgba(var(--color-weathered-bronze-rgb), 0.3)',
                borderRadius: '2px',
                transition: reducedMotion ? 'none' : 'background-color var(--transition-treasure)',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              {/* Progress fill animation */}
              {index < animatedCurrent && !reducedMotion && (
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent)',
                    animation: 'progressShimmer 2s ease-in-out infinite'
                  }}
                />
              )}
            </div>
          )}
        </React.Fragment>
      ))}

      {showLabels && (
        <span 
          className="adventure-progress-label typography-supporting"
          style={{ 
            marginLeft: 'var(--spacing-small)',
            fontWeight: '600',
            color: 'var(--color-weathered-bronze)'
          }}
        >
          {animatedCurrent}/{total}
        </span>
      )}
    </div>
  );
};

// Enhanced Progress Bar Component
const AdventureProgressBar = ({
  value = 0,
  max = 100,
  height = 12,
  showPercentage = true,
  title = '',
  animated = true,
  variant = 'treasure',
  className = '',
  style = {}
}) => {
  const [animatedValue, setAnimatedValue] = useState(0);
  const reducedMotion = prefersReducedMotion();
  const percentage = max > 0 ? Math.min((value / max) * 100, 100) : 0;

  // Animate value changes
  useEffect(() => {
    if (reducedMotion || !animated) {
      setAnimatedValue(percentage);
      return;
    }

    const timer = setTimeout(() => {
      setAnimatedValue(percentage);
    }, 100);

    return () => clearTimeout(timer);
  }, [percentage, reducedMotion, animated]);

  const getVariantStyles = () => {
    const variants = {
      treasure: {
        background: 'linear-gradient(90deg, var(--color-treasure-gold) 0%, #FFE55C 100%)',
        boxShadow: '0 0 8px rgba(var(--color-treasure-gold-rgb), 0.3)'
      },
      adventure: {
        background: 'linear-gradient(90deg, var(--color-adventure-orange) 0%, #FF8C42 100%)',
        boxShadow: '0 0 8px rgba(var(--color-adventure-orange-rgb), 0.3)'
      },
      quest: {
        background: 'linear-gradient(90deg, var(--color-deep-ocean-blue) 0%, #3B82F6 100%)',
        boxShadow: '0 0 8px rgba(var(--color-deep-ocean-blue-rgb), 0.3)'
      },
      success: {
        background: 'linear-gradient(90deg, var(--color-emerald-green) 0%, #10B981 100%)',
        boxShadow: '0 0 8px rgba(var(--color-emerald-green-rgb), 0.3)'
      }
    };

    return variants[variant] || variants.treasure;
  };

  return (
    <div 
      className={`adventure-progress-bar ${className}`}
      style={{
        width: '100%',
        ...style
      }}
    >
      {title && (
        <div 
          className="adventure-progress-bar__header"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 'var(--spacing-small)'
          }}
        >
          <span className="typography-supporting" style={{ fontWeight: '600' }}>
            {title}
          </span>
          {showPercentage && (
            <span 
              className="typography-supporting"
              style={{ 
                fontWeight: '700',
                color: 'var(--color-treasure-gold)'
              }}
            >
              {Math.round(animatedValue)}%
            </span>
          )}
        </div>
      )}

      <div
        className="adventure-progress-bar__track"
        style={{
          width: '100%',
          height: `${height}px`,
          backgroundColor: 'rgba(var(--color-weathered-bronze-rgb), 0.2)',
          borderRadius: `${height / 2}px`,
          overflow: 'hidden',
          position: 'relative',
          border: '1px solid rgba(var(--color-treasure-gold-rgb), 0.3)'
        }}
      >
        <div
          className="adventure-progress-bar__fill"
          style={{
            width: `${animatedValue}%`,
            height: '100%',
            borderRadius: 'inherit',
            position: 'relative',
            transition: reducedMotion ? 'none' : 'width var(--transition-treasure)',
            ...getVariantStyles()
          }}
        >
          {/* Progress shimmer effect */}
          {!reducedMotion && animatedValue > 0 && (
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent)',
                animation: 'progressShimmer 2s ease-in-out infinite'
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
};

AdventureProgressIndicator.propTypes = {
  current: PropTypes.number,
  total: PropTypes.number,
  size: PropTypes.number,
  completionIcon: PropTypes.oneOf(['treasure_chest', 'coin', 'gem', 'star', 'crown']),
  showLabels: PropTypes.bool,
  animated: PropTypes.bool,
  className: PropTypes.string,
  style: PropTypes.object
};

AdventureProgressBar.propTypes = {
  value: PropTypes.number,
  max: PropTypes.number,
  height: PropTypes.number,
  showPercentage: PropTypes.bool,
  title: PropTypes.string,
  animated: PropTypes.bool,
  variant: PropTypes.oneOf(['treasure', 'adventure', 'quest', 'success']),
  className: PropTypes.string,
  style: PropTypes.object
};

export { AdventureProgressIndicator, AdventureProgressBar };
export default AdventureProgressIndicator;