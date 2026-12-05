import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  isCook: boolean;
  isAdmin: boolean;
  isFaculty: boolean;
  isStudent: boolean;
  hasFacultyPriority: boolean;
  canManageMenu: boolean;
  canManageKitchen: boolean;
  canOrderDelivery: boolean;
  login: (enrollment: string, password: string, role?: UserRole) => Promise<void>;
  register: (data: { name: string; enrollment: string; password: string; role: UserRole; email?: string }) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('cb_auth_token'));
  const [loading, setLoading] = useState<boolean>(true);

  const refreshUser = async () => {
    try {
      const storedToken = localStorage.getItem('cb_auth_token');
      if (!storedToken) {
        setUser(null);
        setLoading(false);
        return;
      }
      const data = await api.auth.getCurrentUser();
      setUser(data.user);
    } catch {
      localStorage.removeItem('cb_auth_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (enrollment: string, password: string, role?: UserRole) => {
    const res = await api.auth.login({ enrollment, password, role });
    localStorage.setItem('cb_auth_token', res.token);
    setToken(res.token);
    setUser(res.user);
  };

  const register = async (data: {
    name: string;
    enrollment: string;
    password: string;
    role: UserRole;
    email?: string;
  }) => {
    const res = await api.auth.register(data);
    localStorage.setItem('cb_auth_token', res.token);
    setToken(res.token);
    setUser(res.user);
  };

  const logout = () => {
    localStorage.removeItem('cb_auth_token');
    setToken(null);
    setUser(null);
  };

  const isCook = user?.role === 'Cook';
  const isAdmin = user?.role === 'Admin';
  const isFaculty = user?.role === 'Faculty';
  const isStudent = user?.role === 'Student';
  const hasFacultyPriority = isFaculty;
  const canManageMenu = isCook || isAdmin;
  const canManageKitchen = isCook || isAdmin;
  const canOrderDelivery = isFaculty || isAdmin;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isCook,
        isAdmin,
        isFaculty,
        isStudent,
        hasFacultyPriority,
        canManageMenu,
        canManageKitchen,
        canOrderDelivery,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
