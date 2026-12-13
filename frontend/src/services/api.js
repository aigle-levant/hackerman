const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/hackathon';

/**
 * Shared fetch wrapper that handles JSON parsing, session cookies,
 * and consistent error messages from the Java Servlet API.
 */
async function request(path, options = {}) {
  const url = `${API_BASE_URL}${path}`;

  const config = {
    credentials: 'include', // Sends Tomcat JSESSIONID cookie for admin sessions
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  };

  let response;
  try {
    response = await fetch(url, config);
  } catch {
    throw new Error(
      'Unable to reach the backend server. Make sure Tomcat is running on ' +
        API_BASE_URL
    );
  }

  const contentType = response.headers.get('content-type') || '';
  let data;

  if (contentType.includes('application/json')) {
    data = await response.json();
  } else {
    const text = await response.text();
    data = text ? { message: text } : null;
  }

  if (!response.ok) {
    const error = new Error(
      (data && (data.error || data.message)) ||
        `Request failed with status ${response.status}`
    );
    error.status = response.status;
    throw error;
  }

  return data;
}

// ---------- Public Participant APIs ----------

export function fetchHackathons() {
  return request('/api/hackathons', { method: 'GET' });
}

export function fetchHackathonById(hackathonId) {
  return request(`/api/hackathons/${hackathonId}`, { method: 'GET' });
}

export function registerTeam(payload) {
  return request('/api/teams/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// ---------- Admin APIs ----------

export function adminLogin(credentials) {
  return request('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export function adminLogout() {
  return request('/api/admin/logout', {
    method: 'POST',
  });
}

export function fetchAdminHackathons() {
  return request('/api/admin/hackathons', { method: 'GET' });
}

export function fetchAdminHackathonTeams(hackathonId) {
  return request(`/api/admin/hackathons/${hackathonId}/teams`, {
    method: 'GET',
  });
}
