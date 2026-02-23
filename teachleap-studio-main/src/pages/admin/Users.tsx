import { useEffect, useState, useCallback } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Ban, CheckCircle, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { isAdminSessionActive } from "@/lib/adminSession";

type UserRow = {
  id: string;
  email: string;
  role?: string | null;
  is_banned?: boolean;
  full_name?: string | null;
  created_at: string;
  avatar_url?: string | null;
};

type AdminRow = {
  id: number;
  email: string;
  full_name?: string | null;
  role?: string | null;
  created_at: string;
};

export default function AdminUsers() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [admins, setAdmins] = useState<AdminRow[]>([]);
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const navigate = useNavigate();

  const fetchUsers = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setUsers(data || []);
    } catch (error) {
      console.error("Error fetching users:", error);
      toast({
        title: "Error",
        description: "Failed to load users.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  // Gate access for admin-only session
  if (!isAdminSessionActive()) {
    // This is a lightweight guard; in production prefer server-side enforcement.
    // Navigate to admin login if no admin session detected.
    navigate("/admin/login");
  }

  const fetchAdmins = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("admins")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      setAdmins(data || []);
    } catch (error) {
      console.error("Error fetching admins:", error);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
    fetchAdmins();
  }, [fetchUsers, fetchAdmins]);

  const addAdmin = async () => {};

  const removeAdmin = async (id: number) => {
    try {
      const { error } = await supabase.from("admins").delete().eq("id", id);
      if (error) throw error;
      await fetchAdmins();
      toast({ title: "Admin removed", description: "Admin has been deleted." });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to remove admin.",
        variant: "destructive",
      });
    }
  };

  const setAdminPassword = async (email: string) => {
    const pwd = window.prompt(`Set new password for ${email}`);
    if (!pwd) return;
    try {
      const { error } = await supabase.rpc("admin_set_password", {
        p_email: email,
        p_password: pwd,
      });
      if (error) throw error;
      toast({ title: "Password updated", description: "Admin password has been set." });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to set admin password.",
        variant: "destructive",
      });
    }
  };

  const toggleBan = async (userId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ is_banned: true })
        .eq("id", userId);

      if (error) throw error;

      setUsers(users.map(u => 
        u.id === userId ? { ...u, is_banned: true } : u
      ));

      toast({
        title: "User Banned",
        description: "User has been permanently banned from login.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update user status.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <Button variant="ghost" className="mb-6" onClick={() => navigate("/dashboard")}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
        </Button>
        
        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold font-display">Manage Users</h1>
            <span className="text-muted-foreground">{users.length} Total Users</span>
          </div>
          
        </div>

        <div className="bg-card border border-border rounded-xl overflow-hidden">
          {loading ? (
            <div className="p-8 flex justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        {user.avatar_url && (
                          <img 
                            src={user.avatar_url} 
                            alt={user.full_name} 
                            className="w-8 h-8 rounded-full object-cover"
                          />
                        )}
                        {user.full_name || "Unknown"}
                      </div>
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell className="capitalize">{user.role || "user"}</TableCell>
                    <TableCell>{new Date(user.created_at).toLocaleDateString()}</TableCell>
                    <TableCell>
                      {user.is_banned ? (
                        <span className="text-red-500 font-medium flex items-center gap-1">
                          <Ban className="w-4 h-4" /> Banned
                        </span>
                      ) : (
                        <span className="text-green-500 font-medium flex items-center gap-1">
                          <CheckCircle className="w-4 h-4" /> Active
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                    {!user.is_banned && (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => toggleBan(user.id, user.is_banned)}
                      >
                        Ban User
                      </Button>
                    )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
