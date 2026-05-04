const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '..', 'data');

function loadJson(filename) {
  return JSON.parse(fs.readFileSync(path.join(dataDir, filename), 'utf8'));
}

const landmarks = loadJson('landmarks.json');
const routes = loadJson('routes.json');
const fares = loadJson('fares.json');
const announcements = loadJson('announcements.json');
const feedback = loadJson('feedback.json');

const landmarkMap = landmarks.reduce((map, landmark) => {
  map[landmark.id] = landmark;
  return map;
}, {});

const routeMap = routes.reduce((map, route) => {
  map[route.id] = route;
  return map;
}, {});

module.exports = {
  dataDir,
  landmarks,
  routes,
  fares,
  announcements,
  feedback,
  landmarkMap,
  routeMap
};
