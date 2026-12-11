import { createContext, useContext, useMemo, useState, ReactNode } from 'react';
import { request } from '../lib/api';
import type { User } from '../types';
type AuthResponse = { user: User; token: string };
type AuthValue = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  updateUser: (user: User) => void;
  logout: () => void;
};
const AuthContext = createContext<AuthValue | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const value = localStorage.getItem('evently_user');
    return value ? JSON.parse(value) : null;
  });
  const [loading] = useState(false);
  const save = (data: AuthResponse) => {
    localStorage.setItem('evently_token', data.token);
    localStorage.setItem('evently_user', JSON.stringify(data.user));
    setUser(data.user);
  };
  const updateUser = (nextUser: User) => {
    localStorage.setItem('evently_user', JSON.stringify(nextUser));
    setUser(nextUser);
  };
  const value = useMemo<AuthValue>(() => ({
    user,
    loading,
    login: async (email, password) => save(await request<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })),
    register: async (name, email, password) => save(await request<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) })),
    updateUser,
    logout: () => {
      localStorage.removeItem('evently_token');
      localStorage.removeItem('evently_user');
      setUser(null);
    },
  }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
};
