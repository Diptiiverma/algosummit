import { motion } from "framer-motion";
import { Brain, Zap, CheckCircle2 } from "lucide-react";

const learningPaths = [
  {
    id: "topic",
    icon: Brain,
    label: "Topic-Wise Learning",
    sublabel: "Concept-First Approach",
    color: "from-violet-500 to-purple-600",
    softBg: "bg-violet-50 dark:bg-violet-950/30",
    border: "border-violet-200 dark:border-violet-800",
    accent: "text-violet-600 dark:text-violet-400",
    checkColor: "text-violet-500",
    means: {
      title: "What it actually means",
      points: [
        "Study one data structure or algorithm deeply",
        "Understand theory → implementation → all problem types",
        "Move step-by-step from basics to advanced",
      ],
    },
    learns: {
      title: "What your brain learns",
      points: [
        "Why things work internally",
        "Strong conceptual clarity",
        "Confident implementation from scratch",
      ],
    },
  },
  {
    id: "pattern",
    icon: Zap,
    label: "Pattern-Wise Learning",
    sublabel: "Problem-Solving Approach",
    color: "from-amber-400 to-orange-500",
    softBg: "bg-amber-50 dark:bg-amber-950/30",
    border: "border-amber-200 dark:border-amber-800",
    accent: "text-amber-600 dark:text-amber-400",
    checkColor: "text-amber-500",
    means: {
      title: "What it actually means",
      points: [
        "Learn how problems repeat in patterns",
        "Focus on recognizing problem types quickly",
        "Apply proven templates & strategies",
      ],
    },
    learns: {
      title: "What your brain learns",
      points: [
        "Lightning-fast problem recognition",
        "Interview speed & confidence",
        "Structured solution thinking",
      ],
    },
  },
];

function LearningCard({ path }: { path: typeof learningPaths[0] }) {
  const Icon = path.icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className={`rounded-2xl border ${path.border} ${path.softBg} overflow-hidden`}
    >
      <div className={`bg-gradient-to-r ${path.color} p-5 flex items-center gap-3`}>
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 backdrop-blur">
          <Icon className="h-6 w-6 text-white" />
        </div>
        <div>
          <div className="font-heading text-lg font-bold text-white">{path.label}</div>
          <div className="text-xs text-white/80">{path.sublabel}</div>
        </div>
      </div>

      <div className="grid gap-4 p-5 sm:grid-cols-2">
        <div className="rounded-xl border border-border/40 bg-card p-4">
          <div className={`mb-3 text-xs font-bold uppercase tracking-wider ${path.accent}`}>
            {path.means.title}
          </div>
          <ul className="space-y-2">
            {path.means.points.map((pt, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-current ${path.accent}`} />
                {pt}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-border/40 bg-card p-4">
          <div className={`mb-3 text-xs font-bold uppercase tracking-wider ${path.accent}`}>
            {path.learns.title}
          </div>
          <ul className="space-y-2">
            {path.learns.points.map((pt, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className={`mt-0.5 h-4 w-4 shrink-0 ${path.checkColor}`} />
                {pt}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.div>
  );
}

export default function ComparisonSection() {
  return (
    <section className="py-20" id="comparison">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto mb-10 max-w-2xl text-center"
        >
          <h2 className="mb-3 font-heading text-3xl font-bold md:text-4xl">
            How Each Path Works
          </h2>
          <p className="text-muted-foreground">
            Understand what you'll actually learn — and how your brain will grow
          </p>
        </motion.div>

        <div className="mx-auto max-w-5xl grid gap-6 md:grid-cols-2">
          {learningPaths.map((path) => (
            <LearningCard key={path.id} path={path} />
          ))}
        </div>
      </div>
    </section>
  );
}