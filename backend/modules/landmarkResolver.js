const { landmarks } = require('./dataLoader');

function normalize(text) {
  return (text || '').trim().toLowerCase();
}

function levenshtein(a, b) {
  const matrix = Array.from({ length: b.length + 1 }, () => []);
  for (let i = 0; i <= a.length; i += 1) {
    matrix[i][0] = i;
  }
  for (let j = 0; j <= b.length; j += 1) {
    matrix[0][j] = j;
  }
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }
  return matrix[a.length][b.length];
}

function resolveLandmark(input) {
  if (!input || typeof input !== 'string') {
    return null;
  }

  const query = normalize(input);
  let best = null;

  landmarks.forEach((landmark) => {
    const candidate = normalize(landmark.name);
    const exact = candidate === query;
    let score = levenshtein(query, candidate);

    if (candidate.includes(query) || query.includes(candidate)) {
      score -= 2;
    }

    if (exact) {
      score = -10;
    }

    if (!best || score < best.score) {
      best = { landmark, score };
    }
  });

  return best ? best.landmark : null;
}

module.exports = {
  resolveLandmark
};
