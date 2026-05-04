const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

class DeploymentOrchestrator {
  constructor() {
    this.projectPath = null;
    this.projectType = null;
    this.projectInfo = {
      hasBackend: false,
      hasFrontend: false,
      backendFramework: null,
      frontendFramework: null,
      isFullStack: false,
      dependencies: {
        backend: [],
        frontend: []
      }
    };
    this.deploymentConfig = {
      environment: {},
      buildCommands: {},
      startCommands: {}
    };
    this.status = {
      cloned: false,
      analyzed: false,
      dependenciesInstalled: false,
      tested: false,
      readyForDeployment: false
    };
  }

  log(message, level = 'info') {
    const timestamp = new Date().toISOString();
    const prefix = {
      info: '[INFO]',
      success: '[✓]',
      error: '[✗]',
      warning: '[!]'
    }[level] || '[*]';

    console.log(`${timestamp} ${prefix} ${message}`);
  }

  runCommand(command, cwd = null) {
    try {
      const options = cwd ? { cwd, encoding: 'utf8' } : { encoding: 'utf8' };
      const output = execSync(command, options);
      return { success: true, output: output.trim() };
    } catch (error) {
      return { success: false, error: error.message, output: error.stdout?.trim() || '' };
    }
  }

  validateGitHubUrl(url) {
    if (!url || typeof url !== 'string') {
      return { valid: false, error: 'URL must be a non-empty string' };
    }

    const githubUrlPattern = /^https:\/\/github\.com\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_.-]+(?:\.git)?$/;

    if (!githubUrlPattern.test(url.trim())) {
      return {
        valid: false,
        error: 'Invalid GitHub URL format. Use: https://github.com/{username}/{repository}.git'
      };
    }

    return { valid: true, url: url.trim() };
  }

  cloneRepository(repoUrl, targetDir = './cloned-projects') {
    this.log(`Cloning repository: ${repoUrl}`);

    const validation = this.validateGitHubUrl(repoUrl);
    if (!validation.valid) {
      this.log(validation.error, 'error');
      return { success: false, error: validation.error };
    }

    try {
      if (!fs.existsSync(targetDir)) {
        fs.mkdirSync(targetDir, { recursive: true });
      }

      const result = this.runCommand(`git clone ${validation.url}`, targetDir);

      if (!result.success) {
        this.log(`Clone failed: ${result.error}`, 'error');
        return { success: false, error: result.error };
      }

      const repoName = validation.url.replace(/^.*\//, '').replace(/\.git$/, '');
      this.projectPath = path.join(targetDir, repoName);

      if (!fs.existsSync(this.projectPath)) {
        this.log(`Project directory not found at ${this.projectPath}`, 'error');
        return { success: false, error: 'Project directory not found after clone' };
      }

      this.log(`Repository cloned successfully to ${this.projectPath}`, 'success');
      this.status.cloned = true;

      return {
        success: true,
        projectPath: this.projectPath,
        repoName
      };
    } catch (error) {
      this.log(`Clone error: ${error.message}`, 'error');
      return { success: false, error: error.message };
    }
  }

  detectProjectType() {
    if (!this.projectPath) {
      this.log('Project path not set. Clone repository first.', 'error');
      return { success: false, error: 'Project path not set' };
    }

    this.log('Detecting project type...');

    try {
      const files = fs.readdirSync(this.projectPath);
      const hasBackendDir = files.includes('backend');
      const hasFrontendDir = files.includes('frontend');
      const hasRootPackageJson = files.includes('package.json');
      const hasRequirementsTxt = files.includes('requirements.txt');

      // Check backend
      if (hasBackendDir) {
        const backendPath = path.join(this.projectPath, 'backend');
        const backendFiles = fs.readdirSync(backendPath);

        if (backendFiles.includes('package.json')) {
          this.projectInfo.hasBackend = true;
          this.projectInfo.backendFramework = 'Node.js/Express';
          this.projectInfo.dependencies.backend.push('npm');
        }

        if (backendFiles.includes('requirements.txt')) {
          this.projectInfo.hasBackend = true;
          this.projectInfo.backendFramework = 'Python/Flask/Django';
          this.projectInfo.dependencies.backend.push('pip');
        }
      }

      // Check frontend
      if (hasFrontendDir) {
        const frontendPath = path.join(this.projectPath, 'frontend');
        const frontendFiles = fs.readdirSync(frontendPath);

        if (frontendFiles.includes('package.json')) {
          const pkgContent = JSON.parse(
            fs.readFileSync(path.join(frontendPath, 'package.json'), 'utf8')
          );

          if (pkgContent.dependencies?.react) {
            this.projectInfo.frontendFramework = 'React';
          } else if (pkgContent.dependencies?.vue) {
            this.projectInfo.frontendFramework = 'Vue';
          } else if (pkgContent.dependencies?.['@angular/core']) {
            this.projectInfo.frontendFramework = 'Angular';
          } else {
            this.projectInfo.frontendFramework = 'Node.js App';
          }

          this.projectInfo.hasFrontend = true;
          this.projectInfo.dependencies.frontend.push('npm');
        }
      }

      // Root level checks
      if (hasRootPackageJson && !hasBackendDir && !hasFrontendDir) {
        const pkgContent = JSON.parse(
          fs.readFileSync(path.join(this.projectPath, 'package.json'), 'utf8')
        );

        if (pkgContent.dependencies?.react || pkgContent.devDependencies?.react) {
          this.projectInfo.hasFrontend = true;
          this.projectInfo.frontendFramework = 'React';
        } else if (pkgContent.scripts?.start || pkgContent.scripts?.dev) {
          this.projectInfo.hasBackend = true;
          this.projectInfo.backendFramework = 'Node.js';
        }

        this.projectInfo.dependencies.backend.push('npm');
      }

      if (hasRequirementsTxt && !hasBackendDir) {
        this.projectInfo.hasBackend = true;
        this.projectInfo.backendFramework = 'Python';
        this.projectInfo.dependencies.backend.push('pip');
      }

      this.projectInfo.isFullStack = this.projectInfo.hasBackend && this.projectInfo.hasFrontend;

      this.projectType = this.projectInfo.isFullStack ? 'fullstack' :
        this.projectInfo.hasFrontend ? 'frontend' :
        this.projectInfo.hasBackend ? 'backend' : 'unknown';

      this.status.analyzed = true;

      this.log(`Project type: ${this.projectType}`, 'success');
      this.log(`Frontend: ${this.projectInfo.hasFrontend ? this.projectInfo.frontendFramework : 'N/A'}`);
      this.log(`Backend: ${this.projectInfo.hasBackend ? this.projectInfo.backendFramework : 'N/A'}`);

      return {
        success: true,
        projectType: this.projectType,
        projectInfo: this.projectInfo
      };
    } catch (error) {
      this.log(`Detection error: ${error.message}`, 'error');
      return { success: false, error: error.message };
    }
  }

  installDependencies() {
    if (!this.status.analyzed) {
      this.log('Analyze project first.', 'error');
      return { success: false, error: 'Project not analyzed' };
    }

    this.log('Installing dependencies...');
    const results = { backend: null, frontend: null };

    try {
      // Install backend dependencies
      if (this.projectInfo.hasBackend) {
        const backendPath = path.join(this.projectPath, 'backend');

        if (this.projectInfo.backendFramework?.includes('Node')) {
          this.log('Installing Node.js backend dependencies...');
          const result = this.runCommand('npm install', backendPath);
          if (result.success) {
            this.log('Backend dependencies installed', 'success');
            results.backend = { success: true, framework: 'npm' };
          } else {
            this.log(`Backend install failed: ${result.error}`, 'warning');
            results.backend = { success: false, error: result.error };
          }
        } else if (this.projectInfo.backendFramework?.includes('Python')) {
          this.log('Installing Python backend dependencies...');
          const result = this.runCommand('pip install -r requirements.txt', backendPath);
          if (result.success) {
            this.log('Backend dependencies installed', 'success');
            results.backend = { success: true, framework: 'pip' };
          } else {
            this.log(`Backend install failed: ${result.error}`, 'warning');
            results.backend = { success: false, error: result.error };
          }
        }
      }

      // Install frontend dependencies
      if (this.projectInfo.hasFrontend) {
        const frontendPath = path.join(this.projectPath, 'frontend');

        if (fs.existsSync(path.join(frontendPath, 'package.json'))) {
          this.log('Installing frontend dependencies...');
          const result = this.runCommand('npm install', frontendPath);
          if (result.success) {
            this.log('Frontend dependencies installed', 'success');
            results.frontend = { success: true, framework: 'npm' };
          } else {
            this.log(`Frontend install failed: ${result.error}`, 'warning');
            results.frontend = { success: false, error: result.error };
          }
        }
      }

      this.status.dependenciesInstalled = true;
      return { success: true, results };
    } catch (error) {
      this.log(`Installation error: ${error.message}`, 'error');
      return { success: false, error: error.message };
    }
  }

  detectEnvironmentVariables() {
    this.log('Detecting environment variables...');

    const envVars = new Set();
    const exampleEnv = {};

    try {
      // Check .env files
      if (this.projectInfo.hasBackend) {
        const backendPath = path.join(this.projectPath, 'backend');
        const envPath = path.join(backendPath, '.env.example');

        if (fs.existsSync(envPath)) {
          const content = fs.readFileSync(envPath, 'utf8');
          content.split('\n').forEach((line) => {
            if (line && !line.startsWith('#')) {
              const [key] = line.split('=');
              if (key) envVars.add(key.trim());
            }
          });
        }
      }

      if (this.projectInfo.hasFrontend) {
        const frontendPath = path.join(this.projectPath, 'frontend');
        const envPath = path.join(frontendPath, '.env.example');

        if (fs.existsSync(envPath)) {
          const content = fs.readFileSync(envPath, 'utf8');
          content.split('\n').forEach((line) => {
            if (line && !line.startsWith('#')) {
              const [key] = line.split('=');
              if (key) envVars.add(key.trim());
            }
          });
        }
      }

      // Generate default example
      envVars.forEach((variable) => {
        exampleEnv[variable] = 'your_value_here';
      });

      this.deploymentConfig.environment = exampleEnv;

      this.log(`Found ${envVars.size} environment variables`, 'success');
      return { success: true, variables: Array.from(envVars), example: exampleEnv };
    } catch (error) {
      this.log(`Environment detection error: ${error.message}`, 'warning');
      return { success: false, error: error.message };
    }
  }

  generateDeploymentGuide() {
    this.log('Generating deployment guide...');

    const guide = {
      projectType: this.projectType,
      projectInfo: this.projectInfo,
      localSetup: {
        backend: null,
        frontend: null
      },
      deploymentOptions: [],
      environment: this.deploymentConfig.environment
    };

    if (this.projectInfo.hasBackend) {
      guide.localSetup.backend = {
        steps: [
          'cd backend',
          'npm install',
          'npm start (or npm run dev)'
        ],
        expectedPort: 4000,
        url: 'http://localhost:4000'
      };

      guide.deploymentOptions.push({
        platform: 'Render',
        type: 'backend',
        steps: [
          '1. Go to https://render.com',
          '2. Connect GitHub repository',
          '3. Create new "Web Service"',
          '4. Set build command: npm install',
          '5. Set start command: npm start',
          '6. Add environment variables from .env.example',
          '7. Deploy'
        ]
      });

      guide.deploymentOptions.push({
        platform: 'Railway',
        type: 'backend',
        steps: [
          '1. Go to https://railway.app',
          '2. Connect GitHub',
          '3. Create new project',
          '4. Add GitHub repository',
          '5. Configure environment variables',
          '6. Deploy'
        ]
      });
    }

    if (this.projectInfo.hasFrontend) {
      guide.localSetup.frontend = {
        steps: [
          'cd frontend',
          'npm install',
          'npm run dev'
        ],
        expectedPort: 5173,
        url: 'http://localhost:5173'
      };

      guide.deploymentOptions.push({
        platform: 'Vercel',
        type: 'frontend',
        steps: [
          '1. Go to https://vercel.com',
          '2. Import GitHub repository',
          '3. Select "frontend" directory as root',
          '4. Configure environment variables if needed',
          '5. Deploy'
        ]
      });

      guide.deploymentOptions.push({
        platform: 'Netlify',
        type: 'frontend',
        steps: [
          '1. Go to https://netlify.com',
          '2. Connect GitHub repository',
          '3. Set build command: npm run build',
          '4. Set publish directory: dist',
          '5. Deploy'
        ]
      });
    }

    this.status.readyForDeployment = true;
    return guide;
  }

  createDeploymentReport() {
    this.log('Creating deployment report...');

    const report = {
      timestamp: new Date().toISOString(),
      projectPath: this.projectPath,
      projectType: this.projectType,
      status: this.status,
      projectInfo: this.projectInfo,
      localInstructions: {
        backend: this.projectInfo.hasBackend ? {
          path: 'backend',
          command: 'npm install && npm start',
          port: 4000
        } : null,
        frontend: this.projectInfo.hasFrontend ? {
          path: 'frontend',
          command: 'npm install && npm run dev',
          port: 5173
        } : null
      },
      environmentVariables: Object.keys(this.deploymentConfig.environment),
      deploymentGuide: this.generateDeploymentGuide(),
      nextSteps: [
        '1. ✓ Repository cloned',
        '2. ✓ Project type detected',
        '3. ✓ Dependencies analyzed',
        this.projectInfo.hasBackend ? '4. Start backend: cd backend && npm start' : '4. No backend to start',
        this.projectInfo.hasFrontend ? '5. Start frontend: cd frontend && npm run dev' : '5. No frontend to start',
        '6. Test locally on provided URLs',
        '7. Configure environment variables in .env files',
        '8. Choose deployment platform from options',
        '9. Follow deployment platform steps',
        '10. Get live public URL and share'
      ]
    };

    return report;
  }
}

module.exports = DeploymentOrchestrator;
