# Campus Treasure Hunt - Automated Setup and Validation Tools

This directory contains comprehensive automated tools for setting up, validating, and maintaining your Campus Treasure Hunt deployment.

## 🛠️ Available Tools

### 1. Setup Wizard (`setup-wizard.js`)
Interactive configuration wizard for guided deployment setup.

**Usage:**
```bash
node templates/scripts/setup-wizard.js
```

**Features:**
- Interactive university information collection
- Deployment type configuration (Docker, AWS, Kubernetes)
- Feature selection and customization
- Infrastructure setup
- Automatic configuration file generation
- Environment-specific templates

### 2. Configuration Validator (`validate-config.js`)
Comprehensive validation of setup configuration for accuracy and completeness.

**Usage:**
```bash
node templates/scripts/validate-config.js [config-path]
```

**Features:**
- University configuration validation
- Deployment settings verification
- Infrastructure requirements checking
- Feature compatibility validation
- Environment file validation
- Dependency verification
- Asset validation

### 3. Health Check System (`health-check.js`)
Comprehensive health monitoring and validation endpoints.

**Usage:**
```bash
node templates/scripts/health-check.js [config-path]
```

**Features:**
- System health monitoring
- Application service checks
- Database connectivity validation
- External service verification
- Performance metrics collection
- Automated recommendations
- Detailed health reports

### 4. Migration Tools (`migration-tools.js`)
Version updates and rollback procedures with backup management.

**Usage:**
```bash
# Upgrade to a specific version
node templates/scripts/migration-tools.js upgrade 2.0.0

# Rollback to a previous version
node templates/scripts/migration-tools.js rollback 1.5.0

# Create a backup
node templates/scripts/migration-tools.js backup pre-maintenance

# Restore from backup
node templates/scripts/migration-tools.js restore backup-2023-12-01

# List available versions and backups
node templates/scripts/migration-tools.js list

# Show migration status
node templates/scripts/migration-tools.js status
```

**Features:**
- Automated version upgrades
- Safe rollback procedures
- Comprehensive backup system
- Migration step execution
- Pre/post validation checks
- Configuration preservation
- Service management

### 5. Monitoring Setup (`monitoring-setup.js`)
Automated monitoring and alerting configuration.

**Usage:**
```bash
node templates/scripts/monitoring-setup.js [config-path]
```

**Features:**
- Health check endpoint configuration
- Metrics collection setup
- Alerting rules configuration
- Dashboard generation
- Notification system setup
- Monitoring script generation

## 📋 Quick Start Guide

### 1. Initial Setup
```bash
# Run the setup wizard
node templates/scripts/setup-wizard.js

# Validate the configuration
node templates/scripts/validate-config.js

# Run initial health check
node templates/scripts/health-check.js
```

### 2. Deploy Your Application
```bash
# Use the generated deployment script
./config/deploy.sh
```

### 3. Set Up Monitoring
```bash
# Configure monitoring
node templates/scripts/monitoring-setup.js

# Start monitoring system
node scripts/monitoring/monitoring-startup.js
```

## 🔧 Configuration Files

The tools generate several configuration files in the `./config/` directory:

- `setup.json` - Main configuration file
- `.env` - Environment variables
- `docker-compose.yml` - Docker deployment configuration
- `monitoring.json` - Monitoring configuration
- `deploy.sh` - Deployment script

## 📊 Monitoring and Health Checks

### Health Check Endpoints
- **Backend Health**: `/api/health`
- **Simple Health**: `/health`
- **Solana Status**: `/api/solana/status`

### Metrics Collection
The monitoring system collects:
- Response times and request rates
- Error rates and success metrics
- System resource usage (CPU, memory, disk)
- Database connection metrics
- Application-specific metrics (active sessions, game completions)

### Alerting Rules
Configured alerts include:
- High error rates (>5% warning, >10% critical)
- Slow response times (>2s average)
- Service downtime
- High resource usage
- Database connection issues

## 🚨 Troubleshooting

### Common Issues

#### 1. Configuration Validation Errors
```bash
# Check specific configuration issues
node templates/scripts/validate-config.js

# Common fixes:
# - Verify email format in university.contactEmail
# - Check domain format in university.domain
# - Ensure required environment variables are set
```

#### 2. Health Check Failures
```bash
# Run detailed health check
node templates/scripts/health-check.js

# Check logs for specific issues
cat logs/health-checks.json
```

#### 3. Migration Issues
```bash
# Check migration status
node templates/scripts/migration-tools.js status

# Create backup before troubleshooting
node templates/scripts/migration-tools.js backup troubleshooting

# Restore from last known good backup if needed
node templates/scripts/migration-tools.js restore <backup-id>
```

### Log Files
- `./logs/health-checks.json` - Health check results
- `./logs/alerts.log` - Alert notifications
- `./config/health-report.json` - Detailed health reports

## 🔄 Automated Workflows

### Daily Maintenance
```bash
# Create daily backup
node templates/scripts/migration-tools.js backup daily-$(date +%Y%m%d)

# Run health checks
node templates/scripts/health-check.js

# Validate configuration
node templates/scripts/validate-config.js
```

### Pre-Deployment Checklist
1. Run configuration validation
2. Create pre-deployment backup
3. Run health checks
4. Verify all dependencies
5. Test monitoring alerts

### Post-Deployment Validation
1. Run health checks
2. Verify monitoring metrics
3. Test application functionality
4. Check alert configurations
5. Validate backup procedures

## 🛡️ Security Considerations

### Environment Variables
- Store sensitive credentials in environment variables
- Use `.env` files for local development only
- Configure proper secrets management for production

### Backup Security
- Encrypt backups containing sensitive data
- Store backups in secure locations
- Implement backup retention policies
- Test backup restoration procedures regularly

### Monitoring Security
- Secure monitoring endpoints
- Use authentication for dashboard access
- Implement proper log rotation
- Monitor for security events

## 📚 Advanced Configuration

### Custom Migration Steps
Create custom migration files in `./migrations/`:

```json
{
  "from": "1.0.0",
  "to": "2.0.0",
  "description": "Upgrade to version 2.0.0",
  "steps": [
    {
      "type": "command",
      "command": "npm install",
      "description": "Update dependencies"
    },
    {
      "type": "config_update",
      "file": "./config/setup.json",
      "updates": {
        "version": "2.0.0"
      },
      "description": "Update version number"
    }
  ]
}
```

### Custom Health Checks
Add custom health checks to `monitoring.json`:

```json
{
  "name": "custom_service",
  "url": "http://localhost:8080/health",
  "method": "GET",
  "timeout": 5000,
  "interval": 60000,
  "expectedStatus": 200,
  "alerts": {
    "failure": {
      "threshold": 2,
      "action": "email",
      "severity": "warning"
    }
  }
}
```

### Custom Alerts
Configure custom alerting rules:

```json
{
  "name": "custom_metric_alert",
  "condition": "custom_metric > threshold",
  "duration": "5m",
  "severity": "warning",
  "description": "Custom metric is above threshold",
  "actions": ["email", "log"],
  "runbook": "Check custom service logs and performance"
}
```

## 🤝 Contributing

When adding new tools or features:

1. Follow the existing code structure and patterns
2. Add comprehensive error handling
3. Include detailed logging and user feedback
4. Update this README with new functionality
5. Add validation and health checks for new features
6. Include migration procedures for breaking changes

## 📞 Support

For issues with the automated tools:

1. Check the troubleshooting section above
2. Review log files for detailed error information
3. Run validation tools to identify configuration issues
4. Create backups before making changes
5. Consult the health check reports for system status

## 🔄 Version History

- **v1.0.0** - Initial release with setup wizard, validation, health checks, migration tools, and monitoring setup
- Configuration templates for Docker, AWS, and Kubernetes deployments
- Comprehensive backup and restore functionality
- Automated monitoring and alerting system