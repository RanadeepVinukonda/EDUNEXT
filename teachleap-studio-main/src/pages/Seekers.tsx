import { useEffect, useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { FeaturesSection } from "@/components/landing/FeaturesSection";
import { TestimonialsSection } from "@/components/landing/TestimonialsSection";

type Course = {
  id: string;
  title: string;
  description: string;
  category: string | null;
  thumbnail_url: string | null;
};

type CourseWithCounts = Course & { enrollments_count?: number };

const Seekers = () => {
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [courses, setCourses] = useState<Course[]>([]);
  const [popular, setPopular] = useState<CourseWithCounts[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const search = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from("courses")
          .select("*, enrollments(count)")
          .eq("status", "published")
          .ilike("title", `%${query}%`)
          .order("created_at", { ascending: false });
        if (error) throw error;
        const mapped: CourseWithCounts[] = (data || []).map((c: any) => ({
          id: c.id,
          title: c.title,
          description: c.description,
          category: c.category ?? null,
          thumbnail_url: c.thumbnail_url,
          enrollments_count: c.enrollments?.[0]?.count || 0,
        }));
        setCourses(mapped);
        setPopular([...mapped].sort((a, b) => (b.enrollments_count || 0) - (a.enrollments_count || 0)).slice(0, 6));
      } catch {
        setCourses([]);
      } finally {
        setLoading(false);
      }
    };
    search();
  }, [query]);

  const categories = Array.from(new Set(courses.map(c => c.category).filter(Boolean))) as string[];

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-24">
          <div className="section-container py-12">
            <div className="max-w-3xl">
              <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
                Learn with structure, peers, and real progress
              </h1>
              <p className="text-muted-foreground text-lg mb-6">
                Get curated learning paths, weekly goals, and peer accountability.
                Sign up to access full courses, track progress, and earn recognition.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button variant="hero" size="lg" asChild>
                  <Link to="/signup">Start as a Seeker</Link>
                </Button>
                <Button variant="outline" size="lg" asChild>
                  <Link to="/login">Log In</Link>
                </Button>
              </div>
            </div>
          </div>
          <HowItWorksSection />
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
          <div className="max-w-3xl mx-auto mb-8">
            <h1 className="font-display text-3xl font-bold mb-4">Explore Courses</h1>
            <Input
              placeholder="Search by course title"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-12"
            />
          </div>
          <div className="mb-6">
            <h2 className="font-display text-2xl font-semibold mb-3">Popular</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {popular.map((course) => (
                <div key={course.id} className="glass-card p-6">
                  <div className="flex items-center gap-4 mb-4">
                    {course.thumbnail_url && (
                      <img
                        src={course.thumbnail_url}
                        alt=""
                        className="w-16 h-16 rounded object-cover"
                      />
                    )}
                    <div>
                      <h3 className="font-semibold">{course.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        Unique learners: {course.enrollments_count || 0}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-3">{course.description}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              <div className="col-span-full text-center text-muted-foreground">Loading...</div>
            ) : courses.length === 0 ? (
              <div className="col-span-full text-center text-muted-foreground">No courses found.</div>
            ) : (
              courses.map((course) => (
                <div key={course.id} className="glass-card p-6">
                  <div className="flex items-center gap-4 mb-4">
                    {course.thumbnail_url && (
                      <img
                        src={course.thumbnail_url}
                        alt=""
                        className="w-16 h-16 rounded object-cover"
                      />
                    )}
                    <div>
                      <h3 className="font-semibold">{course.title}</h3>
                      <p className="text-sm text-muted-foreground">{course.category}</p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-3">{course.description}</p>
                </div>
              ))
            )}
          </div>
          {categories.map((cat) => (
            <div key={cat || 'uncat'} className="mt-10">
              <h2 className="font-display text-2xl font-semibold mb-3">{cat}</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {courses.filter(c => c.category === cat).map(course => (
                  <div key={course.id} className="glass-card p-6">
                    <div className="flex items-center gap-4 mb-4">
                      {course.thumbnail_url && (
                        <img
                          src={course.thumbnail_url}
                          alt=""
                          className="w-16 h-16 rounded object-cover"
                        />
                      )}
                      <div>
                        <h3 className="font-semibold">{course.title}</h3>
                        <p className="text-sm text-muted-foreground">{course.category}</p>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-3">{course.description}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Seekers;
