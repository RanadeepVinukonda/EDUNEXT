import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import {
  BookOpen,
  Users,
  ChevronRight,
  Clock,
  Award,
  DollarSign,
  Video,
  Upload,
  LucideIcon,
  Loader2,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { checkIsAdmin, Profile } from "@/lib/db";

interface StatCardProps {
  label: string;
  value: string | number | undefined;
  icon: LucideIcon;
  color: "primary" | "accent";
}

const StatCard = ({ label, value, icon: Icon, color }: StatCardProps) => (
  <div className="glass-card p-5 hover-lift">
    <div
      className={`w-10 h-10 rounded-xl bg-${color}/10 flex items-center justify-center mb-3`}
    >
      <Icon className={`w-5 h-5 text-${color}`} />
    </div>
    <p className="text-2xl font-bold text-foreground">{value ?? 0}</p>
    <p className="text-sm text-muted-foreground">{label}</p>
  </div>
);

const Dashboard = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  // Learner Data
  type EnrollmentRow = {
    id: string;
    completed?: boolean;
    progress?: number;
    courses: { title: string };
  };
  const [enrolledCourses, setEnrolledCourses] = useState<EnrollmentRow[]>([]);
  const [learnerStats, setLearnerStats] = useState({
    enrolled: 0,
    completed: 0,
    hours: 0,
  });

  // Provider Data
  type ProvidedCourse = {
    id: string;
    title: string;
    status: string;
    description?: string | null;
  };
  const [providedCourses, setProvidedCourses] = useState<ProvidedCourse[]>([]);
  const [providerStats, setProviderStats] = useState({
    totalStudents: 0,
    totalRevenue: 0,
    courseCount: 0,
  });

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      navigate("/login");
      return;
    }

    const loadData = async () => {
      try {
        // 1. Fetch Profile
        const { data: profileData } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single();

        // Admin Check
        const isAdmin = await checkIsAdmin(user.email);
        if (isAdmin) {
          // If admin, redirect to admin dashboard or show admin view
          // For now, let's just set the role to admin in local state
          setProfile({ ...(profileData || {}), role: "admin" } as Profile);
        } else {
          setProfile(profileData);
        }

        // 2. Fetch Learner Data (Enrollments)
        const { data: enrollments } = await supabase
          .from("enrollments")
          .select("*, courses(title, thumbnail_url, instructor_id)")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(5);

        if (enrollments) {
          setEnrolledCourses(enrollments);
          setLearnerStats({
            enrolled: enrollments.length,
            completed: enrollments.filter((e) => e.completed).length,
            hours: enrollments.length * 2, // Mock hours
          });
        }

        // 3. Fetch Provider Data (Courses created)
        const { data: courses } = await supabase
          .from("courses")
          .select("*")
          .eq("instructor_id", user.id)
          .order("created_at", { ascending: false });

        if (courses) {
          setProvidedCourses(courses);

          // Calculate total students
          let totalStudents = 0;
          if (courses.length > 0) {
            const courseIds = courses.map((c) => c.id);
            const { count } = await supabase
              .from("enrollments")
              .select("*", { count: "exact", head: true })
              .in("course_id", courseIds);
            totalStudents = count || 0;
          }

          setProviderStats({
            courseCount: courses.length,
            totalStudents: totalStudents,
            totalRevenue: totalStudents * 10, // Mock revenue logic
          });
        }
      } catch (error) {
        console.error("Error loading dashboard:", error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [user, authLoading, navigate]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Admin Dashboard View
  if (profile?.role === "admin") {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold font-display mb-8">
            Admin Dashboard
          </h1>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <StatCard
              label="Total Users"
              value="--"
              icon={Users}
              color="primary"
            />
            <StatCard
              label="Total Courses"
              value="--"
              icon={BookOpen}
              color="accent"
            />
            <StatCard
              label="Pending Reviews"
              value="--"
              icon={Video}
              color="primary"
            />
          </div>
          <div className="bg-card border border-border rounded-xl p-6">
            <h2 className="text-xl font-bold mb-4">Admin Actions</h2>
            <div className="flex gap-4">
              <Button onClick={() => navigate("/admin/users")}>
                Manage Users
              </Button>
              <Button
                onClick={() => navigate("/admin/courses")}
                variant="outline"
              >
                Review Courses
              </Button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Combined User Dashboard View
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 pt-24 pb-8 space-y-12">
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold font-display text-foreground">
              Welcome back, {profile?.full_name?.split(" ")[0] || "User"}!
            </h1>
            <p className="text-muted-foreground mt-1">
              Track your learning progress and teaching impact.
            </p>
          </div>
          <div className="flex gap-3">
            <Button onClick={() => navigate("/seekers")}>
              <BookOpen className="w-4 h-4 mr-2" />
              Browse Courses
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate("/upload-course")}
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload Course
            </Button>
          </div>
        </div>

        {/* Learning Section */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold font-display flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-primary" />
              Your Learning
            </h2>
            <Link
              to="/my-learning"
              className="text-sm text-primary hover:underline flex items-center"
            >
              View all <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <StatCard
              label="Enrolled Courses"
              value={learnerStats.enrolled}
              icon={BookOpen}
              color="primary"
            />
            <StatCard
              label="Completed"
              value={learnerStats.completed}
              icon={Award}
              color="primary"
            />
            <StatCard
              label="Learning Hours"
              value={learnerStats.hours}
              icon={Clock}
              color="primary"
            />
          </div>

          {enrolledCourses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {enrolledCourses.map((enrollment) => (
                <div
                  key={enrollment.id}
                  className="glass-card border border-border overflow-hidden group hover:border-primary/50 transition-all"
                >
                  <div className="p-4">
                    <h3 className="font-bold text-lg mb-2 truncate">
                      {enrollment.courses.title}
                    </h3>
                    <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-primary h-full transition-all duration-500"
                        style={{ width: `${enrollment.progress || 0}%` }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-2 text-right">
                      {enrollment.progress || 0}% Complete
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center p-8 border border-dashed border-border rounded-xl">
              <p className="text-muted-foreground mb-4">
                You haven't enrolled in any courses yet.
              </p>
              <Button variant="outline" onClick={() => navigate("/seekers")}>
                Start Learning
              </Button>
            </div>
          )}
        </section>

        {/* Teaching Section */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold font-display flex items-center gap-2">
              <Users className="w-6 h-6 text-accent" />
              Your Teaching
            </h2>
            <Link
              to="/my-courses"
              className="text-sm text-accent hover:underline flex items-center"
            >
              Manage Courses <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <StatCard
              label="Courses Created"
              value={providerStats.courseCount}
              icon={Video}
              color="accent"
            />
            <StatCard
              label="Total Students"
              value={providerStats.totalStudents}
              icon={Users}
              color="accent"
            />
            <StatCard
              label="Revenue"
              value={`$${providerStats.totalRevenue}`}
              icon={DollarSign}
              color="accent"
            />
          </div>

          {providedCourses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {providedCourses.map((course) => (
                <div
                  key={course.id}
                  className="glass-card border border-border p-4 hover:border-accent/50 transition-all"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-lg truncate flex-1">
                      {course.title}
                    </h3>
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        course.status === "published"
                          ? "bg-green-500/10 text-green-500"
                          : course.status === "pending"
                            ? "bg-yellow-500/10 text-yellow-500"
                            : "bg-red-500/10 text-red-500"
                      }`}
                    >
                      {course.status}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                    {course.description}
                  </p>
                  <Button
                    variant="ghost"
                    className="w-full text-accent hover:text-accent hover:bg-accent/10"
                    onClick={() => navigate(`/edit-course/${course.id}`)}
                  >
                    Edit Course
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center p-8 border border-dashed border-border rounded-xl">
              <p className="text-muted-foreground mb-4">
                You haven't uploaded any courses yet.
              </p>
              <Button
                variant="outline"
                onClick={() => navigate("/upload-course")}
              >
                Upload First Course
              </Button>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Dashboard;
