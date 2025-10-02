// state/gameStore.js
import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import { gameAPI } from "../services/api";

// Constants for game logic
const TOKEN_PENALTY_SKIP_PUZZLE = 50;
const MAX_PUZZLE_ATTEMPTS = 3;
const TOKEN_REWARD_ARRIVED = 30;
const TOKEN_REWARD_CORRECT_FIRST_TRY = 20;
const TOKEN_REWARD_CORRECT_LATER_TRY = 10;
const TOKEN_REWARD_COMPLETING_STOP = 25;
const TOKEN_REWARD_COMPLETING_JOURNEY = 100;
const TOKEN_REWARD_AD_VIEW = 5;
const TOKEN_REWARD_AD_INTERACTION = 50; // Updated to 50 tokens per click as per requirements
const TOKEN_REWARD_AD_COMPLETE = 5;
const TOKEN_REWARD_EXTERNAL_RETURN = 25; // New: reward for returning from external link

const initialState = {
  gameStarted: false,
  currentStep: "not_started",
  currentLocationIndex: 0,
  completedLocations: [], // Array of location indices
  completedPhases: [], // Array of completed location phases (e.g., "0_explanation", "0_directions")
  puzzleAttempts: 0,
  hintsUsed: 0,
  startTime: null,
  messages: [], // Array of message objects { role: 'user' | 'assistant', content: string }
  tokensEarned: 0,
  tokenTransactions: [], // Array of transaction objects
  previousHints: [], // Array of hint strings shown for current puzzle
  sessionId: null,
  isLoading: false,
  error: null,
  isMapModalOpen: false,
  isTokenWalletOpen: false,
  finalTokensEarned: 0,
  finalCompletionTime: "",
  locations: [], // Store locations from backend
  backendConnected: false,
  hasUnseenMapUpdate: false, // New state for map notification
  // New character-driven game states
  teamName: "",
  groupSize: 1,
  currentCharacter: "Koj",
  gameMode: "character_driven", // 'character_driven' or 'original'

  // Character dialogue state management
  characterStep: "group_size", // 'group_size', 'team_name', 'greeting', 'game_introduction'
  dialogueIndex: 0,
  teamSetupComplete: false,
  characterIntroComplete: false,

  // Interactive advertisement state
  externalLinkOpened: false, // Track if user opened external link
  externalLinkTimestamp: null, // When the link was opened
  pendingReturnReward: false, // Whether user has pending return reward
  adInteractionCount: 0, // Count of ad interactions in current session
};

// Helper function to map snake_case backend keys to camelCase store keys
const mapBackendStateToStoreState = (backendState) => {
  if (!backendState) return {};
  const mappedState = {
    // Directly mapped keys
    ...(backendState.current_step !== undefined && {
      currentStep: backendState.current_step,
    }),
    ...(backendState.current_location_index !== undefined && {
      currentLocationIndex: backendState.current_location_index,
    }),
    ...(backendState.completed_locations !== undefined && {
      completedLocations: backendState.completed_locations,
    }),
    ...(backendState.puzzle_attempts !== undefined && {
      puzzleAttempts: backendState.puzzle_attempts,
    }),
    ...(backendState.hints_used !== undefined && {
      hintsUsed: backendState.hints_used,
    }),
    ...(backendState.start_time !== undefined && {
      startTime: backendState.start_time,
    }),
    ...(backendState.tokens_earned !== undefined && {
      tokensEarned: backendState.tokens_earned,
    }),
    ...(backendState.token_transactions !== undefined && {
      tokenTransactions: backendState.token_transactions,
    }),
    ...(backendState.previous_hints !== undefined && {
      previousHints: backendState.previous_hints,
    }),
    ...(backendState.session_id !== undefined && {
      sessionId: backendState.session_id,
    }),
    ...(backendState.game_started !== undefined && {
      gameStarted: backendState.game_started,
    }),
    ...(backendState.final_tokens_earned !== undefined && {
      finalTokensEarned: backendState.final_tokens_earned,
    }),
    ...(backendState.final_completion_time !== undefined && {
      finalCompletionTime: backendState.final_completion_time,
    }),
  };
  return mappedState;
};

export const useGameStore = create()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        // Actions
        setGameStarted: (started) => set({ gameStarted: started }),
        setCurrentStep: (step) => set({ currentStep: step }),
        setCurrentLocationIndex: (index) =>
          set({ currentLocationIndex: index }),
        setCompletedLocations: (locations) =>
          set({ completedLocations: locations }),
        setPuzzleAttempts: (attempts) => set({ puzzleAttempts: attempts }),
        setHintsUsed: (hints) => set({ hintsUsed: hints }),
        setStartTime: (time) => set({ startTime: time }),
        setMessages: (messages) => set({ messages: messages }),
        setTokensEarned: (tokens) => set({ tokensEarned: tokens }),
        setTokenTransactions: (transactions) =>
          set({ tokenTransactions: transactions }),
        setPreviousHints: (hints) => set({ previousHints: hints }),
        setSessionId: (id) => set({ sessionId: id }),
        setIsLoading: (loading) => set({ isLoading: loading }),
        setError: (error) => set({ error: error }),
        setLocations: (locations) => set({ locations: locations }),
        // New character-driven actions
        setTeamName: (name) => set({ teamName: name }),
        setGroupSize: (size) => set({ groupSize: size }),
        setCurrentCharacter: (character) =>
          set({ currentCharacter: character }),
        setGameMode: (mode) => set({ gameMode: mode }),

        // Character dialogue state management actions
        setCharacterStep: (step) => set({ characterStep: step }),
        setDialogueIndex: (index) => set({ dialogueIndex: index }),
        setTeamSetupComplete: (complete) =>
          set({ teamSetupComplete: complete }),
        setCharacterIntroComplete: (complete) =>
          set({ characterIntroComplete: complete }),

        // Complex actions
        addMessage: (message) =>
          set((state) => ({
            messages: [...state.messages.slice(-4), message], // Keep only last 5 messages
          })),

        addTokenTransaction: (transaction) =>
          set((state) => ({
            tokenTransactions: [
              ...state.tokenTransactions.slice(-9),
              transaction,
            ], // Keep only last 10
          })),

        addCompletedLocation: (locationId) =>
          set((state) => ({
            completedLocations: [...state.completedLocations, locationId],
          })),

        incrementPuzzleAttempts: () =>
          set((state) => ({
            puzzleAttempts: state.puzzleAttempts + 1,
          })),

        incrementHintsUsed: () =>
          set((state) => ({
            hintsUsed: state.hintsUsed + 1,
          })),

        // Character dialogue progression methods
        advanceCharacterStep: () =>
          set((state) => {
            const stepOrder = [
              "group_size",
              "team_name",
              "greeting",
              "game_introduction",
            ];
            const currentIndex = stepOrder.indexOf(state.characterStep);
            const nextIndex = currentIndex + 1;

            if (nextIndex < stepOrder.length) {
              return { characterStep: stepOrder[nextIndex], dialogueIndex: 0 };
            } else {
              return {
                characterIntroComplete: true,
                currentStep: "location_intro",
                currentLocationIndex: 0,
              };
            }
          }),

        validateCharacterStep: (stepData) => {
          const { characterStep } = get();

          switch (characterStep) {
            case "group_size":
              return (
                stepData.groupSize &&
                stepData.groupSize >= 1 &&
                stepData.groupSize <= 10
              );
            case "team_name":
              return (
                stepData.teamName &&
                stepData.teamName.trim().length > 0 &&
                stepData.teamName.trim().length <= 50
              );
            case "greeting":
              return true; // No validation needed for greeting
            case "game_introduction":
              return true; // No validation needed for game introduction
            default:
              return false;
          }
        },

        completeCharacterStep: (stepData) =>
          set((state) => {
            const isValid = get().validateCharacterStep(stepData);

            if (!isValid) {
              return { error: "Invalid step data provided" };
            }

            let updates = { error: null };

            switch (state.characterStep) {
              case "group_size":
                updates.groupSize = stepData.groupSize;
                break;
              case "team_name":
                updates.teamName = stepData.teamName.trim();
                updates.teamSetupComplete = true;
                break;
              case "greeting":
                // No additional data to store for greeting
                break;
              case "game_introduction":
                updates.characterIntroComplete = true;
                break;
            }

            return updates;
          }),

        addTokens: (amount, reason) =>
          set((state) => {
            const newTokens = state.tokensEarned + amount;
            const transaction = {
              amount,
              reason,
              timestamp: Date.now(),
              type: amount > 0 ? "earned" : "spent",
            };

            return {
              tokensEarned: newTokens,
              tokenTransactions: [
                ...state.tokenTransactions.slice(-9),
                transaction,
              ],
            };
          }),

        // Reset game state
        resetGame: () =>
          set((state) => ({
            ...initialState,
            locations: state.locations, // Keep locations loaded
            backendConnected: state.backendConnected, // Keep connection status
            // Reset character dialogue state
            characterStep: "group_size",
            dialogueIndex: 0,
            teamSetupComplete: false,
            characterIntroComplete: false,
          })),

        // Update entire game state (for API responses)
        updateGameState: (newState) =>
          set((state) => ({
            ...state,
            ...newState,
          })),

        // Modal toggles
        toggleMapModal: () =>
          set((state) => ({ isMapModalOpen: !state.isMapModalOpen })),
        toggleTokenWalletModal: () =>
          set((state) => ({ isTokenWalletOpen: !state.isTokenWalletOpen })),

        // Map Update Notification Actions
        setHasUnseenMapUpdate: (status) => set({ hasUnseenMapUpdate: status }),
        triggerMapUpdateNotification: () => set({ hasUnseenMapUpdate: true }),
        clearMapUpdateNotification: () => set({ hasUnseenMapUpdate: false }),

        // API Integration Actions
        initializeApp: async () => {
          const state = get();
          console.log("🚀 Initializing app...");

          set({ isLoading: true, error: null });

          try {
            // Load locations first
            await get().loadLocations();

            // Check if we have a session to restore
            if (state.sessionId) {
              console.log("🔄 Restoring session:", state.sessionId);
              await get().restoreSession(state.sessionId);
            }

            set({ backendConnected: true });
            console.log("✅ App initialization complete");
          } catch (error) {
            console.error("❌ App initialization failed:", error);
            set({
              error: "Failed to initialize app: " + error.message,
              backendConnected: false,
            });
          } finally {
            set({ isLoading: false });
          }
        },

        loadLocations: async () => {
          console.log("📍 Loading locations...");
          try {
            // Load locations from shared gameData.json which has the proper task structure and advertisements
            const gameDataModule = await import("../data/gameData.json");
            const gameData = gameDataModule.default || gameDataModule;
            const locations = gameData.locations;

            console.log(
              "✅ Locations loaded from shared gameData.json:",
              locations.length
            );

            // Sort locations by ID to ensure correct order
            const sortedLocations = locations.sort((a, b) => a.id - b.id);
            console.log(
              "📋 First few locations after sorting:",
              sortedLocations.slice(0, 3).map((loc) => ({
                id: loc.id,
                name: loc.name,
                hasTask: !!loc.task,
                taskQuestion: loc.task?.question?.substring(0, 50) + "...",
              }))
            );

            set({ locations: sortedLocations, error: null });
            return sortedLocations;
          } catch (error) {
            console.error(
              "❌ Failed to load locations from shared gameData.json:",
              error
            );

            // Fallback: try to load from backend API
            try {
              console.log("🔄 Falling back to backend API...");
              const locations = await gameAPI.getLocations();
              console.log(
                "✅ Locations loaded from backend:",
                locations.length
              );

              // Sort locations by ID to ensure correct order
              const sortedLocations = locations.sort((a, b) => a.id - b.id);
              console.log(
                "📋 Backend locations (may not have task data):",
                sortedLocations.slice(0, 3).map((loc) => ({
                  id: loc.id,
                  name: loc.name,
                  hasTask: !!loc.task,
                }))
              );

              set({ locations: sortedLocations, error: null });
              return sortedLocations;
            } catch (backendError) {
              console.warn(
                "❌ Backend fallback also failed, using minimal fallback data:",
                backendError
              );

              // Final fallback: provide minimal working data
              const fallbackLocations = [
                {
                  id: 0,
                  name: "Students' Union",
                  description: "Student services and activities hub",
                  task: {
                    question: "Find the puzzle",
                    answer: "108",
                    type: "keypad",
                  },
                },
                {
                  id: 1,
                  name: "Main Building - Trophy Cabinet",
                  description: "Central hub with library and services",
                  task: {
                    question: "Find the puzzle in trophy cabinet",
                    answer: "18",
                    type: "keypad",
                  },
                },
                {
                  id: 2,
                  name: "Health Services & Printing",
                  description: "Health services and printing facilities",
                  task: {
                    question: "Calculate prices",
                    answer: "355",
                    type: "keypad",
                  },
                },
              ];

              console.log("📋 Using fallback location data");
              set({ locations: fallbackLocations, error: null });
              return fallbackLocations;
            }
          }
        },

        startNewAdventure: async () => {
          console.log("🏁 Starting new hunt...");
          set({ isLoading: true, error: null });

          try {
            const response = await gameAPI.startHunt();
            console.log("✅ Adventure started:", response);
            console.log("🎮 Backend game_state:", response.game_state);

            const mappedState = mapBackendStateToStoreState(
              response.game_state
            );
            console.log("🗺️ Mapped state:", mappedState);

            // Start with character-driven mode
            let initialStep = "character_intro_group_size";
            let initialLocationIndex = 0;

            set((state) => ({
              ...state,
              ...mappedState,
              sessionId: response.session_id,
              isLoading: false,
              error: null,
              gameMode: "character_driven",
              currentStep: initialStep,
              currentLocationIndex: initialLocationIndex, // This should override any backend value
              messages: [
                {
                  role: "assistant",
                  content: "Welcome to the adventure! Your journey begins...",
                },
              ],
            }));

            return response;
          } catch (error) {
            console.error("❌ Failed to start hunt:", error);
            set({
              isLoading: false,
              error: "Failed to start hunt: " + error.message,
            });
            throw error;
          }
        },

        restoreSession: async (sessionId) => {
          console.log("🔄 Restoring session:", sessionId);
          try {
            const gameState = await gameAPI.getGameState(sessionId);
            const mappedState = mapBackendStateToStoreState(gameState);

            set((state) => ({
              ...state,
              ...mappedState,
              error: null,
            }));

            console.log("✅ Session restored");
            return gameState;
          } catch (error) {
            console.error("❌ Failed to restore session:", error);
            // Don't throw here, just log and continue with fresh state
            set({ error: null, sessionId: null });
          }
        },

        // Game Logic Actions
        submitPuzzleAnswer: async (answerValue) => {
          const { sessionId, currentLocationIndex, gameMode } = get();

          // Handle character-driven mode differently
          if (gameMode === "character_driven") {
            set({ isLoading: true, error: null });

            // Get expected answer based on current location/puzzle
            const { currentLocationIndex, locations } = get();

            // If locations aren't loaded yet, try to load them first
            if (!locations || locations.length === 0) {
              console.log("📍 Locations not loaded, loading now...");
              try {
                await get().loadLocations();
              } catch (error) {
                console.error("Failed to load locations:", error);
              }
            }

            const updatedState = get();
            const currentLocation =
              updatedState.locations[currentLocationIndex];

            console.log("🔍 Debug info:", {
              currentLocationIndex,
              currentLocation,
              locationsLength: updatedState.locations.length,
              answerValue: answerValue,
              firstLocation: updatedState.locations[0],
              locationAtIndex: updatedState.locations[currentLocationIndex],
              allLocationIds: updatedState.locations.map((loc) => ({
                id: loc.id,
                name: loc.name,
                answer: loc.puzzle?.answer || loc.answer,
              })),
              gameMode: updatedState.gameMode,
            });

            // Handle different puzzle types - FORCE correct answers for character puzzles
            let correctAnswer = "108"; // Default trophy puzzle

            // For character-driven mode, always use the hardcoded correct answers
            if (currentLocationIndex === 0) {
              correctAnswer = "108"; // Trophy puzzle
              console.log(
                "📝 Using hardcoded answer for Trophy Cabinet:",
                correctAnswer
              );
            } else if (currentLocationIndex === 1) {
              correctAnswer = "365"; // Binary code puzzle
              console.log(
                "📝 Using hardcoded answer for Binary Code:",
                correctAnswer
              );
            } else if (currentLocationIndex === 2) {
              correctAnswer = "355"; // Health services puzzle
              console.log(
                "📝 Using hardcoded answer for Health Services:",
                correctAnswer
              );
            } else {
              // Fallback to location data if available
              if (currentLocation?.answer) {
                correctAnswer = currentLocation.answer;
                console.log("📝 Using direct answer:", correctAnswer);
              } else if (currentLocation?.puzzle?.answer) {
                correctAnswer = currentLocation.puzzle.answer;
                console.log("📝 Using puzzle answer:", correctAnswer);
              } else {
                console.log("📝 Using default fallback answer:", correctAnswer);
              }
            }

            const userAnswer = answerValue.replace(/\s/g, "").toLowerCase();
            const normalizedCorrectAnswer = correctAnswer
              .replace(/\s/g, "")
              .toLowerCase();
            const isCorrect = userAnswer === normalizedCorrectAnswer;

            console.log("🎯 Answer comparison:", {
              userAnswer,
              correctAnswer,
              normalizedCorrectAnswer,
              isCorrect,
            });

            return new Promise((resolve, reject) => {
              setTimeout(() => {
                if (isCorrect) {
                  // Move to next location
                  const nextLocationIndex = currentLocationIndex + 1;
                  let nextStep = "character_puzzle";

                  // Check if we've completed all character puzzles
                  if (nextLocationIndex >= 3) {
                    // Game completed - all 3 character puzzles done
                    nextStep = "completed";
                    set((state) => ({
                      ...state,
                      isLoading: false,
                      currentStep: nextStep,
                      tokensEarned:
                        state.tokensEarned +
                        TOKEN_REWARD_CORRECT_FIRST_TRY +
                        TOKEN_REWARD_COMPLETING_JOURNEY,
                      finalTokensEarned:
                        state.tokensEarned +
                        TOKEN_REWARD_CORRECT_FIRST_TRY +
                        TOKEN_REWARD_COMPLETING_JOURNEY,
                      messages: [
                        ...state.messages.slice(-4),
                        {
                          role: "assistant",
                          content:
                            "Congratulations! You completed all puzzles!",
                        },
                      ],
                    }));
                  } else {
                    // Continue with character puzzles
                    set((state) => ({
                      ...state,
                      isLoading: false,
                      currentLocationIndex: nextLocationIndex,
                      currentStep: nextStep,
                      tokensEarned:
                        state.tokensEarned + TOKEN_REWARD_CORRECT_FIRST_TRY,
                      messages: [
                        ...state.messages.slice(-4),
                        {
                          role: "assistant",
                          content: "Correct! Moving to next puzzle!",
                        },
                      ],
                    }));
                  }

                  resolve({ correct: true });
                } else {
                  set((state) => ({
                    ...state,
                    isLoading: false,
                    puzzleAttempts: state.puzzleAttempts + 1,
                    messages: [
                      ...state.messages.slice(-4),
                      {
                        role: "assistant",
                        content: "Incorrect answer. Try again!",
                      },
                    ],
                  }));

                  reject(new Error("Incorrect answer"));
                }
              }, 1000);
            });
          }

          if (!sessionId) {
            throw new Error("No active session");
          }

          set({ isLoading: true, error: null });

          console.log("🧩 Submitting puzzle answer:", answerValue);

          try {
            const response = await gameAPI.handleAction(
              sessionId,
              "puzzle_answer",
              {
                location_index: currentLocationIndex,
                answer: answerValue,
              }
            );

            const mappedState = mapBackendStateToStoreState(
              response.game_state
            );
            let userMessage = "";

            if (response.correct) {
              if (mappedState.currentStep === "game_completed") {
                userMessage = `Correct! Journey Complete! Final score: ${
                  mappedState.finalTokensEarned || mappedState.tokensEarned
                }. Time: ${mappedState.finalCompletionTime || "N/A"}`;
              } else {
                userMessage = "Correct! Moving to the next location.";
              }
            } else {
              if (mappedState.puzzleAttempts >= MAX_PUZZLE_ATTEMPTS) {
                if (mappedState.currentStep === "game_completed") {
                  userMessage = `Incorrect. Journey Complete. Final score: ${
                    mappedState.finalTokensEarned || mappedState.tokensEarned
                  }. Time: ${mappedState.finalCompletionTime || "N/A"}`;
                } else {
                  userMessage = "Incorrect. Moving to the next location...";
                }
              } else {
                userMessage = `Incorrect. ${
                  MAX_PUZZLE_ATTEMPTS - mappedState.puzzleAttempts
                } attempts left.`;
              }
            }

            set((state) => ({
              ...state,
              ...mappedState,
              isLoading: false,
              error: null,
              messages: [
                ...state.messages.slice(-4),
                { role: "assistant", content: userMessage },
              ],
            }));

            console.log("✅ Puzzle answer processed");
          } catch (error) {
            console.error("❌ Failed to submit puzzle answer:", error);
            set((state) => ({
              isLoading: false,
              error: error.message,
              messages: [
                ...state.messages.slice(-4),
                { role: "assistant", content: `Error: ${error.message}` },
              ],
            }));
          }
        },

        requestHint: async () => {
          const { sessionId, currentLocationIndex, hintsUsed } = get();

          if (!sessionId) {
            throw new Error("No active session");
          }

          set({ isLoading: true, error: null });

          console.log("💡 Requesting hint...");

          try {
            const response = await gameAPI.handleAction(
              sessionId,
              "request_hint",
              {
                location_index: currentLocationIndex,
              }
            );

            const mappedState = mapBackendStateToStoreState(
              response.game_state
            );
            let userMessage = "";

            if (response.hint && mappedState.hintsUsed > hintsUsed) {
              userMessage = `Hint: ${response.hint}`;
            } else {
              userMessage = response.error || "No more hints available.";
            }

            set((state) => ({
              ...state,
              ...mappedState,
              isLoading: false,
              error: null,
              messages: [
                ...state.messages.slice(-4),
                { role: "assistant", content: userMessage },
              ],
            }));

            console.log("✅ Hint processed");
          } catch (error) {
            console.error("❌ Failed to request hint:", error);
            set((state) => ({
              isLoading: false,
              error: error.message,
              messages: [
                ...state.messages.slice(-4),
                { role: "assistant", content: `Error: ${error.message}` },
              ],
            }));
          }
        },

        skipPuzzle: async () => {
          const { sessionId, currentLocationIndex, tokensEarned } = get();

          if (!sessionId) {
            throw new Error("No active session");
          }

          // Pre-check for tokens
          if (tokensEarned < TOKEN_PENALTY_SKIP_PUZZLE) {
            const notEnoughTokensMsg = `Not enough tokens to skip (${TOKEN_PENALTY_SKIP_PUZZLE} needed).`;
            set((state) => ({
              messages: [
                ...state.messages.slice(-4),
                { role: "assistant", content: notEnoughTokensMsg },
              ],
            }));
            return;
          }

          set({ isLoading: true, error: null });

          console.log("⏭️ Skipping puzzle...");

          try {
            const response = await gameAPI.handleAction(
              sessionId,
              "skip_puzzle",
              {
                location_index: currentLocationIndex,
              }
            );

            const mappedState = mapBackendStateToStoreState(
              response.game_state
            );
            let userMessage = "";

            if (response.tokens_deducted !== undefined) {
              userMessage = `Puzzle skipped. Penalty: ${response.tokens_deducted} tokens.`;
              if (mappedState.currentStep === "game_completed") {
                userMessage += ` Journey Complete! Final score: ${
                  mappedState.finalTokensEarned || mappedState.tokensEarned
                }. Time: ${mappedState.finalCompletionTime || "N/A"}`;
              }
            } else {
              userMessage = response.error || "Could not skip the puzzle.";
            }

            set((state) => ({
              ...state,
              ...mappedState,
              isLoading: false,
              error: null,
              messages: [
                ...state.messages.slice(-4),
                { role: "assistant", content: userMessage },
              ],
            }));

            console.log("✅ Puzzle skipped");
          } catch (error) {
            console.error("❌ Failed to skip puzzle:", error);
            set((state) => ({
              isLoading: false,
              error: error.message,
              messages: [
                ...state.messages.slice(-4),
                { role: "assistant", content: `Error: ${error.message}` },
              ],
            }));
          }
        },

        handleArrived: async () => {
          const { sessionId, currentLocationIndex } = get();

          if (!sessionId) {
            // Handle offline mode
            const arrivalMessage = `Ready to get clues! Time to solve the puzzle. You earned ${TOKEN_REWARD_ARRIVED} tokens.`;
            get().addMessage({ role: "assistant", content: arrivalMessage });
            get().addTokens(
              TOKEN_REWARD_ARRIVED,
              `Got clues at location ${currentLocationIndex + 1}`
            );
            set({ currentStep: "solving_puzzle" });
            return;
          }

          set({ isLoading: true, error: null });

          console.log("📍 Handling arrival...");

          try {
            const response = await gameAPI.handleAction(sessionId, "arrival", {
              location_index: currentLocationIndex,
            });

            const mappedState = mapBackendStateToStoreState(
              response.game_state
            );
            const arrivalMessage = `Ready to get clues! You earned ${
              response.tokens_earned || TOKEN_REWARD_ARRIVED
            } tokens.`;

            set((state) => ({
              ...state,
              ...mappedState,
              isLoading: false,
              error: null,
              messages: [
                ...state.messages.slice(-4),
                { role: "assistant", content: arrivalMessage },
              ],
            }));

            console.log("✅ Arrival processed");
          } catch (error) {
            console.error("❌ Failed to handle arrival:", error);
            // Fallback to offline mode
            const arrivalMessage = `Ready to get clues! You earned ${TOKEN_REWARD_ARRIVED} tokens.`;
            get().addMessage({ role: "assistant", content: arrivalMessage });
            get().addTokens(
              TOKEN_REWARD_ARRIVED,
              `Got clues at location ${currentLocationIndex + 1}`
            );
            set({ currentStep: "solving_puzzle", error: null });
          }
        },

        submitSelfie: async (imageFile) => {
          const { sessionId } = get();

          console.log("📸 Submitting selfie...");

          if (sessionId && imageFile) {
            try {
              await gameAPI.uploadSelfie(sessionId, imageFile);
              console.log("✅ Selfie uploaded");
            } catch (error) {
              console.error("❌ Failed to upload selfie:", error);
            }
          }

          const state = get();
          const endMessageContent = `Selfie received! Thanks for playing! Your final score was ${
            state.finalTokensEarned || state.tokensEarned
          } tokens.`;

          set({
            ...initialState,
            locations: state.locations,
            backendConnected: state.backendConnected,
            sessionId: null,
            finalTokensEarned: state.finalTokensEarned || state.tokensEarned,
            finalCompletionTime: state.finalCompletionTime,
            messages: [
              { role: "assistant", content: endMessageContent },
              { role: "assistant", content: "Game Over! Thanks for playing." },
            ],
            currentStep: "completed_game_over",
          });
        },

        // New view type handlers
        handleNavigationNext: () => {
          const { currentLocationIndex, locations } = get();
          const gameData = locations[currentLocationIndex];

          if (gameData?.type === "navigation") {
            // Move to next location after navigation
            const nextIndex = currentLocationIndex + 1;
            if (nextIndex < locations.length) {
              const nextLocation = locations[nextIndex];
              set({
                currentLocationIndex: nextIndex,
                currentStep:
                  nextLocation.type === "task_intro"
                    ? "task_intro"
                    : nextLocation.type === "counting_puzzle"
                    ? "counting_puzzle"
                    : nextLocation.type === "ad_only"
                    ? "ad_display"
                    : "navigation",
              });
            } else {
              set({ currentStep: "completed" });
            }
          }
        },

        handleTaskIntroNext: () => {
          const { currentLocationIndex, locations } = get();
          const nextIndex = currentLocationIndex + 1;

          if (nextIndex < locations.length) {
            const nextLocation = locations[nextIndex];
            set({
              currentLocationIndex: nextIndex,
              currentStep:
                nextLocation.type === "ad_only"
                  ? "ad_display"
                  : nextLocation.type === "photo_upload"
                  ? "photo_upload"
                  : "navigation",
            });
          } else {
            set({ currentStep: "completed" });
          }
        },

        // Location-based game flow handlers - implements: location → explanation → directions → task → ad → next location
        moveToNextLocation: () =>
          set((state) => {
            const nextLocationIndex = state.currentLocationIndex + 1;
            if (nextLocationIndex < state.locations.length) {
              return {
                currentLocationIndex: nextLocationIndex,
                currentStep: "location_intro", // Start with location explanation
                puzzleAttempts: 0,
                hintsUsed: 0,
                previousHints: [],
              };
            } else {
              return {
                currentStep: "completed",
                finalTokensEarned: state.tokensEarned,
                finalCompletionTime: new Date().toLocaleString(),
              };
            }
          }),

        // Location progression flow methods - strict flow: location → explanation → directions → task → ad → next location
        progressToDirections: () => set({ currentStep: "location_directions" }),

        progressToTaskIntro: () => set({ currentStep: "location_task_intro" }),

        progressToTask: () => set({ currentStep: "location_task" }),

        completeLocationTask: (isCorrect, tokensEarned = 0) =>
          set((state) => {
            // Add completion tracking
            const completedLocations = [...state.completedLocations];
            if (!completedLocations.includes(state.currentLocationIndex)) {
              completedLocations.push(state.currentLocationIndex);
            }

            // Calculate proper token rewards based on requirements:
            // 20 tokens first try, 10 tokens later tries
            let actualTokensEarned = 0;
            if (isCorrect) {
              actualTokensEarned =
                state.puzzleAttempts === 0
                  ? TOKEN_REWARD_CORRECT_FIRST_TRY
                  : TOKEN_REWARD_CORRECT_LATER_TRY;
            } else if (tokensEarned < 0) {
              // Handle skip penalty or hint penalties
              actualTokensEarned = tokensEarned;
            }

            // Add token transaction for tracking
            const transaction = {
              amount: actualTokensEarned,
              reason: isCorrect
                ? `Completed task at location ${state.currentLocationIndex + 1}`
                : tokensEarned < 0
                ? `Penalty at location ${state.currentLocationIndex + 1}`
                : `Failed task at location ${state.currentLocationIndex + 1}`,
              timestamp: Date.now(),
              type:
                actualTokensEarned > 0
                  ? "earned"
                  : actualTokensEarned < 0
                  ? "spent"
                  : "neutral",
              locationId: state.currentLocationIndex,
            };

            return {
              completedLocations,
              tokensEarned: state.tokensEarned + actualTokensEarned,
              tokenTransactions: [
                ...state.tokenTransactions.slice(-9),
                transaction,
              ],
              currentStep: isCorrect ? "task_success" : "location_ad", // Show success message for correct answers, go directly to ad for failures
              puzzleAttempts: 0, // Reset for next location
              hintsUsed: 0, // Reset for next location
              previousHints: [], // Reset for next location
            };
          }),

        // New method to progress from task success to advertisement
        progressToAd: () => set({ currentStep: "location_ad" }),

        handleAdInteraction: (elementType = "button") =>
          set((state) => {
            // Award tokens for interacting with an advertisement (50 tokens per click as per requirements)
            const adInteractionTokens = TOKEN_REWARD_AD_INTERACTION;
            const transaction = {
              amount: adInteractionTokens,
              reason: `Clicked ${elementType} in ad at location ${
                state.currentLocationIndex + 1
              }`,
              timestamp: Date.now(),
              type: "earned",
              locationId: state.currentLocationIndex,
            };

            return {
              tokensEarned: state.tokensEarned + adInteractionTokens,
              tokenTransactions: [
                ...state.tokenTransactions.slice(-9),
                transaction,
              ],
              adInteractionCount: state.adInteractionCount + 1,
            };
          }),

        // Track when external link is opened
        trackExternalLinkOpened: (url) =>
          set((state) => {
            console.log("🔗 External link opened:", url);
            return {
              externalLinkOpened: true,
              externalLinkTimestamp: Date.now(),
              pendingReturnReward: true,
            };
          }),

        // Handle return from external link with token reward
        handleReturnFromExternalLink: () =>
          set((state) => {
            if (!state.pendingReturnReward) {
              return state; // No pending reward
            }

            const returnTokens = TOKEN_REWARD_EXTERNAL_RETURN;
            const transaction = {
              amount: returnTokens,
              reason: `Returned from external link at location ${
                state.currentLocationIndex + 1
              }`,
              timestamp: Date.now(),
              type: "earned",
              locationId: state.currentLocationIndex,
            };

            console.log(
              "🎉 Return from external link detected, awarding tokens:",
              returnTokens
            );

            return {
              tokensEarned: state.tokensEarned + returnTokens,
              tokenTransactions: [
                ...state.tokenTransactions.slice(-9),
                transaction,
              ],
              pendingReturnReward: false,
              externalLinkOpened: false,
            };
          }),

        // Reset external link tracking
        resetExternalLinkTracking: () =>
          set({
            externalLinkOpened: false,
            externalLinkTimestamp: null,
            pendingReturnReward: false,
          }),

        completeLocationAd: (timeBonus = 0, interactionBonus = 0) =>
          set((state) => {
            // Award tokens for viewing and completing the ad experience with bonuses
            const baseAdTokens =
              TOKEN_REWARD_AD_VIEW + TOKEN_REWARD_AD_COMPLETE;
            const totalAdTokens = baseAdTokens + timeBonus + interactionBonus;

            const transaction = {
              amount: totalAdTokens,
              reason: `Completed ad experience at location ${
                state.currentLocationIndex + 1
              } (base: ${baseAdTokens}, time bonus: ${timeBonus}, interaction bonus: ${interactionBonus})`,
              timestamp: Date.now(),
              type: "earned",
              locationId: state.currentLocationIndex,
            };

            // Move to next location after ad (completing the flow cycle: task → ad → next location)
            const nextLocationIndex = state.currentLocationIndex + 1;
            if (nextLocationIndex < state.locations.length) {
              return {
                currentLocationIndex: nextLocationIndex,
                currentStep: "location_intro", // Start next location with explanation
                puzzleAttempts: 0,
                hintsUsed: 0,
                previousHints: [],
                tokensEarned: state.tokensEarned + totalAdTokens,
                tokenTransactions: [
                  ...state.tokenTransactions.slice(-9),
                  transaction,
                ],
                // Reset ad interaction tracking for next location
                adInteractionCount: 0,
              };
            } else {
              return {
                currentStep: "completed", // Go to completion view which includes selfie upload
                finalTokensEarned: state.tokensEarned + totalAdTokens,
                finalCompletionTime: new Date().toLocaleString(),
                tokensEarned: state.tokensEarned + totalAdTokens,
                tokenTransactions: [
                  ...state.tokenTransactions.slice(-9),
                  transaction,
                ],
              };
            }
          }),

        // Location completion tracking and progress indicators
        isLocationCompleted: (locationIndex) => {
          const { completedLocations } = get();
          return completedLocations.includes(locationIndex);
        },

        getLocationProgress: () => {
          const { completedLocations, locations } = get();
          return {
            completed: completedLocations.length,
            total: locations.length,
            percentage:
              locations.length > 0
                ? (completedLocations.length / locations.length) * 100
                : 0,
          };
        },

        // Get current location phase progress within the location flow
        getLocationPhaseProgress: () => {
          const { currentStep } = get();
          const phases = [
            "location_intro",
            "location_directions",
            "location_task_intro",
            "location_task",
            "location_ad",
          ];
          const currentPhaseIndex = phases.indexOf(currentStep);

          return {
            currentPhase: currentPhaseIndex >= 0 ? currentPhaseIndex + 1 : 0,
            totalPhases: phases.length,
            percentage:
              currentPhaseIndex >= 0
                ? ((currentPhaseIndex + 1) / phases.length) * 100
                : 0,
            phaseName: currentStep,
          };
        },

        // Track completion of individual location phases
        markLocationPhaseComplete: (phase) =>
          set((state) => {
            const phaseKey = `${state.currentLocationIndex}_${phase}`;
            const completedPhases = state.completedPhases || [];

            if (!completedPhases.includes(phaseKey)) {
              return {
                completedPhases: [...completedPhases, phaseKey],
              };
            }
            return state;
          }),

        // Enhanced location flow state management - implements required flow: location → explanation → directions → task → ad → next location
        getCurrentLocationPhase: () => {
          const { currentStep } = get();

          // Map current step to location phase (following required flow)
          switch (currentStep) {
            case "location_intro":
              return "explanation";
            case "location_directions":
              return "directions";
            case "location_task_intro":
            case "location_task":
              return "task";
            case "location_ad":
              return "advertisement";
            default:
              return "unknown";
          }
        },

        getNextLocationPhase: () => {
          const { currentStep } = get();

          // Determine next phase based on current step (enforcing required flow)
          switch (currentStep) {
            case "location_intro":
              return "location_directions";
            case "location_directions":
              return "location_task_intro";
            case "location_task_intro":
              return "location_task";
            case "location_task":
              return "location_ad";
            case "location_ad":
              return "next_location"; // Will trigger moveToNextLocation
            default:
              return null;
          }
        },

        // Ensure proper state management between location phases
        transitionToNextPhase: () =>
          set((state) => {
            const nextPhase = get().getNextLocationPhase();

            if (nextPhase === "next_location") {
              // Move to next location
              const nextLocationIndex = state.currentLocationIndex + 1;
              if (nextLocationIndex < state.locations.length) {
                return {
                  currentLocationIndex: nextLocationIndex,
                  currentStep: "location_intro",
                  puzzleAttempts: 0,
                  hintsUsed: 0,
                  previousHints: [],
                };
              } else {
                return {
                  currentStep: "completed",
                  finalTokensEarned: state.tokensEarned,
                  finalCompletionTime: new Date().toLocaleString(),
                };
              }
            } else if (nextPhase) {
              return { currentStep: nextPhase };
            }

            return state;
          }),

        handleLocationIntroNext: (action) =>
          set((state) => {
            switch (action) {
              case "directions":
                return { currentStep: "location_directions" };
              case "skip_to_task":
                return { currentStep: "location_task_intro" };
              default:
                return state;
            }
          }),

        handleLocationDirectionsNext: (action) =>
          set((state) => {
            switch (action) {
              case "arrived":
                return { currentStep: "location_task_intro" };
              case "back":
                return { currentStep: "location_intro" };
              default:
                return state;
            }
          }),

        handleLocationTaskComplete: () =>
          set((state) => {
            const nextLocationIndex = state.currentLocationIndex + 1;
            if (nextLocationIndex < state.locations.length) {
              return {
                currentLocationIndex: nextLocationIndex,
                currentStep: "location_intro",
              };
            } else {
              return {
                currentStep: "completed",
              };
            }
          }),

        handlePhotoUploadNext: () => {
          const { currentLocationIndex, locations } = get();
          const nextIndex = currentLocationIndex + 1;

          if (nextIndex < locations.length) {
            set({
              currentLocationIndex: nextIndex,
              currentStep: "time_puzzle",
            });
          } else {
            set({ currentStep: "completed" });
          }
        },

        handlePhotoUploadSkip: () => {
          get().handlePhotoUploadNext();
        },

        handleCountingPuzzleNext: () => {
          const { currentLocationIndex, locations } = get();
          const nextIndex = currentLocationIndex + 1;

          if (nextIndex < locations.length) {
            const nextLocation = locations[nextIndex];
            set({
              currentLocationIndex: nextIndex,
              currentStep:
                nextLocation.type === "task_intro"
                  ? "task_intro"
                  : nextLocation.type === "ad_only"
                  ? "ad_display"
                  : "completed",
            });
          } else {
            set({ currentStep: "completed" });
          }
        },

        // Generic handler for new view types
        handleViewNavigation: (currentViewType, gameData) => {
          switch (currentViewType) {
            case "navigation":
              get().handleNavigationNext();
              break;
            case "task_intro":
              get().handleTaskIntroNext();
              break;
            case "photo_upload":
              get().handlePhotoUploadNext();
              break;

            case "counting_puzzle":
              get().handleCountingPuzzleNext();
              break;
            case "ad_only":
              // For ad-only views, check if this is the final ad (id 30)
              const { currentLocationIndex, locations } = get();
              const currentLocation = locations[currentLocationIndex];
              if (currentLocation?.id === 30) {
                // Final ad - go to completion
                set({ currentStep: "completed" });
              } else {
                // Regular ad - continue to next step
                set({ currentStep: "navigation" });
              }
              break;
            default:
              console.warn("Unknown view type:", currentViewType);
          }
        },

        // Getters
        getCurrentLocationData: () => {
          const { locations, currentLocationIndex } = get();
          return locations[currentLocationIndex] || null;
        },

        // Advertisement content management
        getCurrentLocationAd: () => {
          const { locations, currentLocationIndex } = get();
          const currentLocation = locations[currentLocationIndex];
          return currentLocation?.advertisement || null;
        },

        getAdContentForLocation: (locationIndex) => {
          const { locations } = get();
          const location = locations[locationIndex];
          return location?.advertisement || null;
        },

        getIsGameCompleted: () => {
          const { completedLocations, locations, currentStep } = get();
          return (
            completedLocations.length >= locations.length &&
            (currentStep === "completed" ||
              currentStep === "completed_game_over")
          );
        },

        getTotalSteps: () => {
          const { locations } = get();
          return locations.length;
        },

        getCompletedSteps: () => {
          const { currentStep, gameStarted, currentLocationIndex, locations } =
            get();

          if (
            currentStep === "completed" ||
            currentStep === "completed_game_over"
          ) {
            return locations.length;
          }

          if (
            !gameStarted ||
            currentStep === "not_started" ||
            currentStep === "start_screen"
          ) {
            return 0;
          }

          return currentLocationIndex;
        },

        getCanUsePuzzleHint: () => {
          const { hintsUsed, puzzleAttempts } = get();
          return hintsUsed < 3 && puzzleAttempts < MAX_PUZZLE_ATTEMPTS;
        },

        // Journey progress for map modal
        getJourneyProgress: () => {
          const {
            locations,
            currentLocationIndex,
            completedLocations,
            gameStarted,
          } = get();

          return {
            locations,
            currentLocationIndex,
            completedLocations,
            gameStarted,
            totalLocations: locations.length,
          };
        },
      }),
      {
        name: "bloomsday-game-storage",
        partialize: (state) => ({
          gameStarted: state.gameStarted,
          currentStep: state.currentStep,
          currentLocationIndex: state.currentLocationIndex,
          completedLocations: state.completedLocations,
          puzzleAttempts: state.puzzleAttempts,
          hintsUsed: state.hintsUsed,
          startTime: state.startTime,
          tokensEarned: state.tokensEarned,
          tokenTransactions: state.tokenTransactions,
          previousHints: state.previousHints,
          sessionId: state.sessionId,
          finalTokensEarned: state.finalTokensEarned,
          finalCompletionTime: state.finalCompletionTime,
          hasUnseenMapUpdate: state.hasUnseenMapUpdate,
          // New character-driven states
          teamName: state.teamName,
          groupSize: state.groupSize,
          currentCharacter: state.currentCharacter,
          gameMode: state.gameMode,
          // Don't persist: locations, isLoading, error, modal states
        }),
      }
    ),
    { name: "game-store" }
  )
);
