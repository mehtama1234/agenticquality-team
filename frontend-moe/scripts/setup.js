#!/usr/bin/env node

/**
 * One-time setup script for Frontend-MoE
 * This ensures all tools are installed and configured correctly
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Frontend-MoE Setup Script');
console.log('============================\n');

// Colors for terminal output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  red: '\x1b[31m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function checkCommand(command, installMessage) {
  try {
    execSync(`which ${command}`, { stdio: 'ignore' });
    log(`✅ ${command} is installed`, 'green');
    return true;
  } catch {
    log(`❌ ${command} is not installed`, 'red');
    if (installMessage) {
      log(`   ${installMessage}`, 'yellow');
    }
    return false;
  }
}

function runCommand(command, description) {
  log(`\n${description}...`, 'blue');
  try {
    execSync(command, { stdio: 'inherit' });
    log(`✅ ${description} completed`, 'green');
    return true;
  } catch (error) {
    log(`❌ ${description} failed`, 'red');
    return false;
  }
}

async function main() {
  log('Step 1: Checking Prerequisites', 'blue');
  log('==============================\n');

  // Check Node.js version
  const nodeVersion = process.version;
  const majorVersion = parseInt(nodeVersion.split('.')[0].substring(1));

  if (majorVersion < 18) {
    log(`❌ Node.js version ${nodeVersion} is too old. Please install Node.js 18 or higher.`, 'red');
    log('   Visit: https://nodejs.org/', 'yellow');
    process.exit(1);
  } else {
    log(`✅ Node.js ${nodeVersion} is installed`, 'green');
  }

  // Check for pnpm
  log('\nStep 2: Checking pnpm', 'blue');
  log('=====================\n');

  const hasPnpm = checkCommand('pnpm', 'Installing pnpm globally...');

  if (!hasPnpm) {
    log('\nInstalling pnpm...', 'yellow');
    const npmInstallSuccess = runCommand(
      'npm install -g pnpm@8',
      'Installing pnpm via npm'
    );

    if (!npmInstallSuccess) {
      log('\nAlternative installation methods:', 'yellow');
      log('  Mac:     brew install pnpm', 'yellow');
      log('  Windows: scoop install pnpm', 'yellow');
      log('  Linux:   curl -fsSL https://get.pnpm.io/install.sh | sh -', 'yellow');
      process.exit(1);
    }
  }

  // Check for turbo
  log('\nStep 3: Checking Turborepo', 'blue');
  log('==========================\n');

  const hasTurbo = checkCommand('turbo', 'Installing turbo globally...');

  if (!hasTurbo) {
    runCommand('pnpm add -g turbo', 'Installing Turborepo');
  }

  // Install dependencies
  log('\nStep 4: Installing Project Dependencies', 'blue');
  log('=======================================\n');

  log('This will install all dependencies for all packages (may take a few minutes)...', 'yellow');

  const installSuccess = runCommand('pnpm install', 'Installing dependencies');

  if (!installSuccess) {
    log('\n❌ Failed to install dependencies', 'red');
    log('   Please try running: pnpm install', 'yellow');
    process.exit(1);
  }

  // Create necessary directories
  log('\nStep 5: Setting up project structure', 'blue');
  log('====================================\n');

  const directories = [
    'apps/platform',
    'apps/surgical',
    'apps/warehouse',
    'apps/pcb',
    'packages/ui/src',
    'packages/design-system/src',
    'packages/utils/src',
    'packages/surgical-components/src',
    'packages/warehouse-components/src',
    'packages/pcb-components/src',
    'configs/eslint',
    'configs/typescript',
    'configs/tailwind'
  ];

  directories.forEach(dir => {
    const fullPath = path.join(process.cwd(), dir);
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
      log(`📁 Created ${dir}`, 'green');
    } else {
      log(`📁 ${dir} already exists`, 'yellow');
    }
  });

  // Success message
  log('\n' + '='.repeat(50), 'green');
  log('🎉 Setup Complete!', 'green');
  log('='.repeat(50) + '\n', 'green');

  log('Quick Start Commands:', 'blue');
  log('  pnpm dev              - Start all apps in development mode', 'yellow');
  log('  pnpm dev:surgical    - Start surgical app only', 'yellow');
  log('  pnpm dev:warehouse   - Start warehouse app only', 'yellow');
  log('  pnpm dev:platform    - Start main platform only', 'yellow');
  log('  pnpm build           - Build all apps for production', 'yellow');
  log('  pnpm test            - Run all tests', 'yellow');

  log('\nFor Specific Teams:', 'blue');
  log('  Surgical Team:  cd apps/surgical && pnpm dev', 'yellow');
  log('  Warehouse Team: cd apps/warehouse && pnpm dev', 'yellow');
  log('  Platform Team:  cd apps/platform && pnpm dev', 'yellow');

  log('\nNext Steps:', 'blue');
  log('  1. Run "pnpm dev" to start development', 'yellow');
  log('  2. Open http://localhost:3000 in your browser', 'yellow');
  log('  3. Start coding! 🚀', 'yellow');

  log('\n📚 Documentation: ./docs/README.md', 'green');
  log('💬 Questions? Check ./docs/FAQ.md\n', 'green');
}

// Run the setup
main().catch(error => {
  log(`\n❌ Setup failed: ${error.message}`, 'red');
  process.exit(1);
});