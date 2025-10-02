import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useGameStore } from '../../state/gameStore';

import SelfieUploadStage from './SelfieUploadStage';
import CelebrationStage from './CelebrationStage';

const HuntCompletionContainer = styled.div`
  min-height: 100vh;
  background-image: url('/assets/images/background/HuntCompletionView.png'); /* Placeholder */
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat; /* Added */
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
  box-sizing: border-box;
  /* Add a transition for when stages change if desired */
  /* transition: opacity 0.5s ease-in-out; */
`;

const HuntCompletionView = () => {
  const [currentStage, setCurrentStage] = useState('selfie'); // 'selfie' or 'celebration'
  // selfieFile is kept if we need to do an actual upload, not just preview
  // const [selfieFile, setSelfieFile] = useState(null);
  const [selfiePreviewUrl, setSelfiePreviewUrl] = useState(null);

  const resetGameState = useGameStore(state => state.resetGame);
  const currentStep = useGameStore(state => state.currentStep);
  // Assuming submitSelfie in gameStore might be used for actual upload + state reset
  // const submitSelfieAction = useGameStore(state => state.submitSelfie);

  useEffect(() => {
    // This check is important. If not completed, user shouldn't be here.
    // Redirect or show an error/loading state if currentStep isn't 'completed' or 'completed_game_over'
    // For now, we rely on App.js routing logic to only show this view when appropriate.
    if (currentStep !== 'completed' && currentStep !== 'completed_game_over') {
       console.warn("HuntCompletionView accessed outside of completed game state. Current step:", currentStep);
       // Potentially use navigate from react-router-dom if this component is part of routing
       // navigate('/');
    }
  }, [currentStep]);

  // Clean up preview URL
  useEffect(() => {
    return () => {
      if (selfiePreviewUrl) {
        URL.revokeObjectURL(selfiePreviewUrl);
      }
    };
  }, [selfiePreviewUrl]);

  const handleSelfieSubmit = (file) => {
    // setSelfieFile(file); // If needed for upload
    if (selfiePreviewUrl) {
      URL.revokeObjectURL(selfiePreviewUrl); // Clean up old preview
    }
    setSelfiePreviewUrl(URL.createObjectURL(file));
    setCurrentStage('celebration');

    // If submitSelfieAction from gameStore is intended to upload AND then reset game,
    // it might need to be called here or after some confirmation.
    // For now, this component manages the two-stage UI flow.
    // submitSelfieAction(file); // This might reset the game too soon for CelebrationStage
  };

  const handleSkipSelfie = () => {
    // setSelfieFile(null);
    if (selfiePreviewUrl) {
      URL.revokeObjectURL(selfiePreviewUrl);
      setSelfiePreviewUrl(null);
    }
    setCurrentStage('celebration');
  };

  const handlePlayAgain = () => {
    resetGameState(); // This should navigate user away via App.js state change
    // setCurrentStage('selfie'); // Reset stage locally, though component might unmount
  };

  const handleFeedback = () => {
    // Feedback functionality can be implemented here if needed
    console.log('Feedback requested');
  };

  const handleSocialShare = (platform) => {
    const shareText = `I just completed the Campus Orientation Hunt! 🏆`;
    const shareUrl = window.location.href;
    
    const shareUrls = {
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
      whatsapp: `https://wa.me/?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`
    };

    if (shareUrls[platform]) {
      window.open(shareUrls[platform], '_blank', 'noopener noreferrer');
    }
  };

  // Ensure this view only renders if the game is completed.
  // This is a local safeguard; routing in App.js should be primary controller.
  if (currentStep !== 'completed' && currentStep !== 'completed_game_over') {
    // Or return a <Navigate to="/" /> if using React Router v6
    return <HuntCompletionContainer>Loading or incorrect state...</HuntCompletionContainer>;
  }

  return (
    <HuntCompletionContainer>
      {currentStage === 'selfie' && (
        <SelfieUploadStage
          onSubmitSelfie={handleSelfieSubmit}
          onSkipSelfie={handleSkipSelfie}
        />
      )}
      {currentStage === 'celebration' && (
        <CelebrationStage
          selfiePreviewUrl={selfiePreviewUrl}
          onPlayAgain={handlePlayAgain}
          onFeedback={handleFeedback}
          onSocialShare={handleSocialShare}
        />
      )}
    </HuntCompletionContainer>
  );
};

export default HuntCompletionView;
