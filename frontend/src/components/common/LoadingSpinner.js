import React from 'react';
import styled from 'styled-components';
import { safeKeyframes, safeAnimation } from '../../utils/safeAnimations';

const spin = safeKeyframes`
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
`;

const pulse = safeKeyframes`
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
`;

const SpinnerContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 20px;

  ${({ $fullScreen }) => $fullScreen && `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(255, 255, 255, 0.9);
    z-index: 9999;
  `}

  ${({ $overlay }) => $overlay && `
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(255, 255, 255, 0.8);
    z-index: 10;
  `}
`;

const Spinner = styled.div`
  width: ${({ $size }) => {
    switch ($size) {
      case 'small': return '24px';
      case 'large': return '48px';
      default: return '32px';
    }
  }};
  height: ${({ $size }) => {
    switch ($size) {
      case 'small': return '24px';
      case 'large': return '48px';
      default: return '32px';
    }
  }};
  border: 3px solid rgba(193, 120, 23, 0.2);
  border-top: 3px solid #C17817;
  border-radius: 50%;
  animation: ${props => safeAnimation(spin, '1s', 'linear', 'infinite')};
`;

const DotsSpinner = styled.div`
  display: flex;
  gap: 4px;
  align-items: center;
`;

const Dot = styled.div`
  width: 8px;
  height: 8px;
  background: #C17817;
  border-radius: 50%;
  animation: ${props => safeAnimation(pulse, '1.4s', 'ease-in-out', 'infinite')};
  animation-delay: ${({ $delay }) => $delay || '0s'};
`;

const LoadingText = styled.p`
  margin: 0;
  font-family: 'Noto Sans', sans-serif;
  font-size: 14px;
  color: #8B4513;
  text-align: center;
  animation: ${props => safeAnimation(pulse, '2s', 'ease-in-out', 'infinite')};
`;

const LoadingSpinner = ({ 
  size = 'medium',
  variant = 'spinner',
  text,
  fullScreen = false,
  overlay = false,
  className
}) => {
  const renderSpinner = () => {
    switch (variant) {
      case 'dots':
        return (
          <DotsSpinner>
            <Dot />
            <Dot $delay="0.2s" />
            <Dot $delay="0.4s" />
          </DotsSpinner>
        );
      case 'spinner':
      default:
        return <Spinner $size={size} />;
    }
  };

  return (
    <SpinnerContainer 
      $fullScreen={fullScreen} 
      $overlay={overlay}
      className={className}
    >
      {renderSpinner()}
      {text && <LoadingText>{text}</LoadingText>}
    </SpinnerContainer>
  );
};

export default LoadingSpinner;