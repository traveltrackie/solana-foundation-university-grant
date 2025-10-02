import React from 'react';
import styled from 'styled-components';

const AdContainer = styled.div`
  width: 100%;
  height: 120px;
  background: white;
  border: 2px dashed #ccc;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
  font-size: 16px;
  font-weight: 500;
  text-align: center;
  margin: 20px 0;
  
  @media (max-width: 480px) {
    height: 100px;
    font-size: 14px;
    margin: 16px 0;
  }
`;

const AdSpace = () => {
  return (
    <AdContainer>
      Insert ad here
    </AdContainer>
  );
};

export default AdSpace;