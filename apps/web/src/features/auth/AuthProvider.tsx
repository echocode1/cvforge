'use client';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ApiRequestError, authService } from '@cvforge/api-client';
import type { AuthResponse, AuthUser, LoginInput, SignUpInput } from '@cvforge/types';
import { ROUTES } from '@/lib/routes';
import { clearToken, getToken, setToken } from '@/lib/token';

type Status = 'loading' | 'authenticated' | 'anonymous' | 'unreachable';
interface AuthState {
  user: AuthUser | null;
  status: Status;
  login: (input: LoginInput) => Promise<void>;
  signUp: (input: SignUpInput) => Promise<void>;
  /** Replace the signed-in user (after a profile change). */
  updateUser: (user: AuthUser) => void;
  /** Sign out and send the visitor to `to` (defaults to the sign-in page). */
  logout: (to?: string) => void;
  /** Where signed-out visitors are sent from protected pages. */
  exitTo: string;
  retry: () => void;
}
const AuthContext = createContext<AuthState | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<Status>('loading');
  const [attempt, setAttempt] = useState(0);
  const [exitTo, setExitTo] = useState<string>(ROUTES.signIn);
  useEffect(() => {
    if (!getToken()) {
      setStatus('anonymous');
      return;
    }
    let cancelled = false;
    setStatus('loading');
    authService
      .me()
      .then((me) => {
        if (!cancelled) {
          setUser(me);
          setStatus('authenticated');
        }
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        if (error instanceof ApiRequestError && error.statusCode === 401) {
          clearToken();
          setStatus('anonymous');
        } else setStatus('unreachable');
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);
  const complete = useCallback(
    (response: AuthResponse) => {
      setToken(response.token);
      queryClient.clear();
      setUser(response.user);
      setStatus('authenticated');
    },
    [queryClient],
  );
  const login = useCallback(
    async (input: LoginInput) => complete(await authService.login(input)),
    [complete],
  );
  const signUp = useCallback(
    async (input: SignUpInput) => complete(await authService.signUp(input)),
    [complete],
  );
  const logout = useCallback(
    (to?: string) => {
      clearToken();
      queryClient.clear();
      setUser(null);
      setExitTo(to ?? ROUTES.signIn);
      setStatus('anonymous');
    },
    [queryClient],
  );
  const updateUser = useCallback((next: AuthUser) => setUser(next), []);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  const value = useMemo(
    () => ({ user, status, login, signUp, updateUser, logout, exitTo, retry }),
    [user, status, login, signUp, updateUser, logout, exitTo, retry],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
