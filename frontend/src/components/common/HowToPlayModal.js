// frontend/src/components/common/HowToPlayModal.js
import React from 'react';
import styled from 'styled-components';
import Modal from './Modal'; // Assuming Modal is in the same directory

const HowToPlayContent = styled.div`
  p {
    font-family: var(--font-family-body);
    color: var(--color-surface);
    line-height: 1.6;
    margin-bottom: 1rem;
  }

  strong {
    font-weight: 700;
    color: var(--color-tertiary); /* Deep Ocean Blue for emphasis */
  }

  ol {
    list-style-position: inside;
    padding-left: 0;
    margin-bottom: 1rem;
  }

  li {
    font-family: var(--font-family-body);
    color: var(--color-surface);
    margin-bottom: 0.5rem;
    line-height: 1.5;
  }
`;

const HowToPlayModal = ({ isOpen, onClose }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="How to Play">
      <HowToPlayContent>
        <p>Welcome to the Freshers'25 Treasure Hunt, an interactive journey through TU Dublin Tallaght's facilities and services!</p>
        <p><strong>Objective:</strong> Navigate through campus locations, solve puzzles, and uncover stories of innovation.</p>
        <ol>
          <li><strong>Start Your Adventure:</strong> Tap "START ADVENTURE" to begin.</li>
          <li><strong>Navigate:</strong> Use the Journey Map (tap the map icon in the header) to see your current location and completed stops.</li>
          <li><strong>Solve Puzzles:</strong> At each location, you'll be presented with a puzzle or task. Read the clues carefully!</li>
          <li><strong>Hints:</strong> If you're stuck, you can use a hint. Be mindful, as some actions might have a token cost.</li>
          <li><strong>Token Wallet:</strong> Keep an eye on your token balance by tapping the token display in the header.</li>
        </ol>
        <p>Immerse yourself, and have a wonderful adventure!</p>
      </HowToPlayContent>
    </Modal>
  );
};

export default HowToPlayModal;
