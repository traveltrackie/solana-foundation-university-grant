# PowerShell Script for AWS Infrastructure Deployment
# Student Orientation Treasure Hunt - S3 and CloudFront Setup

param(
    [Parameter(Mandatory=$false)]
    [ValidateSet("deploy", "delete", "status", "outputs")]
    [string]$Action = "deploy",
    
    [Parameter(Mandatory=$false)]
    [string]$Environment = "dev",
    
    [Parameter(Mandatory=$false)]
    [string]$Region = "eu-west-1",
    
    [Parameter(Mandatory=$false)]
    [string]$ProjectName = "tudublin-treasure-hunt"
)

# Configuration
$StackName = "$ProjectName-infrastructure"
$TemplateFile = "aws-s3-cloudfront.yml"

# Colors for output
$Colors = @{
    Info = "Cyan"
    Success = "Green"
    Warning = "Yellow"
    Error = "Red"
}

function Write-Status {
    param([string]$Message, [string]$Type = "Info")
    Write-Host "[$(Get-Date -Format 'HH:mm:ss')] " -NoNewline
    Write-Host $Message -ForegroundColor $Colors[$Type]
}

function Test-AWSCli {
    Write-Status "Checking AWS CLI configuration..." "Info"
    
    try {
        $null = aws --version
    }
    catch {
        Write-Status "AWS CLI is not installed. Please install it first." "Error"
        exit 1
    }
    
    try {
        $null = aws sts get-caller-identity 2>$null
        Write-Status "AWS CLI is configured and ready" "Success"
    }
    catch {
        Write-Status "AWS CLI is not configured. Please run 'aws configure' first." "Error"
        exit 1
    }
}

function Test-Template {
    Write-Status "Validating CloudFormation template..." "Info"
    
    try {
        $result = aws cloudformation validate-template --template-body "file://$TemplateFile" --region $Region 2>&1
        if ($LASTEXITCODE -eq 0) {
            Write-Status "Template validation passed" "Success"
        } else {
            Write-Status "Template validation failed: $result" "Error"
            exit 1
        }
    }
    catch {
        Write-Status "Template validation failed: $_" "Error"
        exit 1
    }
}

function Test-StackExists {
    try {
        $null = aws cloudformation describe-stacks --stack-name $StackName --region $Region 2>$null
        return $LASTEXITCODE -eq 0
    }
    catch {
        return $false
    }
}

function Deploy-Stack {
    $stackExists = Test-StackExists
    
    if ($stackExists) {
        Write-Status "Stack exists. Updating stack: $StackName" "Info"
        $action = "update"
        
        aws cloudformation update-stack `
            --stack-name $StackName `
            --template-body "file://$TemplateFile" `
            --parameters "ParameterKey=Environment,ParameterValue=$Environment" "ParameterKey=ProjectName,ParameterValue=$ProjectName" `
            --capabilities CAPABILITY_NAMED_IAM `
            --region $Region
    } else {
        Write-Status "Creating new stack: $StackName" "Info"
        $action = "create"
        
        aws cloudformation create-stack `
            --stack-name $StackName `
            --template-body "file://$TemplateFile" `
            --parameters "ParameterKey=Environment,ParameterValue=$Environment" "ParameterKey=ProjectName,ParameterValue=$ProjectName" `
            --capabilities CAPABILITY_NAMED_IAM `
            --region $Region
    }
    
    if ($LASTEXITCODE -ne 0) {
        Write-Status "Failed to $action stack" "Error"
        exit 1
    }
    
    Write-Status "Waiting for stack $action to complete..." "Info"
    
    if ($action -eq "create") {
        aws cloudformation wait stack-create-complete --stack-name $StackName --region $Region
    } else {
        aws cloudformation wait stack-update-complete --stack-name $StackName --region $Region
    }
    
    if ($LASTEXITCODE -eq 0) {
        Write-Status "Stack $action completed successfully" "Success"
    } else {
        Write-Status "Stack $action failed or timed out" "Error"
        exit 1
    }
}

function Get-StackOutputs {
    Write-Status "Retrieving stack outputs..." "Info"
    
    aws cloudformation describe-stacks `
        --stack-name $StackName `
        --region $Region `
        --query 'Stacks[0].Outputs[*].[OutputKey,OutputValue]' `
        --output table
}

function New-EnvFile {
    Write-Status "Creating environment configuration file..." "Info"
    
    # Get stack outputs in JSON format
    $outputs = aws cloudformation describe-stacks `
        --stack-name $StackName `
        --region $Region `
        --query 'Stacks[0].Outputs' `
        --output json | ConvertFrom-Json
    
    # Extract values
    $bucketName = ($outputs | Where-Object { $_.OutputKey -eq "BucketName" }).OutputValue
    $cloudfrontDomain = ($outputs | Where-Object { $_.OutputKey -eq "CloudFrontDomainName" }).OutputValue
    $cloudfrontUrl = ($outputs | Where-Object { $_.OutputKey -eq "CloudFrontDistributionURL" }).OutputValue
    $backendRoleArn = ($outputs | Where-Object { $_.OutputKey -eq "BackendRoleArn" }).OutputValue
    $accessKeyId = ($outputs | Where-Object { $_.OutputKey -eq "DeveloperAccessKeyId" }).OutputValue
    $secretAccessKey = ($outputs | Where-Object { $_.OutputKey -eq "DeveloperSecretAccessKey" }).OutputValue
    
    # Create environment file content
    $envContent = @"
# AWS Infrastructure Configuration
# Generated by Deploy-AWSInfrastructure.ps1 on $(Get-Date)

# S3 Configuration
S3_BUCKET_NAME=$bucketName
AWS_REGION=$Region

# CloudFront Configuration
CLOUDFRONT_DOMAIN_NAME=$cloudfrontDomain
CLOUDFRONT_DISTRIBUTION_URL=$cloudfrontUrl

# IAM Configuration
BACKEND_ROLE_ARN=$backendRoleArn

# Developer Access Keys (for development only)
AWS_ACCESS_KEY_ID=$accessKeyId
AWS_SECRET_ACCESS_KEY=$secretAccessKey

# Enable AWS services
AWS_ENABLED=true
"@
    
    # Write to file
    $envFilePath = Join-Path $PSScriptRoot "..\backend\.env.aws"
    $envContent | Out-File -FilePath $envFilePath -Encoding UTF8
    
    Write-Status "Environment file created: $envFilePath" "Success"
    Write-Status "Remember to add AWS credentials to your main .env file for production use" "Warning"
}

function Add-SampleAssets {
    Write-Status "Uploading sample game assets..." "Info"
    
    # Get bucket name from stack outputs
    $outputs = aws cloudformation describe-stacks `
        --stack-name $StackName `
        --region $Region `
        --query 'Stacks[0].Outputs[?OutputKey==`BucketName`].OutputValue' `
        --output text
    
    $bucketName = $outputs.Trim()
    
    # Create sample asset structure
    $sampleAssetsDir = Join-Path $PSScriptRoot "sample-assets"
    $gameAssetsDir = Join-Path $sampleAssetsDir "game-assets"
    $adAssetsDir = Join-Path $sampleAssetsDir "advertisements"
    
    New-Item -ItemType Directory -Path $gameAssetsDir -Force | Out-Null
    New-Item -ItemType Directory -Path $adAssetsDir -Force | Out-Null
    
    # Create placeholder files
    "Sample game asset" | Out-File -FilePath (Join-Path $gameAssetsDir "sample-asset.txt") -Encoding UTF8
    "Sample advertisement" | Out-File -FilePath (Join-Path $adAssetsDir "sample-ad.txt") -Encoding UTF8
    
    # Upload to S3
    aws s3 cp $sampleAssetsDir "s3://$bucketName/" --recursive --region $Region
    
    if ($LASTEXITCODE -eq 0) {
        Write-Status "Sample assets uploaded to S3" "Success"
    } else {
        Write-Status "Failed to upload sample assets" "Warning"
    }
    
    # Clean up local files
    Remove-Item -Path $sampleAssetsDir -Recurse -Force -ErrorAction SilentlyContinue
}

function Test-CloudFront {
    Write-Status "Testing CloudFront distribution..." "Info"
    
    $outputs = aws cloudformation describe-stacks `
        --stack-name $StackName `
        --region $Region `
        --query 'Stacks[0].Outputs[?OutputKey==`CloudFrontDistributionURL`].OutputValue' `
        --output text
    
    $cloudfrontUrl = $outputs.Trim()
    
    Write-Status "CloudFront URL: $cloudfrontUrl" "Info"
    Write-Status "Testing asset access..." "Info"
    
    try {
        $response = Invoke-WebRequest -Uri "$cloudfrontUrl/game-assets/sample-asset.txt" -Method Head -ErrorAction SilentlyContinue
        if ($response.StatusCode -eq 200) {
            Write-Status "CloudFront distribution is working correctly" "Success"
        } else {
            Write-Status "CloudFront distribution may still be deploying. It can take up to 15 minutes." "Warning"
        }
    }
    catch {
        Write-Status "CloudFront distribution may still be deploying. It can take up to 15 minutes." "Warning"
    }
}

function Remove-Stack {
    Write-Status "Deleting stack: $StackName" "Warning"
    
    aws cloudformation delete-stack --stack-name $StackName --region $Region
    
    if ($LASTEXITCODE -eq 0) {
        Write-Status "Waiting for stack deletion to complete..." "Info"
        aws cloudformation wait stack-delete-complete --stack-name $StackName --region $Region
        
        if ($LASTEXITCODE -eq 0) {
            Write-Status "Stack deleted successfully" "Success"
        } else {
            Write-Status "Stack deletion failed or timed out" "Error"
        }
    } else {
        Write-Status "Failed to initiate stack deletion" "Error"
    }
}

function Show-Status {
    if (Test-StackExists) {
        Write-Status "Stack exists. Current outputs:" "Info"
        Get-StackOutputs
    } else {
        Write-Status "Stack does not exist" "Warning"
    }
}

# Main execution
function Main {
    Write-Status "Starting AWS infrastructure deployment for TU Dublin Treasure Hunt" "Info"
    Write-Status "Stack Name: $StackName" "Info"
    Write-Status "Region: $Region" "Info"
    Write-Status "Environment: $Environment" "Info"
    Write-Host ""
    
    # Change to infrastructure directory
    Set-Location $PSScriptRoot
    
    switch ($Action) {
        "deploy" {
            Test-AWSCli
            Test-Template
            Deploy-Stack
            Get-StackOutputs
            New-EnvFile
            Add-SampleAssets
            Test-CloudFront
            
            Write-Host ""
            Write-Status "AWS infrastructure deployment completed successfully!" "Success"
            Write-Status "Next steps:" "Info"
            Write-Host "  1. Update your backend/.env file with the AWS configuration"
            Write-Host "  2. Deploy your application using the new S3 bucket and CloudFront distribution"
            Write-Host "  3. Upload your game assets and advertisements to the S3 bucket"
            Write-Host ""
            Write-Status "Useful commands:" "Info"
            Write-Host "  - View stack in AWS Console: https://console.aws.amazon.com/cloudformation/home?region=$Region#/stacks/stackinfo?stackId=$StackName"
            Write-Host "  - Delete stack: .\Deploy-AWSInfrastructure.ps1 -Action delete"
        }
        "delete" {
            Remove-Stack
        }
        "status" {
            Show-Status
        }
        "outputs" {
            Get-StackOutputs
        }
    }
}

# Execute main function
Main