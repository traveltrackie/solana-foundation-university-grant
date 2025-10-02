import React, { useState, useEffect } from "react";
import styled, { keyframes } from "styled-components";
import { EnhancedButton } from "../common/AdventureComponents";
import LoadingSpinner from "../common/LoadingSpinner";
import Header from "../Layout/Header";
import TermsAndConditionsModal from "../common/TermsAndConditionsModal";
import { useGameStore } from "../../state/gameStore";
import { gameAPI } from "../../services/api";

// Simplified animations for better performance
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

const gentleFloat = keyframes`
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-8px); }
`;

const StartContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f5f5 0%, #e8e8e8 100%);
  background-image: url("/assets/images/background/StartScreenBackground.png");
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  position: relative;
  display: flex;
  flex-direction: column;

  /* Fallback gradient if background image fails to load */
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(135deg, 
      rgba(var(--color-primary-rgb), 0.1) 0%, 
      rgba(var(--color-secondary-rgb), 0.1) 50%,
      rgba(var(--color-tertiary-rgb), 0.1) 100%);
    z-index: 1;
  }
`;

// Main Content - Reduced spacing and changed alignment
const MainContent = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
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

const WelcomeCard = styled.div`
  background-color: var(--color-neutral);
  backdrop-filter: blur(10px);
  border-radius: 28px;
  padding: 32px 28px 40px;
  max-width: 400px;
  width: 100%;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15),
    0 1px 0px rgba(255, 255, 255, 0.4) inset;
  border: 1px solid var(--color-supporting);
  animation: ${fadeInUp} 0.6s ease-out;
  text-align: center;
  margin-top: 20px;

  @media (max-width: 768px) {
    padding: 28px 24px 36px;
    border-radius: 24px;
    margin: 16px 16px 0;
    max-width: none;
  }

  @media (max-width: 480px) {
    padding: 28px 24px 36px;
    border-radius: 24px;
    margin: 12px 16px 0;
  }
`;



const GameIcon = styled.div`
  width: 80px;
  height: 80px;
  background-image: url("/assets/images/others/campus_icon.png");
  background-size: contain;
  background-repeat: no-repeat;
  background-position: center;
  border-radius: 50%;
  margin: 0 auto 24px;
  box-shadow: 0 8px 20px rgba(var(--color-supporting-rgb), 0.3);
  animation: ${gentleFloat} 3s ease-in-out infinite;
  border: 3px solid var(--color-neutral);
  
  /* Fallback background if image doesn't load */
  background-color: var(--color-primary);
  
  /* Add a campus-themed icon using CSS if image fails */
  &::after {
    content: '🏫';
    font-size: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
  }

  @media (max-width: 768px) {
    width: 70px;
    height: 70px;
    margin-bottom: 20px;
    
    &::after {
      font-size: 35px;
    }
  }

  @media (max-width: 480px) {
    width: 60px;
    height: 60px;
    margin-bottom: 16px;
    
    &::after {
      font-size: 30px;
    }
  }
`;

const WelcomeTitle = styled.h2`
  /* Primary Headlines - Bold 28-32px, Deep Ocean Blue */
  font-size: var(--typography-primary-headline-size);
  font-weight: var(--typography-primary-headline-weight);
  color: var(--typography-primary-headline-color);
  line-height: var(--typography-primary-headline-line-height);
  letter-spacing: var(--typography-primary-headline-letter-spacing);
  font-family: var(--font-family-primary-heading);
  margin: 0 0 var(--spacing-medium) 0;
  text-shadow: 0 1px 2px rgba(var(--color-surface-rgb), 0.2);
`;

const WelcomeSubtitle = styled.p`
  /* Body Text - Regular 16-18px, Rich Mahogany */
  font-size: var(--typography-body-size);
  font-weight: var(--typography-body-weight);
  color: var(--typography-body-color);
  line-height: var(--typography-body-line-height);
  letter-spacing: var(--typography-body-letter-spacing);
  font-family: var(--font-family-body);
  margin: 0 0 var(--spacing-large) 0;
`;

const TermsLink = styled.button`
  background: none;
  border: none;
  color: var(--color-secondary);
  font-family: var(--font-family-body);
  font-size: 12px;
  text-decoration: underline;
  cursor: pointer;
  margin-top: 16px;
  padding: 4px 8px;
  border-radius: 4px;
  transition: all 0.2s ease;

  &:hover {
    color: var(--color-primary);
    background-color: rgba(var(--color-primary-rgb), 0.1);
  }

  @media (max-width: 480px) {
    font-size: 11px;
    margin-top: 12px;
  }
`;

// WelcomeDescription removed

const ActionButtons = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;

  @media (max-width: 480px) {
    gap: 10px;
  }
`;

// LanguageSelectorContainer, LanguageOptionLabel, and HiddenRadio styled components are removed

const StartButtonContainer = styled.div`
  position: relative;
  width: 100%;
`;

const MapLink = styled.button`
  background: none;
  border: none;
  color: var(--color-secondary);
  font-family: var(--font-family-secondary-heading);
  font-size: 14px;
  font-weight: 600;
  text-decoration: underline;
  cursor: pointer;
  margin: 8px 0 16px;
  padding: 4px 8px;
  border-radius: 4px;
  transition: all 0.2s ease;

  &:hover {
    color: var(--color-primary);
    background-color: rgba(var(--color-primary-rgb), 0.1);
    transform: translateY(-1px);
  }

  &:active {
    transform: translateY(0);
  }

  @media (max-width: 480px) {
    font-size: 13px;
    margin: 6px 0 12px;
  }
`;

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
  animation: ${fadeInUp} 0.3s ease-out;
`;

const ModalContent = styled.div`
  background: var(--color-neutral);
  border-radius: 16px;
  padding: 24px;
  max-width: 90vw;
  max-height: 90vh;
  overflow: hidden;
  position: relative;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
  border: 1px solid var(--color-supporting);

  @media (max-width: 768px) {
    padding: 16px;
    border-radius: 12px;
  }
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
`;

const ModalTitle = styled.h3`
  font-family: var(--font-family-primary-heading);
  font-size: 20px;
  color: var(--color-tertiary);
  margin: 0;

  @media (max-width: 480px) {
    font-size: 18px;
  }
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: var(--color-tertiary);
  padding: 4px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;

  &:hover {
    background-color: rgba(var(--color-tertiary-rgb), 0.1);
    transform: scale(1.1);
  }
`;

const MapImage = styled.img`
  width: 100%;
  height: auto;
  max-height: 70vh;
  object-fit: contain;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
`;

const StartScreen = () => {
  const [isStarting, setIsStarting] = useState(false);
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);
  const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const {
    setGameStarted,
    setCurrentStep,
    setSessionId,
    setStartTime,
    setError,
    locations,
    loadLocations,
  } = useGameStore();

  // Load locations to get the correct count
  useEffect(() => {
    if (locations.length === 0) {
      loadLocations().catch((err) => {
        console.error("Failed to load locations:", err);
      });
    }
  }, [locations.length, loadLocations]);

  const startHuntProcess = async () => {
    setIsStarting(true);
    setError(null);

    try {
      const response = await gameAPI.startHunt();

      setSessionId(response.session_id);
      setStartTime(Date.now());
      setGameStarted(true);
      // Start with character introduction instead of instructions
      setCurrentStep("character_intro_group_size");
    } catch (error) {
      console.error("Failed to start hunt:", error);
      setError(error.message);
    } finally {
      setIsStarting(false);
    }
  };

  const handleStartHunt = async () => {
    // Check if terms have been accepted
    if (!termsAccepted) {
      setIsTermsModalOpen(true);
      return;
    }

    await startHuntProcess();
  };

  const handleTermsAccept = () => {
    setTermsAccepted(true);
    setIsTermsModalOpen(false);
    // Automatically start the hunt after accepting terms
    startHuntProcess();
  };

  // handleHelp and handleLanguageChange methods are removed

  return (
    <StartContainer>
      {/* Use shared Header component */}
      <Header />

      {/* Main Content */}
      <MainContent>


        <WelcomeCard>
          <GameIcon />
          <WelcomeTitle>Freshers'25 Treasure Hunt</WelcomeTitle>
          <WelcomeSubtitle>
            Discover campus facilities, and learn about student services through an interactive adventure!
          </WelcomeSubtitle>
          <ActionButtons>
            <StartButtonContainer>
              <EnhancedButton
                variant="primary"
                size="large"
                onClick={handleStartHunt}
                disabled={isStarting}
                loading={isStarting}
                hapticFeedback={true}
                style={{
                  width: "100%",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                {isStarting ? "Starting..." : "START ADVENTURE"}
              </EnhancedButton>
            </StartButtonContainer>

            {/* Test button for new views (development only) */}
            {process.env.NODE_ENV === 'development' && (
              <>
                <StartButtonContainer style={{ marginTop: 'var(--spacing-medium)' }}>
                  <EnhancedButton
                    variant="secondary"
                    size="medium"
                    onClick={() => {
                      setGameStarted(true);
                      setCurrentStep('navigation');
                      useGameStore.setState({ currentLocationIndex: 20 });
                    }}
                    style={{ width: "100%" }}
                  >
                    TEST VIEWS (Images 21-25)
                  </EnhancedButton>
                </StartButtonContainer>
                <StartButtonContainer style={{ marginTop: 'var(--spacing-small)' }}>
                  <EnhancedButton
                    variant="tertiary"
                    size="medium"
                    onClick={() => {
                      setGameStarted(true);
                      setCurrentStep('navigation');
                      useGameStore.setState({ currentLocationIndex: 25 });
                    }}
                    style={{ width: "100%" }}
                  >
                    TEST FINAL VIEWS (Images 26-30)
                  </EnhancedButton>
                </StartButtonContainer>
              </>
            )}
          </ActionButtons>

          <TermsLink onClick={() => setIsTermsModalOpen(true)}>
            Terms and Conditions
          </TermsLink>
        </WelcomeCard>
      </MainContent>

      {/* Modal for "How to Play" is removed, now handled by Header */}

      {/* Campus Map Modal */}
      {isMapModalOpen && (
        <ModalOverlay onClick={() => setIsMapModalOpen(false)}>
          <ModalContent onClick={(e) => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>TU Dublin Tallaght Campus Map</ModalTitle>
              <CloseButton onClick={() => setIsMapModalOpen(false)}>
                ×
              </CloseButton>
            </ModalHeader>
            <MapImage
              src="/assets/images/others/campus_map.png"
              alt="TU Dublin Tallaght Campus Map"
              onError={(e) => {
                console.error("Failed to load campus map image");
                e.target.style.display = "none";
              }}
            />
          </ModalContent>
        </ModalOverlay>
      )}

      {/* Terms and Conditions Modal */}
      <TermsAndConditionsModal
        isOpen={isTermsModalOpen}
        onClose={() => setIsTermsModalOpen(false)}
        onAccept={handleTermsAccept}
      />
    </StartContainer>
  );
};

export default StartScreen;
