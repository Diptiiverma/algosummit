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
      <section className="py-20 overflow-hidden" id="topic-wise">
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
        </div>

        <Slider />
      </section>

      <section className="py-20 bg-card/50 overflow-hidden" id="pattern-wise">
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
        </div>

        <PatternSlider />
      </section>
    </>
  );
}

function Slider() {
  const items = [
    { title: "Arrays", slug: "array" },
    { title: "Strings", slug: "string" },
    { title: "2D Arrays", slug: "2d-arrays" },
    { title: "Searching & Sorting", slug: "searching-sorting" },
    { title: "Backtracking", slug: "backtracking" },
    { title: "Linked List", slug: "linked-list" },
    { title: "Stacks & Queues", slug: "stacks-queues" },
    { title: "Greedy", slug: "greedy" },
    { title: "Binary Trees", slug: "binary-trees" },
    { title: "Binary Search Trees", slug: "bst" },
    { title: "Heaps & Hashing", slug: "heaps-hashing" },
    { title: "Graphs", slug: "graphs" },
    { title: "Tries", slug: "tries" },
    { title: "DP", slug: "dp" },
    { title: "Bit Manipulation", slug: "bit-manipulation" },
    { title: "Segment Trees", slug: "segment-trees" },
  ];
  const ref = useRef<HTMLDivElement | null>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);

  const update = () => {
    const el = ref.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    const EPS = 2; // tolerance for sub-pixel offsets
    setCanLeft(scrollLeft > EPS);
    setCanRight(scrollLeft + clientWidth < scrollWidth - EPS);
  };

  useEffect(() => {
    const el = ref.current;
    const handler = () => update();
    // Run after mount and layout
    requestAnimationFrame(update);
    const t = setTimeout(update, 300);
    // Listen to scroll and resize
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
    <div className="relative">
      <div
        ref={ref}
        className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth gap-4 pb-4"
        style={{
          scrollbarWidth: "none",
          paddingLeft: "max(1.5rem, calc((100vw - 1280px) / 2 + 1.5rem))",
          paddingRight: "max(1.5rem, calc((100vw - 1280px) / 2 + 1.5rem))",
        } as React.CSSProperties}
      >
        {items.map((t, i) => (
          <motion.div
            key={t.slug}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
            className="snap-start shrink-0 w-[260px] sm:w-[300px] rounded-2xl border border-border/50 bg-card p-6 shadow-card"
          >
            <div className="mb-1 text-xs font-semibold text-accent-foreground uppercase tracking-wide">
              Topic {i + 1}
            </div>
            <div className="mb-2 font-heading text-lg font-bold">{t.title}</div>
            <div className="mb-6 text-sm text-muted-foreground">Master the topic</div>
            <a href={`/topics/${t.slug}`} className="inline-block w-full">
              <Button variant="outline" className="w-full">Start Learning</Button>
            </a>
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
  );
}

function PatternSlider() {
  const items = [
    { title: "Two Pointers", slug: "two-pointers" },
    { title: "Fast and Slow Pointers", slug: "fast-and-slow-pointers" },
    { title: "Sliding Window", slug: "sliding-window" },
    { title: "Intervals", slug: "intervals" },
    { title: "Linked List: In-Place Manipulation", slug: "linked-list-in-place-manipulati" },
    { title: "Heaps", slug: "heaps" },
    { title: "K-way Merge", slug: "k-way-merge" },
    { title: "Top K Elements", slug: "top-k-elements" },
    { title: "Binary Search", slug: "binary-search" },
    { title: "Subsets", slug: "subsets" },
    { title: "Greedy Programming", slug: "greedy-programming" },
    { title: "Backtracking", slug: "backtracking" },
    { title: "Dynamic Programming", slug: "dynamic-programming" },
    { title: "Cyclic Sort", slug: "cyclic-sort" },
    { title: "Topological Sort", slug: "topological-sort" },
    { title: "Sort and Search", slug: "sort-and-search" },
    { title: "Matrices", slug: "matrices" },
    { title: "Stacks", slug: "stacks" },
    { title: "Graphs", slug: "graphs" },
    { title: "Tree Depth-First Search", slug: "tree-depth-first-search" },
    { title: "Tree Breadth-First Search", slug: "tree-breadth-first-search" },
    { title: "Trie", slug: "trie" },
    { title: "HashMaps", slug: "hashmaps" },
    { title: "Union Find", slug: "union-find" },
    { title: "Custom Data Structures", slug: "custom-data-structures" },
    { title: "Bitwise Manipulation", slug: "bitwise-manipulation" },
    { title: "Math & Geometry", slug: "math-and-geometry" },
    { title: "Segment Trees", slug: "segment-trees" },
    { title: "Prefix Sum", slug: "prefix-sum" },
  ];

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
    ref.current?.scrollBy({ left: amount, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <div
        ref={ref}
        className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth gap-4 pb-4"
        style={{
          scrollbarWidth: "none",
          paddingLeft: "max(1.5rem, calc((100vw - 1280px) / 2 + 1.5rem))",
          paddingRight: "max(1.5rem, calc((100vw - 1280px) / 2 + 1.5rem))",
        } as React.CSSProperties}
      >
        {items.map((t, i) => (
          <motion.div
            key={t.slug}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.04 }}
            className="snap-start shrink-0 w-[260px] sm:w-[300px] rounded-2xl border border-border/50 bg-card p-6 shadow-card"
          >
            <div className="mb-1 text-xs font-semibold text-accent-foreground uppercase tracking-wide">
              Pattern {i + 1}
            </div>
            <div className="mb-2 font-heading text-lg font-bold">{t.title}</div>
            <div className="mb-6 text-sm text-muted-foreground">Master the pattern</div>
            <a href={`/patterns/${t.slug}`} className="inline-block w-full">
              <Button variant="outline" className="w-full">Start Learning</Button>
            </a>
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
  );
}
