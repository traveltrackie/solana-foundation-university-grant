import React from 'react';
import { useGame } from '../../context/GameContext';
import gameData from '../../../shared/gameData.json';

const JourneyProgressCard = () => {
  const { gameState } = useGame();
  const { locations } = gameData;

  const { current_location_index, completed_locations, game_started } = gameState;

  if (!game_started && gameState.current_step === 'not_started') {
    return (
      <div className="journey-progress-card">
        <h3>Welcome to the Adventure!</h3>
        <p>Tap "START" to begin your adventure.</p>
      </div>
    );
  }

  // Handle case where game is completed or just finished (before full reset)
  if (gameState.current_step === 'completed' || (gameState.current_step === 'not_started' && gameState.final_completion_time)) {
     return (
      <div className="journey-progress-card">
        <h3>Adventure Completed!</h3>
        <p>Final Tokens: {gameState.final_tokens_earned}</p>
        <p>Completion Time: {gameState.final_completion_time}</p>
        <p>Thanks for playing! Tap "START" to play again.</p>
      </div>
    );
  }


  const totalLocations = locations.length;
  const completedCount = completed_locations.length;
  const progressPercentage = totalLocations > 0 ? (completedCount / totalLocations) * 100 : 0;

  const currentLocationName = game_started && current_location_index < totalLocations
    ? locations[current_location_index].name
    : "Journey Complete!";

  return (
    <div className="journey-progress-card">
      <div className="journey-header">
        <div className="journey-title">
          <span className="material-icons-round journey-icon">route</span>
          <h5>Journey Progress</h5>
        </div>
        {/* Token display is in the main Header, so not repeated here unless specifically designed */}
      </div>

      <div className="progress-bar-container-outer">
        <div className="progress-bar-inner" style={{ width: `${progressPercentage}%` }}></div>
      </div>
      <div className="progress-text">
        {completedCount} / {totalLocations} locations visited
      </div>

      {game_started && gameState.current_step !== 'completed' && (
        <div className="current-location-jpc">
          <span className="material-icons-round" style={{marginRight: '8px', color: 'var(--color-olive)'}}>location_on</span>
          Current Stop: <strong>{currentLocationName}</strong>
        </div>
      )}
    </div>
  );
};

export default JourneyProgressCard;
