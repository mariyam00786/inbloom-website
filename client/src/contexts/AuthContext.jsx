import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios.js';

const AuthContext = createContext(null);

const parseJwtPayload = (token) => {
  try {
    const base64 = token.split('.')[1];
    return JSON.parse(atob(base64.replace(/-/g, '+').replace(/_/g, '/')));
  } catch {
    return null;
  }
};

const isTokenExpired = (token) => {
  const payload = parseJwtPayload(token);
  if (!payload?.exp) return false;
  return Date.now() >= payload.exp * 1000;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(
    () => localStorage.getItem('accessToken') || null,
  );
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const setSession = useCallback((nextAccessToken, refreshToken, userProfile) => {
    if (nextAccessToken) {
      localStorage.setItem('accessToken', nextAccessToken);
      setAccessToken(nextAccessToken);
    }
    if (refreshToken) {
      localStorage.setItem('refreshToken', refreshToken);
    }
    if (userProfile) {
      localStorage.setItem('user', JSON.stringify(userProfile));
      setUser(userProfile);
    }
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    setAccessToken(null);
    setUser(null);
  }, []);

  const fetchUserProfile = useCallback(async () => {
    const response = await api.get('/users/me');
    setUser(response.data);
    localStorage.setItem('user', JSON.stringify(response.data));
    return response.data;
  }, []);

  const tryRefreshToken = useCallback(async () => {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) {
      throw new Error('No refresh token');
    }
    const response = await api.post('/auth/refresh', { refreshToken });
    const { accessToken: newAccessToken } = response.data;
    setSession(newAccessToken, null, null);
    return newAccessToken;
  }, [setSession]);

  const handleOAuthCallback = useCallback(async () => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('accessToken');
    const refresh = params.get('refreshToken');

    if (!token || !refresh) return false;

    setSession(token, refresh, null);
    await fetchUserProfile();
    navigate(window.location.pathname, { replace: true });
    navigate('/profile');
    return true;
  }, [fetchUserProfile, navigate, setSession]);

  useEffect(() => {
    const initializeAuth = async () => {
      const params = new URLSearchParams(window.location.search);
      if (params.has('accessToken') && params.has('refreshToken')) {
        await handleOAuthCallback();
        setLoading(false);
        return;
      }

      const storedAccess = localStorage.getItem('accessToken');
      const storedRefresh = localStorage.getItem('refreshToken');
      const savedUser = localStorage.getItem('user');

      if (!storedAccess) {
        setLoading(false);
        return;
      }

      if (savedUser) {
        try {
          setUser(JSON.parse(savedUser));
        } catch {
          localStorage.removeItem('user');
        }
      }

      setAccessToken(storedAccess);

      if (isTokenExpired(storedAccess)) {
        if (storedRefresh) {
          try {
            await tryRefreshToken();
          } catch {
            clearSession();
            setLoading(false);
            return;
          }
        } else {
          clearSession();
          setLoading(false);
          return;
        }
      }

      try {
        await fetchUserProfile();
      } catch {
        clearSession();
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();

    const handleAuthFailure = () => {
      clearSession();
      navigate('/login');
    };

    window.addEventListener('auth_failure', handleAuthFailure);
    return () => window.removeEventListener('auth_failure', handleAuthFailure);
  }, [
    clearSession,
    fetchUserProfile,
    handleOAuthCallback,
    navigate,
    tryRefreshToken,
  ]);

  const login = async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    const { accessToken: token, refreshToken, user: profile } = response.data;
    setSession(token, refreshToken, profile);
    return profile;
  };

  const register = async (name, email, password) => {
    const response = await api.post('/auth/register', { name, email, password });
    const { accessToken: token, refreshToken, user: profile } = response.data;
    setSession(token, refreshToken, profile);
    return profile;
  };

  const logout = () => {
    clearSession();
    navigate('/login');
  };

  const updateProfile = async (updateData) => {
    const response = await api.patch('/users/me', updateData);
    setUser(response.data);
    localStorage.setItem('user', JSON.stringify(response.data));
    return response.data;
  };

  const updateUser = updateProfile;

  const updateAvatar = async (formData) => {
    const response = await api.post('/users/me/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    setUser(response.data);
    localStorage.setItem('user', JSON.stringify(response.data));
    return response.data;
  };

  const isAdmin =
    !!user && (user.role === 'admin' || user.role === 'Admin');

  const value = {
    user,
    accessToken,
    loading,
    isAuthenticated: !!user && !!accessToken,
    isAdmin,
    login,
    register,
    logout,
    updateProfile,
    updateUser,
    updateAvatar,
    refreshUser: fetchUserProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
