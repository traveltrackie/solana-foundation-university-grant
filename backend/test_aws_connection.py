#!/usr/bin/env python3
"""
AWS Connection Test Script
Tests DynamoDB and S3 connectivity for the Dublin Scavenger Hunt application
"""

import os
import sys
import boto3
from dotenv import load_dotenv
from botocore.exceptions import ClientError, NoCredentialsError
import json

def test_aws_connection():
    """Test AWS DynamoDB and S3 connectivity"""
    
    # Load environment variables
    load_dotenv()
    
    # Get configuration
    aws_region = os.getenv('AWS_REGION')
    dynamodb_table = os.getenv('DYNAMODB_TABLE_NAME')
    s3_bucket = os.getenv('S3_BUCKET_NAME')
    aws_access_key = os.getenv('AWS_ACCESS_KEY_ID')
    aws_secret_key = os.getenv('AWS_SECRET_ACCESS_KEY')
    aws_enabled = os.getenv('AWS_ENABLED', 'false').lower() == 'true'
    
    print("🔍 AWS Configuration Test")
    print("=" * 50)
    
    # Check configuration
    print(f"AWS_ENABLED: {aws_enabled}")
    print(f"AWS_REGION: {aws_region}")
    print(f"DYNAMODB_TABLE_NAME: {dynamodb_table}")
    print(f"S3_BUCKET_NAME: {s3_bucket}")
    print(f"AWS_ACCESS_KEY_ID: {'✓ Set' if aws_access_key else '✗ Missing'}")
    print(f"AWS_SECRET_ACCESS_KEY: {'✓ Set' if aws_secret_key else '✗ Missing'}")
    print()
    
    if not aws_enabled:
        print("❌ AWS is disabled (AWS_ENABLED=false)")
        print("   Set AWS_ENABLED=true in backend/.env to enable AWS services")
        return False
    
    # Check required configuration
    missing_config = []
    if not aws_region:
        missing_config.append('AWS_REGION')
    if not dynamodb_table:
        missing_config.append('DYNAMODB_TABLE_NAME')
    if not s3_bucket:
        missing_config.append('S3_BUCKET_NAME')
    if not aws_access_key:
        missing_config.append('AWS_ACCESS_KEY_ID')
    if not aws_secret_key:
        missing_config.append('AWS_SECRET_ACCESS_KEY')
    
    if missing_config:
        print(f"❌ Missing required configuration: {', '.join(missing_config)}")
        return False
    
    try:
        # Test DynamoDB
        print("🔄 Testing DynamoDB connection...")
        dynamodb = boto3.resource('dynamodb', region_name=aws_region)
        table = dynamodb.Table(dynamodb_table)
        
        # Try to load table metadata
        table.load()
        print(f"✅ DynamoDB table '{dynamodb_table}' is accessible")
        print(f"   Table status: {table.table_status}")
        print(f"   Item count: {table.item_count}")
        
        # Test a simple operation
        try:
            response = table.scan(Limit=1)
            print(f"   Scan test: ✅ Success")
        except Exception as e:
            print(f"   Scan test: ⚠️  Warning - {str(e)}")
        
    except ClientError as e:
        error_code = e.response['Error']['Code']
        if error_code == 'ResourceNotFoundException':
            print(f"❌ DynamoDB table '{dynamodb_table}' does not exist")
            print("   Run: aws dynamodb create-table ... (see AWS_SETUP_INSTRUCTIONS.md)")
        else:
            print(f"❌ DynamoDB error: {error_code} - {e.response['Error']['Message']}")
        return False
    except NoCredentialsError:
        print("❌ AWS credentials not found or invalid")
        return False
    except Exception as e:
        print(f"❌ DynamoDB connection failed: {str(e)}")
        return False
    
    try:
        # Test S3
        print("\n🔄 Testing S3 connection...")
        s3_client = boto3.client('s3', region_name=aws_region)
        
        # Test bucket access
        response = s3_client.head_bucket(Bucket=s3_bucket)
        print(f"✅ S3 bucket '{s3_bucket}' is accessible")
        
        # Test list objects
        try:
            response = s3_client.list_objects_v2(Bucket=s3_bucket, MaxKeys=1)
            object_count = response.get('KeyCount', 0)
            print(f"   Object count: {object_count}")
        except Exception as e:
            print(f"   List objects: ⚠️  Warning - {str(e)}")
        
        # Test upload permissions (create a small test file)
        try:
            test_key = 'test/connection_test.txt'
            test_content = f"Connection test at {os.popen('date').read().strip()}"
            s3_client.put_object(
                Bucket=s3_bucket,
                Key=test_key,
                Body=test_content.encode('utf-8'),
                ContentType='text/plain'
            )
            print(f"   Upload test: ✅ Success")
            
            # Clean up test file
            s3_client.delete_object(Bucket=s3_bucket, Key=test_key)
            print(f"   Cleanup test: ✅ Success")
            
        except Exception as e:
            print(f"   Upload test: ❌ Failed - {str(e)}")
            return False
        
    except ClientError as e:
        error_code = e.response['Error']['Code']
        if error_code == 'NoSuchBucket':
            print(f"❌ S3 bucket '{s3_bucket}' does not exist")
            print("   Run: aws s3 mb s3://dublin-scavenger-hunt --region eu-west-1")
        elif error_code == 'AccessDenied':
            print(f"❌ Access denied to S3 bucket '{s3_bucket}'")
            print("   Check IAM permissions")
        else:
            print(f"❌ S3 error: {error_code} - {e.response['Error']['Message']}")
        return False
    except Exception as e:
        print(f"❌ S3 connection failed: {str(e)}")
        return False
    
    print("\n🎉 All AWS services are working correctly!")
    print("\nNext steps:")
    print("1. Start your backend: python backend/app.py")
    print("2. Test health endpoint: curl http://localhost:5000/api/health")
    print("3. Create a game session and verify data is saved to DynamoDB")
    
    return True

def create_aws_resources():
    """Helper function to create AWS resources"""
    print("\n🔧 AWS Resource Creation Helper")
    print("=" * 50)
    
    aws_region = os.getenv('AWS_REGION', 'eu-west-1')
    dynamodb_table = os.getenv('DYNAMODB_TABLE_NAME', 'dublin-scavenger-hunt-dynamodb')
    s3_bucket = os.getenv('S3_BUCKET_NAME', 'dublin-scavenger-hunt')
    
    print("Run these commands to create AWS resources:")
    print()
    print("# Create DynamoDB table")
    print(f"aws dynamodb create-table \\")
    print(f"    --table-name {dynamodb_table} \\")
    print(f"    --attribute-definitions \\")
    print(f"        AttributeName=session_id,AttributeType=S \\")
    print(f"        AttributeName=data_type,AttributeType=S \\")
    print(f"    --key-schema \\")
    print(f"        AttributeName=session_id,KeyType=HASH \\")
    print(f"        AttributeName=data_type,KeyType=RANGE \\")
    print(f"    --billing-mode PAY_PER_REQUEST \\")
    print(f"    --region {aws_region}")
    print()
    print("# Enable TTL")
    print(f"aws dynamodb update-time-to-live \\")
    print(f"    --table-name {dynamodb_table} \\")
    print(f"    --time-to-live-specification \\")
    print(f"        Enabled=true,AttributeName=ttl \\")
    print(f"    --region {aws_region}")
    print()
    print("# Create S3 bucket")
    print(f"aws s3 mb s3://{s3_bucket} --region {aws_region}")
    print()
    print("# Enable S3 versioning")
    print(f"aws s3api put-bucket-versioning \\")
    print(f"    --bucket {s3_bucket} \\")
    print(f"    --versioning-configuration Status=Enabled")

if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "create":
        create_aws_resources()
    else:
        success = test_aws_connection()
        if not success:
            print("\n💡 Run 'python test_aws_connection.py create' to see resource creation commands")
            sys.exit(1)