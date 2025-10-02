# Architecture Overview

This document provides a comprehensive overview of the Dublin Treasure Hunt application architecture, including system design, component relationships, and data flow patterns.

## System Architecture

The Dublin Treasure Hunt application follows a modern three-tier architecture with cloud-native capabilities:

```mermaid
graph TB
    subgraph "Client Layer"
        A[React Frontend<br/>Port 3000]
        A1[UI Components<br/>Adventure-themed]
        A2[State Management<br/>Zustand]
        A3[Solana Wallet<br/>Integration]
        A4[Progressive Web App<br/>Features]
        
        A --> A1
        A --> A2
        A --> A3
        A --> A4
    end
    
    subgraph "Application Layer"
        B[Flask Backend API<br/>Port 5000]
        B1[RESTful API<br/>Endpoints]
        B2[Session<br/>Management]
        B3[Game Logic<br/>Engine]
        B4[Solana<br/>Integration]
        B5[File Upload<br/>Handling]
        
        B --> B1
        B --> B2
        B --> B3
        B --> B4
        B --> B5
    end
    
    subgraph "Data Layer"
        C1[AWS DynamoDB<br/>Production]
        C2[AWS S3<br/>Asset Storage]
        C3[Local File System<br/>Development]
        C4[Solana Blockchain<br/>Token Management]
    end
    
    A -.->|HTTPS/WebSocket| B
    B -.->|SDK/API Calls| C1
    B -.->|SDK/API Calls| C2
    B -.->|File I/O| C3
    B -.->|RPC Calls| C4
    
    style A fill:#e1f5fe
    style B fill:#f3e5f5
    style C1 fill:#e8f5e8
    style C2 fill:#e8f5e8
    style C3 fill:#fff3e0
    style C4 fill:#fce4ec
```

### High-Level System Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant DB as Database
    participant S as Solana
    participant CDN as CDN/S3
    
    U->>F: Access Application
    F->>CDN: Load Static Assets
    CDN-->>F: Assets Delivered
    F->>B: API Health Check
    B-->>F: System Status
    
    U->>F: Start Treasure Hunt
    F->>B: POST /api/start_hunt
    B->>DB: Create Session
    DB-->>B: Session Created
    B-->>F: Session Data
    
    U->>F: Complete Location Task
    F->>B: POST /api/handle_action
    B->>DB: Update Game State
    B->>S: Award Tokens
    S-->>B: Transaction Confirmed
    DB-->>B: State Updated
    B-->>F: Updated Game State
    
    U->>F: Upload Selfie
    F->>B: POST /api/upload_selfie
    B->>CDN: Store Image
    CDN-->>B: Upload Confirmed
    B->>DB: Update Session
    B-->>F: Upload Success
```

## Component Architecture

### Frontend Components

```
Frontend Architecture
├── App.js (Main Application)
├── Components/
│   ├── Views/
│   │   ├── CharacterIntroView
│   │   ├── LocationIntroView
│   │   ├── LocationDirectionsView
│   │   ├── LocationTaskView
│   │   ├── TaskSuccessView
│   │   └── AdDisplayView
│   ├── UI/
│   │   ├── EnhancedButton
│   │   ├── AdventureCard
│   │   ├── ProgressIndicator
│   │   ├── Modal
│   │   ├── LoadingSpinner
│   │   └── Keypad
│   └── Integrations/
│       ├── SolanaWalletProvider
│       └── TokenManager
├── Stores/
│   ├── gameStore.js (Zustand)
│   └── walletStore.js
├── Services/
│   ├── api.js
│   ├── solanaService.js
│   └── storageService.js
└── Assets/
    ├── images/
    ├── audio/
    └── styles/
```

### Backend Components

```
Backend Architecture
├── app.py (Flask Application)
├── Services/
│   ├── SessionManager
│   ├── GameEngine
│   ├── SolanaService
│   ├── AWSService
│   └── FileManager
├── Models/
│   ├── GameSession
│   ├── PlayerState
│   ├── LocationData
│   └── TokenTransaction
├── Utils/
│   ├── Validators
│   ├── Helpers
│   └── Constants
└── Data/
    ├── gameData.json
    └── configurations/
```

## Data Flow Architecture

### Game Session Flow

```mermaid
sequenceDiagram
    participant Client as React Frontend
    participant API as Flask Backend
    participant Storage as AWS/Local Storage
    participant Blockchain as Solana Network

    Note over Client,Blockchain: Game Session Initialization
    Client->>API: POST /api/start_hunt
    API->>Storage: Create session record
    Storage-->>API: Session ID
    API-->>Client: Session data + ID

    Note over Client,Blockchain: Game Action Processing
    Client->>API: POST /api/handle_action
    API->>Storage: Update game state
    
    alt Solana Enabled
        API->>Blockchain: Award tokens (if enabled)
        Blockchain-->>API: Transaction confirmation
    end
    
    Storage-->>API: Updated state
    API-->>Client: New game state + rewards
    
    Note over Client,Blockchain: Session Persistence
    loop Every Action
        Client->>API: Game state updates
        API->>Storage: Persist changes
    end
```

### Token Management Flow

```mermaid
sequenceDiagram
    participant Player as Player
    participant Frontend as React App
    participant Backend as Flask API
    participant Solana as Solana Network
    participant Wallet as User Wallet

    Note over Player,Wallet: Token Earning Process
    Player->>Frontend: Complete game action
    Frontend->>Backend: POST /api/handle_action
    Backend->>Backend: Calculate token reward
    
    alt Solana Integration Enabled
        Backend->>Solana: Transfer tokens to user
        Solana-->>Backend: Transaction confirmation
        Backend-->>Frontend: Updated balance + tx hash
        Frontend->>Wallet: Display new balance
    else Local Token Tracking
        Backend-->>Frontend: Updated local balance
        Frontend->>Frontend: Update UI display
    end
    
    Note over Player,Wallet: Token Claiming Process
    Player->>Frontend: Connect wallet
    Frontend->>Wallet: Request connection
    Wallet-->>Frontend: Wallet connected
    
    Player->>Frontend: Claim tokens
    Frontend->>Backend: POST /api/claim_tokens
    Backend->>Solana: Transfer accumulated tokens
    Solana-->>Backend: Transaction confirmed
    Backend-->>Frontend: Claim successful
    Frontend->>Wallet: Show transaction
```

### Error Handling Flow

```mermaid
flowchart TD
    A[User Action] --> B{API Request}
    B -->|Success| C[Process Request]
    B -->|Network Error| D[Retry Logic]
    B -->|Server Error| E[Error Handler]
    
    C --> F{Business Logic}
    F -->|Valid| G[Update State]
    F -->|Invalid| H[Validation Error]
    
    D --> I{Retry Count}
    I -->|< Max Retries| B
    I -->|>= Max Retries| J[Show Error Message]
    
    E --> K{Error Type}
    K -->|Recoverable| L[Show Retry Option]
    K -->|Fatal| M[Show Error Page]
    
    G --> N[Return Success]
    H --> O[Return Validation Error]
    
    L --> P[User Retry]
    P --> B
    
    style A fill:#e3f2fd
    style N fill:#e8f5e8
    style J fill:#ffebee
    style M fill:#ffebee
    style O fill:#fff3e0
```

## Storage Architecture

### AWS Production Setup

```
AWS Infrastructure
├── DynamoDB Tables
│   ├── game-sessions (Primary)
│   │   ├── Partition Key: session_id
│   │   ├── TTL: expires_at
│   │   └── GSI: player_name-index
│   └── session-backups (Archive)
├── S3 Buckets
│   ├── treasure-hunt-assets/
│   │   ├── images/
│   │   ├── audio/
│   │   └── selfies/
│   └── treasure-hunt-backups/
└── CloudFront Distribution
    └── Global CDN for assets
```

### Local Development Setup

```
Local Storage Structure
├── local_sessions/
│   ├── {session_id}.json (Game states)
│   └── selfies/
│       └── {session_id}_{timestamp}.jpg
├── shared/
│   └── gameData.json (Game content)
└── logs/
    ├── app.log
    └── error.log
```

## Security Architecture

### Authentication & Authorization

```
Security Layers
├── CORS Configuration
│   ├── Production: Specific origins only
│   └── Development: Localhost + staging
├── Session Management
│   ├── UUID-based session IDs
│   ├── TTL-based expiration
│   └── Validation middleware
├── API Security
│   ├── Input validation
│   ├── Rate limiting (planned)
│   └── Error handling
└── Blockchain Security
    ├── Wallet signature verification
    ├── Transaction validation
    └── Token mint authority
```

### Data Protection

```
Data Protection Strategy
├── Personal Data Minimization
│   ├── No PII collection
│   ├── Optional selfie uploads
│   └── Anonymous session tracking
├── Storage Security
│   ├── AWS IAM roles
│   ├── S3 bucket policies
│   └── DynamoDB encryption
└── Network Security
    ├── HTTPS enforcement
    ├── Secure headers
    └── Content Security Policy
```

## Performance Architecture

### Caching Strategy

```
Caching Layers
├── Browser Cache
│   ├── Static assets (1 year)
│   ├── API responses (5 minutes)
│   └── Game data (1 hour)
├── CDN Cache (CloudFront)
│   ├── Images and media
│   ├── JavaScript bundles
│   └── CSS files
└── Application Cache
    ├── Game data in memory
    ├── Session state cache
    └── Solana connection pool
```

### Scalability Design

```
Scalability Components
├── Horizontal Scaling
│   ├── Stateless API design
│   ├── Load balancer ready
│   └── Container orchestration
├── Database Scaling
│   ├── DynamoDB auto-scaling
│   ├── Read replicas (planned)
│   └── Partitioning strategy
└── Asset Delivery
    ├── Global CDN distribution
    ├── Image optimization
    └── Lazy loading
```

## Integration Architecture

### Solana Blockchain Integration

```
Solana Integration Components
├── Connection Management
│   ├── RPC endpoint configuration
│   ├── Connection pooling
│   └── Failover handling
├── Wallet Integration
│   ├── Multiple wallet support
│   ├── Transaction signing
│   └── Balance monitoring
├── Token Operations
│   ├── SPL token transfers
│   ├── Account creation
│   └── Transaction confirmation
└── Error Handling
    ├── Network failures
    ├── Insufficient funds
    └── Transaction timeouts
```

### External Service Integration

```
External Services
├── MazeMap Integration
│   ├── Location directions
│   ├── Campus navigation
│   └── Deep linking
├── University Systems (Planned)
│   ├── Student authentication
│   ├── LMS integration
│   └── Grade passback
└── Analytics (Planned)
    ├── User behavior tracking
    ├── Performance monitoring
    └── Error reporting
```

## Deployment Architecture

### Development Environment

```
Development Stack
├── Local Development
│   ├── React Dev Server (3000)
│   ├── Flask Dev Server (5000)
│   ├── Local file storage
│   └── Solana Devnet
├── Docker Development
│   ├── docker-compose.dev.yml
│   ├── Hot reloading
│   ├── Volume mounts
│   └── Network isolation
└── Testing Environment
    ├── Jest + React Testing Library
    ├── Python unittest
    ├── Integration tests
    └── E2E tests (planned)
```

### Production Environment

```
Production Deployment
├── Container Orchestration
│   ├── Docker containers
│   ├── Kubernetes (planned)
│   ├── Auto-scaling
│   └── Health checks
├── Cloud Infrastructure
│   ├── AWS ECS/EKS
│   ├── Application Load Balancer
│   ├── Auto Scaling Groups
│   └── CloudWatch monitoring
├── CI/CD Pipeline
│   ├── GitHub Actions
│   ├── Automated testing
│   ├── Security scanning
│   └── Deployment automation
└── Monitoring & Logging
    ├── Application metrics
    ├── Error tracking
    ├── Performance monitoring
    └── Log aggregation
```

## Configuration Architecture

### Environment Management

```
Configuration Layers
├── Environment Variables
│   ├── .env files (development)
│   ├── Container secrets (production)
│   ├── AWS Parameter Store (planned)
│   └── Kubernetes secrets (planned)
├── Feature Flags
│   ├── Solana integration toggle
│   ├── AWS services toggle
│   ├── Debug mode settings
│   └── Experimental features
└── Runtime Configuration
    ├── Game data loading
    ├── API endpoint configuration
    ├── Timeout settings
    └── Retry policies
```

## Technology Stack Summary

### Frontend Technologies
- **React 18.2.0**: Modern UI framework with hooks
- **Styled Components 6.1.18**: CSS-in-JS styling
- **Zustand 5.0.5**: Lightweight state management
- **Solana Web3.js**: Blockchain integration
- **Axios 1.9.0**: HTTP client for API calls

### Backend Technologies
- **Flask**: Python web framework
- **Boto3**: AWS SDK for Python
- **Solana Python SDK**: Blockchain operations
- **Schedule**: Task scheduling (optional)
- **CORS**: Cross-origin resource sharing

### Infrastructure Technologies
- **AWS DynamoDB**: NoSQL database
- **AWS S3**: Object storage
- **AWS CloudFront**: CDN
- **Docker**: Containerization
- **Nginx**: Reverse proxy and static serving

### Development Tools
- **CRACO**: Create React App Configuration Override
- **ESLint**: Code linting
- **Jest**: Testing framework
- **React Testing Library**: Component testing
- **Docker Compose**: Multi-container development

## Performance Characteristics

### Expected Performance Metrics
- **Page Load Time**: < 2 seconds on 3G networks
- **API Response Time**: < 500ms for game actions
- **Database Query Time**: < 100ms for session operations
- **Token Transfer Time**: 5-15 seconds (blockchain dependent)
- **Concurrent Users**: 1000+ simultaneous sessions
- **Uptime Target**: 99.9% availability

### Optimization Strategies
- **Code Splitting**: Dynamic imports for route-based splitting
- **Image Optimization**: WebP format with fallbacks
- **Bundle Optimization**: Tree shaking and minification
- **Database Optimization**: Efficient query patterns
- **Caching Strategy**: Multi-layer caching implementation
- **CDN Usage**: Global asset distribution

This architecture supports the application's current needs while providing a foundation for future scaling and feature additions. The modular design allows for easy customization and deployment across different university environments.