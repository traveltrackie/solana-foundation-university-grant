// src/context/GameContext.js
import React, { createContext } from 'react';
import { useGameStore } from '../state/gameStore';

const GameContext = createContext();

export const useGame = () => {
  // Bridge the old useGame hook to the new store
  const store = useGameStore();
  
  return {
    // Map store properties to the old GameContext interface
    sessionId: store.sessionId,
    gameState: {
      game_started: store.gameStarted,
      current_step: store.currentStep,
      current_location_index: store.currentLocationIndex,
      completed_locations: store.completedLocations,
      puzzle_attempts: store.puzzleAttempts,
      hints_used: store.hintsUsed,
      start_time: store.startTime,
      messages: store.messages,
      tokens_earned: store.tokensEarned,
      token_transactions: store.tokenTransactions,
      previous_hints: store.previousHints,
      final_tokens_earned: store.finalTokensEarned,
      final_completion_time: store.finalCompletionTime,
    },
    isMapModalOpen: store.isMapModalOpen,
    toggleMapModal: store.toggleMapModal,
    isTokenWalletOpen: store.isTokenWalletOpen,
    toggleTokenWalletModal: store.toggleTokenWalletModal,
    
    // Legacy functions - bridge to store actions
    initializeGame: store.initializeApp,
    addMessage: store.addMessage,
    startNewHunt: store.startNewHunt,
    handleArrived: store.handleArrived,
    submitPuzzleAnswer: store.submitPuzzleAnswer,
    requestHint: store.requestHint,
    skipPuzzle: store.skipPuzzle,
    submitSelfie: store.submitSelfie,
    
    // Getters
    getTotalSteps: store.getTotalSteps,
    getCompletedSteps: store.getCompletedSteps,
  };
};

export const GameProvider = ({ children }) => {
  // The GameProvider now just passes through children
  // All state is managed by Zustand store
  return (
    <GameContext.Provider value={{}}>
      {children}
    </GameContext.Provider>
  );
};