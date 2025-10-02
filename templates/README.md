# Configuration Template System

This directory contains configuration templates for deploying the Campus Treasure Hunt application across different environments and universities.

## Directory Structure

```
templates/
├── environments/           # Environment-specific configurations
│   ├── development/       # Development environment
│   ├── staging/          # Staging environment
│   └── production/       # Production environment
├── docker/               # Docker deployment templates
│   ├── docker-compose/   # Docker Compose configurations
│   └── kubernetes/       # Kubernetes manifests
├── aws/                  # AWS infrastructure templates
│   ├── cloudformation/   # CloudFormation templates
│   └── terraform/        # Terraform configurations
└── customization/        # University-specific customization
    ├── branding/         # Branding templates
    ├── content/          # Content templates
    └── locations/        # Location-specific configurations
```

## Usage

1. **Environment Setup**: Copy the appropriate environment template and customize for your needs
2. **Docker Deployment**: Use docker-compose templates for containerized deployment
3. **AWS Infrastructure**: Deploy using CloudFormation or Terraform templates
4. **University Customization**: Customize branding, content, and locations for your institution

## Quick Start

1. Choose your environment template from `environments/`
2. Copy the template files to your project root
3. Update configuration values for your specific setup
4. Deploy using the provided Docker or AWS templates
5. Customize branding and content using the customization templates

For detailed instructions, see the deployment guide in each template directory.