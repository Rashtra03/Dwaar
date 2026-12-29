import { createContext, useCallback, useContext, useState } from 'react';
import { api } from './api.js';
import { readSession, writeSession } from './session.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);

  const save = useCallback((next) => {
    writeSession(next);
    setSession(next);
  }, []);

  // Calls the API as the logged-in organizer, and logs out if the session has expired.
  const authApi = useCallback(
    async (path, options) => {
      try {
        return await api(path, { ...options, token: session?.token });
      } catch (error) {
        if (error.status === 401) save(null);
        throw error;
      }
    },
    [session, save]
  );

  return (
    <AuthContext.Provider value={{ user: session?.user ?? null, save, authApi }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
