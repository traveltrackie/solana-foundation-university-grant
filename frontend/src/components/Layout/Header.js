// components/Layout/Header.js
import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import { useGameStore } from '../../state/gameStore';
import { EnhancedButton } from '../common/AdventureComponents';
import BackButton from '../common/BackButton';
import HowToPlayModal from '../common/HowToPlayModal'; // Import the new modal

const Header = () => {
  const tokensEarned = useGameStore(state => state.tokensEarned);
  const toggleMapModal = useGameStore(state => state.toggleMapModal);
  const toggleTokenWalletModal = useGameStore(state => state.toggleTokenWalletModal);
  // getCompletedSteps and getTotalSteps are no longer needed here
  const hasUnseenMapUpdate = useGameStore(state => state.hasUnseenMapUpdate);
  const clearMapUpdateNotification = useGameStore(state => state.clearMapUpdateNotification);

  const prevTokens = useRef(tokensEarned);
  // const [animatingCoins, setAnimatingCoins] = useState([]); // Removed: old float up animation
  // prevCompletedSteps is no longer needed here

  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false); // State for help modal

  useEffect(() => {
    // Keep the pulse animation for the token display itself
    if (tokensEarned > prevTokens.current) {
      const tokenDisplayElement = document.querySelector('.token-display');
      if (tokenDisplayElement) {
        tokenDisplayElement.classList.add('token-pulse-animation');
        setTimeout(() => {
          tokenDisplayElement.classList.remove('token-pulse-animation');
        }, 500); // Duration of pulseTokenCount animation
      }
    }
    prevTokens.current = tokensEarned;
  }, [tokensEarned]);

  // useEffect for progress pop animation is removed as progress info is removed
  // The new falling coins animation is now handled in App.js

  return (
    <>
      <header className="game-header">
        <div className="header-content">
          {/* Left: Back button and Map */}
          <div className="header-left-cluster">
            <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
              <EnhancedButton
                variant="tertiary"
                onClick={() => {
                  toggleMapModal();
                  setTimeout(() => {
                    if (hasUnseenMapUpdate) {
                      clearMapUpdateNotification();
                    }
                  }, 0);
                }}
                title="Open Journey Map"
                aria-label="Open Journey Map"
                className="header-map-button" // Existing class for styling
                size="small" // Existing size
                icon={
                  <span 
                    className="material-icons-round" 
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      lineHeight: 1,
                      fontSize: 'inherit',
                      height: '1em',  // This is key for Material Icons
                      width: '1em'    // This ensures proper dimensions
                    }}
                  >
                    location_on
                  </span>
                }
              />
              {hasUnseenMapUpdate && <span className="map-update-notification-dot"></span>}
            </div>
          </div>

          {/* Center: Dominant visual token count */}
          <div className="header-center-token">
            <div
              className="token-display"
              onClick={toggleTokenWalletModal}
              tabIndex="0"
              title="View Tokens" // Updated title
            >
              {/* Removed old {animatingCoins.map(...)} for float up animation */}
              {/* Changed token icon to Material Icons "monetization_on" */}
              <span className="material-icons-round token-emoji-icon" aria-hidden="true">account_balance</span>
              <span className="token-count">{tokensEarned ?? 0}</span>
            </div>
          </div>

          {/* Right: Help Icon */}
          <div className="header-right-placeholder">
            <EnhancedButton
              variant="tertiary"
              size="small"
              onClick={() => setIsHelpModalOpen(true)}
              title="How to Play"
              aria-label="Open help modal"
              className="header-help-button"
              icon={
                <span 
                  className="material-icons-round" 
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    lineHeight: 1,
                    fontSize: 'inherit',
                    height: '1em',  // This is key for Material Icons
                    width: '1em'    // This ensures proper dimensions
                  }}
                >
                  help_outline
                </span>
              }

            />
          </div>
        </div>
      </header>
      <HowToPlayModal isOpen={isHelpModalOpen} onClose={() => setIsHelpModalOpen(false)} />
    </>
  );
};

export default Header;