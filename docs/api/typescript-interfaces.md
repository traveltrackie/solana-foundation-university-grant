# TypeScript Interfaces and Type Definitions

This document provides comprehensive TypeScript interfaces and type definitions for the Dublin Treasure Hunt application, enabling type-safe development and integration.

## Core Game Interfaces

### Game Session Types

```typescript
// Game Session Management
interface GameSession {
  session_id: string;
  player_name: string;
  group_size: number;
  current_location: number;
  game_state: GameState;
  tokens_earned: number;
  location_states: Record<string, LocationState>;
  created_at: string; // ISO 8601 timestamp
  last_updated: string; // ISO 8601 timestamp
  expires_at: string; // ISO 8601 timestamp
}

interface LocationState {
  completed: boolean;
  attempts: number;
  hints_used: number;
  tokens_earned: number;
  completion_time?: string; // ISO 8601 timestamp
}

type GameState = 
  | 'character_intro'
  | 'location_intro'
  | 'location_directions'
  | 'location_task'
  | 'task_success'
  | 'ad_display'
  | 'game_complete';

// Session Creation and Validation
interface CreateSessionRequest {
  player_name: string;
  group_size?: number;
}

interface CreateSessionResponse {
  success: boolean;
  data: {
    session_id: string;
    expires_at: string;
  };
  error?: string;
}

interface SessionValidation {
  valid: boolean;
  expires_at: string;
  time_remaining: number; // seconds
}
```

### Game Data Types

```typescript
// Location and Game Content
interface Location {
  id: number;
  name: string;
  type: LocationType;
  character: string;
  description: string;
  task: LocationTask;
  directions: LocationDirections;
  advertisement: Advertisement;
}

type LocationType = 'location_intro' | 'location_task' | 'location_complete';

interface LocationTask {
  character: string;
  introduction: string;
  question: string;
  answer: string;
  type: TaskType;
  completion_message: string;
  hints: string[];
}

type TaskType = 'keypad' | 'multiple_choice' | 'text_input' | 'photo_upload';

interface LocationDirections {
  mazeMapsUrl: string;
  description?: string;
  landmarks?: string[];
}

interface Advertisement {
  id: string;
  title: string;
  type: AdvertisementType;
  content: AdvertisementContent;
  campusRelevant: boolean;
  studentOriented: boolean;
}

type AdvertisementType = 'interactive' | 'static' | 'video';

interface AdvertisementContent {
  headline: string;
  description: string;
  image: string;
  callToAction: string;
  interactiveElements?: InteractiveElement[];
}

interface InteractiveElement {
  type: 'button' | 'link' | 'form';
  text: string;
  action: 'external_link' | 'internal_navigation' | 'token_reward';
  url?: string;
  tokenReward?: number;
}
```

### Game Action Types

```typescript
// Game Actions and Responses
interface GameActionRequest {
  session_id: string;
  action: GameActionType;
  data: GameActionData;
}

type GameActionType = 
  | 'navigate_to_location'
  | 'submit_answer'
  | 'request_hint'
  | 'skip_puzzle'
  | 'upload_selfie'
  | 'interact_with_ad';

interface GameActionData {
  location_id?: number;
  answer?: string;
  hint_number?: number;
  selfie?: File;
  ad_interaction?: AdInteraction;
}

interface AdInteraction {
  ad_id: string;
  element_id: string;
  action_type: string;
}

interface GameActionResponse {
  success: boolean;
  data: {
    result: ActionResult;
    tokens_awarded: number;
    tokens_deducted: number;
    new_total: number;
    message: string;
    next_state: GameState;
    hint?: string;
    transaction_id?: string; // For Solana transactions
  };
  error?: string;
}

type ActionResult = 
  | 'correct'
  | 'incorrect'
  | 'hint_provided'
  | 'skipped'
  | 'uploaded'
  | 'interaction_completed';
```

## API Response Types

### Standard API Response Format

```typescript
// Generic API Response Structure
interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string; // ISO 8601
}

// Health Check Response
interface HealthCheckResponse {
  success: boolean;
  status: 'healthy' | 'unhealthy';
  timestamp: string;
  services: {
    aws: AWSServiceStatus;
    solana_enabled: boolean;
    local_storage: boolean;
  };
}

interface AWSServiceStatus {
  enabled: boolean;
  region?: string;
  dynamodb_table?: string;
  s3_bucket?: string;
  dynamodb_status?: string;
  s3_status?: string;
}
```

### File Upload Types

```typescript
// File Upload and Management
interface FileUploadRequest {
  session_id: string;
  file: File;
  file_type: 'selfie' | 'document' | 'image';
}

interface FileUploadResponse {
  success: boolean;
  data: {
    filename: string;
    tokens_awarded: number;
    new_total: number;
    upload_url?: string; // CDN URL if AWS enabled
    file_size: number;
    mime_type: string;
  };
  error?: string;
}

interface FileMetadata {
  filename: string;
  original_name: string;
  size: number;
  mime_type: string;
  upload_date: string;
  session_id: string;
  url?: string;
}
```

## Solana Integration Types

### Wallet and Token Types

```typescript
// Solana Wallet Integration
interface SolanaWalletState {
  connected: boolean;
  connecting: boolean;
  publicKey: string | null;
  wallet: WalletAdapter | null;
  balance: number;
  tokenBalance: number;
}

interface WalletAdapter {
  name: string;
  icon: string;
  url: string;
  readyState: WalletReadyState;
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  signTransaction(transaction: Transaction): Promise<Transaction>;
}

type WalletReadyState = 
  | 'Installed'
  | 'NotDetected'
  | 'Loadable'
  | 'Unsupported';

// Token Operations
interface TokenTransferRequest {
  session_id: string;
  wallet_address: string;
  amount: number;
}

interface TokenTransferResponse {
  success: boolean;
  data: {
    transaction_id: string;
    amount_transferred: number;
    remaining_balance: number;
    explorer_url: string;
  };
  error?: string;
}

interface TokenBalance {
  balance: number;
  wallet_address: string;
  last_updated: string;
}

interface TokenTransaction {
  signature: string;
  amount: number;
  timestamp: string;
  type: 'received' | 'sent';
  from?: string;
  to?: string;
  status: 'confirmed' | 'pending' | 'failed';
}
```

### Solana Service Status

```typescript
// Solana Service Configuration
interface SolanaServiceStatus {
  success: boolean;
  solana_enabled: boolean;
  solana_imports_available: boolean;
  rpc_url?: string;
  token_mint?: string;
  sender_configured: boolean;
  connection_healthy: boolean;
  solana_version?: string;
  required_env_vars: string[];
  optional_env_vars: string[];
  connection_error?: string;
}

interface SolanaMintResponse {
  success: boolean;
  status: 'created' | 'existing';
  transaction_id?: string;
  mint_address: string;
  explorer_url: string;
}
```

## UI Component Types

### Enhanced UI Components

```typescript
// Adventure-Themed UI Components
interface EnhancedButtonProps {
  variant: 'primary' | 'secondary' | 'tertiary';
  size: 'small' | 'medium' | 'large';
  icon?: AdventureIcon;
  loading?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}

interface AdventureCardProps {
  elevation: 'low' | 'medium' | 'high';
  padding: SpacingToken;
  borderRadius: BorderRadiusToken;
  background: BackgroundToken;
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

type AdventureIcon = 
  | 'treasure_chest'
  | 'compass'
  | 'map'
  | 'coin'
  | 'trophy'
  | 'key'
  | 'scroll'
  | 'gem'
  | 'crown'
  | 'shield';

// Progress and Achievement Components
interface ProgressIndicatorProps {
  current: number;
  total: number;
  size: 'small' | 'medium' | 'large';
  showPercentage?: boolean;
  animated?: boolean;
  theme: 'treasure' | 'adventure' | 'classic';
}

interface AchievementBadgeProps {
  achievement: Achievement;
  size: 'small' | 'medium' | 'large';
  unlocked: boolean;
  onClick?: (achievement: Achievement) => void;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: AdventureIcon;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  unlockedAt?: string;
  progress?: AchievementProgress;
}

interface AchievementProgress {
  current: number;
  required: number;
  percentage: number;
}
```

### Design System Types

```typescript
// Design System Tokens
type SpacingToken = 
  | 'xs'    // 4px
  | 'sm'    // 8px
  | 'md'    // 16px
  | 'lg'    // 24px
  | 'xl'    // 32px
  | 'xxl';  // 48px

type BorderRadiusToken = 
  | 'none'   // 0px
  | 'sm'     // 4px
  | 'md'     // 8px
  | 'lg'     // 12px
  | 'xl'     // 16px
  | 'full';  // 50%

type ColorToken = 
  | 'deep-ocean-blue'
  | 'adventure-orange'
  | 'treasure-gold'
  | 'rich-mahogany'
  | 'weathered-bronze'
  | 'parchment-cream'
  | 'forest-green'
  | 'sunset-red';

type BackgroundToken = 
  | 'primary'
  | 'secondary'
  | 'surface'
  | 'card'
  | 'overlay'
  | 'transparent';

// Typography System
interface TypographyStyle {
  fontSize: ResponsiveSize;
  fontWeight: FontWeight;
  color: ColorToken;
  lineHeight: number;
  letterSpacing?: number;
  textTransform?: TextTransform;
}

interface ResponsiveSize {
  mobile: string;
  tablet: string;
  desktop: string;
}

type FontWeight = 
  | 'light'    // 300
  | 'regular'  // 400
  | 'medium'   // 500
  | 'semibold' // 600
  | 'bold';    // 700

type TextTransform = 
  | 'none'
  | 'uppercase'
  | 'lowercase'
  | 'capitalize';
```

## State Management Types

### Game Store Types

```typescript
// Zustand Game Store
interface GameStore {
  // Session State
  sessionId: string | null;
  playerName: string;
  groupSize: number;
  
  // Game Progress
  currentLocation: number;
  gameState: GameState;
  tokensEarned: number;
  locationStates: Record<string, LocationState>;
  
  // UI State
  loading: boolean;
  error: string | null;
  modalOpen: boolean;
  
  // Actions
  startHunt: (playerName: string, groupSize: number) => Promise<void>;
  handleAction: (action: GameActionType, data: GameActionData) => Promise<void>;
  updateGameState: (newState: Partial<GameStore>) => void;
  resetGame: () => void;
  
  // Getters
  getCurrentLocation: () => Location | null;
  getLocationState: (locationId: number) => LocationState | null;
  getTotalProgress: () => number;
}

// Wallet Store
interface WalletStore {
  // Connection State
  connected: boolean;
  connecting: boolean;
  publicKey: string | null;
  
  // Balance State
  solBalance: number;
  tokenBalance: number;
  
  // Transaction State
  transactions: TokenTransaction[];
  pendingTransactions: string[];
  
  // Actions
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  transferTokens: (amount: number, recipient: string) => Promise<string>;
  claimTokens: (sessionId: string) => Promise<string>;
  refreshBalance: () => Promise<void>;
  
  // Getters
  getFormattedBalance: () => string;
  getTransactionHistory: () => TokenTransaction[];
}
```

## Error Handling Types

### Error Types and Interfaces

```typescript
// Error Handling
interface AppError {
  code: string;
  message: string;
  details?: any;
  timestamp: string;
  recoverable: boolean;
}

type ErrorCode = 
  | 'NETWORK_ERROR'
  | 'SESSION_EXPIRED'
  | 'INVALID_INPUT'
  | 'WALLET_ERROR'
  | 'SOLANA_ERROR'
  | 'FILE_UPLOAD_ERROR'
  | 'GAME_STATE_ERROR'
  | 'AWS_ERROR'
  | 'UNKNOWN_ERROR';

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

interface ErrorRecoveryOptions {
  retry: () => void;
  reset: () => void;
  fallback: () => void;
  report: (error: AppError) => void;
}
```

## Configuration Types

### Environment and Configuration

```typescript
// Environment Configuration
interface EnvironmentConfig {
  NODE_ENV: 'development' | 'production' | 'test';
  REACT_APP_API_URL: string;
  REACT_APP_SOLANA_RPC_URL?: string;
  REACT_APP_TOKEN_MINT_ADDRESS?: string;
  REACT_APP_ENABLE_TOKENS: boolean;
  REACT_APP_ENABLE_SELFIES: boolean;
  REACT_APP_ENABLE_AUDIO: boolean;
}

interface APIConfig {
  baseURL: string;
  timeout: number;
  retryAttempts: number;
  retryDelay: number;
}

interface SolanaConfig {
  rpcUrl: string;
  tokenMintAddress: string;
  network: 'devnet' | 'testnet' | 'mainnet-beta';
  commitment: 'processed' | 'confirmed' | 'finalized';
}
```

## Performance and Analytics Types

### Performance Monitoring

```typescript
// Performance Metrics
interface PerformanceMetrics {
  // Core Web Vitals
  largestContentfulPaint: number; // LCP
  firstInputDelay: number; // FID
  cumulativeLayoutShift: number; // CLS
  firstContentfulPaint: number; // FCP
  
  // Custom Metrics
  timeToInteractive: number;
  totalBlockingTime: number;
  speedIndex: number;
  
  // Game-Specific Metrics
  gameLoadTime: number;
  averageActionTime: number;
  errorRate: number;
  completionRate: number;
}

interface AnalyticsEvent {
  event: string;
  category: 'game' | 'wallet' | 'ui' | 'error';
  action: string;
  label?: string;
  value?: number;
  timestamp: string;
  sessionId?: string;
  userId?: string;
}

// User Experience Metrics
interface UserExperienceMetrics {
  taskCompletionRate: number;
  userSatisfactionScore: number;
  accessibilityScore: number;
  usabilityScore: number;
  averageSessionDuration: number;
  bounceRate: number;
}
```

## Utility Types

### Common Utility Types

```typescript
// Utility Types
type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;
type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

// API Utility Types
type APIEndpoint = 
  | '/api/health'
  | '/api/start_hunt'
  | '/api/game_state/:sessionId'
  | '/api/handle_action'
  | '/api/upload_selfie'
  | '/api/transfer_tokens'
  | '/api/solana/status';

type HTTPMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

interface APIRequest<T = any> {
  endpoint: APIEndpoint;
  method: HTTPMethod;
  data?: T;
  params?: Record<string, string>;
  headers?: Record<string, string>;
}

// Form Types
interface FormField<T = any> {
  name: string;
  label: string;
  type: 'text' | 'number' | 'email' | 'password' | 'select' | 'checkbox';
  value: T;
  required: boolean;
  validation?: (value: T) => string | null;
  options?: Array<{ label: string; value: T }>;
}

interface FormState<T = Record<string, any>> {
  values: T;
  errors: Record<keyof T, string | null>;
  touched: Record<keyof T, boolean>;
  isValid: boolean;
  isSubmitting: boolean;
}
```

## Testing Types

### Testing Interfaces

```typescript
// Testing Types
interface TestScenario {
  name: string;
  description: string;
  setup: () => Promise<void>;
  execute: () => Promise<void>;
  verify: () => Promise<boolean>;
  cleanup: () => Promise<void>;
}

interface MockGameSession extends Partial<GameSession> {
  mockData?: any;
  mockResponses?: Record<string, any>;
}

interface TestEnvironment {
  apiUrl: string;
  solanaRpcUrl: string;
  mockWallet: boolean;
  mockAWS: boolean;
  testData: {
    sessions: MockGameSession[];
    locations: Location[];
    users: TestUser[];
  };
}

interface TestUser {
  id: string;
  name: string;
  walletAddress?: string;
  permissions: string[];
}
```

## Export All Types

```typescript
// Re-export all types for easy importing
export type {
  // Core Game Types
  GameSession,
  LocationState,
  GameState,
  Location,
  LocationTask,
  Advertisement,
  
  // API Types
  APIResponse,
  GameActionRequest,
  GameActionResponse,
  HealthCheckResponse,
  
  // Solana Types
  SolanaWalletState,
  TokenTransferRequest,
  TokenTransferResponse,
  SolanaServiceStatus,
  
  // UI Component Types
  EnhancedButtonProps,
  AdventureCardProps,
  ProgressIndicatorProps,
  Achievement,
  
  // Design System Types
  SpacingToken,
  ColorToken,
  TypographyStyle,
  
  // State Management Types
  GameStore,
  WalletStore,
  
  // Error Types
  AppError,
  ErrorCode,
  ErrorBoundaryState,
  
  // Configuration Types
  EnvironmentConfig,
  APIConfig,
  SolanaConfig,
  
  // Performance Types
  PerformanceMetrics,
  AnalyticsEvent,
  UserExperienceMetrics,
  
  // Utility Types
  Optional,
  RequiredFields,
  DeepPartial,
  APIEndpoint,
  HTTPMethod,
  
  // Testing Types
  TestScenario,
  MockGameSession,
  TestEnvironment
};
```

## Usage Examples

### Basic Game Session Usage

```typescript
import { GameSession, GameActionRequest, APIResponse } from './types';

// Create a new game session
const createSession = async (playerName: string): Promise<GameSession> => {
  const response: APIResponse<GameSession> = await fetch('/api/start_hunt', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ player_name: playerName, group_size: 1 })
  }).then(res => res.json());
  
  if (!response.success) {
    throw new Error(response.error || 'Failed to create session');
  }
  
  return response.data!;
};

// Handle game action
const handleGameAction = async (
  sessionId: string, 
  action: GameActionRequest
): Promise<void> => {
  const response = await fetch('/api/handle_action', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ session_id: sessionId, ...action })
  }).then(res => res.json());
  
  if (!response.success) {
    throw new Error(response.error || 'Action failed');
  }
};
```

### Wallet Integration Usage

```typescript
import { SolanaWalletState, TokenTransferRequest } from './types';

// Connect wallet
const connectWallet = async (): Promise<SolanaWalletState> => {
  // Implementation would use @solana/wallet-adapter-react
  // This is just a type example
  return {
    connected: true,
    connecting: false,
    publicKey: 'wallet-public-key',
    wallet: null, // Would be actual wallet adapter
    balance: 1.5,
    tokenBalance: 250
  };
};

// Transfer tokens
const transferTokens = async (
  request: TokenTransferRequest
): Promise<string> => {
  const response = await fetch('/api/transfer_tokens', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request)
  }).then(res => res.json());
  
  return response.data.transaction_id;
};
```

This comprehensive TypeScript interface documentation provides type safety and clear contracts for all aspects of the Dublin Treasure Hunt application, from basic game mechanics to advanced Solana integration and UI components.