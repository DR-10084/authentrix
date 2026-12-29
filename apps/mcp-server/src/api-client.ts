const API_URL = "http://localhost:4000";

export async function apiGet(path: string) {
  const token = process.env.AUTHENTRIX_TOKEN;
  if (!token) {
    throw new Error("AUTHENTRIX_TOKEN is not set");
  }

  const response = await fetch(`${API_URL}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    throw new Error(`API request failed with status ${response.status}`);
  }

  return response.json();
}

export async function apiPost(path: string, body: unknown) {
  const token = process.env.AUTHENTRIX_TOKEN;
  if (!token) {
    throw new Error("AUTHENTRIX_TOKEN is not set");
  }

  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`API request failed with status ${response.status}: ${await response.text()}`);
  }

  return response.json();
}