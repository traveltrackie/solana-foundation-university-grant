/**
 * OutdoorOptimizationPanel Component
 * Provides controls for outdoor mobile optimization settings
 */

import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useOutdoorOptimization } from '../../hooks/useOutdoorOptimization';
import TouchOptimizedButton from './TouchOptimizedButton';
import { AdventureCard } from './AdventureComponents';
import '../../styles/outdoor-mobile.css';

const OutdoorOptimizationPanel = ({
  className = '',
  showRecommendations = true,
  showDetailedStatus = false,
  compact = false,
  ...props
}) => {
  const [isExpanded, setIsExpanded] = useState(!compact);
  
  const {
    isOutdoor,
    optimizations,
    battery,
    network,
    light,
    userPreferences,
    toggleHighContrast,
    toggleLargeText,
    toggleReducedMotion,
    toggleDataSaver,
    recommendations,
    hasOptimization,
    shouldReduceAnimations,
    shouldUseHighContrast,
    shouldUseLargeText,
    shouldSaveData
  } = useOutdoorOptimization();

  // Get status indicators
  const getStatusColor = (condition) => {
    if (condition === 'good') return 'var(--color-emerald-green)';
    if (condition === 'warning') return 'var(--color-adventure-orange)';
    if (condition === 'critical') return 'var(--color-error)';
    return 'var(--color-weathered-bronze)';
  };

  const getBatteryStatus = () => {
    if (battery.isBatteryCritical) return { status: 'critical', text: 'Critical' };
    if (battery.isBatteryLow) return { status: 'warning', text: 'Low' };
    return { status: 'good', text: 'Good' };
  };

  const getNetworkStatus = () => {
    if (network.isSlowConnection) return { status: 'warning', text: 'Slow' };
    if (network.isFastConnection) return { status: 'good', text: 'Fast' };
    return { status: 'normal', text: 'Normal' };
  };

  const getLightStatus = () => {
    if (light.lightCondition === 'outdoor') return { status: 'warning', text: 'Outdoor' };
    if (light.lightCondition === 'bright') return { status: 'warning', text: 'Bright' };
    if (light.lightCondition === 'dark') return { status: 'normal', text: 'Dark' };
    return { status: 'normal', text: 'Indoor' };
  };

  const batteryStatus = getBatteryStatus();
  const networkStatus = getNetworkStatus();
  const lightStatus = getLightStatus();

  if (compact && !isExpanded) {
    return (
      <div className={`outdoor-optimization-panel outdoor-optimization-panel--compact ${className}`} {...props}>
        <TouchOptimizedButton
          variant="tertiary"
          size="small"
          onClick={() => setIsExpanded(true)}
          className="outdoor-panel-toggle"
          ariaLabel="Expand outdoor optimization panel"
        >
          🌞 {optimizations.length} active
        </TouchOptimizedButton>
      </div>
    );
  }

  return (
    <AdventureCard
      className={`outdoor-optimization-panel ${compact ? 'outdoor-optimization-panel--compact' : ''} ${className}`}
      variant="quest"
      {...props}
    >
      {/* Header */}
      <div className="outdoor-panel-header">
        <h3 className="typography-secondary-headline">
          🌞 Outdoor Optimization
        </h3>
        {compact && (
          <TouchOptimizedButton
            variant="tertiary"
            size="small"
            onClick={() => setIsExpanded(false)}
            className="outdoor-panel-collapse"
            ariaLabel="Collapse outdoor optimization panel"
          >
            ✕
          </TouchOptimizedButton>
        )}
      </div>

      {/* Status Overview */}
      <div className="outdoor-status-overview">
        <div className="status-grid">
          <div className="status-item">
            <span className="status-label">Environment:</span>
            <span 
              className="status-value"
              style={{ color: isOutdoor ? getStatusColor('warning') : getStatusColor('good') }}
            >
              {isOutdoor ? '🌞 Outdoor' : '🏠 Indoor'}
            </span>
          </div>
          
          <div className="status-item">
            <span className="status-label">Battery:</span>
            <span 
              className="status-value"
              style={{ color: getStatusColor(batteryStatus.status) }}
            >
              🔋 {Math.round(battery.batteryLevel * 100)}% ({batteryStatus.text})
            </span>
          </div>
          
          <div className="status-item">
            <span className="status-label">Network:</span>
            <span 
              className="status-value"
              style={{ color: getStatusColor(networkStatus.status) }}
            >
              📶 {networkStatus.text}
            </span>
          </div>
          
          <div className="status-item">
            <span className="status-label">Light:</span>
            <span 
              className="status-value"
              style={{ color: getStatusColor(lightStatus.status) }}
            >
              💡 {lightStatus.text}
            </span>
          </div>
        </div>
      </div>

      {/* Active Optimizations */}
      {optimizations.length > 0 && (
        <div className="active-optimizations">
          <h4 className="typography-supporting">Active Optimizations:</h4>
          <div className="optimization-tags">
            {optimizations.map(opt => (
              <span key={opt} className="optimization-tag">
                {opt.replace(/-/g, ' ')}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Manual Controls */}
      <div className="outdoor-controls">
        <h4 className="typography-supporting">Manual Controls:</h4>
        
        <div className="control-grid">
          <div className="control-item">
            <TouchOptimizedButton
              variant={userPreferences.highContrast ? "success" : "tertiary"}
              size="small"
              onClick={toggleHighContrast}
              className="control-button"
              ariaLabel="Toggle high contrast mode"
            >
              {userPreferences.highContrast ? '✓' : '○'} High Contrast
            </TouchOptimizedButton>
          </div>
          
          <div className="control-item">
            <TouchOptimizedButton
              variant={userPreferences.largeText ? "success" : "tertiary"}
              size="small"
              onClick={toggleLargeText}
              className="control-button"
              ariaLabel="Toggle large text mode"
            >
              {userPreferences.largeText ? '✓' : '○'} Large Text
            </TouchOptimizedButton>
          </div>
          
          <div className="control-item">
            <TouchOptimizedButton
              variant={userPreferences.reducedMotion ? "success" : "tertiary"}
              size="small"
              onClick={toggleReducedMotion}
              className="control-button"
              ariaLabel="Toggle reduced motion mode"
            >
              {userPreferences.reducedMotion ? '✓' : '○'} Reduce Motion
            </TouchOptimizedButton>
          </div>
          
          <div className="control-item">
            <TouchOptimizedButton
              variant={userPreferences.dataSaver ? "success" : "tertiary"}
              size="small"
              onClick={toggleDataSaver}
              className="control-button"
              ariaLabel="Toggle data saver mode"
            >
              {userPreferences.dataSaver ? '✓' : '○'} Data Saver
            </TouchOptimizedButton>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      {showRecommendations && recommendations.length > 0 && (
        <div className="outdoor-recommendations">
          <h4 className="typography-supporting">Recommendations:</h4>
          <div className="recommendations-list">
            {recommendations.map((rec, index) => (
              <div key={index} className="recommendation-item">
                <span className="recommendation-text">{rec.message}</span>
                <TouchOptimizedButton
                  variant="primary"
                  size="small"
                  onClick={rec.action}
                  className="recommendation-action"
                >
                  Enable
                </TouchOptimizedButton>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Detailed Status */}
      {showDetailedStatus && (
        <div className="detailed-status">
          <h4 className="typography-supporting">Detailed Status:</h4>
          
          <div className="status-details">
            <div className="status-section">
              <h5>Battery Details:</h5>
              <ul>
                <li>Level: {Math.round(battery.batteryLevel * 100)}%</li>
                <li>Charging: {battery.isCharging ? 'Yes' : 'No'}</li>
                <li>Status: {battery.batteryStatus}</li>
              </ul>
            </div>
            
            <div className="status-section">
              <h5>Network Details:</h5>
              <ul>
                <li>Type: {network.connectionInfo.effectiveType}</li>
                <li>Speed: {network.connectionInfo.downlink ? `${network.connectionInfo.downlink} Mbps` : 'Unknown'}</li>
                <li>Save Data: {network.connectionInfo.saveData ? 'Enabled' : 'Disabled'}</li>
                <li>Data Usage: {Math.round(network.dataUsage / 1024)} KB</li>
              </ul>
            </div>
            
            <div className="status-section">
              <h5>Light Details:</h5>
              <ul>
                <li>Condition: {light.lightCondition}</li>
                <li>Level: {light.lightLevel ? `${Math.round(light.lightLevel)} lux` : 'Unknown'}</li>
                <li>Outdoor: {light.isOutdoorLighting ? 'Yes' : 'No'}</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </AdventureCard>
  );
};

OutdoorOptimizationPanel.propTypes = {
  className: PropTypes.string,
  showRecommendations: PropTypes.bool,
  showDetailedStatus: PropTypes.bool,
  compact: PropTypes.bool
};

// Additional CSS for the component
const panelStyles = `
.outdoor-optimization-panel {
  margin: var(--spacing-medium) 0;
  padding: var(--spacing-large);
}

.outdoor-optimization-panel--compact {
  padding: var(--spacing-medium);
}

.outdoor-panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-medium);
}

.outdoor-panel-toggle,
.outdoor-panel-collapse {
  min-width: auto;
  padding: var(--spacing-small);
}

.outdoor-status-overview {
  margin-bottom: var(--spacing-large);
}

.status-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: var(--spacing-small);
}

.status-item {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-small);
}

.status-label {
  font-size: var(--typography-supporting-size);
  color: var(--color-weathered-bronze);
  font-weight: 600;
}

.status-value {
  font-size: var(--typography-body-size);
  font-weight: 700;
}

.active-optimizations {
  margin-bottom: var(--spacing-large);
}

.optimization-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-small);
  margin-top: var(--spacing-small);
}

.optimization-tag {
  background: var(--color-emerald-green);
  color: var(--color-parchment-cream);
  padding: var(--spacing-small) var(--spacing-medium);
  border-radius: var(--border-radius-small);
  font-size: var(--typography-supporting-size);
  font-weight: 600;
  text-transform: capitalize;
}

.outdoor-controls {
  margin-bottom: var(--spacing-large);
}

.control-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: var(--spacing-small);
  margin-top: var(--spacing-small);
}

.control-button {
  justify-self: stretch;
  text-align: left;
  font-size: var(--typography-supporting-size);
}

.outdoor-recommendations {
  margin-bottom: var(--spacing-large);
}

.recommendations-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-small);
  margin-top: var(--spacing-small);
}

.recommendation-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--spacing-medium);
  padding: var(--spacing-small);
  background: rgba(var(--color-adventure-orange-rgb), 0.1);
  border-radius: var(--border-radius-small);
  border-left: 4px solid var(--color-adventure-orange);
}

.recommendation-text {
  flex: 1;
  font-size: var(--typography-supporting-size);
  color: var(--color-rich-mahogany);
}

.recommendation-action {
  flex-shrink: 0;
}

.detailed-status {
  border-top: 1px solid var(--color-weathered-bronze);
  padding-top: var(--spacing-medium);
}

.status-details {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--spacing-medium);
  margin-top: var(--spacing-small);
}

.status-section h5 {
  font-size: var(--typography-supporting-size);
  font-weight: 700;
  color: var(--color-deep-ocean-blue);
  margin-bottom: var(--spacing-small);
}

.status-section ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.status-section li {
  font-size: var(--typography-supporting-size);
  color: var(--color-rich-mahogany);
  padding: 2px 0;
}

/* Mobile optimizations */
@media (max-width: 768px) {
  .status-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .control-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .recommendation-item {
    flex-direction: column;
    align-items: stretch;
    text-align: center;
  }
  
  .status-details {
    grid-template-columns: 1fr;
  }
}

/* Outdoor optimizations */
.outdoor-high-contrast .outdoor-optimization-panel {
  border: 3px solid #000000;
  background: #ffffff;
}

.outdoor-large-text .outdoor-optimization-panel {
  font-size: calc(1rem * 1.2);
}

.outdoor-enhanced-shadows .outdoor-optimization-panel {
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.8);
}
`;

// Inject panel styles
if (typeof document !== 'undefined') {
  const styleId = 'outdoor-optimization-panel-styles';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = panelStyles;
    document.head.appendChild(style);
  }
}

export default OutdoorOptimizationPanel;