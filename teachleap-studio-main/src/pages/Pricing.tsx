import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { CheckCircle, X, ArrowRight, Sparkles } from "lucide-react";

const plans = [
  {
    name: "Free",
    description: "Perfect for exploring the platform",
    monthlyPrice: 0,
    yearlyPrice: 0,
    popular: false,
    features: [
      { name: "Access to free courses", included: true },
      { name: "Community forums", included: true },
      { name: "Basic progress tracking", included: true },
      { name: "Weekly learning reminders", included: true },
      { name: "Peer study groups", included: false },
      { name: "Mentor check-ins", included: false },
      { name: "AI recommendations", included: false },
      { name: "Certificate of completion", included: false },
    ],
    cta: "Get Started",
    variant: "outline" as const,
  },
  {
    name: "Seeker Pro",
    description: "For committed learners",
    monthlyPrice: 19,
    yearlyPrice: 15,
    popular: true,
    features: [
      { name: "Access to all courses", included: true },
      { name: "Community forums", included: true },
      { name: "Advanced progress tracking", included: true },
      { name: "Daily learning reminders", included: true },
      { name: "Peer study groups", included: true },
      { name: "Weekly mentor check-ins", included: true },
      { name: "AI recommendations", included: true },
      { name: "Certificate of completion", included: true },
    ],
    cta: "Start Pro Trial",
    variant: "hero" as const,
  },
  {
    name: "Team",
    description: "For organizations & groups",
    monthlyPrice: 49,
    yearlyPrice: 39,
    popular: false,
    features: [
      { name: "Everything in Pro", included: true },
      { name: "Team dashboard", included: true },
      { name: "Custom learning paths", included: true },
      { name: "Dedicated mentor", included: true },
      { name: "Progress reports", included: true },
      { name: "Priority support", included: true },
      { name: "Admin controls", included: true },
      { name: "API access", included: true },
    ],
    cta: "Contact Sales",
    variant: "outline" as const,
  },
];

const faqs = [
  {
    question: "Can I switch plans anytime?",
    answer: "Yes! You can upgrade or downgrade your plan at any time. Changes take effect at the start of your next billing cycle.",
  },
  {
    question: "Is there a student discount?",
    answer: "Absolutely! Students with a valid .edu email get 50% off all paid plans. Contact us to apply.",
  },
  {
    question: "What payment methods do you accept?",
    answer: "We accept all major credit cards, UPI, and net banking for Indian users. International payments are processed via Stripe.",
  },
  {
    question: "Can I cancel my subscription?",
    answer: "Yes, you can cancel anytime from your account settings. You'll retain access until the end of your billing period.",
  },
];

const Pricing = () => {
  const [isYearly, setIsYearly] = useState(false);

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
          
          <div className="section-container">
            <div className="max-w-3xl mx-auto text-center">
              <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                Simple Pricing
              </span>
              <h1 className="font-display text-4xl lg:text-5xl font-bold text-foreground mb-6">
                Plans that grow with{" "}
                <span className="gradient-text">your learning</span>
              </h1>
              <p className="text-lg text-muted-foreground mb-10">
                Start free, upgrade when you're ready. No hidden fees, cancel anytime.
              </p>

              {/* Billing Toggle */}
              <div className="inline-flex items-center gap-4 p-1.5 bg-muted rounded-xl">
                <button
                  onClick={() => setIsYearly(false)}
                  className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    !isYearly
                      ? "bg-background shadow-md text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Monthly
                </button>
                <button
                  onClick={() => setIsYearly(true)}
                  className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                    isYearly
                      ? "bg-background shadow-md text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Yearly
                  <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs rounded-full">
                    Save 20%
                  </span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Cards */}
        <section className="pb-20 lg:pb-32">
          <div className="section-container">
            <div className="grid md:grid-cols-3 gap-6 lg:gap-8 max-w-5xl mx-auto">
              {plans.map((plan) => (
                <div
                  key={plan.name}
                  className={`glass-card p-8 hover-lift ${
                    plan.popular ? "pricing-popular ring-2 ring-primary" : ""
                  }`}
                >
                  <div className="mb-6">
                    <h3 className="font-display text-xl font-bold text-foreground">{plan.name}</h3>
                    <p className="text-sm text-muted-foreground">{plan.description}</p>
                  </div>

                  <div className="mb-8">
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-bold text-foreground">
                        ${isYearly ? plan.yearlyPrice : plan.monthlyPrice}
                      </span>
                      <span className="text-muted-foreground">/month</span>
                    </div>
                    {isYearly && plan.monthlyPrice > 0 && (
                      <p className="text-sm text-primary mt-1">
                        Billed ${plan.yearlyPrice * 12}/year
                      </p>
                    )}
                  </div>

                  <Button
                    variant={plan.variant}
                    className="w-full mb-8"
                    asChild
                  >
                    <Link to="/signup">
                      {plan.cta}
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </Button>

                  <div className="space-y-3">
                    {plan.features.map((feature) => (
                      <div key={feature.name} className="flex items-center gap-3">
                        {feature.included ? (
                          <CheckCircle className="w-5 h-5 text-primary shrink-0" />
                        ) : (
                          <X className="w-5 h-5 text-muted-foreground/50 shrink-0" />
                        )}
                        <span
                          className={
                            feature.included ? "text-foreground" : "text-muted-foreground"
                          }
                        >
                          {feature.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQs */}
        <section className="py-20 lg:py-32 bg-muted/30">
          <div className="section-container">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-4">
                Frequently asked questions
              </h2>
              <p className="text-muted-foreground text-lg">
                Got questions? We've got answers.
              </p>
            </div>

            <div className="max-w-3xl mx-auto grid gap-4">
              {faqs.map((faq) => (
                <div key={faq.question} className="glass-card p-6">
                  <h3 className="font-semibold text-foreground mb-2">{faq.question}</h3>
                  <p className="text-muted-foreground">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 lg:py-32 bg-foreground">
          <div className="section-container">
            <div className="max-w-3xl mx-auto text-center">
              <Sparkles className="w-12 h-12 text-primary mx-auto mb-6" />
              <h2 className="font-display text-3xl lg:text-4xl font-bold text-background mb-6">
                Still have questions?
              </h2>
              <p className="text-background/70 text-lg mb-8">
                Our team is here to help you find the perfect plan.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button variant="hero" size="xl" asChild>
                  <Link to="/contact">
                    Contact Us
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Pricing;
