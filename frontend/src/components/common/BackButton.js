// components/common/BackButton.js
import React from 'react';
import { useGameStore } from '../../state/gameStore';
import { EnhancedButton } from './AdventureComponents';

const BackButton = () => {
  const currentStep = useGameStore(state => state.currentStep);
  const currentLocationIndex = useGameStore(state => state.currentLocationIndex);
  const setCurrentStep = useGameStore(state => state.setCurrentStep);
  const setCurrentLocationIndex = useGameStore(state => state.setCurrentLocationIndex);
  const characterStep = useGameStore(state => state.characterStep);
  const setCharacterStep = useGameStore(state => state.setCharacterStep);
  const gameStarted = useGameStore(state => state.gameStarted);

  // Don't show back button if game hasn't started
  if (!gameStarted) {
    return null;
  }

  // Determine if back navigation is possible and what the previous step should be
  const getBackNavigation = () => {
    switch (currentStep) {
      // Character introduction flow
      case 'character_intro_team_name':
        return {
          canGoBack: true,
          action: () => setCharacterStep('group_size')
        };
      case 'character_intro_start':
        return {
          canGoBack: true,
          action: () => setCharacterStep('team_name')
        };
      case 'character_intro_treasure_hunt':
        return {
          canGoBack: true,
          action: () => setCharacterStep('greeting')
        };

      // Location-based flow
      case 'location_directions':
        return {
          canGoBack: true,
          action: () => setCurrentStep('location_intro')
        };
      case 'location_task_intro':
        return {
          canGoBack: true,
          action: () => setCurrentStep('location_directions')
        };
      case 'location_task':
        return {
          canGoBack: true,
          action: () => setCurrentStep('location_task_intro')
        };
      case 'task_success':
        return {
          canGoBack: true,
          action: () => setCurrentStep('location_task')
        };
      case 'location_ad':
        return {
          canGoBack: true,
          action: () => setCurrentStep('task_success')
        };

      // Location intro - can go back to previous location if not first location
      case 'location_intro':
        if (currentLocationIndex > 0) {
          return {
            canGoBack: true,
            action: () => {
              const prevLocationIndex = currentLocationIndex - 1;
              setCurrentLocationIndex(prevLocationIndex);
              setCurrentStep('location_ad'); // Go back to the ad of previous location
            }
          };
        }
        return { canGoBack: false };

      // Other puzzle views
      case 'character_puzzle':
        return {
          canGoBack: true,
          action: () => setCurrentStep('location_intro')
        };
      case 'solving_puzzle':
      case 'time_puzzle':
      case 'keypad_puzzle':
        return {
          canGoBack: true,
          action: () => setCurrentStep('location_intro')
        };

      // Navigation and other views
      case 'navigation':
        return {
          canGoBack: true,
          action: () => setCurrentStep('location_intro')
        };
      case 'task_intro':
        return {
          canGoBack: true,
          action: () => setCurrentStep('navigation')
        };
      case 'counting_puzzle':
        return {
          canGoBack: true,
          action: () => setCurrentStep('task_intro')
        };

      // Skip confirmation
      case 'skip_confirmation':
        return {
          canGoBack: true,
          action: () => setCurrentStep('location_task')
        };

      // No back navigation for these states
      case 'not_started':
      case 'instructions':
      case 'character_intro_group_size':
      case 'completed':
      case 'completed_game_over':
      case 'photo_upload':
        return { canGoBack: false };

      default:
        return { canGoBack: false };
    }
  };

  const backNavigation = getBackNavigation();

  // Don't render if back navigation is not possible
  if (!backNavigation.canGoBack) {
    return null;
  }

  const handleBackClick = () => {
    if (backNavigation.action) {
      backNavigation.action();
    }
  };

  return (
    <EnhancedButton
      variant="tertiary"
      size="small"
      onClick={handleBackClick}
      title="Go Back"
      aria-label="Go back to previous step"
      className="header-back-button"
      icon={<span className="material-icons-round">arrow_back</span>}
      hapticFeedback={true}
    />
  );
};

export default BackButton;