import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { 
  ArrowRight, 
  BookOpen, 
  Target, 
  Users, 
  Brain, 
  Sparkles, 
  CheckCircle,
  TrendingUp,
  Award,
  Clock
} from "lucide-react";

const benefits = [
  {
    icon: Target,
    title: "Structured Learning Paths",
    description: "Follow clear, weekly study plans designed to help you progress consistently without overwhelm.",
  },
  {
    icon: Users,
    title: "Peer-to-Peer Support",
    description: "Learn alongside fellow seekers who understand your struggles and celebrate your wins.",
  },
  {
    icon: Brain,
    title: "Mentor Accountability",
    description: "Dedicated mentors track your progress and provide guidance when you need it most.",
  },
  {
    icon: Sparkles,
    title: "AI-Powered Recommendations",
    description: "Get personalized content suggestions based on your learning style and goals.",
  },
];

const skillCards = [
  { name: "Web Development", students: "1.2k", color: "primary" },
  { name: "Data Science", students: "890", color: "accent" },
  { name: "Digital Marketing", students: "650", color: "primary" },
  { name: "UI/UX Design", students: "540", color: "accent" },
  { name: "Business Strategy", students: "420", color: "primary" },
  { name: "Communication", students: "380", color: "accent" },
];

const Seekers = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-20">
        {/* Hero Section */}
        <section className="py-20 lg:py-32 relative overflow-hidden">
          <div 
            className="absolute inset-0 -z-10"
            style={{ background: "linear-gradient(180deg, hsl(152 58% 98%) 0%, hsl(0 0% 100%) 100%)" }}
          />
          <div className="hero-glow top-0 right-0 opacity-40" />
          
          <div className="section-container">
            <div className="max-w-3xl mx-auto text-center">
              <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                For Seekers
              </span>
              <h1 className="font-display text-4xl lg:text-5xl xl:text-6xl font-bold text-foreground mb-6">
                Discover your potential with{" "}
                <span className="gradient-text">guided learning</span>
              </h1>
              <p className="text-lg lg:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
                Stop enrolling and start completing. Our structured approach helps you build real skills 
                with accountability and peer support every step of the way.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button variant="hero" size="xl" asChild>
                  <Link to="/signup">
                    Start Learning
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                </Button>
                <Button variant="heroOutline" size="xl" asChild>
                  <Link to="/pricing">View Plans</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Benefits Section */}
        <section className="py-20 lg:py-32">
          <div className="section-container">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-4">
                Why seekers choose <span className="gradient-text">EduAltTech</span>
              </h2>
              <p className="text-muted-foreground text-lg">
                We focus on execution, not just content. Here's what makes the difference.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
              {benefits.map((benefit, index) => (
                <div key={benefit.title} className="glass-card p-8 hover-lift group">
                  <div className="flex items-start gap-5">
                    <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:shadow-glow transition-all duration-300">
                      <benefit.icon className="w-7 h-7 text-primary group-hover:text-primary-foreground transition-colors" />
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-semibold text-foreground mb-2">
                        {benefit.title}
                      </h3>
                      <p className="text-muted-foreground leading-relaxed">
                        {benefit.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Skill Discovery */}
        <section className="py-20 lg:py-32 bg-muted/30">
          <div className="section-container">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
                Skill Discovery
              </span>
              <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-4">
                Explore in-demand skills
              </h2>
              <p className="text-muted-foreground text-lg">
                From tech to business, find courses taught by real practitioners.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
              {skillCards.map((skill, index) => (
                <div 
                  key={skill.name}
                  className="glass-card p-6 hover-lift cursor-pointer group"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                        {skill.name}
                      </h3>
                      <p className="text-sm text-muted-foreground">{skill.students} learners</p>
                    </div>
                    <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Learning Path Preview */}
        <section className="py-20 lg:py-32">
          <div className="section-container">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
              <div>
                <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                  Personalized Paths
                </span>
                <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-6">
                  Your learning journey,{" "}
                  <span className="gradient-text">structured for success</span>
                </h2>
                <p className="text-muted-foreground text-lg mb-8">
                  Every seeker gets a personalized learning path based on their goals, 
                  current skills, and available time. No more guessing what to learn next.
                </p>

                <div className="space-y-4">
                  {[
                    "Weekly structured study plans",
                    "Progress tracking & analytics",
                    "Peer group assignments",
                    "Mentor check-ins",
                  ].map((item) => (
                    <div key={item} className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-primary" />
                      <span className="text-foreground">{item}</span>
                    </div>
                  ))}
                </div>

                <Button variant="hero" size="lg" className="mt-8" asChild>
                  <Link to="/signup">
                    Create Your Path
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                </Button>
              </div>

              <div className="glass-card p-8 hover-lift">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-display font-semibold text-foreground">Your Learning Path</h3>
                  <span className="text-sm text-muted-foreground">Week 3 of 12</span>
                </div>

                <div className="space-y-4">
                  {[
                    { title: "Introduction to Python", status: "completed", icon: CheckCircle },
                    { title: "Data Structures Basics", status: "completed", icon: CheckCircle },
                    { title: "Working with APIs", status: "current", icon: TrendingUp },
                    { title: "Building a Project", status: "upcoming", icon: Clock },
                  ].map((item, index) => (
                    <div 
                      key={item.title}
                      className={`flex items-center gap-4 p-4 rounded-xl ${
                        item.status === "current" 
                          ? "bg-primary/10 border-2 border-primary" 
                          : "bg-muted/50"
                      }`}
                    >
                      <item.icon 
                        className={`w-5 h-5 ${
                          item.status === "completed" 
                            ? "text-primary" 
                            : item.status === "current" 
                              ? "text-primary" 
                              : "text-muted-foreground"
                        }`} 
                      />
                      <div className="flex-1">
                        <p className={`font-medium ${
                          item.status === "upcoming" ? "text-muted-foreground" : "text-foreground"
                        }`}>
                          {item.title}
                        </p>
                      </div>
                      {item.status === "current" && (
                        <span className="text-xs font-medium text-primary">In Progress</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 lg:py-32 bg-foreground">
          <div className="section-container">
            <div className="max-w-3xl mx-auto text-center">
              <h2 className="font-display text-3xl lg:text-4xl font-bold text-background mb-6">
                Ready to become a <span className="text-primary">successful seeker</span>?
              </h2>
              <p className="text-background/70 text-lg mb-8">
                Join our community and start your guided learning journey today.
              </p>
              <Button variant="hero" size="xl" asChild>
                <Link to="/signup">
                  Get Started Free
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Seekers;
