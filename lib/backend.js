const BACKEND_URL     = process.env.BACKEND_URL || 'http://localhost:4000';
const SERVICE_TOKEN   = process.env.BACKEND_SERVICE_TOKEN || '';
const API_BASE        = `${BACKEND_URL}/api/v1`;

async function doFetch(path, token, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });
  if (res.status === 204) return null;
  const json = await res.json();
  if (!res.ok) {
    throw Object.assign(new Error(json.message || 'Backend error'), { status: res.status });
  }
  return json; // { success, data, message }
}

/** Call backend as the org-admin service account (server-to-server). */
export function backendFetch(path, options = {}) {
  return doFetch(path, SERVICE_TOKEN, options);
}

/** Call backend with an agent's own JWT (for scoped agent-portal requests). */
export function backendFetchAs(path, agentToken, options = {}) {
  return doFetch(path, agentToken, options);
}
