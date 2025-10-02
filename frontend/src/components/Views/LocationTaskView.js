import React, { useState } from 'react';
import styled, { keyframes } from 'styled-components';
import Keypad from '../common/Keypad';
import LocationFlowProgress from '../common/LocationFlowProgress';
import { useGameStore } from '../../state/gameStore';
import BackButton from '../common/BackButton';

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



// Main Container
const TaskContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #F5F5DC 0%, #E6E6DC 100%);
  background-image: url("/assets/images/background/SolvingPuzzleView.png");
  display: flex;
  flex-direction: column;
  position: relative;
`;

// Header
const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: transparent;
`;


const ProgressIndicator = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #C04000;
  font-weight: 500;
`;

// Main Content
const MainContent = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 20px;
  gap: 20px;
`;

// Task Question Card
const QuestionCard = styled.div`
  background: var(--color-neutral);
  border: 2px solid var(--color-supporting);
  border-radius: 16px;
  padding: 24px;
  animation: ${fadeInUp} 0.8s ease-out;
  box-shadow: 0 8px 24px rgba(205, 127, 50, 0.2);
`;

const QuestionHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
`;

const QuestionIcon = styled.div`
  width: 40px;
  height: 40px;
  background: #FFD700;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #1E3A8A;
  font-size: 20px;
`;

const QuestionTitle = styled.h3`
  font-size: 16px;
  font-weight: bold;
  color: #1E3A8A;
  margin: 0;
`;

const QuestionText = styled.div`
  background: #FFF8DC;
  border: 2px solid #FFD700;
  border-radius: 8px;
  padding: 16px;
  font-size: 15px;
  font-weight: 600;
  color: #1E3A8A;
  text-align: center;
  margin-bottom: 16px;
`;

// Answer Section
const AnswerSection = styled.div`
  background: var(--color-neutral);
  border: 2px solid var(--color-supporting);
  border-radius: 16px;
  padding: 24px;
  animation: ${fadeInUp} 0.8s ease-out 0.2s both;
  box-shadow: 0 8px 24px rgba(205, 127, 50, 0.2);
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  
  @media (max-width: 768px) {
    padding: 20px;
  }
  
  @media (max-width: 480px) {
    padding: 16px;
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
  width: 100%;
  
  &.success {
    background: rgba(80, 200, 120, 0.15);
    border: 1px solid #50C878;
    color: #50C878;
  }
  
  &.error {
    background: rgba(255, 107, 53, 0.15);
    border: 1px solid #FF6B35;
    color: #FF6B35;
  }
  
  &.info {
    background: rgba(30, 58, 138, 0.15);
    border: 1px solid #1E3A8A;
    color: #1E3A8A;
  }
  
  .icon {
    font-size: 1.25rem;
  }
`;

// Help Section
const HelpSection = styled.div`
  background: #F5F5DC;
  border: 1px solid #CD7F32;
  border-radius: 12px;
  padding: 16px;
  margin-top: 16px;
  width: 100%;
`;

const HelpTitle = styled.h4`
  font-size: 14px;
  font-weight: bold;
  color: #1E3A8A;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const HelpButton = styled.button`
  background: #FF6B35;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 8px 16px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-right: 8px;
  margin-bottom: 8px;
  
  &:hover:not(:disabled) {
    background: #E55A2B;
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const SkipButton = styled.button`
  background: transparent;
  color: #CD7F32;
  border: 2px solid #CD7F32;
  border-radius: 12px;
  padding: 12px 20px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover:not(:disabled) {
    background: #CD7F32;
    color: white;
    transform: translateY(-1px);
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const LocationTaskView = () => {
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [attempts, setAttempts] = useState(0);
  const [hintsShown, setHintsShown] = useState(0);

  
  const { 
    locations, 
    currentLocationIndex, 
    setCurrentStep,
    completeLocationTask,
    isLoading,
    tokensEarned,
    addTokens,
    puzzleAttempts
  } = useGameStore();

  const currentLocation = locations[currentLocationIndex];
  const task = currentLocation?.task;
  const maxAttempts = 3;
  const hintPenalty = 5; // Token penalty per hint

  const handleGoBack = () => {
    if (isLoading) return;
    setCurrentStep('location_task_intro');
  };

  const handleSubmit = (submittedValue) => {
    const userAnswer = submittedValue ? submittedValue.toString().trim() : answer.toString().trim();
    if (!userAnswer || isLoading) return;

    const correctAnswer = task?.answer ? task.answer.toString().trim() : '';
    const isCorrect = correctAnswer && userAnswer.toLowerCase() === correctAnswer.toLowerCase();
    
    setAttempts(prev => prev + 1);

    if (isCorrect) {
      // Correct answer - token rewards handled by completeLocationTask (20 tokens first try, 10 tokens later tries)
      const tokensEarned = (attempts + puzzleAttempts) === 0 ? 20 : 10;
      
      setFeedback({
        type: 'success',
        message: `Correct! Well done! (+${tokensEarned} tokens)`
      });

      // Complete the location task and move to ad following the required flow: task → ad → next location
      setTimeout(() => {
        completeLocationTask(true, tokensEarned);
      }, 2000);
      
    } else {
      // Incorrect answer
      
      if (attempts + 1 >= maxAttempts) {
        setFeedback({
          type: 'error',
          message: `Incorrect. Maximum attempts reached. Moving to advertisement.`
        });
        
        // Complete the location task (failed) and move to ad following the required flow: task → ad → next location
        setTimeout(() => {
          completeLocationTask(false, 0);
        }, 2000);
      } else {
        setFeedback({
          type: 'error',
          message: `Incorrect answer. ${maxAttempts - (attempts + 1)} attempts remaining.`
        });
      }
      
      setAnswer('');
    }
  };

  const handleShowNextHint = () => {
    if (!task.hints || hintsShown >= task.hints.length) return;
    
    // Progressive token penalty for hints
    if (tokensEarned < hintPenalty) {
      setFeedback({
        type: 'error',
        message: `Not enough tokens for hint. You need ${hintPenalty} tokens but only have ${tokensEarned}.`
      });
      return;
    }
    
    addTokens(-hintPenalty, `Used hint at ${currentLocation.name}`);
    setHintsShown(prev => prev + 1);
    
    setFeedback({
      type: 'info',
      message: `Hint revealed! (-${hintPenalty} tokens)`
    });
  };

  const handleSkipTask = () => {
    const skipPenalty = 50;
    
    if (tokensEarned < skipPenalty) {
      setFeedback({
        type: 'error',
        message: `Not enough tokens to skip. You need ${skipPenalty} tokens but only have ${tokensEarned}.`
      });
      return;
    }
    
    setFeedback({
      type: 'info',
      message: `Task skipped! (-${skipPenalty} tokens)`
    });
    
    // Complete the location task (skipped) and move to ad following the required flow: task → ad → next location
    setTimeout(() => {
      completeLocationTask(false, -skipPenalty);
    }, 2000);
  };

  // Debug logging
  console.log('LocationTaskView Debug:', {
    currentLocationIndex,
    locationsLength: locations?.length,
    currentLocation,
    hasTask: !!currentLocation?.task,
    task
  });

  if (!currentLocation || !task) {
    return (
      <TaskContainer>
        <MainContent>
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <p>Loading task information...</p>
            {process.env.NODE_ENV === 'development' && (
              <div style={{ marginTop: '20px', fontSize: '12px', color: '#666' }}>
                <p>Debug Info:</p>
                <p>Current Location Index: {currentLocationIndex}</p>
                <p>Locations Length: {locations?.length || 0}</p>
                <p>Current Location: {currentLocation ? 'Found' : 'Not Found'}</p>
                <p>Has Task: {currentLocation?.task ? 'Yes' : 'No'}</p>
                {currentLocation && (
                  <div>
                    <p>Location Name: {currentLocation.name}</p>
                    <p>Location Type: {currentLocation.type}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </MainContent>
      </TaskContainer>
    );
  }

  // Additional safety check for task properties
  if (!task.question || !task.answer) {
    return (
      <TaskContainer>
        <MainContent>
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <p>Task data is incomplete. Please try again.</p>
            <button onClick={handleGoBack} style={{ marginTop: '20px', padding: '10px 20px' }}>
              Go Back
            </button>
          </div>
        </MainContent>
      </TaskContainer>
    );
  }

  return (
    <TaskContainer>
      <MainContent>
        <LocationFlowProgress />
        
        <QuestionCard>
          <QuestionHeader>
            <QuestionIcon>🎯</QuestionIcon>
            <QuestionTitle>Your Challenge</QuestionTitle>
          </QuestionHeader>
          
          <QuestionText>
            {task?.question || 'Loading question...'}
          </QuestionText>
        </QuestionCard>

        <AnswerSection>
          <div style={{ 
            width: '100%', 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center',
            marginBottom: '16px'
          }}>
            <Keypad 
              value={answer}
              onChange={setAnswer}
              onSubmit={handleSubmit}
              disabled={isLoading || attempts >= maxAttempts}
              maxLength={10}
              minValue={0}
              maxValue={999999}
              placeholder="Your answer"
              helperText="Use the keypad to enter your answer"
            />
          </div>

          {feedback && (
            <FeedbackMessage className={feedback.type}>
              <span className="icon">
                {feedback.type === 'success' ? '✅' : 
                 feedback.type === 'error' ? '❌' : 'ℹ️'}
              </span>
              {feedback.message}
            </FeedbackMessage>
          )}

          <HelpSection>
            <HelpTitle>
              🆘 Need Help?
            </HelpTitle>
            
            {task.hints && hintsShown < task.hints.length && (
              <HelpButton 
                onClick={handleShowNextHint}
                disabled={isLoading || tokensEarned < hintPenalty}
              >
                💡 Show Next Hint (-{hintPenalty} tokens)
              </HelpButton>
            )}
            
            {task.hints && hintsShown > 0 && (
              <div style={{ marginBottom: '12px' }}>
                <div style={{ fontSize: '12px', fontWeight: 'bold', marginBottom: '8px', color: '#666' }}>
                  Hints Used ({hintsShown}/{task.hints.length}):
                </div>
                {task.hints.slice(0, hintsShown).map((hint, index) => (
                  <div key={index} style={{ 
                    fontSize: '13px', 
                    color: '#666', 
                    marginBottom: '4px',
                    padding: '4px 8px',
                    background: '#f8f9fa',
                    borderRadius: '4px',
                    border: '1px solid #e9ecef'
                  }}>
                    💡 {hint}
                  </div>
                ))}
              </div>
            )}
            
            {task.hints && hintsShown >= task.hints.length && (
              <div style={{ fontSize: '12px', color: '#666', marginBottom: '12px', fontStyle: 'italic' }}>
                All hints used!
              </div>
            )}
            
            <SkipButton 
              onClick={handleSkipTask}
              disabled={isLoading || tokensEarned < 50}
            >
              ⏭️ Skip Task (-50 tokens)
            </SkipButton>
          </HelpSection>
        </AnswerSection>
      </MainContent>
    </TaskContainer>
  );
};

export default LocationTaskView;