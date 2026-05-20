import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { loadGoogleApiCache, clearGoogleApiCache, type GoogleProfile } from '../services/googleApi';

interface AuthContextType {
  googleUser: GoogleProfile | null;
  isSignedIn: boolean;
  setGoogleUser: (user: GoogleProfile | null) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  googleUser: null,
  isSignedIn: false,
  setGoogleUser: () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [googleUser, setGoogleUser] = useState<GoogleProfile | null>(null);

  // Carrega do cache ao inicializar
  useEffect(() => {
    const cache = loadGoogleApiCache();
    if (cache?.user) {
      setGoogleUser(cache.user);
    }
  }, []);

  const logout = () => {
    try {
      clearGoogleApiCache();
    } catch {
      // ignore
    }
    setGoogleUser(null);
    window.location.reload();
  };

  return (
    <AuthContext.Provider
      value={{
        googleUser,
        isSignedIn: !!googleUser,
        setGoogleUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
