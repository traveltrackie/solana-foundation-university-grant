// components/common/MapModal.js
import React, { useEffect } from 'react';
import { useGameStore } from '../../state/gameStore';

const MapModal = ({ isOpen, onClose }) => {
  const {
    locations,
    gameStarted,
    isLoading,
    error,
    loadLocations,
    getJourneyProgress
  } = useGameStore();

  // Load locations when modal opens if not already loaded
  useEffect(() => {
    if (isOpen && locations.length === 0 && !isLoading) {
      console.log('📍 Map modal opened, loading locations...');
      loadLocations().catch(err => {
        console.error('Failed to load locations for map:', err);
      });
    }
  }, [isOpen, locations.length, isLoading, loadLocations]);

  if (!isOpen) return null;

  // Loading state
  if (isLoading && locations.length === 0) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content-card" onClick={(e) => e.stopPropagation()}>
          <button onClick={onClose} className="map-modal-close-button">
            <span className="material-icons-round">close</span>
          </button>
          <div className="map-loading">
            <div className="loading-spinner"></div>
            <h3>Loading Journey Map...</h3>
            <p>Fetching your progress data...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error && locations.length === 0) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content-card" onClick={(e) => e.stopPropagation()}>
          <button onClick={onClose} className="map-modal-close-button">
            <span className="material-icons-round">close</span>
          </button>
          <div className="map-error">
            <span className="material-icons-round error-icon">error</span>
            <h3>Unable to Load Map</h3>
            <p>Error: {error}</p>
            <button 
              className="retry-button"
              onClick={() => loadLocations()}
              disabled={isLoading}
            >
              {isLoading ? 'Retrying...' : 'Retry'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Game not started state
  if (!gameStarted) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content-card" onClick={(e) => e.stopPropagation()}>
          <button onClick={onClose} className="map-modal-close-button">
            <span className="material-icons-round">close</span>
          </button>
          <div className="map-not-started">
            <span className="material-icons-round map-icon">map</span>
            <h3>Journey Map</h3>
            <p>Start your journey to see the progress map!</p>
          </div>
        </div>
      </div>
    );
  }

  // Get journey progress
  const journeyProgress = getJourneyProgress();
  const progressPercentage = journeyProgress.totalLocations > 0 
    ? (journeyProgress.completedLocations.length / journeyProgress.totalLocations) * 100 
    : 0;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content-card" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="map-modal-close-button">
          <span className="material-icons-round">close</span>
        </button>
        
        {/* Header */}
        <div className="map-header">
          <h3 className="map-modal-title">Journey Progress Map</h3>
          <p className="progress-text">
            Progress: {journeyProgress.completedLocations.length}/{journeyProgress.totalLocations} locations completed
          </p>
        </div>

        {/* Progress bar */}
        <div className="progress-bar-container">
          <div 
            className="progress-bar-fill"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>

        {/* Location indicators */}
        <div className="map-location-indicators">
          {locations.map((location, index) => {
            let status = 'upcoming';
            let icon = 'radio_button_unchecked';

            if (journeyProgress.completedLocations.includes(location.id)) {
              status = 'completed';
              icon = 'check_circle';
            } else if (index === journeyProgress.currentLocationIndex) {
              status = 'current';
              icon = 'radio_button_checked';
            }

            const truncatedName = location.name.length > 30 
              ? location.name.substring(0, 30) + '...' 
              : location.name;

            return (
              <div 
                key={location.id} 
                className={`map-location-item ${status}`}
                title={location.name}
              >
                <div className="map-location-icon">
                  <span className="material-icons-round">{icon}</span>
                </div>
                <div className="map-location-name">{truncatedName}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default MapModal;