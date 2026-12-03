const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8080";

async function post(endpoint, body) {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const detail = data?.detail;
    const message =
      typeof detail === "string" ? detail : `Request failed (${response.status})`;
    throw new Error(message);
  }

  return data;
}

export const encryptMessage = (message) => post("/api/encrypt", { message });

export const decryptMessage = (data, key) =>
  post("/api/decrypt", { data, key: Number(key) });
