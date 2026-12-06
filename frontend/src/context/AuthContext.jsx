import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const setAuthHeader = (tok) => {
    if (tok) api.defaults.headers.common['Authorization'] = `Bearer ${tok}`;
    else delete api.defaults.headers.common['Authorization'];
  };

  const loadUser = useCallback(async (savedToken) => {
    try {
      setAuthHeader(savedToken);
      const res = await api.get('/auth/me');
      setUser(res.data.data.user);
      setToken(savedToken);
    } catch {
      localStorage.removeItem('gramsetu_token');
      setUser(null); setToken(null); setAuthHeader(null);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    const savedToken = localStorage.getItem('gramsetu_token');
    if (savedToken) loadUser(savedToken);
    else setLoading(false);
  }, [loadUser]);

  const login = (userData, tok) => {
    localStorage.setItem('gramsetu_token', tok);
    setAuthHeader(tok);
    setUser(userData); setToken(tok);
  };

  const logout = async () => {
    try { await api.post('/auth/logout'); } catch {}
    localStorage.removeItem('gramsetu_token');
    setAuthHeader(null); setUser(null); setToken(null);
  };

  const updateUser = (userData) => setUser(userData);

  return (
    <AuthContext.Provider value={{ user, token, loading, isAuthenticated: !!user, isAdmin: user?.role === 'admin', isCitizen: user?.role === 'citizen', login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export default AuthContext;

