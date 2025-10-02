/**
 * Adventure-Themed Component Library
 * Centralized export for all adventure-themed UI components
 * Requirements: 2.1, 2.2, 3.1, 3.2, 3.3, 3.4, 4.1, 4.2
 */

// Enhanced Button System
import EnhancedButtonComponent from './EnhancedButton';
export { EnhancedButtonComponent as EnhancedButton };

// Adventure-Themed Cards
import AdventureCardComponent from './AdventureCard';
export { AdventureCardComponent as AdventureCard };

// Progress Indicators and Achievements
import { 
  AdventureProgressIndicator, 
  AdventureProgressBar,
  default as AdventureProgressComponent 
} from './AdventureProgress';

import { 
  AnimatedCounter, 
  AchievementBadge, 
  AchievementCollection,
  default as AdventureAchievementsComponent 
} from './AdventureAchievements';

export { 
  AdventureProgressIndicator, 
  AdventureProgressBar,
  AdventureProgressComponent as AdventureProgress 
};

export { 
  AnimatedCounter, 
  AchievementBadge, 
  AchievementCollection,
  AdventureAchievementsComponent as AdventureAchievements 
};

// Component library configuration
export const ADVENTURE_COMPONENT_CONFIG = {
  buttons: {
    variants: ['primary', 'secondary', 'tertiary', 'success', 'outline'],
    sizes: ['small', 'medium', 'large'],
    features: ['hapticFeedback', 'loading', 'icons', 'animations']
  },
  cards: {
    variants: ['default', 'treasure', 'quest', 'achievement'],
    elevations: ['low', 'medium', 'high'],
    padding: ['none', 'small', 'medium', 'large'],
    icons: ['treasure_chest', 'compass', 'map', 'coin', 'trophy', 'key', 'scroll']
  },
  progress: {
    indicators: {
      completionIcons: ['treasure_chest', 'coin', 'gem', 'star', 'crown'],
      sizes: [16, 20, 24, 28, 32]
    },
    bars: {
      variants: ['treasure', 'adventure', 'quest', 'success'],
      heights: [8, 12, 16, 20]
    }
  },
  achievements: {
    rarities: ['common', 'rare', 'epic', 'legendary'],
    icons: ['bronze_trophy', 'silver_trophy', 'gold_trophy', 'diamond_trophy', 'star_badge', 'crown_badge', 'gem_badge'],
    animations: ['celebration', 'shimmer', 'glow', 'pulse']
  }
};

// Utility functions for component integration
export const createAdventureTheme = (customColors = {}) => ({
  colors: {
    treasureGold: 'var(--color-treasure-gold)',
    adventureOrange: 'var(--color-adventure-orange)',
    deepOceanBlue: 'var(--color-deep-ocean-blue)',
    weatheredBronze: 'var(--color-weathered-bronze)',
    parchmentCream: 'var(--color-parchment-cream)',
    emeraldGreen: 'var(--color-emerald-green)',
    richMahogany: 'var(--color-rich-mahogany)',
    ...customColors
  },
  spacing: {
    small: 'var(--spacing-small)',
    medium: 'var(--spacing-medium)',
    large: 'var(--spacing-large)',
    extraLarge: 'var(--spacing-extra-large)'
  },
  typography: {
    primaryHeadline: 'typography-primary-headline',
    secondaryHeadline: 'typography-secondary-headline',
    body: 'typography-body',
    cta: 'typography-cta',
    supporting: 'typography-supporting'
  },
  animations: {
    treasure: 'var(--transition-treasure)',
    short: 'var(--transition-short)',
    medium: 'var(--transition-medium)',
    long: 'var(--transition-long)'
  }
});

// Component validation helpers
export const validateAdventureProps = {
  button: (props) => {
    const validVariants = ADVENTURE_COMPONENT_CONFIG.buttons.variants;
    const validSizes = ADVENTURE_COMPONENT_CONFIG.buttons.sizes;
    
    if (props.variant && !validVariants.includes(props.variant)) {
      console.warn(`Invalid button variant: ${props.variant}. Valid variants: ${validVariants.join(', ')}`);
    }
    
    if (props.size && !validSizes.includes(props.size)) {
      console.warn(`Invalid button size: ${props.size}. Valid sizes: ${validSizes.join(', ')}`);
    }
  },
  
  card: (props) => {
    const validVariants = ADVENTURE_COMPONENT_CONFIG.cards.variants;
    const validElevations = ADVENTURE_COMPONENT_CONFIG.cards.elevations;
    
    if (props.variant && !validVariants.includes(props.variant)) {
      console.warn(`Invalid card variant: ${props.variant}. Valid variants: ${validVariants.join(', ')}`);
    }
    
    if (props.elevation && !validElevations.includes(props.elevation)) {
      console.warn(`Invalid card elevation: ${props.elevation}. Valid elevations: ${validElevations.join(', ')}`);
    }
  },
  
  achievement: (props) => {
    const validRarities = ADVENTURE_COMPONENT_CONFIG.achievements.rarities;
    
    if (props.rarity && !validRarities.includes(props.rarity)) {
      console.warn(`Invalid achievement rarity: ${props.rarity}. Valid rarities: ${validRarities.join(', ')}`);
    }
  }
};

// Default export for convenience
export default {
  EnhancedButton: EnhancedButtonComponent,
  AdventureCard: AdventureCardComponent,
  AdventureProgressIndicator,
  AdventureProgressBar,
  AnimatedCounter,
  AchievementBadge,
  AchievementCollection,
  ADVENTURE_COMPONENT_CONFIG,
  createAdventureTheme,
  validateAdventureProps
};