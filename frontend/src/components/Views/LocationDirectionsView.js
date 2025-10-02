import React, { useState } from "react";
import styled, { keyframes } from "styled-components";
import MapModal from "../common/MapModal";
import LocationFlowProgress from "../common/LocationFlowProgress";
import { useGameStore } from "../../state/gameStore";
import BackButton from '../common/BackButton';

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

// Back Button Container
const BackButtonContainer = styled.div`
  position: relative;
  margin-bottom: 20px;
  z-index: 10;
  
  @media (max-width: 768px) {
    margin-bottom: 16px;
  }
  
  @media (max-width: 480px) {
    margin-bottom: 12px;
  }
`;

// Main Container
const DirectionsContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(
    135deg,
    var(--color-light-cream) 0%,
    var(--color-neutral) 100%
  );
  background-image: url("/assets/images/background/NextDestinationView.png");
  display: flex;
  flex-direction: column;
  position: relative;
`;

// Header
const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: transparent;
`;


const ProgressIndicator = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: var(--color-surface);
  font-weight: 500;
`;

// Main Content
const MainContent = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 20px;
  gap: 20px;
  max-width: 600px;
  margin: 0 auto;
  width: 100%;
`;

// Directions Card
const DirectionsCard = styled.div`
  background: var(--color-neutral);
  border: 2px solid var(--color-supporting);
  border-radius: 16px;
  padding: 24px;
  animation: ${fadeInUp} 0.8s ease-out;
  box-shadow: 0 8px 24px rgba(var(--color-surface-rgb), 0.15);
`;

const DirectionsHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
`;

const DirectionsIcon = styled.div`
  width: 48px;
  height: 48px;
  background: var(--color-primary);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-neutral);
  font-size: 24px;
`;

const DirectionsTitle = styled.h2`
  font-family: var(--font-family-primary-heading);
  font-size: 20px;
  font-weight: 700;
  color: var(--color-tertiary);
  margin: 0;
`;

const DestinationInfo = styled.div`
  background: var(--color-light-cream);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  text-align: center;
  border: 1px solid var(--color-supporting);
`;

const DestinationLabel = styled.div`
  font-family: var(--font-family-secondary-heading);
  font-size: 12px;
  font-weight: 600;
  color: var(--color-surface);
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 8px;
`;

const DestinationName = styled.h3`
  font-family: var(--font-family-primary-heading);
  font-size: 18px;
  font-weight: 700;
  color: var(--color-tertiary);
  margin: 0;
`;

// Character Guidance Section
const CharacterGuidance = styled.div`
  background: var(--color-tan);
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 20px;
  border-left: 4px solid var(--color-primary);
`;

const CharacterName = styled.div`
  font-family: var(--font-family-primary-heading);
  font-weight: 700;
  font-size: 14px;
  color: var(--color-tertiary);
  margin-bottom: 8px;
  text-transform: uppercase;
`;

const CharacterText = styled.div`
  font-family: var(--font-family-body);
  font-size: 14px;
  line-height: 1.5;
  color: var(--color-surface);
`;

// Navigation Options
const NavigationOptions = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
`;

const NavigationButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--color-neutral);
  border: 2px solid var(--color-primary);
  border-radius: 12px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover:not(:disabled) {
    background: var(--color-primary);
    color: var(--color-neutral);
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(var(--color-primary-rgb), 0.3);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const ButtonContent = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const ButtonIcon = styled.div`
  font-size: 20px;
`;

const ButtonText = styled.div`
  text-align: left;
`;

const ButtonTitle = styled.div`
  font-family: var(--font-family-secondary-heading);
  font-weight: 600;
  font-size: 14px;
  color: inherit;
`;

const ButtonDescription = styled.div`
  font-family: var(--font-family-body);
  font-size: 12px;
  color: var(--color-surface);
  margin-top: 2px;
`;

const ArrowIcon = styled.div`
  font-size: 16px;
  color: var(--color-surface);
`;

// Arrival Section
const ArrivalSection = styled.div`
  background: var(--color-light-cream);
  border-radius: 12px;
  padding: 16px;
  margin-top: 20px;
  border: 1px solid var(--color-supporting);
`;

const ArrivalTitle = styled.h4`
  font-family: var(--font-family-secondary-heading);
  font-size: 14px;
  font-weight: 600;
  color: var(--color-tertiary);
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const ArrivalButton = styled.button`
  background: var(--color-primary);
  color: var(--color-secondary);
  border: none;
  border-radius: 12px;
  padding: 16px 24px;
  font-family: var(--font-family-secondary-heading);
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  width: 100%;
  text-transform: uppercase;
  letter-spacing: 0.5px;

  &:hover:not(:disabled) {
    background: var(--color-secondary);
    color: var(--color-neutral);
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(var(--color-primary-rgb), 0.3);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

// Info Note
const InfoNote = styled.div`
  background: rgba(var(--color-primary-rgb), 0.1);
  border: 1px solid var(--color-primary);
  border-radius: 8px;
  padding: 12px;
  font-family: var(--font-family-body);
  font-size: 12px;
  line-height: 1.3;
  color: var(--color-surface);
  text-align: center;
  margin: 16px 0;
`;

const LocationDirectionsView = () => {
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);
  const {
    locations,
    currentLocationIndex,
    setCurrentStep,
    progressToTaskIntro,
    isLoading,
    addTokens,
  } = useGameStore();

  const currentLocation = locations[currentLocationIndex];

  const handleGoBack = () => {
    if (isLoading) return;
    setCurrentStep("location_intro");
  };

  const handleMazeMapsNavigation = () => {
    if (currentLocation?.directions?.mazeMapsUrl) {
      window.open(currentLocation.directions.mazeMapsUrl, "_blank");
    }
  };

  const handleGoogleMapsNavigation = () => {
    if (currentLocation?.directions?.googleMapsUrl) {
      window.open(currentLocation.directions.googleMapsUrl, "_blank");
    }
  };

  const handleInAppMap = () => {
    setIsMapModalOpen(true);
  };

  const handleArrivalConfirmation = () => {
    // Award tokens for arrival
    addTokens(10, `Arrived at ${currentLocation.name}`);

    // Move to task introduction following the required flow: directions → task
    progressToTaskIntro();
  };

  if (!currentLocation) {
    return (
      <DirectionsContainer>
        <MainContent>
          <div style={{ textAlign: "center", padding: "40px" }}>
            <p>Loading directions...</p>
          </div>
        </MainContent>
      </DirectionsContainer>
    );
  }

  return (
    <DirectionsContainer>
      <MainContent>
        <LocationFlowProgress />

        <DirectionsCard>
          <DestinationInfo>
            <DestinationLabel>🎯 Next Destination</DestinationLabel>
            <DestinationName>{currentLocation.name}</DestinationName>
          </DestinationInfo>

          <CharacterGuidance>
            <CharacterName>Koj:</CharacterName>
            <NavigationOptions>
              <NavigationButton
                onClick={handleMazeMapsNavigation}
                disabled={isLoading}
              >
                <ButtonContent>
                  <ButtonIcon>🗺️</ButtonIcon>
                  <ButtonText>
                    <ButtonTitle>MazeMaps Campus Navigation</ButtonTitle>
                    <ButtonDescription>
                      Interactive campus map with detailed indoor navigation
                    </ButtonDescription>
                  </ButtonText>
                </ButtonContent>
                <ArrowIcon>→</ArrowIcon>
              </NavigationButton>
            </NavigationOptions>
          </CharacterGuidance>

          <ArrivalSection>
            <ArrivalTitle>✅ Already at the location?</ArrivalTitle>
            <ArrivalButton
              onClick={handleArrivalConfirmation}
              disabled={isLoading}
            >
              I've Arrived - Start the Task! (+10 tokens)
            </ArrivalButton>
          </ArrivalSection>
        </DirectionsCard>
      </MainContent>

      {/* Map Modal */}
      <MapModal
        isOpen={isMapModalOpen}
        onClose={() => setIsMapModalOpen(false)}
      />
    </DirectionsContainer>
  );
};

export default LocationDirectionsView;
