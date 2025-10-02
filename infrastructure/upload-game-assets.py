#!/usr/bin/env python3
"""
Game Assets Upload Script
Student Orientation Treasure Hunt - Upload initial game assets to S3

This script uploads game assets and advertisement images to the configured S3 bucket
with proper folder structure and CloudFront invalidation.
"""

import os
import sys
import boto3
import json
import mimetypes
from pathlib import Path
from typing import Dict, List, Optional
import argparse
from datetime import datetime

# Add backend to path for importing aws_asset_service
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'backend'))

try:
    from aws_asset_service import aws_asset_service
except ImportError:
    print("Error: Could not import aws_asset_service. Make sure backend dependencies are installed.")
    sys.exit(1)

class GameAssetsUploader:
    """Upload game assets to S3 with proper organization"""
    
    def __init__(self):
        self.aws_service = aws_asset_service
        self.uploaded_assets = []
        
    def create_sample_assets(self, assets_dir: str = "sample-game-assets"):
        """Create sample game assets for testing"""
        assets_path = Path(assets_dir)
        assets_path.mkdir(exist_ok=True)
        
        # Create game assets directory structure
        game_assets_dir = assets_path / "game-assets"
        game_assets_dir.mkdir(exist_ok=True)
        
        advertisements_dir = assets_path / "advertisements"
        advertisements_dir.mkdir(exist_ok=True)
        
        # Sample game assets
        game_assets = {
            "character-intro-bg.jpg": self._create_placeholder_image("Character Introduction Background", (1920, 1080)),
            "location-student-union.jpg": self._create_placeholder_image("Student Union Office", (800, 600)),
            "location-trophy.jpg": self._create_placeholder_image("Trophy Display", (800, 600)),
            "location-pharmacy.jpg": self._create_placeholder_image("Pharmacy", (800, 600)),
            "location-code-room.jpg": self._create_placeholder_image("Code Room", (800, 600)),
            "location-sports-gym.jpg": self._create_placeholder_image("Sports Gym", (800, 600)),
            "location-signup-society.jpg": self._create_placeholder_image("Signup Society", (800, 600)),
            "location-synergy.jpg": self._create_placeholder_image("Synergy", (800, 600)),
            "treasure-map-bg.jpg": self._create_placeholder_image("Treasure Map Background", (1200, 800)),
            "token-icon.png": self._create_placeholder_image("Token Icon", (64, 64)),
            "keypad-bg.jpg": self._create_placeholder_image("Keypad Background", (400, 600))
        }
        
        # Sample advertisements
        advertisements = {
            "student-union-services.jpg": self._create_placeholder_image("Student Union Services", (800, 600)),
            "health-services.jpg": self._create_placeholder_image("Health Services", (800, 600)),
            "sports-facilities.jpg": self._create_placeholder_image("Sports Facilities", (800, 600)),
            "library-resources.jpg": self._create_placeholder_image("Library Resources", (800, 600)),
            "career-services.jpg": self._create_placeholder_image("Career Services", (800, 600)),
            "student-societies.jpg": self._create_placeholder_image("Student Societies", (800, 600)),
            "campus-dining.jpg": self._create_placeholder_image("Campus Dining", (800, 600))
        }
        
        # Create game asset files
        for filename, content in game_assets.items():
            file_path = game_assets_dir / filename
            with open(file_path, 'wb') as f:
                f.write(content)
        
        # Create advertisement files
        for filename, content in advertisements.items():
            file_path = advertisements_dir / filename
            with open(file_path, 'wb') as f:
                f.write(content)
        
        print(f"Sample assets created in {assets_path}")
        return str(assets_path)
    
    def upload_assets_from_directory(self, assets_dir: str) -> Dict[str, List[str]]:
        """Upload all assets from a directory structure"""
        assets_path = Path(assets_dir)
        
        if not assets_path.exists():
            print(f"Assets directory not found: {assets_dir}")
            return {"game_assets": [], "advertisements": []}
        
        results = {"game_assets": [], "advertisements": []}
        
        # Upload game assets
        game_assets_dir = assets_path / "game-assets"
        if game_assets_dir.exists():
            for asset_file in game_assets_dir.iterdir():
                if asset_file.is_file():
                    s3_key = self._upload_game_asset(asset_file)
                    if s3_key:
                        results["game_assets"].append(s3_key)
        
        # Upload advertisements
        ads_dir = assets_path / "advertisements"
        if ads_dir.exists():
            for ad_file in ads_dir.iterdir():
                if ad_file.is_file():
                    s3_key = self._upload_advertisement(ad_file)
                    if s3_key:
                        results["advertisements"].append(s3_key)
        
        return results
    
    def _upload_game_asset(self, file_path: Path) -> Optional[str]:
        """Upload a single game asset"""
        try:
            with open(file_path, 'rb') as f:
                content = f.read()
            
            content_type = mimetypes.guess_type(str(file_path))[0]
            s3_key = self.aws_service.upload_game_asset(
                asset_name=file_path.name,
                file_content=content,
                content_type=content_type
            )
            
            if s3_key:
                print(f"✓ Uploaded game asset: {file_path.name} -> {s3_key}")
                self.uploaded_assets.append({
                    'type': 'game_asset',
                    'local_path': str(file_path),
                    's3_key': s3_key,
                    'url': self.aws_service.get_asset_url(s3_key)
                })
            else:
                print(f"✗ Failed to upload game asset: {file_path.name}")
            
            return s3_key
            
        except Exception as e:
            print(f"✗ Error uploading {file_path.name}: {str(e)}")
            return None
    
    def _upload_advertisement(self, file_path: Path) -> Optional[str]:
        """Upload a single advertisement asset"""
        try:
            with open(file_path, 'rb') as f:
                content = f.read()
            
            # Use filename without extension as ad_id
            ad_id = file_path.stem
            content_type = mimetypes.guess_type(str(file_path))[0]
            
            s3_key = self.aws_service.upload_advertisement_asset(
                ad_id=ad_id,
                file_content=content,
                content_type=content_type
            )
            
            if s3_key:
                print(f"✓ Uploaded advertisement: {file_path.name} -> {s3_key}")
                self.uploaded_assets.append({
                    'type': 'advertisement',
                    'local_path': str(file_path),
                    's3_key': s3_key,
                    'url': self.aws_service.get_asset_url(s3_key)
                })
            else:
                print(f"✗ Failed to upload advertisement: {file_path.name}")
            
            return s3_key
            
        except Exception as e:
            print(f"✗ Error uploading {file_path.name}: {str(e)}")
            return None
    
    def create_asset_manifest(self, output_file: str = "asset-manifest.json"):
        """Create a manifest file with all uploaded assets"""
        manifest = {
            'generated_at': datetime.now().isoformat(),
            'bucket_name': self.aws_service.bucket_name,
            'cloudfront_url': self.aws_service.cloudfront_url,
            'assets': self.uploaded_assets
        }
        
        with open(output_file, 'w') as f:
            json.dump(manifest, f, indent=2)
        
        print(f"Asset manifest created: {output_file}")
        return output_file
    
    def invalidate_cloudfront_cache(self):
        """Invalidate CloudFront cache for uploaded assets"""
        if not self.aws_service.cloudfront_client:
            print("CloudFront not configured, skipping cache invalidation")
            return
        
        paths = ['/game-assets/*', '/advertisements/*']
        invalidation_id = self.aws_service.create_cloudfront_invalidation(paths)
        
        if invalidation_id:
            print(f"✓ CloudFront invalidation created: {invalidation_id}")
        else:
            print("✗ Failed to create CloudFront invalidation")
    
    def _create_placeholder_image(self, text: str, size: tuple) -> bytes:
        """Create a placeholder image with text"""
        try:
            from PIL import Image, ImageDraw, ImageFont
            
            # Create image
            img = Image.new('RGB', size, color='#2C5F2D')  # Treasure hunt green
            draw = ImageDraw.Draw(img)
            
            # Try to use a font, fallback to default
            try:
                font = ImageFont.truetype("arial.ttf", 24)
            except:
                font = ImageFont.load_default()
            
            # Calculate text position
            bbox = draw.textbbox((0, 0), text, font=font)
            text_width = bbox[2] - bbox[0]
            text_height = bbox[3] - bbox[1]
            
            x = (size[0] - text_width) // 2
            y = (size[1] - text_height) // 2
            
            # Draw text
            draw.text((x, y), text, fill='white', font=font)
            
            # Save to bytes
            import io
            output = io.BytesIO()
            img.save(output, format='JPEG', quality=85)
            return output.getvalue()
            
        except ImportError:
            # Fallback: create a simple text file if PIL is not available
            return f"Placeholder: {text} ({size[0]}x{size[1]})".encode('utf-8')

def main():
    parser = argparse.ArgumentParser(description='Upload game assets to S3')
    parser.add_argument('--assets-dir', default=None, 
                       help='Directory containing assets to upload')
    parser.add_argument('--create-samples', action='store_true',
                       help='Create sample assets for testing')
    parser.add_argument('--no-invalidation', action='store_true',
                       help='Skip CloudFront cache invalidation')
    parser.add_argument('--manifest', default='asset-manifest.json',
                       help='Output file for asset manifest')
    
    args = parser.parse_args()
    
    # Check if AWS is enabled
    if not aws_asset_service.is_enabled():
        print("Error: AWS services are not enabled or configured.")
        print("Please check your environment variables:")
        print("  - AWS_ENABLED=true")
        print("  - S3_BUCKET_NAME=your-bucket-name")
        print("  - AWS_REGION=your-region")
        print("  - AWS credentials configured")
        sys.exit(1)
    
    uploader = GameAssetsUploader()
    
    # Create sample assets if requested
    if args.create_samples:
        print("Creating sample assets...")
        assets_dir = uploader.create_sample_assets()
    elif args.assets_dir:
        assets_dir = args.assets_dir
    else:
        print("Error: Please specify --assets-dir or use --create-samples")
        sys.exit(1)
    
    # Upload assets
    print(f"\nUploading assets from: {assets_dir}")
    print(f"Target bucket: {aws_asset_service.bucket_name}")
    print(f"CloudFront URL: {aws_asset_service.cloudfront_url}")
    print("-" * 50)
    
    results = uploader.upload_assets_from_directory(assets_dir)
    
    # Summary
    total_uploaded = len(results["game_assets"]) + len(results["advertisements"])
    print("-" * 50)
    print(f"Upload complete!")
    print(f"Game assets uploaded: {len(results['game_assets'])}")
    print(f"Advertisements uploaded: {len(results['advertisements'])}")
    print(f"Total assets uploaded: {total_uploaded}")
    
    # Create manifest
    if total_uploaded > 0:
        uploader.create_asset_manifest(args.manifest)
        
        # Invalidate CloudFront cache
        if not args.no_invalidation:
            print("\nInvalidating CloudFront cache...")
            uploader.invalidate_cloudfront_cache()
    
    # Clean up sample assets if created
    if args.create_samples and os.path.exists(assets_dir):
        import shutil
        shutil.rmtree(assets_dir)
        print(f"Cleaned up sample assets directory: {assets_dir}")

if __name__ == "__main__":
    main()