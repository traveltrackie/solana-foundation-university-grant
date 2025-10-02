# Terraform Outputs for S3 and CloudFront Configuration

output "bucket_name" {
  description = "S3 Bucket Name for Assets"
  value       = aws_s3_bucket.assets_bucket.id
}

output "bucket_domain_name" {
  description = "S3 Bucket Domain Name"
  value       = aws_s3_bucket.assets_bucket.bucket_regional_domain_name
}

output "bucket_arn" {
  description = "S3 Bucket ARN"
  value       = aws_s3_bucket.assets_bucket.arn
}

output "cloudfront_distribution_id" {
  description = "CloudFront Distribution ID"
  value       = aws_cloudfront_distribution.assets_distribution.id
}

output "cloudfront_domain_name" {
  description = "CloudFront Distribution Domain Name"
  value       = aws_cloudfront_distribution.assets_distribution.domain_name
}

output "cloudfront_distribution_url" {
  description = "CloudFront Distribution URL"
  value       = "https://${aws_cloudfront_distribution.assets_distribution.domain_name}"
}

output "cloudfront_distribution_arn" {
  description = "CloudFront Distribution ARN"
  value       = aws_cloudfront_distribution.assets_distribution.arn
}

output "backend_role_arn" {
  description = "IAM Role ARN for Backend Application"
  value       = aws_iam_role.backend_role.arn
}

output "backend_instance_profile_name" {
  description = "IAM Instance Profile Name for Backend"
  value       = aws_iam_instance_profile.backend_instance_profile.name
}

output "developer_access_key_id" {
  description = "Access Key ID for Developer User"
  value       = aws_iam_access_key.developer_access_key.id
}

output "developer_secret_access_key" {
  description = "Secret Access Key for Developer User"
  value       = aws_iam_access_key.developer_access_key.secret
  sensitive   = true
}

# Environment configuration for backend
output "backend_env_config" {
  description = "Environment configuration for backend application"
  value = {
    S3_BUCKET_NAME                = aws_s3_bucket.assets_bucket.id
    AWS_REGION                   = var.aws_region
    CLOUDFRONT_DOMAIN_NAME       = aws_cloudfront_distribution.assets_distribution.domain_name
    CLOUDFRONT_DISTRIBUTION_URL  = "https://${aws_cloudfront_distribution.assets_distribution.domain_name}"
    CLOUDFRONT_DISTRIBUTION_ID   = aws_cloudfront_distribution.assets_distribution.id
    BACKEND_ROLE_ARN            = aws_iam_role.backend_role.arn
    AWS_ENABLED                 = "true"
  }
}

# Asset URLs for different types
output "asset_urls" {
  description = "Base URLs for different asset types"
  value = {
    game_assets     = "https://${aws_cloudfront_distribution.assets_distribution.domain_name}/game-assets/"
    advertisements  = "https://${aws_cloudfront_distribution.assets_distribution.domain_name}/advertisements/"
    selfies        = "https://${aws_cloudfront_distribution.assets_distribution.domain_name}/selfies/"
  }
}