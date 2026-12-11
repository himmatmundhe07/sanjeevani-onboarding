import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { authApi } from '@/api/auth.api';
import { connectSocket, disconnectSocket } from '@/api/socketClient';

export type UserRole = 'patient' | 'hospital_admin' | 'admin';

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  phone?: string;
  phoneVerified?: boolean;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    const token = localStorage.getItem('sanjeevani_access_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await authApi.me();
      const loadedUser = res?.data?.user ?? null;
      setUser(loadedUser);
      if (loadedUser?.id) {
        connectSocket(loadedUser.id);
      }
    } catch {
      localStorage.removeItem('sanjeevani_access_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
    return () => disconnectSocket();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await authApi.login({ email, password });
    const accessToken = res?.data?.accessToken;
    const loggedInUser = res?.data?.user;
    if (accessToken) {
      localStorage.setItem('sanjeevani_access_token', accessToken);
    }
    setUser(loggedInUser);
    if (loggedInUser?.id) {
      connectSocket(loggedInUser.id);
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } finally {
      localStorage.removeItem('sanjeevani_access_token');
      disconnectSocket();
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
