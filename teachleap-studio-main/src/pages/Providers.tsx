import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { 
  ArrowRight, 
  DollarSign, 
  Users, 
  Sparkles, 
  BarChart3,
  Globe,
  Shield,
  CheckCircle,
  TrendingUp
} from "lucide-react";

const benefits = [
  {
    icon: DollarSign,
    title: "Fair Earnings",
    description: "Keep up to 85% of your course revenue with transparent payment processing.",
    stat: "85%",
    statLabel: "Revenue Share",
  },
  {
    icon: Users,
    title: "Growing Audience",
    description: "Access our community of motivated learners actively seeking quality education.",
    stat: "50+",
    statLabel: "Active Seekers",
  },
  {
    icon: Globe,
    title: "Global Reach",
    description: "Teach students from around the world with built-in localization support.",
    stat: "10+",
    statLabel: "Countries",
  },
  {
    icon: Sparkles,
    title: "AI-Powered Tools",
    description: "Use our AI tools to create engaging content and personalize student experiences.",
    stat: "2x",
    statLabel: "Faster Creation",
  },
];

const features = [
  "Easy course creation tools",
  "Built-in student management",
  "Automated payment processing",
  "Analytics & insights dashboard",
  "Community support features",
  "Marketing assistance",
];

const Providers = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-20">
        {/* Hero Section */}
        <section className="py-20 lg:py-32 relative overflow-hidden">
          <div 
            className="absolute inset-0 -z-10"
            style={{ background: "linear-gradient(180deg, hsl(168 55% 97%) 0%, hsl(0 0% 100%) 100%)" }}
          />
          <div className="hero-glow top-0 left-0 opacity-40" />
          
          <div className="section-container">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
              <div>
                <span className="inline-block px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-medium mb-6">
                  For Providers
                </span>
                <h1 className="font-display text-4xl lg:text-5xl xl:text-6xl font-bold text-foreground mb-6">
                  Share your expertise.{" "}
                  <span className="gradient-text">Impact lives.</span>
                </h1>
                <p className="text-lg lg:text-xl text-muted-foreground mb-8">
                  Join our platform as a provider and teach students who are committed to learning. 
                  Our accountability-focused model means higher completion rates and better outcomes.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button variant="hero" size="xl" asChild>
                    <Link to="/signup?role=provider">
                      Start Teaching
                      <ArrowRight className="w-5 h-5" />
                    </Link>
                  </Button>
                  <Button variant="heroOutline" size="xl" asChild>
                    <Link to="#benefits">Learn More</Link>
                  </Button>
                </div>
              </div>

              {/* Stats Card */}
              <div className="glass-card p-8 hover-lift">
                <h3 className="font-display text-xl font-semibold text-foreground mb-6">
                  Provider Dashboard Preview
                </h3>
                
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-primary/5 rounded-xl p-4">
                    <p className="text-3xl font-bold text-primary">$2.4k</p>
                    <p className="text-sm text-muted-foreground">This Month</p>
                  </div>
                  <div className="bg-accent/5 rounded-xl p-4">
                    <p className="text-3xl font-bold text-accent">142</p>
                    <p className="text-sm text-muted-foreground">Students</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <span className="text-sm">Course Completion</span>
                    <span className="text-sm font-semibold text-primary">78%</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <span className="text-sm">Student Satisfaction</span>
                    <span className="text-sm font-semibold text-primary">4.8/5</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <span className="text-sm">Avg. Review Rating</span>
                    <span className="text-sm font-semibold text-primary">4.9★</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Benefits Section */}
        <section id="benefits" className="py-20 lg:py-32 bg-muted/30">
          <div className="section-container">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-4">
                Why teach on <span className="gradient-text">EduAltTech</span>?
              </h2>
              <p className="text-muted-foreground text-lg">
                We've built a platform that prioritizes teacher success as much as student outcomes.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {benefits.map((benefit) => (
                <div key={benefit.title} className="glass-card p-6 hover-lift text-center group">
                  <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-accent group-hover:shadow-lg transition-all duration-300">
                    <benefit.icon className="w-7 h-7 text-accent group-hover:text-accent-foreground transition-colors" />
                  </div>
                  <div className="mb-4">
                    <p className="text-3xl font-bold text-foreground">{benefit.stat}</p>
                    <p className="text-xs text-muted-foreground">{benefit.statLabel}</p>
                  </div>
                  <h3 className="font-display font-semibold text-foreground mb-2">{benefit.title}</h3>
                  <p className="text-sm text-muted-foreground">{benefit.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 lg:py-32">
          <div className="section-container">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
              <div className="order-2 lg:order-1">
                <div className="glass-card p-8 hover-lift">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center">
                      <BarChart3 className="w-6 h-6 text-accent-foreground" />
                    </div>
                    <div>
                      <h3 className="font-display font-semibold text-foreground">Analytics Dashboard</h3>
                      <p className="text-sm text-muted-foreground">Real-time insights</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="h-32 bg-gradient-to-r from-accent/20 to-primary/20 rounded-xl flex items-end p-4 gap-2">
                      {[40, 65, 45, 80, 55, 90, 75].map((height, i) => (
                        <div 
                          key={i} 
                          className="flex-1 bg-primary rounded-t-md" 
                          style={{ height: `${height}%` }}
                        />
                      ))}
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Mon</span>
                      <span>Tue</span>
                      <span>Wed</span>
                      <span>Thu</span>
                      <span>Fri</span>
                      <span>Sat</span>
                      <span>Sun</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="order-1 lg:order-2">
                <span className="inline-block px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-medium mb-6">
                  Tools & Features
                </span>
                <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-6">
                  Everything you need to{" "}
                  <span className="gradient-text">teach successfully</span>
                </h2>
                <p className="text-muted-foreground text-lg mb-8">
                  From course creation to payment processing, we handle the technical stuff 
                  so you can focus on what you do best—teaching.
                </p>

                <div className="grid sm:grid-cols-2 gap-3">
                  {features.map((feature) => (
                    <div key={feature} className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-accent shrink-0" />
                      <span className="text-foreground">{feature}</span>
                    </div>
                  ))}
                </div>

                <Button variant="hero" size="lg" className="mt-8" asChild>
                  <Link to="/signup?role=provider">
                    Become a Provider
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 lg:py-32 bg-foreground">
          <div className="section-container">
            <div className="max-w-3xl mx-auto text-center">
              <div className="w-16 h-16 rounded-2xl bg-accent mx-auto mb-8 flex items-center justify-center">
                <TrendingUp className="w-8 h-8 text-accent-foreground" />
              </div>
              <h2 className="font-display text-3xl lg:text-4xl font-bold text-background mb-6">
                Ready to share your knowledge?
              </h2>
              <p className="text-background/70 text-lg mb-8">
                Join our community of providers and start making an impact today.
              </p>
              <Button variant="hero" size="xl" asChild>
                <Link to="/signup?role=provider">
                  Start Teaching Now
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

export default Providers;
