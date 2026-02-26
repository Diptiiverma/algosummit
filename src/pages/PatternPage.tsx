import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { CheckCircle2, Circle, ExternalLink, ArrowLeft, Trophy, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { motion } from "framer-motion";
import { patternData, patternNames } from "@/data/patternData";

type Difficulty = "Easy" | "Medium" | "Hard";

interface Problem {
  title: string;
  difficulty: Difficulty;
  url: string;
}

function difficultyColor(d: Difficulty) {
  if (d === "Easy") return "bg-green-100 text-green-700 border-green-200";
  if (d === "Medium") return "bg-yellow-100 text-yellow-700 border-yellow-200";
  return "bg-red-100 text-red-700 border-red-200";
}

function difficultyOrder(d: Difficulty) {
  return d === "Easy" ? 0 : d === "Medium" ? 1 : 2;
}

const STORAGE_PREFIX = "algosummit_pattern_";

export default function PatternPage() {
  const { slug } = useParams<{ slug: string }>();
  const patternName = slug ? (patternNames[slug] ?? slug) : "";
  const problems: Problem[] = slug ? (patternData[slug] ?? []) : [];

  // Load solved state from localStorage
  const [solved, setSolved] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(`${STORAGE_PREFIX}${slug}`);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  // Persist solved state
  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_PREFIX}${slug}`, JSON.stringify(solved));
    } catch {}
  }, [solved, slug]);

  const toggleSolved = (title: string) => {
    setSolved((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  // Group by difficulty
  const groups: Difficulty[] = ["Easy", "Medium", "Hard"];
  const grouped = groups.reduce((acc, d) => {
    acc[d] = problems.filter((p) => p.difficulty === d);
    return acc;
  }, {} as Record<Difficulty, Problem[]>);

  // Stats
  const totalSolved = Object.values(solved).filter(Boolean).length;
  const total = problems.length;
  const easySolved = grouped.Easy.filter((p) => solved[p.title]).length;
  const medSolved = grouped.Medium.filter((p) => solved[p.title]).length;
  const hardSolved = grouped.Hard.filter((p) => solved[p.title]).length;
  const progressPct = total > 0 ? Math.round((totalSolved / total) * 100) : 0;

  if (!slug || problems.length === 0) {
    return (
      <div className="container py-20 text-center">
        <p className="text-muted-foreground">Pattern not found.</p>
        <Button variant="outline" asChild className="mt-4">
          <Link to="/">← Back to Home</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border/50 bg-card/60 backdrop-blur sticky top-0 z-10">
        <div className="container flex h-14 items-center gap-3">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/#pattern-wise">
              <ArrowLeft className="h-4 w-4 mr-1" /> Back
            </Link>
          </Button>
          <div className="h-4 w-px bg-border" />
          <span className="font-heading font-bold text-sm truncate">{patternName}</span>
        </div>
      </div>

      <div className="container py-10 max-w-3xl">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-accent/20 px-3 py-1 text-xs font-medium text-accent-foreground">
            <BookOpen className="h-3 w-3" /> Pattern-Wise DSA
          </div>
          <h1 className="font-heading text-3xl font-bold md:text-4xl mb-2">
            {patternName}
          </h1>
          <p className="text-muted-foreground">
            Master this pattern with {total} curated problems
          </p>
        </motion.div>

        {/* Progress Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8 rounded-2xl border border-border/50 bg-card p-6 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                <Trophy className="h-5 w-5 text-primary" />
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Overall Progress</div>
                <div className="font-heading text-xl font-bold">
                  {totalSolved} / {total}{" "}
                  <span className="text-sm font-normal text-muted-foreground">({progressPct}%)</span>
                </div>
              </div>
            </div>
            <div className="flex gap-4 text-sm">
              <span className="text-green-600 font-semibold">Easy {easySolved}/{grouped.Easy.length}</span>
              <span className="text-yellow-600 font-semibold">Medium {medSolved}/{grouped.Medium.length}</span>
              <span className="text-red-600 font-semibold">Hard {hardSolved}/{grouped.Hard.length}</span>
            </div>
          </div>
          <Progress value={progressPct} className="h-2" />
        </motion.div>

        {/* Problem Tables by Difficulty */}
        {groups.map((difficulty, gi) => {
          const probs = grouped[difficulty];
          if (probs.length === 0) return null;
          const dSolved = probs.filter((p) => solved[p.title]).length;
          const dPct = Math.round((dSolved / probs.length) * 100);

          return (
            <motion.div
              key={difficulty}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + gi * 0.08 }}
              className="mb-6 rounded-2xl border border-border/50 bg-card overflow-hidden shadow-sm"
            >
              {/* Section Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-border/40 bg-muted/30">
                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${difficultyColor(difficulty)}`}>
                    {difficulty}
                  </span>
                  <span className="text-sm text-muted-foreground">{dSolved}/{probs.length} solved</span>
                </div>
                <div className="flex items-center gap-2 w-32">
                  <Progress value={dPct} className="h-1.5 flex-1" />
                  <span className="text-xs text-muted-foreground w-8 text-right">{dPct}%</span>
                </div>
              </div>

              {/* Table Header */}
              <div className="grid grid-cols-[40px_1fr_80px_100px] gap-2 px-6 py-3 border-b border-border/30 bg-muted/10">
                <div className="text-xs font-semibold text-muted-foreground">Done</div>
                <div className="text-xs font-semibold text-muted-foreground">Problem Name</div>
                <div className="text-xs font-semibold text-muted-foreground">Difficulty</div>
                <div className="text-xs font-semibold text-muted-foreground">Practice</div>
              </div>

              {/* Rows */}
              {probs.map((p, i) => (
                <div
                  key={p.title + i}
                  className={`grid grid-cols-[40px_1fr_80px_100px] gap-2 items-center px-6 py-3.5 transition-colors ${
                    i < probs.length - 1 ? "border-b border-border/20" : ""
                  } ${solved[p.title] ? "bg-green-50/50 dark:bg-green-950/10" : "hover:bg-muted/30"}`}
                >
                  {/* Checkbox */}
                  <button
                    onClick={() => toggleSolved(p.title)}
                    className="flex items-center justify-center transition-transform hover:scale-110"
                    aria-label={`Mark ${p.title} as ${solved[p.title] ? "unsolved" : "solved"}`}
                  >
                    {solved[p.title] ? (
                      <CheckCircle2 className="h-5 w-5 text-primary" />
                    ) : (
                      <Circle className="h-5 w-5 text-muted-foreground/50" />
                    )}
                  </button>

                  {/* Title */}
                  <span className={`text-sm font-medium ${solved[p.title] ? "line-through text-muted-foreground" : ""}`}>
                    {p.title}
                  </span>

                  {/* Difficulty Badge */}
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border w-fit ${difficultyColor(difficulty)}`}>
                    {difficulty}
                  </span>

                  {/* Link */}
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                  >
                    Practice <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              ))}
            </motion.div>
          );
        })}

        {/* Completion Banner */}
        {totalSolved === total && total > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-4 rounded-2xl bg-hero-gradient p-6 text-center text-primary-foreground"
          >
            <Trophy className="mx-auto mb-2 h-8 w-8" />
            <div className="font-heading text-xl font-bold">Pattern Mastered! 🎉</div>
            <p className="mt-1 text-sm text-primary-foreground/80">
              You've completed all {total} problems in {patternName}
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
