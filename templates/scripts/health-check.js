#!/usr/bin/env node

/**
 * Campus Treasure Hunt - Health Check System
 * Comprehensive health monitoring and validation endpoints
 */

const fs = require('fs');
const path = require('path');
const http = require('http');
const https = require('https');
const { execSync } = require('child_process');

class HealthCheckSystem {
  constructor() {
    this.config = null;
    this.results = {
      overall: 'unknown',
      timestamp: new Date().toISOString(),
      checks: {},
      metrics: {},
      recommendations: []
    };
  }

  async runHealthChecks(configPath = './config/setup.json') {
    console.log('🏥 Campus Treasure Hunt - Health Check System');
    console.log('=============================================\n');

    try {
      await this.loadConfiguration(configPath);
      await this.checkSystemHealth();
      await this.checkApplicationHealth();
      await this.checkDatabaseHealth();
      await this.checkExternalServices();
      await this.checkPerformanceMetrics();
      await this.generateRecommendations();
      
      this.printHealthReport();
      
      // Exit with appropriate code
      if (this.results.overall === 'healthy') {
        process.exit(0);
      } else if (this.results.overall === 'warning') {
        process.exit(1);
      } else {
        process.exit(2);
      }
      
    } catch (error) {
      console.error('❌ Health check failed:', error.message);
      process.exit(3);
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
      console.log('✅ Configuration loaded\n');
    } catch (error) {
      throw new Error(`Invalid configuration file: ${error.message}`);
    }
  }

  async checkSystemHealth() {
    console.log('🖥️  Checking system health...');
    
    const systemChecks = {};
    
    // Node.js version check
    try {
      const nodeVersion = process.version;
      const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);
      systemChecks.nodejs = {
        status: majorVersion >= 16 ? 'healthy' : 'error',
        version: nodeVersion,
        message: majorVersion >= 16 ? 'Node.js version is supported' : 'Node.js version is too old (minimum: 16.x)'
      };
    } catch (error) {
      systemChecks.nodejs = {
        status: 'error',
        message: `Unable to determine Node.js version: ${error.message}`
      };
    }

    // Memory usage check
    try {
      const memUsage = process.memoryUsage();
      const memUsageMB = Math.round(memUsage.heapUsed / 1024 / 1024);
      systemChecks.memory = {
        status: memUsageMB < 512 ? 'healthy' : memUsageMB < 1024 ? 'warning' : 'error',
        usage: `${memUsageMB}MB`,
        message: memUsageMB < 512 ? 'Memory usage is normal' : 
                memUsageMB < 1024 ? 'Memory usage is elevated' : 'Memory usage is high'
      };
    } catch (error) {
      systemChecks.memory = {
        status: 'error',
        message: `Unable to check memory usage: ${error.message}`
      };
    }

    // Disk space check
    try {
      const stats = fs.statSync('./');
      systemChecks.disk = {
        status: 'healthy',
        message: 'Disk access is working'
      };
    } catch (error) {
      systemChecks.disk = {
        status: 'error',
        message: `Disk access error: ${error.message}`
      };
    }

    // Required directories check
    const requiredDirs = ['frontend', 'backend', 'config'];
    const missingDirs = requiredDirs.filter(dir => !fs.existsSync(dir));
    
    systemChecks.directories = {
      status: missingDirs.length === 0 ? 'healthy' : 'error',
      missing: missingDirs,
      message: missingDirs.length === 0 ? 'All required directories exist' : 
              `Missing directories: ${missingDirs.join(', ')}`
    };

    this.results.checks.system = systemChecks;
  }

  async checkApplicationHealth() {
    console.log('🚀 Checking application health...');
    
    const appChecks = {};
    
    // Backend health check
    try {
      const backendUrl = this.getBackendUrl();
      const healthResponse = await this.makeHttpRequest(backendUrl + '/api/health');
      
      if (healthResponse.statusCode === 200) {
        const healthData = JSON.parse(healthResponse.body);
        appChecks.backend = {
          status: healthData.success ? 'healthy' : 'warning',
          url: backendUrl,
          response: healthData,
          message: healthData.success ? 'Backend is responding' : 'Backend reports issues'
        };
      } else {
        appChecks.backend = {
          status: 'error',
          url: backendUrl,
          statusCode: healthResponse.statusCode,
          message: `Backend health check failed with status ${healthResponse.statusCode}`
        };
      }
    } catch (error) {
      appChecks.backend = {
        status: 'error',
        message: `Backend health check failed: ${error.message}`
      };
    }

    // Frontend build check
    try {
      const frontendBuildPath = './frontend/build';
      if (fs.existsSync(frontendBuildPath)) {
        const buildFiles = fs.readdirSync(frontendBuildPath);
        const hasIndexHtml = buildFiles.includes('index.html');
        const hasStaticDir = buildFiles.includes('static');
        
        appChecks.frontend = {
          status: hasIndexHtml && hasStaticDir ? 'healthy' : 'warning',
          buildExists: true,
          hasIndexHtml,
          hasStaticDir,
          message: hasIndexHtml && hasStaticDir ? 'Frontend build is complete' : 'Frontend build may be incomplete'
        };
      } else {
        appChecks.frontend = {
          status: 'warning',
          buildExists: false,
          message: 'Frontend build directory not found - run npm run build'
        };
      }
    } catch (error) {
      appChecks.frontend = {
        status: 'error',
        message: `Frontend check failed: ${error.message}`
      };
    }

    // Environment variables check
    const requiredEnvVars = [
      'UNIVERSITY_NAME',
      'UNIVERSITY_DOMAIN',
      'DEPLOYMENT_TYPE',
      'DEPLOYMENT_ENVIRONMENT'
    ];
    
    const envPath = './config/.env';
    if (fs.existsSync(envPath)) {
      try {
        const envContent = fs.readFileSync(envPath, 'utf8');
        const envLines = envContent.split('\n').filter(line => line.trim() && !line.startsWith('#'));
        const definedVars = envLines.map(line => line.split('=')[0]);
        const missingVars = requiredEnvVars.filter(varName => !definedVars.includes(varName));
        
        appChecks.environment = {
          status: missingVars.length === 0 ? 'healthy' : 'error',
          defined: definedVars.length,
          missing: missingVars,
          message: missingVars.length === 0 ? 'All required environment variables are defined' : 
                  `Missing environment variables: ${missingVars.join(', ')}`
        };
      } catch (error) {
        appChecks.environment = {
          status: 'error',
          message: `Environment file check failed: ${error.message}`
        };
      }
    } else {
      appChecks.environment = {
        status: 'error',
        message: 'Environment file not found: ./config/.env'
      };
    }

    this.results.checks.application = appChecks;
  }

  async checkDatabaseHealth() {
    console.log('🗄️  Checking database health...');
    
    const dbChecks = {};
    
    if (!this.config || !this.config.infrastructure) {
      dbChecks.configuration = {
        status: 'error',
        message: 'Database configuration not found'
      };
      this.results.checks.database = dbChecks;
      return;
    }

    const dbType = this.config.infrastructure.database;
    
    switch (dbType) {
      case 'sqlite':
        await this.checkSQLiteHealth(dbChecks);
        break;
      case 'postgresql':
        await this.checkPostgreSQLHealth(dbChecks);
        break;
      case 'dynamodb':
        await this.checkDynamoDBHealth(dbChecks);
        break;
      default:
        dbChecks.configuration = {
          status: 'error',
          message: `Unknown database type: ${dbType}`
        };
    }

    this.results.checks.database = dbChecks;
  }

  async checkSQLiteHealth(dbChecks) {
    try {
      const dbPath = './data/treasure_hunt.db';
      if (fs.existsSync(dbPath)) {
        const stats = fs.statSync(dbPath);
        dbChecks.sqlite = {
          status: 'healthy',
          path: dbPath,
          size: `${Math.round(stats.size / 1024)}KB`,
          message: 'SQLite database file exists and is accessible'
        };
      } else {
        dbChecks.sqlite = {
          status: 'warning',
          path: dbPath,
          message: 'SQLite database file not found - will be created on first use'
        };
      }
    } catch (error) {
      dbChecks.sqlite = {
        status: 'error',
        message: `SQLite check failed: ${error.message}`
      };
    }
  }

  async checkPostgreSQLHealth(dbChecks) {
    // This would require a PostgreSQL client library
    dbChecks.postgresql = {
      status: 'warning',
      message: 'PostgreSQL health check not implemented - requires database connection'
    };
  }

  async checkDynamoDBHealth(dbChecks) {
    // This would require AWS SDK
    dbChecks.dynamodb = {
      status: 'warning',
      message: 'DynamoDB health check not implemented - requires AWS SDK'
    };
  }

  async checkExternalServices() {
    console.log('🌐 Checking external services...');
    
    const serviceChecks = {};
    
    // CDN health check
    if (this.config && this.config.infrastructure && this.config.infrastructure.cdn) {
      try {
        const cdnResponse = await this.makeHttpRequest('https://cdn.jsdelivr.net/npm/react@18.0.0/package.json');
        serviceChecks.cdn = {
          status: cdnResponse.statusCode === 200 ? 'healthy' : 'warning',
          statusCode: cdnResponse.statusCode,
          message: cdnResponse.statusCode === 200 ? 'CDN is accessible' : 'CDN may have issues'
        };
      } catch (error) {
        serviceChecks.cdn = {
          status: 'warning',
          message: `CDN check failed: ${error.message}`
        };
      }
    }

    // DNS resolution check
    try {
      const dns = require('dns');
      const util = require('util');
      const lookup = util.promisify(dns.lookup);
      
      await lookup('google.com');
      serviceChecks.dns = {
        status: 'healthy',
        message: 'DNS resolution is working'
      };
    } catch (error) {
      serviceChecks.dns = {
        status: 'error',
        message: `DNS resolution failed: ${error.message}`
      };
    }

    // Internet connectivity check
    try {
      const response = await this.makeHttpRequest('https://httpbin.org/status/200', { timeout: 5000 });
      serviceChecks.internet = {
        status: response.statusCode === 200 ? 'healthy' : 'warning',
        message: response.statusCode === 200 ? 'Internet connectivity is working' : 'Internet connectivity may have issues'
      };
    } catch (error) {
      serviceChecks.internet = {
        status: 'warning',
        message: `Internet connectivity check failed: ${error.message}`
      };
    }

    this.results.checks.external = serviceChecks;
  }

  async checkPerformanceMetrics() {
    console.log('📊 Checking performance metrics...');
    
    const metrics = {};
    
    // CPU usage (approximate)
    const startTime = process.hrtime();
    const startUsage = process.cpuUsage();
    
    // Wait a bit to measure CPU
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const endTime = process.hrtime(startTime);
    const endUsage = process.cpuUsage(startUsage);
    
    const cpuPercent = (endUsage.user + endUsage.system) / (endTime[0] * 1000000 + endTime[1] / 1000) * 100;
    
    metrics.cpu = {
      usage: `${cpuPercent.toFixed(2)}%`,
      status: cpuPercent < 50 ? 'healthy' : cpuPercent < 80 ? 'warning' : 'error'
    };

    // Memory metrics
    const memUsage = process.memoryUsage();
    metrics.memory = {
      heapUsed: `${Math.round(memUsage.heapUsed / 1024 / 1024)}MB`,
      heapTotal: `${Math.round(memUsage.heapTotal / 1024 / 1024)}MB`,
      external: `${Math.round(memUsage.external / 1024 / 1024)}MB`,
      rss: `${Math.round(memUsage.rss / 1024 / 1024)}MB`
    };

    // Uptime
    metrics.uptime = {
      seconds: Math.floor(process.uptime()),
      formatted: this.formatUptime(process.uptime())
    };

    this.results.metrics = metrics;
  }

  async generateRecommendations() {
    const recommendations = [];
    
    // System recommendations
    if (this.results.checks.system?.nodejs?.status === 'error') {
      recommendations.push({
        type: 'critical',
        category: 'system',
        message: 'Upgrade Node.js to version 16 or higher',
        action: 'Update Node.js from https://nodejs.org/'
      });
    }

    if (this.results.checks.system?.memory?.status === 'warning') {
      recommendations.push({
        type: 'warning',
        category: 'performance',
        message: 'Memory usage is elevated',
        action: 'Monitor memory usage and consider optimizing application'
      });
    }

    // Application recommendations
    if (this.results.checks.application?.backend?.status === 'error') {
      recommendations.push({
        type: 'critical',
        category: 'application',
        message: 'Backend service is not responding',
        action: 'Check backend logs and restart the service'
      });
    }

    if (this.results.checks.application?.frontend?.status === 'warning') {
      recommendations.push({
        type: 'warning',
        category: 'application',
        message: 'Frontend build may be incomplete',
        action: 'Run "npm run build" in the frontend directory'
      });
    }

    // Database recommendations
    if (this.config?.infrastructure?.database === 'sqlite' && 
        this.config?.deployment?.environment === 'production') {
      recommendations.push({
        type: 'warning',
        category: 'database',
        message: 'SQLite is not recommended for production',
        action: 'Consider upgrading to PostgreSQL or DynamoDB for production'
      });
    }

    // Performance recommendations
    if (this.results.metrics?.cpu?.status === 'warning') {
      recommendations.push({
        type: 'warning',
        category: 'performance',
        message: 'CPU usage is high',
        action: 'Monitor CPU usage and consider scaling resources'
      });
    }

    this.results.recommendations = recommendations;
  }

  getBackendUrl() {
    if (this.config?.deployment?.domain) {
      return `https://${this.config.deployment.domain}`;
    }
    return 'http://localhost:5000';
  }

  makeHttpRequest(url, options = {}) {
    return new Promise((resolve, reject) => {
      const urlObj = new URL(url);
      const client = urlObj.protocol === 'https:' ? https : http;
      
      const requestOptions = {
        hostname: urlObj.hostname,
        port: urlObj.port,
        path: urlObj.pathname + urlObj.search,
        method: 'GET',
        timeout: options.timeout || 10000,
        headers: {
          'User-Agent': 'Campus-Treasure-Hunt-Health-Check/1.0'
        }
      };

      const req = client.request(requestOptions, (res) => {
        let body = '';
        res.on('data', (chunk) => {
          body += chunk;
        });
        res.on('end', () => {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: body
          });
        });
      });

      req.on('error', (error) => {
        reject(error);
      });

      req.on('timeout', () => {
        req.destroy();
        reject(new Error('Request timeout'));
      });

      req.end();
    });
  }

  formatUptime(seconds) {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (days > 0) {
      return `${days}d ${hours}h ${minutes}m ${secs}s`;
    } else if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    } else {
      return `${secs}s`;
    }
  }

  printHealthReport() {
    console.log('\n🏥 Health Check Report');
    console.log('=====================\n');

    // Determine overall status
    let hasErrors = false;
    let hasWarnings = false;

    const checkStatus = (checks) => {
      for (const category in checks) {
        for (const check in checks[category]) {
          const status = checks[category][check].status;
          if (status === 'error') hasErrors = true;
          if (status === 'warning') hasWarnings = true;
        }
      }
    };

    checkStatus(this.results.checks);

    if (hasErrors) {
      this.results.overall = 'error';
      console.log('❌ Overall Status: UNHEALTHY');
    } else if (hasWarnings) {
      this.results.overall = 'warning';
      console.log('⚠️  Overall Status: WARNING');
    } else {
      this.results.overall = 'healthy';
      console.log('✅ Overall Status: HEALTHY');
    }

    console.log(`🕐 Timestamp: ${this.results.timestamp}\n`);

    // Print detailed results
    for (const category in this.results.checks) {
      console.log(`📋 ${category.toUpperCase()} CHECKS:`);
      for (const checkName in this.results.checks[category]) {
        const check = this.results.checks[category][checkName];
        const statusIcon = check.status === 'healthy' ? '✅' : 
                          check.status === 'warning' ? '⚠️' : '❌';
        console.log(`   ${statusIcon} ${checkName}: ${check.message}`);
      }
      console.log('');
    }

    // Print metrics
    if (Object.keys(this.results.metrics).length > 0) {
      console.log('📊 PERFORMANCE METRICS:');
      for (const metric in this.results.metrics) {
        const data = this.results.metrics[metric];
        if (typeof data === 'object') {
          console.log(`   📈 ${metric}:`);
          for (const key in data) {
            if (key !== 'status') {
              console.log(`      ${key}: ${data[key]}`);
            }
          }
        } else {
          console.log(`   📈 ${metric}: ${data}`);
        }
      }
      console.log('');
    }

    // Print recommendations
    if (this.results.recommendations.length > 0) {
      console.log('💡 RECOMMENDATIONS:');
      this.results.recommendations.forEach((rec, index) => {
        const icon = rec.type === 'critical' ? '🚨' : '⚠️';
        console.log(`   ${icon} ${rec.category.toUpperCase()}: ${rec.message}`);
        console.log(`      Action: ${rec.action}`);
      });
      console.log('');
    }

    // Save report to file
    try {
      const reportPath = './config/health-report.json';
      fs.writeFileSync(reportPath, JSON.stringify(this.results, null, 2));
      console.log(`📄 Detailed report saved to: ${reportPath}\n`);
    } catch (error) {
      console.log(`⚠️  Could not save report: ${error.message}\n`);
    }
  }
}

// Run health checks if called directly
if (require.main === module) {
  const healthCheck = new HealthCheckSystem();
  const configPath = process.argv[2] || './config/setup.json';
  healthCheck.runHealthChecks(configPath).catch(console.error);
}

module.exports = HealthCheckSystem;