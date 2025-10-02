import React, { useState } from 'react';
import styled, { keyframes } from 'styled-components';
import { EnhancedButton } from '../common/AdventureComponents';
import { useGameStore } from '../../state/gameStore';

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

// Main Container
const PuzzleContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f5f5 0%, #e8e8e8 100%);
  display: flex;
  flex-direction: column;
  position: relative;
`;

// Header with back button only
const Header = styled.div`
  display: flex;
  justify-content: flex-start;
  align-items: center;
  padding: 16px 20px;
  background: transparent;
`;

// Back Button
const BackButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  background: #6c757d;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 12px 16px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover:not(:disabled) {
    background: #5a6268;
    transform: translateY(-1px);
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  
  &::before {
    content: '←';
    font-size: 16px;
  }
`;

// Removed logo and settings icon components

// Main Content Area
const MainContent = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 20px;
  gap: 20px;
`;

// Character Introduction
const CharacterIntro = styled.div`
  background: white;
  border: 2px solid #333;
  border-radius: 12px;
  padding: 20px;
  animation: ${fadeInUp} 0.8s ease-out;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
`;

const CharacterHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
`;

const CharacterAvatar = styled.div`
  width: 40px;
  height: 40px;
  background: #4a6cf7;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
`;

const CharacterName = styled.div`
  font-weight: bold;
  font-size: 16px;
  color: #333;
`;

const IntroText = styled.div`
  font-size: 14px;
  line-height: 1.4;
  color: #333;
  text-align: left;
  margin-bottom: 16px;
`;

const TaskDescription = styled.div`
  background: #e9ecef;
  border-radius: 8px;
  padding: 16px;
  font-size: 14px;
  line-height: 1.4;
  color: #333;
  text-align: center;
  margin: 16px 0;
  font-weight: 600;
`;

// Visual Puzzle Elements
const PuzzleVisualSection = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  margin: 20px 0;
  
  @media (max-width: 768px) {
    flex-direction: column;
    gap: 16px;
  }
`;

const GameIcon = styled.div`
  width: 80px;
  height: 80px;
  background: ${props => props.color || '#4a6cf7'};
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  
  &::after {
    content: '✗';
    position: absolute;
    top: -8px;
    right: -8px;
    background: red;
    color: white;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    font-weight: bold;
  }
`;

const GameIconContent = styled.div`
  font-size: 24px;
  color: white;
`;

const OperationDisplay = styled.div`
  background: white;
  border: 2px solid #333;
  border-radius: 8px;
  padding: 16px 24px;
  font-size: 24px;
  font-weight: bold;
  color: #333;
  text-align: center;
  min-width: 120px;
`;

// Answer Section
const AnswerSection = styled.div`
  background: white;
  border: 2px solid #333;
  border-radius: 12px;
  padding: 20px;
  animation: ${fadeInUp} 0.8s ease-out 0.2s both;
`;

const AnswerDisplay = styled.div`
  background: white;
  border: 2px solid #333;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 20px;
  min-height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: monospace;
  font-size: 24px;
  font-weight: bold;
  color: #333;
  letter-spacing: 2px;
`;

// Keypad
const KeypadGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 8px;
  margin-bottom: 16px;
`;

const KeypadButton = styled.button`
  background: white;
  border: 2px solid #333;
  border-radius: 8px;
  padding: 16px;
  font-size: 18px;
  font-weight: bold;
  color: #333;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover:not(:disabled) {
    background: #f8f9fa;
    transform: translateY(-2px);
  }
  
  &:active:not(:disabled) {
    transform: translateY(0);
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const SubmitButton = styled.button`
  background: #28a745;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 16px 32px;
  font-size: 18px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s ease;
  width: 100%;
  text-transform: lowercase;
  
  &:hover:not(:disabled) {
    background: #218838;
    transform: translateY(-2px);
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

// Feedback Message
const FeedbackMessage = styled.div`
  padding: 16px;
  border-radius: 8px;
  margin: 16px 0;
  display: flex;
  align-items: center;
  gap: 12px;
  font-weight: 600;
  animation: ${fadeInUp} 0.5s ease-out;
  
  &.success {
    background: rgba(40, 167, 69, 0.15);
    border: 1px solid #28a745;
    color: #28a745;
  }
  
  &.error {
    background: rgba(220, 53, 69, 0.15);
    border: 1px solid #dc3545;
    color: #dc3545;
  }
  
  .material-icons-round {
    font-size: 1.25rem;
  }
`;

// Note Section
const NoteSection = styled.div`
  background: #fff3cd;
  border: 1px solid #ffeaa7;
  border-radius: 8px;
  padding: 12px;
  font-size: 12px;
  line-height: 1.3;
  color: #856404;
  text-align: center;
  margin: 16px 0;
`;

// Ad Placeholder
const AdPlaceholder = styled.div`
  width: 100%;
  height: 120px;
  background: white;
  border: 2px dashed #ccc;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
  font-size: 16px;
  font-weight: 500;
  margin: 20px 0;
`;

const CharacterPuzzleView = () => {
  const [answer, setAnswer] = useState('');
  const [puzzleType, setPuzzleType] = useState('trophy'); // 'trophy', 'binary', 'health'
  const [feedback, setFeedback] = useState(null);
  const { 
    currentStep, 
    setCurrentStep,
    submitPuzzleAnswer,
    isLoading,
    currentLocationIndex,
    setCurrentLocationIndex
  } = useGameStore();

  const handleKeypadPress = (key) => {
    if (key === 'clear') {
      setAnswer('');
      setFeedback(null);
    } else if (key === 'backspace') {
      setAnswer(prev => prev.slice(0, -1));
    } else if (answer.length < 10) {
      setAnswer(prev => prev + key);
    }
  };

  const handleSubmit = async () => {
    if (!answer.trim() || isLoading) return;

    setFeedback(null);
    console.log('🎮 CharacterPuzzleView submitting answer:', answer.trim());

    try {
      await submitPuzzleAnswer(answer.trim());
      setFeedback({
        type: 'success',
        message: 'Correct! Well done!'
      });
      // Clear the answer after successful submission
      setAnswer('');
      
      // Show advertisement after successful puzzle completion
      setTimeout(() => {
        setCurrentStep('ad_display');
      }, 1500);
      
    } catch (error) {
      console.error('Failed to submit answer:', error);
      setFeedback({
        type: 'error',
        message: 'Incorrect answer. Try again!'
      });
      // Clear the answer after incorrect submission too
      setAnswer('');
    }
  };

  const handleGoBack = () => {
    if (isLoading) return;
    
    // Go back to previous location or intro step
    if (currentLocationIndex > 0) {
      setCurrentLocationIndex(currentLocationIndex - 1);
      setCurrentStep('character_puzzle');
    } else {
      // If at first location, go back to character intro
      setCurrentStep('character_intro_group_size');
    }
    
    // Clear any feedback and answer
    setAnswer('');
    setFeedback(null);
  };

  if (currentStep !== 'character_puzzle') {
    return null;
  }

  // Determine puzzle type based on location or game state
  React.useEffect(() => {
    if (currentLocationIndex === 0) {
      setPuzzleType('trophy');
    } else if (currentLocationIndex === 1) {
      setPuzzleType('binary');
    } else if (currentLocationIndex === 2) {
      setPuzzleType('health');
    }
  }, [currentLocationIndex]);

  const renderPuzzleContent = () => {
    switch (puzzleType) {
      case 'trophy':
        return (
          <>
            <CharacterIntro>
              <CharacterHeader>
                <CharacterAvatar>K</CharacterAvatar>
                <CharacterName>Koj:</CharacterName>
              </CharacterHeader>
              <IntroText>
                Welcome! Before going out with friends, I would leave my bike out front, 
                play a game, catch up on campus news, and head out!
              </IntroText>
              
              <TaskDescription>
                Before finishing this treasure hunt, discover what games there are in the 
                SU and what number we have left on the notice board!
              </TaskDescription>
            </CharacterIntro>

            <PuzzleVisualSection>
              <GameIcon color="#dc3545">
                <GameIconContent>⚫</GameIconContent>
              </GameIcon>
              <GameIcon color="#fd7e14">
                <GameIconContent>♞</GameIconContent>
              </GameIcon>
              <GameIcon color="#6f42c1">
                <GameIconContent>📋</GameIconContent>
              </GameIcon>
            </PuzzleVisualSection>

            <OperationDisplay>7×9</OperationDisplay>
          </>
        );

      case 'binary':
        return (
          <>
            <CharacterIntro>
              <CharacterHeader>
                <CharacterAvatar>K</CharacterAvatar>
                <CharacterName>Koj:</CharacterName>
              </CharacterHeader>
              <IntroText>
                I've explored and discovered some well-placed codes in the 
                corridors! They are located on the 1st, 2nd, and 3rd floors.
              </IntroText>
              
              <TaskDescription>
                Locate the binary codes on the walls and find out how many 1's there are in 
                the first letter of the code!
              </TaskDescription>
              
              <IntroText style={{ fontStyle: 'italic', fontSize: '13px' }}>
                Hint: the first letter is at the top left of each section!
              </IntroText>
            </CharacterIntro>

            <PuzzleVisualSection>
              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ 
                  background: '#4a6cf7', 
                  color: 'white', 
                  padding: '16px', 
                  borderRadius: '12px',
                  fontWeight: 'bold'
                }}>
                  Floor 1
                </div>
                <div style={{ 
                  background: '#4a6cf7', 
                  color: 'white', 
                  padding: '16px', 
                  borderRadius: '12px',
                  fontWeight: 'bold'
                }}>
                  Floor 2
                </div>
                <div style={{ 
                  background: '#4a6cf7', 
                  color: 'white', 
                  padding: '16px', 
                  borderRadius: '12px',
                  fontWeight: 'bold'
                }}>
                  Floor 3
                </div>
              </div>
            </PuzzleVisualSection>
          </>
        );

      case 'health':
        return (
          <>
            <CharacterIntro>
              <CharacterHeader>
                <CharacterAvatar>K</CharacterAvatar>
                <CharacterName>Koj:</CharacterName>
              </CharacterHeader>
              <IntroText>
                This is where you can get a health checkup and do your printing!
              </IntroText>
              
              <IntroText>
                Super handy for when you've got questions about your health! And if you 
                have a report due and need the printing to be perfect!
              </IntroText>
              
              <IntroText>
                Few know how much this cost! I made a puzzle to help you figure out the 
                prices! If I had known, I would have used these services earlier!
              </IntroText>
              
              <TaskDescription>
                The code is: A4 + Spiral Binding + Nurse consultation + condom!
                <br />
                Hint: Get rid of the decimal points
              </TaskDescription>
            </CharacterIntro>
          </>
        );

      default:
        return null;
    }
  };

  return (
    <PuzzleContainer>
      <Header>
        <BackButton onClick={handleGoBack} disabled={isLoading}>
          Back
        </BackButton>
      </Header>

      <MainContent>
        {renderPuzzleContent()}

        <AnswerSection>
          <AnswerDisplay>
            {answer || ''}
          </AnswerDisplay>

          <KeypadGrid>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(num => (
              <KeypadButton
                key={num}
                onClick={() => handleKeypadPress(num.toString())}
                disabled={isLoading}
              >
                {num}
              </KeypadButton>
            ))}
          </KeypadGrid>

          <SubmitButton
            onClick={handleSubmit}
            disabled={!answer.trim() || isLoading}
          >
            {isLoading ? 'submitting...' : 'submit'}
          </SubmitButton>

          {feedback && (
            <FeedbackMessage className={feedback.type}>
              <span className="material-icons-round">
                {feedback.type === 'success' ? 'check_circle' : 'error'}
              </span>
              {feedback.message}
            </FeedbackMessage>
          )}
        </AnswerSection>

        <NoteSection>
          <strong>Note:</strong> for the page put a sponsors logo and Koj on it! That way 
          people know its definitly the right page. Also find out the amount of 
          board games, and write on a piece of paper that says the number of 
          games, this is incase one is taken
        </NoteSection>

        <AdPlaceholder>
          Insert ad here
        </AdPlaceholder>
        
        <div style={{ 
          textAlign: 'center', 
          padding: '16px', 
          color: '#666', 
          fontSize: '14px',
          fontStyle: 'italic'
        }}>
          intro
        </div>
      </MainContent>
    </PuzzleContainer>
  );
};

export default CharacterPuzzleView;