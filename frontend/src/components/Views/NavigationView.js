import React from 'react';
import CharacterDisplay from '../common/CharacterDisplay';
import AdSpace from '../common/AdSpace';
import { useGameStore } from '../../state/gameStore';

const NavigationView = () => {
  const { locations, currentLocationIndex, handleNavigationNext } = useGameStore();
  const gameData = locations[currentLocationIndex];

  if (!gameData) return null;

  const handleGetDirections = () => {
    // Open MazeMap link in new tab
    window.open(gameData.mazemap_link, '_blank');
  };

  const handleArrived = () => {
    handleNavigationNext();
  };

  return (
    <div className="game-view navigation-view">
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

      <div className="navigation-card">
        <div className="mazemap-header">
          <span className="mazemap-url">{gameData.mazemap_link}</span>
        </div>
        
        <div className="destination-info">
          <div className="next-destination-label">
            🧭 NEXT DESTINATION
          </div>
          <h2 className="destination-name">{gameData.destination}</h2>
        </div>

        <div className="navigation-buttons">
          <button 
            className="get-directions-button primary-button"
            onClick={handleGetDirections}
          >
            🧭 Get Directions
          </button>
          
          <button 
            className="arrived-button success-button"
            onClick={handleArrived}
          >
            ✓ We have arrived!
          </button>
        </div>

        <div className="mazemap-note">
          <p>Directions will open in MazeMaps.com Please return to the app to continue!</p>
        </div>
      </div>

      {gameData.has_ad && <AdSpace />}
    </div>
  );
};

export default NavigationView;