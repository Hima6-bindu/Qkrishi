import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authApi } from '../services/api';
import type { User } from '../types';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  signIn: (identifier: string, password: string) => Promise<User>;
  signUp: (data: { email: string; username: string; full_name: string; password: string }) => Promise<User>;
  demoSignIn: () => Promise<User>;
  signOut: () => void;
  updateUserPlan: (plan: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('is_authenticated') === 'true';
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Initialize auth state from localStorage on load
  useEffect(() => {
    const isAuth = localStorage.getItem('is_authenticated') === 'true';
    const email = localStorage.getItem('user_email');
    const name = localStorage.getItem('user_name') || '';
    const plan = localStorage.getItem('subscription_plan') || 'free';
    const id = Number(localStorage.getItem('user_id') || '0');

    if (isAuth && email) {
      setUser({
        id,
        email,
        username: email.split('@')[0],
        full_name: name,
        subscription_plan: plan,
      });
      setIsAuthenticated(true);
      
      // Optionally fetch latest user details in background
      authApi.getCurrentUser(email)
        .then((latestUser) => {
          if (latestUser) {
            setUser(latestUser);
            localStorage.setItem('subscription_plan', latestUser.subscription_plan || 'free');
          }
        })
        .catch(() => {
          // If token/user check fails, keep cached session for offline/demo resilience
        });
    } else {
      setIsAuthenticated(false);
      setUser(null);
    }
    setIsLoading(false);
  }, []);

  const persistUserSession = (userData: User) => {
    localStorage.setItem('is_authenticated', 'true');
    localStorage.setItem('user_email', userData.email);
    localStorage.setItem('user_name', userData.full_name || userData.username);
    localStorage.setItem('subscription_plan', userData.subscription_plan || 'free');
    localStorage.setItem('user_id', String(userData.id));
    setUser(userData);
    setIsAuthenticated(true);
  };

  const signIn = async (identifier: string, password: string): Promise<User> => {
    setIsLoading(true);
    try {
      const userData = await authApi.signIn({
        email: identifier.trim(),
        password: password.trim(),
      });
      persistUserSession(userData);
      return userData;
    } finally {
      setIsLoading(false);
    }
  };

  const signUp = async (data: { email: string; username: string; full_name: string; password: string }): Promise<User> => {
    setIsLoading(true);
    try {
      const userData = await authApi.signUp({
        email: data.email.trim(),
        username: data.username.trim(),
        full_name: data.full_name.trim(),
        password: data.password.trim(),
      });
      persistUserSession(userData);
      return userData;
    } finally {
      setIsLoading(false);
    }
  };

  const demoSignIn = async (): Promise<User> => {
    setIsLoading(true);
    try {
      // Attempt sign in with the pre-seeded demo user
      try {
        const userData = await authApi.signIn({
          email: 'demo@qkrishi.com',
          password: 'password123',
        });
        persistUserSession(userData);
        return userData;
      } catch {
        // If not yet registered, register on the fly
        const userData = await authApi.signUp({
          email: 'demo@qkrishi.com',
          username: 'demouser',
          full_name: 'Quantum Explorer (Demo)',
          password: 'password123',
        });
        persistUserSession(userData);
        return userData;
      }
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = () => {
    localStorage.removeItem('is_authenticated');
    localStorage.removeItem('user_email');
    localStorage.removeItem('user_name');
    localStorage.removeItem('subscription_plan');
    localStorage.removeItem('user_id');
    setUser(null);
    setIsAuthenticated(false);
  };

  const updateUserPlan = (plan: string) => {
    localStorage.setItem('subscription_plan', plan);
    setUser((prev) => prev ? { ...prev, subscription_plan: plan } : null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        signIn,
        signUp,
        demoSignIn,
        signOut,
        updateUserPlan,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
