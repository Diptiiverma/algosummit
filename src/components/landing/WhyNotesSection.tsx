import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Brain, Brackets, Briefcase, TrendingUp, Layers, ArrowLeft, ArrowRight, Sparkles, FileText, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const blocks = [
  {
    icon: Brain,
    title: "Master the Concepts — Not Just the Answers",
    points: [
      "Clear handwritten explanations for every concept",
      "Step-by-step logic behind each solution",
      "Understand why the solution works",
      "Visual thinking for better problem solving",
    ],
  },
  {
    icon: Brackets,
    title: "Everything You Need — In One Place",
    points: [
      "Clean and readable code implementations",
      "Line-by-line logic breakdown",
      "Intuition explained in simple language",
      "Idea → Approach → Final Solution",
    ],
  },
  {
    icon: Layers,
    title: "Structured Learning Path",
    points: [
      "Organized topic-wise roadmap",
      "Pattern recognition guidance",
      "Step-by-step learning flow",
      "Everything structured in one system",
    ],
  },
  {
    icon: Briefcase,
    title: "Practice Real Interview Questions",
    points: [
      "Frequently asked interview problems",
      "Curated must-solve question sets",
      "Difficulty-wise structured practice",
      "Real interview patterns covered",
    ],
  },
  {
    icon: TrendingUp,
    title: "From Confusion to Confidence",
    points: [
      "Strong conceptual foundation",
      "Faster problem-solving ability",
      "Structured thinking approach",
      "Confidence to solve unseen problems",
    ],
  },
  {
    icon: Sparkles,
    title: "Interview Ready Preparation",
    points: [
      "Covers 15+ important DSA patterns",
      "Designed for coding interviews",
      "Helps crack product-based companies",
      "Saves 100+ hours of scattered learning",
    ],
  },
];

export default function WhyNotesSection() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);

  const update = () => {
    const el = ref.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    const EPS = 2;
    setCanLeft(scrollLeft > EPS);
    setCanRight(scrollLeft + clientWidth < scrollWidth - EPS);
  };

  useEffect(() => {
    const el = ref.current;
    const handler: EventListener = () => update();
    requestAnimationFrame(update);
    const t = setTimeout(update, 300);
    el?.addEventListener("scroll", handler, { passive: true });
    window.addEventListener("resize", handler, { passive: true });
    return () => {
      clearTimeout(t);
      el?.removeEventListener("scroll", handler);
      window.removeEventListener("resize", handler);
    };
  }, []);

  const scrollByAmount = (amount: number) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: amount, behavior: "smooth" });
  };

  return (
    <section className="py-12 sm:py-20 bg-card/50" id="why-notes">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto mb-8 sm:mb-10 max-w-3xl text-center"
        >
          <h2 className="mb-3 sm:mb-4 font-heading text-2xl sm:text-3xl md:text-4xl font-bold">
            Why These Handwritten DSA Notes Work
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground px-4">
            More than just notes — a structured system to learn DSA faster, solve problems confidently, and crack coding interviews.
          </p>
        </motion.div>

        <div className="relative group/scroll">
          <div
            ref={ref}
            className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth gap-4 sm:gap-6 pb-6 no-scrollbar"
            style={{
              paddingLeft: "1rem",
              paddingRight: "1rem",
            } as React.CSSProperties}
          >
            {blocks.map((b, i) => (
              <motion.div
                key={b.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="snap-start shrink-0 w-[280px] sm:w-[340px] md:w-[380px] rounded-2xl border border-border/50 bg-card/80 p-5 sm:p-6 shadow-card hover:border-primary/30 transition-all duration-300"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/20 shadow-[0_0_15px_rgba(139,92,246,0.15)] mb-4">
                  <b.icon className="h-6 w-6" />
                </div>
                <h3 className="font-heading text-base sm:text-lg font-bold mb-3">{b.title}</h3>
                <ul className="space-y-2 text-xs sm:text-sm text-muted-foreground">
                  {b.points.map((p) => (
                    <li key={p} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>

          {/* Mobile Scroll Hint Fade */}
          <div className="absolute top-0 right-0 h-full w-20 bg-gradient-to-l from-background/30 to-transparent pointer-events-none md:hidden opacity-0 group-hover/scroll:opacity-100 transition-opacity" />

          {/* Navigation Controls */}
          <div className="flex">
            {canLeft && (
              <button
                aria-label="Scroll left"
                onClick={() => scrollByAmount(-300)}
                className="group absolute -left-4 sm:left-2 top-1/2 -translate-y-1/2 rounded-full border border-border/50 bg-card/70 backdrop-blur-md shadow-lg w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center transition-all hover:scale-110 active:scale-95 z-10 hover:bg-primary/10 hover:border-primary/30"
              >
                <ArrowLeft className="h-5 w-5 text-foreground/80 group-hover:text-foreground" />
              </button>
            )}
            {canRight && (
              <button
                aria-label="Scroll right"
                onClick={() => scrollByAmount(300)}
                className="group absolute -right-4 sm:right-2 top-1/2 -translate-y-1/2 rounded-full border border-border/50 bg-card/70 backdrop-blur-md shadow-lg w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center transition-all hover:scale-110 active:scale-95 z-10 hover:bg-primary/10 hover:border-primary/30"
              >
                <ArrowRight className="h-5 w-5 text-foreground/80 group-hover:text-foreground" />
              </button>
            )}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto mt-12 text-center"
        >
          <a
            href="/store"
            className="inline-flex items-center gap-2.5 rounded-full border border-primary/20 bg-primary/10 px-6 py-3 text-sm font-semibold text-primary shadow-[0_0_20px_rgba(139,92,246,0.1)] transition-all hover:bg-primary/20 hover:shadow-[0_0_25px_rgba(139,92,246,0.2)] hover:scale-105 active:scale-95"
          >
            <FileText className="h-4 w-4" />
            See Free Sample Notes
          </a>
        </motion.div>
      </div>
    </section>
  );
}
