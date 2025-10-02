# Quick Start Guide

Get your Dublin Treasure Hunt application running in 30 minutes with this streamlined setup guide.

## Prerequisites

Before starting, ensure you have:

```bash
# Check versions
node --version    # >= 16.0.0
npm --version     # >= 8.0.0
python --version  # >= 3.8
git --version     # >= 2.0
```

### Optional (for full features)
- Docker Desktop (for containerized deployment)
- AWS CLI (for cloud deployment)
- PostgreSQL or access to AWS DynamoDB

## Step 1: Clone and Setup (5 minutes)

```bash
# Clone the repository
git clone https://github.com/your-org/dublin-treasure-hunt.git
cd dublin-treasure-hunt

# Run automated setup script
chmod +x scripts/setup.sh
./scripts/setup.sh
```

The setup script will:
- Install frontend dependencies
- Install backend dependencies
- Create environment files from templates
- Initialize local database
- Download sample assets

## Step 2: Environment Configuration (5 minutes)

### Backend Configuration
Edit `backend/.env`:

```env
# Basic Configuration
FLASK_ENV=development
FLASK_DEBUG=True

# Database (Local Development)
DATABASE_URL=sqlite:///local_treasure_hunt.db

# Storage (Local Development)
STORAGE_MODE=local
LOCAL_STORAGE_PATH=./local_sessions

# Optional: AWS Configuration (for full features)
# AWS_REGION=us-east-1
# DYNAMODB_TABLE_NAME=treasure-hunt-dev
# S3_BUCKET_NAME=treasure-hunt-assets-dev

# Optional: Solana Integration
# SOLANA_RPC_URL=https://api.devnet.solana.com
# TOKEN_MINT_ADDRESS=your_token_mint_address
```

### Frontend Configuration
Edit `frontend/.env`:

```env
# API Configuration
REACT_APP_API_URL=http://localhost:5000/api

# Feature Flags
REACT_APP_ENABLE_TOKENS=false
REACT_APP_ENABLE_SELFIES=true
REACT_APP_ENABLE_AUDIO=true

# Optional: Solana Configuration
# REACT_APP_SOLANA_RPC_URL=https://api.devnet.solana.com
# REACT_APP_TOKEN_MINT_ADDRESS=your_token_mint_address
```

## Step 3: Start Development Servers (2 minutes)

### Option A: Using Docker (Recommended)
```bash
# Start all services
docker-compose -f docker-compose.dev.yml up

# Or run in background
docker-compose -f docker-compose.dev.yml up -d
```

### Option B: Manual Start
```bash
# Terminal 1: Start Backend
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py

# Terminal 2: Start Frontend
cd frontend
npm install
npm start
```

## Step 4: Verify Installation (3 minutes)

### Access Points
- **Frontend Application**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/api/health

### Quick Test
1. Open http://localhost:3000
2. Click "Start Hunt"
3. Navigate through the first location
4. Verify game state persistence

### Validation Commands
```bash
# Test backend API
curl http://localhost:5000/api/health

# Test frontend build
cd frontend && npm run build

# Run basic tests
cd backend && python -m pytest tests/ -v
cd frontend && npm test -- --watchAll=false
```

## Step 5: Sample Data Setup (5 minutes)

```bash
# Load sample game data
python scripts/load_sample_data.py

# Create test user session
curl -X POST http://localhost:5000/api/start_hunt \
  -H "Content-Type: application/json" \
  -d '{"player_name": "Test Player", "group_size": 2}'
```

## Step 6: Basic Customization (10 minutes)

### Update Game Content
Edit `shared/gameData.json`:

```json
{
  "locations": [
    {
      "id": 1,
      "name": "Your Campus Location",
      "description": "Customize this description",
      "coordinates": [53.3498, -6.2603],
      "question": "Your custom question?",
      "answers": ["Option A", "Option B", "Option C", "Option D"],
      "correct_answer": 0,
      "hint": "Your helpful hint"
    }
  ]
}
```

### Update Branding
Edit `frontend/src/styles/theme.css`:

```css
:root {
  /* Update colors to match your institution */
  --primary-color: #your-primary-color;
  --secondary-color: #your-secondary-color;
  --accent-color: #your-accent-color;
}
```

Replace logo in `frontend/public/assets/images/logo.png`

## Troubleshooting

### Common Issues

**Port Already in Use**
```bash
# Kill processes on ports 3000 and 5000
npx kill-port 3000 5000
```

**Database Connection Error**
```bash
# Reset local database
rm backend/local_treasure_hunt.db
python backend/init_db.py
```

**Node Modules Issues**
```bash
# Clean install
cd frontend
rm -rf node_modules package-lock.json
npm install
```

**Python Dependencies**
```bash
# Recreate virtual environment
cd backend
rm -rf venv
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### Getting Help

- Check [Common Issues](../troubleshooting/common-issues.md)
- Review logs in `logs/` directory
- Join our [Community Forum](https://github.com/your-repo/discussions)

## Next Steps

Now that you have a working installation:

1. **Customize Content**: Update locations, questions, and branding
2. **Configure Features**: Enable tokens, selfies, and advanced features
3. **Deploy to Production**: Follow the [Complete Deployment Guide](./deployment-guide.md)
4. **Add Integrations**: Connect to your university systems
5. **Monitor Performance**: Set up analytics and monitoring

## Development Workflow

```bash
# Daily development routine
git pull origin main
docker-compose -f docker-compose.dev.yml up -d
# Make your changes
npm test  # Run tests
git add . && git commit -m "Your changes"
git push origin feature-branch
```

## Performance Tips

- Use `npm run build:analyze` to check bundle size
- Monitor API response times in browser dev tools
- Test on mobile devices early and often
- Use Chrome DevTools Lighthouse for performance audits

---

**Congratulations!** You now have a fully functional Dublin Treasure Hunt application. Ready for the next level? Check out the [Complete Deployment Guide](./deployment-guide.md) for production setup.