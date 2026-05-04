const {
  validateGitHubUrl,
  extractRepoInfo,
  analyzeProjectStructure,
  suggestImprovements,
  generateDeploymentChecklist
} = require('./repositoryManager');

async function requestRepository() {
  return {
    prompt: 'Please enter your GitHub repository URL for SakaySmart Butuan (e.g., https://github.com/justinduran-coder/START-UP-FINAL.git)',
    format: 'https://github.com/{username}/{repository}.git'
  };
}

function processRepository(repoUrl, projectPath = null) {
  const validation = validateGitHubUrl(repoUrl);

  if (!validation.valid) {
    return {
      success: false,
      error: validation.error,
      timestamp: new Date().toISOString()
    };
  }

  const repoInfo = extractRepoInfo(validation.url);

  if (!repoInfo) {
    return {
      success: false,
      error: 'Unable to extract repository information',
      timestamp: new Date().toISOString()
    };
  }

  let analysis = null;
  let suggestions = [];
  let checklist = null;

  if (projectPath) {
    analysis = analyzeProjectStructure(projectPath);
    suggestions = suggestImprovements(analysis);
    checklist = generateDeploymentChecklist(analysis);
  }

  return {
    success: true,
    repository: {
      username: repoInfo.username,
      name: repoInfo.repository,
      url: repoInfo.url,
      cloneUrl: repoInfo.cloneUrl,
      httpsUrl: repoInfo.httpsUrl
    },
    analysis,
    suggestions,
    checklist,
    nextSteps: [
      'Clone the repository locally',
      'Review suggestions for improvements',
      'Set up environment variables',
      'Install dependencies (frontend and backend)',
      'Configure database if needed',
      'Test the application locally',
      'Prepare for deployment'
    ],
    timestamp: new Date().toISOString()
  };
}

function integrateWithProject(repoUrl, projectPath = null) {
  const processed = processRepository(repoUrl, projectPath);

  if (!processed.success) {
    return processed;
  }

  return {
    ...processed,
    integration: {
      cloneInstructions: `git clone ${processed.repository.cloneUrl}`,
      setupSteps: [
        '1. Navigate to the cloned repository: cd ' + processed.repository.name,
        '2. If backend exists: cd backend && npm install',
        '3. If frontend exists: cd frontend && npm install',
        '4. Configure environment variables from .env.example',
        '5. Run backend: npm start',
        '6. Run frontend: npm run dev (in separate terminal)',
        '7. Test the application'
      ],
      deploymentOptions: [
        {
          platform: 'Heroku',
          steps: [
            'Install Heroku CLI',
            'heroku login',
            'heroku create app-name',
            'git push heroku main'
          ]
        },
        {
          platform: 'Vercel',
          steps: [
            'Import repository to Vercel dashboard',
            'Configure build settings',
            'Set environment variables',
            'Deploy'
          ]
        },
        {
          platform: 'Docker + Cloud Run',
          steps: [
            'Build Docker image: docker build -t app .',
            'Push to registry: docker push registry/app',
            'Deploy to Cloud Run'
          ]
        }
      ]
    }
  };
}

module.exports = {
  requestRepository,
  processRepository,
  integrateWithProject
};
