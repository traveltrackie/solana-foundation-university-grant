// App.js - Simple version without wallet providers
//import React, { useEffect } from 'react';
import React, { useEffect, useState } from 'react'; // Ensured useState is here
import { useGameStore } from './state/gameStore';
import StartScreen from './components/game/StartScreen';
import InstructionView from './components/Views/InstructionView';
import CharacterIntroView from './components/Views/CharacterIntroView';
import PuzzleView from './components/Views/PuzzleView';
import CharacterPuzzleView from './components/Views/CharacterPuzzleView';
import NextDestinationView from './components/Views/NextDestinationView';
import FindingLocationView from './components/Views/FindingLocationView';
import AdDisplayView from './components/Views/AdDisplayView';
import HuntCompletionView from './components/Views/HuntCompletionView';
import NavigationView from './components/Views/NavigationView';
import TaskIntroView from './components/Views/TaskIntroView';
import PhotoUploadView from './components/Views/PhotoUploadView';
import CountingPuzzleView from './components/Views/CountingPuzzleView';
import LocationIntroView from './components/Views/LocationIntroView';
import LocationDirectionsView from './components/Views/LocationDirectionsView';
import LocationTaskIntroView from './components/Views/LocationTaskIntroView';
import LocationTaskView from './components/Views/LocationTaskView';
import TaskSuccessView from './components/Views/TaskSuccessView';
import MapModal from './components/common/MapModal';
// Token wallet modal is heavy (pulls in Solana adapters). Lazy-load it so
// it doesn't increase the initial dev server bundle or block startup.
const LazyTokenWalletModal = React.lazy(() => import('./components/common/TokenWalletModal'));
import { WalletContextProvider } from './context/WalletContextProvider';
import FeedbackMessage from './components/common/FeedbackMessage';
import Header from './components/Layout/Header';
import SkipConfirmationView from './components/Views/SkipConfirmationView';
import PerformanceMonitor from './components/common/PerformanceMonitor';

function App() {
  const gameStarted = useGameStore(state => state.gameStarted);
  const currentStep = useGameStore(state => state.currentStep);
  const isMapModalOpen = useGameStore(state => state.isMapModalOpen);
  const isTokenWalletOpen = useGameStore(state => state.isTokenWalletOpen);
  const toggleMapModal = useGameStore(state => state.toggleMapModal);
  const toggleTokenWalletModal = useGameStore(state => state.toggleTokenWalletModal);
  const initializeApp = useGameStore(state => state.initializeApp);
  const isLoading = useGameStore(state => state.isLoading);
  const error = useGameStore(state => state.error);
  const backendConnected = useGameStore(state => state.backendConnected);
  const tokensEarned = useGameStore(state => state.tokensEarned); // Listen to tokensEarned

  const [fallingItems, setFallingItems] = useState([]);
  const prevTokens = React.useRef(tokensEarned);

  // Initialize app on mount
  useEffect(() => {
    console.log('🚀 App mounting, initializing...');
    initializeApp().catch(err => {
      console.error('App initialization failed:', err);
    });
  }, [initializeApp]);

  // Effect for triggering falling items animation
  useEffect(() => {
    if (tokensEarned > prevTokens.current) {
      const newItems = Array.from({ length: 10 }).map((_, i) => ({ // Create 10 items
        id: Date.now() + i,
        style: {
          left: `${Math.random() * 95}%`, // Random horizontal start (0-95vw to keep it within screen)
          animationDelay: `${Math.random() * 0.5}s`, // Stagger start times
        },
      }));
      setFallingItems(prevItems => [...prevItems, ...newItems]);
      prevTokens.current = tokensEarned;

      // Cleanup items after animation duration (3s animation + 0.5s max delay)
      setTimeout(() => {
        setFallingItems(currentItems => currentItems.slice(newItems.length));
      }, 3500);
    } else if (tokensEarned < prevTokens.current) { // Handle token decrease (e.g. spending)
      prevTokens.current = tokensEarned;
    }
  }, [tokensEarned]);


  // Show loading screen during initial app load
  if (isLoading && !gameStarted) {
    return (
      <div className="app-container">
        {/* Falling items container - also needed on loading screen if tokens can change */}
        <div className="falling-item-container">
          {fallingItems.map(item => (
            <div key={item.id} className="falling-item" style={item.style}></div>
          ))}
        </div>
        <div className="app-loading">
          <div className="loading-content">
            <div className="loading-spinner large"></div>
            <h2>Loading Campus Orientation...</h2>
            <p>Preparing your TU Dublin adventure</p>
            {!backendConnected && (
              <p className="connection-status">
                <span className="material-icons-round">cloud_off</span>
                Connecting to server...
              </p>
            )}
            <p className="solana-status">
              <span className="material-icons-round">account_balance_wallet</span>
              Initializing blockchain connection...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Show error screen if initialization failed completely
  if (error && !gameStarted && !isLoading) {
    return (
      <div className="app-container">
        <div className="app-error">
          <div className="error-content">
            <span className="material-icons-round error-icon">error</span>
            <h2>Unable to Load Game</h2>
            <p>{error}</p>
            <div className="error-actions">
              <button
                className="retry-button"
                onClick={() => initializeApp()}
                disabled={isLoading}
              >
                {isLoading ? 'Retrying...' : 'Retry'}
              </button>
              <button
                className="offline-button"
                onClick={() => window.location.reload()}
              >
                Refresh Page
              </button>
            </div>
            <div className="error-details">
              <details>
                <summary>Technical Details</summary>
                <p>Backend Connected: {backendConnected ? 'Yes' : 'No'}</p>
                <p>Error: {error}</p>
              </details>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <WalletContextProvider>
      <div className="app-container">
        {/* Falling items container - rendered globally */}
        <div className="falling-item-container">
          {fallingItems.map(item => (
            <div key={item.id} className="falling-item" style={item.style}></div>
          ))}
        </div>

        {/* Global Components */}
        <FeedbackMessage />
        <MapModal isOpen={isMapModalOpen} onClose={toggleMapModal} />
        <React.Suspense fallback={null}>
          <LazyTokenWalletModal isOpen={isTokenWalletOpen} onClose={toggleTokenWalletModal} />
        </React.Suspense>

        {/* Connection Status Indicators */}
        {!backendConnected && gameStarted && (
          <div className="connection-indicator offline">
            <span className="material-icons-round">cloud_off</span>
            <span>Offline Mode</span>
          </div>
        )}

        {/* Conditionally render Header if game has started */}
        {gameStarted && <Header />}

        {/* Main content area for accessibility */}
        <main id="main-content">
          {/* Show start screen if game hasn't started */}
          {!gameStarted && <StartScreen />}

        {/* Game views */}
        {gameStarted && currentStep === 'instructions' && <InstructionView />}
        {gameStarted && currentStep === 'skip_confirmation' && <SkipConfirmationView />}

        {/* Character-driven views */}
        {gameStarted && (
          currentStep === 'character_intro_group_size' ||
          currentStep === 'character_intro_team_name' ||
          currentStep === 'character_intro_start' ||
          currentStep === 'character_intro_treasure_hunt' ||
          currentStep === 'character_navigation' ||
          currentStep === 'character_location_info' ||
          currentStep === 'character_trophy_dialogue' ||
          currentStep === 'character_nurses_office' ||
          currentStep === 'character_culinary_arts' ||
          currentStep === 'character_health_services_complete'
        ) && <CharacterIntroView />}

        {/* Character Puzzle View - specific visual design */}
        {gameStarted && currentStep === 'character_puzzle' && <CharacterPuzzleView />}

        {/* Unified Puzzle View - handles other puzzle types */}
        {gameStarted && (
          currentStep === 'solving_puzzle' ||
          currentStep === 'time_puzzle' ||
          currentStep === 'keypad_puzzle'
        ) && <PuzzleView />}

        {/* Original views */}
        {gameStarted && currentStep === 'next_destination' && <NextDestinationView />}
        {gameStarted && currentStep === 'finding_location' && <FindingLocationView />}
        {gameStarted && (currentStep === 'ad_display' || currentStep === 'location_ad') && <AdDisplayView />}

        {/* New view types for images 21-25 */}
        {gameStarted && currentStep === 'navigation' && <NavigationView />}
        {gameStarted && currentStep === 'task_intro' && <TaskIntroView />}
        {gameStarted && currentStep === 'photo_upload' && <PhotoUploadView />}
        {gameStarted && currentStep === 'counting_puzzle' && <CountingPuzzleView />}

        {/* New location-based game flow views */}
        {gameStarted && currentStep === 'location_intro' && <LocationIntroView />}
        {gameStarted && currentStep === 'location_directions' && <LocationDirectionsView />}
        {gameStarted && currentStep === 'location_task_intro' && <LocationTaskIntroView />}
        {gameStarted && currentStep === 'location_task' && <LocationTaskView />}
        {gameStarted && currentStep === 'task_success' && <TaskSuccessView />}

        {gameStarted && (currentStep === 'completed' || currentStep === 'completed_game_over') && <HuntCompletionView />}
        </main>

        {/* Performance Monitor in Development */}
        {process.env.NODE_ENV === 'development' && (
          <PerformanceMonitor 
            position="bottom-right"
            compact={false}
          />
        )}

        {/* Debug Info in Development */}
        {process.env.NODE_ENV === 'development' && (
          <div className="debug-info">
            <details>
              <summary>Debug Info</summary>
              <p>Game Started: {gameStarted ? 'Yes' : 'No'}</p>
              <p>Current Step: {currentStep}</p>
              <p>Backend Connected: {backendConnected ? 'Yes' : 'No'}</p>
              <p>Loading: {isLoading ? 'Yes' : 'No'}</p>
              {error && <p>Error: {error}</p>}
            </details>
          </div>
        )}
      </div>
    </WalletContextProvider>
  );
}

export default App;