export function normalizeApiBaseUrl(rawValue) {
  const raw = (rawValue || "").trim().replace(/\/+$/, "");
  if (!raw) return "/api";
  return raw.endsWith("/api") ? raw : `${raw}/api`;
}

const API_BASE_URL = normalizeApiBaseUrl(import.meta.env.VITE_API_BASE_URL);
const TOKEN_KEY = "ticketpulse_token";
const USER_KEY = "ticketpulse_user";

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveAuthSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

/**
 * Single fetch wrapper attaching the JWT bearer token and normalizing API errors.
 */
export async function apiRequest(path, { method = "GET", body, params, headers = {} } = {}) {
  const url = new URL(`${API_BASE_URL}${path}`, window.location.origin);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    });
  }

  const token = getStoredToken();
  const requestHeaders = {
    ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers,
  };

  const response = await fetch(url.toString(), {
    method,
    headers: requestHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 204) {
    return null;
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message = data?.detail || `Request failed with status ${response.status}`;
    throw new ApiError(response.status, message);
  }

  return data;
}

export const authApi = {
  register: (payload) => apiRequest("/auth/register", { method: "POST", body: payload }),
  login: (payload) => apiRequest("/auth/login", { method: "POST", body: payload }),
};

export const eventsApi = {
  listPublicUpcoming: () => apiRequest("/public/events"),
  searchPublic: (filters) => apiRequest("/public/events/search", { params: filters }),
  listUpcoming: () => apiRequest("/events"),
  search: (filters) => apiRequest("/events/search", { params: filters }),
  create: (payload) => apiRequest("/events", { method: "POST", body: payload }),
  update: (id, payload) => apiRequest(`/events/${id}`, { method: "PUT", body: payload }),
  remove: (id) => apiRequest(`/events/${id}`, { method: "DELETE" }),
  addSeats: (id, seats) =>
    apiRequest(`/events/${id}/add-seats`, { method: "POST", body: { seats } }),
  book: (id, tickets) =>
    apiRequest(`/events/${id}/book`, { method: "POST", body: { tickets } }),
};

export const bookingsApi = {
  listMine: () => apiRequest("/bookings/me"),
  cancel: (id) => apiRequest(`/bookings/${id}/cancel`, { method: "POST" }),
};

