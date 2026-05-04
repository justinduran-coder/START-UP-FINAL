const repoManager = require('./backend/modules/repositoryManager');
const repoProcessor = require('./backend/modules/repositoryProcessor');

console.log('Testing repositoryManager exports...');
console.log('- validateGitHubUrl:', typeof repoManager.validateGitHubUrl);
console.log('- extractRepoInfo:', typeof repoManager.extractRepoInfo);
console.log('- analyzeProjectStructure:', typeof repoManager.analyzeProjectStructure);
console.log('- suggestImprovements:', typeof repoManager.suggestImprovements);
console.log('- generateDeploymentChecklist:', typeof repoManager.generateDeploymentChecklist);

console.log('\nTesting repositoryProcessor exports...');
console.log('- requestRepository:', typeof repoProcessor.requestRepository);
console.log('- processRepository:', typeof repoProcessor.processRepository);
console.log('- integrateWithProject:', typeof repoProcessor.integrateWithProject);

console.log('\n--- VALIDATION TEST ---');
const testUrl = 'https://github.com/justinduran-coder/START-UP-FINAL.git';
console.log('Testing URL validation with:', testUrl);

const validation = repoManager.validateGitHubUrl(testUrl);
console.log('Validation result:', validation);

if (validation.valid) {
  console.log('\nExtracting repo info...');
  const repoInfo = repoManager.extractRepoInfo(validation.url);
  console.log('Repo info:', repoInfo);

  console.log('\nProcessing repository...');
  const processed = repoProcessor.processRepository(testUrl);
  console.log('Process result (success):', processed.success);
  console.log('Repository:', processed.repository);
  console.log('Next steps count:', processed.nextSteps.length);
}

console.log('\nAll modules loaded successfully!');
