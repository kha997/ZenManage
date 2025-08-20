import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { login as apiLogin, register as apiRegister, getCurrentUser } from '@/api/auth';
import { User } from '@/types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, role?: string) => Promise<void>;
  logout: () => void;
  getCurrentUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  console.log('=== AUTH CONTEXT PROVIDER RENDER ===');
  console.log('Current user state:', user);
  console.log('Loading state:', loading);

  useEffect(() => {
    console.log('=== AUTH CONTEXT USEEFFECT ===');
    console.log('Checking for existing authentication...');
    
    const token = localStorage.getItem('accessToken');
    console.log('Access token exists:', !!token);
    console.log('Token length:', token?.length || 0);
    
    if (token) {
      console.log('Token found, getting current user...');
      getCurrentUserData();
    } else {
      console.log('No token found, setting loading to false');
      setLoading(false);
    }
  }, []);

  const getCurrentUserData = async () => {
    try {
      console.log('=== AUTH CONTEXT: GET CURRENT USER START ===');
      const userData = await getCurrentUser();
      console.log('✅ Current user data received:', userData);
      setUser(userData.user);
    } catch (error) {
      console.error('❌ Failed to get current user:', error);
      console.error('Clearing tokens and user state');
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      setUser(null);
    } finally {
      setLoading(false);
      console.log('Auth context loading set to false');
    }
  };

  const login = async (email: string, password: string) => {
    try {
      console.log('=== AUTH CONTEXT LOGIN START ===');
      console.log('Login email:', email);
      console.log('Password provided:', !!password);
      console.log('Password length:', password.length);

      const response = await apiLogin(email, password);
      console.log('✅ API login response received');
      console.log('Response keys:', Object.keys(response));
      console.log('Access token exists in response:', !!response.accessToken);
      console.log('Refresh token exists in response:', !!response.refreshToken);
      console.log('User data exists in response:', !!response.user);

      if (response.accessToken) {
        console.log('💾 Storing access token in localStorage');
        localStorage.setItem('accessToken', response.accessToken);
      }

      if (response.refreshToken) {
        console.log('💾 Storing refresh token in localStorage');
        localStorage.setItem('refreshToken', response.refreshToken);
      }

      if (response.user) {
        console.log('👤 Setting user data in state:', response.user);
        setUser(response.user);
      } else {
        console.log('⚠️ No user data in response, fetching current user...');
        await getCurrentUserData();
      }

      console.log('✅ Login process completed successfully');
    } catch (error) {
      console.error('❌ Auth context login failed:', error);
      console.error('Error type:', typeof error);
      console.error('Error message:', error instanceof Error ? error.message : String(error));
      throw error;
    }
  };

  const register = async (name: string, email: string, password: string, role?: string) => {
    try {
      console.log('=== AUTH CONTEXT REGISTER START ===');
      console.log('Register data:', { name, email, role, passwordLength: password.length });

      const response = await apiRegister(name, email, password, role);
      console.log('✅ API register response received');
      console.log('Response keys:', Object.keys(response));

      if (response.accessToken) {
        console.log('💾 Storing access token from registration');
        localStorage.setItem('accessToken', response.accessToken);
      }

      if (response.user) {
        console.log('👤 Setting user data from registration:', response.user);
        setUser(response.user);
      } else {
        console.log('⚠️ No user data in registration response, fetching current user...');
        await getCurrentUserData();
      }

      console.log('✅ Registration process completed successfully');
    } catch (error) {
      console.error('❌ Auth context register failed:', error);
      throw error;
    }
  };

  const logout = () => {
    console.log('=== AUTH CONTEXT LOGOUT ===');
    console.log('Clearing tokens and user state');
    
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setUser(null);
    
    console.log('✅ Logout completed');
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    getCurrentUser: getCurrentUserData,
  };

  console.log('=== AUTH CONTEXT PROVIDER VALUE ===');
  console.log('Providing context value:', {
    hasUser: !!user,
    userEmail: user?.email,
    userRole: user?.role,
    loading
  });

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}