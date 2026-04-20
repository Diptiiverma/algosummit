import { useParams, Link } from "react-router-dom";
import { useMemo, useState, useEffect, useCallback } from "react";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, Circle, ExternalLink, Trophy, ArrowLeft, BookOpen, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import LoginPromptModal from "@/components/LoginPromptModal";
import CompletionModal from "@/components/CompletionModal";

interface Problem {
  id: string;          // UUID
  title: string;
  problem_url: string | null;  // was external_url
  difficulty: "easy" | "medium" | "hard";
}

interface Topic {
  id: string;          // UUID
  title: string;       // was name
  description: string | null;
}

function difficultyBadgeColor(d: string) {
  const dl = d?.toLowerCase();
  if (dl === "easy") return "bg-success/10 text-success border-success/20";
  if (dl === "medium") return "bg-accent/20 text-accent-foreground border-accent/30";
  return "bg-destructive/10 text-destructive border-destructive/20";
}

export default function TopicPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [topic, setTopic] = useState<Topic | null>(null);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [solved, setSolved] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [hasShownCompletion, setHasShownCompletion] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id, user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // id from URL is UUID directly
      if (!id) { setLoading(false); return; }

      // Step 1: Fetch topic directly by ID
      const { data: topicData } = await supabase
        .from("topics")
        .select("id, title, description")
        .eq("id", id)
        .single();

      if (!topicData) { setLoading(false); return; }
      setTopic(topicData);

      // Step 2: Fetch problems + user progress in PARALLEL
      const [{ data: problemsData }, { data: progressData }] = await Promise.all([
        supabase
          .from("problems")
          .select("id, title, problem_url, difficulty")
          .eq("topic_id", topicData.id)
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
    if (!user) {
      setShowLoginModal(true);
      return;
    }
    toggleSolved(problemId);
  }, [user]);

  const toggleSolved = useCallback(async (problemId: string) => {
    setTogglingId(problemId);

    const isSolved = solved.has(problemId);

    // Optimistic update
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
    } catch (err) {
      // Revert on error
      setSolved((prev) => {
        const next = new Set(prev);
        isSolved ? next.add(problemId) : next.delete(problemId);
        return next;
      });
    } finally {
      setTogglingId(null);
    }
  }, [user, solved]);

  // Group problems by difficulty (case-insensitive: DB may store "Easy" or "easy")
  const sections = useMemo(() => {
    const easy = problems.filter((p) => p.difficulty?.toLowerCase() === "easy");
    const medium = problems.filter((p) => p.difficulty?.toLowerCase() === "medium");
    const hard = problems.filter((p) => p.difficulty?.toLowerCase() === "hard");
    return [
      { name: "Easy", problems: easy },
      { name: "Medium", problems: medium },
      { name: "Hard", problems: hard },
    ].filter((s) => s.problems.length > 0);
  }, [problems]);

  const counts = useMemo(() => {
    const easy = problems.filter((p) => p.difficulty?.toLowerCase() === "easy").length;
    const medium = problems.filter((p) => p.difficulty?.toLowerCase() === "medium").length;
    const hard = problems.filter((p) => p.difficulty?.toLowerCase() === "hard").length;
    const total = easy + medium + hard;

    const solvedTotal = problems.filter((p) => {
      const d = p.difficulty?.toLowerCase();
      return (d === "easy" || d === "medium" || d === "hard") && solved.has(p.id);
    }).length;

    const easySolved = problems.filter((p) => p.difficulty?.toLowerCase() === "easy" && solved.has(p.id)).length;
    const medSolved = problems.filter((p) => p.difficulty?.toLowerCase() === "medium" && solved.has(p.id)).length;
    const hardSolved = problems.filter((p) => p.difficulty?.toLowerCase() === "hard" && solved.has(p.id)).length;
    return { total, solvedTotal, easy, medium, hard, easySolved, medSolved, hardSolved };
  }, [problems, solved]);

  const percent = counts.total ? Math.round((counts.solvedTotal / counts.total) * 100) : 0;
  const topicTitle = topic?.title ?? "Topic";

  // Trigger completion modal
  useEffect(() => {
    if (percent === 100 && !hasShownCompletion && !loading && user) {
      setShowCompletionModal(true);
      setHasShownCompletion(true);
    }
  }, [percent, hasShownCompletion, loading, user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="border-b border-border/50 bg-card/60 backdrop-blur sticky top-0 z-10">
          <div className="container flex h-14 items-center gap-3">
            <div className="h-8 w-16 rounded bg-muted animate-pulse" />
            <div className="h-4 w-px bg-border" />
            <div className="h-4 w-32 rounded bg-muted animate-pulse" />
          </div>
        </div>
        <div className="container py-10 max-w-3xl space-y-6">
          <div className="space-y-3">
            <div className="h-4 w-28 rounded bg-muted animate-pulse" />
            <div className="h-9 w-48 rounded bg-muted animate-pulse" />
            <div className="h-4 w-72 rounded bg-muted animate-pulse" />
          </div>
          <div className="h-32 rounded-2xl bg-muted animate-pulse" />
          {[1, 2, 3].map(i => (
            <div key={i} className="h-48 rounded-2xl bg-muted animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border/50 bg-card/60 backdrop-blur sticky top-0 z-10">
        <div className="container flex h-14 items-center gap-3">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/#topic-wise">
              <ArrowLeft className="h-4 w-4 mr-1" /> Back
            </Link>
          </Button>
          <div className="h-4 w-px bg-border" />
          <span className="font-heading font-bold text-sm truncate">{topicTitle}</span>
        </div>
      </div>

      <div className="container py-10 max-w-3xl">
        {/* Title */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-accent/20 px-3 py-1 text-xs font-medium text-accent-foreground">
            <BookOpen className="h-3 w-3" /> Topic-Wise DSA
          </div>
          <h1 className="font-heading text-3xl font-bold md:text-4xl mb-2">{topicTitle}</h1>
          <p className="text-muted-foreground">
            {topic?.description || "Master this topic with curated problems from basics to advanced."}
          </p>
        </motion.div>

        {/* Progress card */}
        {user ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-10 rounded-2xl border border-border/50 bg-card p-6 shadow-sm"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-5">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary mt-1">
                  <Trophy className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-sm font-medium text-muted-foreground mb-1 flex items-center gap-2">
                    <span className="text-lg">📊</span> Overall Progress
                  </div>
                  <div className="font-heading text-2xl font-bold">
                    <span className={percent === 100 ? "text-emerald-500" : "text-foreground"}>
                      {percent === 100 && "🎉 "}{percent}% Complete
                    </span>
                  </div>
                  <div className="text-sm text-muted-foreground font-medium mt-1">
                    {counts.solvedTotal} / {counts.total} Problems Solved
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2 min-w-[200px] border-l border-border/50 pl-6">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-green-600 dark:text-green-400 font-semibold flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500" /> Easy
                  </span>
                  <span className="font-medium">{counts.easySolved}/{counts.easy}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-yellow-600 dark:text-yellow-400 font-semibold flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-yellow-500" /> Medium
                  </span>
                  <span className="font-medium">{counts.medSolved}/{counts.medium}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-red-600 dark:text-red-400 font-semibold flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-red-500" /> Hard
                  </span>
                  <span className="font-medium">{counts.hardSolved}/{counts.hard}</span>
                </div>
              </div>
            </div>
            <Progress value={percent} className="h-2.5 bg-muted/60" />
          </motion.div>
        ) : null}

        {/* Problem sections */}
        <div className="mt-6 w-full">
          {sections.length === 0 ? (
            <div className="text-center text-muted-foreground py-16">No problems found for this topic.</div>
          ) : (
            sections.map((section, si) => {
              const sectionSolved = section.problems.filter((p) => solved.has(p.id)).length;
              const sectionPercent = section.problems.length
                ? Math.round((sectionSolved / section.problems.length) * 100)
                : 0;

              return (
                <motion.div
                  key={section.name}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + si * 0.08 }}
                  className="mb-10 rounded-2xl border border-border/50 bg-card overflow-hidden shadow-sm flex flex-col"
                >
                  {/* Section header */}
                  <div className="flex items-center justify-between px-6 py-5 border-b border-border/40 bg-muted/20">
                    <div className="flex items-center gap-4">
                      <span className={`px-4 py-1.5 rounded-full text-sm font-bold border ${section.name === "Easy" ? "bg-green-100 text-green-700 border-green-200" :
                        section.name === "Medium" ? "bg-yellow-100 text-yellow-700 border-yellow-200" :
                          "bg-red-100 text-red-700 border-red-200"
                        }`}>
                        {section.name}
                      </span>
                      <span className="text-sm font-medium text-muted-foreground">{sectionSolved}/{section.problems.length} solved</span>
                    </div>
                    <div className="flex items-center gap-3 w-40 sm:w-56">
                      <Progress value={sectionPercent} className="h-2.5 flex-1 bg-muted/80" />
                      <span className="text-sm font-bold text-muted-foreground w-10 text-right">{sectionPercent}%</span>
                    </div>
                  </div>

                  {/* Table header */}
                  <div className="grid grid-cols-[40px_1fr_100px_100px] gap-2 px-6 py-3 border-b border-border/30 bg-muted/10">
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
                        className={`grid grid-cols-[40px_1fr_100px_100px] gap-2 items-center px-6 py-4 transition-all duration-300 ${i < section.problems.length - 1 ? "border-b border-border/30" : ""
                          } ${solved.has(p.id) ? "bg-primary/5 hover:bg-primary/10" : "hover:bg-muted/40"}`}
                      >
                        <button
                          onClick={() => togglingId === p.id ? undefined : handleCircleClick(p.id)}
                          disabled={togglingId === p.id}
                          aria-label={`Mark ${p.title} solved`}
                          className="flex items-center justify-start transition-transform hover:scale-110 disabled:opacity-50"
                        >
                          {togglingId === p.id ? (
                            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                          ) : solved.has(p.id) ? (
                            <CheckCircle2 className="h-6 w-6 text-primary drop-shadow-sm" />
                          ) : (
                            <Circle className="h-6 w-6 text-muted-foreground/30 hover:text-primary/50 transition-colors" />
                          )}
                        </button>

                        <span className={`text-sm font-medium transition-all duration-300 ${solved.has(p.id) ? "line-through text-muted-foreground opacity-70" : "text-foreground"
                          }`}>
                          {p.title}
                        </span>

                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border w-fit ${difficultyBadgeColor(p.difficulty)}`}>
                          {p.difficulty ? p.difficulty.charAt(0).toUpperCase() + p.difficulty.slice(1).toLowerCase() : "—"}
                        </span>

                        {p.problem_url ? (
                          <a
                            href={p.problem_url}
                            target="_blank"
                            rel="noreferrer"
                            className={`inline-flex items-center gap-1 text-sm font-medium hover:underline ${solved.has(p.id) ? "text-primary/70" : "text-primary"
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

                  {/* Section completion banner */}
                  <AnimatePresence>
                    {sectionSolved === section.problems.length && section.problems.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="bg-emerald-50 dark:bg-emerald-950/20 px-6 py-3 border-t border-emerald-100 dark:border-emerald-900/50"
                      >
                        <div className="flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                          <span className="text-lg">🎉</span> {section.name} Level Completed! Keep pushing! 🚀
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })
          )}
        </div>
      </div>

      <LoginPromptModal open={showLoginModal} onClose={() => setShowLoginModal(false)} />
      <CompletionModal
        open={showCompletionModal}
        onClose={() => setShowCompletionModal(false)}
        title="Congratulations! 🎉"
        itemName={topicTitle}
        itemType="Topic"
        problemCount={counts.total}
      />
    </div>
  );
}