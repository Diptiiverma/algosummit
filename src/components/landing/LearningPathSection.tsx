import { BookOpen, GitBranch, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const paths = [
  {
    icon: BookOpen,
    title: "Topic-Wise DSA",
    description: "Learn DSA organized by topics — Arrays, Trees, Graphs, DP, and more. Perfect for building strong fundamentals step by step.",
    color: "bg-primary/10 text-primary",
    href: "#topic-wise",
  },
  {
    icon: GitBranch,
    title: "Pattern-Wise DSA",
    description: "Master DSA through common problem-solving patterns — Sliding Window, Two Pointers, BFS/DFS, and more. Ideal for interview prep.",
    color: "bg-accent/20 text-accent-foreground",
    href: "#pattern-wise",
  },
];

export default function LearningPathSection() {
  return (
    <section className="py-20 scroll-mt-24" id="learning-paths">
      <div className="container min-h-[calc(100vh-96px)] flex flex-col justify-center relative -translate-y-6 md:-translate-y-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto mb-12 max-w-2xl text-center"
        >
          <h2 className="mb-4 font-heading text-3xl font-bold md:text-4xl">
            Choose Your Learning Path
          </h2>
          <p className="text-muted-foreground">
            Two proven approaches to mastering Data Structures and Algorithms
          </p>
        </motion.div>

        <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
          {paths.map((path, i) => (
            <motion.div
              key={path.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="group rounded-2xl border border-border/50 bg-card p-8 shadow-card transition-all duration-300 hover:shadow-card-hover"
            >
              <div className={`mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl ${path.color}`}>
                <path.icon className="h-6 w-6" />
              </div>
              <h3 className="mb-3 font-heading text-xl font-bold">{path.title}</h3>
              <p className="mb-6 text-sm text-muted-foreground leading-relaxed">{path.description}</p>
              <Button variant="ghost" size="sm" className="group-hover:text-primary" asChild>
                <a href={path.href}>
                  Explore <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </a>
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
