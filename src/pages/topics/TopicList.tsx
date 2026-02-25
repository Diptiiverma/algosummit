import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

const topics = [
  { title: "Array", slug: "array" },
  { title: "String", slug: "string" },
  { title: "Linked List", slug: "linked-list" },
  { title: "Stack", slug: "stack" },
  { title: "Queue", slug: "queue" },
  { title: "Heap", slug: "heap" },
  { title: "Binary Search", slug: "binary-search" },
  { title: "Tree", slug: "tree" },
  { title: "Graph", slug: "graph" },
  { title: "Dynamic Programming", slug: "dp" },
  { title: "Recursion", slug: "recursion" },
];

export default function TopicList() {
  return (
    <section className="py-16">
      <div className="container">
        <div className="mx-auto mb-8 max-w-2xl text-center">
          <h2 className="font-heading text-3xl font-bold md:text-4xl">DSA Playlist</h2>
        </div>
        <div className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((t, i) => (
            <motion.div
              key={t.slug}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="rounded-2xl border border-border/50 bg-card p-6 shadow-card"
            >
              <div className="mb-2 font-heading text-lg font-bold">{t.title}</div>
              <div className="mb-6 text-sm text-muted-foreground">Learn from Basics to Advanced</div>
              <Button variant="outline" asChild className="w-full">
                <Link to={`/topics/${t.slug}`}>Start Learning</Link>
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
