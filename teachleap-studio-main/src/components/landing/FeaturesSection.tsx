import { Users, Target, Brain, CreditCard, Sparkles, Shield } from "lucide-react";

const features = [
  {
    icon: Users,
    title: "Peer-to-Peer Learning",
    description: "Students teach students, reinforcing understanding while building confidence and leadership skills.",
    color: "primary",
  },
  {
    icon: Target,
    title: "Mentor-Guided Accountability",
    description: "Dedicated mentors track progress with weekly check-ins and system corrections to keep you on track.",
    color: "accent",
  },
  {
    icon: Sparkles,
    title: "Structured Learning System",
    description: "Weekly study plans, daily task reminders, and clear learning goals for consistent progress.",
    color: "primary",
  },
  {
    icon: Brain,
    title: "AI-Assisted Learning",
    description: "Future-ready platform with intelligent recommendations and personalized learning paths.",
    color: "accent",
  },
  {
    icon: CreditCard,
    title: "Flexible Subscriptions",
    description: "Student-friendly pricing with plans that scale with your learning journey.",
    color: "primary",
  },
  {
    icon: Shield,
    title: "Learn from Real Providers",
    description: "Connect with industry experts and experienced practitioners, not just content creators.",
    color: "accent",
  },
];

export const FeaturesSection = () => {
  return (
    <section id="features" className="py-20 lg:py-32 bg-muted/30">
      <div className="section-container">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            Platform Features
          </span>
          <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-4">
            Everything you need to{" "}
            <span className="gradient-text">learn and grow</span>
          </h2>
          <p className="text-muted-foreground text-lg">
            Built for execution, not just enrollment. Our platform focuses on what actually helps you complete your learning goals.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="group glass-card p-6 lg:p-8 hover-lift"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-5 transition-all duration-300 group-hover:scale-110 ${
                  feature.color === "primary"
                    ? "bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground group-hover:shadow-glow"
                    : "bg-accent/10 text-accent group-hover:bg-accent group-hover:text-accent-foreground"
                }`}
              >
                <feature.icon className="w-7 h-7" />
              </div>
              <h3 className="font-display text-xl font-semibold text-foreground mb-3">
                {feature.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
