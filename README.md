# SakaySmart Butuan

A smart commuting MVP for Butuan City, Philippines. The system helps commuters find jeepney and tricycle routes, transfers, step-by-step instructions, and estimated fares.

## Architecture

- Backend: Node.js + Express
- Frontend: React + Vite
- Data: JSON-based route and landmark dataset
- Algorithm: Graph-based pathfinding with Dijkstra-style route planning

## Setup

### Backend

1. `cd backend`
2. `npm install`
3. `npm start`

By default the backend runs on `http://localhost:4000`.

### Frontend

1. `cd frontend`
2. `npm install`
3. `npm run dev`

Open the Vite URL shown in the terminal.

## API

- `POST /find-route` - body: `{ origin, destination }`
- `GET /routes`
- `GET /routes/:id`
- `GET /announcements`
- `POST /feedback` - body: `{ user_id, message, route_id }`
- `GET /feedback`

### Repository Management API

- `GET /repository/request` - Get prompt for repository URL input
- `POST /repository/validate` - Validate GitHub URL - body: `{ repository_url }`
- `POST /repository/process` - Process and analyze repository - body: `{ repository_url, project_path }`
- `POST /repository/integrate` - Get integration setup instructions - body: `{ repository_url, project_path }`

## Modules

### Core Transport Routing

- `routeFinder.js` - Graph-based route planner with Dijkstra-style pathfinding
- `landmarkResolver.js` - Fuzzy landmark matching
- `routeDirectory.js` - Route listing and details
- `fareEstimator.js` - Fare calculation
- `instructions.js` - Step-by-step navigation generator
- `announcements.js` - Transport alerts

### Repository Management

- `repositoryManager.js` - GitHub URL validation, project analysis, deployment checklist
- `repositoryProcessor.js` - Repository request handling, processing, and integration

### Supporting Modules

- `feedback.js` - User feedback persistence
- `dataLoader.js` - JSON data file loader

## Notes

- The route planner uses landmark resolution by fuzzy matching, so users can type common names like `Gaisano Mall` or `City Hall`.
- Route estimation prioritizes distance, fare, and transfers.
- The dataset is small for an MVP, and manual data entry can be extended using the JSON files under `backend/data/`.
