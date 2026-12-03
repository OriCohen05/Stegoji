const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8080";

const errorMessage = (status, data) => {
  const detail = data?.detail;
  if (typeof detail === "string") {
    return detail;
  }
  if (Array.isArray(detail) && detail[0]?.msg) {
    return detail[0].msg;
  }
  return `Request failed (${status})`;
};

async function post(endpoint, body) {
  let response;
  try {
    response = await fetch(`${BASE_URL}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Can't reach the Stegoji server");
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(errorMessage(response.status, data));
  }
  return data;
}

export const MIN_PASSWORD_LENGTH = 8;

export const encryptMessage = (message, password) =>
  post("/api/encrypt", { message, password });

export const decryptMessage = (data, password) =>
  post("/api/decrypt", { data, password });
