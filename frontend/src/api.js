// Base URL of the Django backend. CORS on the backend (core/settings.py)
// is configured to allow requests from http://localhost:5173 only, so if
// you change the dev port you'll need to update CORS_ALLOWED_ORIGINS too.
const API_BASE_URL = "http://127.0.0.1:8000/api";

// Django REST Framework returns validation errors as an object keyed by
// field name, e.g. { "username": ["A user with that username already exists."] }.
// This flattens that into one readable line.
function flattenErrors(errorBody) {
  if (!errorBody || typeof errorBody !== "object") {
    return "Something went wrong. Please try again.";
  }
  if (errorBody.error) return errorBody.error;
  if (errorBody.message && Object.keys(errorBody).length === 1) {
    return errorBody.message;
  }
  const parts = [];
  for (const [field, value] of Object.entries(errorBody)) {
    const text = Array.isArray(value) ? value.join(" ") : String(value);
    parts.push(field === "non_field_errors" ? text : `${field}: ${text}`);
  }
  return parts.join(" ") || "Something went wrong. Please try again.";
}

async function request(path, { method = "GET", body } = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (networkError) {
    throw new Error(
      "Can't reach the clinic server. Make sure the Django backend is running on http://127.0.0.1:8000."
    );
  }

  let data = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    throw new Error(flattenErrors(data));
  }

  return data;
}

export function registerUser({ username, email, password }) {
  return request("/register/", {
    method: "POST",
    body: { username, email, password },
  });
}

export function loginUser({ username, password }) {
  return request("/login/", {
    method: "POST",
    body: { username, password },
  });
}

export function fetchDoctors() {
  return request("/doctors/");
}

export function fetchAppointments(userId) {
  return request(`/appointments/?user_id=${encodeURIComponent(userId)}`);
}

export function bookAppointment({ patient, doctor, appointment_date, appointment_time }) {
  return request("/appointments/", {
    method: "POST",
    body: { patient, doctor, appointment_date, appointment_time },
  });
}
