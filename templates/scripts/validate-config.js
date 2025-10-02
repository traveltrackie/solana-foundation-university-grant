#!/usr/bin/env node

/**
 * Campus Treasure Hunt - Configuration Validator
 * Validates setup configuration for accuracy and completeness
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

class ConfigValidator {
  constructor() {
    this.errors = [];
    this.warnings = [];
    this.config = null;
  }

  async validate(configPath = './config/setup.json') {
    console.log('🔍 Campus Treasure Hunt - Configuration Validator');
    console.log('================================================\n');

    try {
      await this.loadConfiguration(configPath);
      await this.validateUniversityConfig();
      await this.validateDeploymentConfig();
      await this.validateInfrastructureConfig();
      await this.validateFeatureConfig();
      await this.validateCustomizationConfig();
      await this.validateEnvironmentFiles();
      await this.validateDependencies();
      await this.validateAssets();
      
      this.printResults();
      
      if (this.errors.length > 0) {
        process.exit(1);
      }
      
    } catch (error) {
      console.error('❌ Validation failed:', error.message);
      process.exit(1);
    }
  }

  async loadConfiguration(configPath) {
    console.log('📋 Loading configuration...');
    
    if (!fs.existsSync(configPath)) {
      throw new Error(`Configuration file not found: ${configPath}`);
    }

    try {
      const configContent = fs.readFileSync(configPath, 'utf8');
      this.config = JSON.parse(configContent);
      console.log('✅ Configuration loaded successfully\n');
    } catch (error) {
      throw new Error(`Invalid JSON in configuration file: ${error.message}`);
    }
  }

  async validateUniversityConfig() {
    console.log('🏛️  Validating university configuration...');
    
    const university = this.config.university;
    
    // Required fields
    this.validateRequired('university.name', university.name);
    this.validateRequired('university.domain', university.domain);
    this.validateRequired('university.contactEmail', university.contactEmail);
    this.validateRequired('university.timezone', university.timezone);
    
    // Email format validation
    if (university.contactEmail) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(university.contactEmail)) {
        this.addError('Invalid email format for university.contactEmail');
      }
    }
    
    // Domain format validation
    if (university.domain) {
      const domainRegex = /^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,}$/;
      if (!domainRegex.test(university.domain)) {
        this.addError('Invalid domain format for university.domain');
      }
    }
    
    // Timezone validation
    if (university.timezone) {
      try {
        Intl.DateTimeFormat(undefined, { timeZone: university.timezone });
      } catch (error) {
        this.addError(`Invalid timezone: ${university.timezone}`);
      }
    }
    
    // Language validation
    if (university.language) {
      const supportedLanguages = ['en', 'es', 'fr', 'de', 'it', 'pt', 'zh', 'ja', 'ko', 'ar', 'he'];
      if (!supportedLanguages.includes(university.language)) {
        this.addWarning(`Language '${university.language}' may not be fully supported`);
      }
    }
  }

  async validateDeploymentConfig() {
    console.log('🚀 Validating deployment configuration...');
    
    const deployment = this.config.deployment;
    
    // Required fields
    this.validateRequired('deployment.type', deployment.type);
    this.validateRequired('deployment.environment', deployment.environment);
    
    // Deployment type validation
    const validTypes = ['docker', 'aws', 'kubernetes'];
    if (deployment.type && !validTypes.includes(deployment.type)) {
      this.addError(`Invalid deployment type: ${deployment.type}. Must be one of: ${validTypes.join(', ')}`);
    }
    
    // Environment validation
    const validEnvironments = ['development', 'staging', 'production'];
    if (deployment.environment && !validEnvironments.includes(deployment.environment)) {
      this.addError(`Invalid environment: ${deployment.environment}. Must be one of: ${validEnvironments.join(', ')}`);
    }
    
    // AWS-specific validation
    if (deployment.type === 'aws') {
      this.validateRequired('deployment.region', deployment.region);
      
      if (deployment.region) {
        const validRegions = [
          'us-east-1', 'us-east-2', 'us-west-1', 'us-west-2',
          'eu-west-1', 'eu-west-2', 'eu-central-1',
          'ap-southeast-1', 'ap-southeast-2', 'ap-northeast-1'
        ];
        if (!validRegions.includes(deployment.region)) {
          this.addWarning(`AWS region '${deployment.region}' may not be optimal for your location`);
        }
      }
    }
    
    // Domain validation
    if (deployment.domain) {
      const domainRegex = /^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,}$/;
      if (!domainRegex.test(deployment.domain)) {
        this.addError('Invalid custom domain format');
      }
    }
  }

  async validateInfrastructureConfig() {
    console.log('🏗️  Validating infrastructure configuration...');
    
    const infrastructure = this.config.infrastructure;
    
    // Database validation
    if (infrastructure.database) {
      const validDatabases = ['sqlite', 'postgresql', 'dynamodb'];
      if (!validDatabases.includes(infrastructure.database)) {
        this.addError(`Invalid database type: ${infrastructure.database}. Must be one of: ${validDatabases.join(', ')}`);
      }
      
      // Production environment warnings
      if (this.config.deployment.environment === 'production' && infrastructure.database === 'sqlite') {
        this.addWarning('SQLite is not recommended for production environments');
      }
    }
    
    // Redis validation for production
    if (this.config.deployment.environment === 'production' && !infrastructure.redis) {
      this.addWarning('Redis caching is recommended for production environments');
    }
    
    // CDN validation for production
    if (this.config.deployment.environment === 'production' && !infrastructure.cdn) {
      this.addWarning('CDN is recommended for production environments');
    }
    
    // Monitoring validation for production
    if (this.config.deployment.environment === 'production' && !infrastructure.monitoring) {
      this.addWarning('Monitoring is strongly recommended for production environments');
    }
  }

  async validateFeatureConfig() {
    console.log('🎮 Validating feature configuration...');
    
    const features = this.config.features;
    
    // Feature compatibility checks
    if (features.leaderboard && !features.achievements) {
      this.addWarning('Leaderboard feature works best with achievements enabled');
    }
    
    if (features.socialSharing && this.config.deployment.environment === 'development') {
      this.addWarning('Social sharing may not work properly in development environment');
    }
    
    if (features.analytics && !this.config.university.contactEmail) {
      this.addError('Analytics feature requires a valid contact email for compliance');
    }
  }

  async validateCustomizationConfig() {
    console.log('🎨 Validating customization configuration...');
    
    const customization = this.config.customization;
    
    // Color validation
    if (customization.primaryColor) {
      const colorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
      if (!colorRegex.test(customization.primaryColor)) {
        this.addError('Invalid primary color format. Use hex format (e.g., #FFD700)');
      }
    }
    
    if (customization.secondaryColor) {
      const colorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
      if (!colorRegex.test(customization.secondaryColor)) {
        this.addError('Invalid secondary color format. Use hex format (e.g., #FF8C00)');
      }
    }
    
    // Asset file validation
    if (customization.logo && !fs.existsSync(customization.logo)) {
      this.addError(`Logo file not found: ${customization.logo}`);
    }
    
    if (customization.favicon && !fs.existsSync(customization.favicon)) {
      this.addError(`Favicon file not found: ${customization.favicon}`);
    }
    
    // Logo format validation
    if (customization.logo) {
      const validFormats = ['.png', '.jpg', '.jpeg', '.svg'];
      const ext = path.extname(customization.logo).toLowerCase();
      if (!validFormats.includes(ext)) {
        this.addWarning(`Logo format '${ext}' may not be optimal. Recommended: PNG or SVG`);
      }
    }
  }

  async validateEnvironmentFiles() {
    console.log('📄 Validating environment files...');
    
    const envPath = './config/.env';
    if (!fs.existsSync(envPath)) {
      this.addError('Environment file not found: ./config/.env');
      return;
    }
    
    try {
      const envContent = fs.readFileSync(envPath, 'utf8');
      const envLines = envContent.split('\n').filter(line => line.trim() && !line.startsWith('#'));
      
      // Check for required environment variables
      const requiredVars = [
        'UNIVERSITY_NAME',
        'UNIVERSITY_DOMAIN',
        'DEPLOYMENT_TYPE',
        'DEPLOYMENT_ENVIRONMENT'
      ];
      
      const definedVars = envLines.map(line => line.split('=')[0]);
      
      for (const requiredVar of requiredVars) {
        if (!definedVars.includes(requiredVar)) {
          this.addError(`Missing required environment variable: ${requiredVar}`);
        }
      }
      
    } catch (error) {
      this.addError(`Error reading environment file: ${error.message}`);
    }
  }

  async validateDependencies() {
    console.log('📦 Validating dependencies...');
    
    // Check for required system dependencies
    const systemDeps = [];
    
    if (this.config.deployment.type === 'docker') {
      systemDeps.push('docker', 'docker-compose');
    }
    
    if (this.config.deployment.type === 'kubernetes') {
      systemDeps.push('kubectl');
    }
    
    if (this.config.deployment.type === 'aws') {
      systemDeps.push('aws');
    }
    
    for (const dep of systemDeps) {
      try {
        execSync(`${dep} --version`, { stdio: 'ignore' });
      } catch (error) {
        this.addError(`Required system dependency not found: ${dep}`);
      }
    }
    
    // Check Node.js version
    try {
      const nodeVersion = process.version;
      const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);
      if (majorVersion < 16) {
        this.addError(`Node.js version ${nodeVersion} is not supported. Minimum required: 16.x`);
      }
    } catch (error) {
      this.addError('Unable to determine Node.js version');
    }
  }

  async validateAssets() {
    console.log('🖼️  Validating assets...');
    
    // Check for required directories
    const requiredDirs = ['frontend', 'backend'];
    for (const dir of requiredDirs) {
      if (!fs.existsSync(dir)) {
        this.addError(`Required directory not found: ${dir}`);
      }
    }
    
    // Check for package.json files
    const packagePaths = ['./package.json', './frontend/package.json', './backend/requirements.txt'];
    for (const packagePath of packagePaths) {
      if (!fs.existsSync(packagePath)) {
        this.addWarning(`Package file not found: ${packagePath}`);
      }
    }
    
    // Check for Docker files if using Docker deployment
    if (this.config.deployment.type === 'docker') {
      const dockerFiles = ['./frontend/Dockerfile', './backend/Dockerfile'];
      for (const dockerFile of dockerFiles) {
        if (!fs.existsSync(dockerFile)) {
          this.addError(`Docker file not found: ${dockerFile}`);
        }
      }
    }
  }

  validateRequired(fieldName, value) {
    if (!value || (typeof value === 'string' && value.trim() === '')) {
      this.addError(`Required field missing or empty: ${fieldName}`);
    }
  }

  addError(message) {
    this.errors.push(message);
  }

  addWarning(message) {
    this.warnings.push(message);
  }

  printResults() {
    console.log('\n📊 Validation Results');
    console.log('====================\n');
    
    if (this.errors.length === 0 && this.warnings.length === 0) {
      console.log('✅ All validations passed! Configuration is ready for deployment.\n');
      return;
    }
    
    if (this.errors.length > 0) {
      console.log('❌ Errors found:');
      this.errors.forEach((error, index) => {
        console.log(`   ${index + 1}. ${error}`);
      });
      console.log('');
    }
    
    if (this.warnings.length > 0) {
      console.log('⚠️  Warnings:');
      this.warnings.forEach((warning, index) => {
        console.log(`   ${index + 1}. ${warning}`);
      });
      console.log('');
    }
    
    if (this.errors.length > 0) {
      console.log('❌ Configuration validation failed. Please fix the errors above before proceeding.\n');
    } else {
      console.log('✅ Configuration validation passed with warnings. Review warnings before proceeding.\n');
    }
  }
}

// Run validator if called directly
if (require.main === module) {
  const validator = new ConfigValidator();
  const configPath = process.argv[2] || './config/setup.json';
  validator.validate(configPath).catch(console.error);
}

module.exports = ConfigValidator;