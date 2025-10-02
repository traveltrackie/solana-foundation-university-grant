/**
 * Validation Utilities
 * 
 * Comprehensive validation functions for form inputs, game data,
 * and user interactions with consistent error messaging.
 */

import { VALIDATION, ERROR_MESSAGES } from './constants';

/**
 * Validation result structure
 */
export class ValidationResult {
  constructor(isValid, message = '', field = '') {
    this.isValid = isValid;
    this.message = message;
    this.field = field;
  }

  static success(message = '') {
    return new ValidationResult(true, message);
  }

  static error(message, field = '') {
    return new ValidationResult(false, message, field);
  }
}

/**
 * Team name validation
 */
export const validateTeamName = (teamName) => {
  if (!teamName || typeof teamName !== 'string') {
    return ValidationResult.error(ERROR_MESSAGES.TEAM_NAME_REQUIRED, 'teamName');
  }

  const trimmed = teamName.trim();
  
  if (trimmed.length === 0) {
    return ValidationResult.error(ERROR_MESSAGES.TEAM_NAME_REQUIRED, 'teamName');
  }

  if (trimmed.length > VALIDATION.TEAM_NAME.MAX_LENGTH) {
    return ValidationResult.error(ERROR_MESSAGES.TEAM_NAME_TOO_LONG, 'teamName');
  }

  if (!VALIDATION.TEAM_NAME.PATTERN.test(trimmed)) {
    return ValidationResult.error(ERROR_MESSAGES.TEAM_NAME_INVALID, 'teamName');
  }

  return ValidationResult.success();
};

/**
 * Group size validation
 */
export const validateGroupSize = (groupSize) => {
  const size = parseInt(groupSize);
  
  if (isNaN(size)) {
    return ValidationResult.error(ERROR_MESSAGES.GROUP_SIZE_REQUIRED, 'groupSize');
  }

  if (size < VALIDATION.GROUP_SIZE.MIN || size > VALIDATION.GROUP_SIZE.MAX) {
    return ValidationResult.error(ERROR_MESSAGES.GROUP_SIZE_INVALID, 'groupSize');
  }

  return ValidationResult.success();
};

/**
 * Keypad input validation
 */
export const validateKeypadInput = (input, options = {}) => {
  const {
    maxLength = VALIDATION.KEYPAD.MAX_LENGTH,
    minValue = null,
    maxValue = null,
    required = true
  } = options;

  if (!input || input.toString().trim() === '') {
    if (required) {
      return ValidationResult.error('This field is required', 'keypadInput');
    }
    return ValidationResult.success();
  }

  const stringValue = input.toString();
  
  if (stringValue.length > maxLength) {
    return ValidationResult.error(`Input must be ${maxLength} characters or less`, 'keypadInput');
  }

  const numericValue = parseInt(stringValue);
  
  if (isNaN(numericValue)) {
    return ValidationResult.error('Please enter a valid number', 'keypadInput');
  }

  if (minValue !== null && numericValue < minValue) {
    return ValidationResult.error(`Value must be at least ${minValue}`, 'keypadInput');
  }

  if (maxValue !== null && numericValue > maxValue) {
    return ValidationResult.error(`Value must be no more than ${maxValue}`, 'keypadInput');
  }

  return ValidationResult.success();
};

/**
 * Email validation (for future features)
 */
export const validateEmail = (email) => {
  if (!email || typeof email !== 'string') {
    return ValidationResult.error('Email is required', 'email');
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  if (!emailPattern.test(email.trim())) {
    return ValidationResult.error('Please enter a valid email address', 'email');
  }

  return ValidationResult.success();
};

/**
 * File upload validation
 */
export const validateFileUpload = (file, options = {}) => {
  const {
    maxSize = 5 * 1024 * 1024, // 5MB default
    allowedTypes = ['image/jpeg', 'image/png', 'image/webp'],
    required = true
  } = options;

  if (!file) {
    if (required) {
      return ValidationResult.error('Please select a file', 'file');
    }
    return ValidationResult.success();
  }

  if (file.size > maxSize) {
    const maxSizeMB = Math.round(maxSize / (1024 * 1024));
    return ValidationResult.error(`File size must be less than ${maxSizeMB}MB`, 'file');
  }

  if (!allowedTypes.includes(file.type)) {
    const allowedExtensions = allowedTypes.map(type => type.split('/')[1]).join(', ');
    return ValidationResult.error(`File must be one of: ${allowedExtensions}`, 'file');
  }

  return ValidationResult.success();
};

/**
 * Wallet address validation (Solana)
 */
export const validateSolanaAddress = (address) => {
  if (!address || typeof address !== 'string') {
    return ValidationResult.error('Wallet address is required', 'walletAddress');
  }

  // Basic Solana address validation (base58, 32-44 characters)
  const solanaAddressPattern = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
  
  if (!solanaAddressPattern.test(address)) {
    return ValidationResult.error('Please enter a valid Solana wallet address', 'walletAddress');
  }

  return ValidationResult.success();
};

/**
 * Token amount validation
 */
export const validateTokenAmount = (amount, options = {}) => {
  const {
    minAmount = 0,
    maxAmount = 1000000,
    allowDecimals = false
  } = options;

  const numericAmount = parseFloat(amount);
  
  if (isNaN(numericAmount)) {
    return ValidationResult.error('Please enter a valid amount', 'tokenAmount');
  }

  if (numericAmount < minAmount) {
    return ValidationResult.error(`Amount must be at least ${minAmount}`, 'tokenAmount');
  }

  if (numericAmount > maxAmount) {
    return ValidationResult.error(`Amount must be no more than ${maxAmount}`, 'tokenAmount');
  }

  if (!allowDecimals && numericAmount % 1 !== 0) {
    return ValidationResult.error('Amount must be a whole number', 'tokenAmount');
  }

  return ValidationResult.success();
};

/**
 * Batch validation for multiple fields
 */
export const validateBatch = (validations) => {
  const results = {};
  let isValid = true;
  let firstError = null;

  for (const [field, validation] of Object.entries(validations)) {
    const result = validation();
    results[field] = result;
    
    if (!result.isValid) {
      isValid = false;
      if (!firstError) {
        firstError = result;
      }
    }
  }

  return {
    isValid,
    results,
    firstError,
    getErrorMessage: (field) => results[field]?.message || '',
    hasError: (field) => !results[field]?.isValid
  };
};

/**
 * Form validation helper
 */
export const createFormValidator = (schema) => {
  return (formData) => {
    const validations = {};
    
    for (const [field, validator] of Object.entries(schema)) {
      validations[field] = () => validator(formData[field]);
    }
    
    return validateBatch(validations);
  };
};

/**
 * Real-time validation hook helper
 */
export const createFieldValidator = (validator, debounceMs = 300) => {
  let timeoutId = null;
  
  return (value, callback) => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    
    timeoutId = setTimeout(() => {
      const result = validator(value);
      callback(result);
    }, debounceMs);
  };
};

/**
 * Game state validation
 */
export const validateGameState = (gameState) => {
  const validations = {
    teamName: () => validateTeamName(gameState.teamName),
    groupSize: () => validateGroupSize(gameState.groupSize),
    currentLocationIndex: () => {
      const index = gameState.currentLocationIndex;
      if (typeof index !== 'number' || index < 0) {
        return ValidationResult.error('Invalid location index', 'currentLocationIndex');
      }
      return ValidationResult.success();
    },
    tokensEarned: () => {
      const tokens = gameState.tokensEarned;
      if (typeof tokens !== 'number' || tokens < 0) {
        return ValidationResult.error('Invalid token amount', 'tokensEarned');
      }
      return ValidationResult.success();
    }
  };

  return validateBatch(validations);
};

/**
 * Location data validation
 */
export const validateLocationData = (location) => {
  const validations = {
    id: () => {
      if (typeof location.id !== 'number' || location.id < 0) {
        return ValidationResult.error('Location must have a valid ID', 'id');
      }
      return ValidationResult.success();
    },
    name: () => {
      if (!location.name || typeof location.name !== 'string' || location.name.trim() === '') {
        return ValidationResult.error('Location must have a name', 'name');
      }
      return ValidationResult.success();
    },
    type: () => {
      const validTypes = ['student_union', 'trophy', 'pharmacy', 'code_room', 'sports_gym', 'signup_society', 'synergy'];
      if (!validTypes.includes(location.type)) {
        return ValidationResult.error('Invalid location type', 'type');
      }
      return ValidationResult.success();
    }
  };

  return validateBatch(validations);
};

/**
 * Sanitization utilities
 */
export const sanitize = {
  /**
   * Sanitize team name input
   */
  teamName: (input) => {
    if (!input || typeof input !== 'string') return '';
    return input.trim().replace(/[^\w\s\-_!]/g, '').substring(0, VALIDATION.TEAM_NAME.MAX_LENGTH);
  },

  /**
   * Sanitize numeric input
   */
  number: (input, options = {}) => {
    const { maxLength = 10, allowDecimals = false } = options;
    if (!input) return '';
    
    let sanitized = input.toString().replace(/[^\d.]/g, '');
    
    if (!allowDecimals) {
      sanitized = sanitized.replace(/\./g, '');
    } else {
      // Allow only one decimal point
      const parts = sanitized.split('.');
      if (parts.length > 2) {
        sanitized = parts[0] + '.' + parts.slice(1).join('');
      }
    }
    
    return sanitized.substring(0, maxLength);
  },

  /**
   * Sanitize HTML to prevent XSS
   */
  html: (input) => {
    if (!input || typeof input !== 'string') return '';
    return input
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;');
  }
};

export default {
  ValidationResult,
  validateTeamName,
  validateGroupSize,
  validateKeypadInput,
  validateEmail,
  validateFileUpload,
  validateSolanaAddress,
  validateTokenAmount,
  validateBatch,
  createFormValidator,
  createFieldValidator,
  validateGameState,
  validateLocationData,
  sanitize
};