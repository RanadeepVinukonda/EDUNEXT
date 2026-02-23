import { useEffect, useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/landing/HeroSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { FeaturesSection } from "@/components/landing/FeaturesSection";
import { TestimonialsSection } from "@/components/landing/TestimonialsSection";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
// Simplified home per requirements: show only Get Started in hero

const Index = () => {
  const [recent, setRecent] = useState<any[]>([]);
  useEffect(() => {
    const load = async () => {
      const { data } = await supabase
        .from("courses")
        .select("*")
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(6);
      setRecent(data || []);
    };
    load();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <HeroSection />
        <div className="section-container py-12">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-2xl font-semibold">New Courses</h2>
            <Button asChild variant="outline">
              <Link to="/seekers">Browse All</Link>
            </Button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recent.map((c) => (
              <div key={c.id} className="glass-card p-6">
                {c.thumbnail_url && (
                  <img src={c.thumbnail_url} alt="" className="w-full h-32 object-cover rounded mb-3" />
                )}
                <div className="font-semibold">{c.title}</div>
                <div className="text-sm text-muted-foreground">{c.description}</div>
              </div>
            ))}
          </div>
        </div>
        <HowItWorksSection />
        <FeaturesSection />
        <TestimonialsSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
