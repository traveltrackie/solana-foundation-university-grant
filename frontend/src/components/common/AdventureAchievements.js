import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { prefersReducedMotion } from '../../utils/designSystem';

/**
 * Animated Achievement System
 * Implements trophy icons, animated number counters, and celebration micro-animations
 * Requirements: 3.4, 4.2
 */

// Responsive Achievement Grid
const AchievementGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(${props => Math.min(props.$columns || 3, 3)}, 1fr);
  gap: var(--spacing-small);
  width: 100%;

  @media (max-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
    gap: var(--spacing-small);
  }

  @media (max-width: 480px) {
    grid-template-columns: 1fr;
    gap: var(--spacing-small);
  }
`;

// Trophy and achievement icons
const AchievementIcons = {
  bronze_trophy: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V19H7v2h10v-2h-4v-3.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2z" fill="#CD7F32"/>
    </svg>
  ),
  silver_trophy: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V19H7v2h10v-2h-4v-3.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2z" fill="#C0C0C0"/>
    </svg>
  ),
  gold_trophy: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V19H7v2h10v-2h-4v-3.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2z" fill="#FFD700"/>
    </svg>
  ),
  diamond_trophy: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V19H7v2h10v-2h-4v-3.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2z" fill="#B9F2FF"/>
    </svg>
  ),
  star_badge: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="var(--color-treasure-gold)"/>
    </svg>
  ),
  crown_badge: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm2.7-2h8.6l.9-5.4-2.1 1.4L12 8l-3.1 2L6.8 8.6L7.7 14z" fill="var(--color-treasure-gold)"/>
    </svg>
  ),
  gem_badge: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M6.76 4.84l-1.8-1.79-1.41 1.41 1.79 1.79 1.42-1.41zM1 10.5v2h3v-2H1zm8-9.95h2V3.5h-2V.55zm7.45 3.91l1.41-1.41-1.79-1.79-1.41 1.41 1.79 1.79zm-3.21 13.7l1.79 1.8 1.41-1.41-1.8-1.79-1.4 1.4zM20 10.5v2h3v-2h-3zm-8-5c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6z" fill="var(--color-emerald-green)"/>
    </svg>
  )
};

// Animated Number Counter Component
const AnimatedCounter = ({ 
  value = 0, 
  duration = 1000, 
  prefix = '', 
  suffix = '',
  className = '',
  style = {}
}) => {
  const [displayValue, setDisplayValue] = useState(0);
  const reducedMotion = prefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) {
      setDisplayValue(value);
      return;
    }

    let startTime;
    let startValue = displayValue;
    
    const animate = (currentTime) => {
      if (!startTime) startTime = currentTime;
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function for smooth animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const currentValue = Math.round(startValue + (value - startValue) * easeOutQuart);
      
      setDisplayValue(currentValue);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    requestAnimationFrame(animate);
  }, [value, duration, reducedMotion]);

  return (
    <span 
      className={`animated-counter ${className}`}
      style={{
        fontFamily: 'var(--font-family-accent)',
        fontWeight: 'bold',
        ...style
      }}
    >
      {prefix}{displayValue.toLocaleString()}{suffix}
    </span>
  );
};

// Achievement Badge Component
const AchievementBadge = ({
  title = '',
  description = '',
  icon = 'star_badge',
  rarity = 'common',
  unlocked = false,
  progress = null,
  onClick = null,
  className = '',
  style = {}
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const reducedMotion = prefersReducedMotion();

  // Trigger celebration when unlocked
  useEffect(() => {
    if (unlocked && !reducedMotion) {
      setShowCelebration(true);
      const timer = setTimeout(() => setShowCelebration(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [unlocked, reducedMotion]);

  const getRarityStyles = () => {
    const rarities = {
      common: {
        borderColor: 'var(--color-weathered-bronze)',
        backgroundColor: 'rgba(var(--color-weathered-bronze-rgb), 0.1)',
        glowColor: 'var(--color-weathered-bronze-rgb)'
      },
      rare: {
        borderColor: 'var(--color-weathered-bronze)',
        backgroundColor: 'rgba(var(--color-weathered-bronze-rgb), 0.15)',
        glowColor: 'var(--color-weathered-bronze-rgb)'
      },
      epic: {
        borderColor: 'var(--color-adventure-orange)',
        backgroundColor: 'rgba(var(--color-adventure-orange-rgb), 0.1)',
        glowColor: 'var(--color-adventure-orange-rgb)'
      },
      legendary: {
        borderColor: 'var(--color-treasure-gold)',
        backgroundColor: 'rgba(var(--color-treasure-gold-rgb), 0.1)',
        glowColor: 'var(--color-treasure-gold-rgb)'
      }
    };

    return rarities[rarity] || rarities.common;
  };

  const rarityStyles = getRarityStyles();

  return (
    <div
      className={`achievement-badge achievement-badge--${rarity} ${unlocked ? 'unlocked' : 'locked'} ${className}`}
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: 'var(--spacing-medium)',
        borderRadius: '12px',

        backgroundColor: unlocked ? rarityStyles.backgroundColor : 'rgba(var(--color-weathered-bronze-rgb), 0.05)',
        cursor: onClick ? 'pointer' : 'default',
        transition: reducedMotion ? 'none' : 'all var(--transition-treasure)',
        opacity: unlocked ? 1 : 0.6,
        transform: isHovered && unlocked && !reducedMotion ? 'translateY(-4px) scale(1.05)' : 'scale(1)',
        boxShadow: unlocked 
          ? `0 4px 12px rgba(${rarityStyles.glowColor}, 0.3)` 
          : '0 2px 4px rgba(0, 0, 0, 0.1)',
        overflow: 'hidden',
        minWidth: '120px',
        textAlign: 'center',
        ...style
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
    >
      {/* Celebration particles */}
      {showCelebration && unlocked && (
        <div
          className="achievement-celebration"
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '200%',
            height: '200%',
            pointerEvents: 'none',
            zIndex: 10
          }}
        >
          {Array.from({ length: 8 }, (_, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                width: '4px',
                height: '4px',
                backgroundColor: rarityStyles.borderColor,
                borderRadius: '50%',
                animation: `celebrationParticle${i} 2s ease-out forwards`,
                transform: 'translate(-50%, -50%)'
              }}
            />
          ))}
        </div>
      )}

      {/* Achievement icon */}
      <div
        className="achievement-badge__icon"
        style={{
          width: '48px',
          height: '48px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '50%',
          backgroundColor: unlocked ? rarityStyles.borderColor : 'rgba(var(--color-weathered-bronze-rgb), 0.3)',
          color: unlocked ? 'var(--color-parchment-cream)' : 'var(--color-weathered-bronze)',
          marginBottom: 'var(--spacing-small)',
          transition: reducedMotion ? 'none' : 'all var(--transition-treasure)',
          transform: showCelebration && !reducedMotion ? 'scale(1.2) rotate(10deg)' : 'scale(1)'
        }}
      >
        {typeof icon === 'string' ? AchievementIcons[icon] || AchievementIcons.star_badge : icon}
      </div>

      {/* Achievement title */}
      <h4
        className="achievement-badge__title typography-supporting"
        style={{
          margin: '0 0 var(--spacing-small) 0',
          fontWeight: '700',
          color: unlocked ? 'var(--color-rich-mahogany)' : 'var(--color-weathered-bronze)',
          fontSize: '0.875rem'
        }}
      >
        {title}
      </h4>

      {/* Achievement description */}
      {description && (
        <p
          className="achievement-badge__description typography-supporting"
          style={{
            margin: '0',
            fontSize: '0.75rem',
            color: 'var(--color-weathered-bronze)',
            lineHeight: 1.3
          }}
        >
          {description}
        </p>
      )}

      {/* Progress indicator for locked achievements */}
      {!unlocked && progress && (
        <div
          className="achievement-badge__progress"
          style={{
            width: '100%',
            marginTop: 'var(--spacing-small)'
          }}
        >
          <div
            style={{
              width: '100%',
              height: '4px',
              backgroundColor: 'rgba(var(--color-weathered-bronze-rgb), 0.2)',
              borderRadius: '2px',
              overflow: 'hidden'
            }}
          >
            <div
              style={{
                width: `${Math.min((progress.current / progress.required) * 100, 100)}%`,
                height: '100%',
                backgroundColor: rarityStyles.borderColor,
                borderRadius: 'inherit',
                transition: reducedMotion ? 'none' : 'width var(--transition-treasure)'
              }}
            />
          </div>
          <div
            className="typography-supporting"
            style={{
              fontSize: '0.75rem',
              color: 'var(--color-weathered-bronze)',
              marginTop: '2px',
              textAlign: 'center'
            }}
          >
            {progress.current}/{progress.required}
          </div>
        </div>
      )}

      {/* Rarity indicator */}
      <div
        className="achievement-badge__rarity"
        style={{
          position: 'absolute',
          top: 'var(--spacing-small)',
          right: 'var(--spacing-small)',
          padding: '2px 6px',
          borderRadius: '8px',
          backgroundColor: rarityStyles.borderColor,
          color: 'var(--color-parchment-cream)',
          fontSize: '0.625rem',
          fontWeight: 'bold',
          textTransform: 'uppercase',
          letterSpacing: '0.5px'
        }}
      >
        {rarity}
      </div>

      {/* Shimmer effect for unlocked achievements */}
      {unlocked && !reducedMotion && (
        <div
          className="achievement-badge__shimmer"
          style={{
            position: 'absolute',
            top: 0,
            left: '-100%',
            width: '100%',
            height: '100%',
            background: `linear-gradient(90deg, transparent, rgba(${rarityStyles.glowColor}, 0.3), transparent)`,
            animation: 'achievementShimmer 3s ease-in-out infinite',
            pointerEvents: 'none'
          }}
        />
      )}
    </div>
  );
};

// Achievement Collection Component
const AchievementCollection = ({
  achievements = [],
  columns = 3,
  showProgress = true,
  className = '',
  style = {}
}) => {
  const unlockedCount = achievements.filter(achievement => achievement.unlocked).length;
  const totalCount = achievements.length;

  return (
    <div
      className={`achievement-collection ${className}`}
      style={{
        width: '100%',
        ...style
      }}
    >
      {showProgress && (
        <div
          className="achievement-collection__header"
          style={{
            marginBottom: 'var(--spacing-large)',
            textAlign: 'center'
          }}
        >
          <h3 className="typography-secondary-headline" style={{ margin: '0 0 var(--spacing-small) 0' }}>
            Achievements
          </h3>
          <div className="typography-body">
            <AnimatedCounter 
              value={unlockedCount} 
              suffix={` / ${totalCount} Unlocked`}
              style={{ color: 'var(--color-treasure-gold)' }}
            />
          </div>
        </div>
      )}

      <AchievementGrid $columns={columns} className="achievement-collection__grid">
        {achievements.map((achievement, index) => (
          <AchievementBadge
            key={achievement.id || index}
            {...achievement}
          />
        ))}
      </AchievementGrid>
    </div>
  );
};

AnimatedCounter.propTypes = {
  value: PropTypes.number,
  duration: PropTypes.number,
  prefix: PropTypes.string,
  suffix: PropTypes.string,
  className: PropTypes.string,
  style: PropTypes.object
};

AchievementBadge.propTypes = {
  title: PropTypes.string,
  description: PropTypes.string,
  icon: PropTypes.oneOfType([PropTypes.string, PropTypes.node]),
  rarity: PropTypes.oneOf(['common', 'rare', 'epic', 'legendary']),
  unlocked: PropTypes.bool,
  progress: PropTypes.shape({
    current: PropTypes.number,
    required: PropTypes.number
  }),
  onClick: PropTypes.func,
  className: PropTypes.string,
  style: PropTypes.object
};

AchievementCollection.propTypes = {
  achievements: PropTypes.arrayOf(PropTypes.object),
  columns: PropTypes.number,
  showProgress: PropTypes.bool,
  className: PropTypes.string,
  style: PropTypes.object
};

export { AnimatedCounter, AchievementBadge, AchievementCollection };
export default AchievementBadge;