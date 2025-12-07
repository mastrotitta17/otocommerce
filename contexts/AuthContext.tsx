'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // TODO: Replace with Supabase Auth - Check for existing session
    const storedUser = localStorage.getItem('otocommerce_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    // TODO: Replace fake auth with Supabase Auth
    setIsLoading(true);

    await new Promise(resolve => setTimeout(resolve, 500));

    const mockUser = {
      id: '1',
      name: email.split('@')[0],
      email,
    };

    setUser(mockUser);
    localStorage.setItem('otocommerce_user', JSON.stringify(mockUser));
    setIsLoading(false);
  };

  const register = async (name: string, email: string, password: string) => {
    // TODO: Replace fake auth with Supabase Auth
    setIsLoading(true);

    await new Promise(resolve => setTimeout(resolve, 500));

    const mockUser = {
      id: '1',
      name,
      email,
    };

    setUser(mockUser);
    localStorage.setItem('otocommerce_user', JSON.stringify(mockUser));
    setIsLoading(false);
  };

  const logout = () => {
    // TODO: Replace with Supabase Auth signOut
    setUser(null);
    localStorage.removeItem('otocommerce_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
