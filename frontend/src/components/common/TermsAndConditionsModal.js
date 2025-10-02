import React, { useState } from 'react';
import styled from 'styled-components';
import Modal from './Modal';
import { EnhancedButton } from './AdventureComponents';

const TermsContent = styled.div`
  max-height: 400px;
  overflow-y: auto;
  margin-bottom: 24px;
  padding: 16px;
  background-color: rgba(var(--color-neutral-rgb), 0.5);
  border-radius: var(--border-radius-medium);
  border: 1px solid rgba(var(--color-supporting-rgb), 0.2);
`;

const TermsSection = styled.div`
  margin-bottom: 20px;

  h3 {
    font-family: var(--font-family-primary-heading);
    font-size: var(--font-title-medium);
    color: var(--color-tertiary);
    margin-bottom: 12px;
  }

  p, li {
    font-size: var(--font-body-small);
    line-height: 1.6;
    margin-bottom: 8px;
  }

  ul {
    padding-left: 20px;
  }
`;

const AgreementSection = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 20px;
  padding: 16px;
  background-color: rgba(var(--color-primary-rgb), 0.1);
  border-radius: var(--border-radius-medium);
  border: 1px solid rgba(var(--color-primary-rgb), 0.2);
`;

const Checkbox = styled.input`
  width: 18px;
  height: 18px;
  margin-top: 2px;
  cursor: pointer;
`;

const AgreementText = styled.label`
  font-size: var(--font-body-small);
  line-height: 1.5;
  cursor: pointer;
  color: var(--color-surface);

  strong {
    color: var(--color-tertiary);
  }
`;

const ButtonContainer = styled.div`
  display: flex;
  gap: 12px;
  justify-content: flex-end;

  @media (max-width: 480px) {
    flex-direction: column;
  }
`;

const TermsAndConditionsModal = ({ isOpen, onClose, onAccept }) => {
  const [hasAgreed, setHasAgreed] = useState(false);

  const handleAccept = () => {
    if (hasAgreed) {
      onAccept();
      onClose();
    }
  };

  const handleClose = () => {
    setHasAgreed(false);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Terms and Conditions">
      <TermsContent>
        <TermsSection>
          <h3>Welcome to the Student Orientation Treasure Hunt</h3>
          <p>
            This interactive campus orientation game is designed to help new students 
            familiarize themselves with TU Dublin campus facilities and services.
          </p>
        </TermsSection>

        <TermsSection>
          <h3>Data Collection and Privacy</h3>
          <ul>
            <li>We collect minimal data necessary for gameplay (team name, progress)</li>
            <li>Optional photo submissions are stored securely and may be used for promotional purposes</li>
            <li>Game session data is automatically deleted after completion</li>
            <li>No personal identifying information is required or stored</li>
          </ul>
        </TermsSection>

        <TermsSection>
          <h3>Gameplay Guidelines</h3>
          <ul>
            <li>Follow all campus rules and regulations during gameplay</li>
            <li>Be respectful of other students, staff, and campus facilities</li>
            <li>Stay in designated public areas accessible to students</li>
            <li>Do not interfere with ongoing classes or campus operations</li>
          </ul>
        </TermsSection>

        <TermsSection>
          <h3>Token Rewards</h3>
          <p>
            Tokens earned in this game are for entertainment purposes only and have no 
            monetary value. They serve as a gamification element to enhance the orientation experience.
          </p>
        </TermsSection>

        <TermsSection>
          <h3>Safety and Liability</h3>
          <ul>
            <li>Participate at your own risk and maintain awareness of your surroundings</li>
            <li>TU Dublin and Kojable are not liable for any injuries or incidents during gameplay</li>
            <li>Report any safety concerns to campus security immediately</li>
          </ul>
        </TermsSection>
      </TermsContent>

      <AgreementSection>
        <Checkbox
          type="checkbox"
          id="terms-agreement"
          checked={hasAgreed}
          onChange={(e) => setHasAgreed(e.target.checked)}
        />
        <AgreementText htmlFor="terms-agreement">
          <strong>I agree to the terms and conditions</strong> and understand that 
          participation in this orientation game is voluntary. I will follow all 
          campus guidelines and participate responsibly.
        </AgreementText>
      </AgreementSection>

      <ButtonContainer>
        <EnhancedButton
          variant="secondary"
          onClick={handleClose}
        >
          Cancel
        </EnhancedButton>
        <EnhancedButton
          variant="primary"
          onClick={handleAccept}
          disabled={!hasAgreed}
        >
          Accept & Continue
        </EnhancedButton>
      </ButtonContainer>
    </Modal>
  );
};

export default TermsAndConditionsModal;