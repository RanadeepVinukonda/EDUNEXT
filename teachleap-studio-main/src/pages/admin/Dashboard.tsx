import { useEffect, useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Users, Video, Database, Check, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { isAdminSessionActive } from "@/lib/adminSession";

type CourseRow = {
  id: string;
  title: string;
  thumbnail_url: string | null;
  demo_video_url: string | null;
  status: string;
  created_at: string;
  profiles?: { full_name?: string | null; email?: string | null };
};

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState<CourseRow[]>([]);
  const [stats, setStats] = useState({ users: 0, courses: 0, enrollments: 0 });
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAdminSessionActive()) {
      navigate("/admin/login");
      return;
    }
    const load = async () => {
      try {
        const { data: coursesData, error: cErr } = await supabase
          .from("courses")
          .select("*, profiles(full_name, email)")
          .eq("status", "pending")
          .order("created_at", { ascending: false });
        if (cErr) throw cErr;
        setPending(coursesData || []);

        const [{ count: users }, { count: courses }, { count: enrollments }] =
          await Promise.all([
            supabase.from("profiles").select("id", { count: "exact", head: true }),
            supabase.from("courses").select("id", { count: "exact", head: true }),
            supabase.from("enrollments").select("id", { count: "exact", head: true }),
          ]);
        setStats({
          users: users || 0,
          courses: courses || 0,
          enrollments: enrollments || 0,
        });
      } catch (e) {
        toast({
          title: "Error",
          description: "Failed to load admin dashboard.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [toast, navigate]);

  const review = async (courseId: string, status: "published" | "rejected") => {
    try {
      const { error } = await supabase
        .from("courses")
        .update({ status, updated_at: new Date().toISOString() })
        .eq("id", courseId);
      if (error) throw error;
      setPending((p) => p.filter((c) => c.id !== courseId));
      toast({
        title: status === "published" ? "Course published" : "Course rejected",
      });
    } catch (e) {
      toast({
        title: "Error",
        description: "Failed to update course status.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold font-display mb-6">Admin Dashboard</h1>
        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <div className="p-4 rounded-xl border border-border bg-card flex items-center gap-3">
            <Users className="w-5 h-5" /> <div className="font-semibold">Users</div>
            <div className="ml-auto text-xl">{stats.users}</div>
          </div>
          <div className="p-4 rounded-xl border border-border bg-card flex items-center gap-3">
            <Video className="w-5 h-5" /> <div className="font-semibold">Courses</div>
            <div className="ml-auto text-xl">{stats.courses}</div>
          </div>
          <div className="p-4 rounded-xl border border-border bg-card flex items-center gap-3">
            <Database className="w-5 h-5" /> <div className="font-semibold">Enrollments</div>
            <div className="ml-auto text-xl">{stats.enrollments}</div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <div className="font-semibold">Pending Demo Reviews</div>
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          </div>
          <div className="divide-y divide-border">
            {pending.length === 0 && (
              <div className="p-6 text-muted-foreground">No pending courses.</div>
            )}
            {pending.map((c) => (
              <div key={c.id} className="p-4 flex items-center gap-4">
                {c.thumbnail_url && (
                  <img
                    src={c.thumbnail_url}
                    alt=""
                    className="w-16 h-12 rounded object-cover"
                  />
                )}
                <div className="flex-1">
                  <div className="font-semibold">{c.title}</div>
                  <div className="text-xs text-muted-foreground">
                    {c.profiles?.full_name} • {c.profiles?.email}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => review(c.id, "published")}>
                    <Check className="w-4 h-4 mr-1" /> Accept
                  </Button>
                  <Button variant="destructive" onClick={() => review(c.id, "rejected")}>
                    <X className="w-4 h-4 mr-1" /> Reject
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
