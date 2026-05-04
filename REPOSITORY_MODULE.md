# Repository Management Module

## Overview

The Repository Management Module enables integration with GitHub repositories for the SakaySmart Butuan project. It provides:

- GitHub URL validation
- Project structure analysis
- Deployment readiness assessment
- Integration and deployment setup instructions

## Functions

### 1. `requestRepository()`

**Purpose:** Generate a prompt for repository URL input.

**Returns:**
```json
{
  "prompt": "Please enter your GitHub repository URL for SakaySmart Butuan (e.g., https://github.com/justinduran-coder/START-UP-FINAL.git)",
  "format": "https://github.com/{username}/{repository}.git"
}
```

---

### 2. `validateGitHubUrl(url)`

**Purpose:** Validate if a URL is a valid GitHub repository URL.

**Input:**
- `url` (string): The GitHub URL to validate

**Returns:**
```json
{
  "valid": true,
  "url": "https://github.com/justinduran-coder/START-UP-FINAL.git"
}
```

Or (if invalid):
```json
{
  "valid": false,
  "error": "Invalid GitHub URL. Must follow format: https://github.com/{username}/{repository}.git"
}
```

**Validation Rules:**
- Must start with `https://github.com/`
- Must contain valid username and repository name
- Optional `.git` suffix

---

### 3. `extractRepoInfo(url)`

**Purpose:** Extract structured information from a GitHub URL.

**Input:**
- `url` (string): Valid GitHub URL

**Returns:**
```json
{
  "username": "justinduran-coder",
  "repository": "START-UP-FINAL",
  "url": "https://github.com/justinduran-coder/START-UP-FINAL.git",
  "cloneUrl": "https://github.com/justinduran-coder/START-UP-FINAL.git",
  "httpsUrl": "https://github.com/justinduran-coder/START-UP-FINAL.git"
}
```

---

### 4. `analyzeProjectStructure(projectPath)`

**Purpose:** Analyze a project's file structure to detect frameworks and components.

**Input:**
- `projectPath` (string): Path to the project directory

**Returns:**
```json
{
  "hasBackend": true,
  "hasFrontend": true,
  "hasDatabase": false,
  "frontendFrameworks": ["react"],
  "backendFrameworks": ["express"],
  "databaseTypes": [],
  "files": {
    "packageJson": true,
    "packageJsonFrontend": "/path/to/frontend/package.json",
    "packageJsonBackend": "/path/to/backend/package.json",
    "dockerfile": false,
    "dockercompose": false,
    "env": false,
    "sqlFiles": [],
    "migrationFiles": []
  }
}
```

**Detected Frameworks:**
- Frontend: React, Vue, Angular, Next.js, Flutter, Svelte
- Backend: Node.js, Python, Express, Django, FastAPI, Spring

---

### 5. `suggestImprovements(analysis)`

**Purpose:** Generate improvement suggestions based on project analysis.

**Input:**
- `analysis` (object): Result from `analyzeProjectStructure()`

**Returns:**
```json
[
  {
    "priority": "high",
    "type": "backend",
    "message": "No backend directory detected. Consider creating a proper backend structure."
  },
  {
    "priority": "medium",
    "type": "deployment",
    "message": "No Dockerfile found. Consider adding Docker configuration for containerization."
  }
]
```

**Priority Levels:** high, medium, low

---

### 6. `generateDeploymentChecklist(analysis)`

**Purpose:** Create a deployment readiness checklist.

**Input:**
- `analysis` (object): Result from `analyzeProjectStructure()`

**Returns:**
```json
{
  "frontend": {
    "status": "ready",
    "items": [
      { "task": "Frontend directory exists", "done": true },
      { "task": "Frontend package.json configured", "done": true }
    ]
  },
  "backend": {
    "status": "ready",
    "items": [
      { "task": "Backend directory exists", "done": true },
      { "task": "Backend package.json configured", "done": true }
    ]
  },
  "database": {
    "status": "missing",
    "items": [
      { "task": "Database schema files present", "done": false }
    ]
  },
  "deployment": {
    "status": "incomplete",
    "items": [
      { "task": "Dockerfile configured", "done": false },
      { "task": "Docker Compose configured", "done": false }
    ]
  }
}
```

---

### 7. `processRepository(repoUrl, projectPath)`

**Purpose:** Complete repository processing workflow (validation + analysis).

**Input:**
- `repoUrl` (string): GitHub repository URL
- `projectPath` (string, optional): Local project path for analysis

**Returns:**
```json
{
  "success": true,
  "repository": {
    "username": "justinduran-coder",
    "name": "START-UP-FINAL",
    "url": "https://github.com/justinduran-coder/START-UP-FINAL.git",
    "cloneUrl": "https://github.com/justinduran-coder/START-UP-FINAL.git"
  },
  "analysis": { /* structure analysis */ },
  "suggestions": [ /* improvement suggestions */ ],
  "checklist": { /* deployment checklist */ },
  "nextSteps": [
    "Clone the repository locally",
    "Review suggestions for improvements",
    "Set up environment variables",
    "Install dependencies (frontend and backend)",
    "Configure database if needed",
    "Test the application locally",
    "Prepare for deployment"
  ],
  "timestamp": "2026-05-05T12:00:00Z"
}
```

---

### 8. `integrateWithProject(repoUrl, projectPath)`

**Purpose:** Generate complete integration and deployment instructions.

**Input:**
- `repoUrl` (string): GitHub repository URL
- `projectPath` (string, optional): Local project path

**Returns:**
```json
{
  "success": true,
  "repository": { /* ... */ },
  "analysis": { /* ... */ },
  "suggestions": [ /* ... */ ],
  "checklist": { /* ... */ },
  "nextSteps": [ /* ... */ ],
  "integration": {
    "cloneInstructions": "git clone https://github.com/justinduran-coder/START-UP-FINAL.git",
    "setupSteps": [
      "1. Navigate to the cloned repository: cd START-UP-FINAL",
      "2. If backend exists: cd backend && npm install",
      "3. If frontend exists: cd frontend && npm install",
      "4. Configure environment variables from .env.example",
      "5. Run backend: npm start",
      "6. Run frontend: npm run dev (in separate terminal)",
      "7. Test the application"
    ],
    "deploymentOptions": [
      {
        "platform": "Heroku",
        "steps": [ /* ... */ ]
      },
      {
        "platform": "Vercel",
        "steps": [ /* ... */ ]
      },
      {
        "platform": "Docker + Cloud Run",
        "steps": [ /* ... */ ]
      }
    ]
  }
}
```

---

## API Endpoints

### 1. GET `/repository/request`

Get the repository URL request prompt.

**Response:**
```json
{
  "prompt": "Please enter your GitHub repository URL for SakaySmart Butuan (e.g., https://github.com/justinduran-coder/START-UP-FINAL.git)",
  "format": "https://github.com/{username}/{repository}.git"
}
```

---

### 2. POST `/repository/validate`

Validate a GitHub repository URL.

**Request Body:**
```json
{
  "repository_url": "https://github.com/justinduran-coder/START-UP-FINAL.git"
}
```

**Response:**
```json
{
  "success": true,
  "repository": {
    "username": "justinduran-coder",
    "name": "START-UP-FINAL",
    "url": "https://github.com/justinduran-coder/START-UP-FINAL.git"
  }
}
```

---

### 3. POST `/repository/process`

Process and analyze a repository.

**Request Body:**
```json
{
  "repository_url": "https://github.com/justinduran-coder/START-UP-FINAL.git",
  "project_path": "/path/to/local/project"
}
```

**Response:** Complete analysis with suggestions and checklist.

---

### 4. POST `/repository/integrate`

Get integration and deployment setup instructions.

**Request Body:**
```json
{
  "repository_url": "https://github.com/justinduran-coder/START-UP-FINAL.git",
  "project_path": "/path/to/local/project"
}
```

**Response:** Complete integration guide with deployment options.

---

## Usage Example

```javascript
const { processRepository, integrateWithProject } = require('./modules/repositoryProcessor');

// Validate and process
const result = processRepository('https://github.com/justinduran-coder/START-UP-FINAL.git', '/path/to/project');

if (result.success) {
  console.log('Repository:', result.repository);
  console.log('Suggestions:', result.suggestions);
  console.log('Next Steps:', result.nextSteps);
}

// Get full integration guide
const integration = integrateWithProject('https://github.com/justinduran-coder/START-UP-FINAL.git', '/path/to/project');
console.log('Setup Instructions:', integration.integration.setupSteps);
console.log('Deployment Options:', integration.integration.deploymentOptions);
```

---

## Configuration

Repository configuration is stored in `backend/data/repository-config.json`:

```json
{
  "repositoryUrl": "https://github.com/justinduran-coder/START-UP-FINAL.git",
  "username": "justinduran-coder",
  "repositoryName": "START-UP-FINAL",
  "connectedAt": "2026-05-05T00:00:00Z",
  "status": "pending",
  "projectPath": null,
  "notes": "Repository configuration for SakaySmart Butuan integration"
}
```

---

## Error Handling

All functions return error objects with descriptive messages:

```json
{
  "success": false,
  "error": "Invalid GitHub URL. Must follow format: https://github.com/{username}/{repository}.git",
  "timestamp": "2026-05-05T12:00:00Z"
}
```

---

## Future Enhancements

- Automatic repository cloning
- Webhook support for real-time updates
- CI/CD pipeline integration
- Automated testing on repository changes
- Direct GitHub API integration for advanced features
