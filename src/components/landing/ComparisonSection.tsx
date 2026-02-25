import { motion } from "framer-motion";
import { ArrowRight, ArrowDown } from "lucide-react";

const rows = [
  { feature: "Approach", topic: "Learn each DS/Algo individually", pattern: "Learn recurring problem patterns" },
  { feature: "Best For", topic: "Building strong fundamentals", pattern: "Interview preparation" },
  { feature: "Structure", topic: "Arrays → Trees → Graphs → DP", pattern: "Sliding Window → Two Pointers → BFS/DFS" },
  { feature: "Difficulty", topic: "Beginner to Advanced", pattern: "Intermediate to Advanced" },
  { feature: "Problem Count", topic: "200+ curated problems", pattern: "150+ pattern-based problems" },
];

export default function ComparisonSection() {
  return (
    <section className="py-20">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto mb-12 max-w-2xl text-center"
        >
          <h2 className="mb-4 font-heading text-3xl font-bold md:text-4xl">
            Topic-Wise vs Pattern-Wise
          </h2>
          <p className="text-muted-foreground">Choose the approach that fits your learning style</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-border/50 bg-card shadow-card"
        >
          {/* Header */}
          <div className="grid grid-cols-3 border-b border-border/50 bg-muted/50">
            <div className="px-6 py-4 text-sm font-bold text-muted-foreground">Feature</div>
            <div className="px-6 py-4 text-sm font-bold text-primary">Topic-Wise</div>
            <div className="px-6 py-4 text-sm font-bold text-accent-foreground">Pattern-Wise</div>
          </div>
          {rows.map((row, i) => (
            <div key={row.feature} className={`grid grid-cols-3 ${i < rows.length - 1 ? "border-b border-border/30" : ""}`}>
              <div className="px-6 py-4 text-sm font-medium">{row.feature}</div>
              <div className="px-6 py-4 text-sm text-muted-foreground">{row.topic}</div>
              <div className="px-6 py-4 text-sm text-muted-foreground">{row.pattern}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
