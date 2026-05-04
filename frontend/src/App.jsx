import { useEffect, useState } from 'react';
import { searchRoute, getAnnouncements, submitFeedback } from './api';
import RepositoryManager from './RepositoryManager';

function App() {
  const [origin, setOrigin] = useState('Gaisano Mall Butuan');
  const [destination, setDestination] = useState('Bancasi Airport');
  const [options, setOptions] = useState([]);
  const [message, setMessage] = useState('Enter origin and destination to find a route.');
  const [announcements, setAnnouncements] = useState([]);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackStatus, setFeedbackStatus] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getAnnouncements().then(setAnnouncements).catch(() => setAnnouncements([]));
  }, []);

  async function handleSearch(event) {
    event.preventDefault();
    setBusy(true);
    setMessage('Searching for routes...');
    setOptions([]);

    try {
      const result = await searchRoute(origin, destination);
      setOptions(result);
      setMessage(result.length ? `${result.length} route option(s) found.` : 'No routes found.');
    } catch (error) {
      setMessage(error.message || 'Search failed.');
    }

    setBusy(false);
  }

  async function handleSubmitFeedback(event) {
    event.preventDefault();
    if (!feedbackText.trim()) {
      setFeedbackStatus('Please enter a feedback message.');
      return;
    }

    try {
      await submitFeedback('web-user', feedbackText, null);
      setFeedbackStatus('Feedback submitted. Thank you!');
      setFeedbackText('');
    } catch (error) {
      setFeedbackStatus('Unable to send feedback.');
    }
  }

  return (
    <div className="app-shell">
      <header className="hero">
        <div>
          <p className="eyebrow">SakaySmart Butuan</p>
          <h1>Smart commuter routing for Butuan City</h1>
          <p>Find the best jeepney and tricycle trips, get fares, transfers, and step-by-step directions.</p>
        </div>
      </header>

      <main>
        <section className="search-card">
          <form onSubmit={handleSearch} className="search-form">
            <label>
              From
              <input
                value={origin}
                onChange={(event) => setOrigin(event.target.value)}
                placeholder="Enter origin or landmark"
                required
              />
            </label>
            <label>
              To
              <input
                value={destination}
                onChange={(event) => setDestination(event.target.value)}
                placeholder="Enter destination or landmark"
                required
              />
            </label>
            <button type="submit" disabled={busy}>
              {busy ? 'Finding...' : 'Find Route'}
            </button>
          </form>
          <p className="status">{message}</p>
        </section>

        <section className="results-section">
          {options.map((option, index) => (
            <article key={`${option.type}-${index}`} className="route-card">
              <div className="route-header">
                <span className="route-chip">{option.type.toUpperCase()}</span>
                <div>
                  <p className="route-meta">Distance: {option.total_distance_km} km</p>
                  <p className="route-meta">Fare: ₱{option.total_fare}</p>
                </div>
              </div>
              <ul className="instruction-list">
                {option.instructions.map((step, stepIndex) => (
                  <li key={stepIndex}>{step}</li>
                ))}
              </ul>
              <p className="route-meta">Transfers: {option.transfers}</p>
            </article>
          ))}
        </section>

        <section className="announcements-card">
          <h2>Transport announcements</h2>
          {announcements.length === 0 ? (
            <p>No alerts right now.</p>
          ) : (
            announcements.map((item) => (
              <article key={item.id} className="announcement-item">
                <strong>{item.title}</strong>
                <p>{item.description}</p>
                <small>{new Date(item.updated_at).toLocaleString()}</small>
              </article>
            ))
          )}
        </section>

        <RepositoryManager />

        <section className="feedback-card">
          <h2>Send feedback</h2>
          <form onSubmit={handleSubmitFeedback}>
            <textarea
              value={feedbackText}
              onChange={(event) => setFeedbackText(event.target.value)}
              placeholder="Share route corrections, missing stops, or service updates"
            />
            <button type="submit">Submit Feedback</button>
          </form>
          {feedbackStatus && <p className="status">{feedbackStatus}</p>}
        </section>
      </main>
    </div>
  );
}

export default App;
