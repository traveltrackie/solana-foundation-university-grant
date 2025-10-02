import React from 'react';
import CharacterDisplay from '../common/CharacterDisplay';
import AdSpace from '../common/AdSpace';
import { useGameStore } from '../../state/gameStore';

const TaskIntroView = () => {
  const { locations, currentLocationIndex, handleTaskIntroNext } = useGameStore();
  const gameData = locations[currentLocationIndex];

  if (!gameData) return null;

  const handleStartTask = () => {
    handleTaskIntroNext();
  };

  return (
    <div className="game-view task-intro-view">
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

      <div className="task-intro-section">
        <button 
          className="start-task-button primary-button"
          onClick={handleStartTask}
        >
          Start Task
        </button>
      </div>

      {gameData.has_ad && <AdSpace />}
    </div>
  );
};

export default TaskIntroView;