import React, { useEffect, useState } from 'react';
import styled, { keyframes } from 'styled-components';
import { useGameStore } from '../../state/gameStore';
import { EnhancedButton, AdventureCard } from '../common/AdventureComponents';
import LoadingSpinner from '../common/LoadingSpinner';
// Modal import removed

// Animations
const fadeInUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

// Main Container - Consistent with other views
const FindingLocationContainer = styled.div`
  min-height: 100vh;
  background: var(--color-neutral); /* Use theme neutral color */
  background-image: url('/assets/images/background/FindingLocationBackground.png');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  position: relative;
  display: flex;
  flex-direction: column;
`;

// Main Content - Reduced spacing to match other views
const MainContent = styled.div`
  flex: 1;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 20px 20px 40px;
  position: relative;
  z-index: 2;
  min-height: calc(100vh - var(--header-height, 72px));
  
  @media (max-width: 768px) {
    padding: 16px 16px 30px;
  }
  
  @media (max-width: 480px) {
    padding: 12px 16px 24px;
  }
`;

// Game Card - Uses .view-game-card class from global.css for themed background/border
// const GameCard = styled.div` ... ` // Removed, using global class

// Destination Label - Styled as a title
const DestinationLabel = styled.div`
  color: var(--color-secondary); /* Adventure Orange */
  font-size: var(--font-headline-small); /* Title size, e.g., 1.5rem or theme variable */
  font-weight: 700; /* Bold */
  font-family: var(--font-family-primary-heading); /* Cinzel for titles */
  text-align: center;
  padding: 8px 0; /* Vertical padding */
  margin-bottom: 16px; /* Space below this label */
  display: block;

  .material-icons-round { /* If an icon is used within this label */
    font-size: 1.3rem; /* Adjust icon size */
    margin-right: 8px;
    vertical-align: middle; /* Align icon with text */
    color: var(--color-secondary); /* Adventure Orange for icon */
  }
  
  @media (max-width: 768px) {
    font-size: calc(var(--font-headline-small) * 0.9);
    .material-icons-round {
      font-size: 1.2rem;
    }
  }

  @media (max-width: 480px) {
    font-size: calc(var(--font-headline-small) * 0.8);
    margin-bottom: 12px;
    .material-icons-round {
      font-size: 1.1rem;
    }
  }
`;

// Location Name
const LocationName = styled.h2`
  font-family: var(--font-family-primary-heading); /* Cinzel */
  font-weight: 700;
  font-size: var(--font-headline-medium); /* Use theme variable */
  color: var(--color-tertiary); /* Deep Ocean Blue */
  margin: 0 0 32px 0;
  line-height: 1.3;
  word-wrap: break-word;
  hyphens: auto;
  
  @media (max-width: 768px) {
    font-size: var(--font-headline-small); /* Adjusted for tablet */
    margin-bottom: 28px;
  }
  
  @media (max-width: 480px) {
    font-size: calc(var(--font-headline-small) * 0.9); /* Adjusted for mobile */
    margin-bottom: 24px;
  }
`;

// Action Buttons Container
const ActionButtons = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px; /* Increased gap for M3 feel */
  width: 100%;
  
  @media (max-width: 480px) {
    gap: 12px; /* Adjusted for mobile */
  }
`;

const DirectionsInstructionText = styled.p`
  font-family: var(--font-family-body); /* Poppins */
  font-size: var(--font-body-small);   /* e.g., 12px */
  color: var(--color-surface);         /* Rich Mahogany or similar */
  opacity: 0.8;
  text-align: center;
  margin-top: 12px; /* Increased margin */
  margin-bottom: 0; /* Ensure no extra space if it's the last item */
`;

const AdPlaceholder = styled.div`
  width: 100%;
  height: 80px;
  background: linear-gradient(45deg, #f0f0f0 25%, transparent 25%), 
              linear-gradient(-45deg, #f0f0f0 25%, transparent 25%), 
              linear-gradient(45deg, transparent 75%, #f0f0f0 75%), 
              linear-gradient(-45deg, transparent 75%, #f0f0f0 75%);
  background-size: 20px 20px;
  background-position: 0 0, 0 10px, 10px -10px, -10px 0px;
  border: 2px dashed var(--color-supporting);
  border-radius: var(--border-radius-medium);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 24px 0;
  color: var(--color-supporting);
  font-family: var(--font-family-secondary-heading);
  font-weight: 600;
  font-size: var(--font-body-small);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  
  @media (max-width: 480px) {
    height: 60px;
    margin: 16px 0;
    font-size: 0.75rem;
  }
`;

const BackButton = styled(EnhancedButton)`
  margin-top: 16px;
  
  @media (max-width: 480px) {
    margin-top: 12px;
  }
`;

// Custom Button Styles - ArrivedButton and DirectionsButton specific styles removed
// They will now use className="primary-action-button" and className="secondary-action-button"

// Loading and Error States
const StateContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start; /* Keep content towards top */
  min-height: calc(100vh - var(--header-height, 72px));
  text-align: center;
  padding: 20px 20px 40px; /* Consistent padding */
  position: relative;
  z-index: 2;
  
  .material-icons-round { /* Icon for error/loading state */
    font-size: 4.5rem; /* Larger icon */
    margin-bottom: 1.5rem; /* More space */
    color: var(--color-secondary); /* Adventure Orange for emphasis */
  }
  
  h3 { /* Title for error/loading state */
    font-family: var(--font-family-secondary-heading); /* Poppins */
    color: var(--color-surface); /* Rich Mahogany */
    margin: 0 0 1rem 0; /* Adjusted margin */
    font-size: var(--font-headline-small); /* Use theme variable */
  }
  
  p { /* Description for error/loading state */
    font-family: var(--font-family-body); /* Poppins */
    color: var(--color-surface); /* Rich Mahogany, ensure readability */
    opacity: 0.8;
    margin: 0 0 2.5rem 0; /* More space before button */
    max-width: 400px;
  }
  
  /* Button inside StateContainer will use global styles */

  @media (max-width: 768px) {
    padding: 16px 16px 30px;
  }
  
  @media (max-width: 480px) {
    padding: 12px 16px 24px;
  }
`;

const FindingLocationView = () => {
  const {
    currentStep,
    currentLocationIndex,
    locations,
    handleArrived, // This is an async function from the store
    setCurrentStep,
    loadLocations,
    isLoading,
    error
  } = useGameStore();

  // const [isDirectionsModalOpen, setIsDirectionsModalOpen] = useState(false); // State for modal - REMOVED

  // Load locations if not already loaded
  useEffect(() => {
    if (locations.length === 0 && !isLoading) {
      console.log('📍 FindingLocationView: Loading locations...');
      loadLocations().catch(err => {
        console.error('Failed to load locations:', err);
      });
    }
  }, [locations.length, isLoading, loadLocations]);

  if (currentStep !== 'finding_location') {
    return null;
  }

  // Loading state
  if (isLoading && locations.length === 0) {
    return (
      <FindingLocationContainer>
        <StateContainer>
          <LoadingSpinner size="large" text="Loading destination..." />
        </StateContainer>
      </FindingLocationContainer>
    );
  }

  // Error state
  if (error && locations.length === 0) {
    return (
      <FindingLocationContainer>
        <StateContainer>
          <span className="material-icons-round">location_off</span>
          <h3>Location Unavailable</h3>
          <p>Unable to load location details</p>
          <EnhancedButton
            className="secondary-action-button" // Changed from variant="tonal"
            onClick={() => loadLocations()}
            disabled={isLoading}
            icon="refresh"
          >
            {isLoading ? 'Retrying...' : 'Try Again'}
          </EnhancedButton>
        </StateContainer>
      </FindingLocationContainer>
    );
  }

  const location = locations[currentLocationIndex];

  if (!location) {
    return (
      <FindingLocationContainer>
        <StateContainer>
          <span className="material-icons-round">help_outline</span>
          <h3>Location Not Found</h3>
          <p>This destination is currently unavailable</p>
        </StateContainer>
      </FindingLocationContainer>
    );
  }

  const onArrivedClick = async () => {
    try {
      await handleArrived();
    } catch (error) {
      console.error('Failed to handle arrival:', error);
    }
  };

  const googleMapsLinkSecure = location?.google_maps_link?.replace("http://", "https://");
  
  const handleDirectionsClick = (e) => {
    e.preventDefault();
    window.open(googleMapsLinkSecure, '_blank', 'noopener,noreferrer');
  };

  const handleBack = () => {
    setCurrentStep('next_destination');
  };

  return (
    <FindingLocationContainer>
      <MainContent>
        <div className="view-game-card">
          <DestinationLabel>
            <span className="material-icons-round">explore</span>
            Next Destination
          </DestinationLabel>
          
          <LocationName>{location.name}</LocationName>

          <ActionButtons>
            {/* "Get Directions" button moved above "Get Clues" button */}
            {location.google_maps_link && (
              <EnhancedButton
                onClick={handleDirectionsClick}
                className="brown-action-button"
                fullWidth
                size="large"
                icon="directions"
              >
                Get Directions
              </EnhancedButton>
            )}
            <EnhancedButton
              variant="primary"
              className="primary-action-button" // This should be styled as the main positive action
              onClick={onArrivedClick}
              disabled={isLoading}
              size="large"
            >
              {isLoading ? 'Processing...' : 'GET CLUES'}
            </EnhancedButton>
          </ActionButtons>

          {location.google_maps_link && (
            <DirectionsInstructionText>
              Directions will open in Google Maps. Please return to the app to continue!
            </DirectionsInstructionText>
          )}

          <AdPlaceholder>
            Advertisement Space
          </AdPlaceholder>

          <BackButton
            className="secondary-action-button"
            onClick={handleBack}
            icon="arrow_back"
            fullWidth
          >
            Back to Destination
          </BackButton>
        </div>
      </MainContent>
    </FindingLocationContainer>
  );
};

export default FindingLocationView;