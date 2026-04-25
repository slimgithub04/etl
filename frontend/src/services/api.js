export function authHeaders(token) {
  return {
    Authorization: `Bearer ${token}`
  };
}

export async function apiRequest(path, { method = "GET", token, body, isForm } = {}) {
  const headers = token ? authHeaders(token) : {};
  if (!isForm && body) {
    headers["Content-Type"] = "application/json";
  }

  let response;
  try {
    response = await fetch(path, {
      method,
      headers,
      body: body ? (isForm ? body : JSON.stringify(body)) : undefined
    });
  } catch {
    throw new Error("Backend indisponible. Demarrez l'API sur http://127.0.0.1:8000");
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error(data?.error?.message || data?.message || `Request failed (${response.status})`);
  }
  return data;
}
