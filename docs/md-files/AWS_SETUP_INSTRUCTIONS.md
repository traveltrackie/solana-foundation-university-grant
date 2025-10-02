# AWS Setup Instructions for Dublin Scavenger Hunt

## Current Issue
AWS services are disabled in your application. Nothing is being saved to DynamoDB or S3 because:

1. `AWS_ENABLED=false` in backend/.env
2. AWS credentials are placeholder values
3. AWS resources may not exist

## Step-by-Step Fix

### 1. AWS Account Setup
Ensure you have:
- AWS account with appropriate permissions
- AWS CLI installed and configured
- Access to create DynamoDB tables and S3 buckets

### 2. Create AWS Resources

#### Create DynamoDB Table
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
    --region eu-west-1
```

#### Enable TTL on DynamoDB Table
```bash
aws dynamodb update-time-to-live \
    --table-name dublin-scavenger-hunt-dynamodb \
    --time-to-live-specification \
        Enabled=true,AttributeName=ttl \
    --region eu-west-1
```

#### Create S3 Bucket
```bash
aws s3 mb s3://dublin-scavenger-hunt --region eu-west-1

# Enable versioning
aws s3api put-bucket-versioning \
    --bucket dublin-scavenger-hunt \
    --versioning-configuration Status=Enabled
```

### 3. Get AWS Credentials

#### Option A: Use AWS CLI to get credentials
```bash
aws configure list
aws sts get-caller-identity
```

#### Option B: Create IAM User (Recommended for development)
1. Go to AWS Console → IAM → Users
2. Create new user: `dublin-scavenger-hunt-app`
3. Attach policy with these permissions:

```json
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
                "dynamodb:Scan",
                "dynamodb:Query"
            ],
            "Resource": "arn:aws:dynamodb:eu-west-1:*:table/dublin-scavenger-hunt-dynamodb"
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
                "arn:aws:s3:::dublin-scavenger-hunt",
                "arn:aws:s3:::dublin-scavenger-hunt/*"
            ]
        }
    ]
}
```

4. Generate Access Key and Secret Key

### 4. Update Environment Configuration

Update `backend/.env` with your real AWS credentials:

```env
# AWS Configuration
AWS_ENABLED=true
AWS_REGION=eu-west-1
DYNAMODB_TABLE_NAME=dublin-scavenger-hunt-dynamodb
S3_BUCKET_NAME=dublin-scavenger-hunt
AWS_ACCESS_KEY_ID=AKIA...your_actual_key_here
AWS_SECRET_ACCESS_KEY=your_actual_secret_key_here
```

### 5. Test the Setup

#### Test AWS Connection
```bash
# From your backend directory
python -c "
import boto3
import os
from dotenv import load_dotenv

load_dotenv()

# Test DynamoDB
dynamodb = boto3.resource('dynamodb', region_name=os.getenv('AWS_REGION'))
table = dynamodb.Table(os.getenv('DYNAMODB_TABLE_NAME'))
print('DynamoDB table status:', table.table_status)

# Test S3
s3 = boto3.client('s3', region_name=os.getenv('AWS_REGION'))
response = s3.list_objects_v2(Bucket=os.getenv('S3_BUCKET_NAME'), MaxKeys=1)
print('S3 bucket accessible:', 'Contents' in response or 'KeyCount' in response)
"
```

#### Test Application Endpoints
```bash
# Start your backend
python backend/app.py

# Test health endpoint
curl http://localhost:5000/api/health

# Should show aws_enabled: true
```

### 6. Verify Data is Being Saved

#### Check DynamoDB
```bash
aws dynamodb scan \
    --table-name dublin-scavenger-hunt-dynamodb \
    --region eu-west-1 \
    --max-items 5
```

#### Check S3
```bash
aws s3 ls s3://dublin-scavenger-hunt/ --recursive
```

## Alternative: Local Development Mode

If you don't want to use AWS for development, the app will automatically fall back to local file storage when AWS is disabled. This is already working in your current setup.

To keep using local storage:
1. Keep `AWS_ENABLED=false` in backend/.env
2. Data will be saved to `backend/local_sessions/` directory
3. Selfies will be saved to `backend/local_sessions/selfies/`

## Troubleshooting

### Common Issues:

1. **"AWS credentials not found"**
   - Check AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY in .env
   - Verify credentials are not commented out

2. **"Table does not exist"**
   - Run the DynamoDB create-table command
   - Check table name matches DYNAMODB_TABLE_NAME in .env

3. **"Access Denied"**
   - Verify IAM permissions
   - Check AWS region matches

4. **"Bucket does not exist"**
   - Run the S3 create bucket command
   - Check bucket name matches S3_BUCKET_NAME in .env

### Debug Mode
Add this to your backend/.env for more detailed AWS logging:
```env
FLASK_DEBUG=True
```

## Security Notes

- Never commit real AWS credentials to version control
- Use environment variables or AWS IAM roles in production
- Consider using AWS Secrets Manager for production deployments
- Regularly rotate access keys