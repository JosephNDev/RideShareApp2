import { useState, useEffect } from 'react';
import api, { setAccessToken, clearAccessToken, getAccessToken } from '@/lib/api';
import { initializeSocket, disconnectSocket } from '@/lib/socket';
import type { User } from '@shared/schema';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false
  });

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = getAccessToken();
    
    if (!token) {
      setAuthState({ user: null, isLoading: false, isAuthenticated: false });
      return;
    }

    try {
      const { data } = await api.get('/auth/me');
      setAuthState({
        user: data.user,
        isLoading: false,
        isAuthenticated: true
      });
      initializeSocket();
    } catch (error) {
      console.error('Auth check failed:', error);
      clearAccessToken();
      setAuthState({ user: null, isLoading: false, isAuthenticated: false });
    }
  };

  const login = async (email: string, password: string) => {
    const { data } = await api.post('/auth/login', { email, password });
    setAccessToken(data.accessToken);
    setAuthState({
      user: data.user,
      isLoading: false,
      isAuthenticated: true
    });
    initializeSocket();
    return data.user;
  };

  const register = async (name: string, email: string, password: string, role = 'RIDER') => {
    const { data } = await api.post('/auth/register', { name, email, password, role });
    setAccessToken(data.accessToken);
    setAuthState({
      user: data.user,
      isLoading: false,
      isAuthenticated: true
    });
    initializeSocket();
    return data.user;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    }
    clearAccessToken();
    disconnectSocket();
    setAuthState({ user: null, isLoading: false, isAuthenticated: false });
  };

  return {
    ...authState,
    login,
    register,
    logout
  };
}
