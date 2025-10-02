import React, { useState, useEffect, useRef } from 'react';
import styled, { keyframes, css } from 'styled-components';
import { useGameStore } from '../../state/gameStore';
import CharacterDisplay from '../common/CharacterDisplay';
import AudioPlayer from '../common/AudioPlayer';
import { EnhancedButton } from '../common/AdventureComponents';
import LoadingSpinner from '../common/LoadingSpinner';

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

const bounceIn = keyframes`
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
`;

const shake = keyframes`
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-5px); }
  75% { transform: translateX(5px); }
`;

const pulse = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
`;

// Main Container
const PuzzleContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, var(--color-neutral) 0%, rgba(var(--color-tertiary-rgb), 0.1) 100%);
  background-image: url('/assets/images/background/treasure-map-texture.png');
  background-size: cover;
  background-position: center;
  position: relative;
  display: flex;
  flex-direction: column;
`;

const MainContent = styled.div`
  flex: 1;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 20px 20px 40px;
  position: relative;
  z-index: 2;
  min-height: calc(100vh - var(--header-height, 72px));
  
  @media (max-width: 768px) {
    padding: 16px 16px 30px;
  }
  
  @media (max-width: 480px) {
    padding: 12px 16px 24px;
  }
`;

const PuzzleCard = styled.div`
  background: var(--color-neutral);
  backdrop-filter: blur(10px);
  border-radius: 28px;
  padding: 32px 28px;
  max-width: 450px;
  width: 100%;
  box-shadow: var(--elevation-3);
  border: 2px solid var(--color-supporting);
  animation: ${fadeInUp} 0.8s ease-out;
  text-align: center;
  margin-top: 20px;
  position: relative;
  
  @media (max-width: 768px) {
    padding: 28px 24px;
    border-radius: 24px;
    margin: 16px 16px 0;
    max-width: none;
  }
  
  @media (max-width: 480px) {
    padding: 24px 20px;
    border-radius: 20px;
    margin: 12px 16px 0;
  }
`;

const QuestionText = styled.h2`
  font-family: var(--font-family-secondary-heading);
  font-weight: 600;
  font-size: 1.25rem;
  color: var(--color-surface);
  text-align: center;
  margin: 0 0 32px 0;
  line-height: 1.4;
  
  @media (max-width: 768px) {
    font-size: 1.125rem;
    margin-bottom: 28px;
  }
  
  @media (max-width: 480px) {
    font-size: 1rem;
    margin-bottom: 24px;
  }
`;

// Audio Player Section
const AudioPlayerSection = styled.div`
  background: rgba(var(--color-surface-rgb), 0.05);
  border: 1px solid var(--color-supporting);
  border-radius: var(--border-radius-large);
  padding: 12px;
  margin-bottom: 16px;
  box-shadow: inset 0 1px 3px rgba(0,0,0,0.1), var(--elevation-0);
`;

// Multiple Choice Options
const AnswerOptionsGrid = styled.div`
  display: grid;
  gap: 12px;
  margin-bottom: 20px;
  
  @media (max-width: 768px) {
    gap: 10px;
    margin-bottom: 18px;
  }
  
  @media (max-width: 480px) {
    gap: 8px;
    margin-bottom: 16px;
  }
`;

const AnswerOption = styled(EnhancedButton)`
  ${props => props.isCorrect && css`
    background-color: var(--color-accent) !important;
    color: var(--color-neutral) !important;
    border-color: var(--color-accent) !important;
    animation: ${pulse} 0.6s ease-out;
  `}
  
  ${props => props.isIncorrect && css`
    background-color: var(--color-secondary) !important;
    color: var(--color-neutral) !important;
    border-color: var(--color-secondary) !important;
    animation: ${shake} 0.6s ease-out;
  `}
  
  ${props => props.isDisabled && css`
    opacity: 0.5;
    cursor: not-allowed;
    pointer-events: none;
  `}
`;

// Keypad Components
const KeypadContainer = styled.div`
  background: rgba(var(--color-surface-rgb), 0.05);
  border: 2px solid var(--color-supporting);
  border-radius: var(--border-radius-large);
  padding: 24px;
  margin: 24px 0;
  
  @media (max-width: 480px) {
    padding: 20px;
    margin: 20px 0;
  }
`;

const AnswerDisplay = styled.div`
  background: var(--color-neutral);
  border: 2px solid var(--color-primary);
  border-radius: var(--border-radius-medium);
  padding: 16px;
  margin-bottom: 20px;
  min-height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-family-primary-heading);
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--color-surface);
  letter-spacing: 2px;
  text-transform: uppercase;
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.1);
  
  ${props => props.isError && css`
    border-color: var(--color-error);
    animation: ${shake} 0.6s ease-out;
  `}
  
  ${props => props.isSuccess && css`
    border-color: var(--color-accent);
    animation: ${pulse} 0.6s ease-out;
  `}
  
  @media (max-width: 480px) {
    padding: 12px;
    min-height: 50px;
    font-size: 1.25rem;
  }
`;

const KeypadGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(${props => props.columns || 3}, 1fr);
  gap: 12px;
  margin-bottom: 16px;
  
  @media (max-width: 480px) {
    gap: 10px;
  }
`;

const KeypadButton = styled.button`
  background: var(--color-neutral);
  border: 2px solid var(--color-supporting);
  border-radius: var(--border-radius-medium);
  padding: 16px;
  font-family: var(--font-family-primary-heading);
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--color-surface);
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: var(--elevation-1);
  
  &:hover:not(:disabled) {
    background: var(--color-primary);
    color: var(--color-surface);
    transform: translateY(-2px);
    box-shadow: var(--elevation-2);
  }
  
  &:active:not(:disabled) {
    transform: translateY(0);
    box-shadow: var(--elevation-0);
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  
  @media (max-width: 480px) {
    padding: 12px;
    font-size: 1.125rem;
  }
`;

const KeypadControls = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  
  @media (max-width: 480px) {
    gap: 10px;
  }
`;

const ControlButton = styled(KeypadButton)`
  background: ${props => props.variant === 'clear' ? 'var(--color-secondary)' : 'var(--color-accent)'};
  color: var(--color-neutral);
  
  &:hover:not(:disabled) {
    background: ${props => props.variant === 'clear' ? 
      'color-mix(in srgb, var(--color-secondary) 90%, black)' : 
      'color-mix(in srgb, var(--color-accent) 90%, black)'};
    color: var(--color-neutral);
  }
`;

const FeedbackMessage = styled.div`
  padding: 16px;
  border-radius: var(--border-radius-medium);
  margin: 16px 0;
  display: flex;
  align-items: center;
  gap: 12px;
  animation: ${bounceIn} 0.5s ease-out;
  font-family: var(--font-family-secondary-heading);
  font-weight: 600;
  
  &.success {
    background: rgba(var(--color-accent-rgb), 0.15);
    border: 1px solid var(--color-accent);
    color: var(--color-accent);
  }
  
  &.error {
    background: rgba(var(--color-error-rgb), 0.15);
    border: 1px solid var(--color-error);
    color: var(--color-error);
  }
  
  .material-icons-round {
    font-size: 1.25rem;
  }
  
  @media (max-width: 480px) {
    padding: 12px;
    gap: 10px;
    font-size: var(--font-body-small);
  }
`;

const PuzzleView = () => {
  const [answer, setAnswer] = useState('');
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [answerStates, setAnswerStates] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    currentStep,
    currentLocationIndex,
    locations,
    setCurrentStep,
    submitPuzzleAnswer,
    loadLocations,
    isLoading,
    error,
    messages
  } = useGameStore();

  useEffect(() => {
    if (locations.length === 0 && !isLoading) {
      loadLocations().catch(err => {
        console.error('Failed to load locations:', err);
      });
    }
  }, [locations.length, isLoading, loadLocations]);

  useEffect(() => {
    setAnswerStates({});
    setSelectedAnswer(null);
    setShowFeedback(false);
    setAnswer('');
    setFeedback(null);
  }, [currentLocationIndex]);

  // Check if this view should be rendered
  const puzzleSteps = [
    'solving_puzzle',
    'time_puzzle', 
    'character_puzzle',
    'keypad_puzzle'
  ];
  
  if (!puzzleSteps.includes(currentStep)) {
    return null;
  }

  if (isLoading && locations.length === 0) {
    return (
      <PuzzleContainer>
        <MainContent>
          <PuzzleCard>
            <LoadingSpinner size="large" />
            <p>Loading puzzle...</p>
          </PuzzleCard>
        </MainContent>
      </PuzzleContainer>
    );
  }

  if (error && locations.length === 0) {
    return (
      <PuzzleContainer>
        <MainContent>
          <PuzzleCard>
            <span className="material-icons-round" style={{ fontSize: '3rem', color: 'var(--color-error)' }}>error</span>
            <h3>Unable to Load Puzzle</h3>
            <p>{error}</p>
            <EnhancedButton 
              variant="primary" 
              onClick={() => loadLocations()} 
              disabled={isLoading}
            >
              {isLoading ? 'Retrying...' : 'Retry'}
            </EnhancedButton>
          </PuzzleCard>
        </MainContent>
      </PuzzleContainer>
    );
  }

  const location = locations[currentLocationIndex];
  const puzzle = location?.puzzle;
  const gameData = locations[currentLocationIndex]; // For legacy compatibility

  if (!location || !puzzle) {
    return (
      <PuzzleContainer>
        <MainContent>
          <PuzzleCard>
            <span className="material-icons-round" style={{ fontSize: '3rem', color: 'var(--color-error)' }}>quiz</span>
            <h3>Puzzle Not Available</h3>
            <p>No puzzle data found for this location.</p>
            <EnhancedButton 
              variant="secondary" 
              onClick={() => setCurrentStep('finding_location')}
            >
              Go Back
            </EnhancedButton>
          </PuzzleCard>
        </MainContent>
      </PuzzleContainer>
    );
  }

  // Determine puzzle type
  const puzzleType = puzzle.type || 'multiple_choice';
  
  // Handle keypad input
  const handleKeypadPress = (key) => {
    if (key === 'clear') {
      setAnswer('');
      setFeedback(null);
    } else if (key === 'backspace') {
      setAnswer(prev => prev.slice(0, -1));
    } else if (answer.length < (puzzleType === 'time' ? 4 : 20)) {
      setAnswer(prev => prev + key);
    }
    
    if (feedback && key !== 'clear') {
      setFeedback(null);
    }
  };

  // Handle answer submission
  const handleSubmit = async (submittedAnswer = answer) => {
    if (!submittedAnswer.trim() || isSubmitting) return;

    setIsSubmitting(true);
    setFeedback(null);

    try {
      const result = await submitPuzzleAnswer(submittedAnswer.trim());
      
      if (result?.correct) {
        setFeedback({ type: 'success', message: 'Correct! Well done!' });
        if (puzzleType === 'multiple_choice') {
          setAnswerStates(prev => ({ ...prev, [submittedAnswer]: 'correct' }));
        }
        setTimeout(() => {
          // Show advertisement after successful puzzle completion
          setCurrentStep('ad_display');
        }, 1500);
      } else {
        setFeedback({ type: 'error', message: 'Incorrect answer. Try again!' });
        if (puzzleType === 'multiple_choice') {
          setAnswerStates(prev => ({ ...prev, [submittedAnswer]: 'incorrect' }));
        }
        
        setTimeout(() => {
          setAnswer('');
          setFeedback(null);
          setSelectedAnswer(null);
          setAnswerStates({});
        }, 2500);
      }
      
      setShowFeedback(true);
    } catch (error) {
      setFeedback({ type: 'error', message: 'Incorrect answer. Try again!' });
      setTimeout(() => {
        setAnswer('');
        setFeedback(null);
        setSelectedAnswer(null);
        setAnswerStates({});
      }, 2500);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle multiple choice answer
  const handleAnswerSubmit = async (option) => {
    if (isLoading || selectedAnswer) return;
    setSelectedAnswer(option);
    await handleSubmit(option);
  };

  const handleBack = () => {
    setCurrentStep('finding_location');
  };

  // Render different puzzle types
  const renderPuzzleContent = () => {
    switch (puzzleType) {
      case 'multiple_choice':
        return (
          <>
            {location.audio_fact && (
              <AudioPlayerSection>
                <div className="audio-player-title-container">
                  <span className="material-icons-round audio-player-title-icon">volume_up</span>
                  <h4 className="audio-player-main-title">Audio Clue</h4>
                </div>
                <AudioPlayer src={location.audio_fact} />
              </AudioPlayerSection>
            )}
            
            <AnswerOptionsGrid>
              {puzzle.options.map((option, index) => (
                <AnswerOption
                  key={index}
                  variant="tonal"
                  onClick={() => handleAnswerSubmit(option)}
                  disabled={isLoading || selectedAnswer !== null}
                  isCorrect={answerStates[option] === 'correct'}
                  isIncorrect={answerStates[option] === 'incorrect'}
                  isDisabled={isLoading || selectedAnswer !== null}
                  fullWidth
                >
                  {option}
                </AnswerOption>
              ))}
            </AnswerOptionsGrid>
          </>
        );

      case 'keypad':
      case 'time':
      case 'number':
        const keypadKeys = puzzleType === 'time' || puzzleType === 'number' 
          ? [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['0']]
          : [
              ['A', 'B', 'C'], ['D', 'E', 'F'], ['G', 'H', 'I'],
              ['J', 'K', 'L'], ['M', 'N', 'O'], ['P', 'Q', 'R'],
              ['S', 'T', 'U'], ['V', 'W', 'X'], ['Y', 'Z', ' ']
            ];

        return (
          <>
            {/* Character dialogue for character puzzles */}
            {gameData?.character && gameData?.dialogue && (
              <CharacterDisplay character={gameData.character}>
                <div className="dialogue-section">
                  <div className="character-name">{gameData.character}:</div>
                  <div className="dialogue-text">{gameData.dialogue}</div>
                </div>
              </CharacterDisplay>
            )}

            {/* Task description */}
            {(gameData?.task || gameData?.hint) && (
              <div className="task-description">
                {gameData.task && <p>{gameData.task.introduction}</p>}
                {gameData.hint && <p className="hint">{gameData.hint}</p>}
              </div>
            )}

            {/* Time display for time puzzles */}
            {puzzleType === 'time' && (
              <div className="time-display">
                <div className="clock-icons">
                  <div className="clock-icon">🕐 __ : __</div>
                  <div className="plus-icon">+</div>
                  <div className="clock-icon">🕐 __ : __</div>
                </div>
              </div>
            )}

            <KeypadContainer>
              <AnswerDisplay 
                isError={feedback?.type === 'error'}
                isSuccess={feedback?.type === 'success'}
              >
                {answer || (puzzleType === 'time' ? '2445' : 'Enter your answer...')}
              </AnswerDisplay>

              <KeypadGrid columns={puzzleType === 'time' || puzzleType === 'number' ? 3 : 3}>
                {keypadKeys.flat().map((key) => (
                  <KeypadButton
                    key={key}
                    onClick={() => handleKeypadPress(key)}
                    disabled={isSubmitting}
                  >
                    {key === ' ' ? 'SPACE' : key}
                  </KeypadButton>
                ))}
              </KeypadGrid>

              <KeypadControls>
                <ControlButton
                  variant="clear"
                  onClick={() => handleKeypadPress('clear')}
                  disabled={isSubmitting}
                >
                  CLEAR
                </ControlButton>
                <ControlButton
                  variant="backspace"
                  onClick={() => handleKeypadPress('backspace')}
                  disabled={isSubmitting}
                >
                  ⌫
                </ControlButton>
              </KeypadControls>

              <EnhancedButton
                variant="primary"
                className="primary-action-button"
                onClick={() => handleSubmit()}
                disabled={!answer.trim() || isSubmitting}
                style={{ marginTop: '16px' }}
              >
                {isSubmitting ? (
                  <>
                    <LoadingSpinner size="small" />
                    <span style={{ marginLeft: '8px' }}>Submitting...</span>
                  </>
                ) : (
                  'Submit Answer'
                )}
              </EnhancedButton>
            </KeypadContainer>
          </>
        );

      default:
        return <p>Unknown puzzle type: {puzzleType}</p>;
    }
  };

  return (
    <PuzzleContainer>
      <MainContent>
        <PuzzleCard>
          <QuestionText>{puzzle.question}</QuestionText>
          
          {renderPuzzleContent()}

          {feedback && (
            <FeedbackMessage className={feedback.type}>
              <span className="material-icons-round">
                {feedback.type === 'success' ? 'check_circle' : 'error'}
              </span>
              {feedback.message}
            </FeedbackMessage>
          )}

          {/* Show assistant messages for multiple choice */}
          {puzzleType === 'multiple_choice' && (() => {
            const lastAssistantMessage = messages.filter(m => m.role === 'assistant').pop();
            return lastAssistantMessage && showFeedback && (
              <FeedbackMessage className="assistant-message">
                <span className="material-icons-round">smart_toy</span>
                <div><strong>Assistant:</strong> {lastAssistantMessage.content}</div>
              </FeedbackMessage>
            );
          })()}

          <EnhancedButton
            variant="secondary"
            onClick={handleBack}
            disabled={isSubmitting}
            style={{ marginTop: '16px' }}
          >
            Back to Location
          </EnhancedButton>
        </PuzzleCard>
      </MainContent>
    </PuzzleContainer>
  );
};

export default PuzzleView;