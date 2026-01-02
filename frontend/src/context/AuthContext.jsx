// AuthContext.jsx - Holds user and access token; provides login/logout
import React, { createContext, useContext, useMemo, useState, useEffect } from 'react';
import api, { setAuthStore } from '../utils/api.js';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const navigate = useNavigate();

  const logout = () => {
    setToken(null);
    setUser(null);
    api.post('/auth/logout').catch(() => {});
    navigate('/login');
  };

  setAuthStore({ getToken: () => token, setToken: (t) => setToken(t), logout });

  async function login(email, password) {
    const { data } = await api.post('/auth/login', { email, password });
    setToken(data.accessToken);
    setUser(data.user);
    navigate('/dashboard');
  }

  async function register(payload) {
    const { data } = await api.post('/auth/register', payload);
    setToken(data.accessToken);
    setUser(data.user);
    navigate('/dashboard');
  }

  // Attempt silent refresh on first mount to persist session across reloads
  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        const { data } = await api.post('/auth/refresh');
        if (!cancelled) {
          setToken(data.accessToken);
          setUser(data.user);
        }
      } catch (e) {
        // ignore - user not logged in or refresh failed
      } finally {
        if (!cancelled) setInitializing(false);
      }
    }
    init();
    return () => { cancelled = true; };
  }, []);

  const value = useMemo(() => ({ token, user, initializing, setToken, setUser, login, register, logout }), [token, user, initializing]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() { return useContext(AuthContext); }
