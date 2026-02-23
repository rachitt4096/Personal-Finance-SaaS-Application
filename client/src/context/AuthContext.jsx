import { createContext, useContext, useMemo, useState } from 'react';
import { apiClient } from '../api/client';

const AuthContext = createContext(null);

const TOKEN_KEY = 'finance_access_token';

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null);

  const login = async ({ email, password }) => {
    const payload = await apiClient.login({ email, password });
    localStorage.setItem(TOKEN_KEY, payload.tokens.accessToken);
    setToken(payload.tokens.accessToken);
    setUser(payload.user);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({
      token,
      user,
      setUser,
      login,
      logout,
      isAuthenticated: Boolean(token)
    }),
    [token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
