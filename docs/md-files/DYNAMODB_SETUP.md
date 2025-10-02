# DynamoDB Session Management Setup

## Table Structure

The application uses a single DynamoDB table with a composite primary key to store both session metadata and game state data.

### Table Configuration

**Table Name**: `dublin-scavenger-hunt-dynamodb` (configurable via environment variable)

**Primary Key**:
- Partition Key: `session_id` (String)
- Sort Key: `data_type` (String)

**TTL Configuration**:
- TTL Attribute: `ttl`
- Enables automatic cleanup of expired records

### Data Types

#### 1. Session Metadata (`data_type = "metadata"`)

```json
{
  "session_id": "1703123456_uuid-string",
  "data_type": "metadata",
  "metadata": "{\"session_id\":\"...\",\"created_at\":1703123456,\"last_accessed\":1703123456,\"status\":\"active\",\"version\":\"1.0\",\"client_info\":{\"user_agent\":\"...\",\"ip_address\":\"...\"}}",
  "created_at": 1703123456,
  "last_accessed": 1703123456,
  "ttl": 1705715456
}
```

#### 2. Game State (`data_type = "game_state"`)

```json
{
  "session_id": "1703123456_uuid-string", 
  "data_type": "game_state",
  "game_state": "{\"current_step\":\"character_intro\",\"current_location_index\":0,\"tokens_earned\":0,\"completed_locations\":[],\"team_name\":\"\",\"group_size\":1,\"game_started\":false,\"token_transactions\":[]}",
  "last_updated": 1703123456,
  "ttl": 1703728256,
  "version": "1.0"
}
```

## AWS CLI Setup Commands

### 1. Create DynamoDB Table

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

### 2. Enable TTL

```bash
aws dynamodb update-time-to-live \
    --table-name dublin-scavenger-hunt-dynamodb \
    --time-to-live-specification \
        Enabled=true,AttributeName=ttl \
    --region eu-west-1
```

### 3. Create S3 Bucket for Backups

```bash
aws s3 mb s3://dublin-scavenger-hunt --region eu-west-1

# Enable versioning for backup protection
aws s3api put-bucket-versioning \
    --bucket dublin-scavenger-hunt \
    --versioning-configuration Status=Enabled
```

## Environment Variables

Add these to your `.env` file:

```env
# AWS Configuration
AWS_ENABLED=true
AWS_REGION=eu-west-1
DYNAMODB_TABLE_NAME=dublin-scavenger-hunt-dynamodb
S3_BUCKET_NAME=dublin-scavenger-hunt
AWS_ACCESS_KEY_ID=your_access_key_here
AWS_SECRET_ACCESS_KEY=your_secret_key_here
```

## Data Retention Policies

### Automatic Cleanup (TTL)
- **Session Metadata**: 30 days TTL
- **Game State**: 7 days TTL
- DynamoDB automatically deletes expired items

### Manual Cleanup
- Scheduled cleanup runs every 6 hours
- Removes sessions older than 30 days
- Accessible via `/api/admin/sessions/cleanup`

### Backup Strategy
- Daily backups at 2:00 AM
- Backups stored in S3 with versioning
- Accessible via `/api/admin/sessions/backup`

## API Endpoints

### Session Management

#### Create Session
```http
POST /api/session/create
```

#### Validate Session
```http
GET /api/session/{session_id}/validate
```

#### Get Session Info
```http
GET /api/session/{session_id}/info
```

### Admin Endpoints

#### Session Statistics
```http
GET /api/admin/sessions/stats
```

#### List Sessions
```http
GET /api/admin/sessions/list?limit=50&last_key=...
```

#### Manual Cleanup
```http
POST /api/admin/sessions/cleanup
```

#### Create Backup
```http
POST /api/admin/sessions/backup
```

#### Restore from Backup
```http
POST /api/admin/sessions/restore
Content-Type: application/json

{
  "backup_key": "backups/sessions/backup_1703123456.json"
}
```

## Monitoring and Alerts

### CloudWatch Metrics to Monitor
- `ConsumedReadCapacityUnits`
- `ConsumedWriteCapacityUnits`
- `ItemCount`
- `TableSizeBytes`

### Recommended Alarms
- High read/write capacity consumption
- Table size growth rate
- Failed backup operations

## Security Considerations

### IAM Policy for Application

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
                "s3:DeleteObject"
            ],
            "Resource": "arn:aws:s3:::dublin-scavenger-hunt/*"
        }
    ]
}
```

### Production Security
- Use IAM roles instead of access keys
- Enable VPC endpoints for DynamoDB
- Encrypt data at rest and in transit
- Implement proper authentication for admin endpoints
- Use AWS Secrets Manager for sensitive configuration

## Disaster Recovery Procedures

### 1. Point-in-Time Recovery
DynamoDB provides point-in-time recovery for up to 35 days:

```bash
aws dynamodb restore-table-to-point-in-time \
    --source-table-name dublin-scavenger-hunt-dynamodb \
    --target-table-name dublin-scavenger-hunt-dynamodb-restored \
    --restore-date-time 2023-12-01T10:00:00.000Z \
    --region eu-west-1
```

### 2. Backup Restoration
Use the restore API endpoint with a backup key from S3.

### 3. Cross-Region Replication
For high availability, consider setting up DynamoDB Global Tables.

## Performance Optimization

### Query Patterns
- Use composite keys for efficient queries
- Leverage TTL for automatic cleanup
- Use pagination for large result sets

### Cost Optimization
- Use on-demand billing for variable workloads
- Monitor and optimize read/write patterns
- Implement efficient backup retention policies

## Troubleshooting

### Common Issues

1. **Session Not Found**
   - Check TTL expiration
   - Verify session ID format
   - Check AWS credentials

2. **High Latency**
   - Monitor DynamoDB metrics
   - Check network connectivity
   - Consider read replicas

3. **Backup Failures**
   - Verify S3 permissions
   - Check bucket policies
   - Monitor CloudWatch logs