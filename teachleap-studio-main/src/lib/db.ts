import { supabase } from "./supabase";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url?: string | null;
  banner_url?: string | null;
  bio?: string | null;
  hobbies?: string[] | null;
  class_goal?: string | null;
  skills?: string[] | null;
  role?: "user" | "admin" | null; // Unified 'user', dynamic 'admin'
  created_at?: string;
  updated_at?: string;
  is_banned?: boolean;
}

export const getProfile = async (userId: string) => {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  return { data, error };
};

export const checkIsAdmin = async (email: string | undefined) => {
  if (!email) return false;

  const { data, error } = await supabase
    .from("admins")
    .select("id")
    .eq("email", email)
    .maybeSingle();

  if (error) {
    console.error("Error checking admin status:", error);
    return false;
  }

  return !!data;
};

export const getCourses = async () => {
  const { data, error } = await supabase
    .from("courses")
    .select("*, profiles(full_name)")
    .order("created_at", { ascending: false });

  return { data, error };
};
