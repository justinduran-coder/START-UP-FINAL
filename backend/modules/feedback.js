const fs = require('fs');
const path = require('path');
const { dataDir } = require('./dataLoader');

const feedbackPath = path.join(dataDir, 'feedback.json');

function loadFeedback() {
  if (!fs.existsSync(feedbackPath)) {
    return [];
  }

  try {
    const fileContent = fs.readFileSync(feedbackPath, 'utf8');
    return JSON.parse(fileContent || '[]');
  } catch (error) {
    return [];
  }
}

function getFeedback() {
  return loadFeedback().sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

async function submitFeedback(user_id, message, route_id) {
  const entry = {
    id: `fb_${Date.now()}`,
    user_id,
    route_id,
    message,
    created_at: new Date().toISOString()
  };

  const all = loadFeedback();
  all.push(entry);

  await fs.promises.writeFile(feedbackPath, JSON.stringify(all, null, 2), 'utf8');
  return entry;
}

module.exports = {
  getFeedback,
  submitFeedback
};
