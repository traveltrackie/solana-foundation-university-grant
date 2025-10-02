# AWS Infrastructure for Student Orientation Treasure Hunt

This directory contains the AWS infrastructure configuration for the TU Dublin Tallaght Student Orientation Treasure Hunt application, implementing S3 and CloudFront for optimized asset delivery.

## Overview

The infrastructure provides:
- **S3 Bucket**: Secure storage for selfies, game assets, and advertisements
- **CloudFront CDN**: Global content delivery network for fast asset loading
- **IAM Roles**: Secure access control for backend services and developers
- **Lifecycle Management**: Cost optimization through automated storage transitions
- **Security Policies**: Least-privilege access and encryption at rest

## Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Frontend      │    │   CloudFront     │    │   S3 Bucket     │
│   Application   │───▶│   Distribution   │───▶│   Assets        │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                                │                        │
                                │                        │
                       ┌──────────────────┐    ┌─────────────────┐
                       │   Backend API    │    │   IAM Roles     │
                       │   (Flask)        │───▶│   & Policies    │
                       └──────────────────┘    └─────────────────┘
```

## File Structure

```
infrastructure/
├── aws-s3-cloudfront.yml          # CloudFormation template
├── terraform/
│   └── main.tf                     # Terraform configuration
├── deploy-aws-infrastructure.sh    # Bash deployment script
├── Deploy-AWSInfrastructure.ps1   # PowerShell deployment script
├── upload-game-assets.py          # Asset upload utility
├── manage-s3-lifecycle.py         # Lifecycle management
├── validate-iam-policies.py       # Security validation
├── verify-deployment.py           # Deployment verification
└── README.md                      # This file
```

## Quick Start

### Prerequisites

1. **AWS CLI** installed and configured
   ```bash
   aws configure
   ```

2. **Required permissions** for your AWS user:
   - CloudFormation full access
   - S3 full access
   - CloudFront full access
   - IAM full access

3. **Environment variables** (optional):
   ```bash
   export AWS_REGION=eu-west-1
   export PROJECT_NAME=tudublin-treasure-hunt
   export ENVIRONMENT=dev
   ```

### Deployment Options

#### Option 1: CloudFormation (Recommended)

**Linux/macOS:**
```bash
cd infrastructure
./deploy-aws-infrastructure.sh
```

**Windows:**
```powershell
cd infrastructure
.\Deploy-AWSInfrastructure.ps1
```

#### Option 2: Terraform

```bash
cd infrastructure/terraform
terraform init
terraform plan
terraform apply
```

### Verification

After deployment, verify everything is working:

```bash
python3 verify-deployment.py
```

## S3 Bucket Structure

The S3 bucket is organized with the following folder structure:

```
s3://tudublin-treasure-hunt-assets-dev/
├── selfies/                    # User-uploaded selfies
│   ├── session1_20241201_abc123.jpg
│   └── session2_20241201_def456.jpg
├── game-assets/               # Game images and resources
│   ├── character-intro-bg.jpg
│   ├── location-student-union.jpg
│   └── treasure-map-bg.jpg
└── advertisements/            # Advertisement images
    ├── student-union-services.jpg
    ├── health-services.jpg
    └── sports-facilities.jpg
```

## Lifecycle Management

Automated lifecycle policies optimize storage costs:

| Folder | Transition to IA | Transition to Glacier | Expiration |
|--------|------------------|----------------------|------------|
| `selfies/` | 30 days | 90 days | 365 days |
| `game-assets/` | 90 days | Never | Never |
| `advertisements/` | 60 days | Never | Never |

### Managing Lifecycle Policies

```bash
# View current lifecycle configuration
python3 manage-s3-lifecycle.py show

# Apply optimized lifecycle rules
python3 manage-s3-lifecycle.py apply

# Analyze storage usage and costs
python3 manage-s3-lifecycle.py analyze
```

## Asset Management

### Uploading Game Assets

```bash
# Create and upload sample assets
python3 upload-game-assets.py --create-samples

# Upload from existing directory
python3 upload-game-assets.py --assets-dir /path/to/assets

# Skip CloudFront invalidation
python3 upload-game-assets.py --create-samples --no-invalidation
```

### Asset URLs

Assets are accessible via CloudFront for optimal performance:

```
# CloudFront URL (recommended)
https://d1234567890.cloudfront.net/game-assets/character-intro-bg.jpg

# Direct S3 URL (fallback)
https://tudublin-treasure-hunt-assets-dev.s3.eu-west-1.amazonaws.com/game-assets/character-intro-bg.jpg
```

## Security Configuration

### IAM Roles

**Backend Role** (`tudublin-treasure-hunt-backend-role-dev`):
- Read access to all assets
- Write access only to `selfies/` folder
- CloudFront invalidation permissions
- CloudWatch Logs access

**Developer User** (`tudublin-treasure-hunt-developer-dev`):
- Full S3 bucket access (development only)
- CloudFront invalidation permissions

### Security Validation

```bash
# Validate all security configurations
python3 validate-iam-policies.py

# Validate specific component
python3 validate-iam-policies.py --component backend
python3 validate-iam-policies.py --component s3

# Generate security report
python3 validate-iam-policies.py --output security-report.json
```

## CloudFront Configuration

### Cache Behaviors

| Path Pattern | Cache Duration | Compression | Use Case |
|-------------|----------------|-------------|----------|
| `game-assets/*` | 1 year | Yes | Static game images |
| `advertisements/*` | 1 day | Yes | Dynamic ad content |
| `selfies/*` | No cache | No | Private user content |

### Invalidation

Invalidate CloudFront cache after uploading new assets:

```bash
# Automatic invalidation during asset upload
python3 upload-game-assets.py --create-samples

# Manual invalidation
aws cloudfront create-invalidation \
  --distribution-id E1234567890 \
  --paths "/game-assets/*" "/advertisements/*"
```

## Environment Configuration

After deployment, the scripts generate environment configuration:

**backend/.env.aws:**
```bash
# AWS Infrastructure Configuration
S3_BUCKET_NAME=tudublin-treasure-hunt-assets-dev
AWS_REGION=eu-west-1
CLOUDFRONT_DOMAIN_NAME=d1234567890.cloudfront.net
CLOUDFRONT_DISTRIBUTION_URL=https://d1234567890.cloudfront.net
BACKEND_ROLE_ARN=arn:aws:iam::123456789012:role/tudublin-treasure-hunt-backend-role-dev
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
AWS_ENABLED=true
```

## Cost Optimization

### Storage Classes

- **Standard**: Active assets (first 30-90 days)
- **Standard-IA**: Infrequently accessed assets (30% cost reduction)
- **Glacier**: Long-term archival (80% cost reduction)

### Estimated Monthly Costs (1000 users)

| Component | Usage | Cost (USD) |
|-----------|-------|------------|
| S3 Standard | 10GB game assets | $0.23 |
| S3 Standard-IA | 5GB old selfies | $0.06 |
| CloudFront | 100GB transfer | $8.50 |
| **Total** | | **~$9/month** |

## Monitoring and Maintenance

### CloudWatch Metrics

Monitor key metrics:
- S3 bucket size and object count
- CloudFront cache hit ratio
- Request rates and error rates

### Maintenance Tasks

```bash
# Weekly: Analyze storage usage
python3 manage-s3-lifecycle.py analyze

# Monthly: Validate security configuration
python3 validate-iam-policies.py

# After updates: Verify deployment
python3 verify-deployment.py
```

## Troubleshooting

### Common Issues

**1. CloudFormation Stack Creation Failed**
```bash
# Check stack events
aws cloudformation describe-stack-events --stack-name tudublin-treasure-hunt-infrastructure

# Delete failed stack
aws cloudformation delete-stack --stack-name tudublin-treasure-hunt-infrastructure
```

**2. CloudFront Access Denied**
```bash
# Verify bucket policy allows CloudFront access
aws s3api get-bucket-policy --bucket tudublin-treasure-hunt-assets-dev

# Check Origin Access Control configuration
python3 validate-iam-policies.py --component cloudfront
```

**3. Asset Upload Fails**
```bash
# Check IAM permissions
python3 validate-iam-policies.py --component backend

# Verify AWS credentials
aws sts get-caller-identity
```

**4. High CloudFront Costs**
```bash
# Analyze cache hit ratio
aws cloudfront get-distribution-config --id E1234567890

# Review cache behaviors and TTL settings
python3 verify-deployment.py --test performance
```

### Support

For infrastructure issues:
1. Check AWS CloudFormation console for stack status
2. Review CloudWatch logs for error details
3. Run verification scripts to identify specific issues
4. Consult AWS documentation for service-specific troubleshooting

## Development vs Production

### Development Environment
- Single region deployment (eu-west-1)
- Relaxed CORS policies for localhost
- Developer IAM user with full access
- Shorter lifecycle transitions for testing

### Production Environment
- Multi-region CloudFront distribution
- Strict CORS policies for production domains
- Service roles only (no user access keys)
- Optimized lifecycle policies for cost efficiency

## Next Steps

After successful deployment:

1. **Update Backend Configuration**: Copy generated `.env.aws` to your backend
2. **Upload Game Assets**: Use the asset upload script to populate content
3. **Test Integration**: Verify frontend can access assets via CloudFront
4. **Monitor Performance**: Set up CloudWatch dashboards and alarms
5. **Plan Scaling**: Consider multi-region deployment for global users

---

For questions or issues, refer to the AWS documentation or create an issue in the project repository.