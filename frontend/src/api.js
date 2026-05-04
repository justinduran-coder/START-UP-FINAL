const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000';

export async function searchRoute(origin, destination) {
  const response = await fetch(`${API_BASE}/find-route`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ origin, destination })
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || 'Could not find route');
  }

  return response.json();
}

export async function getAnnouncements() {
  const response = await fetch(`${API_BASE}/announcements`);
  return response.json();
}

export async function submitFeedback(user_id, message, route_id) {
  const response = await fetch(`${API_BASE}/feedback`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ user_id, message, route_id })
  });

  if (!response.ok) {
    throw new Error('Unable to submit feedback');
  }

  return response.json();
}
