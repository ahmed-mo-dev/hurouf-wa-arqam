import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { ensureParent, signOut as dbSignOut } from '@/lib/db';
import type { ParentRow } from '@/lib/db';
import { ar } from '@/i18n/ar';

interface AuthContextValue {
  session: Session | null;
  parent: ParentRow | null;
  loading: boolean;
  refreshParent: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  session: null,
  parent: null,
  loading: true,
  refreshParent: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [parent, setParent] = useState<ParentRow | null>(null);
  const [loading, setLoading] = useState(true);

  const loadParent = async (userId: string, email: string | undefined) => {
    try {
      const name = email?.split('@')[0] ?? 'أهل';
      const row = await ensureParent(userId, email ?? '', name);
      setParent(row);
    } catch (e) {
      console.error('ensureParent failed', e);
      setParent(null);
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session?.user) {
        loadParent(
          data.session.user.id,
          data.session.user.email,
        );
      }
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      if (newSession?.user) {
        loadParent(newSession.user.id, newSession.user.email);
      } else {
        setParent(null);
      }
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  const value: AuthContextValue = {
    session,
    parent,
    loading,
    refreshParent: async () => {
      if (session?.user) await loadParent(session.user.id, session.user.email);
    },
    logout: async () => {
      await dbSignOut();
      setSession(null);
      setParent(null);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

export { ar as authStrings };
