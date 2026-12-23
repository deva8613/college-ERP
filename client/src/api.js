const API_BASE = (
  import.meta.env.VITE_API_URL || "https://college-erp-m8vj.onrender.com"
).replace(/\/+$/, "");

export const API = `${API_BASE}/api`;

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function request(url, options = {}) {
  const headers = { ...options.headers };
  if (options.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(url, {
    ...options,
    credentials: "include",
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(
      data.message || data.error || `Request failed (${response.status}).`,
      response.status,
    );
  }

  return data;
}
