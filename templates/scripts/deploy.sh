#!/bin/bash

# Campus Treasure Hunt Deployment Script
# This script helps deploy the application using the configuration templates

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
TEMPLATES_DIR="$PROJECT_ROOT/templates"

# Default values
ENVIRONMENT="development"
UNIVERSITY_NAME=""
DEPLOYMENT_TYPE="docker-compose"
AWS_REGION="us-east-1"
SKIP_CONFIRMATION=false

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to show usage
show_usage() {
    cat << EOF
Campus Treasure Hunt Deployment Script

Usage: $0 [OPTIONS]

Options:
    -e, --environment ENVIRONMENT    Environment (development|staging|production) [default: development]
    -u, --university UNIVERSITY      University name (lowercase, no spaces)
    -t, --type TYPE                  Deployment type (docker-compose|kubernetes|aws) [default: docker-compose]
    -r, --region REGION              AWS region [default: us-east-1]
    -y, --yes                        Skip confirmation prompts
    -h, --help                       Show this help message

Examples:
    $0 --environment development --university myuni
    $0 --environment production --university stanford --type aws --region us-west-2
    $0 --environment staging --type kubernetes --yes

EOF
}

# Function to parse command line arguments
parse_args() {
    while [[ $# -gt 0 ]]; do
        case $1 in
            -e|--environment)
                ENVIRONMENT="$2"
                shift 2
                ;;
            -u|--university)
                UNIVERSITY_NAME="$2"
                shift 2
                ;;
            -t|--type)
                DEPLOYMENT_TYPE="$2"
                shift 2
                ;;
            -r|--region)
                AWS_REGION="$2"
                shift 2
                ;;
            -y|--yes)
                SKIP_CONFIRMATION=true
                shift
                ;;
            -h|--help)
                show_usage
                exit 0
                ;;
            *)
                print_error "Unknown option: $1"
                show_usage
                exit 1
                ;;
        esac
    done
}

# Function to validate inputs
validate_inputs() {
    # Validate environment
    if [[ ! "$ENVIRONMENT" =~ ^(development|staging|production)$ ]]; then
        print_error "Invalid environment: $ENVIRONMENT"
        print_error "Must be one of: development, staging, production"
        exit 1
    fi

    # Validate deployment type
    if [[ ! "$DEPLOYMENT_TYPE" =~ ^(docker-compose|kubernetes|aws)$ ]]; then
        print_error "Invalid deployment type: $DEPLOYMENT_TYPE"
        print_error "Must be one of: docker-compose, kubernetes, aws"
        exit 1
    fi

    # Validate university name
    if [[ -z "$UNIVERSITY_NAME" ]]; then
        print_error "University name is required"
        print_error "Use --university flag to specify university name"
        exit 1
    fi

    if [[ ! "$UNIVERSITY_NAME" =~ ^[a-z0-9-]+$ ]]; then
        print_error "Invalid university name: $UNIVERSITY_NAME"
        print_error "Must contain only lowercase letters, numbers, and hyphens"
        exit 1
    fi
}

# Function to check prerequisites
check_prerequisites() {
    print_status "Checking prerequisites..."

    # Check if templates directory exists
    if [[ ! -d "$TEMPLATES_DIR" ]]; then
        print_error "Templates directory not found: $TEMPLATES_DIR"
        exit 1
    fi

    # Check Docker if using docker-compose
    if [[ "$DEPLOYMENT_TYPE" == "docker-compose" ]]; then
        if ! command -v docker &> /dev/null; then
            print_error "Docker is required but not installed"
            exit 1
        fi
        if ! command -v docker-compose &> /dev/null; then
            print_error "Docker Compose is required but not installed"
            exit 1
        fi
    fi

    # Check kubectl if using kubernetes
    if [[ "$DEPLOYMENT_TYPE" == "kubernetes" ]]; then
        if ! command -v kubectl &> /dev/null; then
            print_error "kubectl is required but not installed"
            exit 1
        fi
    fi

    # Check AWS CLI if using AWS
    if [[ "$DEPLOYMENT_TYPE" == "aws" ]]; then
        if ! command -v aws &> /dev/null; then
            print_error "AWS CLI is required but not installed"
            exit 1
        fi
    fi

    print_success "Prerequisites check passed"
}

# Function to copy and customize environment configuration
setup_environment_config() {
    print_status "Setting up environment configuration..."

    local env_template="$TEMPLATES_DIR/environments/$ENVIRONMENT/.env.template"
    local target_env="$PROJECT_ROOT/.env"

    if [[ ! -f "$env_template" ]]; then
        print_error "Environment template not found: $env_template"
        exit 1
    fi

    # Copy template
    cp "$env_template" "$target_env"

    # Replace placeholders
    sed -i.bak "s/Your University Name/$UNIVERSITY_NAME/g" "$target_env"
    sed -i.bak "s/YUN/$(echo $UNIVERSITY_NAME | tr '[:lower:]' '[:upper:]' | cut -c1-3)/g" "$target_env"
    sed -i.bak "s/youruniversity.edu/$UNIVERSITY_NAME.edu/g" "$target_env"
    sed -i.bak "s/us-east-1/$AWS_REGION/g" "$target_env"

    # Remove backup file
    rm "$target_env.bak"

    print_success "Environment configuration created: $target_env"
}

# Function to setup Docker Compose deployment
setup_docker_compose() {
    print_status "Setting up Docker Compose deployment..."

    local compose_template="$TEMPLATES_DIR/docker/docker-compose/$ENVIRONMENT.yml"
    local target_compose="$PROJECT_ROOT/docker-compose.yml"

    if [[ ! -f "$compose_template" ]]; then
        print_error "Docker Compose template not found: $compose_template"
        exit 1
    fi

    cp "$compose_template" "$target_compose"
    print_success "Docker Compose configuration created: $target_compose"

    # Start services
    if [[ "$SKIP_CONFIRMATION" == true ]] || confirm "Start Docker Compose services now?"; then
        print_status "Starting Docker Compose services..."
        cd "$PROJECT_ROOT"
        docker-compose up -d
        print_success "Docker Compose services started"
    fi
}

# Function to setup Kubernetes deployment
setup_kubernetes() {
    print_status "Setting up Kubernetes deployment..."

    local k8s_dir="$PROJECT_ROOT/k8s"
    mkdir -p "$k8s_dir"

    # Copy Kubernetes manifests
    cp -r "$TEMPLATES_DIR/docker/kubernetes/"* "$k8s_dir/"

    # Replace placeholders in manifests
    find "$k8s_dir" -name "*.yaml" -exec sed -i.bak "s/\${ENVIRONMENT}/$ENVIRONMENT/g" {} \;
    find "$k8s_dir" -name "*.yaml" -exec sed -i.bak "s/\${UNIVERSITY_SHORT_NAME}/$UNIVERSITY_NAME/g" {} \;
    find "$k8s_dir" -name "*.yaml" -exec sed -i.bak "s/\${UNIVERSITY_NAME}/$UNIVERSITY_NAME/g" {} \;

    # Remove backup files
    find "$k8s_dir" -name "*.bak" -delete

    print_success "Kubernetes manifests created in: $k8s_dir"

    # Apply manifests
    if [[ "$SKIP_CONFIRMATION" == true ]] || confirm "Apply Kubernetes manifests now?"; then
        print_status "Applying Kubernetes manifests..."
        kubectl apply -f "$k8s_dir/"
        print_success "Kubernetes manifests applied"
    fi
}

# Function to setup AWS deployment
setup_aws() {
    print_status "Setting up AWS deployment..."

    local aws_template="$TEMPLATES_DIR/aws/cloudformation/infrastructure.yaml"
    local stack_name="campus-treasure-hunt-$UNIVERSITY_NAME-$ENVIRONMENT"

    if [[ ! -f "$aws_template" ]]; then
        print_error "AWS CloudFormation template not found: $aws_template"
        exit 1
    fi

    # Deploy CloudFormation stack
    if [[ "$SKIP_CONFIRMATION" == true ]] || confirm "Deploy AWS CloudFormation stack '$stack_name'?"; then
        print_status "Deploying CloudFormation stack..."
        
        aws cloudformation deploy \
            --template-file "$aws_template" \
            --stack-name "$stack_name" \
            --parameter-overrides \
                Environment="$ENVIRONMENT" \
                UniversityName="$UNIVERSITY_NAME" \
            --capabilities CAPABILITY_IAM \
            --region "$AWS_REGION"

        print_success "CloudFormation stack deployed: $stack_name"
        
        # Get stack outputs
        print_status "Getting stack outputs..."
        aws cloudformation describe-stacks \
            --stack-name "$stack_name" \
            --region "$AWS_REGION" \
            --query 'Stacks[0].Outputs' \
            --output table
    fi
}

# Function to setup customization files
setup_customization() {
    print_status "Setting up customization files..."

    local custom_dir="$PROJECT_ROOT/customization"
    mkdir -p "$custom_dir"

    # Copy customization templates
    cp -r "$TEMPLATES_DIR/customization/"* "$custom_dir/"

    # Update university config
    local config_file="$custom_dir/branding/university-config.json"
    sed -i.bak "s/Your University Name/$UNIVERSITY_NAME/g" "$config_file"
    sed -i.bak "s/YUN/$(echo $UNIVERSITY_NAME | tr '[:lower:]' '[:upper:]' | cut -c1-3)/g" "$config_file"
    sed -i.bak "s/youruniversity.edu/$UNIVERSITY_NAME.edu/g" "$config_file"
    rm "$config_file.bak"

    print_success "Customization files created in: $custom_dir"
}

# Function to confirm actions
confirm() {
    if [[ "$SKIP_CONFIRMATION" == true ]]; then
        return 0
    fi
    
    local message="$1"
    echo -n -e "${YELLOW}$message [y/N]: ${NC}"
    read -r response
    case "$response" in
        [yY][eE][sS]|[yY])
            return 0
            ;;
        *)
            return 1
            ;;
    esac
}

# Function to show deployment summary
show_summary() {
    cat << EOF

${GREEN}=== Deployment Summary ===${NC}

Environment: $ENVIRONMENT
University: $UNIVERSITY_NAME
Deployment Type: $DEPLOYMENT_TYPE
AWS Region: $AWS_REGION

Files Created:
- Environment configuration: .env
- Customization files: customization/
$(if [[ "$DEPLOYMENT_TYPE" == "docker-compose" ]]; then echo "- Docker Compose: docker-compose.yml"; fi)
$(if [[ "$DEPLOYMENT_TYPE" == "kubernetes" ]]; then echo "- Kubernetes manifests: k8s/"; fi)

Next Steps:
1. Review and customize the configuration files
2. Update branding and content in customization/
3. Test the deployment in your environment
4. Configure monitoring and backups

For more information, see the documentation in docs/

EOF
}

# Main function
main() {
    echo -e "${BLUE}Campus Treasure Hunt Deployment Script${NC}"
    echo "======================================"
    echo

    parse_args "$@"
    validate_inputs
    check_prerequisites

    # Show configuration summary
    cat << EOF
${YELLOW}Deployment Configuration:${NC}
- Environment: $ENVIRONMENT
- University: $UNIVERSITY_NAME
- Deployment Type: $DEPLOYMENT_TYPE
- AWS Region: $AWS_REGION

EOF

    if [[ "$SKIP_CONFIRMATION" == false ]]; then
        if ! confirm "Proceed with deployment?"; then
            print_warning "Deployment cancelled"
            exit 0
        fi
    fi

    # Setup environment configuration
    setup_environment_config

    # Setup customization files
    setup_customization

    # Setup deployment based on type
    case "$DEPLOYMENT_TYPE" in
        docker-compose)
            setup_docker_compose
            ;;
        kubernetes)
            setup_kubernetes
            ;;
        aws)
            setup_aws
            ;;
    esac

    show_summary
    print_success "Deployment setup completed successfully!"
}

# Run main function
main "$@"