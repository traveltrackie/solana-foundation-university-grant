#!/usr/bin/env python3
"""
Deployment Verification Script
Student Orientation Treasure Hunt - Verify S3 and CloudFront deployment

This script verifies that the S3 and CloudFront infrastructure is properly deployed:
- S3 bucket accessibility and configuration
- CloudFront distribution functionality
- IAM roles and permissions
- Asset upload and retrieval
"""

import os
import sys
import boto3
import requests
import json
import time
from datetime import datetime
from typing import Dict, List, Tuple, Optional
import argparse

class DeploymentVerifier:
    """Verify S3 and CloudFront deployment"""
    
    def __init__(self):
        self.region = os.getenv('AWS_REGION', 'eu-west-1')
        self.bucket_name = os.getenv('S3_BUCKET_NAME')
        self.cloudfront_url = os.getenv('CLOUDFRONT_DISTRIBUTION_URL')
        self.project_name = os.getenv('PROJECT_NAME', 'tudublin-treasure-hunt')
        self.environment = os.getenv('ENVIRONMENT', 'dev')
        
        # Initialize AWS clients
        self.s3_client = boto3.client('s3', region_name=self.region)
        self.cloudfront_client = boto3.client('cloudfront', region_name=self.region)
        self.iam_client = boto3.client('iam', region_name=self.region)
        
        self.test_results = []
    
    def verify_s3_bucket(self) -> Tuple[bool, List[str]]:
        """Verify S3 bucket configuration"""
        issues = []
        
        if not self.bucket_name:
            issues.append("S3_BUCKET_NAME not configured")
            return False, issues
        
        try:
            # Check bucket exists
            self.s3_client.head_bucket(Bucket=self.bucket_name)
            print(f"✓ S3 bucket exists: {self.bucket_name}")
            
            # Check bucket encryption
            try:
                encryption = self.s3_client.get_bucket_encryption(Bucket=self.bucket_name)
                print("✓ S3 bucket encryption enabled")
            except self.s3_client.exceptions.ClientError:
                issues.append("S3 bucket encryption not configured")
            
            # Check bucket versioning
            try:
                versioning = self.s3_client.get_bucket_versioning(Bucket=self.bucket_name)
                if versioning.get('Status') == 'Enabled':
                    print("✓ S3 bucket versioning enabled")
                else:
                    issues.append("S3 bucket versioning not enabled")
            except Exception:
                issues.append("Could not check S3 bucket versioning")
            
            # Check lifecycle configuration
            try:
                lifecycle = self.s3_client.get_bucket_lifecycle_configuration(Bucket=self.bucket_name)
                print("✓ S3 lifecycle configuration present")
            except self.s3_client.exceptions.NoSuchLifecycleConfiguration:
                issues.append("S3 lifecycle configuration not found")
            
            # Check CORS configuration
            try:
                cors = self.s3_client.get_bucket_cors(Bucket=self.bucket_name)
                print("✓ S3 CORS configuration present")
            except self.s3_client.exceptions.NoSuchCORSConfiguration:
                issues.append("S3 CORS configuration not found")
            
        except self.s3_client.exceptions.NoSuchBucket:
            issues.append(f"S3 bucket not found: {self.bucket_name}")
        except Exception as e:
            issues.append(f"Error verifying S3 bucket: {str(e)}")
        
        return len(issues) == 0, issues
    
    def verify_cloudfront_distribution(self) -> Tuple[bool, List[str]]:
        """Verify CloudFront distribution"""
        issues = []
        
        if not self.cloudfront_url:
            issues.append("CLOUDFRONT_DISTRIBUTION_URL not configured")
            return False, issues
        
        try:
            # Find distribution by domain
            distributions = self.cloudfront_client.list_distributions()
            target_dist = None
            
            for dist in distributions.get('DistributionList', {}).get('Items', []):
                if self.bucket_name and self.bucket_name in str(dist.get('Origins', {})):
                    target_dist = dist
                    break
            
            if not target_dist:
                issues.append("CloudFront distribution not found")
                return False, issues
            
            print(f"✓ CloudFront distribution found: {target_dist['Id']}")
            
            # Check distribution status
            if target_dist['Status'] != 'Deployed':
                issues.append(f"CloudFront distribution not deployed: {target_dist['Status']}")
            else:
                print("✓ CloudFront distribution deployed")
            
            # Check if enabled
            if not target_dist['Enabled']:
                issues.append("CloudFront distribution not enabled")
            else:
                print("✓ CloudFront distribution enabled")
            
        except Exception as e:
            issues.append(f"Error verifying CloudFront: {str(e)}")
        
        return len(issues) == 0, issues
    
    def test_asset_upload_download(self) -> Tuple[bool, List[str]]:
        """Test asset upload and download functionality"""
        issues = []
        test_key = f"test-assets/verification-test-{int(time.time())}.txt"
        test_content = f"Verification test at {datetime.now().isoformat()}"
        
        try:
            # Upload test file
            self.s3_client.put_object(
                Bucket=self.bucket_name,
                Key=test_key,
                Body=test_content.encode('utf-8'),
                ContentType='text/plain'
            )
            print(f"✓ Test file uploaded: {test_key}")
            
            # Download via S3
            response = self.s3_client.get_object(Bucket=self.bucket_name, Key=test_key)
            downloaded_content = response['Body'].read().decode('utf-8')
            
            if downloaded_content == test_content:
                print("✓ S3 download successful")
            else:
                issues.append("S3 download content mismatch")
            
            # Test CloudFront access (if configured)
            if self.cloudfront_url:
                cloudfront_test_url = f"{self.cloudfront_url}/{test_key}"
                
                # Wait a moment for CloudFront propagation
                time.sleep(2)
                
                try:
                    cf_response = requests.get(cloudfront_test_url, timeout=10)
                    if cf_response.status_code == 200:
                        if cf_response.text == test_content:
                            print("✓ CloudFront access successful")
                        else:
                            issues.append("CloudFront content mismatch")
                    else:
                        issues.append(f"CloudFront access failed: HTTP {cf_response.status_code}")
                except requests.RequestException as e:
                    issues.append(f"CloudFront request failed: {str(e)}")
            
            # Clean up test file
            self.s3_client.delete_object(Bucket=self.bucket_name, Key=test_key)
            print("✓ Test file cleaned up")
            
        except Exception as e:
            issues.append(f"Error testing asset upload/download: {str(e)}")
        
        return len(issues) == 0, issues 
   
    def verify_iam_roles(self) -> Tuple[bool, List[str]]:
        """Verify IAM roles and permissions"""
        issues = []
        
        # Check backend role
        backend_role_name = f"{self.project_name}-backend-role-{self.environment}"
        try:
            role = self.iam_client.get_role(RoleName=backend_role_name)
            print(f"✓ Backend IAM role exists: {backend_role_name}")
        except self.iam_client.exceptions.NoSuchEntityException:
            issues.append(f"Backend IAM role not found: {backend_role_name}")
        except Exception as e:
            issues.append(f"Error checking backend role: {str(e)}")
        
        # Check developer user
        developer_user_name = f"{self.project_name}-developer-{self.environment}"
        try:
            user = self.iam_client.get_user(UserName=developer_user_name)
            print(f"✓ Developer IAM user exists: {developer_user_name}")
        except self.iam_client.exceptions.NoSuchEntityException:
            issues.append(f"Developer IAM user not found: {developer_user_name}")
        except Exception as e:
            issues.append(f"Error checking developer user: {str(e)}")
        
        return len(issues) == 0, issues
    
    def test_folder_structure(self) -> Tuple[bool, List[str]]:
        """Test S3 folder structure"""
        issues = []
        required_prefixes = ['selfies/', 'game-assets/', 'advertisements/']
        
        try:
            # Test creating objects in each folder
            for prefix in required_prefixes:
                test_key = f"{prefix}test-{int(time.time())}.txt"
                test_content = f"Test file for {prefix}"
                
                # Upload test file
                self.s3_client.put_object(
                    Bucket=self.bucket_name,
                    Key=test_key,
                    Body=test_content.encode('utf-8'),
                    ContentType='text/plain'
                )
                
                # Verify it exists
                self.s3_client.head_object(Bucket=self.bucket_name, Key=test_key)
                print(f"✓ Folder structure test passed: {prefix}")
                
                # Clean up
                self.s3_client.delete_object(Bucket=self.bucket_name, Key=test_key)
            
        except Exception as e:
            issues.append(f"Error testing folder structure: {str(e)}")
        
        return len(issues) == 0, issues
    
    def test_performance(self) -> Tuple[bool, List[str]]:
        """Test performance of S3 and CloudFront"""
        issues = []
        
        try:
            # Test S3 upload performance
            test_data = b"x" * (1024 * 100)  # 100KB test file
            test_key = f"performance-test/test-{int(time.time())}.bin"
            
            start_time = time.time()
            self.s3_client.put_object(
                Bucket=self.bucket_name,
                Key=test_key,
                Body=test_data,
                ContentType='application/octet-stream'
            )
            upload_time = time.time() - start_time
            
            if upload_time < 5.0:  # Should upload 100KB in under 5 seconds
                print(f"✓ S3 upload performance good: {upload_time:.2f}s")
            else:
                issues.append(f"S3 upload slow: {upload_time:.2f}s")
            
            # Test S3 download performance
            start_time = time.time()
            response = self.s3_client.get_object(Bucket=self.bucket_name, Key=test_key)
            downloaded_data = response['Body'].read()
            download_time = time.time() - start_time
            
            if download_time < 3.0 and len(downloaded_data) == len(test_data):
                print(f"✓ S3 download performance good: {download_time:.2f}s")
            else:
                issues.append(f"S3 download slow: {download_time:.2f}s")
            
            # Test CloudFront performance (if available)
            if self.cloudfront_url:
                cloudfront_test_url = f"{self.cloudfront_url}/{test_key}"
                time.sleep(2)  # Wait for propagation
                
                try:
                    start_time = time.time()
                    cf_response = requests.get(cloudfront_test_url, timeout=10)
                    cf_download_time = time.time() - start_time
                    
                    if cf_response.status_code == 200 and cf_download_time < 3.0:
                        print(f"✓ CloudFront performance good: {cf_download_time:.2f}s")
                    else:
                        issues.append(f"CloudFront performance issue: {cf_download_time:.2f}s")
                except requests.RequestException:
                    issues.append("CloudFront performance test failed")
            
            # Clean up
            self.s3_client.delete_object(Bucket=self.bucket_name, Key=test_key)
            
        except Exception as e:
            issues.append(f"Error testing performance: {str(e)}")
        
        return len(issues) == 0, issues
    
    def run_comprehensive_verification(self) -> Dict:
        """Run all verification tests"""
        print("Starting comprehensive deployment verification...")
        print("=" * 60)
        
        verification_results = {
            'timestamp': datetime.now().isoformat(),
            'bucket_name': self.bucket_name,
            'cloudfront_url': self.cloudfront_url,
            'project_name': self.project_name,
            'environment': self.environment,
            'tests': {}
        }
        
        # Run all tests
        tests = [
            ('s3_bucket', self.verify_s3_bucket),
            ('cloudfront_distribution', self.verify_cloudfront_distribution),
            ('iam_roles', self.verify_iam_roles),
            ('asset_upload_download', self.test_asset_upload_download),
            ('folder_structure', self.test_folder_structure),
            ('performance', self.test_performance)
        ]
        
        all_passed = True
        
        for test_name, test_func in tests:
            print(f"\nRunning {test_name.replace('_', ' ').title()} Test...")
            print("-" * 40)
            
            try:
                passed, issues = test_func()
                verification_results['tests'][test_name] = {
                    'passed': passed,
                    'issues': issues
                }
                
                if not passed:
                    all_passed = False
                    print(f"✗ {test_name.replace('_', ' ').title()} test failed:")
                    for issue in issues:
                        print(f"  • {issue}")
                else:
                    print(f"✓ {test_name.replace('_', ' ').title()} test passed")
                    
            except Exception as e:
                all_passed = False
                verification_results['tests'][test_name] = {
                    'passed': False,
                    'issues': [f"Test execution error: {str(e)}"]
                }
                print(f"✗ {test_name.replace('_', ' ').title()} test error: {str(e)}")
        
        verification_results['overall_status'] = 'PASS' if all_passed else 'FAIL'
        
        return verification_results
    
    def print_verification_summary(self, results: Dict):
        """Print verification summary"""
        print("\n" + "=" * 60)
        print("DEPLOYMENT VERIFICATION SUMMARY")
        print("=" * 60)
        print(f"Project: {results['project_name']}")
        print(f"Environment: {results['environment']}")
        print(f"S3 Bucket: {results['bucket_name']}")
        print(f"CloudFront URL: {results['cloudfront_url']}")
        print(f"Timestamp: {results['timestamp']}")
        print(f"Overall Status: {results['overall_status']}")
        
        print("\nTEST RESULTS:")
        print("-" * 40)
        
        passed_count = 0
        total_count = len(results['tests'])
        
        for test_name, test_result in results['tests'].items():
            status = "✓ PASS" if test_result['passed'] else "✗ FAIL"
            print(f"{test_name.replace('_', ' ').title():<25} {status}")
            
            if test_result['passed']:
                passed_count += 1
            else:
                for issue in test_result['issues']:
                    print(f"  • {issue}")
        
        print(f"\nTests Passed: {passed_count}/{total_count}")
        
        if results['overall_status'] == 'PASS':
            print("\n🎉 ALL VERIFICATION TESTS PASSED!")
            print("Your S3 and CloudFront infrastructure is ready for production.")
        else:
            print("\n⚠ VERIFICATION ISSUES FOUND")
            print("Please review and fix the issues above before proceeding.")

def main():
    parser = argparse.ArgumentParser(description='Verify S3 and CloudFront deployment')
    parser.add_argument('--output', help='Output verification report to JSON file')
    parser.add_argument('--test', choices=['s3', 'cloudfront', 'iam', 'upload', 'structure', 'performance', 'all'],
                       default='all', help='Specific test to run')
    
    args = parser.parse_args()
    
    try:
        verifier = DeploymentVerifier()
        
        if args.test == 'all':
            results = verifier.run_comprehensive_verification()
            verifier.print_verification_summary(results)
            
            # Save report if requested
            if args.output:
                with open(args.output, 'w') as f:
                    json.dump(results, f, indent=2)
                print(f"\nVerification report saved to: {args.output}")
        else:
            # Run specific test
            test_map = {
                's3': verifier.verify_s3_bucket,
                'cloudfront': verifier.verify_cloudfront_distribution,
                'iam': verifier.verify_iam_roles,
                'upload': verifier.test_asset_upload_download,
                'structure': verifier.test_folder_structure,
                'performance': verifier.test_performance
            }
            
            if args.test in test_map:
                passed, issues = test_map[args.test]()
                status = "PASS" if passed else "FAIL"
                print(f"{args.test.title()} test: {status}")
                for issue in issues:
                    print(f"  • {issue}")
    
    except Exception as e:
        print(f"Error: {str(e)}")
        sys.exit(1)

if __name__ == "__main__":
    main()