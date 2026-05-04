const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const routeFinder = require('./modules/routeFinder');
const routeDirectory = require('./modules/routeDirectory');
const feedback = require('./modules/feedback');
const announcements = require('./modules/announcements');
const { requestRepository, processRepository, integrateWithProject } = require('./modules/repositoryProcessor');
const DeploymentService = require('./modules/deploymentService');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(bodyParser.json());

app.get('/routes', (req, res) => {
  res.json(routeDirectory.getAllRoutes());
});

app.get('/routes/:id', (req, res) => {
  const routeId = req.params.id;
  const route = routeDirectory.getRouteDetails(routeId);
  if (!route) {
    return res.status(404).json({ error: 'Route not found' });
  }
  return res.json(route);
});

app.post('/find-route', (req, res) => {
  const { origin, destination } = req.body;
  if (!origin || !destination) {
    return res.status(400).json({ error: 'Origin and destination are required' });
  }

  const result = routeFinder.findRoute(origin, destination);

  if (!result || result.length === 0) {
    return res.status(404).json({ error: 'No route found for the requested origin and destination' });
  }

  return res.json(result);
});

app.get('/announcements', (req, res) => {
  res.json(announcements.getAnnouncements());
});

app.post('/feedback', async (req, res) => {
  const { user_id, message, route_id } = req.body;
  if (!message) {
    return res.status(400).json({ error: 'Feedback message is required' });
  }

  const entry = await feedback.submitFeedback(user_id || 'anonymous', message, route_id || null);
  res.json({ success: true, entry });
});

app.get('/feedback', (req, res) => {
  res.json(feedback.getFeedback());
});

app.get('/repository/request', (req, res) => {
  const prompt = requestRepository();
  res.json(prompt);
});

app.post('/repository/validate', (req, res) => {
  const { repository_url } = req.body;
  if (!repository_url) {
    return res.status(400).json({ error: 'repository_url is required' });
  }

  const result = processRepository(repository_url);
  return res.json(result);
});

app.post('/repository/process', (req, res) => {
  const { repository_url, project_path } = req.body;
  if (!repository_url) {
    return res.status(400).json({ error: 'repository_url is required' });
  }

  const result = processRepository(repository_url, project_path || null);
  return res.json(result);
});

app.post('/repository/integrate', (req, res) => {
  const { repository_url, project_path } = req.body;
  if (!repository_url) {
    return res.status(400).json({ error: 'repository_url is required' });
  }

  const result = integrateWithProject(repository_url, project_path || null);
  return res.json(result);
});

app.post('/deploy/full-pipeline', async (req, res) => {
  const { repository_url, target_dir } = req.body;
  if (!repository_url) {
    return res.status(400).json({ error: 'repository_url is required' });
  }

  const deploymentService = new DeploymentService();
  const result = await deploymentService.runFullDeploymentPipeline(
    repository_url,
    target_dir || './cloned-projects'
  );

  return res.json(result);
});

app.get('/deploy/status', (req, res) => {
  res.json({
    status: 'ready',
    features: [
      'Repository cloning',
      'Project type detection',
      'Dependency installation',
      'Environment variable detection',
      'Deployment guide generation',
      'Local setup instructions'
    ],
    endpoints: [
      'POST /deploy/full-pipeline',
      'GET /deploy/status'
    ]
  });
});

app.listen(PORT, () => {
  console.log(`SakaySmart Butuan backend running on http://localhost:${PORT}`);
});
