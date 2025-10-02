import React, { useEffect } from 'react';
import styled, { keyframes } from 'styled-components';
import { useGameStore } from '../../state/gameStore';
import TouchOptimizedButton from '../common/TouchOptimizedButton';
import { Container, Center, Stack } from '../common/ResponsiveLayout';
import { useOutdoorOptimization } from '../../hooks/useOutdoorOptimization';
import { getTypographyClass, createTypographyStyles } from '../../utils/designSystem';

// Success animation with treasure theme
const treasureBurst = keyframes`
  0% { 
    transform: scale(0.8) rotate(-5deg); 
    opacity: 0;
    box-shadow: 0 0 0 0 rgba(var(--color-primary-rgb), 0.7);
  }
  50% { 
    transform: scale(1.15) rotate(2deg); 
    opacity: 1;
    box-shadow: 0 0 0 20px rgba(var(--color-primary-rgb), 0.3);
  }
  100% { 
    transform: scale(1) rotate(0deg); 
    opacity: 1;
    box-shadow: 0 0 0 40px rgba(var(--color-primary-rgb), 0);
  }
`;

const treasureGlow = keyframes`
  0%, 100% { 
    box-shadow: 0 0 20px rgba(var(--color-primary-rgb), 0.4);
    filter: brightness(1);
  }
  50% { 
    box-shadow: 0 0 40px rgba(var(--color-primary-rgb), 0.8);
    filter: brightness(1.2);
  }
`;

const fadeInUp = keyframes`
  from { 
    opacity: 0; 
    transform: translateY(30px) scale(0.95); 
  }
  to { 
    opacity: 1; 
    transform: translateY(0) scale(1); 
  }
`;

const floatingTreasure = keyframes`
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  25% { transform: translateY(-8px) rotate(2deg); }
  50% { transform: translateY(-4px) rotate(-1deg); }
  75% { transform: translateY(-12px) rotate(3deg); }
`;

// Container with treasure hunt theme - now responsive and touch-optimized
const SuccessContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: var(--spacing-large);
  background: linear-gradient(135deg, var(--color-accent) 0%, #2ECC71 50%, var(--color-primary) 100%);
  background-image: 
    url("/assets/images/background/CelebrationView.png"),
    radial-gradient(circle at 20% 80%, rgba(var(--color-primary-rgb), 0.1) 0%, transparent 50%),
    radial-gradient(circle at 80% 20%, rgba(var(--color-secondary-rgb), 0.1) 0%, transparent 50%);
  background-size: cover, 100% 100%, 100% 100%;
  background-position: center, center, center;
  color: var(--color-neutral);
  text-align: center;
  transition: all 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  position: relative;
  overflow: hidden;
  
  /* Touch-optimized spacing */
  touch-action: manipulation;
  user-select: none;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(45deg, 
      transparent 30%, 
      rgba(var(--color-primary-rgb), 0.1) 50%, 
      transparent 70%);
    animation: ${treasureGlow} 3s ease-in-out infinite;
    pointer-events: none;
  }
  
  &.transitioning {
    background: linear-gradient(135deg, var(--color-tertiary) 0%, #2980B9 50%, var(--color-supporting) 100%);
    transform: scale(0.95);
    opacity: 0.9;
  }
  
  /* Mobile-first responsive design */
  @media (max-width: 768px) {
    padding: var(--spacing-medium);
    min-height: 100vh;
  }
  
  /* Mobile landscape optimization */
  @media (max-width: 768px) and (orientation: landscape) {
    padding: var(--spacing-small);
    min-height: 100vh;
    overflow-y: auto;
  }
  
  /* Outdoor visibility enhancements */
  .outdoor-high-contrast & {
    background: linear-gradient(135deg, #ffffff 0%, #f8f8f8 50%, #ffffff 100%);
    color: #000000;
  }
  
  .outdoor-enhanced-shadows & {
    text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.8);
  }
`;

// Treasure Success Icon
const SuccessIcon = styled.div`
  font-size: 100px;
  margin-bottom: var(--spacing-large);
  animation: ${treasureBurst} 1s ease-out, ${floatingTreasure} 4s ease-in-out 1s infinite;
  position: relative;
  z-index: 2;
  
  &::before {
    content: '💰';
  }
  
  &::after {
    content: '✨';
    position: absolute;
    top: -10px;
    right: -10px;
    font-size: 40px;
    animation: ${floatingTreasure} 3s ease-in-out 0.5s infinite reverse;
  }
  
  @media (max-width: 768px) {
    font-size: 80px;
    margin-bottom: var(--spacing-medium);
  }
`;

// Enhanced Success Message Card with treasure theme - now touch-optimized
const SuccessCard = styled.div`
  background: var(--color-neutral);
  background-image: 
    radial-gradient(circle at 25% 25%, rgba(var(--color-primary-rgb), 0.05) 0%, transparent 50%),
    radial-gradient(circle at 75% 75%, rgba(var(--color-secondary-rgb), 0.05) 0%, transparent 50%);
  backdrop-filter: blur(15px);
  border-radius: var(--border-radius-extra-large);
  border: 3px solid var(--color-supporting);
  padding: var(--spacing-huge) var(--spacing-extra-large);
  max-width: 450px;
  width: 100%;
  box-shadow: 
    var(--elevation-4),
    0 0 30px rgba(var(--color-primary-rgb), 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
  animation: ${fadeInUp} 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94) 0.3s both;
  color: var(--color-surface);
  position: relative;
  overflow: hidden;
  
  /* Touch-friendly spacing */
  margin: var(--touch-spacing-minimum);
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: linear-gradient(90deg, 
      var(--color-primary), 
      var(--color-secondary), 
      var(--color-accent), 
      var(--color-primary));
    border-radius: var(--border-radius-extra-large) var(--border-radius-extra-large) 0 0;
  }
  
  /* Mobile-first responsive design */
  @media (max-width: 768px) {
    padding: var(--spacing-extra-large) var(--spacing-large);
    border-radius: var(--border-radius-large);
    margin: var(--spacing-small);
    max-width: calc(100vw - var(--spacing-large));
  }
  
  /* Mobile landscape optimization */
  @media (max-width: 768px) and (orientation: landscape) {
    padding: var(--spacing-large) var(--spacing-medium);
    max-width: calc(100vw - var(--spacing-medium));
  }
  
  /* Outdoor visibility enhancements */
  .outdoor-high-contrast & {
    background: #ffffff;
    border: 4px solid #000000;
    box-shadow: 0 8px 16px rgba(0, 0, 0, 0.8);
  }
  
  .outdoor-enhanced-shadows & {
    box-shadow: 
      var(--elevation-4),
      0 0 30px rgba(var(--color-primary-rgb), 0.3),
      0 8px 16px rgba(0, 0, 0, 0.8);
  }
`;

const SuccessTitle = styled.h2`
  ${() => createTypographyStyles('primary', {
    margin: '0 0 var(--spacing-medium) 0',
    color: 'var(--color-accent)',
    textTransform: 'uppercase',
    letterSpacing: '1.5px',
    textShadow: '2px 2px 4px rgba(0, 0, 0, 0.1)'
  })}
  position: relative;
  
  &::after {
    content: '';
    position: absolute;
    bottom: -4px;
    left: 50%;
    transform: translateX(-50%);
    width: 60px;
    height: 3px;
    background: linear-gradient(90deg, var(--color-primary), var(--color-secondary));
    border-radius: 2px;
  }
`;

const SuccessMessage = styled.p`
  ${() => createTypographyStyles('body', {
    margin: '0 0 var(--spacing-large) 0',
    fontWeight: '500'
  })}
`;

const TokenReward = styled.div`
  background: linear-gradient(135deg, var(--color-primary) 0%, #F4D03F 100%);
  color: var(--color-surface);
  padding: var(--spacing-large) var(--spacing-large);
  border-radius: var(--border-radius-large);
  border: 2px solid var(--color-supporting);
  ${() => createTypographyStyles('cta', {
    fontSize: 'calc(var(--typography-cta-size) * 1.25)',
    fontWeight: '700'
  })}
  margin: var(--spacing-large) 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-medium);
  box-shadow: 
    var(--elevation-2),
    0 0 20px rgba(var(--color-primary-rgb), 0.4);
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.2);
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '🏆';
    font-size: 28px;
    animation: ${floatingTreasure} 2s ease-in-out infinite;
  }
  
  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, 
      transparent, 
      rgba(255, 255, 255, 0.3), 
      transparent);
    animation: shimmer 2s ease-in-out infinite;
  }
  
  @media (max-width: 768px) {
    padding: var(--spacing-medium) var(--spacing-large);
  }
`;

const shimmer = keyframes`
  0% { left: -100%; }
  100% { left: 100%; }
`;

const NextStepMessage = styled.div`
  ${() => createTypographyStyles('body', {
    fontStyle: 'italic',
    marginTop: 'var(--spacing-large)'
  })}
  padding: var(--spacing-large) var(--spacing-large);
  background: rgba(var(--color-tertiary-rgb), 0.1);
  border-radius: var(--border-radius-medium);
  border: 2px solid rgba(var(--color-tertiary-rgb), 0.2);
  border-left: 4px solid var(--color-tertiary);
  position: relative;
  
  &::before {
    content: '🗺️';
    position: absolute;
    top: -8px;
    left: var(--spacing-medium);
    background: var(--color-neutral);
    padding: var(--spacing-xs) var(--spacing-small);
    border-radius: var(--border-radius-small);
    font-size: 16px;
  }
  
  @media (max-width: 768px) {
    padding: var(--spacing-medium) var(--spacing-large);
  }
`;

const TransitionProgress = styled.div`
  margin-top: var(--spacing-medium);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-medium);
  ${() => createTypographyStyles('supporting', {
    fontWeight: '600'
  })}
`;

const ProgressDot = styled.div.withConfig({
  shouldForwardProp: (prop) => prop !== 'active'
})`
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: ${props => props.active ? 'var(--color-tertiary)' : 'rgba(var(--color-supporting-rgb), 0.4)'};
  border: 2px solid ${props => props.active ? 'var(--color-primary)' : 'rgba(var(--color-supporting-rgb), 0.6)'};
  transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  transform: ${props => props.active ? 'scale(1.2)' : 'scale(1)'};
  box-shadow: ${props => props.active ? `0 0 8px rgba(var(--color-primary-rgb), 0.5)` : 'none'};
`;

const CountdownTimer = styled.div`
  ${() => createTypographyStyles('cta', {
    color: 'var(--color-secondary)',
    marginTop: 'var(--spacing-medium)',
    textShadow: '1px 1px 2px rgba(0, 0, 0, 0.1)'
  })}
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-small);
  
  &::before {
    content: '⏰';
    font-size: 24px;
    animation: ${floatingTreasure} 1.5s ease-in-out infinite;
  }
`;

const TaskSuccessView = () => {
  const { 
    currentStep, 
    progressToAd,
    getCurrentLocationData,
    tokensEarned,
    currentLocationIndex,
    locations
  } = useGameStore();

  const [countdown, setCountdown] = React.useState(3);
  const [showTransition, setShowTransition] = React.useState(false);

  const currentLocation = getCurrentLocationData();
  
  // Use outdoor optimization for better visibility
  const { shouldUseHighContrast, shouldUseLargeText } = useOutdoorOptimization();

  useEffect(() => {
    // Start countdown immediately
    const countdownInterval = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(countdownInterval);
          setShowTransition(true);
          // Progress to ad after countdown
          setTimeout(() => {
            progressToAd();
          }, 500);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(countdownInterval);
  }, [progressToAd]);

  if (currentStep !== 'task_success') {
    return null;
  }

  // Get the completion message from the current location's task
  const completionMessage = currentLocation?.task?.completion_message || 
    "Excellent work! You've successfully completed this challenge.";

  return (
    <SuccessContainer 
      className={showTransition ? 'transitioning' : ''}
      role="main"
      aria-live="polite"
      aria-labelledby="success-title"
      aria-describedby="success-message"
    >
      <Container size="narrow">
        <Center vertical horizontal>
          <Stack direction="vertical" spacing={6} align="center">
            <SuccessIcon role="img" aria-label="Success celebration with treasure and sparkles" />
            
            <SuccessCard>
              <Stack direction="vertical" spacing={4} align="center">
                <SuccessTitle 
                  id="success-title" 
                  className={getTypographyClass('primary')}
                >
                  Task Complete!
                </SuccessTitle>
                
                <SuccessMessage 
                  id="success-message"
                  className={getTypographyClass('body')}
                >
                  {completionMessage}
                </SuccessMessage>
                
                <TokenReward 
                  role="status" 
                  aria-label="Reward earned: 20 tokens"
                  className={getTypographyClass('cta')}
                >
                  +20 Tokens Earned!
                </TokenReward>
                
                <NextStepMessage 
                  className={getTypographyClass('body')}
                  role="status"
                  aria-live="polite"
                >
                  {showTransition ? (
                    <Stack direction="vertical" spacing={3} align="center">
                      <span>🎯 Transitioning to campus services advertisement...</span>
                      <TransitionProgress role="progressbar" aria-label="Transition progress">
                        <span className={getTypographyClass('supporting')}>Task Complete</span>
                        <ProgressDot active aria-label="Step 1 complete" />
                        <ProgressDot active aria-label="Step 2 complete" />
                        <ProgressDot active aria-label="Step 3 complete" />
                        <span className={getTypographyClass('supporting')}>Advertisement</span>
                      </TransitionProgress>
                    </Stack>
                  ) : (
                    <Stack direction="vertical" spacing={3} align="center">
                      <span>🎯 Get ready for a special campus service advertisement!</span>
                      <CountdownTimer 
                        className={getTypographyClass('cta')}
                        role="timer"
                        aria-label={`Countdown: ${countdown} seconds remaining`}
                      >
                        {countdown}s
                      </CountdownTimer>
                      <TransitionProgress role="progressbar" aria-label="Transition progress">
                        <span className={getTypographyClass('supporting')}>Task Complete</span>
                        <ProgressDot active aria-label="Step 1 complete" />
                        <ProgressDot active={countdown <= 2} aria-label={countdown <= 2 ? "Step 2 complete" : "Step 2 pending"} />
                        <ProgressDot active={countdown <= 1} aria-label={countdown <= 1 ? "Step 3 complete" : "Step 3 pending"} />
                        <span className={getTypographyClass('supporting')}>Advertisement</span>
                      </TransitionProgress>
                    </Stack>
                  )}
                </NextStepMessage>
              </Stack>
            </SuccessCard>
          </Stack>
        </Center>
      </Container>
    </SuccessContainer>
  );
};

export default TaskSuccessView;