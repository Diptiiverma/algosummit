import { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { CheckCircle2, Circle, ExternalLink, ArrowLeft, Trophy, BookOpen, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import LoginPromptModal from "@/components/LoginPromptModal";
import CompletionModal from "@/components/CompletionModal";

type Difficulty = "easy" | "medium" | "hard";

interface Problem {
  id: string;
  title: string;
  difficulty: Difficulty;
  problem_url: string | null;
}

interface Pattern {
  id: string;
  title: string;
}

function difficultyColor(d: string) {
  const dl = d?.toLowerCase();
  if (dl === "easy") return "bg-green-100 text-green-700 border-green-200";
  if (dl === "medium") return "bg-yellow-100 text-yellow-700 border-yellow-200";
  return "bg-red-100 text-red-700 border-red-200";
}

export default function PatternPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [pattern, setPattern] = useState<Pattern | null>(null);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [solved, setSolved] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [hasShownCompletion, setHasShownCompletion] = useState(false);

  useEffect(() => {
    if (id) fetchData();
  }, [id, user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (!id) { setLoading(false); return; }

      const { data: patternData } = await supabase
        .from("patterns")
        .select("id, title")
        .eq("id", id)
        .single();

      if (!patternData) { setLoading(false); return; }
      setPattern(patternData);

      const [{ data: problemsData }, { data: progressData }] = await Promise.all([
        supabase
          .from("problems")
          .select("id, title, difficulty, problem_url")
          .eq("pattern_id", patternData.id)
          .order("difficulty"),
        user
          ? supabase
            .from("user_problem_progress")
            .select("problem_id")
            .eq("user_id", user.id)
          : Promise.resolve({ data: null }),
      ]);

      setProblems(problemsData || []);
      setSolved(new Set(progressData?.map((p) => p.problem_id) || []));
    } catch (err) {
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCircleClick = useCallback((problemId: string) => {
    if (!user) { setShowLoginModal(true); return; }
    toggleSolved(problemId);
  }, [user]);

  const toggleSolved = useCallback(async (problemId: string) => {
    setTogglingId(problemId);
    const isSolved = solved.has(problemId);
    setSolved((prev) => {
      const next = new Set(prev);
      isSolved ? next.delete(problemId) : next.add(problemId);
      return next;
    });
    try {
      if (isSolved) {
        await supabase
          .from("user_problem_progress")
          .delete()
          .eq("user_id", user.id)
          .eq("problem_id", problemId);
      } else {
        await supabase
          .from("user_problem_progress")
          .upsert({ user_id: user.id, problem_id: problemId, solved_at: new Date().toISOString() });
      }
    } catch {
      setSolved((prev) => {
        const next = new Set(prev);
        isSolved ? next.add(problemId) : next.delete(problemId);
        return next;
      });
    } finally {
      setTogglingId(null);
    }
  }, [user, solved]);

  const grouped = useMemo(() => ({
    easy: problems.filter(p => p.difficulty?.toLowerCase() === "easy"),
    medium: problems.filter(p => p.difficulty?.toLowerCase() === "medium"),
    hard: problems.filter(p => p.difficulty?.toLowerCase() === "hard"),
  }), [problems]);

  const counts = useMemo(() => {
    const easy = grouped.easy.length;
    const medium = grouped.medium.length;
    const hard = grouped.hard.length;
    const total = easy + medium + hard;
    return {
      total,
      solved: problems.filter(p => {
        const d = p.difficulty?.toLowerCase();
        return (d === "easy" || d === "medium" || d === "hard") && solved.has(p.id);
      }).length,
      easy, medium, hard,
      easySolved: grouped.easy.filter(p => solved.has(p.id)).length,
      medSolved: grouped.medium.filter(p => solved.has(p.id)).length,
      hardSolved: grouped.hard.filter(p => solved.has(p.id)).length,
    };
  }, [problems, solved, grouped]);

  const progressPct = counts.total > 0 ? Math.round((counts.solved / counts.total) * 100) : 0;
  const patternTitle = pattern?.title ?? "Pattern";

  // Trigger completion modal
  useEffect(() => {
    if (progressPct === 100 && !hasShownCompletion && !loading && user) {
      setShowCompletionModal(true);
      setHasShownCompletion(true);
    }
  }, [progressPct, hasShownCompletion, loading, user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="border-b border-border/50 bg-card/60 backdrop-blur sticky top-0 z-10">
          <div className="container flex h-14 items-center gap-3">
            <div className="h-8 w-16 rounded bg-muted animate-pulse" />
            <div className="h-4 w-px bg-border" />
            <div className="h-4 w-40 rounded bg-muted animate-pulse" />
          </div>
        </div>
        <div className="container py-10 max-w-3xl space-y-6">
          <div className="space-y-3">
            <div className="h-4 w-32 rounded bg-muted animate-pulse" />
            <div className="h-9 w-56 rounded bg-muted animate-pulse" />
            <div className="h-4 w-48 rounded bg-muted animate-pulse" />
          </div>
          <div className="h-32 rounded-2xl bg-muted animate-pulse" />
          {[1, 2, 3].map(i => <div key={i} className="h-48 rounded-2xl bg-muted animate-pulse" />)}
        </div>
      </div>
    );
  }

  if (!pattern || problems.length === 0) {
    return (
      <div className="container py-20 text-center">
        <p className="text-muted-foreground">Pattern not found.</p>
        <Button variant="outline" asChild className="mt-4">
          <Link to="/">← Back to Home</Link>
        </Button>
      </div>
    );
  }

  const sections = [
    { label: "Easy", key: "easy" as const, problems: grouped.easy, solved: counts.easySolved },
    { label: "Medium", key: "medium" as const, problems: grouped.medium, solved: counts.medSolved },
    { label: "Hard", key: "hard" as const, problems: grouped.hard, solved: counts.hardSolved },
  ].filter(s => s.problems.length > 0);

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
          <span className="font-heading font-bold text-sm truncate">{patternTitle}</span>
        </div>
      </div>

      <div className="container py-10 max-w-3xl">
        {/* Title */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          {/* 🟠 Orange badge */}
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-orange-500/10 px-3 py-1 text-xs font-medium text-orange-500 ring-1 ring-orange-500/20">
            <BookOpen className="h-3 w-3" /> Pattern-Wise DSA
          </div>
          <h1 className="font-heading text-3xl font-bold md:text-4xl mb-2">{patternTitle}</h1>
          <p className="text-muted-foreground">Master this pattern with {counts.total} curated problems</p>
        </motion.div>

        {/* Progress Card */}
        {user ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-10 rounded-2xl border border-orange-500/20 bg-card p-6 shadow-sm"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-5">
              <div className="flex items-start gap-4">
                {/* 🟠 Orange trophy */}
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-500/10 text-orange-500 mt-1">
                  <Trophy className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-sm font-medium text-muted-foreground mb-1 flex items-center gap-2">
                    <span className="text-lg">📊</span> Overall Progress
                  </div>
                  <div className="font-heading text-2xl font-bold">
                    <span className={progressPct === 100 ? "text-emerald-500" : "text-foreground"}>
                      {progressPct === 100 && "🎉 "}{progressPct}% Complete
                    </span>
                  </div>
                  <div className="text-sm text-muted-foreground font-medium mt-1">
                    {counts.solved} / {counts.total} Problems Solved
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2 min-w-[200px] border-l border-border/50 pl-6">
                {[
                  { label: "Easy", textColor: "text-green-600 dark:text-green-400", dotColor: "bg-green-500", s: counts.easySolved, t: counts.easy },
                  { label: "Medium", textColor: "text-yellow-600 dark:text-yellow-400", dotColor: "bg-yellow-500", s: counts.medSolved, t: counts.medium },
                  { label: "Hard", textColor: "text-red-600 dark:text-red-400", dotColor: "bg-red-500", s: counts.hardSolved, t: counts.hard },
                ].map(({ label, textColor, dotColor, s, t }) => (
                  <div key={label} className="flex items-center justify-between text-sm">
                    <span className={`${textColor} font-semibold flex items-center gap-2`}>
                      <div className={`w-2 h-2 rounded-full ${dotColor}`} /> {label}
                    </span>
                    <span className="font-medium">{s}/{t}</span>
                  </div>
                ))}
              </div>
            </div>
            {/* 🟠 Orange progress bar */}
            <Progress value={progressPct} className="h-2.5 bg-muted/60 [&>div]:bg-orange-500" />
          </motion.div>
        ) : null}

        {/* Full Completion Banner — Integrated into content (REMOVED) */}

        {/* Problem Sections */}
        {sections.map((section, gi) => {
          const sectionPct = section.problems.length
            ? Math.round((section.solved / section.problems.length) * 100)
            : 0;

          return (
            <motion.div
              key={section.key}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + gi * 0.08 }}
              className="mb-10 rounded-2xl border border-border/50 bg-card overflow-hidden shadow-sm flex flex-col"
            >
              {/* Section Header */}
              <div className="flex items-center justify-between px-6 py-5 border-b border-border/40 bg-muted/20">
                <div className="flex items-center gap-4">
                  <span className={`px-4 py-1.5 rounded-full text-sm font-bold border ${difficultyColor(section.key)}`}>
                    {section.label}
                  </span>
                  <span className="text-sm font-medium text-muted-foreground">
                    {section.solved}/{section.problems.length} solved
                  </span>
                </div>
                <div className="flex items-center gap-3 w-40 sm:w-56">
                  <Progress value={sectionPct} className="h-2.5 flex-1 bg-muted/80" />
                  <span className="text-sm font-bold text-muted-foreground w-10 text-right">{sectionPct}%</span>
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
              <div className="flex-1">
                {section.problems.map((p, i) => (
                  <div
                    key={p.id}
                    className={`grid grid-cols-[40px_1fr_80px_100px] gap-2 items-center px-6 py-4 transition-all duration-300
                      ${i < section.problems.length - 1 ? "border-b border-border/30" : ""}
                      ${solved.has(p.id) ? "bg-orange-500/5 hover:bg-orange-500/10" : "hover:bg-muted/40"}`}
                  >
                    <button
                      onClick={() => togglingId === p.id ? undefined : handleCircleClick(p.id)}
                      disabled={togglingId === p.id}
                      className="flex items-center justify-start transition-transform hover:scale-110 disabled:opacity-50"
                    >
                      {togglingId === p.id ? (
                        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                      ) : solved.has(p.id) ? (
                        /* 🟠 Orange checkmark */
                        <CheckCircle2 className="h-6 w-6 text-orange-500 drop-shadow-sm" />
                      ) : (
                        <Circle className="h-6 w-6 text-muted-foreground/30 hover:text-orange-400/50 transition-colors" />
                      )}
                    </button>

                    <span className={`text-sm font-medium transition-all duration-300 ${solved.has(p.id) ? "line-through text-muted-foreground opacity-70" : "text-foreground"
                      }`}>
                      {p.title}
                    </span>

                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border w-fit ${difficultyColor(p.difficulty)}`}>
                      {p.difficulty ? p.difficulty.charAt(0).toUpperCase() + p.difficulty.slice(1).toLowerCase() : "—"}
                    </span>

                    {p.problem_url ? (
                      /* 🟠 Orange practice link */
                      <a
                        href={p.problem_url}
                        target="_blank"
                        rel="noreferrer"
                        className={`inline-flex items-center gap-1 text-sm font-medium hover:underline ${solved.has(p.id) ? "text-orange-400" : "text-orange-500"
                          }`}
                      >
                        Practice <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <span className="text-sm text-muted-foreground">—</span>
                    )}
                  </div>
                ))}
              </div>

              {/* Completion Banner */}
              <AnimatePresence>
                {section.solved === section.problems.length && section.problems.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="bg-emerald-50 dark:bg-emerald-950/20 px-6 py-3 border-t border-emerald-100 dark:border-emerald-900/50"
                  >
                    <div className="flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                      <span className="text-lg">🎉</span> {section.label} Level Completed! Keep pushing! 🚀
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}

      </div>

      <LoginPromptModal open={showLoginModal} onClose={() => setShowLoginModal(false)} />
      <CompletionModal
        open={showCompletionModal}
        onClose={() => setShowCompletionModal(false)}
        title="Congratulations! 🎉"
        itemName={patternTitle}
        itemType="Pattern"
        problemCount={counts.total}
      />
    </div>
  );
}