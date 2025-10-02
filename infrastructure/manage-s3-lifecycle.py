#!/usr/bin/env python3
"""
S3 Lifecycle Management Script
Student Orientation Treasure Hunt - Manage S3 bucket lifecycle policies

This script manages S3 lifecycle policies for cost optimization:
- Selfies: Transition to IA after 30 days, Glacier after 90 days, delete after 1 year
- Game assets: Transition to IA after 90 days, keep indefinitely
- Advertisements: Transition to IA after 60 days
"""

import os
import sys
import boto3
import json
from datetime import datetime
from typing import Dict, List, Optional
import argparse

class S3LifecycleManager:
    """Manage S3 bucket lifecycle policies for cost optimization"""
    
    def __init__(self):
        self.region = os.getenv('AWS_REGION', 'eu-west-1')
        self.bucket_name = os.getenv('S3_BUCKET_NAME')
        
        if not self.bucket_name:
            raise ValueError("S3_BUCKET_NAME environment variable not set")
        
        self.s3_client = boto3.client('s3', region_name=self.region)
    
    def get_current_lifecycle_config(self) -> Optional[Dict]:
        """Get current lifecycle configuration"""
        try:
            response = self.s3_client.get_bucket_lifecycle_configuration(
                Bucket=self.bucket_name
            )
            return response.get('Rules', [])
        except self.s3_client.exceptions.NoSuchLifecycleConfiguration:
            return None
        except Exception as e:
            print(f"Error getting lifecycle config: {str(e)}")
            return None
    
    def create_lifecycle_rules(self) -> List[Dict]:
        """Create optimized lifecycle rules"""
        rules = [
            {
                'ID': 'SelfieLifecycle',
                'Status': 'Enabled',
                'Filter': {'Prefix': 'selfies/'},
                'Transitions': [
                    {
                        'Days': 30,
                        'StorageClass': 'STANDARD_IA'
                    },
                    {
                        'Days': 90,
                        'StorageClass': 'GLACIER'
                    }
                ],
                'Expiration': {'Days': 365}
            },
            {
                'ID': 'GameAssetsLifecycle',
                'Status': 'Enabled',
                'Filter': {'Prefix': 'game-assets/'},
                'Transitions': [
                    {
                        'Days': 90,
                        'StorageClass': 'STANDARD_IA'
                    }
                ]
            },
            {
                'ID': 'AdAssetsLifecycle',
                'Status': 'Enabled',
                'Filter': {'Prefix': 'advertisements/'},
                'Transitions': [
                    {
                        'Days': 60,
                        'StorageClass': 'STANDARD_IA'
                    }
                ]
            }
        ]
        return rules    
  
  def apply_lifecycle_config(self, rules: List[Dict]) -> bool:
        """Apply lifecycle configuration to bucket"""
        try:
            self.s3_client.put_bucket_lifecycle_configuration(
                Bucket=self.bucket_name,
                LifecycleConfiguration={'Rules': rules}
            )
            print(f"✓ Lifecycle configuration applied to {self.bucket_name}")
            return True
        except Exception as e:
            print(f"✗ Error applying lifecycle config: {str(e)}")
            return False
    
    def delete_lifecycle_config(self) -> bool:
        """Delete lifecycle configuration from bucket"""
        try:
            self.s3_client.delete_bucket_lifecycle(Bucket=self.bucket_name)
            print(f"✓ Lifecycle configuration deleted from {self.bucket_name}")
            return True
        except Exception as e:
            print(f"✗ Error deleting lifecycle config: {str(e)}")
            return False
    
    def get_storage_analysis(self) -> Dict:
        """Analyze current storage usage and costs"""
        try:
            # Get bucket objects with storage class info
            paginator = self.s3_client.get_paginator('list_objects_v2')
            
            analysis = {
                'total_objects': 0,
                'total_size': 0,
                'by_prefix': {},
                'by_storage_class': {}
            }
            
            for page in paginator.paginate(Bucket=self.bucket_name):
                for obj in page.get('Contents', []):
                    key = obj['Key']
                    size = obj['Size']
                    storage_class = obj.get('StorageClass', 'STANDARD')
                    
                    analysis['total_objects'] += 1
                    analysis['total_size'] += size
                    
                    # Analyze by prefix
                    prefix = key.split('/')[0] + '/' if '/' in key else 'root'
                    if prefix not in analysis['by_prefix']:
                        analysis['by_prefix'][prefix] = {'count': 0, 'size': 0}
                    analysis['by_prefix'][prefix]['count'] += 1
                    analysis['by_prefix'][prefix]['size'] += size
                    
                    # Analyze by storage class
                    if storage_class not in analysis['by_storage_class']:
                        analysis['by_storage_class'][storage_class] = {'count': 0, 'size': 0}
                    analysis['by_storage_class'][storage_class]['count'] += 1
                    analysis['by_storage_class'][storage_class]['size'] += size
            
            return analysis
            
        except Exception as e:
            print(f"Error analyzing storage: {str(e)}")
            return {}
    
    def print_storage_report(self, analysis: Dict):
        """Print formatted storage analysis report"""
        if not analysis:
            print("No storage analysis available")
            return
        
        print("\n" + "="*60)
        print("S3 STORAGE ANALYSIS REPORT")
        print("="*60)
        print(f"Bucket: {self.bucket_name}")
        print(f"Total Objects: {analysis['total_objects']:,}")
        print(f"Total Size: {self._format_size(analysis['total_size'])}")
        print(f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        
        print("\nSTORAGE BY PREFIX:")
        print("-" * 40)
        for prefix, data in analysis['by_prefix'].items():
            print(f"{prefix:<20} {data['count']:>8,} objects  {self._format_size(data['size']):>10}")
        
        print("\nSTORAGE BY CLASS:")
        print("-" * 40)
        for storage_class, data in analysis['by_storage_class'].items():
            print(f"{storage_class:<20} {data['count']:>8,} objects  {self._format_size(data['size']):>10}")
        
        print("\nLIFECYCLE RECOMMENDATIONS:")
        print("-" * 40)
        self._print_recommendations(analysis)
    
    def _format_size(self, size_bytes: int) -> str:
        """Format size in human readable format"""
        for unit in ['B', 'KB', 'MB', 'GB', 'TB']:
            if size_bytes < 1024.0:
                return f"{size_bytes:.1f} {unit}"
            size_bytes /= 1024.0
        return f"{size_bytes:.1f} PB"
    
    def _print_recommendations(self, analysis: Dict):
        """Print cost optimization recommendations"""
        total_size = analysis['total_size']
        
        if total_size == 0:
            print("No objects found for analysis")
            return
        
        # Calculate potential savings
        selfie_size = analysis['by_prefix'].get('selfies/', {}).get('size', 0)
        game_assets_size = analysis['by_prefix'].get('game-assets/', {}).get('size', 0)
        ad_size = analysis['by_prefix'].get('advertisements/', {}).get('size', 0)
        
        print(f"• Selfies ({self._format_size(selfie_size)}): Auto-delete after 1 year saves long-term costs")
        print(f"• Game Assets ({self._format_size(game_assets_size)}): IA transition after 90 days")
        print(f"• Advertisements ({self._format_size(ad_size)}): IA transition after 60 days")
        
        if selfie_size > 1024*1024*100:  # > 100MB
            print("⚠ Consider implementing selfie compression to reduce storage costs")
        
        if game_assets_size > 1024*1024*500:  # > 500MB
            print("⚠ Consider CloudFront caching optimization for large game assets")

def main():
    parser = argparse.ArgumentParser(description='Manage S3 bucket lifecycle policies')
    parser.add_argument('action', choices=['show', 'apply', 'delete', 'analyze'],
                       help='Action to perform')
    parser.add_argument('--dry-run', action='store_true',
                       help='Show what would be done without making changes')
    
    args = parser.parse_args()
    
    try:
        manager = S3LifecycleManager()
        
        if args.action == 'show':
            print(f"Current lifecycle configuration for {manager.bucket_name}:")
            config = manager.get_current_lifecycle_config()
            if config:
                print(json.dumps(config, indent=2, default=str))
            else:
                print("No lifecycle configuration found")
        
        elif args.action == 'apply':
            rules = manager.create_lifecycle_rules()
            print("Lifecycle rules to apply:")
            print(json.dumps(rules, indent=2))
            
            if not args.dry_run:
                manager.apply_lifecycle_config(rules)
            else:
                print("(Dry run - no changes made)")
        
        elif args.action == 'delete':
            if not args.dry_run:
                manager.delete_lifecycle_config()
            else:
                print("(Dry run - would delete lifecycle configuration)")
        
        elif args.action == 'analyze':
            print("Analyzing storage usage...")
            analysis = manager.get_storage_analysis()
            manager.print_storage_report(analysis)
    
    except Exception as e:
        print(f"Error: {str(e)}")
        sys.exit(1)

if __name__ == "__main__":
    main()