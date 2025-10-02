#!/usr/bin/env python3
"""
IAM Policy Validation Script
Student Orientation Treasure Hunt - Validate IAM roles and policies

This script validates IAM roles and policies for security best practices:
- Backend role permissions
- Developer user permissions
- S3 bucket policies
- CloudFront access policies
"""

import os
import sys
import boto3
import json
from datetime import datetime
from typing import Dict, List, Optional, Tuple
import argparse

class IAMPolicyValidator:
    """Validate IAM policies for security and functionality"""
    
    def __init__(self):
        self.region = os.getenv('AWS_REGION', 'eu-west-1')
        self.bucket_name = os.getenv('S3_BUCKET_NAME')
        self.project_name = os.getenv('PROJECT_NAME', 'tudublin-treasure-hunt')
        self.environment = os.getenv('ENVIRONMENT', 'dev')
        
        self.iam_client = boto3.client('iam', region_name=self.region)
        self.s3_client = boto3.client('s3', region_name=self.region)
        self.cloudfront_client = boto3.client('cloudfront', region_name=self.region)
    
    def validate_backend_role(self) -> Tuple[bool, List[str]]:
        """Validate backend IAM role and policies"""
        role_name = f"{self.project_name}-backend-role-{self.environment}"
        issues = []
        
        try:
            # Check if role exists
            role = self.iam_client.get_role(RoleName=role_name)
            print(f"✓ Backend role exists: {role_name}")
            
            # Validate assume role policy
            assume_policy = role['Role']['AssumeRolePolicyDocument']
            if not self._validate_assume_role_policy(assume_policy):
                issues.append("Invalid assume role policy")
            
            # Check attached policies
            attached_policies = self.iam_client.list_attached_role_policies(RoleName=role_name)
            inline_policies = self.iam_client.list_role_policies(RoleName=role_name)
            
            # Validate S3 permissions
            s3_valid = self._validate_s3_permissions(role_name, inline_policies['PolicyNames'])
            if not s3_valid:
                issues.append("Invalid S3 permissions")
            
            # Validate CloudFront permissions
            cf_valid = self._validate_cloudfront_permissions(role_name, inline_policies['PolicyNames'])
            if not cf_valid:
                issues.append("Invalid CloudFront permissions")
            
        except self.iam_client.exceptions.NoSuchEntityException:
            issues.append(f"Backend role not found: {role_name}")
            return False, issues
        except Exception as e:
            issues.append(f"Error validating backend role: {str(e)}")
            return False, issues
        
        return len(issues) == 0, issues
    
    def validate_developer_user(self) -> Tuple[bool, List[str]]:
        """Validate developer IAM user and policies"""
        user_name = f"{self.project_name}-developer-{self.environment}"
        issues = []
        
        try:
            # Check if user exists
            user = self.iam_client.get_user(UserName=user_name)
            print(f"✓ Developer user exists: {user_name}")
            
            # Check user policies
            user_policies = self.iam_client.list_user_policies(UserName=user_name)
            
            # Validate developer permissions
            dev_valid = self._validate_developer_permissions(user_name, user_policies['PolicyNames'])
            if not dev_valid:
                issues.append("Invalid developer permissions")
            
            # Check for access keys
            access_keys = self.iam_client.list_access_keys(UserName=user_name)
            if len(access_keys['AccessKeyMetadata']) == 0:
                issues.append("No access keys found for developer user")
            
        except self.iam_client.exceptions.NoSuchEntityException:
            issues.append(f"Developer user not found: {user_name}")
            return False, issues
        except Exception as e:
            issues.append(f"Error validating developer user: {str(e)}")
            return False, issues
        
        return len(issues) == 0, issues 
   
    def validate_s3_bucket_policy(self) -> Tuple[bool, List[str]]:
        """Validate S3 bucket policy"""
        issues = []
        
        if not self.bucket_name:
            issues.append("S3_BUCKET_NAME not configured")
            return False, issues
        
        try:
            # Get bucket policy
            policy_response = self.s3_client.get_bucket_policy(Bucket=self.bucket_name)
            policy = json.loads(policy_response['Policy'])
            
            # Validate CloudFront access
            cf_access_found = False
            for statement in policy.get('Statement', []):
                if (statement.get('Principal', {}).get('Service') == 'cloudfront.amazonaws.com' and
                    's3:GetObject' in statement.get('Action', [])):
                    cf_access_found = True
                    break
            
            if not cf_access_found:
                issues.append("CloudFront access not properly configured in bucket policy")
            
            print(f"✓ S3 bucket policy validated: {self.bucket_name}")
            
        except self.s3_client.exceptions.NoSuchBucketPolicy:
            issues.append("No bucket policy found")
        except Exception as e:
            issues.append(f"Error validating bucket policy: {str(e)}")
        
        return len(issues) == 0, issues
    
    def validate_cloudfront_distribution(self) -> Tuple[bool, List[str]]:
        """Validate CloudFront distribution configuration"""
        issues = []
        
        try:
            # List distributions to find ours
            distributions = self.cloudfront_client.list_distributions()
            
            target_distribution = None
            for dist in distributions.get('DistributionList', {}).get('Items', []):
                # Check if this distribution points to our S3 bucket
                for origin in dist.get('Origins', {}).get('Items', []):
                    if self.bucket_name and self.bucket_name in origin.get('DomainName', ''):
                        target_distribution = dist
                        break
                if target_distribution:
                    break
            
            if not target_distribution:
                issues.append("CloudFront distribution not found for S3 bucket")
                return False, issues
            
            # Validate distribution settings
            if target_distribution['Enabled'] != True:
                issues.append("CloudFront distribution is not enabled")
            
            # Check cache behaviors
            default_behavior = target_distribution.get('DefaultCacheBehavior', {})
            if default_behavior.get('ViewerProtocolPolicy') != 'redirect-to-https':
                issues.append("CloudFront not configured to redirect to HTTPS")
            
            print(f"✓ CloudFront distribution validated: {target_distribution['Id']}")
            
        except Exception as e:
            issues.append(f"Error validating CloudFront distribution: {str(e)}")
        
        return len(issues) == 0, issues
    
    def _validate_assume_role_policy(self, policy: Dict) -> bool:
        """Validate assume role policy document"""
        try:
            statements = policy.get('Statement', [])
            for statement in statements:
                if (statement.get('Effect') == 'Allow' and
                    statement.get('Action') == 'sts:AssumeRole'):
                    principals = statement.get('Principal', {}).get('Service', [])
                    if isinstance(principals, str):
                        principals = [principals]
                    
                    required_services = ['ec2.amazonaws.com', 'ecs-tasks.amazonaws.com']
                    if all(service in principals for service in required_services):
                        return True
            return False
        except Exception:
            return False
    
    def _validate_s3_permissions(self, role_name: str, policy_names: List[str]) -> bool:
        """Validate S3 permissions in role policies"""
        try:
            for policy_name in policy_names:
                if 'S3' in policy_name:
                    policy = self.iam_client.get_role_policy(
                        RoleName=role_name,
                        PolicyName=policy_name
                    )
                    
                    policy_doc = policy['PolicyDocument']
                    statements = policy_doc.get('Statement', [])
                    
                    # Check for required S3 permissions
                    has_get_object = False
                    has_put_object = False
                    has_list_bucket = False
                    
                    for statement in statements:
                        actions = statement.get('Action', [])
                        if isinstance(actions, str):
                            actions = [actions]
                        
                        if 's3:GetObject' in actions:
                            has_get_object = True
                        if 's3:PutObject' in actions:
                            has_put_object = True
                        if 's3:ListBucket' in actions:
                            has_list_bucket = True
                    
                    return has_get_object and has_put_object and has_list_bucket
            
            return False
        except Exception:
            return False
    
    def _validate_cloudfront_permissions(self, role_name: str, policy_names: List[str]) -> bool:
        """Validate CloudFront permissions in role policies"""
        try:
            for policy_name in policy_names:
                if 'CloudFront' in policy_name:
                    policy = self.iam_client.get_role_policy(
                        RoleName=role_name,
                        PolicyName=policy_name
                    )
                    
                    policy_doc = policy['PolicyDocument']
                    statements = policy_doc.get('Statement', [])
                    
                    # Check for CloudFront invalidation permissions
                    for statement in statements:
                        actions = statement.get('Action', [])
                        if isinstance(actions, str):
                            actions = [actions]
                        
                        if 'cloudfront:CreateInvalidation' in actions:
                            return True
            
            return False
        except Exception:
            return False
    
    def _validate_developer_permissions(self, user_name: str, policy_names: List[str]) -> bool:
        """Validate developer user permissions"""
        try:
            for policy_name in policy_names:
                policy = self.iam_client.get_user_policy(
                    UserName=user_name,
                    PolicyName=policy_name
                )
                
                policy_doc = policy['PolicyDocument']
                statements = policy_doc.get('Statement', [])
                
                # Check for S3 full access
                for statement in statements:
                    actions = statement.get('Action', [])
                    if isinstance(actions, str):
                        actions = [actions]
                    
                    if 's3:*' in actions:
                        return True
            
            return False
        except Exception:
            return False
    
    def generate_security_report(self) -> Dict:
        """Generate comprehensive security validation report"""
        report = {
            'timestamp': datetime.now().isoformat(),
            'bucket_name': self.bucket_name,
            'project_name': self.project_name,
            'environment': self.environment,
            'validations': {}
        }
        
        # Validate backend role
        backend_valid, backend_issues = self.validate_backend_role()
        report['validations']['backend_role'] = {
            'valid': backend_valid,
            'issues': backend_issues
        }
        
        # Validate developer user
        dev_valid, dev_issues = self.validate_developer_user()
        report['validations']['developer_user'] = {
            'valid': dev_valid,
            'issues': dev_issues
        }
        
        # Validate S3 bucket policy
        s3_valid, s3_issues = self.validate_s3_bucket_policy()
        report['validations']['s3_bucket_policy'] = {
            'valid': s3_valid,
            'issues': s3_issues
        }
        
        # Validate CloudFront distribution
        cf_valid, cf_issues = self.validate_cloudfront_distribution()
        report['validations']['cloudfront_distribution'] = {
            'valid': cf_valid,
            'issues': cf_issues
        }
        
        # Overall status
        all_valid = all(v['valid'] for v in report['validations'].values())
        report['overall_status'] = 'PASS' if all_valid else 'FAIL'
        
        return report
    
    def print_security_report(self, report: Dict):
        """Print formatted security validation report"""
        print("\n" + "="*60)
        print("IAM SECURITY VALIDATION REPORT")
        print("="*60)
        print(f"Project: {report['project_name']}")
        print(f"Environment: {report['environment']}")
        print(f"Bucket: {report['bucket_name']}")
        print(f"Generated: {report['timestamp']}")
        print(f"Overall Status: {report['overall_status']}")
        
        print("\nVALIDATION RESULTS:")
        print("-" * 40)
        
        for component, result in report['validations'].items():
            status = "✓ PASS" if result['valid'] else "✗ FAIL"
            print(f"{component.replace('_', ' ').title():<25} {status}")
            
            if result['issues']:
                for issue in result['issues']:
                    print(f"  • {issue}")
        
        if report['overall_status'] == 'FAIL':
            print("\n⚠ SECURITY ISSUES FOUND")
            print("Please review and fix the issues above before deploying to production.")
        else:
            print("\n✓ ALL SECURITY VALIDATIONS PASSED")

def main():
    parser = argparse.ArgumentParser(description='Validate IAM policies and security configuration')
    parser.add_argument('--output', help='Output report to JSON file')
    parser.add_argument('--component', choices=['backend', 'developer', 's3', 'cloudfront', 'all'],
                       default='all', help='Component to validate')
    
    args = parser.parse_args()
    
    try:
        validator = IAMPolicyValidator()
        
        if args.component == 'all':
            report = validator.generate_security_report()
            validator.print_security_report(report)
        else:
            # Validate specific component
            if args.component == 'backend':
                valid, issues = validator.validate_backend_role()
            elif args.component == 'developer':
                valid, issues = validator.validate_developer_user()
            elif args.component == 's3':
                valid, issues = validator.validate_s3_bucket_policy()
            elif args.component == 'cloudfront':
                valid, issues = validator.validate_cloudfront_distribution()
            
            status = "PASS" if valid else "FAIL"
            print(f"{args.component.title()} validation: {status}")
            for issue in issues:
                print(f"  • {issue}")
        
        # Save report to file if requested
        if args.output and args.component == 'all':
            with open(args.output, 'w') as f:
                json.dump(report, f, indent=2)
            print(f"\nReport saved to: {args.output}")
    
    except Exception as e:
        print(f"Error: {str(e)}")
        sys.exit(1)

if __name__ == "__main__":
    main()