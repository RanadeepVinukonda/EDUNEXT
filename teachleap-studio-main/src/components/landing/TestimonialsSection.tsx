import { Quote } from "lucide-react";

const testimonials = [
  {
    quote: "EduAltTech changed how I approach learning. The peer accountability system keeps me consistent, and I've learned more in 2 months than in a year of passive courses.",
    name: "Priya Sharma",
    role: "Data Science Learner",
    avatar: "P",
  },
  {
    quote: "As a provider, I finally have a platform that values teaching quality over marketing. My students actually complete courses and achieve real outcomes.",
    name: "Rahul Mehta",
    role: "Python Instructor",
    avatar: "R",
  },
  {
    quote: "The structured weekly plans and mentor check-ins helped me stay disciplined. I went from dropping every online course to becoming a peer teacher myself!",
    name: "Ananya Patel",
    role: "Web Dev Student",
    avatar: "A",
  },
];

export const TestimonialsSection = () => {
  return (
    <section className="py-20 lg:py-32 bg-muted/30">
      <div className="section-container">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            Testimonials
          </span>
          <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-4">
            Loved by <span className="gradient-text">learners & teachers</span>
          </h2>
          <p className="text-muted-foreground text-lg">
            Real stories from our growing community of seekers and providers.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {testimonials.map((testimonial, index) => (
            <div
              key={testimonial.name}
              className="glass-card p-8 hover-lift group"
            >
              {/* Quote Icon */}
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary group-hover:shadow-glow transition-all duration-300">
                <Quote className="w-5 h-5 text-primary group-hover:text-primary-foreground transition-colors" />
              </div>

              {/* Quote */}
              <p className="text-foreground/90 leading-relaxed mb-6">
                "{testimonial.quote}"
              </p>

              {/* Author */}
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground font-bold">
                  {testimonial.avatar}
                </div>
                <div>
                  <p className="font-semibold text-foreground">{testimonial.name}</p>
                  <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
