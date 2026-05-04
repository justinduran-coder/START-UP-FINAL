#!/usr/bin/env node

const DeploymentService = require('./backend/modules/deploymentService');
const fs = require('fs');

const args = process.argv.slice(2);
const command = args[0];

const service = new DeploymentService();

async function main() {
  console.log('\n╔════════════════════════════════════════════════════════╗');
  console.log('║    SakaySmart Butuan - Automated Deployment Tool      ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');

  if (!command || command === '--help' || command === '-h') {
    printUsage();
    process.exit(0);
  }

  if (command === 'deploy') {
    const repoUrl = args[1];
    const targetDir = args[2] || './cloned-projects';

    if (!repoUrl) {
      console.error('\n❌ Error: Repository URL is required\n');
      console.log('Usage: npm run deploy <repository-url> [target-dir]\n');
      console.log('Example: npm run deploy https://github.com/justinduran-coder/START-UP-FINAL.git\n');
      process.exit(1);
    }

    try {
      const result = await service.runFullDeploymentPipeline(repoUrl, targetDir);

      console.log('\n╔════════════════════════════════════════════════════════╗');
      if (result.success) {
        console.log('║           ✓ DEPLOYMENT PIPELINE COMPLETED             ║');
      } else {
        console.log('║           ✗ DEPLOYMENT PIPELINE FAILED                 ║');
      }
      console.log('╚════════════════════════════════════════════════════════╝\n');

      if (result.success) {
        console.log(`📁 Project path: ${result.projectPath}`);
        console.log(`📊 Project type: ${result.projectType}`);
        console.log(`✓ Status: All systems ready for deployment\n`);
      } else {
        console.error(`❌ Error: ${result.error}`);
        console.error(`Stage: ${result.stage}\n`);
      }

      process.exit(result.success ? 0 : 1);
    } catch (error) {
      console.error(`\n❌ Fatal error: ${error.message}\n`);
      process.exit(1);
    }
  } else {
    console.error(`\n❌ Unknown command: ${command}\n`);
    printUsage();
    process.exit(1);
  }
}

function printUsage() {
  console.log(`Usage: npm run deploy <repository-url> [target-dir]

Commands:
  deploy              Deploy a GitHub repository
                      Arguments:
                        <repository-url>  GitHub repository URL (required)
                        [target-dir]      Target directory for cloned project (optional)

Examples:
  npm run deploy https://github.com/justinduran-coder/START-UP-FINAL.git
  npm run deploy https://github.com/justinduran-coder/START-UP-FINAL.git ./my-projects

Features:
  ✓ Clone repository
  ✓ Detect project type (frontend/backend/fullstack)
  ✓ Install dependencies
  ✓ Detect environment variables
  ✓ Generate deployment guide
  ✓ Create local setup instructions
  ✓ Provide deployment options (Vercel, Netlify, Render, Railway)

Output:
  - DEPLOYMENT_REPORT.json (in project root)
  - DEPLOYMENT_GUIDE.md (in project root)
  - Local setup instructions (printed to console)
  - Deployment options (listed in guide)
`);
}

main().catch(console.error);
