/**
 * Prop Types and Validation Utilities
 * 
 * This module provides TypeScript-style prop validation and documentation
 * for React components, ensuring type safety and better developer experience.
 */

/**
 * Validation functions for common prop types
 */
export const validators = {
  // Basic type validators
  string: (value, propName, componentName) => {
    if (typeof value !== 'string') {
      return new Error(`Invalid prop \`${propName}\` of type \`${typeof value}\` supplied to \`${componentName}\`, expected \`string\`.`);
    }
  },

  number: (value, propName, componentName) => {
    if (typeof value !== 'number' || isNaN(value)) {
      return new Error(`Invalid prop \`${propName}\` of type \`${typeof value}\` supplied to \`${componentName}\`, expected \`number\`.`);
    }
  },

  boolean: (value, propName, componentName) => {
    if (typeof value !== 'boolean') {
      return new Error(`Invalid prop \`${propName}\` of type \`${typeof value}\` supplied to \`${componentName}\`, expected \`boolean\`.`);
    }
  },

  function: (value, propName, componentName) => {
    if (typeof value !== 'function') {
      return new Error(`Invalid prop \`${propName}\` of type \`${typeof value}\` supplied to \`${componentName}\`, expected \`function\`.`);
    }
  },

  array: (value, propName, componentName) => {
    if (!Array.isArray(value)) {
      return new Error(`Invalid prop \`${propName}\` of type \`${typeof value}\` supplied to \`${componentName}\`, expected \`array\`.`);
    }
  },

  object: (value, propName, componentName) => {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      return new Error(`Invalid prop \`${propName}\` of type \`${typeof value}\` supplied to \`${componentName}\`, expected \`object\`.`);
    }
  },

  // Advanced validators
  nonEmptyString: (value, propName, componentName) => {
    const stringError = validators.string(value, propName, componentName);
    if (stringError) return stringError;
    
    if (value.trim().length === 0) {
      return new Error(`Invalid prop \`${propName}\` supplied to \`${componentName}\`, expected non-empty string.`);
    }
  },

  positiveNumber: (value, propName, componentName) => {
    const numberError = validators.number(value, propName, componentName);
    if (numberError) return numberError;
    
    if (value <= 0) {
      return new Error(`Invalid prop \`${propName}\` supplied to \`${componentName}\`, expected positive number.`);
    }
  },

  nonNegativeNumber: (value, propName, componentName) => {
    const numberError = validators.number(value, propName, componentName);
    if (numberError) return numberError;
    
    if (value < 0) {
      return new Error(`Invalid prop \`${propName}\` supplied to \`${componentName}\`, expected non-negative number.`);
    }
  },

  // Game-specific validators
  gameStep: (value, propName, componentName) => {
    const validSteps = [
      'not_started', 'character_intro', 'location_intro', 'location_directions',
      'location_task_intro', 'location_task', 'location_ad', 'completed'
    ];
    
    const stringError = validators.string(value, propName, componentName);
    if (stringError) return stringError;
    
    if (!validSteps.includes(value)) {
      return new Error(`Invalid prop \`${propName}\` supplied to \`${componentName}\`, expected one of: ${validSteps.join(', ')}.`);
    }
  },

  characterStep: (value, propName, componentName) => {
    const validSteps = ['group_size', 'team_name', 'greeting', 'game_introduction'];
    
    const stringError = validators.string(value, propName, componentName);
    if (stringError) return stringError;
    
    if (!validSteps.includes(value)) {
      return new Error(`Invalid prop \`${propName}\` supplied to \`${componentName}\`, expected one of: ${validSteps.join(', ')}.`);
    }
  },

  buttonVariant: (value, propName, componentName) => {
    const validVariants = ['filled', 'tonal', 'outlined', 'text', 'danger', 'success', 'icon'];
    
    const stringError = validators.string(value, propName, componentName);
    if (stringError) return stringError;
    
    if (!validVariants.includes(value)) {
      return new Error(`Invalid prop \`${propName}\` supplied to \`${componentName}\`, expected one of: ${validVariants.join(', ')}.`);
    }
  },

  buttonSize: (value, propName, componentName) => {
    const validSizes = ['small', 'medium', 'large'];
    
    const stringError = validators.string(value, propName, componentName);
    if (stringError) return stringError;
    
    if (!validSizes.includes(value)) {
      return new Error(`Invalid prop \`${propName}\` supplied to \`${componentName}\`, expected one of: ${validSizes.join(', ')}.`);
    }
  },

  location: (value, propName, componentName) => {
    const objectError = validators.object(value, propName, componentName);
    if (objectError) return objectError;
    
    const requiredFields = ['id', 'name', 'type'];
    for (const field of requiredFields) {
      if (!(field in value)) {
        return new Error(`Invalid prop \`${propName}\` supplied to \`${componentName}\`, missing required field \`${field}\`.`);
      }
    }
    
    if (typeof value.id !== 'number') {
      return new Error(`Invalid prop \`${propName}.id\` supplied to \`${componentName}\`, expected number.`);
    }
    
    if (typeof value.name !== 'string') {
      return new Error(`Invalid prop \`${propName}.name\` supplied to \`${componentName}\`, expected string.`);
    }
  },

  tokenTransaction: (value, propName, componentName) => {
    const objectError = validators.object(value, propName, componentName);
    if (objectError) return objectError;
    
    const requiredFields = ['amount', 'reason', 'timestamp', 'type'];
    for (const field of requiredFields) {
      if (!(field in value)) {
        return new Error(`Invalid prop \`${propName}\` supplied to \`${componentName}\`, missing required field \`${field}\`.`);
      }
    }
  }
};

/**
 * Create a validator for array of specific type
 */
export const arrayOf = (itemValidator) => {
  return (value, propName, componentName) => {
    const arrayError = validators.array(value, propName, componentName);
    if (arrayError) return arrayError;
    
    for (let i = 0; i < value.length; i++) {
      const itemError = itemValidator(value[i], `${propName}[${i}]`, componentName);
      if (itemError) return itemError;
    }
  };
};

/**
 * Create a validator for one of specific values
 */
export const oneOf = (validValues) => {
  return (value, propName, componentName) => {
    if (!validValues.includes(value)) {
      return new Error(`Invalid prop \`${propName}\` supplied to \`${componentName}\`, expected one of: ${validValues.join(', ')}.`);
    }
  };
};

/**
 * Create a validator for one of specific types
 */
export const oneOfType = (typeValidators) => {
  return (value, propName, componentName) => {
    const errors = typeValidators.map(validator => validator(value, propName, componentName));
    const validResults = errors.filter(error => !error);
    
    if (validResults.length === 0) {
      return new Error(`Invalid prop \`${propName}\` supplied to \`${componentName}\`, none of the expected types matched.`);
    }
  };
};

/**
 * Create a validator for object with specific shape
 */
export const shape = (shapeValidators) => {
  return (value, propName, componentName) => {
    const objectError = validators.object(value, propName, componentName);
    if (objectError) return objectError;
    
    for (const [key, validator] of Object.entries(shapeValidators)) {
      if (key in value) {
        const fieldError = validator(value[key], `${propName}.${key}`, componentName);
        if (fieldError) return fieldError;
      }
    }
  };
};

/**
 * Make a validator optional
 */
export const optional = (validator) => {
  return (value, propName, componentName) => {
    if (value === undefined || value === null) {
      return null; // Valid for optional props
    }
    return validator(value, propName, componentName);
  };
};

/**
 * Make a validator required
 */
export const required = (validator) => {
  const requiredValidator = (value, propName, componentName) => {
    if (value === undefined || value === null) {
      return new Error(`Required prop \`${propName}\` was not specified in \`${componentName}\`.`);
    }
    return validator(value, propName, componentName);
  };
  
  requiredValidator.isRequired = true;
  return requiredValidator;
};

/**
 * Prop validation decorator for components
 */
export const withPropValidation = (propTypes) => {
  return (WrappedComponent) => {
    const ValidatedComponent = (props) => {
      // Only validate in development
      if (process.env.NODE_ENV === 'development') {
        validateProps(props, propTypes, WrappedComponent.name || 'Component');
      }
      
      return React.createElement(WrappedComponent, props);
    };
    
    ValidatedComponent.displayName = `WithPropValidation(${WrappedComponent.displayName || WrappedComponent.name || 'Component'})`;
    ValidatedComponent.propTypes = propTypes;
    
    return ValidatedComponent;
  };
};

/**
 * Validate props against prop types
 */
export const validateProps = (props, propTypes, componentName) => {
  for (const [propName, validator] of Object.entries(propTypes)) {
    const value = props[propName];
    const error = validator(value, propName, componentName);
    
    if (error) {
      console.error(error.message);
    }
  }
};

/**
 * Common prop type definitions for reuse
 */
export const commonPropTypes = {
  // UI Props
  className: optional(validators.string),
  style: optional(validators.object),
  disabled: optional(validators.boolean),
  loading: optional(validators.boolean),
  
  // Event handlers
  onClick: optional(validators.function),
  onChange: optional(validators.function),
  onSubmit: optional(validators.function),
  onError: optional(validators.function),
  
  // Game-specific props
  currentStep: optional(validators.gameStep),
  characterStep: optional(validators.characterStep),
  location: optional(validators.location),
  locations: optional(arrayOf(validators.location)),
  tokensEarned: optional(validators.nonNegativeNumber),
  tokenTransactions: optional(arrayOf(validators.tokenTransaction)),
  
  // Button props
  buttonVariant: optional(validators.buttonVariant),
  buttonSize: optional(validators.buttonSize),
  fullWidth: optional(validators.boolean),
  
  // Form props
  value: optional(oneOfType([validators.string, validators.number])),
  placeholder: optional(validators.string),
  helperText: optional(validators.string),
  errorMessage: optional(validators.string),
  
  // Modal props
  isOpen: optional(validators.boolean),
  title: optional(validators.string),
  onClose: optional(validators.function),
  
  // Children
  children: optional(oneOfType([
    validators.string,
    validators.function,
    (value) => React.isValidElement(value) ? null : new Error('Expected React element')
  ]))
};

// Import React for component validation
import React from 'react';