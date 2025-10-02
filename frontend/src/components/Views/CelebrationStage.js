import React, { useState, useEffect, useMemo } from "react";
import PropTypes from "prop-types";
import styled, { keyframes } from "styled-components";
import { EnhancedButton, AchievementCollection } from "../common/AdventureComponents";
import { useGameStore } from "../../state/gameStore";

// Animations (can be shared or defined per component)
const fadeInUp = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const celebrateAnimation = keyframes`
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
`;

// Styled Components
// Main Container for the view
const CelebrationContainer = styled.div`
  min-height: 100vh;
  background-image: url("/assets/images/background/CelebrationView.png");
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px; // Add some padding so card doesn't touch edges
  box-sizing: border-box;

  @media (max-width: 768px) {
    padding: 16px;
    justify-content: flex-start;
    padding-top: 40px;
  }

  @media (max-width: 480px) {
    padding: 12px;
    padding-top: 30px;
  }
`;

const ParticleContainerStyled = styled.div`
  /* This will use the .particle-container class from global.css */
  /* Additional styles specific to this instance can be added here if needed */
  position: absolute; /* Ensure it covers the StageContainer */
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0; /* Behind content within StageContainer if StageContainer has higher z-index children */
  pointer-events: none;
  overflow: hidden;
`;

// StageContainer styled component is removed. Will use className="view-game-card" from global.css

const HeaderBadge = styled.div`
  background-color: var(--color-accent); /* Emerald Green */
  color: var(--color-neutral);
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
  animation: ${celebrateAnimation} 2.5s ease-in-out infinite;

  @media (max-width: 768px) {
    font-size: calc(var(--font-label-large) * 0.9);
    padding: 8px 18px;
    margin-bottom: 16px;
  }

  @media (max-width: 480px) {
    font-size: calc(var(--font-label-large) * 0.8);
    padding: 6px 16px;
    margin-bottom: 12px;
  }
`;

const MainMessage = styled.h2`
  font-family: var(--font-family-primary-heading);
  font-weight: 700;
  font-size: var(--font-headline-medium);
  color: var(--color-tertiary); /* Deep Ocean Blue */
  margin: 0 0 12px 0;
  line-height: 1.3;
`;

const SubMessage = styled.p`
  font-family: var(--font-family-body);
  font-size: var(--font-body-large);
  color: var(--color-surface); /* Rich Mahogany */
  margin: 0 0 24px 0;
  line-height: 1.6;
`;

const StatsContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 24px;
  padding: 20px;
  background: rgba(var(--color-surface-rgb), 0.03);
  border-radius: var(--border-radius-large);
  border: 1px solid rgba(var(--color-supporting-rgb), 0.2);
  width: 100%;
`;

const StatItem = styled.div`
  text-align: center;
  padding: 16px 12px;
  background: rgba(var(--color-surface-rgb), 0.05);
  border-radius: var(--border-radius-medium);
  border: 1px solid rgba(var(--color-supporting-rgb), 0.1);

  .label {
    font-family: var(--font-family-accent);
    font-size: var(--font-label-medium);
    color: var(--color-supporting); /* Weathered Bronze */
    margin-bottom: 6px;
    text-transform: uppercase;
  }

  .value {
    font-family: var(--font-family-body);
    font-size: var(--font-title-medium);
    color: var(--color-surface); /* Rich Mahogany */
    font-weight: 700;
  }
`;

const SelfieDisplay = styled.div`
  margin-bottom: 24px;
  border-radius: var(--border-radius-large);
  overflow: hidden;
  box-shadow: var(--elevation-2);
  border: 4px solid var(--color-primary); /* Treasure Gold frame */
  width: 100%;
  max-width: 280px; /* Control selfie size */

  img {
    width: 100%;
    height: auto;
    max-height: 300px;
    object-fit: cover;
    display: block;
  }
`;

const ActionButtonsContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  margin-top: 10px; /* Adjusted from 20px as selfie has margin-bottom */
`;

const CelebrationCard = styled.div`
  max-width: 480px;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  text-align: center;

  @media (max-width: 768px) {
    max-width: 100%;
    padding: 0 8px;
  }

  @media (max-width: 480px) {
    max-width: 100%;
    padding: 0 4px;
  }
`;

const CelebrationStage = ({ selfiePreviewUrl, onPlayAgain, onFeedback, onSocialShare }) => {
  const finalTokensEarned = useGameStore((state) => state.finalTokensEarned);
  const [particles, setParticles] = useState([]);
  const prefersReducedMotion = useMemo(() => {
    if (typeof window !== "undefined" && window.matchMedia) {
      return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }
    return false;
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) {
      // Optionally, set a few static, non-animated particles or none at all
      setParticles([]); // No animations for reduced motion
      return;
    }

    const generatedParticles = [];
    // Adjusted to use defined theme colors
    const burstColors = [
      "var(--color-primary)", // Treasure Gold
      "var(--color-secondary)", // Adventure Orange
      "var(--color-neutral)", // Parchment Cream
      "var(--color-accent)", // Emerald Green
    ];

    // 1. Initial Burst
    const burstParticleCount = 30; // Medium-high density
    for (let i = 0; i < burstParticleCount; i++) {
      const type = Math.random() > 0.5 ? "star" : "flower";
      generatedParticles.push({
        id: `burst-${i}-${Date.now()}`,
        type: type,
        style: {
          left: `${Math.random() * 100}%`,
          top: `${Math.random() * 30 - 10}%`, // Start near top, some slightly above
          fontSize: `${Math.random() * 10 + 10}px`, // 10px to 20px
          color: burstColors[Math.floor(Math.random() * burstColors.length)],
          animationName: "confettiBurst",
          animationDuration: `${Math.random() * 1 + 2}s`, // 2-3 seconds
          animationDelay: `${Math.random() * 0.3}s`,
          animationTimingFunction: "ease-out",
          animationFillMode: "forwards", // Stay at final state (opacity 0)
          "--random-rot": (Math.random() - 0.5) * 2, // -1 to 1 for rotation variation
        },
      });
    }

    // 2. Continuous Background Particles
    const continuousParticleCount = 8; // Medium density (6-8)
    const continuousTypes = ["star", "flower"];
    // Adjusted to use defined theme colors
    const continuousBaseColors = {
      star: "var(--color-primary)", // Golden
      flower: [
        "var(--color-secondary)", // Adventure Orange
        "var(--color-accent)", // Emerald Green
        "var(--color-primary)", // Treasure Gold (using instead of a light variant for simplicity)
      ],
    };

    for (let i = 0; i < continuousParticleCount; i++) {
      const type = continuousTypes[i % continuousTypes.length];
      let color;
      if (type === "star") {
        color = continuousBaseColors.star;
      } else {
        color =
          continuousBaseColors.flower[
            Math.floor(Math.random() * continuousBaseColors.flower.length)
          ];
      }

      const isTwinklingStar = type === "star";
      const floatDuration = Math.random() * 2 + 2; // 2-4 seconds

      generatedParticles.push({
        id: `bg-${i}-${Date.now()}`,
        type: type,
        style: {
          left: `${Math.random() * 100}%`,
          bottom: `${Math.random() * -20}%`, // Start from bottom or just off-screen
          fontSize:
            type === "star"
              ? `${Math.random() * 4 + 8}px`
              : `${Math.random() * 6 + 12}px`, // Stars 8-12px, Flowers 12-18px
          color: color,
          animationName: isTwinklingStar
            ? "gentleFloat, twinkle"
            : "gentleFloat",
          animationDuration: isTwinklingStar
            ? `${floatDuration}s, ${Math.random() * 1 + 1.5}s`
            : `${floatDuration}s`, // Twinkle is faster
          animationDelay: `${Math.random() * floatDuration}s`, // Stagger their start over the float duration
          animationTimingFunction: "linear",
          animationIterationCount: "infinite",
          "--random-rot": (Math.random() - 0.5) * 2,
        },
      });
    }

    setParticles(generatedParticles);

    // Cleanup burst particles from state after they've animated to prevent performance drag
    // This is a simple cleanup; more complex systems might pool/reuse particles
    const longestBurstDuration = 3000 + 300; // Max duration + max delay
    const timer = setTimeout(() => {
      setParticles((currentParticles) =>
        currentParticles.filter((p) => !p.id.startsWith("burst-"))
      );
    }, longestBurstDuration);

    return () => clearTimeout(timer);
  }, [prefersReducedMotion]);



  return (
    <CelebrationContainer>
      <CelebrationCard className="view-game-card celebration-card">
        <ParticleContainerStyled className="particle-container">
          {particles.map((p) => (
            <div
              key={p.id}
              className={`particle ${p.type}-particle`}
              style={p.style}
            />
          ))}
        </ParticleContainerStyled>
        <HeaderBadge>Adventure Complete!</HeaderBadge>
        <MainMessage>Treasure Hunter Extraordinaire!</MainMessage>


        {/* Achievement System */}
        <div style={{ width: '100%', margin: 'var(--spacing-large) 0' }}>
          <AchievementCollection
            achievements={[
              {
                id: 'treasure_hunter',
                title: 'Treasure Hunter',
                description: 'Completed the campus orientation hunt',
                icon: 'gold_trophy',
                rarity: 'epic',
                unlocked: true
              },
              {
                id: 'explorer',
                title: 'Campus Explorer',
                description: 'Visited all campus locations',
                icon: 'star_badge',
                rarity: 'rare',
                unlocked: true
              },
              {
                id: 'token_collector',
                title: 'Token Collector',
                description: `Earned ${finalTokensEarned || 0} tokens`,
                icon: 'crown_badge',
                rarity: finalTokensEarned >= 100 ? 'legendary' : 'common',
                unlocked: true
              }
            ]}
            $columns={3}
            showProgress={false}
          />
        </div>

        {selfiePreviewUrl && (
          <SelfieDisplay>
            <img src={selfiePreviewUrl} alt="Your uploaded selfie" />
          </SelfieDisplay>
        )}

        <ActionButtonsContainer>
          <EnhancedButton
            variant="secondary"
            size="medium"
            onClick={onPlayAgain}
            icon={<span className="material-icons-round">replay</span>}
            style={{ width: "90%" }}
          >
            Play Again
          </EnhancedButton>
        </ActionButtonsContainer>
      </CelebrationCard>
    </CelebrationContainer>
  );
};

CelebrationStage.propTypes = {
  selfiePreviewUrl: PropTypes.string, // Optional: URL for the selfie preview
  onPlayAgain: PropTypes.func.isRequired,
  onFeedback: PropTypes.func.isRequired,
  onSocialShare: PropTypes.func, // Optional: Social share handler
};

export default CelebrationStage;
