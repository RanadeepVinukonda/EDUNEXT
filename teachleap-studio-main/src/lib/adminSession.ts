export const ADMIN_SESSION_KEY = "admin_session";

export function setAdminSession(active: boolean) {
  if (active) {
    localStorage.setItem(ADMIN_SESSION_KEY, "true");
  } else {
    localStorage.removeItem(ADMIN_SESSION_KEY);
  }
}

export function isAdminSessionActive() {
  return localStorage.getItem(ADMIN_SESSION_KEY) === "true";
}

export function clearAdminSession() {
  localStorage.removeItem(ADMIN_SESSION_KEY);
}
