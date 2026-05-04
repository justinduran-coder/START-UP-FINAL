# SakaySmart Butuan

A smart commuting MVP for Butuan City, Philippines. The system helps commuters find jeepney and tricycle routes, transfers, step-by-step instructions, and estimated fares.

## Quick Start

### Local Development

```bash
# Backend
cd backend
npm install
npm start
# Runs on http://localhost:4000

# Frontend (in new terminal)
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

### Automated Deployment

Deploy any GitHub repository automatically:

```bash
# Via CLI
node deploy.js deploy https://github.com/username/repo.git

# Via API
curl -X POST http://localhost:4000/deploy/full-pipeline \
  -H "Content-Type: application/json" \
  -d '{"repository_url": "https://github.com/username/repo.git"}'
```

## Architecture

- Backend: Node.js + Express
- Frontend: React + Vite
- Data: JSON-based route and landmark dataset
- Algorithm: Graph-based pathfinding with Dijkstra-style route planning
- Deployment: Automated detection and setup

## Core Modules & Functions

### Route Planning

- `findRoute(origin, destination)` - Find best routes
- `resolveLandmark(input)` - Fuzzy landmark matching
- `estimateFare(route)` - Calculate total fare
- `generateInstructions(route)` - Step-by-step directions
- `computeBestPath(origin, destination)` - Graph pathfinding algorithm

### Repository Management

- `validateGitHubUrl(url)` - Validate repository URLs
- `processRepository(repoUrl)` - Analyze project structure
- `integrateWithProject(repoUrl)` - Generate integration guide

### Automated Deployment

- `cloneRepository(repoUrl)` - Clone GitHub projects
- `detectProjectType()` - Identify frontend/backend/fullstack
- `installDependencies()` - Auto-install npm/pip packages
- `detectEnvironmentVariables()` - Find required env vars
- `generateDeploymentGuide()` - Create deployment instructions

## API Endpoints

### Route Planning

- `POST /find-route` - body: `{ origin, destination }`
- `GET /routes`
- `GET /routes/:id`
- `GET /announcements`
- `POST /feedback` - body: `{ user_id, message, route_id }`
- `GET /feedback`

### Repository Management

- `GET /repository/request` - Get prompt for repository URL input
- `POST /repository/validate` - Validate GitHub URL
- `POST /repository/process` - Process and analyze repository
- `POST /repository/integrate` - Get integration setup instructions

### Deployment Automation

- `POST /deploy/full-pipeline` - Clone, detect, install, and analyze
- `GET /deploy/status` - Check deployment service status

## Modules

### Core Transport Routing

- `routeFinder.js` - Graph-based route planner with Dijkstra-style pathfinding
- `landmarkResolver.js` - Fuzzy landmark matching
- `routeDirectory.js` - Route listing and details
- `fareEstimator.js` - Fare calculation
- `instructions.js` - Step-by-step navigation generator
- `announcements.js` - Transport alerts

### Repository & Deployment

- `repositoryManager.js` - GitHub URL validation, project analysis
- `repositoryProcessor.js` - Repository request handling
- `deploymentOrchestrator.js` - Full deployment pipeline orchestration
- `deploymentService.js` - High-level deployment service

### Supporting Modules

- `feedback.js` - User feedback persistence
- `dataLoader.js` - JSON data file loader

## Data Model

The backend persists route, landmark, fare, announcement, and feedback data in JSON files under `backend/data/`. A schema file is provided at `backend/schema/schema.sql` for migration to a relational database.

### Sample Landmarks

- Gaisano Mall Butuan
- Butuan City Hall
- Bancasi Airport
- Butuan Cathedral
- Libertad Market
- Robinsons Place Butuan

### Sample Routes

- Jeepney routes (4 routes)
- Tricycle routes (2 routes)
- Fares range from 12-50 PHP

## Deployment

### Local Deployment

Follow "Quick Start" above.

### Cloud Deployment

Generate automatic deployment guide:

```bash
node deploy.js deploy <GitHub-URL>
```

This generates `DEPLOYMENT_GUIDE.md` in the cloned project with:
- Setup instructions
- Deployment options (Vercel, Render, Netlify, Railway)
- Environment variable requirements
- Next steps

### Recommended Platforms

**Frontend:**
- Vercel (recommended)
- Netlify
- GitHub Pages

**Backend:**
- Render
- Railway
- Heroku (with paid tier)

## Project Structure

```
PROJECT2/
├── backend/
│   ├── modules/
│   │   ├── routeFinder.js
│   │   ├── landmarkResolver.js
│   │   ├── repositoryManager.js
│   │   ├── deploymentOrchestrator.js
│   │   ├── deploymentService.js
│   │   └── ...
│   ├── data/
│   │   ├── landmarks.json
│   │   ├── routes.json
│   │   ├── fares.json
│   │   └── ...
│   ├── schema/
│   │   └── schema.sql
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── RepositoryManager.jsx
│   │   ├── api.js
│   │   └── styles.css
│   ├── index.html
│   └── package.json
├── deploy.js
├── DEPLOYMENT_GUIDE_FULL.md
└── README.md
```

## Environment Variables

### Backend
```
PORT=4000
DATABASE_URL=optional
CORS_ORIGIN=http://localhost:5173
```

### Frontend
```
VITE_API_BASE=http://localhost:4000
```

## Features

✅ Route finding and planning  
✅ Landmark fuzzy matching  
✅ Fare estimation  
✅ Step-by-step instructions  
✅ Transport announcements  
✅ User feedback collection  
✅ GitHub repository integration  
✅ Automatic project deployment  
✅ Environment variable detection  
✅ Multiple deployment platform support  

## Performance

- Graph-based pathfinding: O(E + V log V) with priority queue
- Fuzzy landmark matching: Levenshtein distance algorithm
- Fare calculation: O(routes) with transfer penalties
- Low-connectivity support: Works offline with cached data

## Browser Support

- Chrome/Chromium (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Android)

## Development

### Add New Route

Edit `backend/data/routes.json` and `backend/data/fares.json`.

### Add New Landmark

Edit `backend/data/landmarks.json`.

### Deploy to Database

Use `backend/schema/schema.sql` to create tables, then modify `dataLoader.js` to use database queries instead of JSON files.

## Troubleshooting

### Port Already in Use
```bash
# Change port
PORT=5000 npm start
```

### Dependencies Won't Install
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Frontend Can't Connect to Backend
Check `VITE_API_BASE` environment variable and CORS settings.

## Documentation

- **[Deployment Guide](DEPLOYMENT_GUIDE_FULL.md)** - Comprehensive deployment guide with platform-specific instructions
- **[Repository Module](REPOSITORY_MODULE.md)** - Repository integration and analysis API
- **[Integration Summary](INTEGRATION_SUMMARY.md)** - High-level feature overview

## Support

For detailed deployment information, see `DEPLOYMENT_GUIDE_FULL.md`.

For repository integration details, see `REPOSITORY_MODULE.md`.

For complete feature overview, see `INTEGRATION_SUMMARY.md`.
