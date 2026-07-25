'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { getMe, type AdminUser } from '@/lib/admin/auth';

interface AuthState {
  user: AdminUser | null;
  loading: boolean;
  refresh: () => Promise<void>;
  setUser: (u: AdminUser | null) => void;
}

const AuthContext = createContext<AuthState>({
  user: null,
  loading: true,
  refresh: async () => undefined,
  setUser: () => undefined,
});

export function useAuth(): AuthState {
  return useContext(AuthContext);
}

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 30_000 } },
});

export function AdminProviders({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    try {
      setUser(await getMe());
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthContext.Provider value={{ user, loading, refresh, setUser }}>{children}</AuthContext.Provider>
    </QueryClientProvider>
  );
}
