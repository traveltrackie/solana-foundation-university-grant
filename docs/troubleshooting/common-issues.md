# Common Issues and Solutions

This guide covers the most frequently encountered issues when setting up, developing, or deploying the Dublin Treasure Hunt application.

## Table of Contents

1. [Installation and Setup Issues](#installation-and-setup-issues)
2. [Development Environment Issues](#development-environment-issues)
3. [API and Backend Issues](#api-and-backend-issues)
4. [Frontend and UI Issues](#frontend-and-ui-issues)
5. [AWS Integration Issues](#aws-integration-issues)
6. [Solana Wallet Issues](#solana-wallet-issues)
7. [Docker and Deployment Issues](#docker-and-deployment-issues)
8. [Performance Issues](#performance-issues)

## Installation and Setup Issues

### Issue: Node.js Version Compatibility

**Problem**: Application fails to start with Node.js version errors
```bash
Error: The engine "node" is incompatible with this module
```

**Solution**:
```bash
# Check your Node.js version
node --version

# Install Node.js 16 or higher
# Using nvm (recommended)
nvm install 16
nvm use 16

# Or download from nodejs.org
# Minimum required: Node.js 16.0.0, npm 8.0.0
```

**Prevention**: Always check the `engines` field in `package.json` before installation.

### Issue: Python Version Compatibility

**Problem**: Backend fails to start with Python version errors
```bash
SyntaxError: invalid syntax (Python 2.x detected)
```

**Solution**:
```bash
# Check Python version
python --version
python3 --version

# Use Python 3.8 or higher
# On Windows
py -3.8

# On macOS/Linux
python3.8
```

### Issue: Package Installation Failures

**Problem**: npm install fails with peer dependency conflicts
```bash
npm ERR! peer dep missing: react@^18.0.0
```

**Solution**:
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Install with legacy peer deps flag
npm install --legacy-peer-deps

# Alternative: Use exact versions
npm ci
```

## Development Environment Issues

### Issue: Port Already in Use

**Problem**: Cannot start development servers due to port conflicts
```bash
Error: listen EADDRINUSE: address already in use :::3000
Error: listen EADDRINUSE: address already in use :::5000
```

**Solution**:
```bash
# Find and kill processes using the ports
# On Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# On macOS/Linux
lsof -ti:3000 | xargs kill -9
lsof -ti:5000 | xargs kill -9

# Or use npx kill-port
npx kill-port 3000 5000

# Alternative: Use different ports
# Frontend: Set PORT=3001 in .env
# Backend: Change port in app.py
```

### Issue: Hot Reload Not Working

**Problem**: Frontend doesn't reload when files change

**Solution**:
```bash
# Enable polling for file watching
echo "CHOKIDAR_USEPOLLING=true" >> frontend/.env

# Restart development server
npm start

# For Docker development
# Add volume mounts in docker-compose.dev.yml
volumes:
  - ./frontend/src:/app/src
  - ./frontend/public:/app/public
```

### Issue: Environment Variables Not Loading

**Problem**: Environment variables from .env files not being read

**Solution**:
```bash
# Check .env file location and format
# Frontend: .env files must be in frontend/ directory
# Backend: .env file must be in backend/ directory

# Verify .env format (no spaces around =)
# CORRECT
REACT_APP_API_URL=http://localhost:5000/api

# INCORRECT
REACT_APP_API_URL = http://localhost:5000/api

# Restart development servers after .env changes
```

## API and Backend Issues

### Issue: 404 API Errors

**Problem**: Frontend receives 404 errors when calling API endpoints
```bash
GET http://localhost:3000/api/health 404 (Not Found)
```

**Solution**:
```bash
# Check API URL configuration
# In frontend/.env
REACT_APP_API_URL=http://localhost:5000/api

# Verify backend is running on correct port
curl http://localhost:5000/api/health

# Check proxy configuration in package.json
"proxy": "http://localhost:5000"

# Clear browser cache and restart servers
```

### Issue: CORS Errors

**Problem**: Cross-Origin Resource Sharing errors in browser console
```bash
Access to fetch at 'http://localhost:5000/api/start_hunt' from origin 'http://localhost:3000' has been blocked by CORS policy
```

**Solution**:
```python
# In backend/app.py, verify CORS configuration
from flask_cors import CORS

# Development CORS (more permissive)
if not IS_PRODUCTION:
    CORS(app, origins=[FRONTEND_URL, PRODUCTION_FRONTEND_URL])

# Check environment variables
FRONTEND_URL=http://localhost:3000
```

### Issue: Session Not Found Errors

**Problem**: API returns "Session not found" for valid session IDs

**Solution**:
```bash
# Check session storage configuration
# For local development, verify local_sessions directory exists
ls -la backend/local_sessions/

# For AWS, check DynamoDB table
aws dynamodb describe-table --table-name dublin-scavenger-hunt-dynamodb

# Verify session expiration settings
# Sessions expire after 24 hours by default
```

### Issue: Database Connection Errors

**Problem**: Backend fails to connect to database
```bash
Error: Could not connect to DynamoDB table
```

**Solution**:
```bash
# For local development, ensure AWS_ENABLED=false
echo "AWS_ENABLED=false" >> backend/.env

# For AWS deployment, check credentials
aws configure list
aws sts get-caller-identity

# Test DynamoDB connection
python -c "
import boto3
dynamodb = boto3.resource('dynamodb', region_name='us-east-1')
table = dynamodb.Table('dublin-scavenger-hunt-dynamodb')
print(table.table_status)
"
```

## Frontend and UI Issues

### Issue: White Screen of Death

**Problem**: Frontend loads but shows blank white screen

**Solution**:
```bash
# Check browser console for JavaScript errors
# Common causes:
# 1. Missing environment variables
# 2. Import/export errors
# 3. Component rendering errors

# Check React error boundary
# Look for error boundary logs in console

# Verify all required environment variables
cat frontend/.env

# Test with minimal component
# Temporarily replace App.js with simple component
```

### Issue: Styled Components Not Loading

**Problem**: Components render but have no styling

**Solution**:
```bash
# Verify styled-components installation
npm list styled-components

# Check for CSS-in-JS conflicts
# Ensure no conflicting CSS frameworks

# Verify theme provider setup
# Check if ThemeProvider wraps the app

# Clear browser cache
# Hard refresh with Ctrl+F5 or Cmd+Shift+R
```

### Issue: Images Not Loading

**Problem**: Images show broken image icons or 404 errors

**Solution**:
```bash
# Check image paths in public directory
ls -la frontend/public/assets/images/

# Verify image references use PUBLIC_URL
# In HTML: %PUBLIC_URL%/assets/images/logo.png
# In React: process.env.PUBLIC_URL + '/assets/images/logo.png'

# For production builds, check build output
npm run build
ls -la frontend/build/static/media/
```

### Issue: Mobile Responsiveness Problems

**Problem**: App doesn't display correctly on mobile devices

**Solution**:
```html
<!-- Verify viewport meta tag in public/index.html -->
<meta name="viewport" content="width=device-width, initial-scale=1" />

<!-- Check CSS media queries -->
@media (max-width: 768px) {
  /* Mobile styles */
}

<!-- Test with browser dev tools -->
<!-- Use device emulation in Chrome DevTools -->
```

## AWS Integration Issues

### Issue: AWS Credentials Not Found

**Problem**: Backend fails to initialize AWS services
```bash
NoCredentialsError: Unable to locate credentials
```

**Solution**:
```bash
# Option 1: Use AWS CLI configuration
aws configure
# Enter Access Key ID, Secret Access Key, Region

# Option 2: Use environment variables
export AWS_ACCESS_KEY_ID=your_access_key
export AWS_SECRET_ACCESS_KEY=your_secret_key
export AWS_DEFAULT_REGION=us-east-1

# Option 3: Use IAM roles (production)
# Attach IAM role to EC2 instance or ECS task

# Verify credentials
aws sts get-caller-identity
```

### Issue: DynamoDB Table Not Found

**Problem**: DynamoDB operations fail with table not found error
```bash
ResourceNotFoundException: Requested resource not found
```

**Solution**:
```bash
# Create DynamoDB table
aws dynamodb create-table \
    --table-name dublin-scavenger-hunt-dynamodb \
    --attribute-definitions \
        AttributeName=session_id,AttributeType=S \
    --key-schema \
        AttributeName=session_id,KeyType=HASH \
    --billing-mode PAY_PER_REQUEST \
    --region us-east-1

# Verify table exists
aws dynamodb describe-table --table-name dublin-scavenger-hunt-dynamodb

# Check table name in environment variables
echo $DYNAMODB_TABLE_NAME
```

### Issue: S3 Access Denied

**Problem**: File uploads fail with S3 access denied errors
```bash
AccessDenied: Access Denied
```

**Solution**:
```bash
# Check S3 bucket policy
aws s3api get-bucket-policy --bucket dublin-scavenger-hunt

# Verify IAM permissions
# Required permissions: s3:GetObject, s3:PutObject, s3:DeleteObject

# Test S3 access
aws s3 ls s3://dublin-scavenger-hunt/

# Create bucket if it doesn't exist
aws s3 mb s3://dublin-scavenger-hunt --region us-east-1
```

## Solana Wallet Issues

### Issue: Wallet Not Detected

**Problem**: Wallet connection fails with "Wallet not detected" error

**Solution**:
```bash
# Install wallet browser extension
# Popular options: Phantom, Solflare, Slope

# Check wallet extension is enabled
# Look for wallet icon in browser toolbar

# Verify wallet adapter configuration
# Check supported wallets in WalletContextProvider

# Test with different wallet
# Try multiple wallet extensions
```

### Issue: Transaction Failures

**Problem**: Token transfers fail with various Solana errors

**Solution**:
```bash
# Check Solana network status
curl https://api.devnet.solana.com -X POST -H "Content-Type: application/json" -d '{"jsonrpc":"2.0","id":1,"method":"getHealth"}'

# Verify wallet has sufficient SOL for transaction fees
# Minimum ~0.001 SOL needed for transactions

# Check token mint address
# Verify TOKEN_MINT_ADDRESS in environment variables

# Test with Solana CLI
solana balance <wallet-address> --url devnet
```

### Issue: RPC Connection Errors

**Problem**: Solana RPC calls fail or timeout

**Solution**:
```bash
# Check RPC URL configuration
echo $SOLANA_RPC_URL

# Test RPC endpoint
curl https://api.devnet.solana.com -X POST -H "Content-Type: application/json" -d '{"jsonrpc":"2.0","id":1,"method":"getVersion"}'

# Try alternative RPC endpoints
# Devnet: https://api.devnet.solana.com
# Testnet: https://api.testnet.solana.com
# Mainnet: https://api.mainnet-beta.solana.com

# Check rate limits
# Some RPC endpoints have rate limiting
```

## Docker and Deployment Issues

### Issue: Docker Build Failures

**Problem**: Docker build fails with various errors

**Solution**:
```bash
# Check Docker version
docker --version
# Minimum required: Docker 20.0.0

# Clear Docker cache
docker system prune -a

# Build with no cache
docker build --no-cache -t dublin-treasure-hunt .

# Check Dockerfile syntax
# Verify all COPY paths exist
# Ensure proper base image versions
```

### Issue: Container Networking Issues

**Problem**: Containers cannot communicate with each other

**Solution**:
```yaml
# In docker-compose.yml, ensure services are on same network
version: '3.8'
services:
  backend:
    networks:
      - app-network
  frontend:
    networks:
      - app-network
networks:
  app-network:
    driver: bridge

# Use service names for internal communication
# Frontend should call: http://backend:5000/api
```

### Issue: Volume Mount Problems

**Problem**: File changes not reflected in containers

**Solution**:
```yaml
# In docker-compose.dev.yml, add proper volume mounts
services:
  frontend:
    volumes:
      - ./frontend/src:/app/src
      - ./frontend/public:/app/public
      - /app/node_modules  # Exclude node_modules

# On Windows, ensure drive sharing is enabled
# Docker Desktop > Settings > Resources > File Sharing
```

## Performance Issues

### Issue: Slow Page Load Times

**Problem**: Application takes too long to load

**Solution**:
```bash
# Analyze bundle size
npm run build:analyze

# Check for large dependencies
npm ls --depth=0

# Optimize images
# Use WebP format with fallbacks
# Implement lazy loading

# Enable compression
# Configure gzip/brotli in nginx or CDN

# Use React.lazy for code splitting
const LazyComponent = React.lazy(() => import('./Component'));
```

### Issue: Memory Leaks

**Problem**: Application memory usage increases over time

**Solution**:
```javascript
// Check for memory leaks in useEffect
useEffect(() => {
  const interval = setInterval(() => {
    // Some operation
  }, 1000);
  
  // Always cleanup
  return () => clearInterval(interval);
}, []);

// Use React DevTools Profiler
// Monitor component re-renders
// Check for unnecessary state updates
```

### Issue: High CPU Usage

**Problem**: Application causes high CPU usage

**Solution**:
```javascript
// Optimize re-renders with React.memo
const ExpensiveComponent = React.memo(({ data }) => {
  // Component logic
});

// Use useMemo for expensive calculations
const expensiveValue = useMemo(() => {
  return heavyCalculation(data);
}, [data]);

// Debounce user inputs
const debouncedSearch = useMemo(
  () => debounce(handleSearch, 300),
  []
);
```

## Getting Help

### Debug Information to Collect

When reporting issues, please include:

1. **Environment Information**:
   ```bash
   node --version
   npm --version
   python --version
   docker --version
   ```

2. **Browser Information**:
   - Browser name and version
   - Operating system
   - Console error messages

3. **Configuration**:
   - Environment variables (sanitized)
   - Package.json dependencies
   - Docker configuration

4. **Error Logs**:
   - Backend logs from console
   - Frontend console errors
   - Network tab in browser dev tools

### Support Channels

- **GitHub Issues**: [Repository Issues](https://github.com/your-repo/issues)
- **Community Forum**: [GitHub Discussions](https://github.com/your-repo/discussions)
- **Documentation**: Check other docs in this repository
- **Stack Overflow**: Tag questions with `dublin-treasure-hunt`

### Before Asking for Help

1. **Search existing issues** in the GitHub repository
2. **Check the documentation** for similar problems
3. **Try the basic troubleshooting steps** listed above
4. **Provide complete error messages** and context
5. **Include steps to reproduce** the issue

---

This troubleshooting guide is continuously updated based on community feedback and common issues. If you encounter a problem not covered here, please consider contributing a solution back to the documentation.