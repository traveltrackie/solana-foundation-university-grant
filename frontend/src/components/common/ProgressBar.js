import React from 'react';
import styled from 'styled-components';

const ProgressContainer = styled.div`
  width: 100%;
  margin: 16px 0;
`;

const ProgressLabel = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-family: 'Noto Sans', sans-serif;
  font-size: 14px;
  color: #8B4513;
`;

const ProgressTitle = styled.span`
  font-weight: 500;
`;

const ProgressValue = styled.span`
  font-weight: 600;
  color: #C17817;
`;

const ProgressTrack = styled.div`
  width: 100%;
  height: ${({ height }) => height || '8px'};
  background: rgba(193, 120, 23, 0.1);
  border-radius: ${({ height }) => (parseInt(height) || 8) / 2}px;
  overflow: hidden;
  position: relative;
`;

const ProgressFill = styled.div`
  height: 100%;
  background: ${({ variant }) => {
    switch (variant) {
      case 'success':
        return 'linear-gradient(90deg, #28A745 0%, #20C997 100%)';
      case 'warning':
        return 'linear-gradient(90deg, #FFC107 0%, #E0A800 100%)';
      case 'danger':
        return 'linear-gradient(90deg, #DC3545 0%, #C82333 100%)';
      default:
        return 'linear-gradient(90deg, #C17817 0%, #E6A953 100%)';
    }
  }};
  width: ${({ percentage }) => Math.min(Math.max(percentage, 0), 100)}%;
  transition: width 0.5s ease;
  border-radius: inherit;
  position: relative;
  
  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(
      90deg, 
      transparent 0%, 
      rgba(255, 255, 255, 0.3) 50%, 
      transparent 100%
    );
    animation: shimmer 2s infinite;
  }

  @keyframes shimmer {
    0% {
      transform: translateX(-100%);
    }
    100% {
      transform: translateX(100%);
    }
  }
`;

const StepsContainer = styled.div`
  display: flex;
  justify-content: space-between;
  margin-top: 12px;
  gap: 8px;
`;

const Step = styled.div`
  flex: 1;
  height: 4px;
  background: ${({ completed, current }) => {
    if (completed) return '#C17817';
    if (current) return 'linear-gradient(90deg, #C17817 50%, rgba(193, 120, 23, 0.2) 50%)';
    return 'rgba(193, 120, 23, 0.2)';
  }};
  border-radius: 2px;
  transition: background 0.3s ease;
`;

const ProgressBar = ({ 
  value = 0,
  max = 100,
  variant = 'default',
  height = '8px',
  showLabel = true,
  showValue = true,
  title,
  steps,
  currentStep,
  className
}) => {
  const percentage = max > 0 ? (value / max) * 100 : 0;
  const displayValue = `${Math.round(percentage)}%`;

  if (steps) {
    return (
      <ProgressContainer className={className}>
        {showLabel && (
          <ProgressLabel>
            <ProgressTitle>{title || 'Progress'}</ProgressTitle>
            {showValue && (
              <ProgressValue>
                {currentStep !== undefined ? `${currentStep + 1}/${steps}` : displayValue}
              </ProgressValue>
            )}
          </ProgressLabel>
        )}
        <StepsContainer>
          {Array.from({ length: steps }, (_, index) => (
            <Step
              key={index}
              completed={currentStep !== undefined && index < currentStep}
              current={currentStep !== undefined && index === currentStep}
            />
          ))}
        </StepsContainer>
      </ProgressContainer>
    );
  }

  return (
    <ProgressContainer className={className}>
      {showLabel && (
        <ProgressLabel>
          <ProgressTitle>{title || 'Progress'}</ProgressTitle>
          {showValue && <ProgressValue>{displayValue}</ProgressValue>}
        </ProgressLabel>
      )}
      <ProgressTrack height={height}>
        <ProgressFill 
          percentage={percentage} 
          variant={variant}
        />
      </ProgressTrack>
    </ProgressContainer>
  );
};

export default ProgressBar;