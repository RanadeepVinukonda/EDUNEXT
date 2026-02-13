import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ArrowRight, Play, Users, BookOpen, Brain } from "lucide-react";

export const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center pt-20 overflow-hidden">
      {/* Background Gradient */}
      <div 
        className="absolute inset-0 -z-10"
        style={{ background: "linear-gradient(180deg, hsl(152 58% 98%) 0%, hsl(0 0% 100%) 100%)" }}
      />
      
      {/* Decorative Glow */}
      <div className="hero-glow -top-20 -right-40 opacity-50" />
      <div className="hero-glow bottom-0 -left-40 opacity-30" />

      <div className="section-container py-20 lg:py-32">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Content */}
          <div className="text-center lg:text-left">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6 animate-fade-in">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="text-sm font-medium text-primary">Alternative Education Platform</span>
            </div>

            {/* Heading */}
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold text-foreground leading-tight mb-6 animate-fade-in-up">
              Learn Smarter.{" "}
              <span className="gradient-text">Teach Freely.</span>{" "}
              Grow Together.
            </h1>

            {/* Subheading */}
            <p className="text-lg lg:text-xl text-muted-foreground leading-relaxed mb-8 max-w-xl mx-auto lg:mx-0 animate-fade-in-up animation-delay-100">
              Join a peer-driven learning ecosystem where students become teachers, 
              accountability drives results, and everyone grows together.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start animate-fade-in-up animation-delay-200">
              <Button variant="hero" size="xl" asChild>
                <Link to="/signup">
                  Get Started Free
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </Button>
              <Button variant="heroOutline" size="xl" asChild>
                <Link to="/providers">
                  Become a Provider
                </Link>
              </Button>
            </div>

            {/* Social Proof */}
            <div className="mt-10 flex flex-col sm:flex-row items-center gap-6 justify-center lg:justify-start animate-fade-in-up animation-delay-300">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="w-10 h-10 rounded-full border-2 border-background bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground text-xs font-bold"
                  >
                    {String.fromCharCode(64 + i)}
                  </div>
                ))}
              </div>
              <div className="text-left">
                <p className="font-semibold text-foreground">50+ Active Learners</p>
                <p className="text-sm text-muted-foreground">Join the growing community</p>
              </div>
            </div>
          </div>

          {/* Visual */}
          <div className="relative animate-fade-in animation-delay-200">
            {/* Main Card */}
            <div className="glass-card p-8 hover-lift">
              <div className="flex items-center gap-4 mb-6">
                <div className="feature-icon">
                  <Users className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-foreground">Peer-to-Peer Learning</h3>
                  <p className="text-sm text-muted-foreground">Students teaching students</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-primary/5 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-primary">25+</p>
                  <p className="text-xs text-muted-foreground">Peer Teachers</p>
                </div>
                <div className="bg-accent/5 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-accent">3</p>
                  <p className="text-xs text-muted-foreground">Dedicated Mentors</p>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                    <Play className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-sm font-medium">See how it works</span>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground" />
              </div>
            </div>

            {/* Floating Cards */}
            <div className="absolute -top-4 -right-4 glass-card p-4 animate-float shadow-lg">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
                  <Brain className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <p className="text-sm font-semibold">AI-Ready</p>
                  <p className="text-xs text-muted-foreground">Future learning</p>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-4 -left-4 glass-card p-4 animate-float animation-delay-300 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Structured Plans</p>
                  <p className="text-xs text-muted-foreground">Weekly goals</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
