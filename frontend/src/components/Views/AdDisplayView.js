import React, { useEffect, useRef } from "react";
import styled, { keyframes } from "styled-components";
import { useGameStore } from "../../state/gameStore";
import TouchOptimizedButton from "../common/TouchOptimizedButton";
import { Container, Stack, Center } from "../common/ResponsiveLayout";
import { useOutdoorOptimization } from "../../hooks/useOutdoorOptimization";
import { getTypographyClass, createTypographyStyles } from "../../utils/designSystem";

// Full Screen Ad Container
const AdContainer = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: white;
  display: flex;
  flex-direction: column;
  z-index: 9999;
`;

// AD Indicator
const AdIndicator = styled.div`
  position: absolute;
  top: var(--spacing-large);
  left: var(--spacing-large);
  background: var(--color-error);
  color: var(--color-parchment-cream);
  padding: var(--spacing-small) var(--spacing-medium);
  border-radius: var(--border-radius-large);
  ${() => createTypographyStyles('supporting', {
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    color: 'var(--color-parchment-cream)'
  })}
  z-index: 10000;
  
  @media (max-width: 768px) {
    top: var(--spacing-medium);
    left: var(--spacing-medium);
  }
`;

// Close Button Container (using EnhancedButton)
const CloseButtonContainer = styled.div`
  position: absolute;
  background: var(--color-primary);
  color: var(--color-secondary);
  top: var(--spacing-large);
  right: var(--spacing-large);
  z-index: 10000;
  
  @media (max-width: 768px) {
    top: var(--spacing-medium);
    right: var(--spacing-medium);
  }
`;

// Ad Content Area
const AdContent = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: calc(var(--spacing-massive) + var(--spacing-large)) var(--spacing-large) var(--spacing-large);
  background: var(--color-neutral);
  background-image: url("/assets/images/background/StartScreenBackground.png");
  gap: var(--spacing-medium);

  @media (max-width: 768px) {
    padding: calc(var(--spacing-massive) + var(--spacing-medium)) var(--spacing-medium) var(--spacing-medium);
    gap: var(--spacing-small);
  }
`;

const AdPlaceholder = styled.div`
  width: 100%;
  max-width: 600px;
  min-height: 60vh;
  background: var(--color-parchment-cream);
  border: 2px dashed var(--color-weathered-bronze);
  border-radius: var(--border-radius-large);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: var(--color-rich-mahogany);
  font-size: 28px;
  font-weight: 600;
  text-align: center;
  padding: 40px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);

  .ad-icon {
    font-size: 80px;
    margin-bottom: 20px;
    opacity: 0.8;
  }

  .ad-text {
    font-size: 24px;
    margin-bottom: 10px;
    color: var(--color-deep-ocean-blue);
  }

  .ad-subtext {
    font-size: 16px;
    opacity: 0.8;
    font-weight: 400;
    color: var(--color-rich-mahogany);
  }
  
  /* Outdoor visibility enhancements */
  .outdoor-high-contrast & {
    background: #ffffff;
    border: 3px dashed #000000;
    color: #000000;
    
    .ad-text {
      color: #000000;
    }
    
    .ad-subtext {
      color: #000000;
    }
  }
  
  @media (max-width: 768px) {
    padding: 24px;
    margin: var(--spacing-small);
    
    .ad-icon {
      font-size: 60px;
    }
    
    .ad-text {
      font-size: 20px;
    }
    
    .ad-subtext {
      font-size: 14px;
    }
  }
`;

// Location-specific advertisement components with treasure theme - cleaner border
const LocationAdContent = styled.div`
  width: 100%;
  max-width: 600px;
  background: var(--color-parchment-cream);
  background-image: radial-gradient(
      circle at 25% 25%,
      rgba(var(--color-treasure-gold-rgb), 0.03) 0%,
      transparent 50%
    ),
    radial-gradient(
      circle at 75% 75%,
      rgba(var(--color-adventure-orange-rgb), 0.03) 0%,
      transparent 50%
    );
  border-radius: var(--border-radius-large);
  border: 2px solid var(--color-weathered-bronze);
  padding: 32px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1), 
              0 4px 8px rgba(0, 0, 0, 0.05);
  text-align: center;
  color: var(--color-rich-mahogany);
  position: relative;
  overflow: hidden;

  /* Clean top accent border */
  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: linear-gradient(
      90deg,
      var(--color-treasure-gold),
      var(--color-adventure-orange),
      var(--color-treasure-gold)
    );
    border-radius: var(--border-radius-large) var(--border-radius-large) 0 0;
  }

  /* Outdoor visibility enhancements */
  .outdoor-high-contrast & {
    background: #ffffff;
    border: 3px solid #000000;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
  }

  .outdoor-enhanced-shadows & {
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.2), 
                0 6px 12px rgba(0, 0, 0, 0.1);
  }

  @media (max-width: 768px) {
    padding: 24px;
    margin: var(--spacing-small);
  }
`;

const AdHeadline = styled.h3`
  ${() => createTypographyStyles('secondary')}
  margin: 0 0 var(--spacing-large) 0;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.1);
`;

const AdDescription = styled.p`
  ${() => createTypographyStyles('body')}
  margin-bottom: var(--spacing-extra-large);
  font-weight: 500;
`;

// Ad Image Components
const AdImageContainer = styled.div`
  width: 100%;
  margin: 20px 0;
  border-radius: var(--border-radius-large);
  overflow: hidden;
  box-shadow: var(--elevation-2);
  border: 2px solid var(--color-supporting);
`;

const AdImage = styled.img`
  width: 100%;
  height: auto;
  max-height: 300px;
  object-fit: cover;
  display: block;
  transition: transform var(--transition-medium);

  &:hover {
    transform: scale(1.02);
  }

  @media (max-width: 768px) {
    max-height: 250px;
  }
`;

const InteractiveSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--spacing-medium);
  margin-bottom: var(--spacing-extra-large);
`;

// Token reward indicator with treasure theme
const TokenIndicator = styled.span`
  background: linear-gradient(135deg, var(--color-primary) 0%, #f4d03f 100%);
  color: var(--color-surface);
  padding: 6px 10px;
  border-radius: var(--border-radius-medium);
  border: 1px solid var(--color-supporting);
  font-family: var(--font-family-primary-heading);
  font-size: 12px;
  font-weight: 700;
  margin-left: 10px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
  text-shadow: 1px 1px 1px rgba(0, 0, 0, 0.2);

  &::before {
    content: "🏆";
    font-size: 14px;
  }
`;

const ReturnRewardNotification = styled.div`
  background: linear-gradient(135deg, var(--color-accent) 0%, #2ecc71 100%);
  color: var(--color-neutral);
  padding: 18px 24px;
  border-radius: var(--border-radius-large);
  border: 2px solid rgba(var(--color-accent-rgb), 0.3);
  font-family: var(--font-family-secondary-heading);
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 20px;
  text-align: center;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.2);
  box-shadow: var(--elevation-2), 0 0 20px rgba(var(--color-accent-rgb), 0.4);
  animation: treasurePulse 2s ease-in-out infinite;
  position: relative;
  overflow: hidden;

  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(255, 255, 255, 0.2),
      transparent
    );
    animation: shimmer 3s ease-in-out infinite;
  }

  @keyframes treasurePulse {
    0%,
    100% {
      transform: scale(1);
      box-shadow: var(--elevation-2),
        0 0 20px rgba(var(--color-accent-rgb), 0.4);
    }
    50% {
      transform: scale(1.02);
      box-shadow: var(--elevation-3),
        0 0 30px rgba(var(--color-accent-rgb), 0.6);
    }
  }

  @keyframes shimmer {
    0% {
      left: -100%;
    }
    100% {
      left: 100%;
    }
  }
`;

// Separate Footer Card - cleaner styling
const AdFooterCard = styled.div`
  background: var(--color-parchment-cream);
  background-image: radial-gradient(
    circle at 25% 25%,
    rgba(var(--color-weathered-bronze-rgb), 0.03) 0%,
    transparent 50%
  );
  border-radius: var(--border-radius-medium);
  border: 1px solid var(--color-weathered-bronze);
  padding: 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  margin-top: 16px;
  
  /* Outdoor visibility enhancements */
  .outdoor-high-contrast & {
    background: #ffffff;
    border: 2px solid #000000;
  }
  
  @media (max-width: 768px) {
    margin: var(--spacing-small);
    padding: 16px;
  }
`;

const AdFooterText = styled.div`
  ${() => createTypographyStyles('supporting')}
  text-align: center;
`;

// Animations for the treasure-themed next location card
const compassSpin = keyframes`
  0% { transform: rotate(0deg); }
  25% { transform: rotate(15deg); }
  50% { transform: rotate(-10deg); }
  75% { transform: rotate(8deg); }
  100% { transform: rotate(0deg); }
`;

const arrowPulse = keyframes`
  0%, 100% { 
    transform: translateX(0) scale(1); 
    opacity: 1; 
  }
  50% { 
    transform: translateX(4px) scale(1.1); 
    opacity: 0.8; 
  }
`;

// Redesigned Next Location Preview with Treasure Theme
const TreasureNextLocationCard = styled.div`
  background: linear-gradient(135deg, var(--color-tertiary) 0%, #2980b9 100%);
  background-image: radial-gradient(
      circle at 20% 80%,
      rgba(var(--color-primary-rgb), 0.1) 0%,
      transparent 50%
    ),
    radial-gradient(
      circle at 80% 20%,
      rgba(var(--color-secondary-rgb), 0.1) 0%,
      transparent 50%
    );
  color: var(--color-neutral);
  padding: 20px;
  border-radius: var(--border-radius-large);
  border: 3px solid var(--color-supporting);
  margin-top: 16px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: var(--elevation-2), 0 0 20px rgba(var(--color-tertiary-rgb), 0.3);
  position: relative;
  overflow: hidden;

  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: linear-gradient(
      90deg,
      var(--color-primary),
      var(--color-secondary),
      var(--color-accent)
    );
  }

  .treasure-compass {
    font-size: 32px;
    animation: ${compassSpin} 4s linear infinite;
    flex-shrink: 0;
    flex-shrink: 0;
  }

  .next-location-content {
    flex: 1;
    text-align: left;
  }

  .next-location-name {
    ${() => createTypographyStyles('secondary', { 
      fontSize: 'calc(var(--typography-secondary-headline-size) * 0.75)',
      marginBottom: 'var(--spacing-small)',
      color: 'var(--color-primary)',
      textShadow: '1px 1px 2px rgba(0, 0, 0, 0.3)'
    })}
  }

  .next-location-hint {
    ${() => createTypographyStyles('supporting', {
      opacity: '0.9',
      fontStyle: 'italic'
    })}
  }

  .treasure-arrow {
    font-size: 24px;
    color: var(--color-primary);
    animation: ${arrowPulse} 2s ease-in-out infinite;
    flex-shrink: 0;
    flex-shrink: 0;
  }

  @media (max-width: 768px) {
    padding: 16px;
    gap: 12px;

    .treasure-compass {
      font-size: 28px;
    }

    .next-location-name {
      font-size: 16px;
    }

    .next-location-hint {
      font-size: 13px;
    }

    .treasure-arrow {
      font-size: 20px;
    }
  }
`;

const AdProgressIndicator = styled.div`
  position: absolute;
  top: calc(var(--spacing-massive) + var(--spacing-medium));
  left: var(--spacing-large);
  background: rgba(var(--color-parchment-cream-rgb), 0.95);
  padding: var(--spacing-medium) var(--spacing-large);
  border-radius: var(--border-radius-large);
  ${() => createTypographyStyles('supporting', { 
    fontWeight: '600',
    color: 'var(--color-rich-mahogany)'
  })}
  display: flex;
  align-items: center;
  gap: var(--spacing-small);
  z-index: 10000;
  border: 1px solid rgba(var(--color-weathered-bronze-rgb), 0.3);
  box-shadow: var(--elevation-1);

  .progress-dots {
    display: flex;
    gap: var(--spacing-xs);
  }

  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: rgba(var(--color-weathered-bronze-rgb), 0.4);

    &.active {
      background: var(--color-deep-ocean-blue);
    }
  }
  
  @media (max-width: 768px) {
    top: calc(var(--spacing-massive) + var(--spacing-small));
    left: var(--spacing-medium);
    padding: var(--spacing-small) var(--spacing-medium);
  }
`;

const InteractionFeedback = styled.div`
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: linear-gradient(135deg, #f39c12 0%, #e67e22 100%);
  color: white;
  padding: 20px 30px;
  border-radius: 15px;
  font-size: 18px;
  font-weight: 600;
  z-index: 10001;
  animation: feedbackPop 2s ease-out forwards;
  pointer-events: none;

  @keyframes feedbackPop {
    0% {
      opacity: 0;
      transform: translate(-50%, -50%) scale(0.5);
    }
    20% {
      opacity: 1;
      transform: translate(-50%, -50%) scale(1.1);
    }
    80% {
      opacity: 1;
      transform: translate(-50%, -50%) scale(1);
    }
    100% {
      opacity: 0;
      transform: translate(-50%, -50%) scale(0.9);
    }
  }
`;

const AdDisplayView = () => {
  const {
    currentStep,
    completeLocationAd,
    getCurrentLocationAd,
    handleAdInteraction,
    trackExternalLinkOpened,
    handleReturnFromExternalLink,
    pendingReturnReward,
    locations,
    currentLocationIndex,
  } = useGameStore();

  const [showInteractionFeedback, setShowInteractionFeedback] =
    React.useState(false);
  const [interactionMessage, setInteractionMessage] = React.useState("");
  const [adViewTime, setAdViewTime] = React.useState(0);
  const [hasInteracted, setHasInteracted] = React.useState(false);

  const windowFocusTimeoutRef = useRef(null);
  
  // Use outdoor optimization for better visibility
  const { shouldUseHighContrast, shouldUseLargeText } = useOutdoorOptimization();

  // Set up return detection and ad viewing time tracking
  useEffect(() => {
    // Track ad viewing time
    const viewTimeInterval = setInterval(() => {
      setAdViewTime((prev) => prev + 1);
    }, 1000);

    const handleWindowFocus = () => {
      // Clear any existing timeout
      if (windowFocusTimeoutRef.current) {
        clearTimeout(windowFocusTimeoutRef.current);
      }

      // Set a small delay to ensure this is a real return (not just a quick focus change)
      windowFocusTimeoutRef.current = setTimeout(() => {
        if (pendingReturnReward) {
          handleReturnFromExternalLink();
          setInteractionMessage("🎉 Welcome back! +25 tokens earned!");
          setShowInteractionFeedback(true);
          setTimeout(() => setShowInteractionFeedback(false), 2000);
        }
      }, 500);
    };

    const handleVisibilityChange = () => {
      if (!document.hidden && pendingReturnReward) {
        // Page became visible again, user likely returned from external link
        setTimeout(() => {
          if (pendingReturnReward) {
            handleReturnFromExternalLink();
            setInteractionMessage("🎉 Welcome back! +25 tokens earned!");
            setShowInteractionFeedback(true);
            setTimeout(() => setShowInteractionFeedback(false), 2000);
          }
        }, 1000);
      }
    };

    // Add event listeners for return detection
    window.addEventListener("focus", handleWindowFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("focus", handleWindowFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      clearInterval(viewTimeInterval);
      if (windowFocusTimeoutRef.current) {
        clearTimeout(windowFocusTimeoutRef.current);
      }
    };
  }, [pendingReturnReward, handleReturnFromExternalLink]);

  if (currentStep !== "location_ad") {
    return null;
  }

  const adContent = getCurrentLocationAd();

  const handleCloseAd = () => {
    // Award tokens for completing ad experience and move to next location
    const timeBonus = Math.min(Math.floor(adViewTime / 5), 10); // Bonus for viewing time (max 10 tokens)
    const interactionBonus = hasInteracted ? 5 : 0; // Bonus for interacting

    setInteractionMessage(
      `🎯 Ad completed! +${15 + timeBonus + interactionBonus} tokens earned!`
    );
    setShowInteractionFeedback(true);

    setTimeout(() => {
      completeLocationAd(timeBonus, interactionBonus);
    }, 1500);
  };

  const handleInteractiveClick = (element) => {
    // Handle interactive element clicks and award tokens (50 tokens per click)
    handleAdInteraction(element.type);
    setHasInteracted(true);

    // Show immediate feedback
    setInteractionMessage("🪙 +50 tokens earned!");
    setShowInteractionFeedback(true);
    setTimeout(() => setShowInteractionFeedback(false), 2000);

    if (element.action === "external_link" && element.url) {
      // Track that external link was opened
      trackExternalLinkOpened(element.url);

      // Open external link in new tab
      window.open(element.url, "_blank", "noopener,noreferrer");
    }
  };

  // Get next location info for preview
  const getNextLocationPreview = () => {
    const nextIndex = currentLocationIndex + 1;
    if (nextIndex < locations.length) {
      return locations[nextIndex];
    }
    return null;
  };

  const nextLocation = getNextLocationPreview();

  // Calculate total tokens for display
  const totalTokens =
    15 + Math.min(Math.floor(adViewTime / 5), 10) + (hasInteracted ? 5 : 0);

  return (
    <AdContainer role="dialog" aria-modal="true" aria-labelledby="ad-title" aria-describedby="ad-description">
      <AdIndicator role="banner" aria-label="Advertisement">AD</AdIndicator>

      <CloseButtonContainer>
        <TouchOptimizedButton
          variant="tertiary"
          size="medium"
          onClick={handleCloseAd}
          hapticFeedback={true}
          ariaLabel="Close Advertisement"
          style={{
            width: '52px',
            height: '52px',
            minHeight: '52px',
            minWidth: '52px',
            borderRadius: 'var(--border-radius-small)',
            padding: '0'
          }}
        >
          ✕
        </TouchOptimizedButton>
      </CloseButtonContainer>

      {showInteractionFeedback && (
        <InteractionFeedback>{interactionMessage}</InteractionFeedback>
      )}

      <AdContent>
        {adContent ? (
          <>
            <LocationAdContent>
              <AdHeadline id="ad-title" className={getTypographyClass('secondary')}>
                {adContent.content.headline}
              </AdHeadline>

              <AdDescription id="ad-description" className={getTypographyClass('body')}>
                {adContent.content.description}
              </AdDescription>

              {adContent.content.image && (
                <AdImageContainer>
                  <AdImage
                    src={adContent.content.image}
                    alt={adContent.title}
                    onError={(e) => {
                      console.error(
                        "Failed to load ad image:",
                        adContent.content.image
                      );
                      e.target.style.display = "none";
                    }}
                  />
                </AdImageContainer>
              )}

              {adContent.content.interactiveElements && (
                <InteractiveSection>
                  <TouchOptimizedButton
                    variant="success"
                    size="large"
                    onClick={() =>
                      handleInteractiveClick(
                        adContent.content.interactiveElements[0]
                      )
                    }
                    fullWidth={true}
                    hapticFeedback={true}
                    ariaLabel={`${adContent.content.interactiveElements[0]?.text || "Visit TU Dublin"} - Earn 50 tokens`}
                  >
                    {adContent.content.interactiveElements[0]?.text ||
                      "Visit TU Dublin!"}
                    <TokenIndicator>+50</TokenIndicator>
                  </TouchOptimizedButton>
                </InteractiveSection>
              )}

              {pendingReturnReward && (
                <ReturnRewardNotification>
                  🎉 Welcome back! You've earned +25 tokens for returning from
                  the external link!
                </ReturnRewardNotification>
              )}
            </LocationAdContent>

            <AdFooterCard>
              <AdFooterText style={{ paddingBottom: "16px" }}>
                <em>
                  Close this ad to continue your campus tour (+{totalTokens}{" "}
                  tokens)
                </em>
                {pendingReturnReward && (
                  <div
                    style={{
                      marginTop: "10px",
                      color: "var(--color-secondary)",
                      fontWeight: "bold",
                    }}
                  >
                    💰 Return bonus: +25 tokens waiting!
                  </div>
                )}
                <div
                  style={{
                    marginTop: "10px",
                    fontSize: "12px",
                    color: "var(--color-supporting)",
                  }}
                >
                  ⏱️ Viewing time: {adViewTime}s{" "}
                  {hasInteracted ? "| 🎯 Interacted" : ""}
                </div>
              </AdFooterText>
            </AdFooterCard>

          </>
        ) : (
          <AdPlaceholder>
            <div className="ad-icon">📢</div>
            <div className="ad-text">Campus Services Advertisement</div>
            <div className="ad-subtext">
              Discover more about TU Dublin Tallaght services and opportunities!
              <br />
              <br />
              🎓 Student Support Services
              <br />
              📚 Library Resources
              <br />
              🏃 Sports & Recreation
              <br />
              💼 Career Services
              <br />
              <br />
              <em style={{ paddingBottom: "16px", display: "block" }}>
                Close this ad to continue your campus tour (+{totalTokens}{" "}
                tokens)
              </em>
              <div
                style={{
                  marginTop: "10px",
                  fontSize: "12px",
                  color: "#95a5a6",
                  paddingBottom: "16px",
                }}
              >
                ⏱️ Viewing time: {adViewTime}s
              </div>
            </div>
          </AdPlaceholder>
        )}
      </AdContent>
    </AdContainer>
  );
};

export default AdDisplayView;
