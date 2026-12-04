import { useCallback, useEffect, useState } from "react";
import { AuthContext } from "./authContextObject";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [profileError, setProfileError] = useState("");
  const [loading, setLoading] = useState(isSupabaseConfigured);

  const loadProfile = useCallback(async (userId) => {
    if (!supabase || !userId) {
      setProfile(null);
      setProfileError("");
      return null;
    }

    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, email, full_name, roll_number, role")
        .eq("id", userId)
        .maybeSingle();

      if (error) {
        console.warn("Profile lookup skipped:", error.message);
        setProfile(null);
        setProfileError(error.message);
        return null;
      }

      setProfile(data ?? null);
      setProfileError("");
      return data ?? null;
    } catch (err) {
      console.warn("Profile lookup error:", err);
      setProfile(null);
      setProfileError(err?.message || "Failed to load profile");
      return null;
    }
  }, []);

  useEffect(() => {
    if (!supabase) {
      return undefined;
    }

    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        const currentSession = data?.session ?? null;
        setSession(currentSession);
        setUser(currentSession?.user ?? null);
        if (currentSession?.user?.id) {
          loadProfile(currentSession.user.id);
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession ?? null);
      setUser(nextSession?.user ?? null);
      if (nextSession?.user?.id) {
        loadProfile(nextSession.user.id);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadProfile]);

  const signIn = async (email, password) => {
    if (!supabase) {
      throw new Error("Supabase is not configured.");
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data;
  };

  const signUp = async ({ email, password, fullName, rollNumber }) => {
    if (!supabase) {
      throw new Error("Supabase is not configured.");
    }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          roll_number: rollNumber,
        },
      },
    });
    if (error) throw error;
    return data;
  };

  const signOut = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setProfile(null);
  };

  const isStaff = profile?.role === "admin" || profile?.role === "lead";

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        profileError,
        loading,
        isStaff,
        isConfigured: isSupabaseConfigured,
        signIn,
        signUp,
        signOut,
        refreshProfile: () => loadProfile(user?.id),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
