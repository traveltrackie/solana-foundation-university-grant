import React, { useState } from 'react';
import CharacterDisplay from '../common/CharacterDisplay';
import { useGameStore } from '../../state/gameStore';

const CountingPuzzleView = () => {
  const { locations, currentLocationIndex, handleCountingPuzzleNext } = useGameStore();
  const gameData = locations[currentLocationIndex];
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);

  if (!gameData) return null;

  const handleKeypadPress = (key) => {
    if (key === 'clear') {
      setAnswer('');
      setFeedback(null);
    } else if (key === 'backspace') {
      setAnswer(prev => prev.slice(0, -1));
    } else if (answer.length < 2) { // Limit to 2 digits for counting
      setAnswer(prev => prev + key);
    }
    // Clear feedback when user starts typing again
    if (feedback && key !== 'clear') {
      setFeedback(null);
    }
  };

  const handleSubmit = () => {
    if (answer === gameData.answer) {
      setFeedback({ type: 'success', message: 'Correct! Well done!' });
      setTimeout(() => handleCountingPuzzleNext(), 1500);
    } else {
      setFeedback({ type: 'error', message: 'Incorrect answer. Try again!' });
      
      // Clear answer and feedback after wrong answer to allow fresh attempt
      setTimeout(() => {
        setAnswer('');
        setFeedback(null);
      }, 2500);
    }
  };

  const keypadNumbers = [
    ['1', '2', '3'],
    ['4', '5', '6'], 
    ['7', '8', '9'],
    ['0']
  ];

  return (
    <div className="game-view counting-puzzle-view">
      <div className="top-bar">
        <div className="progress-indicator"></div>
        <div className="settings-icon">⚙️</div>
      </div>

      <CharacterDisplay character={gameData.character}>
        <div className="dialogue-section">
          <div className="character-name">{gameData.character}:</div>
          <div className="dialogue-text">{gameData.dialogue}</div>
        </div>
      </CharacterDisplay>

      <div className="puzzle-section">
        <div className="task-description">
          <p>{gameData.task}</p>
          <p className="hint">Hint: {gameData.hint}</p>
        </div>

        <div className="puzzle-icon">
          <div className="icon-display">
            <span className="puzzle-icon-symbol">{gameData.icon}</span>
            <div className="icon-multiplier">✕</div>
          </div>
        </div>

        <div className="keypad-container">
          <div className={`answer-display ${feedback?.type === 'error' ? 'shake-error' : ''}`}>
            {answer || '4'}
          </div>

          <div className="keypad-grid">
            {keypadNumbers.flat().map((key) => (
              <button
                key={key}
                className="keypad-button"
                onClick={() => handleKeypadPress(key)}
              >
                {key}
              </button>
            ))}
          </div>

          <div className="keypad-controls">
            <button 
              className="control-button clear-button"
              onClick={() => handleKeypadPress('clear')}
            >
              Clear
            </button>
            <button 
              className="control-button backspace-button"
              onClick={() => handleKeypadPress('backspace')}
            >
              ⌫
            </button>
          </div>

          <button 
            className="submit-button primary-button"
            onClick={handleSubmit}
            disabled={!answer || feedback?.type === 'error'}
          >
            {feedback?.type === 'error' ? 'Try Again...' : 'submit'}
          </button>
        </div>


      </div>
    </div>
  );
};

export default CountingPuzzleView;