import React, { useEffect } from 'react';
import styled, { keyframes } from 'styled-components';
import { EnhancedButton, AdventureProgressBar } from '../common/AdventureComponents';
import LoadingSpinner from '../common/LoadingSpinner';
import { useGameStore } from '../../state/gameStore';

// Animations
const fadeInUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(40px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const float = keyframes`
  0%, 100% { 
    transform: translateY(0px);
  }
  50% { 
    transform: translateY(-6px);
  }
`;

// Main Container
const NextDestinationContainer = styled.div`
  min-height: 100vh;
  background-image: url('/assets/images/background/NextDestinationView.png');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  position: relative;
  display: flex;
  flex-direction: column;
`;

// Main Content - Reduced spacing to match StartScreen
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

// Game Card Design
const GameCard = styled.div`
  background: rgba(242, 239, 232, 0.97);
  backdrop-filter: blur(20px);
  border-radius: 28px;
  padding: 32px 28px 40px;
  max-width: 340px;
  width: 100%;
  box-shadow: 
    0 25px 50px rgba(57, 50, 44, 0.15),
    0 0 0 1px rgba(202, 173, 131, 0.2) inset;
  animation: ${fadeInUp} 0.8s cubic-bezier(0.4, 0, 0.2, 1);
  text-align: center;
  position: relative;
  overflow: hidden;
  border: 1px solid rgba(202, 173, 131, 0.3);
  margin-top: 20px;
  
  @media (max-width: 768px) {
    margin: 16px 16px 0;
    max-width: none;
    border-radius: 24px;
  }
  
  @media (max-width: 480px) {
    padding: 28px 24px 36px;
    border-radius: 20px;
    margin: 12px 16px 0;
  }
`;

// Location Badge - Styled as a title
const LocationBadge = styled.div`
  color: var(--color-tertiary); /* Deep Ocean Blue */
  font-size: 1.8rem; /* Title size */
  font-weight: 700; /* Bold */
  font-family: var(--font-family-primary-heading); /* Cinzel for titles */
  text-align: center; /* Ensure it's centered if it's the main title */
  padding: 8px 0; /* Some vertical padding, no horizontal if full width */
  /* Removed background-color, border-radius, text-transform, letter-spacing, box-shadow */
  display: block; /* Make it block to take full width if needed, or inline-block if within a flex container that centers */
  margin-bottom: 8px; /* Space below the title */

  .material-icons-round { /* Styling for icon inside badge if any */
    font-size: 1.6rem; /* Adjust icon size to match text */
    margin-right: 8px;
    vertical-align: middle; /* Align icon with text */
  }
  
  @media (max-width: 768px) {
    font-size: 1.6rem;
    .material-icons-round {
      font-size: 1.4rem;
    }
  }

  @media (max-width: 480px) {
    font-size: 1.4rem; /* Smaller title for mobile */
    .material-icons-round {
      font-size: 1.2rem;
    }
  }
`;

// Badges Container
const BadgesContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px; /* Spacing between badges */
  margin-bottom: 24px; /* Space below badges block */

  @media (max-width: 480px) {
    gap: 8px;
    margin-bottom: 20px;
  }
`;

// Description Text - Body Text Typography
const DescriptionText = styled.p`
  /* Body Text - Regular 16-18px, Rich Mahogany */
  font-size: var(--typography-body-size);
  font-weight: var(--typography-body-weight);
  color: var(--typography-body-color);
  line-height: var(--typography-body-line-height);
  letter-spacing: var(--typography-body-letter-spacing);
  font-family: var(--font-family-body);
  margin: 0 0 var(--spacing-extra-large) 0;
`;

// Location Image
const LocationImage = styled.div`
  width: 180px; /* Enlarged */
  height: 180px; /* Enlarged */
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  border-radius: 28px; /* Adjusted border-radius */
  margin: 0 auto 24px; /* Adjusted margin */
  position: relative;
  animation: ${float} 3s ease-in-out infinite;
  box-shadow: 0 10px 30px rgba(var(--color-surface-rgb), 0.2); /* Themed shadow */
  border: 4px solid var(--color-neutral); /* Themed border, e.g., Parchment Cream */
  
  &::before { /* Optional overlay, can be removed if image is strong */
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(135deg, 
      rgba(var(--color-primary-rgb), 0.05) 0%,
      rgba(var(--color-accent-rgb), 0.05) 100%);
    border-radius: 24px; /* Match parent's adjusted border-radius */
  }
  
  @media (max-width: 480px) {
    width: 140px; /* Enlarged for mobile */
    height: 140px; /* Enlarged for mobile */
    margin-bottom: 20px; /* Adjusted margin */
    border-radius: 20px; /* Adjusted for mobile */
    &::before {
      border-radius: 16px; /* Match parent's mobile border-radius */
    }
  }
`;

// Fallback icon for when no image
const LocationIcon = styled.div`
  width: 180px; /* Enlarged */
  height: 180px; /* Enlarged */
  background: linear-gradient(135deg, var(--color-tertiary) 0%, var(--color-supporting) 100%); /* Themed gradient */
  border-radius: 28px; /* Adjusted border-radius */
  margin: 0 auto 24px; /* Adjusted margin */
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  animation: ${float} 3s ease-in-out infinite;
  box-shadow: 0 10px 30px rgba(var(--color-tertiary-rgb), 0.3); /* Themed shadow */
  border: 4px solid var(--color-neutral);
  
  &::before { /* Decorative element, can be simplified or removed */
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 120px; /* Adjusted size */
    height: 120px; /* Adjusted size */
    background: rgba(var(--color-neutral-rgb), 0.15); /* Lighter overlay */
    border-radius: 20px; /* Adjusted */
  }
  
  .material-icons-round {
    font-size: 70px; /* Enlarged icon */
    color: var(--color-neutral); /* Parchment Cream icon color */
    position: relative;
    z-index: 1;
  }
  
  @media (max-width: 480px) {
    width: 140px; /* Enlarged for mobile */
    height: 140px; /* Enlarged for mobile */
    margin-bottom: 20px; /* Adjusted margin */
    border-radius: 20px; /* Adjusted for mobile */
    
    &::before {
      width: 90px;
      height: 90px;
      border-radius: 16px;
    }
    
    .material-icons-round {
      font-size: 55px; /* Adjusted for mobile */
    }
  }
`;

// Time Badge (if used, style similarly to LocationBadge)
const TimeBadge = styled.div`
  background-color: var(--color-tertiary); /* Deep Ocean Blue */
  color: var(--color-neutral); /* Parchment Cream */
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 600;
  /* margin-bottom removed, handled by BadgesContainer */
  display: inline-flex;
  align-items: center;
  gap: 6px;
  box-shadow: 0 4px 12px rgba(var(--color-tertiary-rgb), 0.3);
  
  .material-icons-round {
    font-size: 18px; /* Adjusted icon size */
  }
  
  @media (max-width: 480px) {
    font-size: 13px;
    padding: 6px 14px;
    
    .material-icons-round {
      font-size: 16px;
    }
  }
`;

// Progress Indicator, ProgressBar, ProgressText removed

// Action Button - Will use global .primary-action-button, specific styles here can be removed or merged
// For now, we assume it will get the .primary-action-button class from JSX
// const ActionButton = styled.button` ... ` // Removed, will use className

// Loading and Error States
const StateContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  min-height: calc(100vh - var(--header-height, 72px));
  text-align: center;
  padding: 20px 20px 40px;
  position: relative;
  z-index: 2;
  
  .material-icons-round {
    font-size: 4rem;
    margin-bottom: 1rem;
    color: var(--color-olive);
  }
  
  h3 {
    color: var(--color-dark-brown);
    margin: 0 0 0.5rem 0;
    font-size: 1.5rem;
  }
  
  p {
    color: var(--color-olive);
    margin: 0 0 2rem 0;
    max-width: 400px;
  }
  
  @media (max-width: 768px) {
    padding: 16px 16px 30px;
  }
  
  @media (max-width: 480px) {
    padding: 12px 16px 24px;
  }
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

const NextDestinationView = () => {
  
  const {
    currentStep,
    currentLocationIndex,
    locations,
    completedLocations,
    setCurrentStep,
    loadLocations,
    isLoading,
    error
  } = useGameStore();

  // Load locations if not already loaded
  useEffect(() => {
    if (locations.length === 0 && !isLoading) {
      console.log('📍 NextDestinationView: Loading locations...');
      loadLocations().catch(err => {
        console.error('Failed to load locations:', err);
      });
    }
  }, [locations.length, isLoading, loadLocations]);

  if (currentStep !== 'next_destination') {
    return null;
  }

  // Calculate progress
  const totalLocations = locations.length || 0;
  const completedCount = completedLocations.length || 0;
  const progressPercentage = totalLocations > 0 ? (completedCount / totalLocations) * 100 : 0;

  // Default background for loading/error states
  const defaultBackground = 'linear-gradient(135deg, var(--color-light-cream) 0%, var(--light-green) 100%)';

  // Loading state
  if (isLoading && locations.length === 0) {
    return (
      <NextDestinationContainer style={{ background: defaultBackground }}>
        <StateContainer>
          <LoadingSpinner size="large" text="Loading destination..." />
        </StateContainer>
        
      </NextDestinationContainer>
    );
  }

  // Error state
  if (error && locations.length === 0) {
    return (
      <NextDestinationContainer style={{ background: defaultBackground }}>
        <StateContainer>
          <span className="material-icons-round">error</span>
          <h3>Unable to Load Destination</h3>
          <p>{error}</p>
          <EnhancedButton
            variant="secondary"
            onClick={() => loadLocations()} 
            disabled={isLoading}
            loading={isLoading}
            icon={<span className="material-icons-round">refresh</span>}
          >
            {isLoading ? 'Retrying...' : 'Retry'}
          </EnhancedButton>
        </StateContainer>
      </NextDestinationContainer>
    );
  }

  const location = locations[currentLocationIndex];

  if (!location) {
    return (
      <NextDestinationContainer style={{ background: defaultBackground }}>
        <StateContainer>
          <span className="material-icons-round">location_off</span>
          <h3>Location Not Found</h3>
          <p>Unable to find location data for index {currentLocationIndex}</p>
        </StateContainer>
      </NextDestinationContainer>
    );
  }

  const handleLetsGo = () => {
    setCurrentStep('finding_location');
  };

  // Background for the view, can use theme variables if defined for page backgrounds
  const viewBackground = 'var(--color-neutral)'; // Default to Parchment Cream

  const locationImageUrl = location.loc_image 
    ? `${process.env.PUBLIC_URL}${location.loc_image}` // Assuming PUBLIC_URL is correctly set up
    : null;

  return (
    <NextDestinationContainer>
      {/* Main Content */}
      <MainContent>
        {/* GameCard uses .view-game-card class from global.css which has themed background and border */}
        <div className="view-game-card">
          {/* LocationBadge is now styled as a main title, BadgesContainer might not be needed or needs restructuring if TimeBadge is kept alongside */}
          <LocationBadge>
            {/* Icon can be part of the LocationBadge's new style or removed if it's purely text title now */}
            {/* <span className="material-icons-round">place</span> */}
            {location.name}
          </LocationBadge>

          {location.time_to_next && (
            <BadgesContainer> {/* This container might need adjustment if LocationBadge is now a full-width title */}
                <TimeBadge>
                  <span className="material-icons-round">directions_walk</span>
                  {location.time_to_next} {parseInt(location.time_to_next, 10) === 1 ? 'min' : 'mins'}
                </TimeBadge>
            </BadgesContainer>
          )}
          
          {/* Location Image or Icon */}
          {locationImageUrl ? (
            <LocationImage 
              style={{ backgroundImage: `url(${locationImageUrl})` }}
              aria-label={`Image of ${location.name}`}
            />
          ) : (
            <LocationIcon aria-label="Default location icon">
              <span className="material-icons-round">explore</span> {/* Changed to explore icon */}
            </LocationIcon>
          )}
          
          <DescriptionText>
            {location.description}
          </DescriptionText>
          
          <AdPlaceholder>
            Advertisement Space
          </AdPlaceholder>
          
          {/* Progress Bar showing overall hunt progress */}
          <div style={{ margin: 'var(--spacing-large) 0' }}>
            <AdventureProgressBar
              value={completedCount}
              max={totalLocations}
              title="Treasure Hunt Progress"
              variant="treasure"
              showPercentage={true}
            />
          </div>
          
          <EnhancedButton
            variant="primary"
            size="large"
            onClick={handleLetsGo}
            icon={<span className="material-icons-round">arrow_forward</span>}
            style={{ width: "100%" }}
            hapticFeedback={true}
          >
            Let's Go
          </EnhancedButton>
        </div>
      </MainContent>

      {/* Modals are handled globally in App.js */}
    </NextDestinationContainer>
  );
};

export default NextDestinationView;

