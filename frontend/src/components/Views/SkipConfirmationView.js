// improved_code.js
import React, { useEffect } from 'react';
import styled, { keyframes } from 'styled-components';
import { useGameStore } from '../../state/gameStore';
import { EnhancedButton } from '../common/AdventureComponents';
import LoadingSpinner from '../common/LoadingSpinner';

const TOKEN_PENALTY_SKIP_PUZZLE = 50;

// Animations
const fadeInUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const fadeIn = keyframes`
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
`;

// Main Overlay
const SkipOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(var(--color-surface-rgb), 0.75); /* Themed: Darker overlay */
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
  backdrop-filter: blur(4px);
  animation: ${fadeIn} 0.3s ease-out;
`;

// Modal Container
const SkipModal = styled.div`
  background: var(--color-neutral); /* Themed: Parchment Cream */
  color: var(--color-surface); /* Themed: Default text Rich Mahogany */
  border-radius: var(--border-radius-large, 24px); /* Themed: Large radius */
  padding: 28px 24px;
  max-width: 380px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: var(--elevation-4); /* Themed: Elevation */
  animation: ${fadeInUp} 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  text-align: center;
  position: relative;
  border: 1px solid var(--color-supporting); /* Themed: Weathered Bronze border */
  
  @media (max-width: 480px) {
    margin: 0.5rem;
    padding: 24px 20px;
    border-radius: var(--border-radius-medium, 20px); /* Themed */
    max-height: 85vh;
  }
  
  @media (max-width: 380px) {
    padding: 20px 16px;
    border-radius: var(--border-radius-small, 16px); /* Themed */
  }
`;

// Header Section
const SkipHeader = styled.div`
  margin-bottom: 24px;
  
  @media (max-width: 480px) {
    margin-bottom: 20px;
  }
`;

const SkipIcon = styled.div`
  width: 64px;
  height: 64px;
  background: var(--color-secondary); /* Themed: Adventure Orange */
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
  box-shadow: 0 6px 16px rgba(var(--color-secondary-rgb), 0.4); /* Themed shadow */
  
  .material-icons-round {
    font-size: 28px;
    color: var(--color-neutral); /* Themed: Parchment Cream icon */
  }
  
  @media (max-width: 480px) {
    width: 56px;
    height: 56px;
    margin-bottom: 14px;
    
    .material-icons-round {
      font-size: 24px;
    }
  }
`;

const SkipTitle = styled.h2`
  font-family: var(--font-family-primary-heading); /* Themed: Cinzel */
  font-weight: 700;
  font-size: var(--font-headline-small); /* Themed */
  color: var(--color-tertiary); /* Themed: Deep Ocean Blue */
  margin: 0 0 8px 0;
  line-height: 1.2;
  
  @media (max-width: 480px) {
    font-size: calc(var(--font-headline-small) * 0.9); /* Responsive */
    margin-bottom: 6px;
  }
`;

const SkipSubtitle = styled.p`
  font-family: var(--font-family-body); /* Themed: Roboto */
  font-size: var(--font-body-medium); /* Themed */
  color: var(--color-surface); /* Themed: Rich Mahogany */
  opacity: 0.8;
  margin: 0;
  line-height: 1.4;
  
  @media (max-width: 480px) {
    font-size: var(--font-body-small); /* Responsive */
  }
`;

// Location Info Section
const LocationInfo = styled.div`
  background: rgba(var(--color-surface-rgb), 0.05); /* Themed: Subtle surface tint */
  border-radius: var(--border-radius-medium, 16px); /* Themed */
  padding: 20px;
  margin-bottom: 24px;
  border: 1px solid rgba(var(--color-supporting-rgb), 0.2); /* Themed: Subtle bronze border */
  
  @media (max-width: 480px) {
    padding: 16px;
    margin-bottom: 20px;
    border-radius: var(--border-radius-small, 12px); /* Themed */
  }
`;

const LocationName = styled.h3`
  font-family: var(--font-family-secondary-heading); /* Themed: Roboto Condensed */
  font-weight: 600;
  font-size: var(--font-title-medium); /* Themed */
  color: var(--color-tertiary); /* Themed: Deep Ocean Blue */
  margin: 0 0 8px 0;
  line-height: 1.3;
  
  @media (max-width: 480px) {
    font-size: var(--font-title-small); /* Responsive */
    margin-bottom: 6px;
  }
`;

const LocationDescription = styled.p`
  font-family: var(--font-family-body); /* Themed: Roboto */
  font-size: var(--font-body-small); /* Themed */
  color: var(--color-surface); /* Themed: Rich Mahogany */
  margin: 0;
  line-height: 1.4;
  opacity: 0.8;
`;

// Token Warning (only shown when insufficient tokens)
const TokenWarning = styled.div`
  background: rgba(var(--color-secondary-rgb), 0.1); /* Themed: Adventure Orange tint */
  border: 1px solid rgba(var(--color-secondary-rgb), 0.3); /* Themed */
  border-radius: var(--border-radius-medium, 12px); /* Themed */
  padding: 16px;
  margin-bottom: 24px;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  text-align: left;
  
  .material-icons-round {
    color: var(--color-secondary); /* Themed: Adventure Orange */
    font-size: 20px;
    margin-top: 2px;
    flex-shrink: 0;
  }
  
  @media (max-width: 480px) {
    padding: 14px;
    margin-bottom: 20px;
    gap: 10px;
    
    .material-icons-round {
      font-size: 18px;
    }
  }
`;

const WarningText = styled.div`
  flex: 1;
  
  p {
    font-family: var(--font-family-body); /* Themed */
    font-size: var(--font-body-medium); /* Themed */
    color: var(--color-surface); /* Themed */
    margin: 0 0 6px 0;
    line-height: 1.4;
    
    &:last-child {
      margin-bottom: 0;
    }
    
    strong {
      font-weight: 600;
      color: var(--color-secondary); /* Themed: Adventure Orange for emphasis */
    }
  }
  
  @media (max-width: 480px) {
    p {
      font-size: var(--font-body-small); /* Responsive */
    }
  }
`;

// Action Buttons
const ActionButtons = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px; /* Increased gap */
  margin-bottom: 16px;
  
  @media (max-width: 480px) {
    gap: 12px; /* Adjusted */
    margin-bottom: 14px;
  }
  
  @media (max-width: 340px) {
    grid-template-columns: 1fr; /* Stack buttons on very small screens */
    gap: 10px; /* Adjusted */
  }
`;

// Confirmation Note
const ConfirmationNote = styled.div`
  padding: 12px 16px;
  background: rgba(var(--color-supporting-rgb), 0.1); /* Themed: Weathered Bronze tint */
  border-radius: var(--border-radius-medium, 12px); /* Themed */
  border: 1px solid rgba(var(--color-supporting-rgb), 0.2); /* Themed */
  
  p {
    font-family: var(--font-family-body); /* Themed */
    font-size: var(--font-body-small); /* Themed */
    color: var(--color-supporting); /* Themed: Weathered Bronze text */
    margin: 0;
    line-height: 1.4;
    font-style: italic;
  }
`;

// Loading/Error States
const StateContainer = styled.div`
  text-align: center;
  padding: 40px 20px;
  
  .material-icons-round {
    font-size: 3rem;
    margin-bottom: 1rem;
    color: var(--color-secondary); /* Themed: Adventure Orange for error/state icons */
  }
  
  h3 {
    font-family: var(--font-family-secondary-heading); /* Themed */
    color: var(--color-surface); /* Themed */
    margin: 0 0 0.5rem 0;
    font-size: var(--font-title-large); /* Themed */
  }
  
  p {
    font-family: var(--font-family-body); /* Themed */
    color: var(--color-surface); /* Themed */
    opacity: 0.8;
    margin: 0 0 1.5rem 0;
    font-size: var(--font-body-medium); /* Themed */
  }
  
  @media (max-width: 480px) {
    padding: 30px 15px;
    
    .material-icons-round {
      font-size: 2.5rem;
    }
    
    h3 {
      font-size: var(--font-title-medium); /* Responsive */
    }
    
    p {
      font-size: var(--font-body-small); /* Responsive */
    }
  }
`;

const ErrorActions = styled.div`
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
  
  @media (max-width: 480px) {
    gap: 8px;
  }
`;

const SkipConfirmationView = () => {
  const {
    currentStep,
    currentLocationIndex,
    locations,
    tokensEarned,
    setCurrentStep,
    skipPuzzle,
    isLoading,
    loadLocations,
    error
  } = useGameStore();

  // Load locations if not already loaded
  useEffect(() => {
    if (locations.length === 0 && !isLoading) {
      console.log('📍 SkipConfirmationView: Loading locations...');
      loadLocations().catch(err => {
        console.error('Failed to load locations:', err);
      });
    }
  }, [locations.length, isLoading, loadLocations]);

  if (currentStep !== 'skip_confirmation') {
    return null;
  }

  // Loading state
  if (isLoading && locations.length === 0) {
    return (
      <SkipOverlay>
        <SkipModal>
          <StateContainer>
            <LoadingSpinner size="large" />
            <h3>Loading location data...</h3>
          </StateContainer>
        </SkipModal>
      </SkipOverlay>
    );
  }

  // Error state
  if (error && locations.length === 0) {
    return (
      <SkipOverlay>
        <SkipModal>
          <StateContainer>
            <span className="material-icons-round">error</span>
            <h3>Unable to Load Location</h3>
            <p>{error}</p>
            <ErrorActions>
              <EnhancedButton 
                variant="primary"
                className="primary-action-button" /* Themed */
                onClick={() => loadLocations()} 
                disabled={isLoading}
                size="small" /* Keep size prop for Button's internal logic if any */
              >
                {isLoading ? 'Retrying...' : 'Retry'}
              </EnhancedButton>
              <EnhancedButton 
                variant="secondary"
                className="secondary-action-button" /* Themed */
                onClick={() => setCurrentStep('solving_puzzle')}
                size="small"
              >
                Go Back
              </EnhancedButton>
            </ErrorActions>
          </StateContainer>
        </SkipModal>
      </SkipOverlay>
    );
  }

  const location = locations[currentLocationIndex];
  const penalty = TOKEN_PENALTY_SKIP_PUZZLE;
  const hasEnoughTokens = tokensEarned >= penalty;

  if (!location) {
    return (
      <SkipOverlay>
        <SkipModal>
          <StateContainer>
            <span className="material-icons-round">location_off</span>
            <h3>Location Not Found</h3>
            <p>Unable to find location data for index {currentLocationIndex}</p>
            <EnhancedButton 
              variant="secondary"
              className="secondary-action-button" /* Themed */
              onClick={() => setCurrentStep('solving_puzzle')}
            >
              Go Back to Puzzle
            </EnhancedButton>
          </StateContainer>
        </SkipModal>
      </SkipOverlay>
    );
  }

  const handleConfirmSkip = async () => {
    if (!hasEnoughTokens) {
      return;
    }
    
    try {
      await skipPuzzle();
    } catch (error) {
      console.error('Failed to skip puzzle:', error);
    }
  };

  const handleCancelSkip = () => {
    setCurrentStep('solving_puzzle');
  };

  return (
    <SkipOverlay>
      <SkipModal>
        {/* Header */}
        <SkipHeader>
          <SkipIcon>
            <span className="material-icons-round">skip_next</span>
          </SkipIcon>
          <SkipTitle>Skip Puzzle?</SkipTitle>
          <SkipSubtitle>This action cannot be undone</SkipSubtitle>
        </SkipHeader>

        {/* Location Information */}
        <LocationInfo>
          <LocationName>{location.name}</LocationName>
          {location.description && (
            <LocationDescription>
              {location.description.length > 80 
                ? `${location.description.substring(0, 80)}...` 
                : location.description}
            </LocationDescription>
          )}
        </LocationInfo>

        {/* Token Warning (only shown when insufficient tokens) */}
        {!hasEnoughTokens && (
          <TokenWarning>
            <span className="material-icons-round">warning</span>
            <WarningText>
              <p>
                You need <strong>{penalty}</strong> tokens to skip this puzzle, 
                but you only have <strong>{tokensEarned}</strong> tokens.
              </p>
              <p>Try solving the puzzle or use a hint instead!</p>
            </WarningText>
          </TokenWarning>
        )}

        {/* Action Buttons */}
        <ActionButtons>
          <EnhancedButton
            variant="primary"
            className="primary-action-button" // Themed: "Keep Trying" as primary
            onClick={handleCancelSkip}
            disabled={isLoading}
            fullWidth
          >
            Keep Trying
          </EnhancedButton>
          <EnhancedButton
            variant="secondary"
            className="secondary-action-button" // Themed: "Skip" as secondary
            onClick={handleConfirmSkip}
            disabled={isLoading || !hasEnoughTokens}
            fullWidth
            style={!hasEnoughTokens ? {} : { // Filled orange if has enough tokens
              backgroundColor: 'var(--color-secondary)',
              borderColor: 'var(--color-secondary)',
              color: 'var(--color-neutral)'
            }}
          >
            {isLoading ? 'Skipping...' : `Skip (-${penalty})`}
          </EnhancedButton>
        </ActionButtons>

        {/* Confirmation Note (only shown when user has enough tokens) */}
        {hasEnoughTokens && (
          <ConfirmationNote>
            <p>
              You'll lose {penalty} tokens and move to the next location.
            </p>
          </ConfirmationNote>
        )}
      </SkipModal>
    </SkipOverlay>
  );
};

export default SkipConfirmationView;