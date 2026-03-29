import * as React from "react";
import { createContext, useContext, useEffect, useState } from "react";
import { useLocation } from "wouter";
import { UserProfile, useGetMe } from "@workspace/api-client-react";

interface AuthContextType {
  token: string | null;
  setToken: (token: string | null) => void;
  user: UserProfile | null;
  isLoading: boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setTokenState] = useState<string | null>(() => localStorage.getItem('campus_auth_token'));
  const [, setLocation] = useLocation();

  const setToken = (newToken: string | null) => {
    if (newToken) {
      localStorage.setItem('campus_auth_token', newToken);
    } else {
      localStorage.removeItem('campus_auth_token');
    }
    setTokenState(newToken);
  };

  const logout = () => {
    setToken(null);
    setLocation('/');
  };

  // We only fetch the user profile if there is a token.
  // The global fetch interceptor attached in main.tsx will automatically append it.
  const { data: user, isLoading, isError } = useGetMe({
    query: {
      enabled: !!token,
      retry: false,
    }
  });

  useEffect(() => {
    if (isError) {
      logout();
    }
  }, [isError]);

  return (
    <AuthContext.Provider value={{ 
      token, 
      setToken, 
      user: user || null, 
      isLoading: !!token && isLoading, 
      logout 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
