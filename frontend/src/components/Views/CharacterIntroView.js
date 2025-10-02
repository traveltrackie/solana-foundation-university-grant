/**
 * CharacterIntroView Component
 * 
 * Handles the character introduction flow including team setup (group size and team name).
 * This component manages the multi-step dialogue system with Koj the character guide.
 * 
 * Features:
 * - Multi-step character dialogue progression
 * - Team size input with keypad interface
 * - Team name collection with validation
 * - Personalized greeting generation
 * - Responsive mobile-first design
 * - Accessibility support with proper ARIA labels
 * 
 * @component
 * @example
 * return (
 *   <CharacterIntroView />
 * )
 */

import React, { useState, useCallback, useEffect } from 'react';
import styled, { keyframes } from 'styled-components';
import { EnhancedButton, AdventureCard } from '../common/AdventureComponents';
import BackButton from '../common/BackButton';
import Keypad from '../common/Keypad';
import TeamNameInput from '../common/TeamNameInput';
import { useGameStore } from '../../state/gameStore';
import { validateTeamName, validateGroupSize } from '../../utils/validation';
import { createErrorHandler } from '../../utils/errorHandling';
import { CHARACTER_STEPS, GAME_STEPS, ERROR_MESSAGES, SUCCESS_MESSAGES } from '../../utils/constants';
import { withPropValidation, commonPropTypes } from '../../utils/propTypes';
import '../../styles/characters.css';

// Animations
const fadeInUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const gentleFloat = keyframes`
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-5px); }
`;

// Main Container
const CharacterContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, var(--color-light-cream) 0%, var(--color-neutral) 100%);
  background-image: url("/assets/images/background/StartScreenBackground.png");
  display: flex;
  flex-direction: column;
  position: relative;
  padding: 20px;
  
  @media (max-width: 768px) {
    padding: 16px;
  }
  
  @media (max-width: 480px) {
    padding: 12px;
  }
`;

// Back Button Container
const BackButtonContainer = styled.div`
  position: relative;
  margin-bottom: 20px;
  z-index: 10;
  
  @media (max-width: 768px) {
    margin-bottom: 16px;
  }
  
  @media (max-width: 480px) {
    margin-bottom: 12px;
  }
`;

// Main Content Area
const MainContent = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  max-width: 600px;
  margin: 0 auto;
  width: 100%;
  
  @media (max-width: 768px) {
    gap: 16px;
  }
  
  @media (max-width: 480px) {
    gap: 12px;
  }
`;

// Character Card
const CharacterCard = styled.div`
  background: var(--color-neutral);
  border: 2px solid var(--color-supporting);
  border-radius: 16px;
  padding: 0;
  overflow: hidden;
  animation: ${fadeInUp} 0.8s ease-out;
  box-shadow: 0 8px 24px rgba(var(--color-surface-rgb), 0.15);
  
  @media (max-width: 768px) {
    border-radius: 12px;
  }
`;

const CharacterSection = styled.div`
  display: flex;
  padding: 24px;
  gap: 20px;
  align-items: flex-start;
  
  @media (max-width: 768px) {
    padding: 20px;
    gap: 16px;
  }
  
  @media (max-width: 480px) {
    padding: 16px;
    gap: 12px;
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
`;

const CharacterAvatar = styled.div`
  width: 120px;
  height: 120px;
  border: 3px solid var(--color-primary);
  border-radius: 12px;
  flex-shrink: 0;
  animation: ${gentleFloat} 3s ease-in-out infinite;
  background-color: var(--color-tan);
  background-image: url("/assets/images/background/CelebrationView.png");
  box-shadow: 0 4px 12px rgba(var(--color-surface-rgb), 0.2);
  
  @media (max-width: 768px) {
    width: 100px;
    height: 100px;
  }
  
  @media (max-width: 480px) {
    width: 80px;
    height: 80px;
  }
`;

const DialogueSection = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const CharacterName = styled.div`
  font-family: var(--font-family-primary-heading);
  font-weight: 700;
  font-size: 18px;
  color: var(--color-tertiary);
  text-transform: uppercase;
  margin-bottom: 8px;
  
  @media (max-width: 480px) {
    font-size: 16px;
  }
`;

const DialogueText = styled.div`
  font-family: var(--font-family-body);
  font-size: 16px;
  line-height: 1.5;
  color: var(--color-surface);
  text-align: left;
  
  @media (max-width: 480px) {
    font-size: 14px;
    text-align: center;
  }
`;

const InputSection = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
`;

const KeypadContainer = styled.div`
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 16px;
  
  @media (max-width: 768px) {
    margin-bottom: 12px;
  }
`;

const ErrorMessage = styled.div`
  color: var(--color-danger, #dc3545);
  font-size: 14px;
  margin-top: 8px;
  text-align: center;
  font-family: var(--font-family-body);
  
  @media (max-width: 480px) {
    font-size: 13px;
  }
`;



// Action Buttons
const ActionButton = styled(EnhancedButton)`
  width: 100%;
  padding: 18px;
  font-size: 18px;
  font-weight: 700;
  border-radius: 12px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin: 16px 0;
  background: var(--color-primary);
  color: var(--color-neutral);
  
  &:hover:not(:disabled) {
    background: var(--color-secondary);
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(var(--color-primary-rgb), 0.3);
  }
  
  @media (max-width: 768px) {
    padding: 16px;
    font-size: 16px;
  }
  
  @media (max-width: 480px) {
    padding: 14px;
    font-size: 15px;
  }
`;

// Ad Placeholder
const AdPlaceholder = styled.div`
  width: 100%;
  height: 120px;
  background: var(--color-neutral);
  border: 2px dashed var(--color-supporting);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-surface);
  font-family: var(--font-family-body);
  font-size: 16px;
  font-weight: 500;
  margin: 20px 0;
  
  @media (max-width: 768px) {
    height: 100px;
    font-size: 14px;
  }
  
  @media (max-width: 480px) {
    height: 80px;
    font-size: 13px;
  }
`;

/**
 * CharacterIntroView Component Props
 * @typedef {Object} CharacterIntroViewProps
 * @property {string} [className] - Additional CSS class names
 * @property {Object} [style] - Inline styles
 * @property {Function} [onStepChange] - Callback when character step changes
 * @property {Function} [onComplete] - Callback when character intro is complete
 * @property {Function} [onError] - Callback when an error occurs
 */

const CharacterIntroView = ({ 
  className = '',
  style = {},
  onStepChange = null,
  onComplete = null,
  onError = null
}) => {
  // Game state management
  const { 
    currentStep, 
    setCurrentStep, 
    currentLocationIndex, 
    locations,
    teamName,
    groupSize,
    characterStep,
    dialogueIndex,
    teamSetupComplete,
    characterIntroComplete,
    setTeamName,
    setGroupSize,
    setCharacterStep,
    setDialogueIndex,
    advanceCharacterStep,
    validateCharacterStep,
    completeCharacterStep,
    setGameStarted
  } = useGameStore();
  
  // Local state for inputs with validation
  const [inputTeamName, setInputTeamName] = useState(teamName || '');
  const [inputGroupSize, setInputGroupSize] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [isProcessing, setIsProcessing] = useState(false);

  // Error handling
  const errorHandler = createErrorHandler('CharacterIntroView');

  // Effect to notify parent of step changes
  useEffect(() => {
    if (onStepChange) {
      onStepChange(characterStep);
    }
  }, [characterStep, onStepChange]);

  // Get dialogue content based on character step
  const getDialogueContent = useCallback(() => {
    try {
      switch (characterStep) {
        case CHARACTER_STEPS.GROUP_SIZE:
          return {
            character: 'Koj',
            text: "Hey!\n\nMy name is Koj!\n\nHow many are in your group?",
            showKeypad: true,
            nextAction: 'submit_group_size',
            ariaLabel: 'Character asking for group size'
          };
        
        case CHARACTER_STEPS.TEAM_NAME:
          return {
            character: 'Koj',
            text: `Sweet! ${inputGroupSize > 1 ? 'You guys' : 'You'} should come up with a team name!!!`,
            showTeamNameInput: true,
            nextAction: 'submit_team_name',
            ariaLabel: 'Character asking for team name'
          };
        
        case CHARACTER_STEPS.GREETING:
          return {
            character: 'Koj',
            text: `Welcome, ${teamName || inputTeamName}! Ready for an amazing campus adventure?`,
            showGreeting: true,
            nextAction: 'continue_to_game',
            ariaLabel: 'Character greeting the team'
          };
        
        case CHARACTER_STEPS.GAME_INTRODUCTION:
          return {
            character: 'Koj',
            text: "Woah! So nice to meet you all!\n\nLet's get started on our adventure!",
            nextAction: 'start_adventure',
            ariaLabel: 'Character starting the adventure'
          };
        
        default:
          return {
            character: 'Koj',
            text: "Hey!\n\nMy name is Koj!\n\nHow many are in your group?",
            showKeypad: true,
            nextAction: 'submit_group_size',
            ariaLabel: 'Character introduction'
          };
      }
    } catch (error) {
      const appError = errorHandler(error, { step: characterStep });
      if (onError) onError(appError);
      
      // Return fallback content
      return {
        character: 'Koj',
        text: "Hey! Let's start with your group size.",
        showKeypad: true,
        nextAction: 'submit_group_size',
        ariaLabel: 'Character introduction fallback'
      };
    }
  }, [characterStep, inputGroupSize, teamName, inputTeamName, errorHandler, onError]);

  const currentDialogueData = getDialogueContent();

  /**
   * Handle next button click
   */
  const handleNext = useCallback(() => {
    handleAction(currentDialogueData.nextAction);
  }, [currentDialogueData.nextAction]);

  /**
   * Handle various character interaction actions with validation
   */
  const handleAction = useCallback(async (action) => {
    if (isProcessing) return;
    
    try {
      setIsProcessing(true);
      setValidationErrors({});

      switch (action) {
        case 'submit_group_size': {
          const groupSizeNum = parseInt(inputGroupSize) || 0;
          const validation = validateGroupSize(groupSizeNum);
          
          if (!validation.isValid) {
            setValidationErrors({ groupSize: validation.message });
            return;
          }

          const isValidGroupSize = validateCharacterStep({ groupSize: groupSizeNum });
          if (isValidGroupSize) {
            completeCharacterStep({ groupSize: groupSizeNum });
            setGroupSize(groupSizeNum);
            advanceCharacterStep();
          } else {
            setValidationErrors({ groupSize: ERROR_MESSAGES.GROUP_SIZE_INVALID });
          }
          break;
        }
        
        case 'submit_team_name': {
          const trimmedName = inputTeamName.trim();
          const validation = validateTeamName(trimmedName);
          
          if (!validation.isValid) {
            setValidationErrors({ teamName: validation.message });
            return;
          }

          const isValidTeamName = validateCharacterStep({ teamName: trimmedName });
          if (isValidTeamName) {
            completeCharacterStep({ teamName: trimmedName });
            setTeamName(trimmedName);
            advanceCharacterStep();
          } else {
            setValidationErrors({ teamName: ERROR_MESSAGES.TEAM_NAME_INVALID });
          }
          break;
        }
        
        case 'continue_to_game':
          advanceCharacterStep();
          break;
        
        case 'start_adventure':
          setCurrentStep(GAME_STEPS.LOCATION_INTRO);
          if (onComplete) {
            onComplete({ teamName: teamName || inputTeamName, groupSize });
          }
          break;
        
        default:
          console.warn('Unknown action:', action);
      }
    } catch (error) {
      const appError = errorHandler(error, { action, characterStep });
      if (onError) onError(appError);
      setValidationErrors({ general: 'An error occurred. Please try again.' });
    } finally {
      setIsProcessing(false);
    }
  }, [
    isProcessing, inputGroupSize, inputTeamName, validateCharacterStep, 
    completeCharacterStep, setGroupSize, advanceCharacterStep, setTeamName, 
    setCurrentStep, onComplete, onError, errorHandler, teamName, groupSize, characterStep
  ]);



  /**
   * Handle back navigation with proper step management
   */
  const handleBack = useCallback(() => {
    try {
      const stepOrder = [
        CHARACTER_STEPS.GROUP_SIZE, 
        CHARACTER_STEPS.TEAM_NAME, 
        CHARACTER_STEPS.GREETING, 
        CHARACTER_STEPS.GAME_INTRODUCTION
      ];
      const currentIndex = stepOrder.indexOf(characterStep);
      
      if (currentIndex > 0) {
        setCharacterStep(stepOrder[currentIndex - 1]);
        // Clear validation errors when going back
        setValidationErrors({});
      } else {
        // If at the first step, go back to start screen
        setGameStarted(false);
      }
    } catch (error) {
      const appError = errorHandler(error, { characterStep });
      if (onError) onError(appError);
    }
  }, [characterStep, setCharacterStep, setGameStarted, errorHandler, onError]);

  /**
   * Render team name input with validation
   */
  const renderTeamNameInput = useCallback(() => (
    <TeamNameInput
      value={inputTeamName}
      onChange={(value, isValid) => {
        setInputTeamName(value);
        // Clear validation error when user starts typing
        if (validationErrors.teamName) {
          setValidationErrors(prev => ({ ...prev, teamName: '' }));
        }
      }}
      onSubmit={(teamName) => {
        setInputTeamName(teamName);
        handleAction('submit_team_name');
      }}
      placeholder="Enter your team name"
      helperText={validationErrors.teamName || "Choose a fun name for your team!"}
      errorMessage={validationErrors.teamName}
      showGreeting={true}
      greetingTemplate="Welcome, {teamName}! Ready for the adventure?"
      disabled={isProcessing}
      aria-label="Team name input"
      aria-describedby="team-name-helper"
    />
  ), [inputTeamName, validationErrors.teamName, isProcessing, handleAction]);

  /**
   * Render keypad input with validation
   */
  const renderKeypad = useCallback(() => (
    <KeypadContainer>
      <Keypad
        value={inputGroupSize.toString()}
        onChange={(value) => {
          setInputGroupSize(value);
          // Clear validation error when user starts typing
          if (validationErrors.groupSize) {
            setValidationErrors(prev => ({ ...prev, groupSize: '' }));
          }
        }}
        onSubmit={(groupSize) => {
          setInputGroupSize(groupSize);
          handleAction('submit_group_size');
        }}
        placeholder="0"
        maxLength={2}
        minValue={1}
        maxValue={10}
        helperText={validationErrors.groupSize || "Select number of people in your group"}
        errorMessage={validationErrors.groupSize}
        autoSubmit={false}
        disabled={isProcessing}
        aria-label="Group size input"
        aria-describedby="group-size-helper"
      />
    </KeypadContainer>
  ), [inputGroupSize, validationErrors.groupSize, isProcessing, handleAction]);



  return (
    <CharacterContainer className={className} style={style}>
      {/* Back Button Container */}
      <BackButtonContainer>
        <BackButton 
          onClick={handleBack}
          disabled={isProcessing}
          aria-label="Go back to previous step"
        />
      </BackButtonContainer>

      <MainContent>
        <CharacterCard role="dialog" aria-labelledby="character-name" aria-describedby="character-dialogue">
          <CharacterSection>
            <CharacterAvatar 
              role="img" 
              aria-label="Koj the character guide"
            />
            <DialogueSection>
              <CharacterName id="character-name">
                {currentDialogueData.character}:
              </CharacterName>
              <DialogueText 
                id="character-dialogue"
                aria-live="polite"
                aria-label={currentDialogueData.ariaLabel}
              >
                {currentDialogueData.text.split('\n').map((line, index) => (
                  <div key={index}>{line}</div>
                ))}
              </DialogueText>
            </DialogueSection>
          </CharacterSection>
          
          <InputSection>
            {/* Show validation errors */}
            {validationErrors.general && (
              <ErrorMessage role="alert" aria-live="assertive">
                {validationErrors.general}
              </ErrorMessage>
            )}
            
            {/* Render appropriate input based on current step */}
            {currentDialogueData.showKeypad && renderKeypad()}
            {currentDialogueData.showTeamNameInput && renderTeamNameInput()}
            
            {/* Action buttons for progression */}
            {currentDialogueData.nextAction === 'continue_to_game' && (
              <ActionButton 
                onClick={handleNext} 
                disabled={isProcessing}
                style={{ marginLeft: '16px', marginRight: '16px' }}
                aria-label="Continue to game introduction"
              >
                {isProcessing ? 'Loading...' : 'Continue'}
              </ActionButton>
            )}

            {currentDialogueData.nextAction === 'start_adventure' && (
              <ActionButton 
                onClick={handleNext} 
                disabled={isProcessing}
                style={{ marginLeft: '16px', marginRight: '16px' }}
                aria-label="Start the treasure hunt adventure"
              >
                {isProcessing ? 'Starting...' : "Let's do this!"}
              </ActionButton>
            )}
          </InputSection>
        </CharacterCard>
      </MainContent>
    </CharacterContainer>
  );
};

// Prop validation
CharacterIntroView.propTypes = {
  className: commonPropTypes.className,
  style: commonPropTypes.style,
  onStepChange: commonPropTypes.onChange,
  onComplete: commonPropTypes.onSubmit,
  onError: commonPropTypes.onError
};

// Display name for debugging
CharacterIntroView.displayName = 'CharacterIntroView';

export default CharacterIntroView;