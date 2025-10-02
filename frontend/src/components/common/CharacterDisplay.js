import React from 'react';
import styled, { keyframes } from 'styled-components';

const gentleFloat = keyframes`
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-5px); }
`;

const CharacterSection = styled.div`
  display: flex;
  padding: 20px;
  gap: 16px;
  align-items: flex-start;
`;

const CharacterAvatar = styled.div`
  width: 120px;
  height: 120px;
  border: 2px solid #333;
  border-radius: 8px;
  flex-shrink: 0;
  animation: ${gentleFloat} 3s ease-in-out infinite;
  background-color: #8B4513;
  background-image: 
    radial-gradient(circle at 30% 25%, #8B4513 15%, transparent 15%),
    radial-gradient(circle at 70% 25%, #8B4513 15%, transparent 15%),
    radial-gradient(circle at 50% 20%, #8B4513 25%, transparent 25%),
    radial-gradient(circle at 35% 40%, #000 3%, transparent 3%),
    radial-gradient(circle at 65% 40%, #000 3%, transparent 3%),
    radial-gradient(circle at 50% 45%, #FDBCB4 30%, transparent 30%),
    linear-gradient(to bottom, 
      transparent 55%, 
      #4169E1 55%, 
      #4169E1 75%, 
      #FF69B4 75%, 
      #FF69B4 85%,
      transparent 85%
    );
  
  @media (max-width: 768px) {
    width: 100px;
    height: 100px;
  }
  
  @media (max-width: 480px) {
    width: 80px;
    height: 80px;
  }
`;

const CharacterDisplay = ({ character, children }) => {
  return (
    <CharacterSection>
      <CharacterAvatar />
      {children}
    </CharacterSection>
  );
};

export default CharacterDisplay;