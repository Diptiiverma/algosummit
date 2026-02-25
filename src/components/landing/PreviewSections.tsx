import { useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, ListChecks, Notebook, Layers, ArrowLeft, ArrowRight } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";

interface NotePreview {
  title: string;
  difficulty: string;
  description: string;
  price: string;
}

const roadmapLevels = [
  {
    name: "Level 1 – Beginner (Foundation)",
    topics: ["Pattern Problems", "Arrays", "2D Arrays", "Strings", "Basic Sorting", "Time & Space Complexity"],
  },
  {
    name: "Level 2 – Strong Foundation",
    topics: ["Linked List", "Stack", "Queue"],
  },
  {
    name: "Level 3 – Intermediate Techniques",
    topics: ["Binary Search", "Two Pointers", "Sliding Window"],
  },
  {
    name: "Level 4 – Trees & Graphs",
    topics: ["Trees", "BST", "Graph Basics", "BFS", "DFS"],
  },
  {
    name: "Level 5 – Advanced Interview Prep",
    topics: ["Greedy", "Backtracking", "Dynamic Programming"],
  },
];

const problemSet = [
  { name: "Two Sum", platform: "LeetCode", difficulty: "Easy", topic: "Arrays", url: "https://leetcode.com/problems/two-sum/" },
  { name: "Maximum Subarray", platform: "NeetCode", difficulty: "Medium", topic: "Arrays", url: "https://neetcode.io/problems/maximum-subarray" },
  { name: "Product of Array Except Self", platform: "GFG", difficulty: "Medium", topic: "Arrays", url: "https://www.geeksforgeeks.org/product-of-array-except-self/" },
];

const notesList = [
  { title: "Arrays Notes" },
  { title: "Dynamic Programming Notes" },
];

function tagColor(d: string) {
  if (d === "Easy") return "bg-success/10 text-success border-success/20";
  if (d === "Medium") return "bg-accent/20 text-accent-foreground border-accent/30";
  return "bg-destructive/10 text-destructive border-destructive/20";
}

function RoadmapCard() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [studied, setStudied] = useState<Record<string, boolean>>({});

  return (
    <div className="rounded-2xl border border-border/50 bg-card p-6 shadow-card transition-all duration-300 hover:shadow-card-hover">
      <div className="mb-4 flex items-center gap-3">
        <Layers className="h-5 w-5 text-primary" />
        <h4 className="font-heading text-lg font-bold">Structured Learning Roadmap</h4>
      </div>
      <p className="mb-4 text-sm text-muted-foreground">
        Follow a step-by-step sequence of topics designed to build strong DSA fundamentals and advanced problem-solving skills.
      </p>
      <div className="space-y-3">
        {roadmapLevels.map((level, idx) => (
          <div key={level.name} className="rounded-xl border border-border/40 bg-muted/30">
            <button
              className="flex w-full items-center justify-between px-4 py-3 text-left font-medium"
              onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
            >
              <span>{level.name}</span>
              <Badge variant="outline">Level {idx + 1}</Badge>
            </button>
            {openIndex === idx && (
              <div className="space-y-2 px-4 pb-4">
                {level.topics.map((t) => (
                  <div key={t} className="flex items-center justify-between rounded-lg border border-border/40 bg-card px-3 py-2">
                    <span className="text-sm">{t}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">{studied[t] ? "Studied" : "Not studied"}</span>
                      <Checkbox
                        checked={studied[t]}
                        onCheckedChange={(c) => setStudied((s) => ({ ...s, [t]: !!c }))}
                        aria-label={`Mark ${t} studied`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function ProblemSetCard() {
  const [solved, setSolved] = useState<Record<string, boolean>>({});

  return (
    <div className="rounded-2xl border border-border/50 bg-card p-6 shadow-card transition-all duration-300 hover:shadow-card-hover">
      <div className="mb-4 flex items-center gap-3">
        <ListChecks className="h-5 w-5 text-primary" />
        <h4 className="font-heading text-lg font-bold">Curated Problem Set</h4>
      </div>
      <p className="mb-4 text-sm text-muted-foreground">
        Practice topic-wise problems from trusted coding platforms and track your solved questions.
      </p>
      <div className="space-y-2">
        {problemSet.map((p) => (
          <div key={p.name} className="flex items-center justify-between rounded-lg border border-border/40 bg-card px-3 py-2">
            <div>
              <div className="text-sm font-medium">{p.name}</div>
              <div className="text-xs text-muted-foreground">
                {p.platform} • {p.topic}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="outline" className={tagColor(p.difficulty)}>
                {p.difficulty}
              </Badge>
              <Checkbox
                checked={solved[p.name]}
                onCheckedChange={(c) => setSolved((s) => ({ ...s, [p.name]: !!c }))}
                aria-label={`Mark ${p.name} solved`}
              />
              <a href={p.url} target="_blank" rel="noreferrer" className="text-sm font-medium text-primary hover:underline">
                Practice
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function NotesHubCard() {
  return (
    <div className="rounded-2xl border border-border/50 bg-card p-6 shadow-card transition-all duration-300 hover:shadow-card-hover">
      <div className="mb-4 flex items-center gap-3">
        <Notebook className="h-5 w-5 text-primary" />
        <h4 className="font-heading text-lg font-bold">Premium Notes Hub</h4>
      </div>
      <p className="mb-4 text-sm text-muted-foreground">
        Access concise revision notes designed for fast learning and interview preparation.
      </p>
      <div className="space-y-3">
        {notesList.map((n) => (
          <div key={n.title} className="rounded-lg border border-border/40 bg-card p-3">
            <div className="mb-3 font-medium">{n.title}</div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <Eye className="mr-2 h-4 w-4" />
                Preview
              </Button>
              <Button variant="hero" size="sm" asChild>
                <a href="/store">Unlock Full Notes</a>
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function PreviewSections() {
  return (
    <>
      <section className="py-20" id="topic-wise">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mx-auto mb-12 max-w-2xl text-center"
          >
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
              Topic-Wise DSA
            </div>
            <h2 className="mb-4 font-heading text-3xl font-bold md:text-4xl">
              Learn by Topic
            </h2>
            <p className="text-muted-foreground">
              Master each data structure and algorithm individually with curated problem sets
            </p>
          </motion.div>

          {/* Horizontal slider */}
          <Slider />
        </div>
      </section>

      <section className="py-20 bg-card/50" id="pattern-wise">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mx-auto mb-12 max-w-2xl text-center"
          >
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-accent/20 px-4 py-1.5 text-sm font-medium text-accent-foreground">
              Pattern-Wise DSA
            </div>
            <h2 className="mb-4 font-heading text-3xl font-bold md:text-4xl">
              Learn by Pattern
            </h2>
            <p className="text-muted-foreground">
              Crack interviews faster by mastering recurring problem-solving patterns
            </p>
          </motion.div>

          <div className="mx-auto grid max-w-4xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <ProblemSetCard />
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <NotesHubCard />
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
}

function Slider() {
  const items = [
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
  const ref = useRef<HTMLDivElement | null>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);

  const update = () => {
    const el = ref.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanLeft(scrollLeft > 0);
    setCanRight(scrollLeft + clientWidth < scrollWidth - 1);
  };

  useEffect(() => {
    update();
    const el = ref.current;
    if (!el) return;
    const handler = () => update();
    el.addEventListener("scroll", handler, { passive: true });
    return () => el.removeEventListener("scroll", handler);
  }, []);

  const scrollByAmount = (amount: number) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: amount, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <div
        ref={ref}
        className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth gap-4 pb-2"
        style={{ scrollbarWidth: "none" } as React.CSSProperties}
      >
        {items.map((t, i) => (
          <motion.div
            key={t.slug}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
            className="snap-start shrink-0 w-[280px] sm:w-[320px] rounded-2xl border border-border/50 bg-card p-6 shadow-card"
          >
            <div className="mb-2 font-heading text-lg font-bold">{t.title}</div>
            <div className="mb-6 text-sm text-muted-foreground">Learn from Basics to Advanced</div>
            <a href={`/topics/${t.slug}`} className="inline-block w-full">
              <Button variant="outline" className="w-full">Start Learning</Button>
            </a>
          </motion.div>
        ))}
      </div>

      {/* Fade edges */}
      <div
        className="pointer-events-none absolute left-0 top-0 h-full w-16"
        style={{ background: "linear-gradient(to right, hsl(var(--background)) 70%, transparent)" }}
      />
      <div
        className="pointer-events-none absolute right-0 top-0 h-full w-16"
        style={{ background: "linear-gradient(to left, hsl(var(--background)) 70%, transparent)" }}
      />

      {/* Controls */}
      <div className="mt-3 flex justify-end gap-2">
        <Button variant="outline" size="icon" disabled={!canLeft} onClick={() => scrollByAmount(-360)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="icon" disabled={!canRight} onClick={() => scrollByAmount(360)}>
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
