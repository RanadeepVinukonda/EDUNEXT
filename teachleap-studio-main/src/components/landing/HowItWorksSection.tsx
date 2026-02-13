import { BookOpen, Rocket, TrendingUp, Award, Users, DollarSign, Heart } from "lucide-react";

const seekerSteps = [
  { icon: BookOpen, label: "Learn", description: "Access structured courses" },
  { icon: Rocket, label: "Upskill", description: "Build real competencies" },
  { icon: TrendingUp, label: "Grow", description: "Track your progress" },
  { icon: Award, label: "Achieve", description: "Earn recognition" },
];

const providerSteps = [
  { icon: Users, label: "Teach", description: "Share your expertise" },
  { icon: DollarSign, label: "Earn", description: "Get paid fairly" },
  { icon: Heart, label: "Impact", description: "Transform lives" },
  { icon: TrendingUp, label: "Scale", description: "Grow your reach" },
];

export const HowItWorksSection = () => {
  return (
    <section id="how-it-works" className="py-20 lg:py-32">
      <div className="section-container">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            How It Works
          </span>
          <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-4">
            Two paths, one{" "}
            <span className="gradient-text">thriving ecosystem</span>
          </h2>
          <p className="text-muted-foreground text-lg">
            Whether you're here to learn or teach, our platform creates a win-win experience for everyone.
          </p>
        </div>

        {/* Flows Grid */}
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Seeker Flow */}
          <div className="glass-card p-8 lg:p-10 hover-lift">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center shadow-glow-sm">
                <BookOpen className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h3 className="font-display text-2xl font-bold text-foreground">For Seekers</h3>
                <p className="text-muted-foreground">Your learning journey</p>
              </div>
            </div>

            <div className="relative">
              {/* Connection Line */}
              <div className="absolute left-6 top-8 bottom-8 w-0.5 bg-gradient-to-b from-primary via-primary/50 to-primary/20 hidden sm:block" />
              
              <div className="space-y-6">
                {seekerSteps.map((step, index) => (
                  <div key={step.label} className="flex items-start gap-4 group">
                    <div className="relative z-10 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 transition-all duration-300 group-hover:bg-primary group-hover:shadow-glow">
                      <step.icon className="w-5 h-5 text-primary group-hover:text-primary-foreground transition-colors" />
                    </div>
                    <div className="pt-2">
                      <h4 className="font-semibold text-foreground">{step.label}</h4>
                      <p className="text-sm text-muted-foreground">{step.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Provider Flow */}
          <div className="glass-card p-8 lg:p-10 hover-lift">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center">
                <Users className="w-6 h-6 text-accent-foreground" />
              </div>
              <div>
                <h3 className="font-display text-2xl font-bold text-foreground">For Providers</h3>
                <p className="text-muted-foreground">Your teaching journey</p>
              </div>
            </div>

            <div className="relative">
              {/* Connection Line */}
              <div className="absolute left-6 top-8 bottom-8 w-0.5 bg-gradient-to-b from-accent via-accent/50 to-accent/20 hidden sm:block" />
              
              <div className="space-y-6">
                {providerSteps.map((step, index) => (
                  <div key={step.label} className="flex items-start gap-4 group">
                    <div className="relative z-10 w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center shrink-0 transition-all duration-300 group-hover:bg-accent group-hover:shadow-lg">
                      <step.icon className="w-5 h-5 text-accent group-hover:text-accent-foreground transition-colors" />
                    </div>
                    <div className="pt-2">
                      <h4 className="font-semibold text-foreground">{step.label}</h4>
                      <p className="text-sm text-muted-foreground">{step.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
