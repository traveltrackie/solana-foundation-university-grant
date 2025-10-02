# Error Resolution Guide

This guide provides step-by-step solutions for specific error messages and failure scenarios in the Dublin Treasure Hunt application.

## Table of Contents

1. [Backend API Errors](#backend-api-errors)
2. [Frontend Runtime Errors](#frontend-runtime-errors)
3. [Database and Storage Errors](#database-and-storage-errors)
4. [Solana Integration Errors](#solana-integration-errors)
5. [Build and Deployment Errors](#build-and-deployment-errors)
6. [Network and Connectivity Errors](#network-and-connectivity-errors)

## Backend API Errors

### Error: "Session not found"

**Error Message**:
```json
{
  "success": false,
  "error": "Session not found",
  "code": "SESSION_NOT_FOUND"
}
```

**Cause**: Session ID is invalid, expired, or storage system is not accessible.

**Resolution Steps**:

1. **Check Session ID Format**:
   ```javascript
   // Valid session ID should be UUID format
   const sessionIdRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
   console.log(sessionIdRegex.test(sessionId));
   ```

2. **Verify Session Storage**:
   ```bash
   # For local storage
   ls -la backend/local_sessions/
   
   # For AWS DynamoDB
   aws dynamodb get-item \
     --table-name dublin-scavenger-hunt-dynamodb \
     --key '{"session_id":{"S":"your-session-id"}}'
   ```

3. **Check Session Expiration**:
   ```python
   # Sessions expire after 24 hours by default
   # Check TTL in DynamoDB or file timestamps for local storage
   from datetime import datetime, timedelta
   
   # Session should not be older than 24 hours
   max_age = datetime.now() - timedelta(hours=24)
   ```

4. **Create New Session**:
   ```bash
   curl -X POST http://localhost:5000/api/start_hunt \
     -H "Content-Type: application/json" \
     -d '{"player_name": "Test Player", "group_size": 1}'
   ```

### Error: "AWS services not available"

**Error Message**:
```json
{
  "success": false,
  "error": "AWS services not available",
  "code": "AWS_ERROR"
}
```

**Cause**: AWS credentials are missing, invalid, or services are not properly configured.

**Resolution Steps**:

1. **Check AWS Configuration**:
   ```bash
   # Verify environment variables
   echo $AWS_ENABLED
   echo $AWS_REGION
   echo $DYNAMODB_TABLE_NAME
   echo $S3_BUCKET_NAME
   ```

2. **Test AWS Credentials**:
   ```bash
   aws sts get-caller-identity
   aws dynamodb describe-table --table-name dublin-scavenger-hunt-dynamodb
   aws s3 ls s3://dublin-scavenger-hunt/
   ```

3. **Fallback to Local Storage**:
   ```bash
   # In backend/.env
   AWS_ENABLED=false
   
   # Restart backend server
   python backend/app.py
   ```

4. **Fix AWS Setup**:
   ```bash
   # Create DynamoDB table
   aws dynamodb create-table \
     --table-name dublin-scavenger-hunt-dynamodb \
     --attribute-definitions AttributeName=session_id,AttributeType=S \
     --key-schema AttributeName=session_id,KeyType=HASH \
     --billing-mode PAY_PER_REQUEST
   
   # Create S3 bucket
   aws s3 mb s3://dublin-scavenger-hunt
   ```

### Error: "Invalid game action"

**Error Message**:
```json
{
  "success": false,
  "error": "Invalid game action",
  "code": "INVALID_ACTION"
}
```

**Cause**: Game action request is malformed or contains invalid data.

**Resolution Steps**:

1. **Validate Action Format**:
   ```javascript
   // Correct action format
   const validAction = {
     session_id: "uuid-string",
     action: "submit_answer", // Valid actions: navigate_to_location, submit_answer, request_hint, skip_puzzle
     data: {
       location_id: 0,
       answer: "7"
     }
   };
   ```

2. **Check Required Fields**:
   ```javascript
   // All actions require session_id and action
   // Data field requirements vary by action type
   const requiredFields = {
     submit_answer: ['location_id', 'answer'],
     navigate_to_location: ['location_id'],
     request_hint: ['location_id', 'hint_number'],
     skip_puzzle: ['location_id']
   };
   ```

3. **Verify Game State**:
   ```bash
   # Check current game state allows this action
   curl http://localhost:5000/api/game_state/your-session-id
   ```

## Frontend Runtime Errors

### Error: "Cannot read property 'map' of undefined"

**Error Message**:
```javascript
TypeError: Cannot read property 'map' of undefined
    at LocationList.render
```

**Cause**: Component is trying to map over undefined data, usually due to async data loading.

**Resolution Steps**:

1. **Add Null Checks**:
   ```javascript
   // Before
   locations.map(location => <LocationCard key={location.id} {...location} />)
   
   // After
   locations?.map(location => <LocationCard key={location.id} {...location} />) || []
   ```

2. **Use Loading States**:
   ```javascript
   const [locations, setLocations] = useState([]);
   const [loading, setLoading] = useState(true);
   
   if (loading) {
     return <LoadingSpinner />;
   }
   
   return locations.map(location => ...);
   ```

3. **Provide Default Values**:
   ```javascript
   const { locations = [] } = gameData || {};
   ```

### Error: "Wallet adapter not found"

**Error Message**:
```javascript
Error: Wallet adapter not found: phantom
```

**Cause**: Wallet extension is not installed or wallet adapter is not properly configured.

**Resolution Steps**:

1. **Check Wallet Installation**:
   ```javascript
   // Check if wallet is available
   if (typeof window !== 'undefined' && window.solana) {
     console.log('Phantom wallet detected');
   }
   ```

2. **Update Wallet Adapters**:
   ```bash
   npm install @solana/wallet-adapter-wallets@latest
   npm install @solana/wallet-adapter-react@latest
   ```

3. **Configure Wallet Provider**:
   ```javascript
   import { PhantomWalletAdapter, SolflareWalletAdapter } from '@solana/wallet-adapter-wallets';
   
   const wallets = [
     new PhantomWalletAdapter(),
     new SolflareWalletAdapter(),
   ];
   ```

4. **Handle Wallet Errors**:
   ```javascript
   try {
     await wallet.connect();
   } catch (error) {
     if (error.name === 'WalletNotFoundError') {
       alert('Please install a Solana wallet extension');
     }
   }
   ```

### Error: "Network request failed"

**Error Message**:
```javascript
TypeError: Network request failed
    at fetch
```

**Cause**: API endpoint is unreachable or network connectivity issues.

**Resolution Steps**:

1. **Check API URL**:
   ```javascript
   console.log('API URL:', process.env.REACT_APP_API_URL);
   
   // Should be: http://localhost:5000/api (development)
   // Or production URL
   ```

2. **Test Backend Connectivity**:
   ```bash
   curl http://localhost:5000/api/health
   ```

3. **Check CORS Configuration**:
   ```python
   # In backend/app.py
   CORS(app, origins=[FRONTEND_URL, PRODUCTION_FRONTEND_URL])
   ```

4. **Add Error Handling**:
   ```javascript
   const apiCall = async () => {
     try {
       const response = await fetch('/api/endpoint');
       if (!response.ok) {
         throw new Error(`HTTP ${response.status}: ${response.statusText}`);
       }
       return await response.json();
     } catch (error) {
       console.error('API call failed:', error);
       // Handle error appropriately
     }
   };
   ```

## Database and Storage Errors

### Error: "DynamoDB table does not exist"

**Error Message**:
```python
ResourceNotFoundException: Requested resource not found
```

**Cause**: DynamoDB table has not been created or wrong table name is configured.

**Resolution Steps**:

1. **Verify Table Name**:
   ```bash
   echo $DYNAMODB_TABLE_NAME
   # Should match the actual table name in AWS
   ```

2. **List Existing Tables**:
   ```bash
   aws dynamodb list-tables --region us-east-1
   ```

3. **Create Missing Table**:
   ```bash
   aws dynamodb create-table \
     --table-name dublin-scavenger-hunt-dynamodb \
     --attribute-definitions \
       AttributeName=session_id,AttributeType=S \
       AttributeName=data_type,AttributeType=S \
     --key-schema \
       AttributeName=session_id,KeyType=HASH \
       AttributeName=data_type,KeyType=RANGE \
     --billing-mode PAY_PER_REQUEST \
     --region us-east-1
   ```

4. **Enable TTL**:
   ```bash
   aws dynamodb update-time-to-live \
     --table-name dublin-scavenger-hunt-dynamodb \
     --time-to-live-specification Enabled=true,AttributeName=ttl
   ```

### Error: "S3 bucket access denied"

**Error Message**:
```python
ClientError: An error occurred (AccessDenied) when calling the PutObject operation: Access Denied
```

**Cause**: Insufficient permissions to access S3 bucket or bucket doesn't exist.

**Resolution Steps**:

1. **Check Bucket Existence**:
   ```bash
   aws s3 ls s3://dublin-scavenger-hunt/
   ```

2. **Verify IAM Permissions**:
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Effect": "Allow",
         "Action": [
           "s3:GetObject",
           "s3:PutObject",
           "s3:DeleteObject"
         ],
         "Resource": "arn:aws:s3:::dublin-scavenger-hunt/*"
       }
     ]
   }
   ```

3. **Create Bucket**:
   ```bash
   aws s3 mb s3://dublin-scavenger-hunt --region us-east-1
   ```

4. **Test Upload**:
   ```bash
   echo "test" | aws s3 cp - s3://dublin-scavenger-hunt/test.txt
   ```

## Solana Integration Errors

### Error: "Transaction simulation failed"

**Error Message**:
```javascript
Error: Transaction simulation failed: Insufficient funds
```

**Cause**: Wallet doesn't have enough SOL to pay for transaction fees.

**Resolution Steps**:

1. **Check SOL Balance**:
   ```bash
   solana balance <wallet-address> --url devnet
   ```

2. **Request Devnet SOL**:
   ```bash
   solana airdrop 1 <wallet-address> --url devnet
   ```

3. **Verify Network**:
   ```javascript
   // Ensure using correct network
   const connection = new Connection('https://api.devnet.solana.com');
   ```

4. **Check Transaction Size**:
   ```javascript
   // Large transactions may fail
   // Split into smaller transactions if needed
   ```

### Error: "Token mint not found"

**Error Message**:
```javascript
Error: Token mint account not found
```

**Cause**: Token mint address is invalid or token hasn't been created.

**Resolution Steps**:

1. **Verify Mint Address**:
   ```bash
   solana account <mint-address> --url devnet
   ```

2. **Create Token Mint**:
   ```bash
   curl -X POST http://localhost:5000/api/solana/mint_token
   ```

3. **Update Environment Variables**:
   ```bash
   # Update TOKEN_MINT_ADDRESS in .env files
   TOKEN_MINT_ADDRESS=new-mint-address
   ```

### Error: "Wallet not connected"

**Error Message**:
```javascript
Error: Wallet not connected
```

**Cause**: User hasn't connected their wallet or connection was lost.

**Resolution Steps**:

1. **Check Connection State**:
   ```javascript
   const { connected, publicKey } = useWallet();
   
   if (!connected) {
     // Show connect wallet button
     return <ConnectWalletButton />;
   }
   ```

2. **Handle Connection Errors**:
   ```javascript
   const handleConnect = async () => {
     try {
       await connect();
     } catch (error) {
       console.error('Connection failed:', error);
       // Show user-friendly error message
     }
   };
   ```

3. **Auto-reconnect**:
   ```javascript
   useEffect(() => {
     if (wallet && !connected) {
       wallet.connect().catch(() => {
         // Silent fail for auto-reconnect
       });
     }
   }, [wallet, connected]);
   ```

## Build and Deployment Errors

### Error: "Module not found"

**Error Message**:
```bash
Module not found: Error: Can't resolve 'crypto' in '/app/src'
```

**Cause**: Node.js modules not available in browser environment.

**Resolution Steps**:

1. **Add Webpack Polyfills**:
   ```javascript
   // In craco.config.js
   module.exports = {
     webpack: {
       configure: (webpackConfig) => {
         webpackConfig.resolve.fallback = {
           crypto: require.resolve('crypto-browserify'),
           stream: require.resolve('stream-browserify'),
           buffer: require.resolve('buffer'),
         };
         return webpackConfig;
       },
     },
   };
   ```

2. **Install Polyfill Packages**:
   ```bash
   npm install crypto-browserify stream-browserify buffer
   ```

3. **Use Browser-Compatible Alternatives**:
   ```javascript
   // Instead of Node.js crypto
   import { webcrypto } from 'crypto';
   
   // Use Web Crypto API
   const crypto = window.crypto || window.msCrypto;
   ```

### Error: "Docker build failed"

**Error Message**:
```bash
ERROR [frontend 6/6] RUN npm run build
npm ERR! code ELIFECYCLE
```

**Cause**: Build process fails due to various reasons (memory, dependencies, etc.).

**Resolution Steps**:

1. **Increase Docker Memory**:
   ```dockerfile
   # In Dockerfile
   ENV NODE_OPTIONS="--max-old-space-size=4096"
   ```

2. **Use Multi-stage Build**:
   ```dockerfile
   # Build stage
   FROM node:16-alpine AS builder
   WORKDIR /app
   COPY package*.json ./
   RUN npm ci --only=production
   
   # Production stage
   FROM node:16-alpine
   WORKDIR /app
   COPY --from=builder /app/node_modules ./node_modules
   ```

3. **Clear Docker Cache**:
   ```bash
   docker system prune -a
   docker build --no-cache -t dublin-treasure-hunt .
   ```

## Network and Connectivity Errors

### Error: "Connection timeout"

**Error Message**:
```javascript
Error: timeout of 10000ms exceeded
```

**Cause**: Network request takes too long to complete.

**Resolution Steps**:

1. **Increase Timeout**:
   ```javascript
   const apiClient = axios.create({
     timeout: 30000, // 30 seconds
     baseURL: process.env.REACT_APP_API_URL,
   });
   ```

2. **Add Retry Logic**:
   ```javascript
   const retryRequest = async (fn, retries = 3) => {
     try {
       return await fn();
     } catch (error) {
       if (retries > 0 && error.code === 'ECONNABORTED') {
         await new Promise(resolve => setTimeout(resolve, 1000));
         return retryRequest(fn, retries - 1);
       }
       throw error;
     }
   };
   ```

3. **Check Network Conditions**:
   ```javascript
   // Check if online
   if (!navigator.onLine) {
     throw new Error('No internet connection');
   }
   
   // Monitor connection
   window.addEventListener('online', handleOnline);
   window.addEventListener('offline', handleOffline);
   ```

### Error: "SSL certificate error"

**Error Message**:
```bash
Error: certificate verify failed: unable to get local issuer certificate
```

**Cause**: SSL certificate issues in production deployment.

**Resolution Steps**:

1. **Check Certificate Validity**:
   ```bash
   openssl s_client -connect your-domain.com:443 -servername your-domain.com
   ```

2. **Update Certificate Chain**:
   ```bash
   # Ensure full certificate chain is included
   cat domain.crt intermediate.crt root.crt > fullchain.crt
   ```

3. **Disable SSL Verification (Development Only)**:
   ```bash
   # NOT for production
   export NODE_TLS_REJECT_UNAUTHORIZED=0
   ```

4. **Use Let's Encrypt**:
   ```bash
   certbot --nginx -d your-domain.com
   ```

## Error Logging and Monitoring

### Setting Up Error Tracking

1. **Backend Error Logging**:
   ```python
   import logging
   
   logging.basicConfig(
       level=logging.INFO,
       format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
       handlers=[
           logging.FileHandler('app.log'),
           logging.StreamHandler()
       ]
   )
   ```

2. **Frontend Error Boundary**:
   ```javascript
   class ErrorBoundary extends React.Component {
     constructor(props) {
       super(props);
       this.state = { hasError: false };
     }
   
     static getDerivedStateFromError(error) {
       return { hasError: true };
     }
   
     componentDidCatch(error, errorInfo) {
       console.error('Error caught by boundary:', error, errorInfo);
       // Send to error reporting service
     }
   
     render() {
       if (this.state.hasError) {
         return <h1>Something went wrong.</h1>;
       }
       return this.props.children;
     }
   }
   ```

3. **API Error Handling**:
   ```javascript
   const handleApiError = (error) => {
     const errorInfo = {
       message: error.message,
       stack: error.stack,
       url: window.location.href,
       timestamp: new Date().toISOString(),
       userAgent: navigator.userAgent,
     };
     
     // Log to console
     console.error('API Error:', errorInfo);
     
     // Send to monitoring service
     // analytics.track('api_error', errorInfo);
   };
   ```

## Prevention Strategies

### Code Quality

1. **Use TypeScript** for better type safety
2. **Implement proper error boundaries** in React
3. **Add comprehensive input validation** on both frontend and backend
4. **Use proper HTTP status codes** in API responses
5. **Implement graceful degradation** for optional features

### Testing

1. **Unit tests** for critical functions
2. **Integration tests** for API endpoints
3. **End-to-end tests** for user workflows
4. **Error scenario testing** for failure cases

### Monitoring

1. **Health check endpoints** for service monitoring
2. **Performance monitoring** for slow operations
3. **Error rate tracking** for quality metrics
4. **User feedback collection** for UX issues

---

This error resolution guide should help you quickly identify and fix common issues. For errors not covered here, please check the [Common Issues](./common-issues.md) guide or reach out to the community for support.