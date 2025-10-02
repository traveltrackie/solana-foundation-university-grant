import React from 'react';
import styled from 'styled-components';

const StyledCard = styled.div`
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  transition: all 0.3s ease;
  border: 1px solid rgba(193, 120, 23, 0.1);

  ${({ $hoverable }) => $hoverable && `
    cursor: pointer;
    
    &:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
    }
  `}

  ${({ $variant }) => {
    switch ($variant) {
      case 'elevated':
        return `
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
        `;
      case 'outlined':
        return `
          box-shadow: none;
          border: 2px solid #C17817;
        `;
      case 'filled':
        return `
          background: linear-gradient(135deg, #F2EFE8 0%, #E6DDD4 100%);
        `;
      default:
        return '';
    }
  }}
`;

const CardHeader = styled.div`
  padding: 20px 24px 16px;
  border-bottom: 1px solid rgba(193, 120, 23, 0.1);

  ${({ $centerAlign }) => $centerAlign && 'text-align: center;'}
`;

const CardTitle = styled.h3`
  margin: 0 0 8px 0;
  font-family: 'Noto Sans', sans-serif;
  font-weight: 600;
  font-size: 20px;
  color: #8B4513;
  line-height: 1.3;
`;

const CardSubtitle = styled.p`
  margin: 0;
  font-family: 'Noto Sans', sans-serif;
  font-weight: 400;
  font-size: 14px;
  color: #6C757D;
  line-height: 1.4;
`;

const CardBody = styled.div`
  padding: 20px 24px;
  
  ${({ $noPadding }) => $noPadding && 'padding: 0;'}
`;

const CardFooter = styled.div`
  padding: 16px 24px 20px;
  border-top: 1px solid rgba(193, 120, 23, 0.1);
  background: rgba(242, 239, 232, 0.3);

  ${({ $centerAlign }) => $centerAlign && 'text-align: center;'}
`;

const CardImage = styled.div`
  width: 100%;
  height: ${({ $height }) => $height || '200px'};
  background-image: url(${({ $src }) => $src});
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  
  ${({ $rounded }) => $rounded && 'border-radius: 12px; margin: 16px;'}
`;

const Card = ({ 
  children, 
  variant = 'default',
  hoverable = false,
  className,
  onClick,
  centerAlign,
  noPadding,
  ...props 
}) => {
  return (
    <StyledCard
      $variant={variant}
      $hoverable={hoverable}
      className={className}
      onClick={onClick}
      {...props}
    >
      {children}
    </StyledCard>
  );
};

Card.Header = CardHeader;
Card.Title = CardTitle;
Card.Subtitle = CardSubtitle;
Card.Body = CardBody;
Card.Footer = CardFooter;
Card.Image = CardImage;

export default Card;