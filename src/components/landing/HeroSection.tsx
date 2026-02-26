import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle, ChevronDown } from "lucide-react";
import { motion } from "framer-motion";
import HeroIllustration from "./HeroIllustration";

const trustTags = [
  "Structured Roadmap",
  "Interview Focused",
  "Handwritten notes"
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
        <div className="grid items-center gap-10 md:grid-cols-[1fr_640px]">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="relative z-10 mx-auto max-w-3xl text-center md:text-left md:pr-6"
          >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
            <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
            DSA Learning Reimagined
          </div>

          <h1 className="mb-6 font-heading text-4xl font-bold leading-tight tracking-tight md:text-6xl">
            Reach the Summit of DSA —{" "}
            <span className="text-gradient">Topics & Patterns</span>{" "}
            Learning
          </h1>

          <p className="mb-8 text-lg text-muted-foreground md:text-xl">
            Structured roadmaps, handwritten notes, and curated practice to help you master DSA and crack interviews confidently.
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

          {/* Cross-sell to Notes Store */}
          <div className="mt-6 flex justify-center">
            <Link
              to="/store"
              className="inline-flex items-center gap-2 rounded-full border border-border/50 bg-card/80 px-4 py-2 text-xs font-medium text-muted-foreground shadow-sm hover:border-primary/40 hover:text-primary transition-all duration-200"
            >
              📘 Want to buy notes?
              <span className="font-semibold text-primary">Go to Notes Store →</span>
            </Link>
          </div>

          <div className="mt-6 flex justify-center">
            <a
              href="#learning-paths"
              aria-label="Scroll"
              onClick={(e) => {
                e.preventDefault();
                const el = document.getElementById("learning-paths");
                if (!el) return;
                const rect = el.getBoundingClientRect();
                const navbarOffset = 80;
                const targetY = window.scrollY + rect.top - (window.innerHeight / 2 - rect.height / 2) - navbarOffset;
                window.scrollTo({ top: Math.max(targetY, 0), behavior: "smooth" });
              }}
            >
              <ChevronDown className="h-6 w-6 text-muted-foreground animate-bounce" />
            </a>
          </div>
          </motion.div>

          <HeroIllustration className="hidden md:block" />
        </div>
      </div>
    </section>
  );
}
