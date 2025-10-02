#!/usr/bin/env python3
"""
AWS Diagnostic Script for Production Environment
Helps diagnose AWS connectivity issues in the Dublin Scavenger Hunt application
"""

import os
import sys
import boto3
from dotenv import load_dotenv
from botocore.exceptions import ClientError, NoCredentialsError
import json
from datetime import datetime

def diagnose_aws():
    """Diagnose AWS configuration and connectivity"""
    
    print("🔍 AWS Production Diagnostic")
    print("=" * 60)
    print(f"Timestamp: {datetime.now().isoformat()}")
    print()
    
    # Load environment variables
    load_dotenv()
    
    # Get configuration
    aws_enabled_env = os.getenv('AWS_ENABLED', 'false').lower() == 'true'
    aws_region = os.getenv('AWS_REGION')
    dynamodb_table = os.getenv('DYNAMODB_TABLE_NAME')
    s3_bucket = os.getenv('S3_BUCKET_NAME')
    aws_access_key = os.getenv('AWS_ACCESS_KEY_ID')
    aws_secret_key = os.getenv('AWS_SECRET_ACCESS_KEY')
    
    print("📋 Configuration Check")
    print("-" * 30)
    print(f"AWS_ENABLED: {aws_enabled_env}")
    print(f"AWS_REGION: {aws_region or 'NOT SET'}")
    print(f"DYNAMODB_TABLE_NAME: {dynamodb_table or 'NOT SET'}")
    print(f"S3_BUCKET_NAME: {s3_bucket or 'NOT SET'}")
    print(f"AWS_ACCESS_KEY_ID: {'SET' if aws_access_key else 'NOT SET'}")
    print(f"AWS_SECRET_ACCESS_KEY: {'SET' if aws_secret_key else 'NOT SET'}")
    print()
    
    if not aws_enabled_env:
        print("❌ AWS is disabled (AWS_ENABLED=false)")
        print("   Set AWS_ENABLED=true to enable AWS services")
        return False
    
    # Check required configuration
    missing_config = []
    if not aws_region:
        missing_config.append('AWS_REGION')
    if not dynamodb_table:
        missing_config.append('DYNAMODB_TABLE_NAME')
    if not s3_bucket:
        missing_config.append('S3_BUCKET_NAME')
    
    if missing_config:
        print(f"❌ Missing required configuration: {', '.join(missing_config)}")
        return False
    
    print("✅ Configuration looks good")
    print()
    
    # Check credential sources
    print("🔑 Credential Source Analysis")
    print("-" * 30)
    
    if aws_access_key and aws_secret_key:
        print("📝 Using explicit credentials from environment variables")
        credential_source = "explicit"
    else:
        print("🔄 Using AWS default credential chain")
        print("   Checking potential sources:")
        
        # Check various credential sources
        sources_checked = []
        
        # Environment variables (different names)
        if os.getenv('AWS_ACCESS_KEY_ID') or os.getenv('AWS_SECRET_ACCESS_KEY'):
            sources_checked.append("✓ Environment variables")
        else:
            sources_checked.append("✗ Environment variables")
        
        # AWS credentials file
        aws_creds_file = os.path.expanduser('~/.aws/credentials')
        if os.path.exists(aws_creds_file):
            sources_checked.append("✓ ~/.aws/credentials file")
        else:
            sources_checked.append("✗ ~/.aws/credentials file")
        
        # AWS config file
        aws_config_file = os.path.expanduser('~/.aws/config')
        if os.path.exists(aws_config_file):
            sources_checked.append("✓ ~/.aws/config file")
        else:
            sources_checked.append("✗ ~/.aws/config file")
        
        # Instance metadata (for EC2)
        sources_checked.append("? Instance metadata (EC2/ECS/Lambda)")
        
        for source in sources_checked:
            print(f"   {source}")
        
        credential_source = "default_chain"
    
    print()
    
    # Test AWS connectivity
    print("🌐 AWS Connectivity Test")
    print("-" * 30)
    
    try:
        # Initialize session
        if credential_source == "explicit":
            session = boto3.Session(
                aws_access_key_id=aws_access_key,
                aws_secret_access_key=aws_secret_key,
                region_name=aws_region
            )
        else:
            session = boto3.Session(region_name=aws_region)
        
        # Get caller identity to verify credentials
        sts_client = session.client('sts')
        identity = sts_client.get_caller_identity()
        print(f"✅ AWS credentials are valid")
        print(f"   Account: {identity.get('Account', 'Unknown')}")
        print(f"   User/Role: {identity.get('Arn', 'Unknown')}")
        print()
        
    except NoCredentialsError:
        print("❌ No AWS credentials found")
        print("   Solutions:")
        print("   1. Set AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY in .env")
        print("   2. Configure AWS CLI: aws configure")
        print("   3. Use IAM roles (for EC2/ECS/Lambda)")
        return False
    except ClientError as e:
        print(f"❌ AWS credential error: {e.response['Error']['Code']}")
        print(f"   Message: {e.response['Error']['Message']}")
        return False
    except Exception as e:
        print(f"❌ Unexpected error: {str(e)}")
        return False
    
    # Test DynamoDB
    print("🗄️  DynamoDB Test")
    print("-" * 30)
    try:
        dynamodb = session.resource('dynamodb')
        table = dynamodb.Table(dynamodb_table)
        table.load()
        
        print(f"✅ DynamoDB table '{dynamodb_table}' is accessible")
        print(f"   Status: {table.table_status}")
        print(f"   Item count: {table.item_count}")
        
        # Test a simple scan operation
        response = table.scan(Limit=1)
        print(f"   Scan test: ✅ Success (found {response['Count']} items)")
        
    except ClientError as e:
        error_code = e.response['Error']['Code']
        if error_code == 'ResourceNotFoundException':
            print(f"❌ DynamoDB table '{dynamodb_table}' does not exist")
        elif error_code == 'AccessDeniedException':
            print(f"❌ Access denied to DynamoDB table '{dynamodb_table}'")
        else:
            print(f"❌ DynamoDB error: {error_code} - {e.response['Error']['Message']}")
        return False
    except Exception as e:
        print(f"❌ DynamoDB connection failed: {str(e)}")
        return False
    
    print()
    
    # Test S3
    print("🪣 S3 Test")
    print("-" * 30)
    try:
        s3_client = session.client('s3')
        
        # Test bucket access
        s3_client.head_bucket(Bucket=s3_bucket)
        print(f"✅ S3 bucket '{s3_bucket}' is accessible")
        
        # Test list objects
        response = s3_client.list_objects_v2(Bucket=s3_bucket, MaxKeys=5)
        object_count = response.get('KeyCount', 0)
        print(f"   Object count (first 5): {object_count}")
        
        if object_count > 0:
            print("   Recent objects:")
            for obj in response.get('Contents', []):
                print(f"     - {obj['Key']} ({obj['Size']} bytes)")
        
        # Test write permissions
        test_key = f'diagnostic/test_{int(datetime.now().timestamp())}.txt'
        test_content = f"Diagnostic test at {datetime.now().isoformat()}"
        
        s3_client.put_object(
            Bucket=s3_bucket,
            Key=test_key,
            Body=test_content.encode('utf-8'),
            ContentType='text/plain'
        )
        print(f"   Write test: ✅ Success")
        
        # Clean up test file
        s3_client.delete_object(Bucket=s3_bucket, Key=test_key)
        print(f"   Cleanup test: ✅ Success")
        
    except ClientError as e:
        error_code = e.response['Error']['Code']
        if error_code == 'NoSuchBucket':
            print(f"❌ S3 bucket '{s3_bucket}' does not exist")
        elif error_code == 'AccessDenied':
            print(f"❌ Access denied to S3 bucket '{s3_bucket}'")
        else:
            print(f"❌ S3 error: {error_code} - {e.response['Error']['Message']}")
        return False
    except Exception as e:
        print(f"❌ S3 connection failed: {str(e)}")
        return False
    
    print()
    print("🎉 All AWS services are working correctly!")
    print()
    print("📊 Summary")
    print("-" * 30)
    print(f"✅ Configuration: Valid")
    print(f"✅ Credentials: Working ({credential_source})")
    print(f"✅ DynamoDB: Connected to {dynamodb_table}")
    print(f"✅ S3: Connected to {s3_bucket}")
    print()
    print("🚀 Your application should now be able to save data to AWS!")
    
    return True

if __name__ == "__main__":
    success = diagnose_aws()
    if not success:
        print("\n💡 Troubleshooting Tips:")
        print("1. Check your AWS credentials are correctly set")
        print("2. Verify the DynamoDB table and S3 bucket exist")
        print("3. Ensure your IAM user/role has the required permissions")
        print("4. Check the AWS region matches your resources")
        sys.exit(1)
    else:
        print("\n✨ Everything looks good! Your AWS integration should be working.")