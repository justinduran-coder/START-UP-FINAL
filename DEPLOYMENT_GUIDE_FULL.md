# Automated Deployment Guide - SakaySmart Butuan

## Overview

The automated deployment system for SakaySmart Butuan provides end-to-end management of:
- Repository cloning and analysis
- Project type detection
- Dependency installation
- Environment variable detection
- Local setup instructions
- Deployment guide generation

## Quick Start

### Option 1: API Endpoint

```bash
# Start the backend server
cd backend
npm install
npm start

# In another terminal, call the deployment endpoint
curl -X POST http://localhost:4000/deploy/full-pipeline \
  -H "Content-Type: application/json" \
  -d '{"repository_url": "https://github.com/justinduran-coder/START-UP-FINAL.git"}'
```

### Option 2: CLI Tool

```bash
# Deploy directly from command line
node deploy.js deploy https://github.com/justinduran-coder/START-UP-FINAL.git

# Or with custom target directory
node deploy.js deploy https://github.com/justinduran-coder/START-UP-FINAL.git ./my-projects
```

### Option 3: NPM Script

```bash
# From the backend directory
cd backend
npm run deploy https://github.com/justinduran-coder/START-UP-FINAL.git
```

## Deployment Pipeline Steps

### Step 1: Clone Repository
- Validates GitHub URL format
- Clones repository to target directory
- Verifies project structure

### Step 2: Detect Project Type
- Scans for `backend` and `frontend` directories
- Checks `package.json` files
- Identifies frameworks:
  - Frontend: React, Vue, Angular, Next.js, Flutter, Svelte
  - Backend: Node.js, Express, Python, Django, FastAPI, Spring
- Classifies as: frontend-only, backend-only, or full-stack

### Step 3: Install Dependencies
- Runs `npm install` for Node.js projects
- Runs `pip install -r requirements.txt` for Python projects
- Handles errors gracefully with warnings

### Step 4: Detect Environment Variables
- Scans for `.env.example` files
- Extracts required variables
- Generates default configuration

### Step 5: Generate Deployment Report
- Creates `DEPLOYMENT_REPORT.json` with:
  - Project metadata
  - Framework information
  - Installation status
  - Environment variables
  - Local setup instructions

### Step 6: Generate Deployment Guide
- Creates `DEPLOYMENT_GUIDE.md` with:
  - Project information
  - Local setup instructions with commands
  - Environment variable requirements
  - Deployment platform options
  - Step-by-step deployment instructions

### Step 7: Display Setup Instructions
- Prints local setup commands
- Shows expected ports
- Lists deployment options

## Module Structure

### `DeploymentOrchestrator` Class

Main orchestration engine with methods:

- `validateGitHubUrl(url)` - URL validation
- `cloneRepository(repoUrl, targetDir)` - Clone repo
- `detectProjectType()` - Detect frameworks
- `installDependencies()` - Install packages
- `detectEnvironmentVariables()` - Find env vars
- `generateDeploymentGuide()` - Create deployment options
- `createDeploymentReport()` - Generate report

### `DeploymentService` Class

High-level service for full pipeline:

- `runFullDeploymentPipeline(repoUrl, targetDir)` - Execute all steps
- `generateDeploymentGuideMarkdown(report)` - Create Markdown guide
- `printLocalSetupInstructions(report)` - Display instructions

## Output Files

### In Cloned Project Directory

#### 1. `DEPLOYMENT_REPORT.json`
```json
{
  "timestamp": "2026-05-05T12:00:00Z",
  "projectPath": "/path/to/project",
  "projectType": "fullstack",
  "status": {
    "cloned": true,
    "analyzed": true,
    "dependenciesInstalled": true,
    "tested": false,
    "readyForDeployment": true
  },
  "projectInfo": {
    "hasBackend": true,
    "hasFrontend": true,
    "backendFramework": "Node.js/Express",
    "frontendFramework": "React",
    "isFullStack": true,
    "dependencies": {
      "backend": ["npm"],
      "frontend": ["npm"]
    }
  },
  "localInstructions": {
    "backend": {
      "path": "backend",
      "command": "npm install && npm start",
      "port": 4000
    },
    "frontend": {
      "path": "frontend",
      "command": "npm install && npm run dev",
      "port": 5173
    }
  },
  "environmentVariables": [
    "VITE_API_BASE",
    "DATABASE_URL"
  ],
  "deploymentGuide": {
    "projectType": "fullstack",
    "deploymentOptions": [
      {
        "platform": "Vercel",
        "type": "frontend",
        "steps": [...]
      },
      {
        "platform": "Render",
        "type": "backend",
        "steps": [...]
      }
    ]
  }
}
```

#### 2. `DEPLOYMENT_GUIDE.md`
Markdown file with:
- Project information
- Local setup instructions
- Environment variable examples
- Step-by-step deployment for each platform
- Next steps checklist

## API Endpoints

### POST `/deploy/full-pipeline`

Run complete deployment pipeline via API.

**Request:**
```json
{
  "repository_url": "https://github.com/justinduran-coder/START-UP-FINAL.git",
  "target_dir": "./cloned-projects"
}
```

**Response:**
```json
{
  "success": true,
  "projectPath": "/path/to/cloned/project",
  "projectType": "fullstack",
  "projectInfo": {
    "hasBackend": true,
    "hasFrontend": true,
    "backendFramework": "Node.js/Express",
    "frontendFramework": "React",
    "isFullStack": true
  },
  "report": { /* full report object */ },
  "deploymentLog": [ /* log entries */ ],
  "message": "Deployment pipeline completed successfully"
}
```

### GET `/deploy/status`

Check deployment service status and available features.

**Response:**
```json
{
  "status": "ready",
  "features": [
    "Repository cloning",
    "Project type detection",
    "Dependency installation",
    "Environment variable detection",
    "Deployment guide generation",
    "Local setup instructions"
  ],
  "endpoints": [
    "POST /deploy/full-pipeline",
    "GET /deploy/status"
  ]
}
```

## Deployment Platform Options

### Frontend Deployment

#### Vercel
```bash
1. Go to https://vercel.com
2. Click "Add New Project"
3. Import from Git (select repository)
4. Select "frontend" directory as root
5. Set build command: npm run build
6. Deploy
```

#### Netlify
```bash
1. Go to https://netlify.com
2. Click "New site from Git"
3. Connect GitHub account
4. Select repository
5. Set build command: npm run build
6. Set publish directory: frontend/dist
7. Deploy
```

### Backend Deployment

#### Render
```bash
1. Go to https://render.com
2. Click "New +"
3. Select "Web Service"
4. Connect GitHub account
5. Select repository
6. Set build command: npm install
7. Set start command: npm start
8. Add environment variables
9. Deploy
```

#### Railway
```bash
1. Go to https://railway.app
2. Click "New Project"
3. Connect GitHub
4. Select repository
5. Configure environment variables
6. Deploy
```

## Local Testing

### Backend Testing

```bash
cd backend
npm install
npm start
# Access at http://localhost:4000
```

Test endpoints:
- `GET /routes` - List all routes
- `POST /find-route` - Search for routes
- `GET /announcements` - Get announcements

### Frontend Testing

```bash
cd frontend
npm install
npm run dev
# Access at http://localhost:5173
```

## Troubleshooting

### Clone Fails
- Check GitHub URL format: `https://github.com/{username}/{repo}.git`
- Verify internet connection
- Check repository is public or credentials are available

### Dependencies Won't Install
- For Node.js: Ensure Node.js and npm are installed
- For Python: Ensure Python and pip are installed
- Check `package.json` or `requirements.txt` syntax

### Port Already in Use
- Backend: Change port with `PORT=5000 npm start`
- Frontend: Change port in `vite.config.js`

## Environment Variables

Common variables to set:

```bash
# Backend
DATABASE_URL=postgresql://user:password@localhost:5432/dbname
JWT_SECRET=your_secret_key
CORS_ORIGIN=http://localhost:5173

# Frontend
VITE_API_BASE=http://localhost:4000
```

## Logging

All deployment activities are logged with:
- Timestamp
- Log level (info, success, error, warning)
- Message

View logs in console output or in `deploymentLog` array in API responses.

## Performance Optimization

### Backend
```bash
npm run build  # If available
npm start      # Production mode
```

### Frontend
```bash
npm run build  # Creates optimized dist/ folder
# Serve dist/ folder on CDN or static host
```

## Next Steps

1. ✅ Clone repository
2. ✅ Analyze project structure
3. ✅ Install dependencies
4. ✅ Test locally
5. ⬜ Deploy frontend to Vercel/Netlify
6. ⬜ Deploy backend to Render/Railway
7. ⬜ Connect frontend and backend
8. ⬜ Monitor deployment health
9. ⬜ Set up CI/CD pipeline
10. ⬜ Configure custom domain

## Support

For issues with:
- **Deployment**: Check `DEPLOYMENT_REPORT.json`
- **Setup**: Review `DEPLOYMENT_GUIDE.md`
- **Errors**: Check console logs or `deploymentLog` array

## Additional Resources

- [Vercel Documentation](https://vercel.com/docs)
- [Netlify Documentation](https://docs.netlify.com)
- [Render Documentation](https://render.com/docs)
- [Railway Documentation](https://docs.railway.app)
