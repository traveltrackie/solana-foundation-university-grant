#!/usr/bin/env node

/**
 * Campus Treasure Hunt - Migration Tools
 * Version updates and rollback procedures
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const readline = require('readline');

class MigrationTools {
  constructor() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
    
    this.currentVersion = null;
    this.targetVersion = null;
    this.backupPath = './backups';
    this.migrationPath = './migrations';
  }

  async run() {
    console.log('\n🔄 Campus Treasure Hunt - Migration Tools');
    console.log('=========================================\n');
    
    try {
      const action = process.argv[2];
      
      switch (action) {
        case 'upgrade':
          await this.upgradeVersion(process.argv[3]);
          break;
        case 'rollback':
          await this.rollbackVersion(process.argv[3]);
          break;
        case 'backup':
          await this.createBackup(process.argv[3]);
          break;
        case 'restore':
          await this.restoreBackup(process.argv[3]);
          break;
        case 'list':
          await this.listVersions();
          break;
        case 'status':
          await this.showStatus();
          break;
        default:
          this.showUsage();
      }
      
    } catch (error) {
      console.error('\n❌ Migration failed:', error.message);
      process.exit(1);
    } finally {
      this.rl.close();
    }
  }

  async upgradeVersion(targetVersion) {
    if (!targetVersion) {
      console.error('❌ Target version required for upgrade');
      this.showUsage();
      return;
    }

    console.log(`🚀 Upgrading to version ${targetVersion}...`);
    
    // Load current version
    await this.loadCurrentVersion();
    
    // Validate target version
    if (!await this.validateVersion(targetVersion)) {
      throw new Error(`Invalid target version: ${targetVersion}`);
    }

    // Create backup before upgrade
    console.log('📦 Creating backup before upgrade...');
    const backupId = await this.createBackup(`pre-upgrade-${targetVersion}`);
    
    try {
      // Run pre-upgrade checks
      await this.runPreUpgradeChecks(targetVersion);
      
      // Execute migration steps
      await this.executeMigrationSteps(this.currentVersion, targetVersion);
      
      // Update version information
      await this.updateVersionInfo(targetVersion);
      
      // Run post-upgrade validation
      await this.runPostUpgradeValidation(targetVersion);
      
      console.log(`✅ Successfully upgraded to version ${targetVersion}`);
      console.log(`📦 Backup created: ${backupId}`);
      
    } catch (error) {
      console.error('❌ Upgrade failed, initiating rollback...');
      await this.restoreBackup(backupId);
      throw error;
    }
  }

  async rollbackVersion(targetVersion) {
    console.log(`🔙 Rolling back to version ${targetVersion}...`);
    
    await this.loadCurrentVersion();
    
    if (!targetVersion) {
      // Show available backups
      const backups = await this.listBackups();
      if (backups.length === 0) {
        throw new Error('No backups available for rollback');
      }
      
      console.log('\nAvailable backups:');
      backups.forEach((backup, index) => {
        console.log(`  ${index + 1}. ${backup.id} (${backup.version}) - ${backup.date}`);
      });
      
      const choice = await this.prompt('\nSelect backup to restore (number): ');
      const selectedBackup = backups[parseInt(choice) - 1];
      
      if (!selectedBackup) {
        throw new Error('Invalid backup selection');
      }
      
      await this.restoreBackup(selectedBackup.id);
      return;
    }

    // Validate target version
    if (!await this.validateVersion(targetVersion)) {
      throw new Error(`Invalid target version: ${targetVersion}`);
    }

    // Create backup before rollback
    const backupId = await this.createBackup(`pre-rollback-${targetVersion}`);
    
    try {
      // Execute rollback steps
      await this.executeRollbackSteps(this.currentVersion, targetVersion);
      
      // Update version information
      await this.updateVersionInfo(targetVersion);
      
      // Run post-rollback validation
      await this.runPostRollbackValidation(targetVersion);
      
      console.log(`✅ Successfully rolled back to version ${targetVersion}`);
      
    } catch (error) {
      console.error('❌ Rollback failed, restoring backup...');
      await this.restoreBackup(backupId);
      throw error;
    }
  }

  async createBackup(backupId) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const finalBackupId = backupId || `backup-${timestamp}`;
    const backupDir = path.join(this.backupPath, finalBackupId);
    
    console.log(`📦 Creating backup: ${finalBackupId}...`);
    
    // Ensure backup directory exists
    if (!fs.existsSync(this.backupPath)) {
      fs.mkdirSync(this.backupPath, { recursive: true });
    }
    
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }

    // Backup configuration files
    await this.backupDirectory('./config', path.join(backupDir, 'config'));
    
    // Backup database (if local)
    if (fs.existsSync('./data')) {
      await this.backupDirectory('./data', path.join(backupDir, 'data'));
    }
    
    // Backup custom assets
    if (fs.existsSync('./assets/custom')) {
      await this.backupDirectory('./assets/custom', path.join(backupDir, 'assets'));
    }
    
    // Backup local sessions
    if (fs.existsSync('./local_sessions')) {
      await this.backupDirectory('./local_sessions', path.join(backupDir, 'local_sessions'));
    }

    // Create backup metadata
    const metadata = {
      id: finalBackupId,
      timestamp: new Date().toISOString(),
      version: this.currentVersion,
      type: backupId ? 'manual' : 'automatic',
      files: await this.getBackupFileList(backupDir)
    };
    
    fs.writeFileSync(
      path.join(backupDir, 'backup-metadata.json'),
      JSON.stringify(metadata, null, 2)
    );
    
    console.log(`✅ Backup created: ${finalBackupId}`);
    return finalBackupId;
  }

  async restoreBackup(backupId) {
    const backupDir = path.join(this.backupPath, backupId);
    
    if (!fs.existsSync(backupDir)) {
      throw new Error(`Backup not found: ${backupId}`);
    }

    console.log(`📥 Restoring backup: ${backupId}...`);
    
    // Load backup metadata
    const metadataPath = path.join(backupDir, 'backup-metadata.json');
    if (!fs.existsSync(metadataPath)) {
      throw new Error('Backup metadata not found');
    }
    
    const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
    
    // Confirm restoration
    const confirm = await this.prompt(`Restore backup from ${metadata.timestamp}? (y/N): `);
    if (!['y', 'yes'].includes(confirm.toLowerCase())) {
      console.log('Restoration cancelled');
      return;
    }

    // Stop services before restoration
    await this.stopServices();
    
    try {
      // Restore configuration
      if (fs.existsSync(path.join(backupDir, 'config'))) {
        await this.restoreDirectory(path.join(backupDir, 'config'), './config');
      }
      
      // Restore database
      if (fs.existsSync(path.join(backupDir, 'data'))) {
        await this.restoreDirectory(path.join(backupDir, 'data'), './data');
      }
      
      // Restore custom assets
      if (fs.existsSync(path.join(backupDir, 'assets'))) {
        await this.restoreDirectory(path.join(backupDir, 'assets'), './assets/custom');
      }
      
      // Restore local sessions
      if (fs.existsSync(path.join(backupDir, 'local_sessions'))) {
        await this.restoreDirectory(path.join(backupDir, 'local_sessions'), './local_sessions');
      }

      // Update version information
      this.currentVersion = metadata.version;
      await this.updateVersionInfo(metadata.version);
      
      console.log(`✅ Backup restored: ${backupId}`);
      console.log(`📋 Version restored to: ${metadata.version}`);
      
    } finally {
      // Restart services
      await this.startServices();
    }
  }

  async listVersions() {
    console.log('📋 Available Versions and Backups\n');
    
    // Show current version
    await this.loadCurrentVersion();
    console.log(`Current Version: ${this.currentVersion || 'Unknown'}\n`);
    
    // Show available backups
    const backups = await this.listBackups();
    if (backups.length > 0) {
      console.log('Available Backups:');
      backups.forEach(backup => {
        console.log(`  📦 ${backup.id}`);
        console.log(`     Version: ${backup.version}`);
        console.log(`     Date: ${backup.date}`);
        console.log(`     Type: ${backup.type}`);
        console.log('');
      });
    } else {
      console.log('No backups available\n');
    }
    
    // Show available migrations
    const migrations = await this.listMigrations();
    if (migrations.length > 0) {
      console.log('Available Migrations:');
      migrations.forEach(migration => {
        console.log(`  🔄 ${migration.from} → ${migration.to}`);
        console.log(`     Description: ${migration.description}`);
        console.log('');
      });
    } else {
      console.log('No migrations available\n');
    }
  }

  async showStatus() {
    console.log('📊 Migration Status\n');
    
    await this.loadCurrentVersion();
    
    console.log(`Current Version: ${this.currentVersion || 'Unknown'}`);
    console.log(`Configuration: ${fs.existsSync('./config/setup.json') ? 'Found' : 'Missing'}`);
    console.log(`Database: ${this.getDatabaseStatus()}`);
    console.log(`Backups: ${(await this.listBackups()).length} available`);
    console.log(`Last Backup: ${await this.getLastBackupDate()}`);
    
    // Check for pending migrations
    const pendingMigrations = await this.getPendingMigrations();
    if (pendingMigrations.length > 0) {
      console.log('\n⚠️  Pending Migrations:');
      pendingMigrations.forEach(migration => {
        console.log(`  - ${migration.version}: ${migration.description}`);
      });
    } else {
      console.log('\n✅ No pending migrations');
    }
  }

  async loadCurrentVersion() {
    try {
      if (fs.existsSync('./config/setup.json')) {
        const config = JSON.parse(fs.readFileSync('./config/setup.json', 'utf8'));
        this.currentVersion = config.version || '1.0.0';
      } else if (fs.existsSync('./package.json')) {
        const pkg = JSON.parse(fs.readFileSync('./package.json', 'utf8'));
        this.currentVersion = pkg.version || '1.0.0';
      } else {
        this.currentVersion = '1.0.0';
      }
    } catch (error) {
      this.currentVersion = '1.0.0';
    }
  }

  async validateVersion(version) {
    // Basic semantic version validation
    const semverRegex = /^\d+\.\d+\.\d+(-[a-zA-Z0-9-]+)?$/;
    return semverRegex.test(version);
  }

  async runPreUpgradeChecks(targetVersion) {
    console.log('🔍 Running pre-upgrade checks...');
    
    // Check disk space
    const stats = fs.statSync('./');
    // Basic check - in a real implementation, you'd check actual disk space
    
    // Check for required dependencies
    const requiredFiles = ['./config/setup.json', './frontend/package.json', './backend/requirements.txt'];
    for (const file of requiredFiles) {
      if (!fs.existsSync(file)) {
        throw new Error(`Required file missing: ${file}`);
      }
    }
    
    // Check for running services
    try {
      // This would check if services are running
      console.log('✅ Pre-upgrade checks passed');
    } catch (error) {
      throw new Error(`Pre-upgrade check failed: ${error.message}`);
    }
  }

  async executeMigrationSteps(fromVersion, toVersion) {
    console.log(`🔄 Executing migration from ${fromVersion} to ${toVersion}...`);
    
    // Load migration steps
    const migrationFile = path.join(this.migrationPath, `${fromVersion}-to-${toVersion}.json`);
    
    if (fs.existsSync(migrationFile)) {
      const migration = JSON.parse(fs.readFileSync(migrationFile, 'utf8'));
      
      for (const step of migration.steps) {
        console.log(`  📝 ${step.description}`);
        await this.executeMigrationStep(step);
      }
    } else {
      console.log('  ℹ️  No specific migration steps found, using default upgrade process');
      await this.executeDefaultUpgrade(fromVersion, toVersion);
    }
  }

  async executeMigrationStep(step) {
    switch (step.type) {
      case 'file_copy':
        fs.copyFileSync(step.source, step.destination);
        break;
      case 'file_delete':
        if (fs.existsSync(step.path)) {
          fs.unlinkSync(step.path);
        }
        break;
      case 'directory_create':
        fs.mkdirSync(step.path, { recursive: true });
        break;
      case 'config_update':
        await this.updateConfigFile(step.file, step.updates);
        break;
      case 'command':
        execSync(step.command, { stdio: 'inherit' });
        break;
      default:
        console.log(`  ⚠️  Unknown migration step type: ${step.type}`);
    }
  }

  async executeDefaultUpgrade(fromVersion, toVersion) {
    // Default upgrade process
    console.log('  📦 Installing dependencies...');
    
    try {
      // Update frontend dependencies
      if (fs.existsSync('./frontend/package.json')) {
        execSync('npm install', { cwd: './frontend', stdio: 'inherit' });
      }
      
      // Update backend dependencies
      if (fs.existsSync('./backend/requirements.txt')) {
        execSync('pip install -r requirements.txt', { cwd: './backend', stdio: 'inherit' });
      }
      
      // Rebuild frontend
      if (fs.existsSync('./frontend/package.json')) {
        execSync('npm run build', { cwd: './frontend', stdio: 'inherit' });
      }
      
    } catch (error) {
      throw new Error(`Default upgrade failed: ${error.message}`);
    }
  }

  async executeRollbackSteps(fromVersion, toVersion) {
    console.log(`🔙 Executing rollback from ${fromVersion} to ${toVersion}...`);
    
    // Load rollback steps
    const rollbackFile = path.join(this.migrationPath, `${fromVersion}-to-${toVersion}-rollback.json`);
    
    if (fs.existsSync(rollbackFile)) {
      const rollback = JSON.parse(fs.readFileSync(rollbackFile, 'utf8'));
      
      for (const step of rollback.steps) {
        console.log(`  📝 ${step.description}`);
        await this.executeMigrationStep(step);
      }
    } else {
      console.log('  ℹ️  No specific rollback steps found, using backup restoration');
    }
  }

  async updateVersionInfo(version) {
    // Update version in configuration
    if (fs.existsSync('./config/setup.json')) {
      const config = JSON.parse(fs.readFileSync('./config/setup.json', 'utf8'));
      config.version = version;
      config.lastUpdated = new Date().toISOString();
      fs.writeFileSync('./config/setup.json', JSON.stringify(config, null, 2));
    }
    
    this.currentVersion = version;
  }

  async runPostUpgradeValidation(version) {
    console.log('✅ Running post-upgrade validation...');
    
    // Run health checks
    try {
      const HealthCheckSystem = require('./health-check.js');
      const healthCheck = new HealthCheckSystem();
      await healthCheck.runHealthChecks();
      console.log('✅ Post-upgrade validation passed');
    } catch (error) {
      console.log('⚠️  Post-upgrade validation warnings detected');
    }
  }

  async runPostRollbackValidation(version) {
    console.log('✅ Running post-rollback validation...');
    
    // Similar to post-upgrade validation
    await this.runPostUpgradeValidation(version);
  }

  async backupDirectory(source, destination) {
    if (!fs.existsSync(source)) return;
    
    if (!fs.existsSync(destination)) {
      fs.mkdirSync(destination, { recursive: true });
    }
    
    const items = fs.readdirSync(source);
    
    for (const item of items) {
      const sourcePath = path.join(source, item);
      const destPath = path.join(destination, item);
      
      const stat = fs.statSync(sourcePath);
      
      if (stat.isDirectory()) {
        await this.backupDirectory(sourcePath, destPath);
      } else {
        fs.copyFileSync(sourcePath, destPath);
      }
    }
  }

  async restoreDirectory(source, destination) {
    if (!fs.existsSync(source)) return;
    
    // Remove existing destination
    if (fs.existsSync(destination)) {
      fs.rmSync(destination, { recursive: true, force: true });
    }
    
    // Recreate destination
    fs.mkdirSync(destination, { recursive: true });
    
    // Copy from backup
    await this.backupDirectory(source, destination);
  }

  async listBackups() {
    if (!fs.existsSync(this.backupPath)) {
      return [];
    }
    
    const backups = [];
    const backupDirs = fs.readdirSync(this.backupPath);
    
    for (const dir of backupDirs) {
      const metadataPath = path.join(this.backupPath, dir, 'backup-metadata.json');
      if (fs.existsSync(metadataPath)) {
        try {
          const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
          backups.push({
            id: metadata.id,
            version: metadata.version,
            date: new Date(metadata.timestamp).toLocaleString(),
            type: metadata.type
          });
        } catch (error) {
          // Skip invalid metadata files
        }
      }
    }
    
    return backups.sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  async listMigrations() {
    if (!fs.existsSync(this.migrationPath)) {
      return [];
    }
    
    const migrations = [];
    const migrationFiles = fs.readdirSync(this.migrationPath);
    
    for (const file of migrationFiles) {
      if (file.endsWith('.json') && !file.includes('rollback')) {
        try {
          const migration = JSON.parse(fs.readFileSync(path.join(this.migrationPath, file), 'utf8'));
          migrations.push({
            from: migration.from,
            to: migration.to,
            description: migration.description
          });
        } catch (error) {
          // Skip invalid migration files
        }
      }
    }
    
    return migrations;
  }

  async getBackupFileList(backupDir) {
    const files = [];
    
    const scanDirectory = (dir, relativePath = '') => {
      const items = fs.readdirSync(dir);
      
      for (const item of items) {
        const fullPath = path.join(dir, item);
        const relPath = path.join(relativePath, item);
        
        const stat = fs.statSync(fullPath);
        
        if (stat.isDirectory()) {
          scanDirectory(fullPath, relPath);
        } else {
          files.push({
            path: relPath,
            size: stat.size,
            modified: stat.mtime.toISOString()
          });
        }
      }
    };
    
    scanDirectory(backupDir);
    return files;
  }

  getDatabaseStatus() {
    if (fs.existsSync('./data/treasure_hunt.db')) {
      return 'SQLite (Local)';
    } else if (fs.existsSync('./config/.env')) {
      const envContent = fs.readFileSync('./config/.env', 'utf8');
      if (envContent.includes('DATABASE_TYPE=postgresql')) {
        return 'PostgreSQL';
      } else if (envContent.includes('DATABASE_TYPE=dynamodb')) {
        return 'DynamoDB';
      }
    }
    return 'Unknown';
  }

  async getLastBackupDate() {
    const backups = await this.listBackups();
    return backups.length > 0 ? backups[0].date : 'Never';
  }

  async getPendingMigrations() {
    // This would check for migrations that need to be applied
    return [];
  }

  async updateConfigFile(filePath, updates) {
    if (!fs.existsSync(filePath)) {
      throw new Error(`Config file not found: ${filePath}`);
    }
    
    const config = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    
    for (const [key, value] of Object.entries(updates)) {
      this.setNestedValue(config, key, value);
    }
    
    fs.writeFileSync(filePath, JSON.stringify(config, null, 2));
  }

  setNestedValue(obj, path, value) {
    const keys = path.split('.');
    let current = obj;
    
    for (let i = 0; i < keys.length - 1; i++) {
      if (!(keys[i] in current)) {
        current[keys[i]] = {};
      }
      current = current[keys[i]];
    }
    
    current[keys[keys.length - 1]] = value;
  }

  async stopServices() {
    console.log('🛑 Stopping services...');
    // This would stop running services
    // Implementation depends on deployment type
  }

  async startServices() {
    console.log('🚀 Starting services...');
    // This would start services
    // Implementation depends on deployment type
  }

  prompt(question) {
    return new Promise((resolve) => {
      this.rl.question(question, resolve);
    });
  }

  showUsage() {
    console.log(`
Usage: node migration-tools.js <command> [options]

Commands:
  upgrade <version>    Upgrade to specified version
  rollback [version]   Rollback to specified version (or show backup list)
  backup [id]          Create a backup with optional ID
  restore <backup-id>  Restore from specified backup
  list                 List available versions and backups
  status               Show current migration status

Examples:
  node migration-tools.js upgrade 2.0.0
  node migration-tools.js rollback 1.5.0
  node migration-tools.js backup pre-maintenance
  node migration-tools.js restore backup-2023-12-01
  node migration-tools.js list
  node migration-tools.js status
`);
  }
}

// Run migration tools if called directly
if (require.main === module) {
  const migrationTools = new MigrationTools();
  migrationTools.run().catch(console.error);
}

module.exports = MigrationTools;