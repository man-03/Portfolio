const AUTH_EXPIRED_KEY = "dossier.auth-expired";

export function markSessionExpired() {
  try {
    sessionStorage.setItem(AUTH_EXPIRED_KEY, "1");
  } catch {
    // ignore
  }
}

export function consumeSessionExpiredFlash() {
  try {
    const value = sessionStorage.getItem(AUTH_EXPIRED_KEY);
    if (value) sessionStorage.removeItem(AUTH_EXPIRED_KEY);
    return value === "1";
  } catch {
    return false;
  }
}
