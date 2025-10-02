# Docker Setup Guide

## Quick Start

### Development Environment
```bash
# 1. Copy environment files
cp .env.example .env
cp backend/.env.example backend/.env

# 2. Fill in your actual API keys in the .env files

# 3. Build and run
docker-compose up --build
```

### Production Environment
```bash
# Use the production docker-compose file
docker-compose -f docker-compose.prod.yml up --build -d
```

## Files Overview

- `docker-compose.yml` - Development setup (less security restrictions)
- `docker-compose.prod.yml` - Production setup (security hardened)
- `frontend/Dockerfile.dev` - Development frontend container
- `frontend/Dockerfile` - Production frontend container
- `backend/Dockerfile` - Backend container (works for both dev/prod)

## Troubleshooting

### Common Issues

1. **"Dockerfile.dev not found"**
   - Make sure `frontend/Dockerfile.dev` exists
   - Run: `test-docker-setup.bat` to verify files

2. **Permission denied errors**
   - On Linux/Mac: `sudo chown -R $USER:$USER .`
   - On Windows: Run Docker Desktop as administrator

3. **Port already in use**
   - Stop existing containers: `docker-compose down`
   - Check running containers: `docker ps`

4. **Build failures**
   - Clear Docker cache: `docker system prune -a`
   - Rebuild: `docker-compose build --no-cache`

### Environment Variables Required

#### Root `.env`
```
GEMINI_API_KEY=your_actual_gemini_api_key
```

#### Backend `backend/.env`
```
SOLANA_RPC_URL=https://devnet.helius-rpc.com/?api-key=your_helius_api_key
TOKEN_MINT_ADDRESS=your_token_mint_address
SENDER_PRIVATE_KEY=your_sender_private_key_array
RECEIVER_WALLET_ADDRESS=your_receiver_wallet_address
```

## Security Notes

- Development setup prioritizes functionality over security
- Production setup includes security hardening:
  - Non-root users
  - Read-only filesystems
  - No new privileges
  - Proper volume permissions

## Testing

Run the test script to verify setup:
```bash
# Windows
test-docker-setup.bat

# Linux/Mac
chmod +x test-docker-setup.sh && ./test-docker-setup.sh
```