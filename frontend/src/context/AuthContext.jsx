import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi, userApi } from '../api/services';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('studymate_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('studymate_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('studymate_token')));

  const clearSession = useCallback(() => {
    localStorage.removeItem('studymate_token');
    localStorage.removeItem('studymate_user');
    setToken(null);
    setUser(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!localStorage.getItem('studymate_token')) {
      setLoading(false);
      return null;
    }
    try {
      const profile = await userApi.getProfile();
      setUser(profile);
      localStorage.setItem('studymate_user', JSON.stringify(profile));
      return profile;
    } catch {
      clearSession();
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  useEffect(() => {
    const handleUnauthorized = () => clearSession();
    window.addEventListener('studymate:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('studymate:unauthorized', handleUnauthorized);
  }, [clearSession]);

  const login = async (credentials) => {
    const data = await authApi.login(credentials);
    localStorage.setItem('studymate_token', data.token);
    localStorage.setItem('studymate_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const data = await authApi.register(payload);
    localStorage.setItem('studymate_token', data.token);
    localStorage.setItem('studymate_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      if (token) await authApi.logout();
    } catch {
      // Stateless JWT logout proceeds client-side regardless.
    } finally {
      clearSession();
    }
  };

  const updateUser = (updated) => {
    setUser(updated);
    localStorage.setItem('studymate_user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        login,
        register,
        logout,
        updateUser,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
