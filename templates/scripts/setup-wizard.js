#!/usr/bin/env node

/**
 * Campus Treasure Hunt - Configuration Wizard
 * Automated setup tool for guided deployment process
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { execSync } = require('child_process');

class SetupWizard {
  constructor() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
    
    this.config = {
      university: {},
      deployment: {},
      features: {},
      infrastructure: {},
      customization: {}
    };
  }

  async run() {
    console.log('\n🏛️  Campus Treasure Hunt - Setup Wizard');
    console.log('=====================================\n');
    
    try {
      await this.gatherUniversityInfo();
      await this.configureDeployment();
      await this.selectFeatures();
      await this.configureInfrastructure();
      await this.setupCustomization();
      await this.generateConfiguration();
      await this.validateSetup();
      
      console.log('\n✅ Setup completed successfully!');
      console.log('📁 Configuration files generated in ./config/');
      console.log('🚀 Run "npm run deploy" to start deployment');
      
    } catch (error) {
      console.error('\n❌ Setup failed:', error.message);
      process.exit(1);
    } finally {
      this.rl.close();
    }
  }

  async gatherUniversityInfo() {
    console.log('📚 University Information');
    console.log('------------------------\n');
    
    this.config.university.name = await this.prompt('University name: ');
    this.config.university.domain = await this.prompt('University domain (e.g., university.edu): ');
    this.config.university.timezone = await this.prompt('Timezone (e.g., America/New_York): ');
    this.config.university.language = await this.prompt('Primary language (en, es, fr, etc.) [en]: ') || 'en';
    this.config.university.contactEmail = await this.prompt('Technical contact email: ');
  }

  async configureDeployment() {
    console.log('\n🚀 Deployment Configuration');
    console.log('---------------------------\n');
    
    const deploymentType = await this.prompt('Deployment type (docker/aws/kubernetes) [docker]: ') || 'docker';
    this.config.deployment.type = deploymentType;
    
    if (deploymentType === 'aws') {
      this.config.deployment.region = await this.prompt('AWS region [us-east-1]: ') || 'us-east-1';
      this.config.deployment.profile = await this.prompt('AWS profile [default]: ') || 'default';
    }
    
    this.config.deployment.environment = await this.prompt('Environment (development/staging/production) [development]: ') || 'development';
    this.config.deployment.domain = await this.prompt('Custom domain (optional): ') || null;
  }

  async selectFeatures() {
    console.log('\n🎮 Feature Configuration');
    console.log('------------------------\n');
    
    this.config.features.videoCharacter = await this.promptBoolean('Enable video character interactions? [Y/n]: ', true);
    this.config.features.achievements = await this.promptBoolean('Enable achievement system? [Y/n]: ', true);
    this.config.features.leaderboard = await this.promptBoolean('Enable leaderboard? [Y/n]: ', true);
    this.config.features.socialSharing = await this.promptBoolean('Enable social sharing? [Y/n]: ', true);
    this.config.features.analytics = await this.promptBoolean('Enable analytics tracking? [Y/n]: ', true);
  }

  async configureInfrastructure() {
    console.log('\n🏗️  Infrastructure Settings');
    console.log('---------------------------\n');
    
    this.config.infrastructure.database = await this.prompt('Database type (sqlite/postgresql/dynamodb) [sqlite]: ') || 'sqlite';
    this.config.infrastructure.redis = await this.promptBoolean('Enable Redis caching? [Y/n]: ', true);
    this.config.infrastructure.cdn = await this.promptBoolean('Enable CDN for assets? [Y/n]: ', true);
    this.config.infrastructure.monitoring = await this.promptBoolean('Enable monitoring and logging? [Y/n]: ', true);
  }

  async setupCustomization() {
    console.log('\n🎨 Customization Options');
    console.log('------------------------\n');
    
    this.config.customization.primaryColor = await this.prompt('Primary brand color (hex) [#FFD700]: ') || '#FFD700';
    this.config.customization.secondaryColor = await this.prompt('Secondary brand color (hex) [#FF8C00]: ') || '#FF8C00';
    this.config.customization.logo = await this.prompt('Logo file path (optional): ') || null;
    this.config.customization.favicon = await this.prompt('Favicon file path (optional): ') || null;
    this.config.customization.welcomeMessage = await this.prompt('Custom welcome message (optional): ') || null;
  }

  async generateConfiguration() {
    console.log('\n📝 Generating configuration files...');
    
    // Create config directory
    const configDir = path.join(process.cwd(), 'config');
    if (!fs.existsSync(configDir)) {
      fs.mkdirSync(configDir, { recursive: true });
    }

    // Generate main configuration
    const mainConfig = {
      ...this.config,
      generatedAt: new Date().toISOString(),
      version: '1.0.0'
    };
    
    fs.writeFileSync(
      path.join(configDir, 'setup.json'),
      JSON.stringify(mainConfig, null, 2)
    );

    // Generate environment-specific files
    await this.generateEnvironmentFiles(configDir);
    await this.generateDockerConfig(configDir);
    await this.generateDeploymentScripts(configDir);
    
    console.log('✅ Configuration files generated');
  }

  async generateEnvironmentFiles(configDir) {
    const envContent = `# Campus Treasure Hunt - Environment Configuration
# Generated by Setup Wizard on ${new Date().toISOString()}

# University Configuration
UNIVERSITY_NAME="${this.config.university.name}"
UNIVERSITY_DOMAIN="${this.config.university.domain}"
UNIVERSITY_TIMEZONE="${this.config.university.timezone}"
UNIVERSITY_LANGUAGE="${this.config.university.language}"
CONTACT_EMAIL="${this.config.university.contactEmail}"

# Deployment Configuration
DEPLOYMENT_TYPE="${this.config.deployment.type}"
DEPLOYMENT_ENVIRONMENT="${this.config.deployment.environment}"
${this.config.deployment.domain ? `CUSTOM_DOMAIN="${this.config.deployment.domain}"` : '# CUSTOM_DOMAIN='}

# Feature Flags
ENABLE_VIDEO_CHARACTER=${this.config.features.videoCharacter}
ENABLE_ACHIEVEMENTS=${this.config.features.achievements}
ENABLE_LEADERBOARD=${this.config.features.leaderboard}
ENABLE_SOCIAL_SHARING=${this.config.features.socialSharing}
ENABLE_ANALYTICS=${this.config.features.analytics}

# Infrastructure
DATABASE_TYPE="${this.config.infrastructure.database}"
ENABLE_REDIS=${this.config.infrastructure.redis}
ENABLE_CDN=${this.config.infrastructure.cdn}
ENABLE_MONITORING=${this.config.infrastructure.monitoring}

# Customization
PRIMARY_COLOR="${this.config.customization.primaryColor}"
SECONDARY_COLOR="${this.config.customization.secondaryColor}"
${this.config.customization.logo ? `LOGO_PATH="${this.config.customization.logo}"` : '# LOGO_PATH='}
${this.config.customization.favicon ? `FAVICON_PATH="${this.config.customization.favicon}"` : '# FAVICON_PATH='}
${this.config.customization.welcomeMessage ? `WELCOME_MESSAGE="${this.config.customization.welcomeMessage}"` : '# WELCOME_MESSAGE='}
`;

    fs.writeFileSync(path.join(configDir, '.env'), envContent);
  }

  async generateDockerConfig(configDir) {
    if (this.config.deployment.type !== 'docker') return;

    const dockerCompose = `version: '3.8'

services:
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=${this.config.deployment.environment}
      - REACT_APP_UNIVERSITY_NAME=${this.config.university.name}
      - REACT_APP_PRIMARY_COLOR=${this.config.customization.primaryColor}
    volumes:
      - ./config:/app/config:ro

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "5000:5000"
    environment:
      - FLASK_ENV=${this.config.deployment.environment}
      - DATABASE_TYPE=${this.config.infrastructure.database}
    volumes:
      - ./config:/app/config:ro
      - ./data:/app/data

${this.config.infrastructure.redis ? `  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data` : ''}

${this.config.infrastructure.database === 'postgresql' ? `  postgres:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=treasure_hunt
      - POSTGRES_USER=app
      - POSTGRES_PASSWORD=\${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data` : ''}

volumes:
${this.config.infrastructure.redis ? '  redis_data:' : ''}
${this.config.infrastructure.database === 'postgresql' ? '  postgres_data:' : ''}
`;

    fs.writeFileSync(path.join(configDir, 'docker-compose.yml'), dockerCompose);
  }

  async generateDeploymentScripts(configDir) {
    const deployScript = `#!/bin/bash
# Campus Treasure Hunt - Deployment Script
# Generated by Setup Wizard

set -e

echo "🚀 Starting deployment for ${this.config.university.name}..."

# Load configuration
source ./config/.env

# Validate prerequisites
echo "📋 Validating prerequisites..."
node ./templates/scripts/validate-config.js

# Deploy based on type
case "${this.config.deployment.type}" in
  "docker")
    echo "🐳 Deploying with Docker..."
    docker-compose -f ./config/docker-compose.yml up -d
    ;;
  "aws")
    echo "☁️  Deploying to AWS..."
    ./templates/scripts/deploy-aws.sh
    ;;
  "kubernetes")
    echo "⚙️  Deploying to Kubernetes..."
    kubectl apply -f ./config/k8s/
    ;;
esac

echo "✅ Deployment completed!"
echo "🌐 Access your treasure hunt at: http://localhost:3000"
`;

    fs.writeFileSync(path.join(configDir, 'deploy.sh'), deployScript);
    
    // Make script executable
    try {
      execSync(`chmod +x ${path.join(configDir, 'deploy.sh')}`);
    } catch (error) {
      // Windows doesn't need chmod
    }
  }

  async validateSetup() {
    console.log('\n🔍 Validating configuration...');
    
    // Basic validation
    const required = [
      'university.name',
      'university.domain',
      'university.contactEmail',
      'deployment.type',
      'deployment.environment'
    ];

    for (const field of required) {
      const value = this.getNestedValue(this.config, field);
      if (!value) {
        throw new Error(`Required field missing: ${field}`);
      }
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.config.university.contactEmail)) {
      throw new Error('Invalid email address format');
    }

    // Domain validation
    const domainRegex = /^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,}$/;
    if (!domainRegex.test(this.config.university.domain)) {
      throw new Error('Invalid domain format');
    }

    console.log('✅ Configuration validated');
  }

  getNestedValue(obj, path) {
    return path.split('.').reduce((current, key) => current && current[key], obj);
  }

  prompt(question) {
    return new Promise((resolve) => {
      this.rl.question(question, resolve);
    });
  }

  async promptBoolean(question, defaultValue = false) {
    const answer = await this.prompt(question);
    if (!answer) return defaultValue;
    return ['y', 'yes', 'true', '1'].includes(answer.toLowerCase());
  }
}

// Run wizard if called directly
if (require.main === module) {
  const wizard = new SetupWizard();
  wizard.run().catch(console.error);
}

module.exports = SetupWizard;