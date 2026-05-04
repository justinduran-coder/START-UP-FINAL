const fs = require('fs');
const path = require('path');

function validateGitHubUrl(url) {
  if (!url || typeof url !== 'string') {
    return { valid: false, error: 'Repository URL must be a non-empty string' };
  }

  const trimmed = url.trim();
  const githubUrlPattern = /^https:\/\/github\.com\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_.-]+(?:\.git)?$/;

  if (!githubUrlPattern.test(trimmed)) {
    return {
      valid: false,
      error: 'Invalid GitHub URL. Must follow format: https://github.com/{username}/{repository}.git'
    };
  }

  return { valid: true, url: trimmed };
}

function extractRepoInfo(url) {
  const match = url.match(/github\.com\/([a-zA-Z0-9_-]+)\/([a-zA-Z0-9_.-]+)(?:\.git)?$/);
  if (!match) {
    return null;
  }

  const [, username, repoName] = match;
  return {
    username,
    repository: repoName.replace(/\.git$/, ''),
    url,
    cloneUrl: url.endsWith('.git') ? url : `${url}.git`,
    httpsUrl: url.endsWith('.git') ? url : `${url}.git`
  };
}

function analyzeProjectStructure(projectPath) {
  const analysis = {
    hasBackend: false,
    hasFrontend: false,
    hasDatabase: false,
    frontendFrameworks: [],
    backendFrameworks: [],
    databaseTypes: [],
    files: {
      packageJson: null,
      packageJsonFrontend: null,
      packageJsonBackend: null,
      dockerfile: null,
      dockercompose: null,
      env: null,
      sqlFiles: [],
      migrationFiles: []
    }
  };

  // Check for frontend frameworks
  const frontendIndicators = {
    'react': ['src/App.jsx', 'src/App.tsx', 'src/App.js'],
    'vue': ['src/App.vue', 'src/main.js'],
    'angular': ['src/app', 'angular.json'],
    'next.js': ['pages/', 'app/'],
    'flutter': ['lib/main.dart'],
    'svelte': ['src/App.svelte']
  };

  const backendIndicators = {
    'node.js': ['server.js', 'index.js', 'app.js', 'backend/server.js'],
    'python': ['main.py', 'app.py', 'manage.py', 'backend/main.py'],
    'express': ['routes/', 'middleware/'],
    'django': ['manage.py', 'settings.py'],
    'fastapi': ['main.py', 'routers/'],
    'spring': ['pom.xml', 'build.gradle']
  };

  const databaseIndicators = {
    'sqlite': ['*.db', '*.sqlite', '*.sqlite3'],
    'postgresql': ['postgres', 'psql'],
    'mysql': ['mysql', 'mariadb'],
    'mongodb': ['mongod', 'mongodb'],
    'firebase': ['firebase.json']
  };

  // Check package.json
  if (fs.existsSync(path.join(projectPath, 'package.json'))) {
    analysis.files.packageJson = true;
    const content = fs.readFileSync(path.join(projectPath, 'package.json'), 'utf8');
    const pkg = JSON.parse(content);

    Object.keys(frontendIndicators).forEach((framework) => {
      if (pkg.dependencies && (pkg.dependencies.react || pkg.dependencies.vue || pkg.dependencies['@angular/core'])) {
        if (!analysis.frontendFrameworks.includes(framework)) {
          analysis.frontendFrameworks.push(framework);
        }
      }
    });

    Object.keys(backendIndicators).forEach((framework) => {
      if (pkg.dependencies && pkg.dependencies.express) {
        if (!analysis.backendFrameworks.includes('express')) {
          analysis.backendFrameworks.push('express');
        }
      }
    });
  }

  // Check for frontend/backend directories
  if (fs.existsSync(path.join(projectPath, 'frontend'))) {
    analysis.hasFrontend = true;
    const frontendPkg = path.join(projectPath, 'frontend', 'package.json');
    if (fs.existsSync(frontendPkg)) {
      analysis.files.packageJsonFrontend = frontendPkg;
    }
  }

  if (fs.existsSync(path.join(projectPath, 'backend'))) {
    analysis.hasBackend = true;
    const backendPkg = path.join(projectPath, 'backend', 'package.json');
    if (fs.existsSync(backendPkg)) {
      analysis.files.packageJsonBackend = backendPkg;
    }
  }

  // Check for database setup
  if (fs.existsSync(path.join(projectPath, 'schema')) || fs.existsSync(path.join(projectPath, 'database'))) {
    analysis.hasDatabase = true;
  }

  // Check for Docker
  if (fs.existsSync(path.join(projectPath, 'Dockerfile'))) {
    analysis.files.dockerfile = true;
  }

  if (fs.existsSync(path.join(projectPath, 'docker-compose.yml')) || fs.existsSync(path.join(projectPath, 'docker-compose.yaml'))) {
    analysis.files.dockercompose = true;
  }

  // Check for env files
  if (fs.existsSync(path.join(projectPath, '.env')) || fs.existsSync(path.join(projectPath, '.env.example'))) {
    analysis.files.env = true;
  }

  return analysis;
}

function suggestImprovements(analysis) {
  const suggestions = [];

  if (!analysis.hasBackend) {
    suggestions.push({
      priority: 'high',
      type: 'backend',
      message: 'No backend directory detected. Consider creating a proper backend structure.'
    });
  }

  if (!analysis.hasFrontend) {
    suggestions.push({
      priority: 'high',
      type: 'frontend',
      message: 'No frontend directory detected. Ensure frontend code is properly organized.'
    });
  }

  if (!analysis.hasDatabase) {
    suggestions.push({
      priority: 'medium',
      type: 'database',
      message: 'No database schema or migration files detected. Add schema files for data persistence.'
    });
  }

  if (!analysis.files.dockerfile) {
    suggestions.push({
      priority: 'medium',
      type: 'deployment',
      message: 'No Dockerfile found. Consider adding Docker configuration for containerization.'
    });
  }

  if (!analysis.files.dockercompose) {
    suggestions.push({
      priority: 'low',
      type: 'deployment',
      message: 'No docker-compose.yml found. Add for local multi-container development.'
    });
  }

  if (!analysis.files.env) {
    suggestions.push({
      priority: 'medium',
      type: 'configuration',
      message: 'No .env or .env.example file found. Add environment configuration templates.'
    });
  }

  if (analysis.frontendFrameworks.length === 0) {
    suggestions.push({
      priority: 'low',
      type: 'frontend',
      message: 'Could not detect frontend framework. Ensure package.json is properly configured.'
    });
  }

  if (analysis.backendFrameworks.length === 0) {
    suggestions.push({
      priority: 'low',
      type: 'backend',
      message: 'Could not detect backend framework. Ensure package.json is properly configured.'
    });
  }

  return suggestions;
}

function generateDeploymentChecklist(analysis) {
  const checklist = {
    frontend: {
      status: analysis.hasFrontend ? 'ready' : 'missing',
      items: [
        { task: 'Frontend directory exists', done: analysis.hasFrontend },
        { task: 'Frontend package.json configured', done: !!analysis.files.packageJsonFrontend },
        { task: 'Build scripts defined', done: !!analysis.files.packageJsonFrontend }
      ]
    },
    backend: {
      status: analysis.hasBackend ? 'ready' : 'missing',
      items: [
        { task: 'Backend directory exists', done: analysis.hasBackend },
        { task: 'Backend package.json configured', done: !!analysis.files.packageJsonBackend },
        { task: 'Server entry point defined', done: !!analysis.files.packageJsonBackend }
      ]
    },
    database: {
      status: analysis.hasDatabase ? 'ready' : 'missing',
      items: [
        { task: 'Database schema files present', done: analysis.hasDatabase },
        { task: 'Migration scripts available', done: analysis.files.migrationFiles.length > 0 }
      ]
    },
    deployment: {
      status: analysis.files.dockerfile ? 'ready' : 'incomplete',
      items: [
        { task: 'Dockerfile configured', done: analysis.files.dockerfile },
        { task: 'Docker Compose configured', done: analysis.files.dockercompose },
        { task: 'Environment variables defined', done: analysis.files.env }
      ]
    }
  };

  return checklist;
}

module.exports = {
  validateGitHubUrl,
  extractRepoInfo,
  analyzeProjectStructure,
  suggestImprovements,
  generateDeploymentChecklist
};
