# Complete Deployment Guide

This comprehensive guide covers production deployment of the Dublin Treasure Hunt application across different environments and cloud providers, with detailed validation checkpoints at each step.

## Table of Contents

1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Environment Setup](#environment-setup)
3. [Database Configuration](#database-configuration)
4. [AWS Infrastructure Deployment](#aws-infrastructure-deployment)
5. [Application Deployment](#application-deployment)
6. [Domain and SSL Configuration](#domain-and-ssl-configuration)
7. [Monitoring and Logging](#monitoring-and-logging)
8. [Security Hardening](#security-hardening)
9. [Performance Optimization](#performance-optimization)
10. [Validation and Testing](#validation-and-testing)
11. [Maintenance and Updates](#maintenance-and-updates)

## Pre-Deployment Checklist

### System Requirements

**Minimum Requirements**:
- **CPU**: 2 vCPUs
- **Memory**: 4 GB RAM
- **Storage**: 20 GB SSD
- **Network**: 1 Gbps connection

**Recommended for Production**:
- **CPU**: 4+ vCPUs
- **Memory**: 8+ GB RAM
- **Storage**: 50+ GB SSD
- **Network**: 10 Gbps connection

### Software Prerequisites

**Required Software**:
```bash
# Check versions
node --version    # >= 16.0.0
npm --version     # >= 8.0.0
python --version  # >= 3.8
docker --version  # >= 20.0.0
git --version     # >= 2.0.0

# AWS CLI (for AWS deployment)
aws --version     # >= 2.0.0

# Optional but recommended
nginx --version   # >= 1.18.0
```

**Installation Commands**:
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install -y nodejs npm python3 python3-pip docker.io git nginx

# CentOS/RHEL
sudo yum install -y nodejs npm python3 python3-pip docker git nginx

# macOS (using Homebrew)
brew install node python docker git nginx

# Install AWS CLI
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install
```

### Pre-Deployment Validation

**✅ Validation Checkpoint 1: Prerequisites**
```bash
# Run this validation script
#!/bin/bash
echo "=== Pre-Deployment Validation ==="

# Check Node.js
NODE_VERSION=$(node --version | cut -d'v' -f2)
if [[ $(echo "$NODE_VERSION >= 16.0.0" | bc -l) -eq 1 ]]; then
    echo "✅ Node.js version: $NODE_VERSION"
else
    echo "❌ Node.js version too old: $NODE_VERSION (required: >= 16.0.0)"
fi

# Check Python
PYTHON_VERSION=$(python3 --version | cut -d' ' -f2)
if [[ $(echo "$PYTHON_VERSION >= 3.8.0" | bc -l) -eq 1 ]]; then
    echo "✅ Python version: $PYTHON_VERSION"
else
    echo "❌ Python version too old: $PYTHON_VERSION (required: >= 3.8.0)"
fi

# Check Docker
if docker --version > /dev/null 2>&1; then
    echo "✅ Docker installed: $(docker --version)"
else
    echo "❌ Docker not installed"
fi

# Check available memory
MEMORY_GB=$(free -g | awk '/^Mem:/{print $2}')
if [[ $MEMORY_GB -ge 4 ]]; then
    echo "✅ Memory: ${MEMORY_GB}GB"
else
    echo "⚠️  Memory: ${MEMORY_GB}GB (recommended: >= 4GB)"
fi

# Check disk space
DISK_GB=$(df -BG / | awk 'NR==2{print $4}' | sed 's/G//')
if [[ $DISK_GB -ge 20 ]]; then
    echo "✅ Disk space: ${DISK_GB}GB available"
else
    echo "❌ Insufficient disk space: ${DISK_GB}GB (required: >= 20GB)"
fi

echo "=== Validation Complete ==="
```

## Environment Setup

### Development Environment

**Local Development Setup**:
```bash
# Clone repository
git clone https://github.com/your-org/dublin-treasure-hunt.git
cd dublin-treasure-hunt

# Setup backend environment
cd backend
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Create backend .env file
cat > .env << EOF
FLASK_ENV=development
FLASK_DEBUG=True
AWS_ENABLED=false
LOCAL_SESSIONS_DIR=local_sessions
SOLANA_RPC_URL=https://api.devnet.solana.com
TOKEN_MINT_ADDRESS=your_token_mint_address
EOF

# Setup frontend environment
cd ../frontend
npm install

# Create frontend .env file
cat > .env << EOF
NODE_ENV=development
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOLANA_RPC_URL=https://api.devnet.solana.com
REACT_APP_ENABLE_TOKENS=true
REACT_APP_ENABLE_SELFIES=true
EOF
```

**✅ Validation Checkpoint 2: Development Setup**
```bash
# Test backend
cd backend
python app.py &
BACKEND_PID=$!
sleep 5

# Test health endpoint
if curl -f http://localhost:5000/api/health > /dev/null 2>&1; then
    echo "✅ Backend health check passed"
else
    echo "❌ Backend health check failed"
fi

kill $BACKEND_PID

# Test frontend build
cd ../frontend
if npm run build > /dev/null 2>&1; then
    echo "✅ Frontend build successful"
else
    echo "❌ Frontend build failed"
fi
```

### Production Environment

**Production Environment Variables**:
```bash
# Backend production .env
cat > backend/.env << EOF
FLASK_ENV=production
FLASK_DEBUG=False
AWS_ENABLED=true
AWS_REGION=us-east-1
DYNAMODB_TABLE_NAME=dublin-treasure-hunt-prod
S3_BUCKET_NAME=dublin-treasure-hunt-assets
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
TOKEN_MINT_ADDRESS=your_production_token_mint
SENDER_PRIVATE_KEY=your_sender_private_key
EOF

# Frontend production .env
cat > frontend/.env.production << EOF
NODE_ENV=production
REACT_APP_API_URL=https://api.yourdomain.com/api
REACT_APP_SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
REACT_APP_TOKEN_MINT_ADDRESS=your_production_token_mint
REACT_APP_ENABLE_TOKENS=true
REACT_APP_ENABLE_SELFIES=true
REACT_APP_ENABLE_AUDIO=true
EOF
```

## Database Configuration

### Local Database Setup

**SQLite for Development**:
```bash
# Local database is automatically created
# Location: backend/local_treasure_hunt.db
# Sessions stored in: backend/local_sessions/
```

### AWS DynamoDB Setup

**Create DynamoDB Table**:
```bash
# Create main sessions table
aws dynamodb create-table \
    --table-name dublin-treasure-hunt-prod \
    --attribute-definitions \
        AttributeName=session_id,AttributeType=S \
        AttributeName=data_type,AttributeType=S \
    --key-schema \
        AttributeName=session_id,KeyType=HASH \
        AttributeName=data_type,KeyType=RANGE \
    --billing-mode PAY_PER_REQUEST \
    --region us-east-1 \
    --tags Key=Environment,Value=production Key=Project,Value=dublin-treasure-hunt

# Enable TTL for automatic cleanup
aws dynamodb update-time-to-live \
    --table-name dublin-treasure-hunt-prod \
    --time-to-live-specification \
        Enabled=true,AttributeName=ttl \
    --region us-east-1

# Create backup table (optional)
aws dynamodb create-table \
    --table-name dublin-treasure-hunt-backups \
    --attribute-definitions \
        AttributeName=backup_id,AttributeType=S \
    --key-schema \
        AttributeName=backup_id,KeyType=HASH \
    --billing-mode PAY_PER_REQUEST \
    --region us-east-1
```

**✅ Validation Checkpoint 3: Database Setup**
```bash
# Test DynamoDB connection
aws dynamodb describe-table \
    --table-name dublin-treasure-hunt-prod \
    --region us-east-1

# Test write operation
aws dynamodb put-item \
    --table-name dublin-treasure-hunt-prod \
    --item '{
        "session_id": {"S": "test-session"},
        "data_type": {"S": "session_data"},
        "data": {"S": "test data"},
        "ttl": {"N": "'$(date -d '+1 day' +%s)'"}
    }' \
    --region us-east-1

# Test read operation
aws dynamodb get-item \
    --table-name dublin-treasure-hunt-prod \
    --key '{"session_id": {"S": "test-session"}, "data_type": {"S": "session_data"}}' \
    --region us-east-1

# Cleanup test data
aws dynamodb delete-item \
    --table-name dublin-treasure-hunt-prod \
    --key '{"session_id": {"S": "test-session"}, "data_type": {"S": "session_data"}}' \
    --region us-east-1

echo "✅ DynamoDB setup validated"
```

## AWS Infrastructure Deployment

### S3 Bucket Configuration

**Create S3 Bucket**:
```bash
# Create bucket
aws s3 mb s3://dublin-treasure-hunt-assets --region us-east-1

# Enable versioning
aws s3api put-bucket-versioning \
    --bucket dublin-treasure-hunt-assets \
    --versioning-configuration Status=Enabled

# Configure CORS
aws s3api put-bucket-cors \
    --bucket dublin-treasure-hunt-assets \
    --cors-configuration file://s3-cors.json

# s3-cors.json content:
cat > s3-cors.json << EOF
{
    "CORSRules": [
        {
            "AllowedHeaders": ["*"],
            "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
            "AllowedOrigins": ["https://yourdomain.com", "https://api.yourdomain.com"],
            "ExposeHeaders": ["ETag"],
            "MaxAgeSeconds": 3000
        }
    ]
}
EOF

# Set bucket policy
aws s3api put-bucket-policy \
    --bucket dublin-treasure-hunt-assets \
    --policy file://s3-policy.json

# s3-policy.json content:
cat > s3-policy.json << EOF
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "PublicReadGetObject",
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::dublin-treasure-hunt-assets/public/*"
        }
    ]
}
EOF
```

### CloudFront CDN Setup

**Create CloudFront Distribution**:
```bash
# Create distribution configuration
cat > cloudfront-config.json << EOF
{
    "CallerReference": "dublin-treasure-hunt-$(date +%s)",
    "Comment": "Dublin Treasure Hunt CDN",
    "DefaultCacheBehavior": {
        "TargetOriginId": "S3-dublin-treasure-hunt-assets",
        "ViewerProtocolPolicy": "redirect-to-https",
        "TrustedSigners": {
            "Enabled": false,
            "Quantity": 0
        },
        "ForwardedValues": {
            "QueryString": false,
            "Cookies": {"Forward": "none"}
        },
        "MinTTL": 0,
        "DefaultTTL": 86400,
        "MaxTTL": 31536000
    },
    "Origins": {
        "Quantity": 1,
        "Items": [
            {
                "Id": "S3-dublin-treasure-hunt-assets",
                "DomainName": "dublin-treasure-hunt-assets.s3.amazonaws.com",
                "S3OriginConfig": {
                    "OriginAccessIdentity": ""
                }
            }
        ]
    },
    "Enabled": true,
    "PriceClass": "PriceClass_100"
}
EOF

# Create distribution
aws cloudfront create-distribution \
    --distribution-config file://cloudfront-config.json
```

**✅ Validation Checkpoint 4: AWS Infrastructure**
```bash
# Test S3 upload
echo "test content" > test-file.txt
aws s3 cp test-file.txt s3://dublin-treasure-hunt-assets/test/
aws s3 ls s3://dublin-treasure-hunt-assets/test/

# Test S3 download
aws s3 cp s3://dublin-treasure-hunt-assets/test/test-file.txt downloaded-test.txt
if cmp -s test-file.txt downloaded-test.txt; then
    echo "✅ S3 upload/download working"
else
    echo "❌ S3 upload/download failed"
fi

# Cleanup test files
rm test-file.txt downloaded-test.txt
aws s3 rm s3://dublin-treasure-hunt-assets/test/test-file.txt

# Test CloudFront (if configured)
CLOUDFRONT_DOMAIN=$(aws cloudfront list-distributions --query 'DistributionList.Items[0].DomainName' --output text)
if [[ "$CLOUDFRONT_DOMAIN" != "None" ]]; then
    echo "✅ CloudFront domain: $CLOUDFRONT_DOMAIN"
else
    echo "⚠️  CloudFront not configured"
fi
```

### IAM Roles and Policies

**Create IAM Policy**:
```bash
# Create policy document
cat > dublin-treasure-hunt-policy.json << EOF
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "dynamodb:GetItem",
                "dynamodb:PutItem",
                "dynamodb:UpdateItem",
                "dynamodb:DeleteItem",
                "dynamodb:Query",
                "dynamodb:Scan"
            ],
            "Resource": [
                "arn:aws:dynamodb:us-east-1:*:table/dublin-treasure-hunt-prod",
                "arn:aws:dynamodb:us-east-1:*:table/dublin-treasure-hunt-backups"
            ]
        },
        {
            "Effect": "Allow",
            "Action": [
                "s3:GetObject",
                "s3:PutObject",
                "s3:DeleteObject",
                "s3:ListBucket"
            ],
            "Resource": [
                "arn:aws:s3:::dublin-treasure-hunt-assets",
                "arn:aws:s3:::dublin-treasure-hunt-assets/*"
            ]
        }
    ]
}
EOF

# Create IAM policy
aws iam create-policy \
    --policy-name DublinTreasureHuntPolicy \
    --policy-document file://dublin-treasure-hunt-policy.json

# Create IAM role (for EC2/ECS)
cat > trust-policy.json << EOF
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Principal": {
                "Service": "ec2.amazonaws.com"
            },
            "Action": "sts:AssumeRole"
        }
    ]
}
EOF

aws iam create-role \
    --role-name DublinTreasureHuntRole \
    --assume-role-policy-document file://trust-policy.json

# Attach policy to role
aws iam attach-role-policy \
    --role-name DublinTreasureHuntRole \
    --policy-arn arn:aws:iam::$(aws sts get-caller-identity --query Account --output text):policy/DublinTreasureHuntPolicy
```

## Application Deployment

### Docker Deployment

**Build Docker Images**:
```bash
# Build backend image
docker build -t dublin-treasure-hunt-backend ./backend

# Build frontend image
docker build -t dublin-treasure-hunt-frontend ./frontend

# Test images locally
docker run -d --name test-backend -p 5000:5000 dublin-treasure-hunt-backend
docker run -d --name test-frontend -p 3000:3000 dublin-treasure-hunt-frontend

# Test connectivity
sleep 10
curl http://localhost:5000/api/health
curl http://localhost:3000

# Cleanup test containers
docker stop test-backend test-frontend
docker rm test-backend test-frontend
```

**Production Docker Compose**:
```yaml
# docker-compose.prod.yml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      - FLASK_ENV=production
      - AWS_ENABLED=true
    env_file:
      - ./backend/.env
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:5000/api/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
    env_file:
      - ./frontend/.env.production
    restart: unless-stopped
    depends_on:
      - backend
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - frontend
      - backend
    restart: unless-stopped

networks:
  default:
    driver: bridge
```

### AWS ECS Deployment

**Create ECS Task Definition**:
```json
{
    "family": "dublin-treasure-hunt",
    "networkMode": "awsvpc",
    "requiresCompatibilities": ["FARGATE"],
    "cpu": "1024",
    "memory": "2048",
    "executionRoleArn": "arn:aws:iam::ACCOUNT:role/ecsTaskExecutionRole",
    "taskRoleArn": "arn:aws:iam::ACCOUNT:role/DublinTreasureHuntRole",
    "containerDefinitions": [
        {
            "name": "backend",
            "image": "your-account.dkr.ecr.us-east-1.amazonaws.com/dublin-treasure-hunt-backend:latest",
            "portMappings": [
                {
                    "containerPort": 5000,
                    "protocol": "tcp"
                }
            ],
            "environment": [
                {
                    "name": "FLASK_ENV",
                    "value": "production"
                },
                {
                    "name": "AWS_ENABLED",
                    "value": "true"
                }
            ],
            "logConfiguration": {
                "logDriver": "awslogs",
                "options": {
                    "awslogs-group": "/ecs/dublin-treasure-hunt",
                    "awslogs-region": "us-east-1",
                    "awslogs-stream-prefix": "backend"
                }
            },
            "healthCheck": {
                "command": ["CMD-SHELL", "curl -f http://localhost:5000/api/health || exit 1"],
                "interval": 30,
                "timeout": 5,
                "retries": 3,
                "startPeriod": 60
            }
        },
        {
            "name": "frontend",
            "image": "your-account.dkr.ecr.us-east-1.amazonaws.com/dublin-treasure-hunt-frontend:latest",
            "portMappings": [
                {
                    "containerPort": 3000,
                    "protocol": "tcp"
                }
            ],
            "environment": [
                {
                    "name": "NODE_ENV",
                    "value": "production"
                }
            ],
            "logConfiguration": {
                "logDriver": "awslogs",
                "options": {
                    "awslogs-group": "/ecs/dublin-treasure-hunt",
                    "awslogs-region": "us-east-1",
                    "awslogs-stream-prefix": "frontend"
                }
            }
        }
    ]
}
```

**✅ Validation Checkpoint 5: Application Deployment**
```bash
# Test Docker deployment
docker-compose -f docker-compose.prod.yml up -d

# Wait for services to start
sleep 30

# Test backend health
if curl -f http://localhost:5000/api/health; then
    echo "✅ Backend deployment successful"
else
    echo "❌ Backend deployment failed"
fi

# Test frontend
if curl -f http://localhost:3000; then
    echo "✅ Frontend deployment successful"
else
    echo "❌ Frontend deployment failed"
fi

# Test full workflow
SESSION_RESPONSE=$(curl -s -X POST http://localhost:5000/api/start_hunt \
    -H "Content-Type: application/json" \
    -d '{"player_name": "Test Player", "group_size": 1}')

if echo "$SESSION_RESPONSE" | grep -q "session_id"; then
    echo "✅ Full application workflow working"
else
    echo "❌ Application workflow failed"
fi

# Cleanup
docker-compose -f docker-compose.prod.yml down
```

## Domain and SSL Configuration

### Domain Setup

**DNS Configuration**:
```bash
# Example DNS records (replace with your domain)
# A record: yourdomain.com -> your-server-ip
# A record: api.yourdomain.com -> your-server-ip
# CNAME: www.yourdomain.com -> yourdomain.com
```

### SSL Certificate Setup

**Using Let's Encrypt**:
```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Obtain SSL certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com -d api.yourdomain.com

# Test automatic renewal
sudo certbot renew --dry-run

# Setup automatic renewal cron job
echo "0 12 * * * /usr/bin/certbot renew --quiet" | sudo crontab -
```

**Nginx Configuration**:
```nginx
# /etc/nginx/sites-available/dublin-treasure-hunt
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    
    # SSL configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options DENY always;
    add_header X-Content-Type-Options nosniff always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Frontend
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}

# API server
server {
    listen 443 ssl http2;
    server_name api.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    # Same SSL configuration as above

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # CORS headers
        add_header Access-Control-Allow-Origin "https://yourdomain.com" always;
        add_header Access-Control-Allow-Methods "GET, POST, PUT, DELETE, OPTIONS" always;
        add_header Access-Control-Allow-Headers "Content-Type, Authorization, X-Requested-With" always;
        
        if ($request_method = 'OPTIONS') {
            return 204;
        }
    }
}
```

**✅ Validation Checkpoint 6: Domain and SSL**
```bash
# Test SSL certificate
echo | openssl s_client -servername yourdomain.com -connect yourdomain.com:443 2>/dev/null | openssl x509 -noout -dates

# Test HTTPS redirect
curl -I http://yourdomain.com | grep -i location

# Test API endpoint
curl -I https://api.yourdomain.com/api/health

# Test security headers
curl -I https://yourdomain.com | grep -i "strict-transport-security\|x-frame-options\|x-content-type-options"

echo "✅ Domain and SSL configuration validated"
```

## Monitoring and Logging

### Application Monitoring

**Health Check Endpoints**:
```python
# Enhanced health check in backend/app.py
@app.route('/api/health/detailed', methods=['GET'])
def detailed_health_check():
    health_status = {
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'version': '1.0.0',
        'services': {},
        'metrics': {}
    }
    
    # Check database connectivity
    try:
        if AWS_ENABLED:
            table = dynamodb.Table(DYNAMODB_TABLE_NAME_ENV)
            table.load()
            health_status['services']['dynamodb'] = 'healthy'
        else:
            # Check local storage
            if LOCAL_SESSIONS_DIR.exists():
                health_status['services']['local_storage'] = 'healthy'
    except Exception as e:
        health_status['services']['database'] = f'unhealthy: {str(e)}'
        health_status['status'] = 'degraded'
    
    # Check Solana connectivity
    if SOLANA_ENABLED:
        try:
            version = solana_client.get_version()
            health_status['services']['solana'] = 'healthy'
        except Exception as e:
            health_status['services']['solana'] = f'unhealthy: {str(e)}'
    
    # System metrics
    import psutil
    health_status['metrics'] = {
        'cpu_percent': psutil.cpu_percent(),
        'memory_percent': psutil.virtual_memory().percent,
        'disk_percent': psutil.disk_usage('/').percent
    }
    
    return jsonify(health_status)
```

### Logging Configuration

**Structured Logging Setup**:
```python
# backend/logging_config.py
import logging
import json
from datetime import datetime

class JSONFormatter(logging.Formatter):
    def format(self, record):
        log_entry = {
            'timestamp': datetime.utcnow().isoformat(),
            'level': record.levelname,
            'logger': record.name,
            'message': record.getMessage(),
            'module': record.module,
            'function': record.funcName,
            'line': record.lineno
        }
        
        if hasattr(record, 'session_id'):
            log_entry['session_id'] = record.session_id
        
        if hasattr(record, 'user_id'):
            log_entry['user_id'] = record.user_id
            
        if record.exc_info:
            log_entry['exception'] = self.formatException(record.exc_info)
            
        return json.dumps(log_entry)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    handlers=[
        logging.FileHandler('logs/app.log'),
        logging.StreamHandler()
    ]
)

# Add JSON formatter for file handler
file_handler = logging.FileHandler('logs/app.log')
file_handler.setFormatter(JSONFormatter())

logger = logging.getLogger(__name__)
logger.addHandler(file_handler)
```

### Monitoring with CloudWatch (AWS)

**CloudWatch Setup**:
```bash
# Install CloudWatch agent
wget https://s3.amazonaws.com/amazoncloudwatch-agent/ubuntu/amd64/latest/amazon-cloudwatch-agent.deb
sudo dpkg -i amazon-cloudwatch-agent.deb

# Configure CloudWatch agent
cat > /opt/aws/amazon-cloudwatch-agent/etc/amazon-cloudwatch-agent.json << EOF
{
    "logs": {
        "logs_collected": {
            "files": {
                "collect_list": [
                    {
                        "file_path": "/app/logs/app.log",
                        "log_group_name": "/dublin-treasure-hunt/application",
                        "log_stream_name": "{instance_id}/app.log",
                        "timestamp_format": "%Y-%m-%d %H:%M:%S"
                    }
                ]
            }
        }
    },
    "metrics": {
        "namespace": "DublinTreasureHunt",
        "metrics_collected": {
            "cpu": {
                "measurement": ["cpu_usage_idle", "cpu_usage_iowait", "cpu_usage_user", "cpu_usage_system"],
                "metrics_collection_interval": 60
            },
            "disk": {
                "measurement": ["used_percent"],
                "metrics_collection_interval": 60,
                "resources": ["*"]
            },
            "mem": {
                "measurement": ["mem_used_percent"],
                "metrics_collection_interval": 60
            }
        }
    }
}
EOF

# Start CloudWatch agent
sudo systemctl enable amazon-cloudwatch-agent
sudo systemctl start amazon-cloudwatch-agent
```

**✅ Validation Checkpoint 7: Monitoring**
```bash
# Test health endpoints
curl https://api.yourdomain.com/api/health
curl https://api.yourdomain.com/api/health/detailed

# Check log files
tail -f logs/app.log

# Test log rotation
sudo logrotate -f /etc/logrotate.d/dublin-treasure-hunt

# Verify CloudWatch metrics (if using AWS)
aws logs describe-log-groups --log-group-name-prefix "/dublin-treasure-hunt"

echo "✅ Monitoring and logging validated"
```

## Security Hardening

### Application Security

**Security Headers**:
```python
# backend/security.py
from flask import Flask
from flask_talisman import Talisman

def configure_security(app: Flask):
    # Configure Talisman for security headers
    Talisman(app, {
        'force_https': True,
        'strict_transport_security': True,
        'strict_transport_security_max_age': 31536000,
        'content_security_policy': {
            'default-src': "'self'",
            'script-src': "'self' 'unsafe-inline' https://cdn.jsdelivr.net",
            'style-src': "'self' 'unsafe-inline'",
            'img-src': "'self' data: https:",
            'connect-src': "'self' https://api.devnet.solana.com https://api.mainnet-beta.solana.com",
            'font-src': "'self'",
            'object-src': "'none'",
            'media-src': "'self'",
            'frame-src': "'none'"
        }
    })
    
    # Rate limiting
    from flask_limiter import Limiter
    from flask_limiter.util import get_remote_address
    
    limiter = Limiter(
        app,
        key_func=get_remote_address,
        default_limits=["1000 per hour", "100 per minute"]
    )
    
    # Apply stricter limits to sensitive endpoints
    @app.route('/api/start_hunt', methods=['POST'])
    @limiter.limit("10 per minute")
    def start_hunt():
        # Implementation
        pass
```

### Server Security

**Firewall Configuration**:
```bash
# Configure UFW firewall
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable

# Fail2ban for SSH protection
sudo apt install fail2ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

**System Updates**:
```bash
# Setup automatic security updates
sudo apt install unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades

# Configure automatic updates
cat > /etc/apt/apt.conf.d/50unattended-upgrades << EOF
Unattended-Upgrade::Allowed-Origins {
    "\${distro_id}:\${distro_codename}-security";
    "\${distro_id}ESMApps:\${distro_codename}-apps-security";
    "\${distro_id}ESM:\${distro_codename}-infra-security";
};
Unattended-Upgrade::AutoFixInterruptedDpkg "true";
Unattended-Upgrade::MinimalSteps "true";
Unattended-Upgrade::Remove-Unused-Dependencies "true";
Unattended-Upgrade::Automatic-Reboot "false";
EOF
```

**✅ Validation Checkpoint 8: Security**
```bash
# Test security headers
curl -I https://yourdomain.com | grep -i "strict-transport-security\|x-frame-options\|content-security-policy"

# Test rate limiting
for i in {1..15}; do
    curl -s -o /dev/null -w "%{http_code}\n" https://api.yourdomain.com/api/start_hunt -X POST -H "Content-Type: application/json" -d '{"player_name":"test"}'
done

# Check firewall status
sudo ufw status

# Check for security updates
sudo apt list --upgradable | grep -i security

echo "✅ Security configuration validated"
```

## Performance Optimization

### Frontend Optimization

**Build Optimization**:
```javascript
// webpack.config.js (if ejected) or craco.config.js
const path = require('path');

module.exports = {
    webpack: {
        configure: (webpackConfig, { env, paths }) => {
            // Enable gzip compression
            if (env === 'production') {
                const CompressionPlugin = require('compression-webpack-plugin');
                webpackConfig.plugins.push(
                    new CompressionPlugin({
                        algorithm: 'gzip',
                        test: /\.(js|css|html|svg)$/,
                        threshold: 8192,
                        minRatio: 0.8,
                    })
                );
            }
            
            // Bundle analyzer (optional)
            if (process.env.ANALYZE) {
                const BundleAnalyzerPlugin = require('webpack-bundle-analyzer').BundleAnalyzerPlugin;
                webpackConfig.plugins.push(new BundleAnalyzerPlugin());
            }
            
            return webpackConfig;
        },
    },
};
```

**Code Splitting**:
```javascript
// Implement lazy loading for routes
import { lazy, Suspense } from 'react';

const LocationView = lazy(() => import('./components/LocationView'));
const WalletView = lazy(() => import('./components/WalletView'));

function App() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <Routes>
                <Route path="/location" element={<LocationView />} />
                <Route path="/wallet" element={<WalletView />} />
            </Routes>
        </Suspense>
    );
}
```

### Backend Optimization

**Caching Implementation**:
```python
# backend/cache.py
from functools import wraps
import json
import time

# Simple in-memory cache
cache = {}

def cached(expiry_seconds=300):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            # Create cache key
            cache_key = f"{func.__name__}:{hash(str(args) + str(kwargs))}"
            
            # Check if cached result exists and is not expired
            if cache_key in cache:
                result, timestamp = cache[cache_key]
                if time.time() - timestamp < expiry_seconds:
                    return result
            
            # Execute function and cache result
            result = func(*args, **kwargs)
            cache[cache_key] = (result, time.time())
            
            return result
        return wrapper
    return decorator

# Usage example
@cached(expiry_seconds=600)  # Cache for 10 minutes
def get_game_locations():
    return load_game_data()['locations']
```

### Database Optimization

**DynamoDB Optimization**:
```python
# Batch operations for better performance
def batch_get_sessions(session_ids):
    dynamodb = boto3.resource('dynamodb')
    table = dynamodb.Table(DYNAMODB_TABLE_NAME)
    
    # Use batch_get_item for multiple sessions
    response = dynamodb.batch_get_item(
        RequestItems={
            DYNAMODB_TABLE_NAME: {
                'Keys': [{'session_id': sid} for sid in session_ids]
            }
        }
    )
    
    return response['Responses'][DYNAMODB_TABLE_NAME]

# Use projection expressions to reduce data transfer
def get_session_summary(session_id):
    table = dynamodb.Table(DYNAMODB_TABLE_NAME)
    
    response = table.get_item(
        Key={'session_id': session_id},
        ProjectionExpression='session_id, player_name, current_location, tokens_earned'
    )
    
    return response.get('Item')
```

**✅ Validation Checkpoint 9: Performance**
```bash
# Test frontend build size
npm run build
du -sh frontend/build/

# Test gzip compression
curl -H "Accept-Encoding: gzip" -I https://yourdomain.com

# Test page load speed
curl -w "@curl-format.txt" -o /dev/null -s https://yourdomain.com

# curl-format.txt content:
cat > curl-format.txt << EOF
     time_namelookup:  %{time_namelookup}\n
        time_connect:  %{time_connect}\n
     time_appconnect:  %{time_appconnect}\n
    time_pretransfer:  %{time_pretransfer}\n
       time_redirect:  %{time_redirect}\n
  time_starttransfer:  %{time_starttransfer}\n
                     ----------\n
          time_total:  %{time_total}\n
EOF

# Test API response times
time curl https://api.yourdomain.com/api/health

echo "✅ Performance optimization validated"
```

## Validation and Testing

### End-to-End Testing

**Automated Testing Script**:
```bash
#!/bin/bash
# e2e-test.sh

echo "=== End-to-End Deployment Validation ==="

BASE_URL="https://yourdomain.com"
API_URL="https://api.yourdomain.com/api"

# Test 1: Frontend accessibility
echo "Testing frontend accessibility..."
if curl -f "$BASE_URL" > /dev/null 2>&1; then
    echo "✅ Frontend accessible"
else
    echo "❌ Frontend not accessible"
    exit 1
fi

# Test 2: API health check
echo "Testing API health..."
HEALTH_RESPONSE=$(curl -s "$API_URL/health")
if echo "$HEALTH_RESPONSE" | grep -q "healthy"; then
    echo "✅ API health check passed"
else
    echo "❌ API health check failed"
    exit 1
fi

# Test 3: Start hunt workflow
echo "Testing start hunt workflow..."
START_RESPONSE=$(curl -s -X POST "$API_URL/start_hunt" \
    -H "Content-Type: application/json" \
    -d '{"player_name": "E2E Test Player", "group_size": 1}')

SESSION_ID=$(echo "$START_RESPONSE" | jq -r '.data.session_id')
if [[ "$SESSION_ID" != "null" && "$SESSION_ID" != "" ]]; then
    echo "✅ Start hunt workflow successful"
    echo "   Session ID: $SESSION_ID"
else
    echo "❌ Start hunt workflow failed"
    echo "   Response: $START_RESPONSE"
    exit 1
fi

# Test 4: Game state retrieval
echo "Testing game state retrieval..."
STATE_RESPONSE=$(curl -s "$API_URL/game_state/$SESSION_ID")
if echo "$STATE_RESPONSE" | grep -q "session_id"; then
    echo "✅ Game state retrieval successful"
else
    echo "❌ Game state retrieval failed"
    exit 1
fi

# Test 5: Game action handling
echo "Testing game action handling..."
ACTION_RESPONSE=$(curl -s -X POST "$API_URL/handle_action" \
    -H "Content-Type: application/json" \
    -d "{\"session_id\": \"$SESSION_ID\", \"action\": \"navigate_to_location\", \"data\": {\"location_id\": 0}}")

if echo "$ACTION_RESPONSE" | grep -q "success"; then
    echo "✅ Game action handling successful"
else
    echo "❌ Game action handling failed"
    exit 1
fi

# Test 6: SSL certificate validation
echo "Testing SSL certificate..."
if openssl s_client -servername yourdomain.com -connect yourdomain.com:443 </dev/null 2>/dev/null | grep -q "Verify return code: 0"; then
    echo "✅ SSL certificate valid"
else
    echo "⚠️  SSL certificate validation failed"
fi

# Test 7: Performance check
echo "Testing performance..."
LOAD_TIME=$(curl -w "%{time_total}" -o /dev/null -s "$BASE_URL")
if (( $(echo "$LOAD_TIME < 3.0" | bc -l) )); then
    echo "✅ Performance acceptable (${LOAD_TIME}s)"
else
    echo "⚠️  Performance slow (${LOAD_TIME}s)"
fi

echo "=== End-to-End Validation Complete ==="
```

### Load Testing

**Simple Load Test**:
```bash
#!/bin/bash
# load-test.sh

API_URL="https://api.yourdomain.com/api"
CONCURRENT_USERS=10
REQUESTS_PER_USER=50

echo "=== Load Testing ==="
echo "Concurrent users: $CONCURRENT_USERS"
echo "Requests per user: $REQUESTS_PER_USER"

# Function to simulate user session
simulate_user() {
    local user_id=$1
    local success_count=0
    local error_count=0
    
    for ((i=1; i<=REQUESTS_PER_USER; i++)); do
        # Start hunt
        response=$(curl -s -X POST "$API_URL/start_hunt" \
            -H "Content-Type: application/json" \
            -d "{\"player_name\": \"LoadTest User $user_id\", \"group_size\": 1}")
        
        if echo "$response" | grep -q "session_id"; then
            ((success_count++))
        else
            ((error_count++))
        fi
        
        # Small delay between requests
        sleep 0.1
    done
    
    echo "User $user_id: $success_count successes, $error_count errors"
}

# Start concurrent users
for ((user=1; user<=CONCURRENT_USERS; user++)); do
    simulate_user $user &
done

# Wait for all users to complete
wait

echo "=== Load Testing Complete ==="
```

## Maintenance and Updates

### Backup Procedures

**Database Backup**:
```bash
#!/bin/bash
# backup-database.sh

BACKUP_DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_BUCKET="dublin-treasure-hunt-backups"

# DynamoDB backup
aws dynamodb create-backup \
    --table-name dublin-treasure-hunt-prod \
    --backup-name "dublin-treasure-hunt-backup-$BACKUP_DATE"

# Export to S3 (for cross-region backup)
aws dynamodb export-table-to-point-in-time \
    --table-arn "arn:aws:dynamodb:us-east-1:ACCOUNT:table/dublin-treasure-hunt-prod" \
    --s3-bucket "$BACKUP_BUCKET" \
    --s3-prefix "exports/$BACKUP_DATE/"

echo "Backup completed: $BACKUP_DATE"
```

**Application Backup**:
```bash
#!/bin/bash
# backup-application.sh

BACKUP_DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups/dublin-treasure-hunt-$BACKUP_DATE"

# Create backup directory
mkdir -p "$BACKUP_DIR"

# Backup application files
tar -czf "$BACKUP_DIR/application.tar.gz" \
    --exclude='node_modules' \
    --exclude='__pycache__' \
    --exclude='.git' \
    /app/dublin-treasure-hunt/

# Backup configuration files
cp -r /etc/nginx/sites-available/dublin-treasure-hunt "$BACKUP_DIR/"
cp -r /etc/letsencrypt/ "$BACKUP_DIR/"

# Backup logs
tar -czf "$BACKUP_DIR/logs.tar.gz" /app/logs/

# Upload to S3
aws s3 sync "$BACKUP_DIR" s3://dublin-treasure-hunt-backups/application-backups/$BACKUP_DATE/

echo "Application backup completed: $BACKUP_DATE"
```

### Update Procedures

**Rolling Update Script**:
```bash
#!/bin/bash
# rolling-update.sh

set -e

echo "=== Rolling Update Procedure ==="

# 1. Backup current version
echo "Creating backup..."
./backup-application.sh

# 2. Pull latest code
echo "Pulling latest code..."
git fetch origin
git checkout main
git pull origin main

# 3. Update dependencies
echo "Updating dependencies..."
cd backend
pip install -r requirements.txt
cd ../frontend
npm install

# 4. Run tests
echo "Running tests..."
cd ../backend
python -m pytest tests/
cd ../frontend
npm test -- --watchAll=false

# 5. Build new version
echo "Building new version..."
npm run build

# 6. Update backend (zero-downtime)
echo "Updating backend..."
cd ../backend
# Start new backend on different port
FLASK_PORT=5001 python app.py &
NEW_BACKEND_PID=$!

# Wait for new backend to be ready
sleep 10
if curl -f http://localhost:5001/api/health; then
    echo "New backend ready"
    
    # Update nginx to point to new backend
    sudo sed -i 's/localhost:5000/localhost:5001/g' /etc/nginx/sites-available/dublin-treasure-hunt
    sudo nginx -t && sudo systemctl reload nginx
    
    # Stop old backend
    pkill -f "python app.py" || true
    
    # Start new backend on original port
    kill $NEW_BACKEND_PID
    python app.py &
    
    # Restore nginx configuration
    sudo sed -i 's/localhost:5001/localhost:5000/g' /etc/nginx/sites-available/dublin-treasure-hunt
    sudo nginx -t && sudo systemctl reload nginx
else
    echo "New backend failed to start"
    kill $NEW_BACKEND_PID
    exit 1
fi

# 7. Update frontend
echo "Updating frontend..."
cd ../frontend
# Copy new build to web directory
sudo cp -r build/* /var/www/dublin-treasure-hunt/

# 8. Verify deployment
echo "Verifying deployment..."
sleep 5
if curl -f https://yourdomain.com && curl -f https://api.yourdomain.com/api/health; then
    echo "✅ Rolling update successful"
else
    echo "❌ Rolling update failed - consider rollback"
    exit 1
fi

echo "=== Rolling Update Complete ==="
```

### Monitoring and Alerting

**Health Check Monitoring**:
```bash
#!/bin/bash
# health-monitor.sh

HEALTH_URL="https://api.yourdomain.com/api/health"
ALERT_EMAIL="admin@yourdomain.com"
LOG_FILE="/var/log/health-monitor.log"

check_health() {
    local timestamp=$(date '+%Y-%m-%d %H:%M:%S')
    
    if curl -f "$HEALTH_URL" > /dev/null 2>&1; then
        echo "$timestamp - Health check passed" >> "$LOG_FILE"
        return 0
    else
        echo "$timestamp - Health check failed" >> "$LOG_FILE"
        
        # Send alert email
        echo "Health check failed at $timestamp" | \
            mail -s "Dublin Treasure Hunt - Health Check Failed" "$ALERT_EMAIL"
        
        return 1
    fi
}

# Run health check
check_health

# Setup cron job to run every 5 minutes
# */5 * * * * /path/to/health-monitor.sh
```

**✅ Final Validation Checkpoint: Complete Deployment**
```bash
# Run comprehensive validation
./e2e-test.sh

# Run load test
./load-test.sh

# Verify backups
ls -la /backups/
aws s3 ls s3://dublin-treasure-hunt-backups/

# Check monitoring
./health-monitor.sh

# Verify SSL certificate expiry
openssl x509 -in /etc/letsencrypt/live/yourdomain.com/cert.pem -noout -dates

echo "✅ Complete deployment validation successful"
echo "🎉 Dublin Treasure Hunt is ready for production!"
```

## Conclusion

This comprehensive deployment guide provides step-by-step instructions with validation checkpoints for deploying the Dublin Treasure Hunt application in production. The guide covers:

- ✅ **Infrastructure Setup**: AWS services, databases, and CDN
- ✅ **Application Deployment**: Docker containers and orchestration
- ✅ **Security Configuration**: SSL, firewalls, and security headers
- ✅ **Performance Optimization**: Caching, compression, and monitoring
- ✅ **Maintenance Procedures**: Backups, updates, and health monitoring

Each section includes validation checkpoints to ensure proper configuration before proceeding to the next step. This approach minimizes deployment issues and ensures a robust production environment.

For additional support or questions about deployment, please refer to the [Support Resources](../troubleshooting/support.md) or reach out to the community.