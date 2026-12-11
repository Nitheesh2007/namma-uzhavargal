import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { isSecretKeyMisused, isSupabaseConfigured, supabase } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const verifyAdminStatus = useCallback(async (verifiedUser) => {
    if (!supabase || !verifiedUser?.email) {
      setIsAdmin(false);
      return false;
    }

    try {
      const { data, error } = await supabase
        .from('admin_users')
        .select('id')
        .ilike('email', verifiedUser.email)
        .maybeSingle();

      if (error || !data) {
        setIsAdmin(false);
        return false;
      }

      setIsAdmin(true);
      return true;
    } catch {
      setIsAdmin(false);
      return false;
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return undefined;
    }

    let isMounted = true;

    async function syncAuthenticatedState(nextSession) {
      try {
        if (!nextSession) {
          if (!isMounted) return;
          setSession(null);
          setUser(null);
          setIsAdmin(false);
          return;
        }

        // Validate the JWT against Supabase Auth server instead of trusting localStorage alone
        const {
          data: { user: verifiedUser },
          error: userError,
        } = await supabase.auth.getUser();

        if (!isMounted) return;

        if (userError || !verifiedUser) {
          await supabase.auth.signOut();
          if (!isMounted) return;
          setSession(null);
          setUser(null);
          setIsAdmin(false);
          return;
        }

        setSession(nextSession);
        setUser(verifiedUser);
        await verifyAdminStatus(verifiedUser);
      } catch {
        if (!isMounted) return;
        setSession(null);
        setUser(null);
        setIsAdmin(false);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    supabase.auth
      .getSession()
      .then(({ data: { session: initialSession } }) => {
        syncAuthenticatedState(initialSession);
      })
      .catch(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!isMounted) return;
      if (nextSession) {
        setLoading(true);
      }
      syncAuthenticatedState(nextSession);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [verifyAdminStatus]);

  const signIn = async (email, password) => {
    if (!supabase) {
      throw new Error(isSecretKeyMisused ? 'INVALID_API_KEY' : 'SUPABASE_NOT_CONFIGURED');
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      throw error;
    }

    const authorized = await verifyAdminStatus(data.user);
    if (!authorized) {
      await supabase.auth.signOut();
      setSession(null);
      setUser(null);
      setIsAdmin(false);
      throw new Error('UNAUTHORIZED_ADMIN');
    }

    setSession(data.session);
    setUser(data.user);
    return data.session;
  };

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setUser(null);
    setIsAdmin(false);
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        isAdmin,
        loading,
        isConfigured: isSupabaseConfigured,
        isSecretKeyMisused,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
