import React from 'react';
import styled, { keyframes } from 'styled-components';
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
const TaskIntroContainer = styled.div`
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

// Task Introduction Card
const TaskCard = styled.div`
  background: var(--color-neutral);
  border: 2px solid var(--color-supporting);
  border-radius: 16px;
  padding: 24px;
  animation: ${fadeInUp} 0.8s ease-out;
  box-shadow: 0 8px 24px rgba(205, 127, 50, 0.2);
`;

const TaskHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
`;

const TaskIcon = styled.div`
  width: 48px;
  height: 48px;
  background: #FFD700;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #1E3A8A;
  font-size: 24px;
`;

const TaskTitle = styled.h2`
  font-size: 20px;
  font-weight: bold;
  color: #1E3A8A;
  margin: 0;
`;



// Action Buttons
const ActionSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 20px;
`;

const StartTaskButton = styled.button`
  background: var(--color-primary);
  color: var(--color-secondary);
  border: none;
  border-radius: 12px;
  padding: 16px 24px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover:not(:disabled) {
    background: var(--color-secondary);
    color: var(--color-neutral);
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(80, 200, 120, 0.3);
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
  padding: 14px 24px;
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

// Info Note
const InfoNote = styled.div`
  background: #FFF8DC;
  border: 1px solid #FFD700;
  border-radius: 8px;
  padding: 12px;
  font-size: 12px;
  line-height: 1.3;
  color: #1E3A8A;
  text-align: center;
  margin: 16px 0;
`;

// Character Guidance Section
const CharacterGuidance = styled.div`
  background: #F5F5DC;
  border: 1px solid #CD7F32;
  border-radius: 8px;
  padding: 16px;
  margin: 16px 0;
  display: flex;
  align-items: flex-start;
  gap: 12px;
`;

const CharacterAvatar = styled.div`
  width: 40px;
  height: 40px;
  background: #FF6B35;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  font-size: 14px;
  flex-shrink: 0;
`;

const CharacterMessage = styled.div`
  flex: 1;
  
  .character-name {
    font-weight: bold;
    color: #1E3A8A;
    margin-bottom: 4px;
    font-size: 14px;
  }
  
  .character-text {
    font-size: 13px;
    line-height: 1.4;
    color: #C04000;
  }
`;

const LocationTaskIntroView = () => {
  const { 
    locations, 
    currentLocationIndex, 
    setCurrentStep,
    progressToTask,
    progressToAd,
    isLoading,
    tokensEarned,
    addTokens
  } = useGameStore();

  const currentLocation = locations[currentLocationIndex];
  const task = currentLocation?.task;

  const handleGoBack = () => {
    if (isLoading) return;
    setCurrentStep('location_directions');
  };

  const handleStartTask = () => {
    // Move to task following the required flow: task intro → task
    progressToTask();
  };

  const handleSkipTask = () => {
    const skipPenalty = 50;
    
    if (tokensEarned < skipPenalty) {
      // Show error - not enough tokens
      alert(`Not enough tokens to skip. You need ${skipPenalty} tokens but only have ${tokensEarned}.`);
      return;
    }
    
    // Deduct tokens and skip to ad following the required flow: task → ad → next location
    addTokens(-skipPenalty, `Skipped task at ${currentLocation.name}`);
    
    // Move to ad phase following the required flow
    progressToAd();
  };

  if (!currentLocation || !task) {
    return (
      <TaskIntroContainer>
        <MainContent>
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <p>Loading task information...</p>
          </div>
        </MainContent>
      </TaskIntroContainer>
    );
  }

  return (
    <TaskIntroContainer>

      <MainContent>
        <LocationFlowProgress />
        
        <TaskCard>
          <TaskHeader>
            <TaskIcon>
              🎯
            </TaskIcon>
            <TaskTitle>Location Challenge</TaskTitle>
          </TaskHeader>

          <CharacterGuidance>
            <CharacterAvatar>
              {(currentLocation.character || 'Koj').charAt(0)}
            </CharacterAvatar>
            <CharacterMessage>
              <div className="character-name">
                {currentLocation.character || 'Koj'}:
              </div>
              <div className="character-text">
                {task.introduction}
              </div>
            </CharacterMessage>
          </CharacterGuidance>

          <ActionSection>
            <StartTaskButton 
              onClick={handleStartTask}
              disabled={isLoading}
            >
              🚀 Start Challenge
            </StartTaskButton>
            
            <SkipButton 
              onClick={handleSkipTask}
              disabled={isLoading || tokensEarned < 50}
            >
              ⏭️ Skip Task (-50 tokens)
            </SkipButton>
          </ActionSection>
        </TaskCard>
      </MainContent>
    </TaskIntroContainer>
  );
};

export default LocationTaskIntroView;