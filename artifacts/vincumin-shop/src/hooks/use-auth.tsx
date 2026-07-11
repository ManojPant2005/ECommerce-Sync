import React, { createContext, useContext } from 'react';
import { useGetMe } from '@workspace/api-client-react';
import type { User } from '@workspace/api-client-react';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAdmin: boolean;
  isCustomer: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  isAdmin: false,
  isCustomer: false,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data: user, isLoading, isError } = useGetMe({ 
    query: { 
      retry: false,
      staleTime: 5 * 60 * 1000 // 5 minutes
    } 
  });

  const validUser = isError ? null : user ?? null;
  const isAdmin = validUser?.permissions === 1;
  const isCustomer = validUser?.permissions === 2;

  return (
    <AuthContext.Provider value={{ user: validUser, isLoading, isAdmin, isCustomer }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
