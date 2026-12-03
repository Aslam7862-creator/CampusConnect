import { supabase } from "./supabaseClient.js";

const configuredApiUrl = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");
const API_BASE_URL = configuredApiUrl.replace(/\/api$/i, "");

async function request(path, options = {}, requiresAuth = false) {
  if (!API_BASE_URL && !import.meta.env.DEV) {
    throw new Error("The API URL is not configured. Set VITE_API_URL to the backend deployment origin.");
  }

  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...options.headers,
  };
  if (requiresAuth) {
    if (!supabase) {
      throw new Error("Authentication is not configured. Set the Supabase frontend environment variables.");
    }

    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    if (!data.session) throw new Error("Sign in to continue.");
    headers.Authorization = `Bearer ${data.session.access_token}`;
  }

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error("Unable to reach the CampusConnect API. Check that the backend is running.");
  }

  if (!response.ok) {
    let message = `Request failed (${response.status}).`;

    try {
      const body = await response.json();
      const detail = body.detail;
      if (typeof detail === "string") {
        message = detail;
      } else if (detail) {
        message = JSON.stringify(detail);
      }
    } catch {
      // Keep the HTTP status message when the response has no JSON body.
    }

    if (response.status === 409 && message === "DUPLICATE_REGISTRATION") {
      message = "You’re already registered for this event.";
    } else if (response.status === 409 && message === "EVENT_FULL") {
      message = "This event is full.";
    }

    throw new Error(message);
  }

  return response.status === 204 ? null : response.json();
}

export function getEvents() {
  return request("/api/events");
}

export function getEvent(eventId) {
  return request(`/api/events/${encodeURIComponent(eventId)}`);
}

export function getMyRegistrations() {
  return request("/api/me/registrations", {}, true);
}

export function registerForEvent(eventId) {
  return request("/api/registrations", {
    method: "POST",
    body: JSON.stringify({ event_id: eventId }),
  }, true);
}
