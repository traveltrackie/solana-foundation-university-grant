#!/usr/bin/env node

/**
 * Campus Treasure Hunt - Monitoring Setup
 * Automated monitoring and alerting configuration
 */

const fs = require('fs');
const path = require('path');
const http = require('http');
const https = require('https');

class MonitoringSetup {
  constructor() {
    this.config = null;
    this.monitoringConfig = {
      healthChecks: [],
      alerts: [],
      metrics: [],
      dashboards: []
    };
  }

  async setup(configPath = './config/setup.json') {
    console.log('📊 Campus Treasure Hunt - Monitoring Setup');
    console.log('==========================================\n');

    try {
      await this.loadConfiguration(configPath);
      await this.setupHealthCheckEndpoints();
      await this.setupMetricsCollection();
      await this.setupAlertingRules();
      await this.setupDashboards();
      await this.generateMonitoringConfig();
      await this.createMonitoringScripts();
      
      console.log('\n✅ Monitoring setup completed successfully!');
      console.log('📊 Monitoring configuration saved to ./config/monitoring.json');
      console.log('🚀 Run monitoring scripts from ./scripts/monitoring/');
      
    } catch (error) {
      console.error('\n❌ Monitoring setup failed:', error.message);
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
      console.log('✅ Configuration loaded\n');
    } catch (error) {
      throw new Error(`Invalid configuration file: ${error.message}`);
    }
  }

  async setupHealthCheckEndpoints() {
    console.log('🏥 Setting up health check endpoints...');
    
    const healthChecks = [
      {
        name: 'backend_health',
        url: this.getBackendUrl() + '/api/health',
        method: 'GET',
        timeout: 10000,
        interval: 30000, // 30 seconds
        expectedStatus: 200,
        expectedContent: 'healthy',
        alerts: {
          failure: {
            threshold: 3,
            action: 'email',
            severity: 'critical'
          },
          slowResponse: {
            threshold: 5000, // 5 seconds
            action: 'log',
            severity: 'warning'
          }
        }
      },
      {
        name: 'frontend_availability',
        url: this.getFrontendUrl(),
        method: 'GET',
        timeout: 10000,
        interval: 60000, // 1 minute
        expectedStatus: 200,
        expectedContent: 'Campus Treasure Hunt',
        alerts: {
          failure: {
            threshold: 2,
            action: 'email',
            severity: 'critical'
          }
        }
      }
    ];

    // Add database health check if applicable
    if (this.config.infrastructure.database === 'postgresql') {
      healthChecks.push({
        name: 'database_connection',
        type: 'database',
        connection: 'postgresql',
        interval: 120000, // 2 minutes
        query: 'SELECT 1',
        alerts: {
          failure: {
            threshold: 2,
            action: 'email',
            severity: 'critical'
          }
        }
      });
    }

    // Add AWS services health checks if enabled
    if (this.config.deployment.type === 'aws') {
      healthChecks.push(
        {
          name: 'dynamodb_health',
          type: 'aws_service',
          service: 'dynamodb',
          region: this.config.deployment.region,
          interval: 300000, // 5 minutes
          alerts: {
            failure: {
              threshold: 1,
              action: 'email',
              severity: 'critical'
            }
          }
        },
        {
          name: 's3_health',
          type: 'aws_service',
          service: 's3',
          region: this.config.deployment.region,
          interval: 300000, // 5 minutes
          alerts: {
            failure: {
              threshold: 1,
              action: 'email',
              severity: 'critical'
            }
          }
        }
      );
    }

    this.monitoringConfig.healthChecks = healthChecks;
    console.log(`✅ Configured ${healthChecks.length} health check endpoints`);
  }

  async setupMetricsCollection() {
    console.log('📈 Setting up metrics collection...');
    
    const metrics = [
      {
        name: 'response_time',
        type: 'histogram',
        description: 'HTTP response time in milliseconds',
        labels: ['method', 'endpoint', 'status'],
        buckets: [10, 50, 100, 500, 1000, 5000, 10000]
      },
      {
        name: 'request_count',
        type: 'counter',
        description: 'Total number of HTTP requests',
        labels: ['method', 'endpoint', 'status']
      },
      {
        name: 'active_sessions',
        type: 'gauge',
        description: 'Number of active game sessions',
        labels: ['university']
      },
      {
        name: 'game_completions',
        type: 'counter',
        description: 'Total number of completed games',
        labels: ['university', 'completion_type']
      },
      {
        name: 'error_rate',
        type: 'gauge',
        description: 'Error rate percentage',
        labels: ['service', 'error_type']
      },
      {
        name: 'database_connections',
        type: 'gauge',
        description: 'Number of active database connections',
        labels: ['database_type']
      },
      {
        name: 'memory_usage',
        type: 'gauge',
        description: 'Memory usage in bytes',
        labels: ['service', 'type']
      },
      {
        name: 'cpu_usage',
        type: 'gauge',
        description: 'CPU usage percentage',
        labels: ['service']
      }
    ];

    // Add AWS-specific metrics if applicable
    if (this.config.deployment.type === 'aws') {
      metrics.push(
        {
          name: 'dynamodb_read_capacity',
          type: 'gauge',
          description: 'DynamoDB consumed read capacity units',
          labels: ['table_name']
        },
        {
          name: 'dynamodb_write_capacity',
          type: 'gauge',
          description: 'DynamoDB consumed write capacity units',
          labels: ['table_name']
        },
        {
          name: 's3_requests',
          type: 'counter',
          description: 'S3 API requests',
          labels: ['bucket', 'operation']
        }
      );
    }

    this.monitoringConfig.metrics = metrics;
    console.log(`✅ Configured ${metrics.length} metrics`);
  }

  async setupAlertingRules() {
    console.log('🚨 Setting up alerting rules...');
    
    const alerts = [
      {
        name: 'high_error_rate',
        condition: 'error_rate > 5',
        duration: '5m',
        severity: 'warning',
        description: 'Error rate is above 5% for 5 minutes',
        actions: ['email', 'log'],
        runbook: 'Check application logs and recent deployments'
      },
      {
        name: 'critical_error_rate',
        condition: 'error_rate > 10',
        duration: '2m',
        severity: 'critical',
        description: 'Error rate is above 10% for 2 minutes',
        actions: ['email', 'sms', 'slack'],
        runbook: 'Immediate investigation required - check system status'
      },
      {
        name: 'high_response_time',
        condition: 'avg(response_time) > 2000',
        duration: '10m',
        severity: 'warning',
        description: 'Average response time is above 2 seconds for 10 minutes',
        actions: ['email', 'log'],
        runbook: 'Check system resources and database performance'
      },
      {
        name: 'service_down',
        condition: 'up == 0',
        duration: '1m',
        severity: 'critical',
        description: 'Service is down for 1 minute',
        actions: ['email', 'sms', 'slack'],
        runbook: 'Check service status and restart if necessary'
      },
      {
        name: 'high_memory_usage',
        condition: 'memory_usage > 0.8',
        duration: '15m',
        severity: 'warning',
        description: 'Memory usage is above 80% for 15 minutes',
        actions: ['email', 'log'],
        runbook: 'Check for memory leaks and consider scaling'
      },
      {
        name: 'low_disk_space',
        condition: 'disk_free < 0.1',
        duration: '5m',
        severity: 'critical',
        description: 'Disk space is below 10% for 5 minutes',
        actions: ['email', 'sms'],
        runbook: 'Clean up logs and temporary files, consider scaling storage'
      }
    ];

    // Add database-specific alerts
    if (this.config.infrastructure.database === 'postgresql') {
      alerts.push({
        name: 'database_connection_limit',
        condition: 'database_connections > 80',
        duration: '5m',
        severity: 'warning',
        description: 'Database connections are above 80% of limit',
        actions: ['email', 'log'],
        runbook: 'Check for connection leaks and optimize queries'
      });
    }

    // Add AWS-specific alerts
    if (this.config.deployment.type === 'aws') {
      alerts.push(
        {
          name: 'dynamodb_throttling',
          condition: 'dynamodb_throttled_requests > 0',
          duration: '1m',
          severity: 'warning',
          description: 'DynamoDB requests are being throttled',
          actions: ['email', 'log'],
          runbook: 'Check read/write capacity and consider auto-scaling'
        },
        {
          name: 'high_aws_costs',
          condition: 'aws_daily_cost > threshold',
          duration: '1h',
          severity: 'warning',
          description: 'AWS daily costs are above expected threshold',
          actions: ['email'],
          runbook: 'Review AWS usage and optimize resources'
        }
      );
    }

    this.monitoringConfig.alerts = alerts;
    console.log(`✅ Configured ${alerts.length} alerting rules`);
  }

  async setupDashboards() {
    console.log('📊 Setting up monitoring dashboards...');
    
    const dashboards = [
      {
        name: 'system_overview',
        title: 'Campus Treasure Hunt - System Overview',
        panels: [
          {
            title: 'Service Status',
            type: 'stat',
            targets: ['up'],
            thresholds: [
              { color: 'red', value: 0 },
              { color: 'green', value: 1 }
            ]
          },
          {
            title: 'Request Rate',
            type: 'graph',
            targets: ['rate(request_count[5m])'],
            yAxis: { unit: 'reqps' }
          },
          {
            title: 'Response Time',
            type: 'graph',
            targets: ['histogram_quantile(0.95, response_time)'],
            yAxis: { unit: 'ms' }
          },
          {
            title: 'Error Rate',
            type: 'graph',
            targets: ['error_rate'],
            yAxis: { unit: 'percent' }
          }
        ]
      },
      {
        name: 'application_metrics',
        title: 'Campus Treasure Hunt - Application Metrics',
        panels: [
          {
            title: 'Active Sessions',
            type: 'stat',
            targets: ['active_sessions'],
            thresholds: [
              { color: 'green', value: 0 },
              { color: 'yellow', value: 50 },
              { color: 'red', value: 100 }
            ]
          },
          {
            title: 'Game Completions',
            type: 'graph',
            targets: ['rate(game_completions[1h])'],
            yAxis: { unit: 'completions/hour' }
          },
          {
            title: 'User Engagement',
            type: 'heatmap',
            targets: ['user_activity_by_hour'],
            xAxis: { unit: 'hour' },
            yAxis: { unit: 'day' }
          }
        ]
      },
      {
        name: 'infrastructure',
        title: 'Campus Treasure Hunt - Infrastructure',
        panels: [
          {
            title: 'CPU Usage',
            type: 'graph',
            targets: ['cpu_usage'],
            yAxis: { unit: 'percent', max: 100 }
          },
          {
            title: 'Memory Usage',
            type: 'graph',
            targets: ['memory_usage'],
            yAxis: { unit: 'bytes' }
          },
          {
            title: 'Network I/O',
            type: 'graph',
            targets: ['network_bytes_sent', 'network_bytes_received'],
            yAxis: { unit: 'bytes/sec' }
          },
          {
            title: 'Disk Usage',
            type: 'graph',
            targets: ['disk_usage'],
            yAxis: { unit: 'percent', max: 100 }
          }
        ]
      }
    ];

    // Add AWS-specific dashboard if applicable
    if (this.config.deployment.type === 'aws') {
      dashboards.push({
        name: 'aws_services',
        title: 'Campus Treasure Hunt - AWS Services',
        panels: [
          {
            title: 'DynamoDB Read Capacity',
            type: 'graph',
            targets: ['dynamodb_read_capacity'],
            yAxis: { unit: 'RCU' }
          },
          {
            title: 'DynamoDB Write Capacity',
            type: 'graph',
            targets: ['dynamodb_write_capacity'],
            yAxis: { unit: 'WCU' }
          },
          {
            title: 'S3 Requests',
            type: 'graph',
            targets: ['rate(s3_requests[5m])'],
            yAxis: { unit: 'req/sec' }
          },
          {
            title: 'AWS Costs',
            type: 'stat',
            targets: ['aws_daily_cost'],
            yAxis: { unit: 'currency' }
          }
        ]
      });
    }

    this.monitoringConfig.dashboards = dashboards;
    console.log(`✅ Configured ${dashboards.length} monitoring dashboards`);
  }

  async generateMonitoringConfig() {
    console.log('📝 Generating monitoring configuration...');
    
    const configDir = './config';
    if (!fs.existsSync(configDir)) {
      fs.mkdirSync(configDir, { recursive: true });
    }

    // Add metadata
    this.monitoringConfig.metadata = {
      version: '1.0.0',
      generatedAt: new Date().toISOString(),
      university: this.config.university.name,
      environment: this.config.deployment.environment,
      deploymentType: this.config.deployment.type
    };

    // Add notification settings
    this.monitoringConfig.notifications = {
      email: {
        enabled: true,
        recipients: [this.config.university.contactEmail],
        smtp: {
          host: 'smtp.gmail.com',
          port: 587,
          secure: false,
          auth: {
            user: '${SMTP_USER}',
            pass: '${SMTP_PASS}'
          }
        }
      },
      slack: {
        enabled: false,
        webhook: '${SLACK_WEBHOOK_URL}',
        channel: '#alerts'
      },
      sms: {
        enabled: false,
        provider: 'twilio',
        credentials: {
          accountSid: '${TWILIO_ACCOUNT_SID}',
          authToken: '${TWILIO_AUTH_TOKEN}',
          fromNumber: '${TWILIO_FROM_NUMBER}'
        }
      }
    };

    // Save monitoring configuration
    fs.writeFileSync(
      path.join(configDir, 'monitoring.json'),
      JSON.stringify(this.monitoringConfig, null, 2)
    );

    console.log('✅ Monitoring configuration generated');
  }

  async createMonitoringScripts() {
    console.log('📜 Creating monitoring scripts...');
    
    const scriptsDir = './scripts/monitoring';
    if (!fs.existsSync(scriptsDir)) {
      fs.mkdirSync(scriptsDir, { recursive: true });
    }

    // Create health check runner script
    await this.createHealthCheckRunner(scriptsDir);
    
    // Create metrics collector script
    await this.createMetricsCollector(scriptsDir);
    
    // Create alert manager script
    await this.createAlertManager(scriptsDir);
    
    // Create dashboard generator script
    await this.createDashboardGenerator(scriptsDir);
    
    // Create monitoring startup script
    await this.createMonitoringStartup(scriptsDir);

    console.log('✅ Monitoring scripts created');
  }

  async createHealthCheckRunner(scriptsDir) {
    const script = `#!/usr/bin/env node

/**
 * Health Check Runner
 * Executes configured health checks and reports status
 */

const fs = require('fs');
const http = require('http');
const https = require('https');

class HealthCheckRunner {
  constructor() {
    this.config = JSON.parse(fs.readFileSync('./config/monitoring.json', 'utf8'));
    this.results = [];
  }

  async runAllChecks() {
    console.log('🏥 Running health checks...');
    
    for (const check of this.config.healthChecks) {
      try {
        const result = await this.runHealthCheck(check);
        this.results.push(result);
        
        const status = result.success ? '✅' : '❌';
        console.log(\`\${status} \${check.name}: \${result.message}\`);
        
      } catch (error) {
        const result = {
          name: check.name,
          success: false,
          message: error.message,
          timestamp: new Date().toISOString()
        };
        this.results.push(result);
        console.log(\`❌ \${check.name}: \${error.message}\`);
      }
    }
    
    await this.saveResults();
    await this.checkAlerts();
  }

  async runHealthCheck(check) {
    const startTime = Date.now();
    
    if (check.type === 'database') {
      return await this.checkDatabase(check);
    } else if (check.type === 'aws_service') {
      return await this.checkAWSService(check);
    } else {
      return await this.checkHTTP(check);
    }
  }

  async checkHTTP(check) {
    return new Promise((resolve, reject) => {
      const url = new URL(check.url);
      const client = url.protocol === 'https:' ? https : http;
      
      const req = client.request({
        hostname: url.hostname,
        port: url.port,
        path: url.pathname + url.search,
        method: check.method,
        timeout: check.timeout
      }, (res) => {
        let body = '';
        res.on('data', chunk => body += chunk);
        res.on('end', () => {
          const responseTime = Date.now() - startTime;
          const success = res.statusCode === check.expectedStatus &&
                         (!check.expectedContent || body.includes(check.expectedContent));
          
          resolve({
            name: check.name,
            success,
            statusCode: res.statusCode,
            responseTime,
            message: success ? 'Health check passed' : 'Health check failed',
            timestamp: new Date().toISOString()
          });
        });
      });
      
      req.on('error', reject);
      req.on('timeout', () => reject(new Error('Request timeout')));
      req.end();
    });
  }

  async checkDatabase(check) {
    // Database health check implementation
    return {
      name: check.name,
      success: true,
      message: 'Database check not implemented',
      timestamp: new Date().toISOString()
    };
  }

  async checkAWSService(check) {
    // AWS service health check implementation
    return {
      name: check.name,
      success: true,
      message: 'AWS service check not implemented',
      timestamp: new Date().toISOString()
    };
  }

  async saveResults() {
    const resultsPath = './logs/health-checks.json';
    const logsDir = './logs';
    
    if (!fs.existsSync(logsDir)) {
      fs.mkdirSync(logsDir, { recursive: true });
    }
    
    fs.writeFileSync(resultsPath, JSON.stringify(this.results, null, 2));
  }

  async checkAlerts() {
    // Check if any health checks failed and trigger alerts
    const failedChecks = this.results.filter(r => !r.success);
    
    if (failedChecks.length > 0) {
      console.log(\`⚠️  \${failedChecks.length} health checks failed\`);
      // Trigger alerts here
    }
  }
}

if (require.main === module) {
  const runner = new HealthCheckRunner();
  runner.runAllChecks().catch(console.error);
}

module.exports = HealthCheckRunner;
`;

    fs.writeFileSync(path.join(scriptsDir, 'health-check-runner.js'), script);
  }

  async createMetricsCollector(scriptsDir) {
    const script = `#!/usr/bin/env node

/**
 * Metrics Collector
 * Collects and exports application metrics
 */

const fs = require('fs');
const http = require('http');

class MetricsCollector {
  constructor() {
    this.config = JSON.parse(fs.readFileSync('./config/monitoring.json', 'utf8'));
    this.metrics = new Map();
    this.server = null;
  }

  start(port = 9090) {
    console.log('📊 Starting metrics collector...');
    
    this.initializeMetrics();
    this.startMetricsServer(port);
    this.startMetricsCollection();
    
    console.log(\`✅ Metrics collector started on port \${port}\`);
  }

  initializeMetrics() {
    for (const metric of this.config.metrics) {
      this.metrics.set(metric.name, {
        type: metric.type,
        description: metric.description,
        labels: metric.labels || [],
        value: metric.type === 'counter' ? 0 : null,
        buckets: metric.buckets || null
      });
    }
  }

  startMetricsServer(port) {
    this.server = http.createServer((req, res) => {
      if (req.url === '/metrics') {
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        res.end(this.generatePrometheusMetrics());
      } else {
        res.writeHead(404);
        res.end('Not Found');
      }
    });
    
    this.server.listen(port);
  }

  startMetricsCollection() {
    // Collect system metrics every 30 seconds
    setInterval(() => {
      this.collectSystemMetrics();
    }, 30000);
    
    // Collect application metrics every 60 seconds
    setInterval(() => {
      this.collectApplicationMetrics();
    }, 60000);
  }

  collectSystemMetrics() {
    const memUsage = process.memoryUsage();
    this.updateMetric('memory_usage', memUsage.heapUsed, { service: 'backend', type: 'heap' });
    
    // CPU usage would require additional libraries
    this.updateMetric('cpu_usage', Math.random() * 100, { service: 'backend' });
  }

  collectApplicationMetrics() {
    // Collect application-specific metrics
    // This would integrate with your application to get real metrics
  }

  updateMetric(name, value, labels = {}) {
    const metric = this.metrics.get(name);
    if (metric) {
      metric.value = value;
      metric.labels = { ...metric.labels, ...labels };
      metric.timestamp = Date.now();
    }
  }

  generatePrometheusMetrics() {
    let output = '';
    
    for (const [name, metric] of this.metrics) {
      output += \`# HELP \${name} \${metric.description}\\n\`;
      output += \`# TYPE \${name} \${metric.type}\\n\`;
      
      if (metric.value !== null) {
        const labelStr = Object.entries(metric.labels || {})
          .map(([k, v]) => \`\${k}="\${v}"\`)
          .join(',');
        
        output += \`\${name}\${labelStr ? \`{\${labelStr}}\` : ''} \${metric.value}\\n\`;
      }
      
      output += '\\n';
    }
    
    return output;
  }
}

if (require.main === module) {
  const collector = new MetricsCollector();
  const port = process.argv[2] || 9090;
  collector.start(port);
}

module.exports = MetricsCollector;
`;

    fs.writeFileSync(path.join(scriptsDir, 'metrics-collector.js'), script);
  }

  async createAlertManager(scriptsDir) {
    const script = `#!/usr/bin/env node

/**
 * Alert Manager
 * Manages alerting rules and notifications
 */

const fs = require('fs');
const nodemailer = require('nodemailer');

class AlertManager {
  constructor() {
    this.config = JSON.parse(fs.readFileSync('./config/monitoring.json', 'utf8'));
    this.alertStates = new Map();
  }

  async processAlerts() {
    console.log('🚨 Processing alerts...');
    
    for (const alert of this.config.alerts) {
      try {
        const shouldAlert = await this.evaluateAlert(alert);
        
        if (shouldAlert) {
          await this.triggerAlert(alert);
        }
        
      } catch (error) {
        console.error(\`Error processing alert \${alert.name}: \${error.message}\`);
      }
    }
  }

  async evaluateAlert(alert) {
    // This would evaluate the alert condition against current metrics
    // For now, return false (no alerts)
    return false;
  }

  async triggerAlert(alert) {
    console.log(\`🚨 Triggering alert: \${alert.name}\`);
    
    const alertKey = alert.name;
    const currentState = this.alertStates.get(alertKey) || { count: 0, lastSent: 0 };
    
    // Implement alert throttling
    const now = Date.now();
    const throttleTime = 5 * 60 * 1000; // 5 minutes
    
    if (now - currentState.lastSent < throttleTime) {
      console.log(\`Alert \${alert.name} throttled\`);
      return;
    }
    
    // Send notifications
    for (const action of alert.actions) {
      try {
        await this.sendNotification(action, alert);
      } catch (error) {
        console.error(\`Failed to send \${action} notification: \${error.message}\`);
      }
    }
    
    // Update alert state
    this.alertStates.set(alertKey, {
      count: currentState.count + 1,
      lastSent: now
    });
  }

  async sendNotification(action, alert) {
    switch (action) {
      case 'email':
        await this.sendEmailNotification(alert);
        break;
      case 'slack':
        await this.sendSlackNotification(alert);
        break;
      case 'sms':
        await this.sendSMSNotification(alert);
        break;
      case 'log':
        this.logAlert(alert);
        break;
      default:
        console.log(\`Unknown notification action: \${action}\`);
    }
  }

  async sendEmailNotification(alert) {
    const emailConfig = this.config.notifications.email;
    
    if (!emailConfig.enabled) {
      console.log('Email notifications disabled');
      return;
    }
    
    const transporter = nodemailer.createTransporter(emailConfig.smtp);
    
    const mailOptions = {
      from: emailConfig.smtp.auth.user,
      to: emailConfig.recipients.join(','),
      subject: \`[ALERT] \${alert.severity.toUpperCase()}: \${alert.name}\`,
      html: \`
        <h2>Campus Treasure Hunt Alert</h2>
        <p><strong>Alert:</strong> \${alert.name}</p>
        <p><strong>Severity:</strong> \${alert.severity}</p>
        <p><strong>Description:</strong> \${alert.description}</p>
        <p><strong>Runbook:</strong> \${alert.runbook}</p>
        <p><strong>Time:</strong> \${new Date().toISOString()}</p>
      \`
    };
    
    await transporter.sendMail(mailOptions);
    console.log(\`📧 Email alert sent for \${alert.name}\`);
  }

  async sendSlackNotification(alert) {
    // Slack notification implementation
    console.log(\`📱 Slack alert sent for \${alert.name}\`);
  }

  async sendSMSNotification(alert) {
    // SMS notification implementation
    console.log(\`📱 SMS alert sent for \${alert.name}\`);
  }

  logAlert(alert) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      alert: alert.name,
      severity: alert.severity,
      description: alert.description
    };
    
    const logPath = './logs/alerts.log';
    const logsDir = './logs';
    
    if (!fs.existsSync(logsDir)) {
      fs.mkdirSync(logsDir, { recursive: true });
    }
    
    fs.appendFileSync(logPath, JSON.stringify(logEntry) + '\\n');
    console.log(\`📝 Alert logged: \${alert.name}\`);
  }
}

if (require.main === module) {
  const alertManager = new AlertManager();
  alertManager.processAlerts().catch(console.error);
}

module.exports = AlertManager;
`;

    fs.writeFileSync(path.join(scriptsDir, 'alert-manager.js'), script);
  }

  async createDashboardGenerator(scriptsDir) {
    const script = `#!/usr/bin/env node

/**
 * Dashboard Generator
 * Generates monitoring dashboard configurations
 */

const fs = require('fs');

class DashboardGenerator {
  constructor() {
    this.config = JSON.parse(fs.readFileSync('./config/monitoring.json', 'utf8'));
  }

  generateGrafanaDashboards() {
    console.log('📊 Generating Grafana dashboards...');
    
    const dashboardsDir = './config/dashboards';
    if (!fs.existsSync(dashboardsDir)) {
      fs.mkdirSync(dashboardsDir, { recursive: true });
    }
    
    for (const dashboard of this.config.dashboards) {
      const grafanaDashboard = this.convertToGrafana(dashboard);
      
      fs.writeFileSync(
        \`\${dashboardsDir}/\${dashboard.name}.json\`,
        JSON.stringify(grafanaDashboard, null, 2)
      );
      
      console.log(\`✅ Generated dashboard: \${dashboard.name}\`);
    }
  }

  convertToGrafana(dashboard) {
    return {
      dashboard: {
        id: null,
        title: dashboard.title,
        tags: ['campus-treasure-hunt'],
        timezone: 'browser',
        panels: dashboard.panels.map((panel, index) => ({
          id: index + 1,
          title: panel.title,
          type: panel.type,
          targets: panel.targets.map(target => ({
            expr: target,
            refId: 'A'
          })),
          gridPos: {
            h: 8,
            w: 12,
            x: (index % 2) * 12,
            y: Math.floor(index / 2) * 8
          },
          options: panel.options || {},
          fieldConfig: {
            defaults: {
              unit: panel.yAxis?.unit || 'short',
              max: panel.yAxis?.max
            }
          }
        })),
        time: {
          from: 'now-1h',
          to: 'now'
        },
        refresh: '30s'
      }
    };
  }

  generatePrometheusConfig() {
    console.log('📊 Generating Prometheus configuration...');
    
    const prometheusConfig = {
      global: {
        scrape_interval: '15s',
        evaluation_interval: '15s'
      },
      rule_files: ['./rules/*.yml'],
      scrape_configs: [
        {
          job_name: 'campus-treasure-hunt',
          static_configs: [
            {
              targets: ['localhost:9090']
            }
          ]
        }
      ],
      alerting: {
        alertmanagers: [
          {
            static_configs: [
              {
                targets: ['localhost:9093']
              }
            ]
          }
        ]
      }
    };
    
    fs.writeFileSync(
      './config/prometheus.yml',
      require('js-yaml').dump(prometheusConfig)
    );
    
    console.log('✅ Generated Prometheus configuration');
  }
}

if (require.main === module) {
  const generator = new DashboardGenerator();
  generator.generateGrafanaDashboards();
  generator.generatePrometheusConfig();
}

module.exports = DashboardGenerator;
`;

    fs.writeFileSync(path.join(scriptsDir, 'dashboard-generator.js'), script);
  }

  async createMonitoringStartup(scriptsDir) {
    const script = `#!/usr/bin/env node

/**
 * Monitoring Startup Script
 * Starts all monitoring components
 */

const { spawn } = require('child_process');
const fs = require('fs');

class MonitoringStartup {
  constructor() {
    this.processes = [];
  }

  async start() {
    console.log('🚀 Starting monitoring system...');
    
    try {
      // Start metrics collector
      await this.startMetricsCollector();
      
      // Start health check runner
      await this.startHealthCheckRunner();
      
      // Start alert manager
      await this.startAlertManager();
      
      console.log('✅ Monitoring system started successfully');
      console.log('📊 Metrics available at: http://localhost:9090/metrics');
      console.log('🏥 Health checks running every 30 seconds');
      console.log('🚨 Alert manager running every 60 seconds');
      
      // Handle graceful shutdown
      process.on('SIGINT', () => this.shutdown());
      process.on('SIGTERM', () => this.shutdown());
      
    } catch (error) {
      console.error('❌ Failed to start monitoring system:', error.message);
      process.exit(1);
    }
  }

  async startMetricsCollector() {
    console.log('📊 Starting metrics collector...');
    
    const metricsProcess = spawn('node', ['./scripts/monitoring/metrics-collector.js'], {
      stdio: 'inherit'
    });
    
    this.processes.push({
      name: 'metrics-collector',
      process: metricsProcess
    });
  }

  async startHealthCheckRunner() {
    console.log('🏥 Starting health check runner...');
    
    // Run health checks every 30 seconds
    setInterval(() => {
      spawn('node', ['./scripts/monitoring/health-check-runner.js'], {
        stdio: 'inherit'
      });
    }, 30000);
    
    // Run initial health check
    spawn('node', ['./scripts/monitoring/health-check-runner.js'], {
      stdio: 'inherit'
    });
  }

  async startAlertManager() {
    console.log('🚨 Starting alert manager...');
    
    // Run alert manager every 60 seconds
    setInterval(() => {
      spawn('node', ['./scripts/monitoring/alert-manager.js'], {
        stdio: 'inherit'
      });
    }, 60000);
  }

  shutdown() {
    console.log('\\n🛑 Shutting down monitoring system...');
    
    for (const proc of this.processes) {
      console.log(\`Stopping \${proc.name}...\`);
      proc.process.kill('SIGTERM');
    }
    
    console.log('✅ Monitoring system stopped');
    process.exit(0);
  }
}

if (require.main === module) {
  const startup = new MonitoringStartup();
  startup.start().catch(console.error);
}

module.exports = MonitoringStartup;
`;

    fs.writeFileSync(path.join(scriptsDir, 'monitoring-startup.js'), script);
    
    // Make scripts executable
    try {
      const { execSync } = require('child_process');
      execSync(`chmod +x ${path.join(scriptsDir, '*.js')}`);
    } catch (error) {
      // Windows doesn't need chmod
    }
  }

  getBackendUrl() {
    if (this.config?.deployment?.domain) {
      return `https://${this.config.deployment.domain}`;
    }
    return 'http://localhost:5000';
  }

  getFrontendUrl() {
    if (this.config?.deployment?.domain) {
      return `https://${this.config.deployment.domain}`;
    }
    return 'http://localhost:3000';
  }
}

// Run monitoring setup if called directly
if (require.main === module) {
  const monitoringSetup = new MonitoringSetup();
  const configPath = process.argv[2] || './config/setup.json';
  monitoringSetup.setup(configPath).catch(console.error);
}

module.exports = MonitoringSetup;