import { useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, ListChecks, Notebook, Layers, ArrowLeft, ArrowRight, BookMarked, BrainCircuit, Code2 } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import CompanySlider from "./CompanySlider";
import { fetchAllTopics, fetchAllPatterns } from "@/lib/problemAPI";
import type { Topic, Pattern } from "@/lib/problemAPI";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";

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
  const [stats, setStats] = useState({ topics: 0, topicProblems: 0, patterns: 0, patternProblems: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      // 1. Fetch counts using Supabase exact counts
      const [{ count: topicsCount }, { count: patternsCount }] = await Promise.all([
        supabase.from("topics").select("*", { count: "exact", head: true }),
        supabase.from("patterns").select("*", { count: "exact", head: true })
      ]);

      // 2. Fetch problems to count them by type (topics vs patterns)
      let topicProbCount = 0;
      let patternProbCount = 0;
      let from = 0;
      let hasMore = true;
      const PAGE_SIZE = 1000;

      while (hasMore) {
        const { data } = await supabase
          .from("problems")
          .select("topic_id, pattern_id")
          .range(from, from + PAGE_SIZE - 1);

        if (!data) break;

        data.forEach(p => {
          if (p.topic_id) topicProbCount++;
          if (p.pattern_id) patternProbCount++;
        });

        hasMore = data.length === PAGE_SIZE;
        from += PAGE_SIZE;
      }

      setStats({
        topics: topicsCount ?? 0,
        topicProblems: topicProbCount,
        patterns: patternsCount ?? 0,
        patternProblems: patternProbCount,
      });
    };

    fetchStats();
  }, []);

  return (
    <>
      <section className="py-20 overflow-hidden scroll-mt-24" id="topic-wise">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mx-auto mb-10 max-w-2xl text-center"
          >
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
              Topic-Wise DSA
            </div>
            <h2 className="mb-4 font-heading text-3xl font-bold md:text-4xl">
              Learn by Topic
            </h2>
            <p className="text-muted-foreground mb-8">
              Master each data structure and algorithm individually with curated problem sets
            </p>

            <div className="flex flex-row flex-nowrap items-center justify-center gap-3 sm:gap-6 mx-auto w-full max-w-[calc(100vw-1.5rem)] sm:w-fit rounded-2xl bg-muted/40 border border-border/50 py-2.5 px-3 sm:py-4 sm:px-10 overflow-x-auto no-scrollbar">
              <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                <div className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-lg sm:rounded-xl bg-primary/10 text-primary">
                  <Layers className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <div className="text-left">
                  <div className="font-heading text-lg sm:text-xl font-bold leading-none">{stats.topics || "—"}</div>
                  <div className="text-[9px] sm:text-xs font-medium text-muted-foreground uppercase tracking-tight sm:tracking-wide mt-0.5">Data Structures</div>
                </div>
              </div>
              <div className="w-px h-7 sm:h-10 bg-border/60 shrink-0" />
              <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                <div className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-lg sm:rounded-xl bg-orange-500/10 text-orange-500">
                  <Code2 className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <div className="text-left">
                  <div className="font-heading text-lg sm:text-xl font-bold leading-none">{stats.topicProblems || "—"}</div>
                  <div className="text-[9px] sm:text-xs font-medium text-muted-foreground uppercase tracking-tight sm:tracking-wide mt-0.5">Interview Problems</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <Slider />
      </section>

      <section className="py-20 bg-card/50 overflow-hidden scroll-mt-24" id="pattern-wise">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mx-auto mb-10 max-w-2xl text-center"
          >
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-accent/20 px-4 py-1.5 text-sm font-medium text-accent-foreground">
              Pattern-Wise DSA
            </div>
            <h2 className="mb-4 font-heading text-3xl font-bold md:text-4xl">
              Learn by Pattern
            </h2>
            <p className="text-muted-foreground mb-8">
              Crack interviews faster by mastering recurring problem-solving patterns
            </p>

            <div className="flex flex-row flex-nowrap items-center justify-center gap-3 sm:gap-6 mx-auto w-full max-w-[calc(100vw-1.5rem)] sm:w-fit rounded-2xl bg-muted/40 border border-border/50 py-2.5 px-3 sm:py-4 sm:px-10 overflow-x-auto no-scrollbar">
              <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                <div className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-lg sm:rounded-xl bg-accent/20 text-accent-foreground">
                  <BrainCircuit className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <div className="text-left">
                  <div className="font-heading text-lg sm:text-xl font-bold leading-none">{stats.patterns || "—"}</div>
                  <div className="text-[9px] sm:text-xs font-medium text-muted-foreground uppercase tracking-tight sm:tracking-wide mt-0.5">Coding Patterns</div>
                </div>
              </div>
              <div className="w-px h-7 sm:h-10 bg-border/60 shrink-0" />
              <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                <div className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-lg sm:rounded-xl bg-blue-500/10 text-blue-500">
                  <Code2 className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <div className="text-left">
                  <div className="font-heading text-base sm:text-xl font-bold leading-none">{stats.patternProblems || "—"}</div>
                  <div className="text-[9px] sm:text-xs font-medium text-muted-foreground uppercase tracking-tight sm:tracking-wide mt-0.5">Pattern Problems</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <PatternSlider />
      </section>

      <CompanySlider id="company-sets" />
    </>
  );
}

function CircularProgress({ progress, size = 44, strokeWidth = 3.5 }: { progress: number, size?: number, strokeWidth?: number }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (progress / 100) * circumference;
  const color = progress === 100 ? "text-emerald-500" : progress > 0 ? "text-primary" : "text-muted-foreground/20";

  return (
    <div className="relative flex shrink-0 items-center justify-center font-bold" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90 drop-shadow-sm">
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="transparent"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-muted-foreground/10"
        />
        <motion.circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="transparent"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
          whileInView={{ strokeDashoffset: offset }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: "easeOut", delay: 0.2 }}
          className={color}
          strokeLinecap="round"
        />
      </svg>
      <span className={`absolute text-[11px] ${progress === 100 ? "text-emerald-500" : progress > 0 ? "text-primary" : "text-muted-foreground/50"}`}>
        {progress}%
      </span>
    </div>
  );
}


function Slider() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  // Map of topic_id -> percent progress
  const [progressMap, setProgressMap] = useState<Record<string, number>>({});
  // Map of topic_id -> total problems count
  const [totalProblemsMap, setTotalProblemsMap] = useState<Record<string, number>>({});

  useEffect(() => {
    fetchAllTopics().then((data) => {
      setTopics(data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  // Fetch user progress whenever user or topics change
  useEffect(() => {
    if (topics.length === 0) return;

    (async () => {
      // Step 1: Fetch all problems with their topic_id
      let allProblems: any[] = [];
      let from = 0;
      let hasMore = true;
      const PAGE_SIZE = 1000;
      while (hasMore) {
        const { data } = await supabase
          .from("problems")
          .select("id, topic_id, difficulty")
          .not("topic_id", "is", null)
          .range(from, from + PAGE_SIZE - 1);
        if (!data) break;
        allProblems.push(...data);
        hasMore = data.length === PAGE_SIZE;
        from += PAGE_SIZE;
      }

      // Count totals per topic (only Easy, Medium, Hard)
      const totalMap: Record<string, number> = {};
      allProblems.forEach((p) => {
        const d = p.difficulty?.toLowerCase();
        if (p.topic_id && (d === "easy" || d === "medium" || d === "hard")) {
          totalMap[p.topic_id] = (totalMap[p.topic_id] || 0) + 1;
        }
      });
      setTotalProblemsMap(totalMap);

      if (!user) {
        setProgressMap({});
        return;
      }

      // Step 2: Fetch all problem_ids this user has solved
      const { data: progressRows } = await supabase
        .from("user_problem_progress")
        .select("problem_id")
        .eq("user_id", user.id);

      if (allProblems.length === 0) return;

      // Build lookup: problem_id -> topic_id (only if valid difficulty)
      const problemTopicMap: Record<string, string> = {};
      allProblems.forEach((p) => {
        const d = p.difficulty?.toLowerCase();
        if (p.topic_id && (d === "easy" || d === "medium" || d === "hard")) {
          problemTopicMap[p.id] = p.topic_id;
        }
      });

      // Count solved per topic
      const solvedMap: Record<string, number> = {};
      progressRows?.forEach((row) => {
        const tid = row.problem_id ? problemTopicMap[row.problem_id] : undefined;
        if (tid) solvedMap[tid] = (solvedMap[tid] || 0) + 1;
      });

      // Build final progress percentage map
      const map: Record<string, number> = {};
      topics.forEach((t) => {
        const total = totalMap[t.id] || 0;
        const solved = solvedMap[t.id] || 0;
        map[t.id] = total > 0 ? Math.round((solved / total) * 100) : 0;
      });
      setProgressMap(map);
    })();
  }, [user, topics]);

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
  }, [topics]);

  const scrollByAmount = (amount: number) => {
    ref.current?.scrollBy({ left: amount, behavior: "smooth" });
  };

  return (
    <div className="relative group/scroll">
      <div
        ref={ref}
        className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth gap-5 pb-8 pt-2 no-scrollbar"
        style={{
          paddingLeft: "max(1.5rem, calc((100vw - 1280px) / 2 + 1.5rem))",
          paddingRight: "max(1.5rem, calc((100vw - 1280px) / 2 + 1.5rem))",
        } as React.CSSProperties}
      >
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="snap-start shrink-0 w-[280px] sm:w-[320px] h-[260px] rounded-2xl border border-border/50 bg-muted/30 animate-pulse" />
          ))
        ) : (
          topics.map((t, i) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -6, transition: { duration: 0.2 } }}
              className="snap-start shrink-0 w-[280px] sm:w-[320px] flex flex-col justify-between rounded-2xl border border-border/50 bg-card p-6 shadow-card transition-all duration-300 hover:shadow-xl"
            >
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="mb-1 text-xs font-semibold text-accent-foreground uppercase tracking-wide">
                      Topic {i + 1}
                    </div>
                    <div className="font-heading text-xl font-bold">{t.title}</div>
                  </div>
                  <CircularProgress progress={progressMap[t.id] ?? 0} />
                </div>
                <div className="mb-5 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground bg-muted/40 px-3 py-1.5 rounded-md inline-flex">
                    <BookMarked className="h-4 w-4 text-primary" />
                    <span>{totalProblemsMap[t.id] || 0} Problems</span>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed h-10">
                    {t.description || "Master this topic with curated problems"}
                  </p>
                </div>
              </div>
              <div className="mt-auto">
                <a href={`/topics/${t.id}`} className="inline-block w-full outline-none">
                  <Button variant="default" className="w-full transition-all duration-200 hover:scale-[1.02]">
                    {progressMap[t.id] === 100 ? "Review Topic" : "Start Topic"}
                  </Button>
                </a>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {canLeft && (
        <button
          aria-label="Scroll left"
          onClick={() => scrollByAmount(-340)}
          className="group absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 rounded-full border border-border/50 bg-card/70 backdrop-blur-md shadow-lg w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center transition-all hover:scale-110 active:scale-95 z-10 hover:bg-primary/10 hover:border-primary/30"
        >
          <ArrowLeft className="h-5 w-5 text-foreground/80 group-hover:text-foreground" />
        </button>
      )}
      {canRight && (
        <button
          aria-label="Scroll right"
          onClick={() => scrollByAmount(340)}
          className="group absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 rounded-full border border-border/50 bg-card/70 backdrop-blur-md shadow-lg w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center transition-all hover:scale-110 active:scale-95 z-10 hover:bg-primary/10 hover:border-primary/30"
        >
          <ArrowRight className="h-5 w-5 text-foreground/80 group-hover:text-foreground" />
        </button>
      )}
    </div>
  );
}


function PatternSlider() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);
  const [patterns, setPatterns] = useState<Pattern[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  // Map of pattern_id -> percent progress
  const [progressMap, setProgressMap] = useState<Record<string, number>>({});
  // Map of pattern_id -> total problems count
  const [totalProblemsMap, setTotalProblemsMap] = useState<Record<string, number>>({});

  useEffect(() => {
    fetchAllPatterns().then((data) => {
      setPatterns(data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  // Fetch user progress whenever user or patterns change
  useEffect(() => {
    if (patterns.length === 0) return;

    (async () => {
      // Get total problems per pattern (problems table uses pattern_id column)
      let allProblems: any[] = [];
      let from = 0;
      let hasMore = true;
      const PAGE_SIZE = 1000;
      while (hasMore) {
        const { data } = await supabase
          .from("problems")
          .select("id, pattern_id, difficulty")
          .not("pattern_id", "is", null)
          .range(from, from + PAGE_SIZE - 1);
        if (!data) break;
        allProblems.push(...data);
        hasMore = data.length === PAGE_SIZE;
        from += PAGE_SIZE;
      }

      const totalMap: Record<string, number> = {};
      allProblems?.forEach((p) => {
        const d = p.difficulty?.toLowerCase();
        if (p.pattern_id && (d === "easy" || d === "medium" || d === "hard")) {
          totalMap[p.pattern_id] = (totalMap[p.pattern_id] || 0) + 1;
        }
      });
      setTotalProblemsMap(totalMap);

      if (!user) {
        setProgressMap({});
        return;
      }

      // Get all solved problem IDs for this user
      const { data: solvedRows } = await supabase
        .from("user_problem_progress")
        .select("problem_id")
        .eq("user_id", user.id);

      // Build a mapping from problem_id -> pattern_id (only if valid difficulty)
      const problemToPattern: Record<string, string> = {};
      allProblems?.forEach((p) => {
        const d = p.difficulty?.toLowerCase();
        if (p.pattern_id && (d === "easy" || d === "medium" || d === "hard")) {
          problemToPattern[p.id] = p.pattern_id;
        }
      });

      const solvedMap: Record<string, number> = {};
      solvedRows?.forEach((row: any) => {
        const patId = row.problem_id ? problemToPattern[row.problem_id] : undefined;
        if (patId) solvedMap[patId] = (solvedMap[patId] || 0) + 1;
      });

      const map: Record<string, number> = {};
      patterns.forEach((p) => {
        const total = totalMap[p.id] || 0;
        const solved = solvedMap[p.id] || 0;
        map[p.id] = total > 0 ? Math.round((solved / total) * 100) : 0;
      });
      setProgressMap(map);
    })();
  }, [user, patterns]);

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
  }, [patterns]);

  const scrollByAmount = (amount: number) => {
    ref.current?.scrollBy({ left: amount, behavior: "smooth" });
  };

  return (
    <div className="relative group/scroll">
      <div
        ref={ref}
        className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth gap-5 pb-8 pt-2 no-scrollbar"
        style={{
          paddingLeft: "max(1.5rem, calc((100vw - 1280px) / 2 + 1.5rem))",
          paddingRight: "max(1.5rem, calc((100vw - 1280px) / 2 + 1.5rem))",
        } as React.CSSProperties}
      >
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="snap-start shrink-0 w-[280px] sm:w-[320px] h-[260px] rounded-2xl border border-border/50 bg-muted/30 animate-pulse" />
          ))
        ) : (
          patterns.map((t, i) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.04 }}
              whileHover={{ y: -6, transition: { duration: 0.2 } }}
              className="snap-start shrink-0 w-[280px] sm:w-[320px] flex flex-col justify-between rounded-2xl border border-border/50 bg-card p-6 shadow-card transition-all duration-300 hover:shadow-xl"
            >
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="mb-1 text-xs font-semibold text-accent-foreground uppercase tracking-wide">
                      Pattern {i + 1}
                    </div>
                    <div className="font-heading text-xl font-bold">{t.title}</div>
                  </div>
                  <CircularProgress progress={progressMap[t.id] ?? 0} />
                </div>
                <div className="mb-5 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground bg-muted/40 px-3 py-1.5 rounded-md inline-flex">
                    <BookMarked className="h-4 w-4 text-primary" />
                    <span>{totalProblemsMap[t.id] || 0} Problems</span>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed h-10">
                    {t.description || "Master this pattern with curated problems"}
                  </p>
                </div>
              </div>
              <div className="mt-auto">
                <a href={`/patterns/${t.id}`} className="inline-block w-full outline-none">
                  <Button variant="default" className="w-full transition-all duration-200 hover:scale-[1.02]">
                    {progressMap[t.id] === 100 ? "Review Pattern" : "Start Pattern"}
                  </Button>
                </a>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {canLeft && (
        <button
          aria-label="Scroll left"
          onClick={() => scrollByAmount(-340)}
          className="group absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 rounded-full border border-border/50 bg-card/70 backdrop-blur-md shadow-lg w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center transition-all hover:scale-110 active:scale-95 z-10 hover:bg-primary/10 hover:border-primary/30"
        >
          <ArrowLeft className="h-5 w-5 text-foreground/80 group-hover:text-foreground" />
        </button>
      )}
      {canRight && (
        <button
          aria-label="Scroll right"
          onClick={() => scrollByAmount(340)}
          className="group absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 rounded-full border border-border/50 bg-card/70 backdrop-blur-md shadow-lg w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center transition-all hover:scale-110 active:scale-95 z-10 hover:bg-primary/10 hover:border-primary/30"
        >
          <ArrowRight className="h-5 w-5 text-foreground/80 group-hover:text-foreground" />
        </button>
      )}
    </div>
  );
}


