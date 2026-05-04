import { useState } from 'react';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000';

async function validateRepository(repoUrl) {
  const response = await fetch(`${API_BASE}/repository/validate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ repository_url: repoUrl })
  });

  if (!response.ok) {
    throw new Error('Repository validation failed');
  }

  return response.json();
}

async function processRepository(repoUrl) {
  const response = await fetch(`${API_BASE}/repository/process`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ repository_url: repoUrl })
  });

  if (!response.ok) {
    throw new Error('Repository processing failed');
  }

  return response.json();
}

async function getIntegrationGuide(repoUrl) {
  const response = await fetch(`${API_BASE}/repository/integrate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ repository_url: repoUrl })
  });

  if (!response.ok) {
    throw new Error('Integration guide retrieval failed');
  }

  return response.json();
}

export function RepositoryManager() {
  const [repoUrl, setRepoUrl] = useState('https://github.com/justinduran-coder/START-UP-FINAL.git');
  const [result, setResult] = useState(null);
  const [guide, setGuide] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('input');

  async function handleValidate(e) {
    e.preventDefault();
    if (!repoUrl.trim()) {
      setError('Please enter a repository URL');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const validated = await validateRepository(repoUrl);
      if (validated.success) {
        setResult(validated);
        setActiveTab('analysis');
      } else {
        setError(validated.error || 'Validation failed');
      }
    } catch (err) {
      setError(err.message || 'An error occurred');
    }

    setLoading(false);
  }

  async function handleProcess() {
    setLoading(true);
    setError('');

    try {
      const processed = await processRepository(repoUrl);
      if (processed.success) {
        setResult(processed);
        setActiveTab('analysis');
      } else {
        setError(processed.error || 'Processing failed');
      }
    } catch (err) {
      setError(err.message || 'An error occurred');
    }

    setLoading(false);
  }

  async function handleGetGuide() {
    setLoading(true);
    setError('');

    try {
      const integration = await getIntegrationGuide(repoUrl);
      if (integration.success) {
        setGuide(integration.integration);
        setActiveTab('guide');
      } else {
        setError(integration.error || 'Failed to get integration guide');
      }
    } catch (err) {
      setError(err.message || 'An error occurred');
    }

    setLoading(false);
  }

  return (
    <div className="repository-manager">
      <div className="tabs">
        <button
          className={`tab ${activeTab === 'input' ? 'active' : ''}`}
          onClick={() => setActiveTab('input')}
        >
          Repository Input
        </button>
        <button
          className={`tab ${activeTab === 'analysis' ? 'active' : ''}`}
          onClick={() => setActiveTab('analysis')}
          disabled={!result}
        >
          Analysis
        </button>
        <button
          className={`tab ${activeTab === 'guide' ? 'active' : ''}`}
          onClick={() => setActiveTab('guide')}
          disabled={!guide}
        >
          Integration Guide
        </button>
      </div>

      {activeTab === 'input' && (
        <section className="tab-content">
          <form onSubmit={handleValidate}>
            <label>
              GitHub Repository URL
              <input
                type="url"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/username/repository.git"
                required
              />
            </label>
            <div className="button-group">
              <button type="submit" disabled={loading}>
                {loading ? 'Validating...' : 'Validate'}
              </button>
              <button type="button" onClick={handleProcess} disabled={loading}>
                {loading ? 'Processing...' : 'Process & Analyze'}
              </button>
              <button type="button" onClick={handleGetGuide} disabled={loading}>
                {loading ? 'Loading...' : 'Get Integration Guide'}
              </button>
            </div>
          </form>
          {error && <div className="error-message">{error}</div>}
        </section>
      )}

      {activeTab === 'analysis' && result && (
        <section className="tab-content">
          <div className="analysis-card">
            <h3>Repository Information</h3>
            <p>
              <strong>Username:</strong> {result.repository.username}
            </p>
            <p>
              <strong>Repository:</strong> {result.repository.name}
            </p>
            <p>
              <strong>URL:</strong>{' '}
              <a href={result.repository.url} target="_blank" rel="noreferrer">
                {result.repository.url}
              </a>
            </p>
          </div>

          {result.analysis && (
            <div className="analysis-card">
              <h3>Project Structure Analysis</h3>
              <ul>
                <li>Frontend: {result.analysis.hasFrontend ? '✓ Yes' : '✗ No'}</li>
                <li>Backend: {result.analysis.hasBackend ? '✓ Yes' : '✗ No'}</li>
                <li>Database: {result.analysis.hasDatabase ? '✓ Yes' : '✗ No'}</li>
              </ul>

              {result.analysis.frontendFrameworks.length > 0 && (
                <p>
                  <strong>Frontend Frameworks:</strong> {result.analysis.frontendFrameworks.join(', ')}
                </p>
              )}
              {result.analysis.backendFrameworks.length > 0 && (
                <p>
                  <strong>Backend Frameworks:</strong> {result.analysis.backendFrameworks.join(', ')}
                </p>
              )}
            </div>
          )}

          {result.suggestions && result.suggestions.length > 0 && (
            <div className="analysis-card">
              <h3>Suggested Improvements</h3>
              {result.suggestions.map((suggestion, index) => (
                <div key={index} className="suggestion-item">
                  <span className={`priority-${suggestion.priority}`}>{suggestion.priority}</span>
                  <p>{suggestion.message}</p>
                </div>
              ))}
            </div>
          )}

          {result.checklist && (
            <div className="analysis-card">
              <h3>Deployment Readiness</h3>
              {Object.entries(result.checklist).map(([key, section]) => (
                <div key={key}>
                  <h4>
                    {key.charAt(0).toUpperCase() + key.slice(1)}: {section.status}
                  </h4>
                  <ul>
                    {section.items.map((item, idx) => (
                      <li key={idx} className={item.done ? 'done' : 'pending'}>
                        {item.done ? '✓' : '✗'} {item.task}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {result.nextSteps && (
            <div className="analysis-card">
              <h3>Next Steps</h3>
              <ol>
                {result.nextSteps.map((step, index) => (
                  <li key={index}>{step}</li>
                ))}
              </ol>
            </div>
          )}
        </section>
      )}

      {activeTab === 'guide' && guide && (
        <section className="tab-content">
          <div className="guide-card">
            <h3>Clone Repository</h3>
            <code className="code-block">{guide.cloneInstructions}</code>
          </div>

          <div className="guide-card">
            <h3>Setup Steps</h3>
            <ol>
              {guide.setupSteps.map((step, index) => (
                <li key={index}>{step}</li>
              ))}
            </ol>
          </div>

          <div className="guide-card">
            <h3>Deployment Options</h3>
            {guide.deploymentOptions &&
              guide.deploymentOptions.map((option, index) => (
                <div key={index} className="deployment-option">
                  <h4>{option.platform}</h4>
                  <ol>
                    {option.steps.map((step, stepIdx) => (
                      <li key={stepIdx}>{step}</li>
                    ))}
                  </ol>
                </div>
              ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default RepositoryManager;
