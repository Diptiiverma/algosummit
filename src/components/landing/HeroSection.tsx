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

const containerVariants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
    },
  },
};

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden pt-10 pb-6 md:pt-14 md:pb-8">
      {/* Background decoration blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Top-right orb */}
        <motion.div
          className="absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full"
          style={{ background: "radial-gradient(circle, hsl(var(--primary) / 0.15) 0%, transparent 70%)" }}
          animate={{ scale: [1, 1.08, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        {/* Bottom-left orb */}
        <motion.div
          className="absolute -bottom-32 -left-32 h-[400px] w-[400px] rounded-full"
          style={{ background: "radial-gradient(circle, hsl(var(--accent) / 0.12) 0%, transparent 70%)" }}
          animate={{ scale: [1, 1.06, 1], opacity: [0.6, 0.9, 0.6] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        />
        {/* Center glow */}
        <motion.div
          className="absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ background: "radial-gradient(circle, hsl(var(--primary) / 0.04) 0%, transparent 60%)" }}
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 4 }}
        />
      </div>

      <div className="container relative">
        <div className="grid items-center gap-10 md:grid-cols-[1fr_640px]">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="relative z-10 mx-auto max-w-3xl text-center md:text-left md:pr-6"
          >
            {/* Badge */}
            <motion.div variants={itemVariants}>
              <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary ring-1 ring-primary/20">
                <motion.span
                  className="h-2 w-2 rounded-full bg-primary"
                  animate={{ scale: [1, 1.4, 1], opacity: [1, 0.6, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                DSA Learning Reimagined
              </div>
            </motion.div>

            {/* Headline */}
            <motion.h1
              variants={itemVariants}
              className="mb-6 font-heading text-4xl font-bold leading-tight tracking-tight md:text-5xl lg:text-6xl"
            >
              Reach the Summit of DSA —{" "}
              <span className="text-gradient">Topics & Patterns</span>{" "}
              Learning
            </motion.h1>

            {/* Subtext */}
            <motion.p
              variants={itemVariants}
              className="mb-8 text-lg text-muted-foreground md:text-xl"
            >
              Structured roadmaps, handwritten notes, and curated practice to help you master DSA and crack interviews confidently.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              variants={itemVariants}
              className="flex flex-col items-center justify-center gap-4 sm:flex-row md:justify-start"
            >
              <Button variant="hero" size="xl" asChild className="group relative overflow-hidden">
                <a href="#topic-wise">
                  <span className="relative z-10 flex items-center gap-2">
                    Explore Topic-Wise DSA
                    <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </span>
                  {/* Shimmer overlay */}
                  <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover:animate-[shimmer_0.6s_ease]" />
                </a>
              </Button>
              <Button variant="outline" size="xl" asChild className="group">
                <a href="#pattern-wise">
                  Explore Pattern-Wise DSA
                </a>
              </Button>
            </motion.div>

            {/* Trust tags */}
            <motion.div
              variants={itemVariants}
              className="mt-10 flex flex-wrap items-center justify-center gap-3 md:justify-start"
            >
              {trustTags.map((tag, i) => (
                <motion.div
                  key={tag}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.8 + i * 0.1, duration: 0.4 }}
                  className="flex items-center gap-2 rounded-full bg-card px-4 py-2 text-sm font-medium shadow-card ring-1 ring-border/50"
                >
                  <CheckCircle className="h-4 w-4 text-success" />
                  {tag}
                </motion.div>
              ))}
            </motion.div>

            {/* Notes store cross-sell */}
            <motion.div
              variants={itemVariants}
              className="mt-6 flex justify-center md:justify-start"
            >
              <Link
                to="/store"
                className="inline-flex items-center gap-2 rounded-full border border-border/50 bg-card/80 px-4 py-2 text-xs font-medium text-muted-foreground shadow-sm transition-all duration-200 hover:border-primary/40 hover:text-primary hover:shadow-card"
              >
                📘 Want to buy notes?
                <span className="font-semibold text-primary">Go to Notes Store →</span>
              </Link>
            </motion.div>

          </motion.div>

          {/* Hero illustration */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <HeroIllustration className="hidden md:block" />
          </motion.div>
        </div>

        {/* Scroll indicator — centered below full grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="mt-8 flex justify-center"
        >
          <a
            href="#learning-paths"
            aria-label="Scroll down"
            onClick={(e) => {
              e.preventDefault();
              const el = document.getElementById("learning-paths");
              if (!el) return;
              const rect = el.getBoundingClientRect();
              const navbarOffset = 80;
              const targetY = window.scrollY + rect.top - (window.innerHeight / 2 - rect.height / 2) - navbarOffset;
              window.scrollTo({ top: Math.max(targetY, 0), behavior: "smooth" });
            }}
            className="text-muted-foreground transition-colors hover:text-primary"
          >
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            >
              <ChevronDown className="h-6 w-6" />
            </motion.div>
          </a>
        </motion.div>
      </div>
    </section>
  );
}