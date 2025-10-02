import React, { useState } from 'react';
import CharacterDisplay from '../common/CharacterDisplay';
import AdSpace from '../common/AdSpace';
import { useGameStore } from '../../state/gameStore';

const PhotoUploadView = () => {
  const { locations, currentLocationIndex, handlePhotoUploadNext, handlePhotoUploadSkip } = useGameStore();
  const gameData = locations[currentLocationIndex];

  if (!gameData) return null;
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleUpload = () => {
    if (selectedFile) {
      // In a real app, you'd upload to a server here
      console.log('Uploading file:', selectedFile.name);
      handlePhotoUploadNext();
    }
  };

  const handleSkip = () => {
    handlePhotoUploadSkip();
  };

  return (
    <div className="game-view photo-upload-view">
      <div className="top-bar">
        <div className="progress-indicator"></div>
        <div className="settings-icon">⚙️</div>
      </div>

      <CharacterDisplay character="Koj">
        <div className="dialogue-section">
          <div className="character-name">Koj:</div>
          <div className="dialogue-text">{gameData.dialogue}</div>
        </div>
      </CharacterDisplay>

      <div className="upload-section">
        <div className="task-description">
          <p>{gameData.task}</p>
        </div>

        <div className="upload-area">
          <input
            type="file"
            id="photo-upload"
            accept="image/*"
            onChange={handleFileSelect}
            style={{ display: 'none' }}
          />
          
          {previewUrl ? (
            <div className="preview-container">
              <img src={previewUrl} alt="Preview" className="upload-preview" />
              <button onClick={() => setPreviewUrl(null)} className="remove-preview">×</button>
            </div>
          ) : (
            <label htmlFor="photo-upload" className="upload-placeholder">
              <div className="upload-icon">📷</div>
              <p>Tap to select photo</p>
            </label>
          )}
        </div>

        <div className="action-buttons">
          <button 
            className="upload-button primary-button"
            onClick={handleUpload}
            disabled={!selectedFile}
          >
            Upload proof
          </button>
          <button 
            className="skip-button secondary-button"
            onClick={handleSkip}
          >
            Skip
          </button>
        </div>
      </div>

      <AdSpace />
    </div>
  );
};

export default PhotoUploadView;