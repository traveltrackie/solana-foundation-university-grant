import React from "react";
import styled, { keyframes } from "styled-components";
import { useGameStore } from "../../state/gameStore";
import LocationFlowProgress from "../common/LocationFlowProgress";
import BackButton from "../common/BackButton";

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
const LocationContainer = styled.div`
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

// Location Introduction Card
const LocationCard = styled.div`
  background: var(--color-neutral);
  border: 2px solid var(--color-supporting);
  border-radius: 16px;
  padding: 24px;
  animation: ${fadeInUp} 0.8s ease-out;
  box-shadow: 0 8px 24px rgba(var(--color-surface-rgb), 0.15);
`;

const LocationHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
`;

const LocationIcon = styled.div`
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

const LocationTitle = styled.h2`
  font-family: var(--font-family-primary-heading);
  font-size: 20px;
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

// Action Buttons
const ActionSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 20px;
`;

const PrimaryButton = styled.button`
  background: var(--color-primary);
  color: var(--color-secondary);
  border: 2px solid var(--color-primary);
  border-radius: 12px;
  padding: 16px 24px;
  font-family: var(--font-family-secondary-heading);
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  text-transform: uppercase;
  letter-spacing: 0.5px;

  &:hover:not(:disabled) {
    background: var(--color-neutral);
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(var(--color-primary-rgb), 0.3);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const SecondaryButton = styled.button`
  background: transparent;
  color: var(--color-supporting);
  border: 2px solid var(--color-primary);
  border-radius: 12px;
  padding: 14px 24px;
  font-family: var(--font-family-secondary-heading);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover:not(:disabled) {
    background: var(--color-primary);
    color: var(--color-neutral);
    transform: translateY(-1px);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const LocationIntroView = () => {
  const {
    locations,
    currentLocationIndex,
    setCurrentStep,
    progressToDirections,
    progressToTaskIntro,
    isLoading,
  } = useGameStore();

  const currentLocation = locations[currentLocationIndex];

  const handleGoBack = () => {
    if (isLoading) return;

    if (currentLocationIndex > 0) {
      // Go back to previous location's completion or directions
      setCurrentStep("location_directions");
    } else {
      // Go back to character intro if at first location
      setCurrentStep("character_intro_start");
    }
  };

  const handleGetDirections = () => {
    // Move to directions view following the required flow: location → explanation → directions
    progressToDirections();
  };

  const handleSkipToTask = () => {
    // Skip directly to task introduction (still following flow: location → explanation → task)
    progressToTaskIntro();
  };

  if (!currentLocation) {
    return (
      <LocationContainer>
        <MainContent>
          <div style={{ textAlign: "center", padding: "40px" }}>
            <p>Loading location information...</p>
          </div>
        </MainContent>
      </LocationContainer>
    );
  }

  // Get location icon based on location type/name
  const getLocationIcon = (locationName) => {
    if (locationName.includes("Student Union")) return "🏢";
    if (locationName.includes("Trophy")) return "🏆";
    if (locationName.includes("Pharmacy")) return "💊";
    if (locationName.includes("Code Room")) return "💻";
    if (locationName.includes("Sports")) return "🏃";
    if (locationName.includes("Society")) return "👥";
    if (locationName.includes("Synergy")) return "💡";
    return "📍";
  };

  return (
    <LocationContainer>
      <MainContent>
        <LocationFlowProgress />

        <LocationCard>
          <LocationHeader>
            <LocationIcon>{getLocationIcon(currentLocation.name)}</LocationIcon>
            <LocationTitle>{currentLocation.name}</LocationTitle>
          </LocationHeader>

          <CharacterGuidance>
            <CharacterName>Koj:</CharacterName>
            <CharacterText>{currentLocation.description}</CharacterText>
          </CharacterGuidance>

          <ActionSection>
            <PrimaryButton onClick={handleGetDirections} disabled={isLoading}>
              🧭 Get Directions to This Location
            </PrimaryButton>

            <SecondaryButton onClick={handleSkipToTask} disabled={isLoading}>
              Already Here? Skip to Task
            </SecondaryButton>
          </ActionSection>
        </LocationCard>
      </MainContent>
    </LocationContainer>
  );
};

export default LocationIntroView;
