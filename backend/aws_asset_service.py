"""
AWS Asset Service for S3 and CloudFront Integration
Student Orientation Treasure Hunt - Asset Management System

This service handles:
- S3 bucket operations for selfies and game assets
- CloudFront CDN integration for optimized delivery
- IAM role-based security for service access
- Lifecycle management for cost optimization
"""

import os
import boto3
import logging
from datetime import datetime, timedelta
from typing import Optional, Dict, List, Tuple
from botocore.exceptions import ClientError, NoCredentialsError
from werkzeug.utils import secure_filename
import uuid
import mimetypes
from PIL import Image
import io

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class AWSAssetService:
    """
    AWS Asset Service for managing S3 and CloudFront operations
    """
    
    def __init__(self):
        """Initialize AWS Asset Service with configuration"""
        self.aws_enabled = os.getenv('AWS_ENABLED', 'false').lower() == 'true'
        self.region = os.getenv('AWS_REGION', 'eu-west-1')
        self.bucket_name = os.getenv('S3_BUCKET_NAME')
        self.cloudfront_domain = os.getenv('CLOUDFRONT_DOMAIN_NAME')
        self.cloudfront_url = os.getenv('CLOUDFRONT_DISTRIBUTION_URL')
        
        # S3 folder structure
        self.selfie_prefix = 'selfies/'
        self.game_assets_prefix = 'game-assets/'
        self.ad_assets_prefix = 'advertisements/'
        
        # Initialize AWS clients if enabled
        if self.aws_enabled and self.bucket_name:
            try:
                self.s3_client = boto3.client('s3', region_name=self.region)
                self.cloudfront_client = boto3.client('cloudfront', region_name=self.region)
                logger.info(f"AWS Asset Service initialized for bucket: {self.bucket_name}")
            except NoCredentialsError:
                logger.error("AWS credentials not found. Disabling AWS services.")
                self.aws_enabled = False
        else:
            logger.info("AWS Asset Service disabled or not configured")
            self.s3_client = None
            self.cloudfront_client = None
    
    def is_enabled(self) -> bool:
        """Check if AWS services are enabled and configured"""
        return self.aws_enabled and self.s3_client is not None
    
    def upload_selfie(self, session_id: str, image_file, compress: bool = True) -> Optional[str]:
        """
        Upload a selfie image to S3 with compression and optimization
        
        Args:
            session_id: Unique session identifier
            image_file: File object or file-like object
            compress: Whether to compress the image for storage optimization
            
        Returns:
            S3 key of uploaded file or None if failed
        """
        if not self.is_enabled():
            logger.warning("AWS services not enabled. Selfie upload skipped.")
            return None
        
        try:
            # Generate unique filename
            timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
            file_extension = self._get_file_extension(image_file)
            filename = f"{session_id}_{timestamp}_{uuid.uuid4().hex[:8]}{file_extension}"
            s3_key = f"{self.selfie_prefix}{filename}"
            
            # Process image if compression is enabled
            if compress and file_extension.lower() in ['.jpg', '.jpeg', '.png']:
                processed_image = self._compress_image(image_file)
                content_type = 'image/jpeg'  # Always save compressed as JPEG
            else:
                # Read file content
                image_file.seek(0)
                processed_image = image_file.read()
                content_type = mimetypes.guess_type(filename)[0] or 'application/octet-stream'
            
            # Upload to S3
            self.s3_client.put_object(
                Bucket=self.bucket_name,
                Key=s3_key,
                Body=processed_image,
                ContentType=content_type,
                Metadata={
                    'session-id': session_id,
                    'upload-timestamp': datetime.now().isoformat(),
                    'compressed': str(compress)
                },
                ServerSideEncryption='AES256'
            )
            
            logger.info(f"Selfie uploaded successfully: {s3_key}")
            return s3_key
            
        except Exception as e:
            logger.error(f"Failed to upload selfie: {str(e)}")
            return None
    
    def get_asset_url(self, s3_key: str, use_cloudfront: bool = True) -> str:
        """
        Get URL for accessing an asset
        
        Args:
            s3_key: S3 object key
            use_cloudfront: Whether to use CloudFront URL (recommended)
            
        Returns:
            Full URL to access the asset
        """
        if use_cloudfront and self.cloudfront_url:
            return f"{self.cloudfront_url}/{s3_key}"
        elif self.bucket_name:
            return f"https://{self.bucket_name}.s3.{self.region}.amazonaws.com/{s3_key}"
        else:
            return f"/local-assets/{s3_key}"  # Fallback for local development
    
    def upload_game_asset(self, asset_name: str, file_content: bytes, content_type: str = None) -> Optional[str]:
        """
        Upload a game asset to S3
        
        Args:
            asset_name: Name of the asset file
            file_content: Binary content of the file
            content_type: MIME type of the file
            
        Returns:
            S3 key of uploaded file or None if failed
        """
        if not self.is_enabled():
            logger.warning("AWS services not enabled. Game asset upload skipped.")
            return None
        
        try:
            # Secure filename
            secure_name = secure_filename(asset_name)
            s3_key = f"{self.game_assets_prefix}{secure_name}"
            
            # Determine content type
            if not content_type:
                content_type = mimetypes.guess_type(secure_name)[0] or 'application/octet-stream'
            
            # Upload to S3
            self.s3_client.put_object(
                Bucket=self.bucket_name,
                Key=s3_key,
                Body=file_content,
                ContentType=content_type,
                CacheControl='max-age=31536000',  # 1 year cache for game assets
                ServerSideEncryption='AES256'
            )
            
            logger.info(f"Game asset uploaded successfully: {s3_key}")
            return s3_key
            
        except Exception as e:
            logger.error(f"Failed to upload game asset: {str(e)}")
            return None
    
    def upload_advertisement_asset(self, ad_id: str, file_content: bytes, content_type: str = None) -> Optional[str]:
        """
        Upload an advertisement asset to S3
        
        Args:
            ad_id: Advertisement identifier
            file_content: Binary content of the file
            content_type: MIME type of the file
            
        Returns:
            S3 key of uploaded file or None if failed
        """
        if not self.is_enabled():
            logger.warning("AWS services not enabled. Advertisement asset upload skipped.")
            return None
        
        try:
            # Generate filename
            timestamp = datetime.now().strftime('%Y%m%d')
            filename = f"{ad_id}_{timestamp}.jpg"  # Assume JPEG for ads
            s3_key = f"{self.ad_assets_prefix}{filename}"
            
            # Determine content type
            if not content_type:
                content_type = 'image/jpeg'
            
            # Upload to S3
            self.s3_client.put_object(
                Bucket=self.bucket_name,
                Key=s3_key,
                Body=file_content,
                ContentType=content_type,
                CacheControl='max-age=86400',  # 1 day cache for ads
                ServerSideEncryption='AES256',
                Metadata={
                    'ad-id': ad_id,
                    'upload-timestamp': datetime.now().isoformat()
                }
            )
            
            logger.info(f"Advertisement asset uploaded successfully: {s3_key}")
            return s3_key
            
        except Exception as e:
            logger.error(f"Failed to upload advertisement asset: {str(e)}")
            return None
    
    def delete_selfie(self, s3_key: str) -> bool:
        """
        Delete a selfie from S3 (for privacy compliance)
        
        Args:
            s3_key: S3 object key to delete
            
        Returns:
            True if successful, False otherwise
        """
        if not self.is_enabled():
            return False
        
        try:
            # Verify it's a selfie key
            if not s3_key.startswith(self.selfie_prefix):
                logger.error(f"Attempted to delete non-selfie key: {s3_key}")
                return False
            
            self.s3_client.delete_object(
                Bucket=self.bucket_name,
                Key=s3_key
            )
            
            logger.info(f"Selfie deleted successfully: {s3_key}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to delete selfie: {str(e)}")
            return False
    
    def list_assets(self, prefix: str, max_keys: int = 100) -> List[Dict]:
        """
        List assets in S3 bucket with given prefix
        
        Args:
            prefix: S3 key prefix to filter by
            max_keys: Maximum number of keys to return
            
        Returns:
            List of asset information dictionaries
        """
        if not self.is_enabled():
            return []
        
        try:
            response = self.s3_client.list_objects_v2(
                Bucket=self.bucket_name,
                Prefix=prefix,
                MaxKeys=max_keys
            )
            
            assets = []
            for obj in response.get('Contents', []):
                assets.append({
                    'key': obj['Key'],
                    'size': obj['Size'],
                    'last_modified': obj['LastModified'].isoformat(),
                    'url': self.get_asset_url(obj['Key'])
                })
            
            return assets
            
        except Exception as e:
            logger.error(f"Failed to list assets: {str(e)}")
            return []
    
    def create_cloudfront_invalidation(self, paths: List[str]) -> Optional[str]:
        """
        Create CloudFront invalidation for updated assets
        
        Args:
            paths: List of paths to invalidate (e.g., ['/game-assets/*'])
            
        Returns:
            Invalidation ID or None if failed
        """
        if not self.is_enabled() or not self.cloudfront_client:
            return None
        
        try:
            # Get CloudFront distribution ID from domain
            distribution_id = self._get_distribution_id()
            if not distribution_id:
                logger.error("Could not determine CloudFront distribution ID")
                return None
            
            response = self.cloudfront_client.create_invalidation(
                DistributionId=distribution_id,
                InvalidationBatch={
                    'Paths': {
                        'Quantity': len(paths),
                        'Items': paths
                    },
                    'CallerReference': f"invalidation-{datetime.now().isoformat()}"
                }
            )
            
            invalidation_id = response['Invalidation']['Id']
            logger.info(f"CloudFront invalidation created: {invalidation_id}")
            return invalidation_id
            
        except Exception as e:
            logger.error(f"Failed to create CloudFront invalidation: {str(e)}")
            return None
    
    def get_storage_stats(self) -> Dict:
        """
        Get storage statistics for the S3 bucket
        
        Returns:
            Dictionary with storage statistics
        """
        if not self.is_enabled():
            return {'enabled': False}
        
        try:
            stats = {
                'enabled': True,
                'bucket_name': self.bucket_name,
                'region': self.region,
                'cloudfront_enabled': bool(self.cloudfront_url)
            }
            
            # Get object counts and sizes for each prefix
            for prefix, name in [
                (self.selfie_prefix, 'selfies'),
                (self.game_assets_prefix, 'game_assets'),
                (self.ad_assets_prefix, 'advertisements')
            ]:
                objects = self.list_assets(prefix, max_keys=1000)
                stats[f'{name}_count'] = len(objects)
                stats[f'{name}_size'] = sum(obj['size'] for obj in objects)
            
            return stats
            
        except Exception as e:
            logger.error(f"Failed to get storage stats: {str(e)}")
            return {'enabled': True, 'error': str(e)}
    
    def _compress_image(self, image_file, quality: int = 85, max_size: Tuple[int, int] = (1920, 1080)) -> bytes:
        """
        Compress and resize image for storage optimization
        
        Args:
            image_file: File object containing image
            quality: JPEG quality (1-100)
            max_size: Maximum dimensions (width, height)
            
        Returns:
            Compressed image as bytes
        """
        try:
            # Open image
            image_file.seek(0)
            image = Image.open(image_file)
            
            # Convert to RGB if necessary
            if image.mode in ('RGBA', 'LA', 'P'):
                image = image.convert('RGB')
            
            # Resize if too large
            if image.size[0] > max_size[0] or image.size[1] > max_size[1]:
                image.thumbnail(max_size, Image.Resampling.LANCZOS)
            
            # Save to bytes
            output = io.BytesIO()
            image.save(output, format='JPEG', quality=quality, optimize=True)
            return output.getvalue()
            
        except Exception as e:
            logger.error(f"Failed to compress image: {str(e)}")
            # Return original file content as fallback
            image_file.seek(0)
            return image_file.read()
    
    def _get_file_extension(self, file_obj) -> str:
        """Get file extension from file object"""
        if hasattr(file_obj, 'filename') and file_obj.filename:
            return os.path.splitext(file_obj.filename)[1].lower()
        return '.jpg'  # Default extension
    
    def _get_distribution_id(self) -> Optional[str]:
        """Get CloudFront distribution ID from domain name"""
        try:
            if not self.cloudfront_domain:
                return None
            
            response = self.cloudfront_client.list_distributions()
            
            for distribution in response.get('DistributionList', {}).get('Items', []):
                if distribution['DomainName'] == self.cloudfront_domain:
                    return distribution['Id']
            
            return None
            
        except Exception as e:
            logger.error(f"Failed to get distribution ID: {str(e)}")
            return None

# Global instance
aws_asset_service = AWSAssetService()