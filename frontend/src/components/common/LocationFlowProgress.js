import React from 'react';
import styled from 'styled-components';
import { useGameStore } from '../../state/gameStore';
import { AdventureProgressIndicator } from './AdventureComponents';

const ProgressContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-medium);
  background: rgba(var(--color-parchment-cream-rgb), 0.95);
  border-radius: 20px;
  margin: var(--spacing-medium) 0;
  box-shadow: 0 4px 12px rgba(var(--color-weathered-bronze-rgb), 0.15);
  border: 1px solid rgba(var(--color-treasure-gold-rgb), 0.3);
`;

const LocationFlowProgress = () => {
  const { currentStep, currentLocationIndex, locations } = useGameStore();
  
  const steps = [
    { key: 'location_intro', label: 'Info' },
    { key: 'location_directions', label: 'Directions' },
    { key: 'location_task_intro', label: 'Task Intro' },
    { key: 'location_task', label: 'Challenge' },
    { key: 'location_ad', label: 'Ad' }
  ];
  
  const currentStepIndex = steps.findIndex(step => step.key === currentStep);
  
  if (currentStepIndex === -1) {
    return null; // Don't show progress for non-location steps
  }
  
  return (
    <ProgressContainer>
      <AdventureProgressIndicator
        current={currentStepIndex}
        total={steps.length}
        size={20}
        completionIcon="treasure_chest"
        showLabels={false}
        animated={true}
      />
    </ProgressContainer>
  );
};

export default LocationFlowProgress;