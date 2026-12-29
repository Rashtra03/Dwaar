// Storage can be blocked (private mode, strict settings), so every access is guarded.
const KEY = 'dwaar.session';

export function readSession() {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export function writeSession(session) {
  try {
    if (session) localStorage.setItem(KEY, JSON.stringify(session));
    else localStorage.removeItem(KEY);
  } catch {
    // The login then lasts only until the page is closed.
  }
}
