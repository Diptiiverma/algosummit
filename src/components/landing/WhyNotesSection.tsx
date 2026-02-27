import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Brain, Brackets, Briefcase, TrendingUp, Layers, ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const blocks = [
  {
    icon: Brain,
    title: "Understand Concepts — Not Just Solutions",
    points: [
      "Clear handwritten code for every concept",
      "Step-by-step logic explanation",
      "Deep intuition behind why the solution works",
      "Visual understanding of problem solving",
    ],
  },
  {
    icon: Brackets,
    title: "Everything You Need in One Place",
    points: [
      "Clean code implementations",
      "Logic breakdown line-by-line",
      "Intuition explained in simple language",
      "Stepwise approach from idea → solution",
    ],
  },
  {
    icon: Briefcase,
    title: "Practice What Companies Actually Ask",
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
      "Better problem-solving speed",
      "Structured thinking approach",
      "Confidence to solve unseen problems",
    ],
  },
  {
    icon: Layers,
    title: "No More Scattered Learning",
    points: [
      "Organized topic-wise structure",
      "Pattern recognition guidance",
      "Step-by-step learning flow",
      "Everything in one place",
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
    const handler = () => update();
    requestAnimationFrame(update);
    const t = setTimeout(update, 300);
    el?.addEventListener("scroll", handler, { passive: true });
    window.addEventListener("resize", handler, { passive: true } as any);
    return () => {
      clearTimeout(t);
      el?.removeEventListener("scroll", handler);
      window.removeEventListener("resize", handler as any);
    };
  }, []);

  const scrollByAmount = (amount: number) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: amount, behavior: "smooth" });
  };

  return (
    <section className="py-20 bg-card/50" id="why-notes">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto mb-10 max-w-3xl text-center"
        >
          <h2 className="mb-4 font-heading text-3xl font-bold md:text-4xl">
            Why My Handwritten Notes?
          </h2>
          <p className="text-muted-foreground">
            More than notes — a complete system to help you understand, apply, and crack interviews with confidence.
          </p>
        </motion.div>

        <div className="relative">
          <div
            ref={ref}
            className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth gap-4 pb-4"
            style={{
              scrollbarWidth: "none",
              paddingLeft: "1.5rem",
              paddingRight: "1.5rem",
            } as React.CSSProperties}
          >
            {blocks.map((b, i) => (
              <motion.div
                key={b.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="snap-start shrink-0 w-[300px] sm:w-[340px] rounded-2xl border border-border/50 bg-card p-6 shadow-card"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <b.icon className="h-6 w-6" />
                </div>
                <h3 className="mt-3 font-heading text-lg font-bold">{b.title}</h3>
                <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
                  {b.points.map((p) => (
                    <li key={p} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 rounded-full bg-primary" />
                      {p}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>

          {/* Edge fades removed per request */}

          {canLeft && (
            <button
              aria-label="Scroll left"
              onClick={() => scrollByAmount(-360)}
              className="group absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/3 rounded-full border border-border/50 bg-card/70 backdrop-blur-md shadow-lg w-10 h-10 flex items-center justify-center transition-transform hover:scale-110 hover:shadow-xl"
            >
              <ArrowLeft className="h-5 w-5 text-foreground/80 group-hover:text-foreground" />
            </button>
          )}
          {canRight && (
            <button
              aria-label="Scroll right"
              onClick={() => scrollByAmount(360)}
              className="group absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/3 rounded-full border border-border/50 bg-card/70 backdrop-blur-md shadow-lg w-10 h-10 flex items-center justify-center transition-transform hover:scale-110 hover:shadow-xl"
            >
              <ArrowRight className="h-5 w-5 text-foreground/80 group-hover:text-foreground" />
            </button>
          )}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto mt-10 text-center"
        >
          <a
            href="/store"
            className="inline-flex items-center gap-2 rounded-full border border-border/50 bg-card px-6 py-3 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-muted"
          >
            📘 Preview Notes Free — No Payment Required →
          </a>
        </motion.div>
      </div>
    </section>
  );
}
