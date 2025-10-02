import './polyfills';
import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/global.css';
import './styles/responsive.css';
import App from './App';
import { GameProvider } from './context/GameContext';
import { initializeExtensionErrorHandling } from './utils/extensionErrorHandler';
import { initializeCriticalCSS } from './utils/criticalCSS';
import { initializeLazyLoading } from './utils/lazyLoading';
import { initializeServiceWorker } from './utils/serviceWorkerManager';
import { initializeAnimationPerformance } from './utils/animationPerformance';
import { initializeMemoryBatteryOptimization } from './utils/memoryBatteryOptimization';
import ErrorBoundary from './components/common/ErrorBoundary';

// Initialize critical CSS immediately for better performance
initializeCriticalCSS();

// Initialize extension error handling before anything else
initializeExtensionErrorHandling();

// Initialize performance optimizations when DOM is ready
document.addEventListener('DOMContentLoaded', async () => {
  // Initialize lazy loading system
  initializeLazyLoading();
  
  // Initialize animation performance system
  initializeAnimationPerformance();
  
  // Initialize memory and battery optimization
  await initializeMemoryBatteryOptimization();
});

// Initialize service worker for enhanced caching and offline functionality
window.addEventListener('load', async () => {
  try {
    await initializeServiceWorker();
    console.log('Performance optimizations initialized');
  } catch (error) {
    console.error('Performance optimization initialization failed:', error);
  }
});

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <GameProvider>
        <App />
      </GameProvider>
    </ErrorBoundary>
  </React.StrictMode>
);