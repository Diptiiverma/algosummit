import { motion } from "framer-motion";
import { Brain, Zap, CheckCircle2, MessageCircle } from "lucide-react";

const learningPaths = [
  {
    id: "topic",
    icon: Brain,
    label: "Topic-Wise Learning",
    color: "from-violet-500 to-purple-600",
    softBg: "bg-violet-50 dark:bg-violet-950/30",
    border: "border-violet-200 dark:border-violet-800",
    accent: "text-violet-600 dark:text-violet-400",
    checkColor: "text-violet-500",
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
    color: "from-amber-400 to-orange-500",
    softBg: "bg-amber-50 dark:bg-amber-950/30",
    border: "border-amber-200 dark:border-amber-800",
    accent: "text-amber-600 dark:text-amber-400",
    checkColor: "text-amber-500",
    points: [
      "Fast problem recognition",
      "Interview-focused solving",
      "Strategy based approach",
    ],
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
      <div className={`bg-gradient-to-r ${path.color} p-4 flex items-center gap-3`}>
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 backdrop-blur">
          <Icon className="h-6 w-6 text-white" />
        </div>
        <div>
          <div className="font-heading text-base font-bold text-white">{path.label}</div>
        </div>
      </div>

      <ul className="p-4 space-y-2">
        {path.points.map((pt, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
            <CheckCircle2 className={`mt-0.5 h-4 w-4 shrink-0 ${path.checkColor}`} />
            {pt}
          </li>
        ))}
      </ul>
    </motion.div>
  );
}

export default function ComparisonSection() {
  return (
    <section className="py-16" id="comparison">
      <div className="container">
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

        <div className="mx-auto max-w-4xl grid gap-5 md:grid-cols-2">
          {learningPaths.map((path) => (
            <LearningCard key={path.id} path={path} />
          ))}
        </div>

        <div className="mt-6 flex justify-center">
          <button
            onClick={() => window.dispatchEvent(new Event("open-path-bot"))}
            className="inline-flex items-center gap-2 rounded-xl border border-border/60 bg-card px-4 py-2 text-sm font-semibold hover:border-violet-400 hover:bg-violet-50 dark:hover:bg-violet-950/30 transition-colors"
          >
            <MessageCircle className="h-4 w-4 text-violet-600" />
            Still confused? Ask Path Bot for a personalized recommendation.
          </button>
        </div>
      </div>
    </section>
  );
}
