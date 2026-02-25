import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

const trustTags = [
  "Structured Roadmap",
  "Interview Focused",
  "Free Preview Available",
];

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden py-20 md:py-32">
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -left-32 bottom-0 h-72 w-72 rounded-full bg-accent/20 blur-3xl" />
      </div>

      <div className="container relative">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
            <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
            DSA Learning Reimagined
          </div>

          <h1 className="mb-6 font-heading text-4xl font-bold leading-tight tracking-tight md:text-6xl">
            Master DSA the Right Way —{" "}
            <span className="text-gradient">Topic-Wise & Pattern-Wise</span>{" "}
            Learning
          </h1>

          <p className="mb-8 text-lg text-muted-foreground md:text-xl">
            Structured roadmaps, handwritten notes, and curated problem sets to help you build strong fundamentals and crack interviews.
          </p>

          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button variant="hero" size="xl" asChild>
              <a href="#topic-wise">
                Explore Topic-Wise DSA
                <ArrowRight className="ml-1 h-5 w-5" />
              </a>
            </Button>
            <Button variant="outline" size="xl" asChild>
              <a href="#pattern-wise">
                Explore Pattern-Wise DSA
              </a>
            </Button>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            {trustTags.map((tag) => (
              <div
                key={tag}
                className="flex items-center gap-2 rounded-full bg-card px-4 py-2 text-sm font-medium shadow-card"
              >
                <CheckCircle className="h-4 w-4 text-success" />
                {tag}
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
