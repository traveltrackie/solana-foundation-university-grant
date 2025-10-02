import React, { useEffect } from 'react';
import { useGame } from '../../context/GameContext';

const FeedbackMessage = () => {
  const { gameState, clearFeedback } = useGame();
  const { feedback_message, feedback_type } = gameState;

  useEffect(() => {
    if (feedback_message && feedback_type !== 'error') { // Auto-clear for non-error messages
      const timer = setTimeout(() => {
        clearFeedback();
      }, 5000); // Clear after 5 seconds
      return () => clearTimeout(timer);
    }
  }, [feedback_message, feedback_type, clearFeedback]);

  if (!feedback_message) {
    return null;
  }

  let iconName = 'info';
  if (feedback_type === 'success') {
    iconName = 'check_circle';
  } else if (feedback_type === 'error') {
    iconName = 'error';
  }

  return (
    <div className={`feedback-message-container ${feedback_type}`}>
      <span className="material-icons-round feedback-icon">{iconName}</span>
      <span className="feedback-text">{feedback_message}</span>
      {/* Optional: Add a manual close button if desired, especially for errors */}
      {feedback_type === 'error' && (
         <button onClick={clearFeedback} className="feedback-close-button">
           <span className="material-icons-round">close</span>
         </button>
      )}
    </div>
  );
};

export default FeedbackMessage;
