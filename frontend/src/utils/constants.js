/**
 * Application Constants
 * 
 * Centralized constants for consistent values across the application.
 * This improves maintainability and reduces magic numbers/strings.
 */

// Game Steps
export const GAME_STEPS = {
  NOT_STARTED: 'not_started',
  CHARACTER_INTRO: 'character_intro',
  LOCATION_INTRO: 'location_intro',
  LOCATION_DIRECTIONS: 'location_directions',
  LOCATION_TASK_INTRO: 'location_task_intro',
  LOCATION_TASK: 'location_task',
  LOCATION_AD: 'location_ad',
  COMPLETED: 'completed'
};

// Character Introduction Steps
export const CHARACTER_STEPS = {
  GROUP_SIZE: 'group_size',
  TEAM_NAME: 'team_name',
  GREETING: 'greeting',
  GAME_INTRODUCTION: 'game_introduction'
};

// Button Variants
export const BUTTON_VARIANTS = {
  FILLED: 'filled',
  TONAL: 'tonal',
  OUTLINED: 'outlined',
  TEXT: 'text',
  DANGER: 'danger',
  SUCCESS: 'success',
  ICON: 'icon'
};

// Button Sizes
export const BUTTON_SIZES = {
  SMALL: 'small',
  MEDIUM: 'medium',
  LARGE: 'large'
};

// Location Types
export const LOCATION_TYPES = {
  STUDENT_UNION: 'student_union',
  TROPHY: 'trophy',
  PHARMACY: 'pharmacy',
  CODE_ROOM: 'code_room',
  SPORTS_GYM: 'sports_gym',
  SIGNUP_SOCIETY: 'signup_society',
  SYNERGY: 'synergy'
};

// Token Reasons
export const TOKEN_REASONS = {
  TASK_COMPLETION: 'task_completion',
  LOCATION_ARRIVAL: 'location_arrival',
  AD_VIEW: 'ad_view',
  AD_INTERACTION: 'ad_interaction',
  AD_COMPLETION: 'ad_completion',
  GAME_COMPLETION: 'game_completion',
  SELFIE_UPLOAD: 'selfie_upload'
};

// Token Transaction Types
export const TOKEN_TRANSACTION_TYPES = {
  EARNED: 'earned',
  SPENT: 'spent',
  TRANSFERRED: 'transferred'
};

// Directions Types
export const DIRECTIONS_TYPES = {
  MAP_VIEW: 'map_view',
  EXTERNAL_APP: 'external_app',
  MAZE_MAPS: 'maze_maps'
};

// Advertisement Types
export const AD_TYPES = {
  STATIC: 'static',
  INTERACTIVE: 'interactive'
};

// Task Types
export const TASK_TYPES = {
  KEYPAD: 'keypad',
  MULTIPLE_CHOICE: 'multiple_choice'
};

// Animation Durations (in milliseconds)
export const ANIMATION_DURATIONS = {
  FAST: 200,
  NORMAL: 300,
  SLOW: 500,
  EXTRA_SLOW: 800
};

// Breakpoints for responsive design
export const BREAKPOINTS = {
  MOBILE: '480px',
  TABLET: '768px',
  DESKTOP: '1024px',
  LARGE_DESKTOP: '1440px'
};

// Z-Index Layers
export const Z_INDEX = {
  BACKGROUND: -1,
  CONTENT: 1,
  HEADER: 10,
  MODAL_BACKDROP: 100,
  MODAL: 101,
  TOOLTIP: 102,
  NOTIFICATION: 103
};

// Input Validation
export const VALIDATION = {
  TEAM_NAME: {
    MIN_LENGTH: 1,
    MAX_LENGTH: 30,
    PATTERN: /^[a-zA-Z0-9\s\-_!]+$/
  },
  GROUP_SIZE: {
    MIN: 1,
    MAX: 10
  },
  KEYPAD: {
    MAX_LENGTH: 10
  }
};

// Performance Thresholds
export const PERFORMANCE = {
  SLOW_RENDER_THRESHOLD: 16, // milliseconds (60fps)
  LOW_MEMORY_THRESHOLD: 0.8, // 80% of available memory
  LOW_BATTERY_THRESHOLD: 0.2, // 20% battery
  SLOW_CONNECTION_TYPES: ['slow-2g', '2g'],
  IMAGE_COMPRESSION_QUALITY: 0.8,
  MAX_IMAGE_WIDTH: 1024
};

// API Endpoints
export const API_ENDPOINTS = {
  GAME_STATE: '/api/game-state',
  LOCATIONS: '/api/locations',
  TOKENS: '/api/tokens',
  SELFIE_UPLOAD: '/api/selfie-upload',
  ADVERTISEMENTS: '/api/advertisements'
};

// Local Storage Keys
export const STORAGE_KEYS = {
  GAME_STATE: 'treasure_hunt_game_state',
  USER_PREFERENCES: 'treasure_hunt_preferences',
  TERMS_ACCEPTED: 'treasure_hunt_terms_accepted',
  PERFORMANCE_SETTINGS: 'treasure_hunt_performance'
};

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Unable to connect to the server. Please check your internet connection and try again.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  AUTH_ERROR: 'Authentication failed. Please refresh the page and try again.',
  NOT_FOUND_ERROR: 'The requested resource was not found.',
  SERVER_ERROR: 'Server error occurred. Please try again later.',
  UNKNOWN_ERROR: 'An unexpected error occurred. Please try again.',
  TEAM_NAME_REQUIRED: 'Please enter a team name.',
  TEAM_NAME_TOO_LONG: 'Team name must be 30 characters or less.',
  TEAM_NAME_INVALID: 'Team name contains invalid characters.',
  GROUP_SIZE_REQUIRED: 'Please select your group size.',
  GROUP_SIZE_INVALID: 'Group size must be between 1 and 10.'
};

// Success Messages
export const SUCCESS_MESSAGES = {
  TASK_COMPLETED: 'Great job! Task completed successfully!',
  LOCATION_REACHED: 'Welcome to your destination!',
  GAME_COMPLETED: 'Congratulations! You\'ve completed the treasure hunt!',
  SELFIE_UPLOADED: 'Your selfie has been uploaded successfully!',
  TEAM_SETUP_COMPLETE: 'Team setup complete! Let\'s start the adventure!'
};

// Campus Locations Configuration
export const CAMPUS_LOCATIONS = {
  STUDENT_UNION: {
    id: 0,
    name: 'Student Union Office',
    type: LOCATION_TYPES.STUDENT_UNION,
    services: ['Student Support', 'Information Desk', 'Event Booking']
  },
  TROPHY: {
    id: 1,
    name: 'Trophy Display',
    type: LOCATION_TYPES.TROPHY,
    services: ['Achievement Gallery', 'Sports History', 'Alumni Recognition']
  },
  PHARMACY: {
    id: 2,
    name: 'Campus Pharmacy',
    type: LOCATION_TYPES.PHARMACY,
    services: ['Health Services', 'Prescriptions', 'First Aid']
  },
  CODE_ROOM: {
    id: 3,
    name: 'Computer Lab',
    type: LOCATION_TYPES.CODE_ROOM,
    services: ['Computer Access', 'Software Training', 'Tech Support']
  },
  SPORTS_GYM: {
    id: 4,
    name: 'Sports Complex',
    type: LOCATION_TYPES.SPORTS_GYM,
    services: ['Fitness Facilities', 'Sports Equipment', 'Group Classes']
  },
  SIGNUP_SOCIETY: {
    id: 5,
    name: 'Societies & Clubs',
    type: LOCATION_TYPES.SIGNUP_SOCIETY,
    services: ['Club Registration', 'Society Events', 'Student Activities']
  },
  SYNERGY: {
    id: 6,
    name: 'Synergy Centre',
    type: LOCATION_TYPES.SYNERGY,
    services: ['Innovation Hub', 'Collaboration Space', 'Entrepreneurship']
  }
};

// Solana Configuration
export const SOLANA_CONFIG = {
  NETWORK: process.env.NODE_ENV === 'production' ? 'mainnet-beta' : 'devnet',
  TOKEN_DECIMALS: 9,
  TRANSACTION_TIMEOUT: 30000, // 30 seconds
  CONFIRMATION_COMMITMENT: 'confirmed'
};

// AWS Configuration Keys
export const AWS_CONFIG = {
  S3_BUCKET_REGIONS: {
    SELFIES: 'eu-west-1',
    ASSETS: 'eu-west-1'
  },
  CLOUDFRONT_CACHE_DURATION: 86400, // 24 hours
  DYNAMODB_TTL: 2592000 // 30 days
};

export default {
  GAME_STEPS,
  CHARACTER_STEPS,
  BUTTON_VARIANTS,
  BUTTON_SIZES,
  LOCATION_TYPES,
  TOKEN_REASONS,
  TOKEN_TRANSACTION_TYPES,
  DIRECTIONS_TYPES,
  AD_TYPES,
  TASK_TYPES,
  ANIMATION_DURATIONS,
  BREAKPOINTS,
  Z_INDEX,
  VALIDATION,
  PERFORMANCE,
  API_ENDPOINTS,
  STORAGE_KEYS,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  CAMPUS_LOCATIONS,
  SOLANA_CONFIG,
  AWS_CONFIG
};