import React from 'react';
import styled, { keyframes } from 'styled-components';
import { EnhancedButton, AdventureCard } from '../common/AdventureComponents';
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

const gentleFloat = keyframes`
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-8px); }
`;

// Main Container
const InstructionContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, var(--color-neutral) 0%, rgba(var(--color-primary-rgb), 0.1) 100%);
  background-image: url('/assets/images/background/parchment-texture.png');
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

const InstructionCard = styled.div`
  background: var(--color-neutral);
  backdrop-filter: blur(10px);
  border-radius: 28px;
  padding: 40px 32px;
  max-width: 500px;
  width: 100%;
  box-shadow: var(--elevation-3);
  border: 2px solid var(--color-supporting);
  animation: ${fadeInUp} 0.8s ease-out;
  text-align: center;
  margin-top: 20px;
  position: relative;
  
  @media (max-width: 768px) {
    padding: 32px 24px;
    border-radius: 24px;
    margin: 16px 16px 0;
    max-width: none;
  }
  
  @media (max-width: 480px) {
    padding: 28px 20px;
    border-radius: 20px;
    margin: 12px 16px 0;
  }
`;

const TreasureIcon = styled.div`
  width: 100px;
  height: 100px;
  background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-secondary) 100%);
  border-radius: 50%;
  margin: 0 auto 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: ${gentleFloat} 3s ease-in-out infinite;
  box-shadow: var(--elevation-2);
  border: 3px solid var(--color-supporting);
  
  .material-icons-round {
    font-size: 3rem;
    color: var(--color-surface);
  }
  
  @media (max-width: 768px) {
    width: 80px;
    height: 80px;
    margin-bottom: 20px;
    
    .material-icons-round {
      font-size: 2.5rem;
    }
  }
  
  @media (max-width: 480px) {
    width: 70px;
    height: 70px;
    margin-bottom: 16px;
    
    .material-icons-round {
      font-size: 2rem;
    }
  }
`;

const Title = styled.h1`
  /* Primary Headlines - Bold 28-32px, Deep Ocean Blue */
  font-size: var(--typography-primary-headline-size);
  font-weight: var(--typography-primary-headline-weight);
  color: var(--typography-primary-headline-color);
  line-height: var(--typography-primary-headline-line-height);
  letter-spacing: var(--typography-primary-headline-letter-spacing);
  font-family: var(--font-family-primary-heading);
  margin: 0 0 var(--spacing-medium) 0;
  text-shadow: 0 2px 4px rgba(var(--color-surface-rgb), 0.1);
`;

const Subtitle = styled.h2`
  /* Secondary Headlines - Semi-bold 22-24px, Adventure Orange */
  font-size: var(--typography-secondary-headline-size);
  font-weight: var(--typography-secondary-headline-weight);
  color: var(--typography-secondary-headline-color);
  line-height: var(--typography-secondary-headline-line-height);
  letter-spacing: var(--typography-secondary-headline-letter-spacing);
  font-family: var(--font-family-secondary-heading);
  margin: 0 0 var(--spacing-large) 0;
  
  @media (max-width: 480px) {
    font-size: 1rem;
    margin-bottom: 20px;
  }
`;

const InstructionList = styled.div`
  text-align: left;
  margin: 32px 0;
  
  @media (max-width: 480px) {
    margin: 24px 0;
  }
`;

const InstructionItem = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 20px;
  padding: 16px;
  background: rgba(var(--color-primary-rgb), 0.05);
  border-radius: var(--border-radius-medium);
  border-left: 4px solid var(--color-primary);
  
  &:last-child {
    margin-bottom: 0;
  }
  
  @media (max-width: 480px) {
    gap: 12px;
    padding: 12px;
    margin-bottom: 16px;
  }
`;

const StepNumber = styled.div`
  width: 32px;
  height: 32px;
  background: var(--color-primary);
  color: var(--color-surface);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-family-primary-heading);
  font-weight: 700;
  font-size: 1rem;
  flex-shrink: 0;
  
  @media (max-width: 480px) {
    width: 28px;
    height: 28px;
    font-size: 0.875rem;
  }
`;

const StepText = styled.p`
  /* Body Text - Regular 16-18px, Rich Mahogany */
  font-size: var(--typography-body-size);
  font-weight: var(--typography-body-weight);
  color: var(--typography-body-color);
  line-height: var(--typography-body-line-height);
  letter-spacing: var(--typography-body-letter-spacing);
  font-family: var(--font-family-body);
  margin: 0;
`;

const AdPlaceholder = styled.div`
  width: 100%;
  height: 80px;
  background: linear-gradient(45deg, #f0f0f0 25%, transparent 25%), 
              linear-gradient(-45deg, #f0f0f0 25%, transparent 25%), 
              linear-gradient(45deg, transparent 75%, #f0f0f0 75%), 
              linear-gradient(-45deg, transparent 75%, #f0f0f0 75%);
  background-size: 20px 20px;
  background-position: 0 0, 0 10px, 10px -10px, -10px 0px;
  border: 2px dashed var(--color-supporting);
  border-radius: var(--border-radius-medium);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 24px 0;
  color: var(--color-supporting);
  font-family: var(--font-family-secondary-heading);
  font-weight: 600;
  font-size: var(--font-body-small);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  
  @media (max-width: 480px) {
    height: 60px;
    margin: 16px 0;
    font-size: 0.75rem;
  }
`;

const ActionButtonContainer = styled.div`
  margin-top: var(--spacing-extra-large);
  width: 100%;
`;

const InstructionView = () => {
    const { setCurrentStep } = useGameStore();

    const handleStartGame = () => {
        setCurrentStep('next_destination');
    };

    const instructions = [
        {
            number: 1,
            text: "Visit each location marked on your treasure map and explore the historical sites."
        },
        {
            number: 2,
            text: "At each location, you'll learn about important campus facilities and services."
        },
        {
            number: 3,
            text: "Use the keypad to enter your answers and earn treasure tokens for correct responses."
        },
        {
            number: 4,
            text: "Complete all locations to finish your treasure hunt and claim your final reward!"
        }
    ];

    return (
        <InstructionContainer>
            <MainContent>
                <InstructionCard>
                    <TreasureIcon>
                        <span className="material-icons-round">explore</span>
                    </TreasureIcon>

                    <Title>TU Dublin Tallaght</Title>
                    <Subtitle>Student Orientation Adventure</Subtitle>

                    <InstructionList>
                        {instructions.map((instruction) => (
                            <InstructionItem key={instruction.number}>
                                <StepNumber>{instruction.number}</StepNumber>
                                <StepText>{instruction.text}</StepText>
                            </InstructionItem>
                        ))}
                    </InstructionList>

                    <AdPlaceholder>
                        Advertisement Space
                    </AdPlaceholder>

                    <ActionButtonContainer>
                        <EnhancedButton
                            variant="primary"
                            size="large"
                            onClick={handleStartGame}
                            icon={<span className="material-icons-round">arrow_forward</span>}
                            style={{ width: "100%" }}
                            hapticFeedback={true}
                        >
                            Begin Adventure
                        </EnhancedButton>
                    </ActionButtonContainer>
                </InstructionCard>
            </MainContent>
        </InstructionContainer>
    );
};

export default InstructionView;