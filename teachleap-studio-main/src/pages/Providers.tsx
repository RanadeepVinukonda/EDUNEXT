import { useEffect, useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { Loader2 } from "lucide-react";
import { FeaturesSection } from "@/components/landing/FeaturesSection";
import { TestimonialsSection } from "@/components/landing/TestimonialsSection";

const Providers = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [myCourses, setMyCourses] = useState<any[]>([]);

  useEffect(() => {
    const load = async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      try {
        const { data, error } = await supabase
          .from("courses")
          .select("*")
          .eq("instructor_id", user.id)
          .order("created_at", { ascending: false });
        if (error) throw error;
        setMyCourses(data || []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-24">
          <div className="section-container py-12">
            <div className="max-w-3xl">
              <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
                Teach what you know, impact real learners
              </h1>
              <p className="text-muted-foreground text-lg mb-6">
                Share your expertise with a community that values outcomes over hype.
                Upload courses, add demo videos, and grow with transparent reviews.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button variant="hero" size="lg" asChild>
                  <Link to="/signup">Become a Provider</Link>
                </Button>
                <Button variant="outline" size="lg" asChild>
                  <Link to="/login">Log In</Link>
                </Button>
              </div>
            </div>
          </div>
          <FeaturesSection />
          <TestimonialsSection />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24">
        <div className="section-container">
          <div className="flex items-center justify-between mb-6">
            <h1 className="font-display text-3xl font-bold">Provider</h1>
            <Button variant="hero" size="lg" asChild>
              <Link to="/upload-course">Upload Course</Link>
            </Button>
          </div>
          <p className="text-muted-foreground mb-6">
            Upload a course with a demo video. Status will show as pending until reviewed.
          </p>

          <div className="bg-card border border-border rounded-xl p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="font-semibold">My Courses</div>
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            </div>
            {myCourses.length === 0 && !loading && (
              <div className="text-muted-foreground">No courses yet.</div>
            )}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {myCourses.map((c) => (
                <div key={c.id} className="border border-border rounded-xl p-3">
                  {c.thumbnail_url && (
                    <img
                      src={c.thumbnail_url}
                      alt=""
                      className="w-full h-32 object-cover rounded mb-3"
                    />
                  )}
                  <div className="font-semibold mb-1">{c.title}</div>
                  <div className="text-xs text-muted-foreground mb-2">{c.description}</div>
                  <div
                    className={`text-xs px-2 py-1 rounded-full inline-block ${
                      c.status === "pending"
                        ? "bg-yellow-500/10 text-yellow-600"
                        : c.status === "published"
                        ? "bg-green-500/10 text-green-600"
                        : "bg-red-500/10 text-red-600"
                    }`}
                  >
                    {c.status === "pending" ? "Sent for Review" : c.status}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Providers;
