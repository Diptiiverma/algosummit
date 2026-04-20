import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { createClient, type User, type Session } from "@supabase/supabase-js";

function createSafeSupabase() {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  try {
    if (!url || !key) throw new Error("Missing Supabase env");
    return createClient(url, key);
  } catch (e) {
    console.warn("[AuthContext] Supabase not configured. Skipping client init.");
    const chain = () => builder;
    const result = async () => ({ data: null, error: new Error("Supabase not configured") });
    const builder: any = {
      select: result,
      insert: result,
      update: result,
      upsert: result,
      delete: result,
      eq: chain,
      order: chain,
      single: result,
    };
    const stub: any = {
      auth: {
        getSession: async () => ({ data: { session: null } }),
        onAuthStateChange: (_cb: any) => ({ data: { subscription: { unsubscribe() { } } } }),
        signInWithPassword: async () => ({ error: { message: "Supabase not configured" } }),
        signUp: async () => ({ error: { message: "Supabase not configured" } }),
        signOut: async () => ({}),
      },
      from: () => builder,
    };
    return stub;
  }
}

export const supabase = createSafeSupabase();

export type UserRole = "user" | "admin";

export interface UserProfile {
  id: string;
  email: string;
  role: UserRole;
  full_name?: string;
  username?: string;
  avatar_url?: string;
}

export interface UserPreferences {
  new_problems: boolean;
  new_notes: boolean;
  new_resources: boolean;
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  session: Session | null;
  loading: boolean;
  profileLoading: boolean;
  isAdmin: boolean;
  isTrueAdmin: boolean;
  viewAsUser: boolean;
  setViewAsUser: (val: boolean) => void;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: string | null }>;
  verifyResetOtp: (email: string, token: string) => Promise<{ error: string | null }>;
  updatePassword: (password: string) => Promise<{ error: string | null }>;
  refreshProfile: () => Promise<void>;
  updateProfile: (data: { full_name?: string; username?: string }) => Promise<{ error: string | null }>;
  uploadAvatar: (file: File) => Promise<{ publicUrl: string | null; error: string | null }>;
  preferences: UserPreferences | null;
  updateUserPreferences: (prefs: Partial<UserPreferences>) => Promise<{ error: string | null }>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [viewAsUser, setViewAsUser] = useState(false);

  const fetchPreferences = async (userId: string) => {
    const { data } = await supabase
      .from("user_preferences")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle(); // Use maybeSingle to avoid error for new users
    if (data) {
      setPreferences({
        new_problems: data.new_problems ?? true,
        new_notes: data.new_notes ?? true,
        new_resources: data.new_resources ?? true,
      });
    } else {
      // Default preferences if none found
      setPreferences({ new_problems: true, new_notes: true, new_resources: true });
    }
  };

  const fetchProfile = async (userId: string) => {
    const { data } = await supabase
      .from("users")
      .select("id, email, role, full_name, username, avatar_url")
      .eq("id", userId)
      .single();
    if (data) setProfile(data as UserProfile);
    setProfileLoading(false);
  };


  const refreshProfile = async () => {
    if (user) await Promise.all([fetchProfile(user.id), fetchPreferences(user.id)]);
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        setProfileLoading(true);
        fetchProfile(session.user.id);
        fetchPreferences(session.user.id);
      } else {
        setProfile(null);
        setPreferences(null);
        setProfileLoading(false);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error ? error.message : null };
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    return { error: error ? error.message : null };
  };

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    return { error: error ? error.message : null };
  };

  const verifyResetOtp = async (email: string, token: string) => {
    const { error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: 'recovery',
    });
    return { error: error ? error.message : null };
  };

  const updatePassword = async (password: string) => {
    const { error } = await supabase.auth.updateUser({
      password: password,
    });
    return { error: error ? error.message : null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setProfile(null);
    setPreferences(null);
    setUser(null);
    setSession(null);
  };

  const updateProfile = async (data: { full_name?: string; username?: string }) => {
    const { error } = await supabase
      .from("users")
      .update(data)
      .eq("id", user?.id);
    if (!error) await fetchProfile(user!.id);
    return { error: error ? error.message : null };
  };

  const uploadAvatar = async (file: File) => {
    if (!user) return { publicUrl: null, error: "Not logged in" };
    const fileExt = file.name.split('.').pop();
    const filePath = `${user.id}/avatar.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from("avatar")
      .upload(filePath, file, { upsert: true });

    if (uploadError) return { publicUrl: null, error: uploadError.message };

    const { data: { publicUrl } } = supabase.storage
      .from("avatar")
      .getPublicUrl(filePath);

    const { error: updateError } = await supabase
      .from("users")
      .update({ avatar_url: publicUrl })
      .eq("id", user.id);

    if (!updateError) await fetchProfile(user.id);
    return { publicUrl, error: updateError ? updateError.message : null };
  };

  const updateUserPreferences = async (newPrefs: Partial<UserPreferences>) => {
    if (!user) return { error: "Not logged in" };
    const { error } = await supabase
      .from("user_preferences")
      .upsert({ user_id: user.id, ...newPrefs });
    if (!error) await fetchPreferences(user.id);
    return { error: error ? error.message : null };
  };

  const isTrueAdmin =
    user?.app_metadata?.role === "admin" ||
    profile?.role === "admin";

  const isAdmin = isTrueAdmin && !viewAsUser;

  return (
    <AuthContext.Provider value={{
      user, profile, session, loading, profileLoading, isAdmin, isTrueAdmin, viewAsUser, setViewAsUser,
      signIn, signUp, signOut, resetPassword, verifyResetOtp, updatePassword,
      refreshProfile, updateProfile, uploadAvatar, preferences, updateUserPreferences
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
