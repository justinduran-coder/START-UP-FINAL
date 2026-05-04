const DeploymentOrchestrator = require('./deploymentOrchestrator');
const fs = require('fs');
const path = require('path');

class DeploymentService {
  constructor() {
    this.orchestrator = new DeploymentOrchestrator();
    this.deploymentLog = [];
  }

  log(message, level = 'info') {
    this.orchestrator.log(message, level);
    this.deploymentLog.push({
      timestamp: new Date().toISOString(),
      level,
      message
    });
  }

  async runFullDeploymentPipeline(repoUrl, targetDir = './cloned-projects') {
    this.log('Starting full deployment pipeline...', 'info');
    this.log(`Repository: ${repoUrl}`, 'info');

    try {
      // Step 1: Clone repository
      this.log('\n=== STEP 1: CLONE REPOSITORY ===', 'info');
      const cloneResult = this.orchestrator.cloneRepository(repoUrl, targetDir);

      if (!cloneResult.success) {
        this.log(`Clone failed: ${cloneResult.error}`, 'error');
        return this.generateFailureReport('Clone', cloneResult.error);
      }

      this.log(`Project cloned to: ${cloneResult.projectPath}`, 'success');

      // Step 2: Detect project type
      this.log('\n=== STEP 2: DETECT PROJECT TYPE ===', 'info');
      const detectionResult = this.orchestrator.detectProjectType();

      if (!detectionResult.success) {
        this.log(`Detection failed: ${detectionResult.error}`, 'error');
        return this.generateFailureReport('Detection', detectionResult.error);
      }

      this.log(`Project type: ${detectionResult.projectType}`, 'success');
      this.log(`Project info:`, 'info');
      console.log(detectionResult.projectInfo);

      // Step 3: Install dependencies
      this.log('\n=== STEP 3: INSTALL DEPENDENCIES ===', 'info');
      const installResult = this.orchestrator.installDependencies();

      if (!installResult.success) {
        this.log('Some dependencies failed to install', 'warning');
      } else {
        this.log('All dependencies installed successfully', 'success');
      }

      // Step 4: Detect environment variables
      this.log('\n=== STEP 4: DETECT ENVIRONMENT VARIABLES ===', 'info');
      const envResult = this.orchestrator.detectEnvironmentVariables();

      if (envResult.success && envResult.variables.length > 0) {
        this.log(`Found ${envResult.variables.length} environment variables`, 'success');
        envResult.variables.forEach((variable) => {
          this.log(`  - ${variable}`, 'info');
        });
      }

      // Step 5: Create deployment report
      this.log('\n=== STEP 5: GENERATE DEPLOYMENT REPORT ===', 'info');
      const report = this.orchestrator.createDeploymentReport();
      this.log('Deployment report generated', 'success');

      // Step 6: Save deployment report
      this.log('\n=== STEP 6: SAVE DEPLOYMENT REPORT ===', 'info');
      const reportPath = path.join(this.orchestrator.projectPath, 'DEPLOYMENT_REPORT.json');
      fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), 'utf8');
      this.log(`Report saved to: ${reportPath}`, 'success');

      // Step 7: Save deployment guide
      this.log('\n=== STEP 7: SAVE DEPLOYMENT GUIDE ===', 'info');
      const guidePath = path.join(this.orchestrator.projectPath, 'DEPLOYMENT_GUIDE.md');
      const guideMarkdown = this.generateDeploymentGuideMarkdown(report);
      fs.writeFileSync(guidePath, guideMarkdown, 'utf8');
      this.log(`Guide saved to: ${guidePath}`, 'success');

      // Step 8: Create local setup instructions
      this.log('\n=== STEP 8: LOCAL SETUP INSTRUCTIONS ===', 'info');
      this.printLocalSetupInstructions(report);

      return {
        success: true,
        projectPath: this.orchestrator.projectPath,
        projectType: detectionResult.projectType,
        projectInfo: detectionResult.projectInfo,
        report,
        deploymentLog: this.deploymentLog,
        message: 'Deployment pipeline completed successfully'
      };
    } catch (error) {
      this.log(`Pipeline error: ${error.message}`, 'error');
      return this.generateFailureReport('Pipeline', error.message);
    }
  }

  generateFailureReport(stage, error) {
    return {
      success: false,
      stage,
      error,
      deploymentLog: this.deploymentLog,
      message: `Deployment failed at ${stage} stage`
    };
  }

  generateDeploymentGuideMarkdown(report) {
    const { projectType, projectInfo, localInstructions, environmentVariables, deploymentGuide, nextSteps } = report;

    let markdown = `# Deployment Guide for SakaySmart Butuan\n\n`;

    markdown += `## Project Information\n\n`;
    markdown += `- **Type**: ${projectType}\n`;
    markdown += `- **Backend**: ${projectInfo.hasBackend ? projectInfo.backendFramework : 'N/A'}\n`;
    markdown += `- **Frontend**: ${projectInfo.hasFrontend ? projectInfo.frontendFramework : 'N/A'}\n`;
    markdown += `- **Full Stack**: ${projectInfo.isFullStack ? 'Yes' : 'No'}\n\n`;

    markdown += `## Local Setup\n\n`;

    if (localInstructions.backend) {
      markdown += `### Backend Setup\n\n`;
      markdown += `\`\`\`bash\n`;
      markdown += `cd ${localInstructions.backend.path}\n`;
      markdown += `${localInstructions.backend.command}\n`;
      markdown += `\`\`\`\n\n`;
      markdown += `Backend will run on: **${localInstructions.backend.port}**\n\n`;
    }

    if (localInstructions.frontend) {
      markdown += `### Frontend Setup\n\n`;
      markdown += `\`\`\`bash\n`;
      markdown += `cd ${localInstructions.frontend.path}\n`;
      markdown += `${localInstructions.frontend.command}\n`;
      markdown += `\`\`\`\n\n`;
      markdown += `Frontend will run on: **${localInstructions.frontend.port}**\n\n`;
    }

    markdown += `## Environment Variables\n\n`;

    if (environmentVariables.length > 0) {
      markdown += `Create a \`.env\` file with the following variables:\n\n`;
      markdown += `\`\`\`\n`;
      environmentVariables.forEach((variable) => {
        markdown += `${variable}=your_value_here\n`;
      });
      markdown += `\`\`\`\n\n`;
    } else {
      markdown += `No environment variables detected.\n\n`;
    }

    markdown += `## Deployment Options\n\n`;

    deploymentGuide.deploymentOptions.forEach((option) => {
      markdown += `### ${option.platform} (${option.type})\n\n`;
      option.steps.forEach((step) => {
        markdown += `${step}\n`;
      });
      markdown += `\n`;
    });

    markdown += `## Next Steps\n\n`;

    nextSteps.forEach((step) => {
      markdown += `- ${step}\n`;
    });

    return markdown;
  }

  printLocalSetupInstructions(report) {
    console.log('\n╔════════════════════════════════════════════════════════╗');
    console.log('║           LOCAL SETUP INSTRUCTIONS                    ║');
    console.log('╚════════════════════════════════════════════════════════╝\n');

    if (report.localInstructions.backend) {
      console.log('📦 BACKEND:');
      console.log(`   cd ${report.localInstructions.backend.path}`);
      console.log(`   ${report.localInstructions.backend.command}`);
      console.log(`   → ${report.localInstructions.backend.port}\n`);
    }

    if (report.localInstructions.frontend) {
      console.log('🎨 FRONTEND:');
      console.log(`   cd ${report.localInstructions.frontend.path}`);
      console.log(`   ${report.localInstructions.frontend.command}`);
      console.log(`   → ${report.localInstructions.frontend.port}\n`);
    }

    if (report.environmentVariables.length > 0) {
      console.log('🔐 ENVIRONMENT VARIABLES:');
      console.log(`   Found ${report.environmentVariables.length} variables`);
      report.environmentVariables.forEach((variable) => {
        console.log(`   - ${variable}`);
      });
      console.log();
    }

    console.log('📋 DEPLOYMENT OPTIONS:');
    report.deploymentGuide.deploymentOptions.forEach((option) => {
      console.log(`   - ${option.platform} (${option.type})`);
    });
    console.log();
  }
}

module.exports = DeploymentService;
