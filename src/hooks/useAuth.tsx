import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';
import { AppSession } from '@/types';
import { provider } from '@/services/provider';

interface AuthContextValue {
  session: AppSession | null;
  user: AppSession['user'] | null;
  isLoading: boolean;
  isMockMode: boolean;
  signIn(email: string, password: string): Promise<void>;
  signUp(email: string, password: string, orgName: string): Promise<void>;
  signInDemo(): Promise<void>;
  signOut(): Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<AppSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const restored = await provider.restoreSession();
        if (mounted) setSession(restored);
      } catch (e) {
        console.warn('Failed to restore session', e);
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const s = await provider.signIn(email, password);
    setSession(s);
  }, []);

  const signUp = useCallback(async (email: string, password: string, orgName: string) => {
    const s = await provider.signUp(email, password, orgName);
    setSession(s);
  }, []);

  const signInDemo = useCallback(async () => {
    const s = await provider.signInDemo();
    setSession(s);
  }, []);

  const signOut = useCallback(async () => {
    await provider.signOut();
    setSession(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      isLoading,
      isMockMode: provider.mode === 'mock',
      signIn,
      signUp,
      signInDemo,
      signOut,
    }),
    [session, isLoading, signIn, signUp, signInDemo, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>');
  return ctx;
}