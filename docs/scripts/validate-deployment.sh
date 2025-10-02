#!/bin/bash

# Dublin Treasure Hunt - Comprehensive Deployment Validation Script
# This script validates all aspects of the deployment including infrastructure,
# application functionality, security, and performance.

set -e

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LOG_FILE="/tmp/dublin-treasure-hunt-validation.log"
RESULTS_FILE="/tmp/dublin-treasure-hunt-results.json"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Counters
TOTAL_TESTS=0
PASSED_TESTS=0
FAILED_TESTS=0
WARNING_TESTS=0

# Initialize results
echo '{"timestamp": "'$(date -u +%Y-%m-%dT%H:%M:%SZ)'", "tests": []}' > "$RESULTS_FILE"

# Logging function
log() {
    echo "$(date '+%Y-%m-%d %H:%M:%S') - $1" | tee -a "$LOG_FILE"
}

# Test result function
test_result() {
    local test_name="$1"
    local status="$2"
    local message="$3"
    local details="$4"
    
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
    
    case "$status" in
        "PASS")
            echo -e "${GREEN}✅ $test_name: PASSED${NC}"
            PASSED_TESTS=$((PASSED_TESTS + 1))
            ;;
        "FAIL")
            echo -e "${RED}❌ $test_name: FAILED${NC}"
            echo -e "${RED}   $message${NC}"
            FAILED_TESTS=$((FAILED_TESTS + 1))
            ;;
        "WARN")
            echo -e "${YELLOW}⚠️  $test_name: WARNING${NC}"
            echo -e "${YELLOW}   $message${NC}"
            WARNING_TESTS=$((WARNING_TESTS + 1))
            ;;
    esac
    
    if [[ -n "$details" ]]; then
        echo -e "${BLUE}   Details: $details${NC}"
    fi
    
    # Add to results JSON
    local temp_file=$(mktemp)
    jq --arg name "$test_name" --arg status "$status" --arg message "$message" --arg details "$details" \
       '.tests += [{"name": $name, "status": $status, "message": $message, "details": $details, "timestamp": now | strftime("%Y-%m-%dT%H:%M:%SZ")}]' \
       "$RESULTS_FILE" > "$temp_file" && mv "$temp_file" "$RESULTS_FILE"
    
    log "$test_name: $status - $message"
}

# Configuration validation
validate_config() {
    echo -e "${BLUE}=== Configuration Validation ===${NC}"
    
    # Check if configuration files exist
    if [[ -f "backend/.env" ]]; then
        test_result "Backend Environment File" "PASS" "backend/.env exists"
    else
        test_result "Backend Environment File" "FAIL" "backend/.env not found"
    fi
    
    if [[ -f "frontend/.env" ]]; then
        test_result "Frontend Environment File" "PASS" "frontend/.env exists"
    else
        test_result "Frontend Environment File" "FAIL" "frontend/.env not found"
    fi
    
    # Check required environment variables
    if [[ -f "backend/.env" ]]; then
        source backend/.env
        
        local required_vars=("FLASK_ENV")
        local optional_vars=("AWS_ENABLED" "SOLANA_RPC_URL" "TOKEN_MINT_ADDRESS")
        
        for var in "${required_vars[@]}"; do
            if [[ -n "${!var}" ]]; then
                test_result "Required Variable: $var" "PASS" "Variable is set"
            else
                test_result "Required Variable: $var" "FAIL" "Variable is not set"
            fi
        done
        
        for var in "${optional_vars[@]}"; do
            if [[ -n "${!var}" ]]; then
                test_result "Optional Variable: $var" "PASS" "Variable is set: ${!var}"
            else
                test_result "Optional Variable: $var" "WARN" "Variable is not set"
            fi
        done
    fi
}

# Prerequisites validation
validate_prerequisites() {
    echo -e "${BLUE}=== Prerequisites Validation ===${NC}"
    
    # Check Node.js version
    if command -v node &> /dev/null; then
        local node_version=$(node --version | cut -d'v' -f2)
        local required_version="16.0.0"
        
        if [[ $(echo "$node_version >= $required_version" | bc -l 2>/dev/null || echo "0") -eq 1 ]]; then
            test_result "Node.js Version" "PASS" "Version $node_version meets requirement (>= $required_version)"
        else
            test_result "Node.js Version" "FAIL" "Version $node_version is below requirement (>= $required_version)"
        fi
    else
        test_result "Node.js Installation" "FAIL" "Node.js is not installed"
    fi
    
    # Check Python version
    if command -v python3 &> /dev/null; then
        local python_version=$(python3 --version | cut -d' ' -f2)
        local required_version="3.8.0"
        
        if [[ $(echo "$python_version >= $required_version" | bc -l 2>/dev/null || echo "0") -eq 1 ]]; then
            test_result "Python Version" "PASS" "Version $python_version meets requirement (>= $required_version)"
        else
            test_result "Python Version" "FAIL" "Version $python_version is below requirement (>= $required_version)"
        fi
    else
        test_result "Python Installation" "FAIL" "Python3 is not installed"
    fi
    
    # Check Docker
    if command -v docker &> /dev/null; then
        local docker_version=$(docker --version | grep -oE '[0-9]+\.[0-9]+\.[0-9]+' | head -1)
        test_result "Docker Installation" "PASS" "Docker version $docker_version is installed"
        
        # Check if Docker daemon is running
        if docker info &> /dev/null; then
            test_result "Docker Daemon" "PASS" "Docker daemon is running"
        else
            test_result "Docker Daemon" "FAIL" "Docker daemon is not running"
        fi
    else
        test_result "Docker Installation" "WARN" "Docker is not installed (optional for non-containerized deployment)"
    fi
    
    # Check system resources
    local memory_gb=$(free -g | awk '/^Mem:/{print $2}')
    if [[ $memory_gb -ge 4 ]]; then
        test_result "System Memory" "PASS" "${memory_gb}GB available (>= 4GB required)"
    else
        test_result "System Memory" "WARN" "${memory_gb}GB available (4GB recommended)"
    fi
    
    local disk_gb=$(df -BG / | awk 'NR==2{print $4}' | sed 's/G//')
    if [[ $disk_gb -ge 20 ]]; then
        test_result "Disk Space" "PASS" "${disk_gb}GB available (>= 20GB required)"
    else
        test_result "Disk Space" "FAIL" "${disk_gb}GB available (20GB required)"
    fi
}

# Dependencies validation
validate_dependencies() {
    echo -e "${BLUE}=== Dependencies Validation ===${NC}"
    
    # Check backend dependencies
    if [[ -f "backend/requirements.txt" ]]; then
        cd backend
        if python3 -m pip check &> /dev/null; then
            test_result "Backend Dependencies" "PASS" "All Python dependencies are satisfied"
        else
            test_result "Backend Dependencies" "FAIL" "Python dependency conflicts detected"
        fi
        cd ..
    else
        test_result "Backend Requirements File" "FAIL" "backend/requirements.txt not found"
    fi
    
    # Check frontend dependencies
    if [[ -f "frontend/package.json" ]]; then
        cd frontend
        if [[ -d "node_modules" ]]; then
            # Check for security vulnerabilities
            if npm audit --audit-level high &> /dev/null; then
                test_result "Frontend Security Audit" "PASS" "No high-severity vulnerabilities found"
            else
                test_result "Frontend Security Audit" "WARN" "Security vulnerabilities detected - run 'npm audit fix'"
            fi
            
            test_result "Frontend Dependencies" "PASS" "Node modules are installed"
        else
            test_result "Frontend Dependencies" "FAIL" "node_modules directory not found - run 'npm install'"
        fi
        cd ..
    else
        test_result "Frontend Package File" "FAIL" "frontend/package.json not found"
    fi
}

# Build validation
validate_build() {
    echo -e "${BLUE}=== Build Validation ===${NC}"
    
    # Test backend startup
    cd backend
    if timeout 30 python3 -c "
import app
import sys
try:
    # Test basic imports and configuration
    print('Backend imports successful')
    sys.exit(0)
except Exception as e:
    print(f'Backend import failed: {e}')
    sys.exit(1)
" &> /dev/null; then
        test_result "Backend Import Test" "PASS" "Backend modules import successfully"
    else
        test_result "Backend Import Test" "FAIL" "Backend modules failed to import"
    fi
    cd ..
    
    # Test frontend build
    cd frontend
    if [[ -d "build" ]] || npm run build &> /dev/null; then
        test_result "Frontend Build" "PASS" "Frontend builds successfully"
        
        # Check build size
        if [[ -d "build" ]]; then
            local build_size=$(du -sm build | cut -f1)
            if [[ $build_size -lt 50 ]]; then
                test_result "Frontend Build Size" "PASS" "Build size is ${build_size}MB (< 50MB)"
            else
                test_result "Frontend Build Size" "WARN" "Build size is ${build_size}MB (consider optimization)"
            fi
        fi
    else
        test_result "Frontend Build" "FAIL" "Frontend build failed"
    fi
    cd ..
}

# Service validation
validate_services() {
    echo -e "${BLUE}=== Service Validation ===${NC}"
    
    local backend_url="${BACKEND_URL:-http://localhost:5000}"
    local frontend_url="${FRONTEND_URL:-http://localhost:3000}"
    
    # Start services for testing
    echo "Starting services for validation..."
    
    # Start backend
    cd backend
    python3 app.py &
    local backend_pid=$!
    cd ..
    
    # Wait for backend to start
    sleep 10
    
    # Test backend health
    if curl -f "$backend_url/api/health" &> /dev/null; then
        test_result "Backend Health Check" "PASS" "Backend is responding at $backend_url"
        
        # Test API endpoints
        local endpoints=("/api/health" "/api/locations")
        for endpoint in "${endpoints[@]}"; do
            if curl -f "$backend_url$endpoint" &> /dev/null; then
                test_result "API Endpoint: $endpoint" "PASS" "Endpoint is accessible"
            else
                test_result "API Endpoint: $endpoint" "FAIL" "Endpoint is not accessible"
            fi
        done
        
        # Test game workflow
        local session_response=$(curl -s -X POST "$backend_url/api/start_hunt" \
            -H "Content-Type: application/json" \
            -d '{"player_name": "Validation Test", "group_size": 1}')
        
        if echo "$session_response" | grep -q "session_id"; then
            test_result "Game Session Creation" "PASS" "Can create game sessions"
            
            local session_id=$(echo "$session_response" | jq -r '.data.session_id' 2>/dev/null)
            if [[ "$session_id" != "null" && -n "$session_id" ]]; then
                # Test game state retrieval
                if curl -f "$backend_url/api/game_state/$session_id" &> /dev/null; then
                    test_result "Game State Retrieval" "PASS" "Can retrieve game state"
                else
                    test_result "Game State Retrieval" "FAIL" "Cannot retrieve game state"
                fi
                
                # Test game action
                local action_response=$(curl -s -X POST "$backend_url/api/handle_action" \
                    -H "Content-Type: application/json" \
                    -d "{\"session_id\": \"$session_id\", \"action\": \"navigate_to_location\", \"data\": {\"location_id\": 0}}")
                
                if echo "$action_response" | grep -q "success"; then
                    test_result "Game Action Handling" "PASS" "Can handle game actions"
                else
                    test_result "Game Action Handling" "FAIL" "Cannot handle game actions"
                fi
            fi
        else
            test_result "Game Session Creation" "FAIL" "Cannot create game sessions"
        fi
        
    else
        test_result "Backend Health Check" "FAIL" "Backend is not responding at $backend_url"
    fi
    
    # Cleanup backend
    kill $backend_pid 2>/dev/null || true
    
    # Test frontend (if built)
    if [[ -d "frontend/build" ]]; then
        cd frontend
        npx serve -s build -p 3001 &
        local frontend_pid=$!
        cd ..
        
        sleep 5
        
        if curl -f "http://localhost:3001" &> /dev/null; then
            test_result "Frontend Serving" "PASS" "Frontend serves successfully"
        else
            test_result "Frontend Serving" "FAIL" "Frontend does not serve"
        fi
        
        kill $frontend_pid 2>/dev/null || true
    else
        test_result "Frontend Build Check" "WARN" "Frontend build not found - skipping frontend tests"
    fi
}

# AWS validation (if enabled)
validate_aws() {
    echo -e "${BLUE}=== AWS Services Validation ===${NC}"
    
    if [[ -f "backend/.env" ]]; then
        source backend/.env
        
        if [[ "$AWS_ENABLED" == "true" ]]; then
            # Check AWS CLI
            if command -v aws &> /dev/null; then
                test_result "AWS CLI Installation" "PASS" "AWS CLI is installed"
                
                # Check AWS credentials
                if aws sts get-caller-identity &> /dev/null; then
                    test_result "AWS Credentials" "PASS" "AWS credentials are valid"
                    
                    # Check DynamoDB table
                    if [[ -n "$DYNAMODB_TABLE_NAME" ]]; then
                        if aws dynamodb describe-table --table-name "$DYNAMODB_TABLE_NAME" &> /dev/null; then
                            test_result "DynamoDB Table" "PASS" "Table $DYNAMODB_TABLE_NAME exists"
                        else
                            test_result "DynamoDB Table" "FAIL" "Table $DYNAMODB_TABLE_NAME does not exist"
                        fi
                    else
                        test_result "DynamoDB Configuration" "FAIL" "DYNAMODB_TABLE_NAME not set"
                    fi
                    
                    # Check S3 bucket
                    if [[ -n "$S3_BUCKET_NAME" ]]; then
                        if aws s3 ls "s3://$S3_BUCKET_NAME" &> /dev/null; then
                            test_result "S3 Bucket" "PASS" "Bucket $S3_BUCKET_NAME exists and is accessible"
                        else
                            test_result "S3 Bucket" "FAIL" "Bucket $S3_BUCKET_NAME does not exist or is not accessible"
                        fi
                    else
                        test_result "S3 Configuration" "FAIL" "S3_BUCKET_NAME not set"
                    fi
                    
                else
                    test_result "AWS Credentials" "FAIL" "AWS credentials are invalid or not configured"
                fi
            else
                test_result "AWS CLI Installation" "FAIL" "AWS CLI is not installed"
            fi
        else
            test_result "AWS Configuration" "PASS" "AWS is disabled - using local storage"
        fi
    else
        test_result "AWS Configuration Check" "FAIL" "Cannot check AWS configuration - backend/.env not found"
    fi
}

# Solana validation (if enabled)
validate_solana() {
    echo -e "${BLUE}=== Solana Integration Validation ===${NC}"
    
    if [[ -f "backend/.env" ]]; then
        source backend/.env
        
        if [[ -n "$SOLANA_RPC_URL" ]]; then
            # Test Solana RPC connection
            if curl -f "$SOLANA_RPC_URL" -X POST -H "Content-Type: application/json" \
                -d '{"jsonrpc":"2.0","id":1,"method":"getHealth"}' &> /dev/null; then
                test_result "Solana RPC Connection" "PASS" "Can connect to Solana RPC at $SOLANA_RPC_URL"
            else
                test_result "Solana RPC Connection" "FAIL" "Cannot connect to Solana RPC at $SOLANA_RPC_URL"
            fi
            
            # Check token mint address format
            if [[ -n "$TOKEN_MINT_ADDRESS" ]]; then
                if [[ ${#TOKEN_MINT_ADDRESS} -eq 44 ]]; then
                    test_result "Token Mint Address Format" "PASS" "Token mint address format is valid"
                else
                    test_result "Token Mint Address Format" "FAIL" "Token mint address format is invalid"
                fi
            else
                test_result "Token Mint Configuration" "WARN" "TOKEN_MINT_ADDRESS not set"
            fi
            
        else
            test_result "Solana Configuration" "WARN" "SOLANA_RPC_URL not set - Solana integration disabled"
        fi
    fi
}

# Security validation
validate_security() {
    echo -e "${BLUE}=== Security Validation ===${NC}"
    
    # Check for sensitive files in version control
    local sensitive_patterns=("*.env" "*.key" "*.pem" "*secret*" "*password*")
    local found_sensitive=false
    
    for pattern in "${sensitive_patterns[@]}"; do
        if find . -name "$pattern" -not -path "./.git/*" -not -path "./node_modules/*" | grep -q .; then
            found_sensitive=true
            break
        fi
    done
    
    if [[ "$found_sensitive" == "false" ]]; then
        test_result "Sensitive Files Check" "PASS" "No sensitive files found in repository"
    else
        test_result "Sensitive Files Check" "WARN" "Potential sensitive files found - review .gitignore"
    fi
    
    # Check .gitignore
    if [[ -f ".gitignore" ]]; then
        local gitignore_patterns=(".env" "*.key" "node_modules" "__pycache__")
        local missing_patterns=()
        
        for pattern in "${gitignore_patterns[@]}"; do
            if ! grep -q "$pattern" .gitignore; then
                missing_patterns+=("$pattern")
            fi
        done
        
        if [[ ${#missing_patterns[@]} -eq 0 ]]; then
            test_result "Gitignore Configuration" "PASS" "All important patterns are in .gitignore"
        else
            test_result "Gitignore Configuration" "WARN" "Missing patterns in .gitignore: ${missing_patterns[*]}"
        fi
    else
        test_result "Gitignore File" "WARN" ".gitignore file not found"
    fi
    
    # Check for default passwords or keys
    if grep -r "password.*123\|secret.*abc\|key.*test" --include="*.py" --include="*.js" --include="*.json" . &> /dev/null; then
        test_result "Default Credentials Check" "FAIL" "Default or test credentials found in code"
    else
        test_result "Default Credentials Check" "PASS" "No default credentials found"
    fi
}

# Performance validation
validate_performance() {
    echo -e "${BLUE}=== Performance Validation ===${NC}"
    
    # Check frontend bundle size (if built)
    if [[ -d "frontend/build/static/js" ]]; then
        local js_size=$(du -sm frontend/build/static/js | cut -f1)
        if [[ $js_size -lt 5 ]]; then
            test_result "JavaScript Bundle Size" "PASS" "JS bundle is ${js_size}MB (< 5MB)"
        elif [[ $js_size -lt 10 ]]; then
            test_result "JavaScript Bundle Size" "WARN" "JS bundle is ${js_size}MB (consider optimization)"
        else
            test_result "JavaScript Bundle Size" "FAIL" "JS bundle is ${js_size}MB (too large, optimize)"
        fi
    fi
    
    # Check for performance optimizations in package.json
    if [[ -f "frontend/package.json" ]]; then
        if grep -q "build:analyze\|webpack-bundle-analyzer" frontend/package.json; then
            test_result "Bundle Analysis Tools" "PASS" "Bundle analysis tools are configured"
        else
            test_result "Bundle Analysis Tools" "WARN" "Consider adding bundle analysis tools"
        fi
    fi
    
    # Check for image optimization
    local large_images=$(find . -name "*.png" -o -name "*.jpg" -o -name "*.jpeg" | xargs du -k 2>/dev/null | awk '$1 > 500' | wc -l)
    if [[ $large_images -eq 0 ]]; then
        test_result "Image Optimization" "PASS" "No large images found (> 500KB)"
    else
        test_result "Image Optimization" "WARN" "$large_images large images found - consider optimization"
    fi
}

# Documentation validation
validate_documentation() {
    echo -e "${BLUE}=== Documentation Validation ===${NC}"
    
    local required_docs=("README.md" "docs/implementation/quick-start.md" "docs/implementation/deployment-guide.md")
    
    for doc in "${required_docs[@]}"; do
        if [[ -f "$doc" ]]; then
            test_result "Documentation: $doc" "PASS" "Document exists"
        else
            test_result "Documentation: $doc" "FAIL" "Document missing"
        fi
    done
    
    # Check README completeness
    if [[ -f "README.md" ]]; then
        local readme_sections=("Installation" "Usage" "Configuration" "Contributing")
        local missing_sections=()
        
        for section in "${readme_sections[@]}"; do
            if ! grep -qi "$section" README.md; then
                missing_sections+=("$section")
            fi
        done
        
        if [[ ${#missing_sections[@]} -eq 0 ]]; then
            test_result "README Completeness" "PASS" "README contains all important sections"
        else
            test_result "README Completeness" "WARN" "README missing sections: ${missing_sections[*]}"
        fi
    fi
}

# Generate final report
generate_report() {
    echo -e "${BLUE}=== Validation Summary ===${NC}"
    
    local success_rate=$((PASSED_TESTS * 100 / TOTAL_TESTS))
    
    echo -e "Total Tests: $TOTAL_TESTS"
    echo -e "${GREEN}Passed: $PASSED_TESTS${NC}"
    echo -e "${RED}Failed: $FAILED_TESTS${NC}"
    echo -e "${YELLOW}Warnings: $WARNING_TESTS${NC}"
    echo -e "Success Rate: $success_rate%"
    
    # Update results JSON with summary
    local temp_file=$(mktemp)
    jq --arg total "$TOTAL_TESTS" --arg passed "$PASSED_TESTS" --arg failed "$FAILED_TESTS" --arg warnings "$WARNING_TESTS" --arg rate "$success_rate" \
       '.summary = {"total": ($total | tonumber), "passed": ($passed | tonumber), "failed": ($failed | tonumber), "warnings": ($warnings | tonumber), "success_rate": ($rate | tonumber)}' \
       "$RESULTS_FILE" > "$temp_file" && mv "$temp_file" "$RESULTS_FILE"
    
    echo ""
    echo "Detailed results saved to: $RESULTS_FILE"
    echo "Log file saved to: $LOG_FILE"
    
    if [[ $FAILED_TESTS -eq 0 ]]; then
        echo -e "${GREEN}🎉 All critical tests passed! Deployment is ready.${NC}"
        return 0
    else
        echo -e "${RED}❌ $FAILED_TESTS critical tests failed. Please address issues before deployment.${NC}"
        return 1
    fi
}

# Main execution
main() {
    echo -e "${BLUE}Dublin Treasure Hunt - Deployment Validation${NC}"
    echo -e "${BLUE}=============================================${NC}"
    echo ""
    
    # Initialize log
    log "Starting deployment validation"
    
    # Run all validations
    validate_config
    validate_prerequisites
    validate_dependencies
    validate_build
    validate_services
    validate_aws
    validate_solana
    validate_security
    validate_performance
    validate_documentation
    
    # Generate final report
    generate_report
}

# Check if script is being run directly
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi