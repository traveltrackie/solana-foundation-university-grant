import React, { useState, useEffect } from 'react';
import styled, { keyframes } from 'styled-components';
import { EnhancedButton } from './AdventureComponents';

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

const inputFocus = keyframes`
  0% { box-shadow: 0 0 0 0 rgba(var(--color-primary-rgb), 0.4); }
  70% { box-shadow: 0 0 0 8px rgba(var(--color-primary-rgb), 0); }
  100% { box-shadow: 0 0 0 0 rgba(var(--color-primary-rgb), 0); }
`;

// Main Container
const TeamNameContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 20px 20px 32px 20px;
  margin: 0 auto 24px auto;
  background: var(--color-neutral);
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  animation: ${fadeInUp} 0.6s ease-out;
  max-width: 400px;
  width: 100%;
  margin: 0 auto;

  @media (max-width: 768px) {
    padding: 16px;
    max-width: 350px;
  }

  @media (max-width: 480px) {
    padding: 12px;
    max-width: 300px;
  }
`;

// Input field
const TeamNameInputField = styled.input`
  width: 100%;
  padding: 16px 20px;
  background: var(--color-light-cream);
  border: 2px solid var(--color-supporting);
  border-radius: 12px;
  text-align: center;
  font-family: var(--font-family-body);
  font-size: 18px;
  font-weight: 500;
  color: var(--color-tertiary);
  transition: all 0.3s ease;
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.1);

  &::placeholder {
    color: var(--color-surface);
    font-style: italic;
    opacity: 0.7;
  }

  &:focus {
    outline: none;
    border-color: var(--color-primary);
    background: var(--color-neutral);
    animation: ${inputFocus} 0.6s ease-out;
    box-shadow: 0 0 0 3px rgba(var(--color-primary-rgb), 0.2);
  }

  &:hover:not(:focus) {
    border-color: var(--color-secondary);
  }

  &.error {
    border-color: var(--color-danger-bg, #dc3545);
    background: rgba(220, 53, 69, 0.05);
  }

  &.success {
    border-color: var(--color-olive);
    background: rgba(var(--color-olive-rgb), 0.05);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    background: var(--color-supporting);
  }

  @media (max-width: 768px) {
    font-size: 16px;
    padding: 14px 18px;
  }

  @media (max-width: 480px) {
    font-size: 15px;
    padding: 12px 16px;
  }
`;

// Character counter
const CharacterCounter = styled.div`
  font-size: 12px;
  color: var(--color-surface);
  text-align: right;
  width: 100%;
  margin-top: -8px;

  &.warning {
    color: var(--color-secondary);
    font-weight: 600;
  }

  &.error {
    color: var(--color-danger-bg, #dc3545);
    font-weight: 600;
  }

  @media (max-width: 480px) {
    font-size: 11px;
  }
`;

// Error message
const ErrorMessage = styled.div`
  color: var(--color-danger-bg, #dc3545);
  font-size: 14px;
  font-weight: 500;
  text-align: center;
  margin-top: 4px;
  min-height: 20px;

  @media (max-width: 480px) {
    font-size: 12px;
  }
`;

// Success message
const SuccessMessage = styled.div`
  color: var(--color-olive);
  font-size: 14px;
  font-weight: 500;
  text-align: center;
  margin-top: 4px;
  min-height: 20px;

  @media (max-width: 480px) {
    font-size: 12px;
  }
`;

// Helper text
const HelperText = styled.div`
  color: var(--color-surface);
  font-size: 12px;
  text-align: center;
  margin-top: 4px;
  font-style: italic;
  line-height: 1.4;

  @media (max-width: 480px) {
    font-size: 11px;
  }
`;

// Action buttons
const ActionButtons = styled.div`
  display: flex;
  gap: 12px;
  width: 100%;
  margin-top: 8px;

  @media (max-width: 480px) {
    gap: 8px;
    flex-direction: column;
  }
`;

// Personalized greeting display
const GreetingDisplay = styled.div`
  background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-secondary) 100%);
  color: var(--color-neutral);
  padding: 20px;
  border-radius: 12px;
  text-align: center;
  font-family: var(--font-family-primary-heading);
  font-size: 18px;
  font-weight: 700;
  margin-top: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  animation: ${fadeInUp} 0.6s ease-out 0.2s both;

  @media (max-width: 768px) {
    font-size: 16px;
    padding: 16px;
  }

  @media (max-width: 480px) {
    font-size: 15px;
    padding: 14px;
  }
`;

const TeamNameInput = ({
  value = '',
  onChange,
  onSubmit,
  placeholder = 'Enter your team name',
  maxLength = 50,
  minLength = 1,
  helperText = 'Choose a fun name for your team!',
  disabled = false,
  showGreeting = false,
  greetingTemplate = 'Welcome, {teamName}! Ready for the adventure?',
  className,
  ...props
}) => {
  const [currentValue, setCurrentValue] = useState(value);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isValid, setIsValid] = useState(false);

  // Update internal state when prop changes
  useEffect(() => {
    setCurrentValue(value);
  }, [value]);

  // Validate team name
  const validateTeamName = (name) => {
    const trimmedName = name.trim();
    
    if (!trimmedName) {
      return { isValid: false, error: 'Team name is required' };
    }

    if (trimmedName.length < minLength) {
      return { isValid: false, error: `Team name must be at least ${minLength} character${minLength > 1 ? 's' : ''}` };
    }

    if (trimmedName.length > maxLength) {
      return { isValid: false, error: `Team name must be ${maxLength} characters or less` };
    }

    // Check for inappropriate characters (basic validation)
    const invalidChars = /[<>{}[\]\\\/]/;
    if (invalidChars.test(trimmedName)) {
      return { isValid: false, error: 'Team name contains invalid characters' };
    }

    // Check for only special characters or numbers
    const onlySpecialOrNumbers = /^[^a-zA-Z]*$/;
    if (onlySpecialOrNumbers.test(trimmedName)) {
      return { isValid: false, error: 'Team name must contain at least one letter' };
    }

    return { isValid: true, error: '' };
  };

  // Handle input change
  const handleInputChange = (e) => {
    const newValue = e.target.value;
    
    // Prevent input beyond max length
    if (newValue.length > maxLength) {
      return;
    }

    setCurrentValue(newValue);
    
    // Validate
    const validation = validateTeamName(newValue);
    setError(validation.error);
    setIsValid(validation.isValid);
    
    // Set success message for valid names
    if (validation.isValid && newValue.trim().length > 0) {
      setSuccess('Great team name!');
    } else {
      setSuccess('');
    }

    // Call onChange callback
    if (onChange) {
      onChange(newValue, validation.isValid);
    }
  };

  // Handle submit
  const handleSubmit = () => {
    if (disabled) return;

    const validation = validateTeamName(currentValue);
    
    if (!validation.isValid) {
      setError(validation.error);
      setSuccess('');
      return;
    }

    const trimmedName = currentValue.trim();
    setError('');
    setSuccess('Team name saved!');
    
    if (onSubmit) {
      onSubmit(trimmedName);
    }
  };

  // Handle clear
  const handleClear = () => {
    if (disabled) return;
    
    setCurrentValue('');
    setError('');
    setSuccess('');
    setIsValid(false);
    
    if (onChange) {
      onChange('', false);
    }
  };

  // Handle key press
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && isValid) {
      handleSubmit();
    }
  };

  // Generate personalized greeting
  const generateGreeting = () => {
    if (!currentValue.trim()) return '';
    return greetingTemplate.replace('{teamName}', currentValue.trim());
  };

  // Get character counter class
  const getCounterClass = () => {
    const length = currentValue.length;
    if (length > maxLength * 0.9) return 'error';
    if (length > maxLength * 0.7) return 'warning';
    return '';
  };

  // Get input field class
  const getInputClass = () => {
    if (error) return 'error';
    if (success && isValid) return 'success';
    return '';
  };

  return (
    <TeamNameContainer className={className} {...props}>
      <TeamNameInputField
        type="text"
        value={currentValue}
        onChange={handleInputChange}
        onKeyPress={handleKeyPress}
        placeholder={placeholder}
        disabled={disabled}
        className={getInputClass()}
        maxLength={maxLength}
      />
      
      <CharacterCounter className={getCounterClass()}>
        {currentValue.length}/{maxLength}
      </CharacterCounter>

      {error && (
        <ErrorMessage>
          {error}
        </ErrorMessage>
      )}

      {success && !error && (
        <SuccessMessage>
          {success}
        </SuccessMessage>
      )}

      {helperText && !error && !success && (
        <HelperText>
          {helperText}
        </HelperText>
      )}

      <ActionButtons>
        <EnhancedButton
          variant="outline"
          onClick={handleClear}
          disabled={disabled || !currentValue}
          style={{ flex: 1 }}
        >
          Clear
        </EnhancedButton>
        <EnhancedButton
          variant="primary"
          onClick={handleSubmit}
          disabled={disabled || !isValid}
          style={{ flex: 2, marginBottom: '16px' }}
        >
          Confirm Team Name
        </EnhancedButton>
      </ActionButtons>

      {showGreeting && currentValue.trim() && isValid && (
        <GreetingDisplay>
          {generateGreeting()}
        </GreetingDisplay>
      )}
    </TeamNameContainer>
  );
};

export default TeamNameInput;