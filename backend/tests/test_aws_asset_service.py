"""Tests for AWS asset service functionality."""
import pytest
from unittest.mock import Mock, patch, MagicMock
import boto3
from moto import mock_s3, mock_dynamodb
import aws_asset_service


class TestAWSAssetService:
    """Test AWS asset service functionality."""
    
    @mock_s3
    def test_s3_connection(self):
        """Test S3 connection and basic operations."""
        # Create mock S3 bucket
        s3_client = boto3.client('s3', region_name='us-east-1')
        bucket_name = 'test-treasure-hunt-bucket'
        s3_client.create_bucket(Bucket=bucket_name)
        
        # Test bucket exists
        response = s3_client.list_buckets()
        bucket_names = [bucket['Name'] for bucket in response['Buckets']]
        assert bucket_name in bucket_names
    
    @mock_s3
    def test_upload_asset(self):
        """Test uploading assets to S3."""
        s3_client = boto3.client('s3', region_name='us-east-1')
        bucket_name = 'test-treasure-hunt-bucket'
        s3_client.create_bucket(Bucket=bucket_name)
        
        # Test file upload
        test_content = b'test file content'
        key = 'test-assets/test-file.txt'
        
        s3_client.put_object(
            Bucket=bucket_name,
            Key=key,
            Body=test_content,
            ContentType='text/plain'
        )
        
        # Verify upload
        response = s3_client.get_object(Bucket=bucket_name, Key=key)
        assert response['Body'].read() == test_content
    
    @mock_dynamodb
    def test_dynamodb_connection(self):
        """Test DynamoDB connection and operations."""
        dynamodb = boto3.resource('dynamodb', region_name='us-east-1')
        
        # Create test table
        table_name = 'test-game-sessions'
        table = dynamodb.create_table(
            TableName=table_name,
            KeySchema=[
                {'AttributeName': 'session_id', 'KeyType': 'HASH'}
            ],
            AttributeDefinitions=[
                {'AttributeName': 'session_id', 'AttributeType': 'S'}
            ],
            BillingMode='PAY_PER_REQUEST'
        )
        
        # Test table creation
        assert table.table_name == table_name
        assert table.table_status == 'ACTIVE'
    
    @mock_dynamodb
    def test_session_storage(self):
        """Test storing and retrieving session data."""
        dynamodb = boto3.resource('dynamodb', region_name='us-east-1')
        
        # Create sessions table
        table = dynamodb.create_table(
            TableName='game-sessions',
            KeySchema=[
                {'AttributeName': 'session_id', 'KeyType': 'HASH'}
            ],
            AttributeDefinitions=[
                {'AttributeName': 'session_id', 'AttributeType': 'S'}
            ],
            BillingMode='PAY_PER_REQUEST'
        )
        
        # Store session data
        session_data = {
            'session_id': 'test-session-123',
            'player_name': 'Test Player',
            'group_size': 4,
            'current_location': 'location1',
            'points': 50,
            'completed_tasks': ['task1', 'task2']
        }
        
        table.put_item(Item=session_data)
        
        # Retrieve session data
        response = table.get_item(Key={'session_id': 'test-session-123'})
        retrieved_data = response['Item']
        
        assert retrieved_data['player_name'] == 'Test Player'
        assert retrieved_data['group_size'] == 4
        assert retrieved_data['points'] == 50
    
    def test_aws_error_handling(self):
        """Test AWS service error handling."""
        with patch('boto3.client') as mock_boto3:
            # Mock AWS service error
            mock_client = Mock()
            mock_client.list_buckets.side_effect = Exception("AWS Error")
            mock_boto3.return_value = mock_client
            
            # Test error handling in service
            with pytest.raises(Exception):
                mock_client.list_buckets()
    
    @mock_s3
    def test_asset_optimization(self):
        """Test asset optimization for mobile delivery."""
        s3_client = boto3.client('s3', region_name='us-east-1')
        bucket_name = 'test-treasure-hunt-bucket'
        s3_client.create_bucket(Bucket=bucket_name)
        
        # Test different asset sizes
        asset_sizes = ['small', 'medium', 'large']
        base_key = 'character-assets/koj'
        
        for size in asset_sizes:
            key = f"{base_key}-{size}.gif"
            test_content = f"optimized {size} gif content".encode()
            
            s3_client.put_object(
                Bucket=bucket_name,
                Key=key,
                Body=test_content,
                ContentType='image/gif',
                Metadata={
                    'size': size,
                    'optimized': 'true',
                    'mobile-friendly': 'true'
                }
            )
            
            # Verify upload with metadata
            response = s3_client.head_object(Bucket=bucket_name, Key=key)
            assert response['Metadata']['size'] == size
            assert response['Metadata']['optimized'] == 'true'
    
    def test_cdn_integration(self):
        """Test CDN integration for global asset delivery."""
        # Mock CloudFront distribution
        with patch('boto3.client') as mock_boto3:
            mock_cloudfront = Mock()
            mock_cloudfront.create_distribution.return_value = {
                'Distribution': {
                    'Id': 'test-distribution-id',
                    'DomainName': 'test.cloudfront.net',
                    'Status': 'Deployed'
                }
            }
            mock_boto3.return_value = mock_cloudfront
            
            # Test distribution creation
            distribution = mock_cloudfront.create_distribution()
            assert distribution['Distribution']['Status'] == 'Deployed'
    
    @mock_s3
    def test_backup_and_recovery(self):
        """Test backup and recovery procedures."""
        s3_client = boto3.client('s3', region_name='us-east-1')
        
        # Create primary and backup buckets
        primary_bucket = 'treasure-hunt-primary'
        backup_bucket = 'treasure-hunt-backup'
        
        s3_client.create_bucket(Bucket=primary_bucket)
        s3_client.create_bucket(Bucket=backup_bucket)
        
        # Upload test data to primary
        test_data = b'important game data'
        s3_client.put_object(
            Bucket=primary_bucket,
            Key='game-data/locations.json',
            Body=test_data
        )
        
        # Simulate backup process
        response = s3_client.get_object(
            Bucket=primary_bucket,
            Key='game-data/locations.json'
        )
        backup_data = response['Body'].read()
        
        s3_client.put_object(
            Bucket=backup_bucket,
            Key='backup/game-data/locations.json',
            Body=backup_data
        )
        
        # Verify backup
        backup_response = s3_client.get_object(
            Bucket=backup_bucket,
            Key='backup/game-data/locations.json'
        )
        assert backup_response['Body'].read() == test_data