# Campus Treasure Hunt

A modern React-based web application for an interactive campus treasure hunt experience, featuring optional Solana token rewards, AWS cloud storage, and real-time game state management.

## 🌸 Project Overview

This application is a modern React frontend with Flask backend that creates engaging treasure hunt experiences. Players explore locations, solve puzzles, and can optionally earn cryptocurrency tokens. Originally designed for Dublin's heritage sites but easily customizable for any campus or location-based experience.

### ✨ Key Features
- 📱 **Mobile-First Design**: Responsive interface optimized for smartphones
- 🎯 **Interactive Puzzles**: Location-based challenges and riddles
- 📸 **Photo Verification**: Selfie uploads to verify location visits
- 🪙 **Optional Crypto Rewards**: Solana token integration (can be disabled)
- ☁️ **Cloud Storage**: AWS integration with local fallback for development
- 🎨 **Customizable**: Easy to adapt for different institutions and locations

## 🏗️ Architecture

### Frontend (React)
- **Framework**: React 18 with functional components and hooks
- **State Management**: Zustand for global game state
- **Styling**: Styled-components with responsive design
- **API Communication**: Axios for REST API calls
- **Blockchain**: Solana Web3.js integration

### Backend (Flask)
- **Framework**: Flask with CORS support
- **Database**: AWS DynamoDB for game state persistence
- **Storage**: AWS S3 for selfie uploads
- **Blockchain**: Solana Python SDK for token transfers
- **Session Management**: UUID-based session tracking

## 📁 Project Structure

```
campus-treasure-hunt/
├── frontend/           # React application (required)
├── backend/            # Flask API (required)
├── shared/             # Game data & assets (required)
├── docs/               # Documentation (required)
├── infrastructure/     # AWS deployment (optional)
├── templates/          # Configuration examples (optional)
└── tests/              # E2E tests (optional)
```

See [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) for detailed information about each folder and what's required vs. optional.

### Minimal Setup
To run the application, you only need:
- `frontend/` - React user interface
- `backend/` - Flask API server  
- `shared/` - Game data (gameData.json)
- `docs/` - Documentation
│   │   │   ├── api.js           # Backend API communication
│   │   │   └── solana.js        # Solana blockchain integration
│   │   ├── state/
│   │   │   └── gameStore.js     # Zustand state management
│   │   ├── tests/               # Jest/React Testing Library tests
│   │   ├── App.js
│   │   └── index.js
│   ├── package.json
│   └── .env.example
├── backend/
│   ├── app.py                   # Flask application
│   ├── requirements.txt
│   └── .env.example
└── README.md
```

## 🎯 Customization for Your Institution

This treasure hunt can be easily adapted for any campus or location:

1. **Update Game Data**: Edit `shared/gameData.json` to change locations, puzzles, and rewards
2. **Replace Images**: Add your location photos to `frontend/public/assets/images/`
3. **Modify Branding**: Update colors, logos, and text in the React components
4. **Configure Rewards**: Adjust token amounts or disable crypto features entirely
5. **Localization**: All text can be translated by updating the component strings

See our [Customization Guide](docs/CUSTOMIZATION.md) for detailed instructions.

## 🚀 Getting Started

### Prerequisites

- Node.js 16+ and npm
- Python 3.8+
- AWS Account (for DynamoDB and S3)
- Solana Devnet/Mainnet access

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd 17th-century-food
   ```

2. **Setup Backend**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Setup Frontend**
   ```bash
   cd ../frontend
   npm install
   cp .env.example .env
   # Edit .env with your configuration
   ```

### Configuration

#### Backend Environment Variables (.env)

```env
# Flask Configuration
FLASK_ENV=development
FLASK_DEBUG=True

# AWS Configuration
AWS_REGION=us-east-1
# AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY should no longer be set directly in this file.
# Instead, rely on IAM roles (e.g., for EC2 instances or ECS tasks)
# or other standard AWS credential providers.
DYNAMODB_TABLE_NAME=dublin-treasure-dynamodb
S3_BUCKET_NAME=your-s3-bucket-name

# Solana Configuration
SOLANA_RPC_URL=https://api.devnet.solana.com
TOKEN_MINT_ADDRESS=your_token_mint_address
SENDER_PRIVATE_KEY=[your_private_key_array]
RECEIVER_WALLET_ADDRESS=your_receiver_wallet_address
```

**Note on AWS Credentials:**

For security best practices, `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` should not be hardcoded in the `.env` file. Instead, configure your AWS credentials using one of the following methods, which are automatically recognized by the AWS SDK:

1.  **IAM Roles for Amazon EC2:** If your application is running on an EC2 instance, associate an IAM role with the instance. The SDK will automatically use the credentials from the instance metadata.
2.  **IAM Roles for Amazon ECS:** If using ECS tasks, assign an IAM role to your task definition.
3.  **Shared Credentials File:** Store credentials in the AWS credentials file (`~/.aws/credentials` on Linux/macOS, `%USERPROFILE%\.aws\credentials` on Windows).
4.  **Environment Variables (System-wide):** Set `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, and optionally `AWS_SESSION_TOKEN` as environment variables in your operating system. This is different from setting them in the project's `.env` file.

The `AWS_REGION`, `DYNAMODB_TABLE_NAME`, and `S3_BUCKET_NAME` variables should still be defined in the `.env` file or as environment variables, as they are specific to the application's deployment environment.

### Local Development Storage Mode

For ease of local development, if the AWS environment variables (`AWS_REGION`, `DYNAMODB_TABLE_NAME`, and `S3_BUCKET_NAME`) are not all fully provided in your `backend/.env` file, the backend will automatically switch to a local file-based storage mode:

*   **Game States**: Instead of DynamoDB, game progress and states are saved as JSON files in a `local_sessions/` directory. Each session will have its own `.json` file.
*   **Selfie Uploads**: Similarly, uploaded selfies will be stored locally in the `local_sessions/selfies/` directory instead of AWS S3.
*   **Git Ignore**: The `local_sessions/` directory and its contents are automatically ignored by Git, as specified in the project's `.gitignore` file.

This fallback mechanism allows developers to run and test the application locally without needing to set up AWS resources immediately. However, for production deployment, configuring AWS services is recommended.

#### Frontend Environment Variables (.env)

```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOLANA_RPC_URL=https://api.devnet.solana.com
REACT_APP_TOKEN_MINT_ADDRESS=your_token_mint_address
```

### Running the Application

1. **Start the Backend**
   ```bash
   cd backend
   python app.py
   # Server runs on http://localhost:5000
   ```

2. **Start the Frontend**
   ```bash
   cd frontend
   npm start
   # App runs on http://localhost:3000
   ```

## 🎮 Game Features

### Core Gameplay
- **9 Dublin Locations**: Historic and cultural sites
- **Interactive Puzzles**: Multiple-choice questions with hints
- **Audio Content**: Historical facts at each location
- **Progress Tracking**: Real-time journey progress
- **Token Rewards**: Solana cryptocurrency rewards

### Token Economy
- **Arrival**: 10 tokens per location
- **Puzzle Success**: 20 tokens (first try), 10 tokens (later)
- **Completion**: 100 bonus tokens
- **Selfie Upload**: 50 tokens
- **Hint Penalties**: 5/10/15 tokens
- **Skip Penalty**: 50 tokens

### Technical Features
- **Responsive Design**: Mobile-first PWA
- **Offline Support**: Local state persistence
- **Real-time Sync**: Cloud state backup
- **Error Handling**: Graceful failure recovery
- **Performance**: Optimized React components

## 🧪 Testing

### Frontend Testing
```bash
cd frontend
npm test                    # Run Jest tests
npm run test:coverage      # Run with coverage
```

### Backend Testing
```bash
cd backend
python -m pytest          # Run pytest (when tests are added)
```

### Test Coverage
- **Unit Tests**: Component and utility function testing
- **Integration Tests**: API endpoint testing
- **E2E Tests**: Complete user journey testing (recommended)

## 📦 Building for Production

### Frontend Build
```bash
cd frontend
npm run build              # Creates optimized production build
npm run serve              # Serve built files locally
```

### Backend Deployment
```bash
cd backend
# Use gunicorn for production
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

## 🚀 Deployment Options

### Option 1: Separate Deployment
- **Frontend**: Deploy to Netlify, Vercel, or AWS S3 + CloudFront
- **Backend**: Deploy to Heroku, AWS ECS, or DigitalOcean

### Option 2: Combined Deployment
- Serve React build files from Flask static directory
- Single deployment to Heroku or AWS EC2

### Environment Setup
- Configure production environment variables
- Set up AWS resources (DynamoDB table, S3 bucket)
- Configure Solana mainnet endpoints
- Set up monitoring and logging

## 🔧 API Endpoints

### Game Management
- `POST /api/start_hunt` - Initialize new game session
- `GET /api/game_state/<session_id>` - Retrieve game state
- `POST /api/save_game_state/<session_id>` - Save game state

### Game Actions
- `POST /api/handle_action` - Process game actions (arrival, answers, hints)
- `POST /api/upload_selfie` - Upload completion selfie
- `POST /api/transfer_tokens` - Solana token transfers

### Utilities
- `GET /api/locations` - Get location data
- `GET /api/health` - Health check

## 🏛️ Game Locations

1. **Wolfe Tone Sculpture, St. Stephen's Green**
2. **Huguenot Cemetery**
3. **Government Buildings**
4. **82 Merrion Square S** (Yeats residence)
5. **65 Merrion Square S** (Schrödinger residence)
6. **9 Merrion Square N** (Medical history)
7. **Sweny's Pharmacy** (Ulysses location)
8. **School of Physics, Trinity College**
9. **Campanile of Trinity College** (Final location)

## 🔒 Security Considerations

- **Environment Variables**: All sensitive data stored in `.env` files (never commit these!)
- **API Security**: CORS configuration and input validation
- **Data Privacy**: Minimal personal data collection
- **Token Security**: Secure private key management for blockchain features
- **Session Management**: UUID-based sessions with TTL
- **File Upload**: Validated image uploads with size and type restrictions

Please review our [Security Policy](SECURITY.md) for reporting vulnerabilities.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **Original Dash Application**: Converted from existing Python/Dash codebase
- **Dublin Heritage**: Historic location information and cultural context
- **James Joyce**: Inspiration from Ulysses and 17th Century Food tradition
- **Solana Foundation**: Blockchain infrastructure and token standards
- **AWS**: Cloud infrastructure and services

## 📞 Support

## 📚 Documentation

Comprehensive documentation is available in the [docs](docs/) folder:

- **[Documentation Index](docs/INDEX.md)** - Complete documentation guide
- **[Implementation Guide](docs/IMPLEMENTATION_GUIDE.md)** - Detailed setup instructions
- **[API Reference](docs/API_REFERENCE.md)** - Complete API documentation
- **[Deployment Checklist](docs/DEPLOYMENT_CHECKLIST.md)** - Step-by-step deployment guide
- **[FAQ](docs/FAQ.md)** - Frequently asked questions
- **[Troubleshooting](docs/troubleshooting/)** - Common issues and solutions

## 🤝 Support

For support and questions:
- Check the [Documentation Index](docs/INDEX.md) and [FAQ](docs/FAQ.md)
- Review [Support Resources](docs/SUPPORT_RESOURCES.md) for community help
- Create an issue in the GitHub repository
- See [CONTRIBUTING.md](CONTRIBUTING.md) for contribution guidelines

---

**Enjoy exploring Joyce's Dublin! 🌸📚**