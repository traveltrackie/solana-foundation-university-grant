import React, { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import styled, { keyframes } from 'styled-components';
import { EnhancedButton } from '../common/AdventureComponents';
import { useGameStore } from '../../state/gameStore'; // For isLoading state

// Main Container for the view
const SelfieUploadContainer = styled.div`
  min-height: 100vh;
  background-image: url('/assets/images/background/SelfieUploadView.png'); // Placeholder
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px; // Add some padding so card doesn't touch edges
  box-sizing: border-box;
`;

// Animations (copied from original SelfieView)
const fadeInUp = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const float = keyframes`
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-4px); }
`;

// Styled Components (adapted from original SelfieView)
// StageContainer styled component is removed. Will use className="view-game-card" from global.css

const HeaderBadge = styled.div`
  background-color: var(--color-secondary); /* Adventure Orange */
  color: var(--color-neutral); /* Parchment Cream */
  font-family: var(--font-family-secondary-heading);
  padding: 10px 22px;
  border-radius: 22px;
  font-size: var(--font-label-large);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  margin-bottom: 20px;
  display: inline-block;
  box-shadow: var(--elevation-1);
`;

const MainMessage = styled.h2`
  font-family: var(--font-family-primary-heading);
  font-weight: 700;
  font-size: var(--font-headline-medium);
  color: var(--color-tertiary); /* Deep Ocean Blue */
  margin: 0 0 12px 0;
  text-align: center;
  line-height: 1.3;
`;

const UploadInstructionText = styled.p`
  font-family: var(--font-family-body);
  font-size: var(--font-body-medium);
  color: var(--color-surface); /* Rich Mahogany */
  margin: 0 0 20px 0;
  text-align: center;
  line-height: 1.5;
`;

const UploadBox = styled.div`
  border: 2px dashed var(--color-supporting); /* Weathered Bronze */
  border-radius: var(--border-radius-large);
  padding: 24px;
  margin-bottom: 20px;
  background: rgba(var(--color-supporting-rgb), 0.05);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;
  position: relative;
  overflow: hidden;
  width: 100%;
  display: flex; /* To help center content if needed */
  flex-direction: column;
  align-items: center; /* Center content */

  &:hover {
    border-color: var(--color-primary);
    background: rgba(var(--color-primary-rgb), 0.05);
    transform: translateY(-2px);
    box-shadow: var(--elevation-1);
  }

  &.has-file {
    border-color: var(--color-accent); /* Emerald Green */
    background: rgba(var(--color-accent-rgb), 0.1);
    border-style: solid;
  }
`;

const UploadLabel = styled.label`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  color: var(--color-surface);
  font-family: var(--font-family-body);
  font-weight: 500;

  .material-icons-round {
    font-size: 48px; /* Made icon larger */
    color: var(--color-primary); /* Treasure Gold */
    animation: ${float} 3s ease-in-out infinite;
  }

  .upload-text-main { /* For "Choose a Selfie" or "Photo Selected" */
    font-size: var(--font-body-large);
    font-weight: bold;
    margin-top: 8px;
  }

  .upload-text-secondary { /* For file name or "Upload a selfie..." */
    font-size: var(--font-body-medium);
    color: var(--color-tertiary);
    text-align: center;
    margin-top: 4px;
  }

  .file-name {
    font-size: var(--font-body-small);
    color: var(--color-accent);
    font-style: italic;
    word-break: break-all;
    max-width: 100%;
    margin-top: 8px;
  }
`;

const HiddenInput = styled.input.attrs({ type: 'file' })`
  display: none;
`;

const ImagePreview = styled.div`
  width: 100%;
  max-width: 250px; /* Control preview size */
  margin: 0 auto 20px auto; /* Center preview */
  border-radius: var(--border-radius-large);
  overflow: hidden;
  box-shadow: var(--elevation-2);
  animation: ${fadeInUp} 0.5s ease-out;

  img {
    width: 100%;
    height: auto; /* Maintain aspect ratio */
    max-height: 250px; /* Limit height */
    object-fit: cover;
    display: block;
  }
`;

const ActionButtonsContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  margin-top: 20px;
`;

const SelfieUploadStage = ({ onSubmitSelfie, onSkipSelfie }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [error, setError] = useState('');
  const isLoading = useGameStore(state => state.isLoading); // Or pass as prop if preferred

  // Clean up preview URL on unmount or when selectedFile changes
  useEffect(() => {
    let objectUrl;
    if (selectedFile) {
      objectUrl = URL.createObjectURL(selectedFile);
      setPreviewUrl(objectUrl);
    } else {
      setPreviewUrl(null);
    }

    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [selectedFile]);

  const handleFileChange = useCallback((event) => {
    const file = event.target.files[0];
    setError(''); // Clear previous errors

    if (file) {
      // Basic validation (can be expanded)
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file.');
        setSelectedFile(null);
        return;
      }
      // Optional: Size validation
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        setError('File is too large. Maximum size is 5MB.');
        setSelectedFile(null);
        return;
      }
      setSelectedFile(file);
    } else {
      setSelectedFile(null);
    }
  }, []);

  const handleSubmit = () => {
    if (selectedFile) {
      onSubmitSelfie(selectedFile);
    }
  };

  const handleSkip = () => {
    onSkipSelfie();
  };

  return (
    <SelfieUploadContainer>
      <div className="view-game-card" style={{ maxWidth: '500px', /* Removed width: 100% */ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <HeaderBadge>Upload a Selfie</HeaderBadge>
        <MainMessage>Congratulations, Treasure Hunter!</MainMessage>
        <UploadInstructionText>
          You've successfully completed your campus orientation adventure!.
        </UploadInstructionText>

        {previewUrl && (
          <ImagePreview>
            <img src={previewUrl} alt="Selfie Preview" />
          </ImagePreview>
        )}

        <UploadBox className={selectedFile ? 'has-file' : ''} onClick={() => document.getElementById('selfie-upload-input-stage1')?.click()}>
          <UploadLabel htmlFor="selfie-upload-input-stage1">
            <span className="material-icons-round">
              {selectedFile ? 'check_circle_outline' : 'camera_alt'}
            </span>
            <div className="upload-text-main">
              {selectedFile ? 'Photo Selected!' : 'Choose a Selfie'}
            </div>
            {selectedFile ? (
              <div className="file-name">{selectedFile.name}</div>
            ) : (
              <div className="upload-text-secondary">
                Upload a selfie to commemorate your achievement!
              </div>
            )}
          </UploadLabel>
          <HiddenInput
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            id="selfie-upload-input-stage1" // Ensure unique ID if multiple file inputs exist
            disabled={isLoading}
          />
        </UploadBox>

        {error && <p style={{ color: 'var(--color-error)', textAlign: 'center', marginBottom: '10px' }}>{error}</p>}

        <ActionButtonsContainer>
          <EnhancedButton
            variant="primary"
            className="primary-action-button"
            onClick={handleSubmit}
            disabled={!selectedFile || isLoading}
            size="large"
          >
            {isLoading ? 'Uploading...' : 'Submit Selfie'}
          </EnhancedButton>
          <EnhancedButton
            variant="outline"
            className="secondary-action-button" // Or a new class like "skip-button"
            onClick={handleSkip}
            disabled={isLoading}
            size="large"
          >
            Skip
          </EnhancedButton>
        </ActionButtonsContainer>
      </div>
    </SelfieUploadContainer>
  );
};

SelfieUploadStage.propTypes = {
  onSubmitSelfie: PropTypes.func.isRequired,
  onSkipSelfie: PropTypes.func.isRequired,
};

export default SelfieUploadStage;