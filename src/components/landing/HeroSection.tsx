import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle, BookOpen, Map } from "lucide-react";
import { motion } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import HeroIllustration from "./HeroIllustration";

const trustBadges = [
  "Structured roadmap",
  "Company interview prep",
  "Handwritten notes",
];



// ── Ripple effect hook ─────────────────────────────────────────
function RippleButton({ children, className, asChild, ...props }: React.ComponentProps<typeof Button> & { asChild?: boolean }) {
  const [ripples, setRipples] = useState<{ x: number; y: number; id: number }[]>([]);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now();
    setRipples((prev) => [...prev, { x, y, id }]);
    setTimeout(() => setRipples((prev) => prev.filter((r) => r.id !== id)), 700);
  };

  return (
    <Button {...props} className={`${className} relative overflow-hidden`} onClick={handleClick}>
      {children}
      {ripples.map((r) => (
        <span
          key={r.id}
          className="pointer-events-none absolute rounded-full bg-white/30 animate-[ripple_0.7s_ease-out_forwards]"
          style={{
            left: r.x - 10,
            top: r.y - 10,
            width: 20,
            height: 20,
          }}
        />
      ))}
    </Button>
  );
}

const containerVariants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.13 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 32, filter: "blur(4px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
    },
  },
};

export default function HeroSection() {
  

  return (
    <section className="relative overflow-hidden pt-8 pb-6 md:pt-14 md:pb-10">

      {/* ── Custom cursor glow (follows mouse) ── */}
      <CursorGlow />

      {/* ── Background decoration blobs ── */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Top-right orb */}
        <motion.div
          className="absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full"
          style={{ background: "radial-gradient(circle, hsl(var(--primary) / 0.18) 0%, transparent 70%)" }}
          animate={{ scale: [1, 1.1, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        {/* Bottom-left orb */}
        <motion.div
          className="absolute -bottom-32 -left-32 h-[400px] w-[400px] rounded-full"
          style={{ background: "radial-gradient(circle, hsl(var(--accent) / 0.14) 0%, transparent 70%)" }}
          animate={{ scale: [1, 1.08, 1], opacity: [0.6, 0.9, 0.6] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        />
        {/* Center glow */}
        <motion.div
          className="absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ background: "radial-gradient(circle, hsl(var(--primary) / 0.05) 0%, transparent 60%)" }}
          animate={{ scale: [1, 1.12, 1] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 4 }}
        />
        {/* Noise grain overlay */}
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
            backgroundRepeat: "repeat",
            backgroundSize: "128px",
          }}
        />
      </div>

      <div className="container relative">
        <div className="grid items-center gap-10 md:grid-cols-[1fr_480px]">

          {/* ── LEFT: Content ── */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="relative z-10 mx-auto max-w-3xl text-center md:text-left md:pr-6 flex flex-col"
          >
            {/* Badge */}
            <motion.div variants={itemVariants}>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary ring-1 ring-primary/20 cursor-default select-none">
                <motion.span
                  className="h-2 w-2 rounded-full bg-primary"
                  animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                  transition={{ duration: 1.8, repeat: Infinity }}
                />
                DSA Learning Reimagined
              </div>
            </motion.div>

            {/* Headline */}
            <motion.h1
              variants={itemVariants}
              className="mb-4 font-heading text-[1.75rem] font-bold leading-tight tracking-tight sm:text-3xl md:text-4xl lg:text-5xl"
            >
              Reach the Summit of DSA{" "}
              <span className="inline-block text-gradient relative">
                Structured Learning System
                {/* Underline animated */}
                <motion.span
                  className="absolute -bottom-1 left-0 h-[2px] rounded-full"
                  style={{ background: "linear-gradient(90deg, hsl(var(--primary)), hsl(var(--accent)))" }}
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 1, delay: 1, ease: [0.22, 1, 0.36, 1] }}
                />
              </span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              variants={itemVariants}
              className="mb-6 text-base text-muted-foreground md:text-lg leading-relaxed"
            >
              Go from{" "}
              <span className="font-semibold text-foreground">confused</span> to{" "}
              <span className="font-semibold text-foreground">confident</span> in Data Structures &amp; Algorithms
            </motion.p>

            {/* ── CTA Buttons ── */}
            <motion.div
              variants={itemVariants}
              className="flex flex-col items-center justify-center gap-3 sm:flex-row md:justify-start"
            >
              {/* 1st: Start Learning */}
              <motion.div
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="w-full max-w-[260px] sm:w-auto"
              >
                <Button
                  variant="hero"
                  size="default"
                  asChild
                  className="group relative w-full overflow-hidden shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-shadow duration-300"
                >
                  <a href="#learning-paths">
                    <span className="relative z-10 flex items-center justify-center gap-2">
                      Start Learning
                      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
                    </span>
                    {/* Shimmer sweep */}
                    <motion.span
                      className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent"
                      animate={{ translateX: ["-100%", "200%"] }}
                      transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 1.5, ease: "easeInOut" }}
                    />
                  </a>
                </Button>
              </motion.div>

              {/* 2nd: Explore Notes */}
              <motion.div
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="w-full max-w-[260px] sm:w-auto"
              >
                <Button
                  variant="accent"
                  size="default"
                  asChild
                  className="group w-full relative overflow-hidden shadow-md shadow-accent/20 hover:shadow-accent/35 transition-shadow duration-300"
                >
                  <Link to="/store">
                    <span className="flex items-center justify-center gap-2">
                      <motion.span
                        animate={{ rotate: [0, 0, -10, 10, 0] }}
                        transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 3 }}
                      >
                        <BookOpen className="h-4 w-4" />
                      </motion.span>
                      Explore Notes
                      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
                    </span>
                  </Link>
                </Button>
              </motion.div>

              {/* 3rd: View Roadmap — frosted glass */}
              <motion.div
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="group w-full max-w-[260px] sm:w-auto"
              >
                <Link
                  to="/roadmap"
                  className="relative flex h-10 items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/5 px-6 text-sm font-semibold text-foreground backdrop-blur-md transition-all duration-300 hover:border-primary/40 hover:bg-primary/10 hover:shadow-md hover:shadow-primary/15 whitespace-nowrap overflow-hidden"
                >
                  <Map className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors duration-300" />
                  View Roadmap
                  <ArrowRight className="h-4 w-4 text-muted-foreground transition-all duration-300 group-hover:translate-x-1 group-hover:text-primary" />
                  {/* Border glow on hover */}
                  <span className="pointer-events-none absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{ boxShadow: "inset 0 0 20px hsl(var(--primary) / 0.08)" }} />
                </Link>
              </motion.div>
            </motion.div>

            {/* ── Trust badges ── */}
            <motion.div
              variants={itemVariants}
              className="mt-6 flex flex-wrap items-center justify-center gap-2 md:justify-start"
            >
              {trustBadges.map((badge, i) => (
                <motion.div
                  key={badge}
                  initial={{ opacity: 0, scale: 0.85, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ delay: 0.9 + i * 0.12, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ scale: 1.05, y: -1 }}
                  className="flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 text-xs font-medium shadow-card ring-1 ring-border/50 whitespace-nowrap cursor-default transition-shadow hover:shadow-md hover:ring-primary/20"
                >
                  <CheckCircle className="h-3.5 w-3.5 text-success shrink-0" />
                  {badge}
                </motion.div>
              ))}
            </motion.div>


          </motion.div>

          {/* ── RIGHT: Illustration ── */}
          <motion.div
            initial={{ opacity: 0, x: 50, filter: "blur(8px)" }}
            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.9, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="-ml-10"
          >
            <HeroIllustration className="hidden md:block" />
          </motion.div>

        </div>
      </div>

      {/* ── Ripple keyframe in style tag ── */}
      <style>{`
        @keyframes ripple {
          0% { transform: scale(1); opacity: 0.6; }
          100% { transform: scale(20); opacity: 0; }
        }
      `}</style>
    </section>
  );
}

// ── Subtle cursor glow that follows mouse ─────────────────────
function CursorGlow() {
  const [pos, setPos] = useState({ x: -200, y: -200 });
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const move = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      setVisible(true);
    };
    const hide = () => setVisible(false);
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseleave", hide);
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseleave", hide);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed z-0 transition-opacity duration-300"
      style={{
        opacity: visible ? 1 : 0,
        left: pos.x - 200,
        top: pos.y - 200,
        width: 400,
        height: 400,
        background: "radial-gradient(circle, hsl(var(--primary) / 0.06) 0%, transparent 60%)",
        borderRadius: "50%",
        transform: "translate(0, 0)",
        willChange: "left, top",
      }}
    />
  );
}