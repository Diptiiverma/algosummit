import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, Zap, CheckCircle2, MessageCircle, ArrowRight } from "lucide-react";

const learningPaths = [
  {
    id: "topic",
    icon: Brain,
    label: "Topic-Wise Learning",
    href: "/#topic-wise",
    color: "from-violet-500 to-purple-600",
    softBg: "bg-violet-50 dark:bg-violet-950/30",
    border: "border-violet-200 dark:border-violet-800",
    checkColor: "text-violet-500",
    ctaColor: "bg-violet-600 hover:bg-violet-700",
    points: [
      "Deep conceptual understanding",
      "Step-by-step learning",
      "Strong fundamentals",
    ],
  },
  {
    id: "pattern",
    icon: Zap,
    label: "Pattern-Wise Learning",
    href: "/#pattern-wise",
    color: "from-orange-400 to-orange-500",
    softBg: "bg-orange-50 dark:bg-orange-950/30",
    border: "border-orange-200 dark:border-orange-800",
    checkColor: "text-orange-500",
    ctaColor: "bg-orange-500 hover:bg-orange-600",
    points: [
      "Fast problem recognition",
      "Interview-focused solving",
      "Strategy based approach",
    ],
  },
];

function LearningCard({
  path,
  index,
  onHover,
  onLeave
}: {
  path: typeof learningPaths[0];
  index: number;
  onHover: () => void;
  onLeave: () => void;
}) {
  const Icon = path.icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      className={`rounded-2xl border ${path.border} ${path.softBg} overflow-hidden flex flex-col cursor-pointer transition-shadow hover:shadow-xl`}
    >
      {/* Header */}
      <div className={`bg-gradient-to-r ${path.color} p-4 flex items-center gap-3`}>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur">
          <Icon className="h-5 w-5 text-white" />
        </div>
        <div className="font-heading text-base font-bold text-white">{path.label}</div>
      </div>

      {/* Points */}
      <ul className="p-4 space-y-2 flex-1">
        {path.points.map((pt, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
            <CheckCircle2 className={`mt-0.5 h-4 w-4 shrink-0 ${path.checkColor}`} />
            {pt}
          </li>
        ))}
      </ul>

      {/* CTA */}
      <div className="px-4 pb-4">
        <a
          href={path.href}
          className={`group flex w-full items-center justify-center gap-2 rounded-xl ${path.ctaColor} px-4 py-2.5 text-sm font-semibold text-white transition-all duration-200`}
        >
          Start This Path
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </a>
      </div>
    </motion.div>
  );
}

export default function ComparisonSection() {
  const [hoveredSection, setHoveredSection] = useState<"topic" | "pattern" | null>(null);

  return (
    <section className="py-16 scroll-mt-4 overflow-hidden" id="comparison">
      <div className="container relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto mb-8 max-w-2xl text-center"
        >
          <h2 className="mb-2 font-heading text-3xl font-bold md:text-4xl">
            Not sure which learning path fits you?
          </h2>
          <p className="text-muted-foreground">Quick overview to guide your choice</p>
        </motion.div>

        <div className="mx-auto max-w-2xl relative">
          {/* Decorative Images - Desktop Only */}
          {/* Topic Wise Boy */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className={`absolute -left-[320px] top-0 hidden xl:block w-72 pointer-events-none character-transition ${hoveredSection === "topic"
              ? "scale-105 glow-purple z-20 brightness-110"
              : hoveredSection === "pattern"
                ? "opacity-30 blur-[3px] scale-95 z-10"
                : "opacity-100 blur-0 scale-100 animate-float-slow z-10"
              }`}
          >
            <img
              src="/topic-wise.png"
              alt="Topic-wise illustration"
              className="w-full h-auto animate-pulse-slow text-purple-500"
            />
          </motion.div>

          {/* Pattern Wise Girl */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className={`absolute -right-[320px] top-0 hidden xl:block w-72 pointer-events-none character-transition ${hoveredSection === "pattern"
              ? "scale-105 glow-orange z-20 brightness-110"
              : hoveredSection === "topic"
                ? "opacity-30 blur-[3px] scale-95 z-10"
                : "opacity-100 blur-0 scale-100 animate-float-slow z-10"
              }`}
          >
            <img
              src="/pattern-wise.png"
              alt="Pattern-wise illustration"
              className="w-full h-auto animate-pulse-slow text-orange-500"
            />
          </motion.div>

          <div className="grid gap-5 md:grid-cols-2 relative z-10">
            {learningPaths.map((path, i) => (
              <LearningCard
                key={path.id}
                path={path}
                index={i}
                onHover={() => setHoveredSection(path.id as "topic" | "pattern")}
                onLeave={() => setHoveredSection(null)}
              />
            ))}
          </div>
        </div>

        {/* PathBot CTA — more prominent */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-8 flex justify-center"
        >
          <button
            onClick={() => window.dispatchEvent(new Event("open-path-bot"))}
            className="group inline-flex items-center gap-2.5 rounded-xl border border-violet-300 dark:border-violet-700 bg-violet-50 dark:bg-violet-950/40 px-5 py-3 text-sm font-semibold text-violet-700 dark:text-violet-300 hover:bg-violet-100 dark:hover:bg-violet-900/50 hover:border-violet-400 transition-all duration-200 shadow-sm"
          >
            <MessageCircle className="h-4 w-4 shrink-0" />
            Still confused? Ask Path Bot →
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 shrink-0" />
          </button>
        </motion.div>
      </div>
    </section>
  );
}
