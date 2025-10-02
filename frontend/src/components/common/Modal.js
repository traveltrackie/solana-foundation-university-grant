// frontend/src/components/common/Modal.js
import React from 'react';
import styled from 'styled-components';
import { safeKeyframes, safeAnimation, getAnimationWithFallback } from '../../utils/safeAnimations';

const fadeInOverlay = safeKeyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

// Updated scaleInModal for a slightly more pronounced effect and correct centering
const scaleInModal = safeKeyframes`
  from { opacity: 0; transform: translate(-50%, -48%) scale(0.95); } /* Start slightly higher */
  to { opacity: 1; transform: translate(-50%, -50%) scale(1); }
`;

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(var(--color-surface-rgb), 0.65); /* Slightly darker Rich Mahogany tint */
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: ${props => safeAnimation(fadeInOverlay, '0.2s', 'ease-out', 'forwards')};
  backdrop-filter: blur(4px); /* Increased blur */

  @media (prefers-reduced-motion: reduce) {
    animation-duration: 0.01ms !important;
  }
`;

const ModalContent = styled.div`
  background-color: var(--color-neutral);
  color: var(--color-surface);
  padding: 32px; /* Increased padding */
  border-radius: var(--border-radius-large, 16px); /* Using theme variable */
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15), 0 6px 10px rgba(0, 0, 0, 0.1); /* Softer, more diffused shadow */
  width: 90%;
  max-width: 550px; /* Slightly wider max */
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%); /* Fallback transform */
  animation: ${props => safeAnimation(scaleInModal, '0.25s', 'cubic-bezier(0.165, 0.84, 0.44, 1)', 'forwards')};
  max-height: 90vh; /* Increased max-height */
  overflow-y: auto;
  border: 1px solid rgba(var(--color-supporting-rgb), 0.3); /* Subtle Weathered Bronze border */

  @media (max-width: 600px) {
    width: 90%;
    padding: 24px;
    border-radius: var(--border-radius-medium, 12px); /* Responsive radius */
  }

  @media (prefers-reduced-motion: reduce) {
    animation-duration: 0.01ms !important;
  }
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px; /* Increased margin */
  padding-bottom: 16px; /* Increased padding */
  border-bottom: 1px solid rgba(var(--color-supporting-rgb), 0.25); /* Weathered Bronze, slightly more visible */
`;

const ModalTitle = styled.h2`
  margin: 0;
  font-family: var(--font-family-primary-heading); /* Cinzel */
  font-size: var(--font-headline-medium); /* Larger title from theme */
  color: var(--color-tertiary); /* Deep Ocean Blue */
  line-height: 1.3;
`;

const CloseButton = styled.button`
  background: transparent;
  border: none;
  font-size: 2.2rem; /* Larger '×' for better touch */
  font-weight: 300;
  color: var(--color-supporting); /* Weathered Bronze */
  cursor: pointer;
  padding: 0.25rem 0.5rem; /* Balanced padding */
  line-height: 1;
  border-radius: 50%;
  transition: background-color 0.2s ease, color 0.2s ease;

  &:hover {
    background-color: rgba(var(--color-supporting-rgb), 0.1); /* Subtle Weathered Bronze tint */
    color: var(--color-secondary); /* Adventure Orange on hover */
  }
`;

const ModalBody = styled.div`
  font-family: var(--font-family-body); /* Poppins */
  font-size: var(--font-body-medium); /* Adjusted to medium for better default */
  line-height: 1.75; /* Slightly more line height */

  p {
    margin-bottom: 16px;
    &:last-child {
      margin-bottom: 0;
    }
  }

  ul, ol {
    margin-bottom: 16px;
    padding-left: 24px;
  }

  li {
    margin-bottom: 8px;
  }
`;

const Modal = ({ isOpen, onClose, title, children, hideTitleBar = false }) => {
  return isOpen ? (
    <ModalOverlay onClick={onClose}>
      <ModalContent onClick={e => e.stopPropagation()}>
        {!hideTitleBar && (
          <ModalHeader>
            <ModalTitle>{title}</ModalTitle>
            <CloseButton onClick={onClose} aria-label="Close modal">&times;</CloseButton>
          </ModalHeader>
        )}
        <ModalBody>
          {children}
        </ModalBody>
      </ModalContent>
    </ModalOverlay>
  ) : null;
};

export default Modal;
