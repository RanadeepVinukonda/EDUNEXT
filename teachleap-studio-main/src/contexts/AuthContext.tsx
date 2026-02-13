import { createContext, useContext, useEffect, useState } from "react";
import { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { checkIsAdmin, Profile } from "@/lib/db";

interface AuthContextType {
  session: Session | null;
  user: User | null;
  userProfile: Profile | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  session: null,
  user: null,
  userProfile: null,
  loading: true,
  signOut: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        setUserProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId: string) => {
    try {
      let profileData: Profile | null = null;

      // 1. Try to fetch profile from 'profiles' table
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      if (data) {
        profileData = data;
        // Ensure role is set to 'user' by default if null, though interface allows null
        if (!profileData.role) profileData.role = 'user';
      } else if (error) {
        console.error("Error fetching profile:", error);
      }

      // 2. Check if admin by email (Independent check)
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const email = session?.user?.email;

      if (email) {
        const isAdmin = await checkIsAdmin(email);
        if (isAdmin) {
          if (profileData) {
            profileData.role = "admin";
          } else {
            // If no profile exists but user is admin, create a temporary profile object
            profileData = {
              id: userId,
              email: email,
              full_name: email.split("@")[0], // Fallback name
              role: "admin",
              created_at: new Date().toISOString(),
              avatar_url: null,
            };
          }
        }
      }

      setUserProfile(profileData);
    } catch (error) {
      console.error("Error in fetchProfile:", error);
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setUserProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{ session, user, userProfile, loading, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
};
