import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { auth, authFetch, logOut, signInWithGoogle } from '../lib/firebase.ts';
import type { UserAccount } from '../types.ts';

interface AuthContextValue {
  firebaseUser: FirebaseUser | null;
  profile: UserAccount | null;
  loading: boolean;
  authError: string | null;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserAccount | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadProfile = useCallback(async (user: FirebaseUser | null) => {
    if (!user) {
      setProfile(null);
      setAuthError(null);
      return;
    }
    try {
      const res = await authFetch('/api/auth/me');
      if (!res.ok) {
        const body = await res.json().catch(() => ({ error: 'Unable to verify account.' }));
        setAuthError(body.error || 'Unable to verify account.');
        setProfile(null);
        return;
      }
      const data = await res.json();
      setProfile(data.user ?? null);
      setAuthError(null);
    } catch {
      setAuthError('Could not connect to authentication service.');
      setProfile(null);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      await loadProfile(user);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [loadProfile]);

  const signIn = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Sign-in was cancelled or blocked.';
      setAuthError(
        msg.includes('popup-closed')
          ? 'Sign-in window was closed before finishing.'
          : 'Sign-in failed. Please try again.',
      );
    }
  }, []);

  const signOut = useCallback(async () => {
    await logOut();
    setProfile(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    await loadProfile(auth.currentUser);
  }, [loadProfile]);

  return (
    <AuthContext.Provider
      value={{ firebaseUser, profile, loading, authError, signIn, signOut, refreshProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
