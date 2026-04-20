import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useEffect, useState, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { Progress } from "@/components/ui/progress";
import { Loader2, BookOpen, Code2 } from "lucide-react";

interface Topic {
  id: string;
  title: string;
  description: string | null;
  order_index: number;
}

interface TopicWithProgress extends Topic {
  total: number;
  solved: number;
}

export default function TopicList() {
  const { user } = useAuth();
  const [topics, setTopics] = useState<TopicWithProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalProblems, setTotalProblems] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showFade, setShowFade] = useState(true);

  useEffect(() => {
    fetchTopics();
  }, [user]);

  // Show/hide right fade based on scroll position
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const handleScroll = () => {
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
      setShowFade(!atEnd);
    };
    el.addEventListener("scroll", handleScroll);
    return () => el.removeEventListener("scroll", handleScroll);
  }, [loading]);

  const fetchTopics = async () => {
    setLoading(true);
    try {
      const { data: topicsData, error } = await supabase
        .from("topics")
        .select("id, title, description, order_index")
        .order("order_index");

      if (error) throw error;
      if (!topicsData) return;

      const { data: problemCounts } = await supabase
        .from("problems")
        .select("topic_id")
        .not("topic_id", "is", null);

      const totalMap: Record<string, number> = {};
      problemCounts?.forEach((p) => {
        if (p.topic_id) totalMap[p.topic_id] = (totalMap[p.topic_id] || 0) + 1;
      });

      // Fix: directly fetch solved problems with topic_id via join
      const solvedMap: Record<string, number> = {};
      if (user) {
        const { data: solvedProgress } = await supabase
          .from("user_problem_progress")
          .select("problem_id")
          .eq("user_id", user.id);

        if (solvedProgress && solvedProgress.length > 0) {
          const solvedIds = solvedProgress.map((p) => p.problem_id);
          const { data: solvedProblemsData } = await supabase
            .from("problems")
            .select("id, topic_id")
            .in("id", solvedIds);

          solvedProblemsData?.forEach((p) => {
            if (p.topic_id) solvedMap[p.topic_id] = (solvedMap[p.topic_id] || 0) + 1;
          });
        }
      }

      const result: TopicWithProgress[] = topicsData.map((t) => ({
        ...t,
        total: totalMap[t.id] || 0,
        solved: solvedMap[t.id] || 0,
      }));

      const total = Object.values(totalMap).reduce((a, b) => a + b, 0);
      setTotalProblems(total);
      setTopics(result);
    } catch (err) {
      console.error("Error fetching topics:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <section className="py-16">
        <div className="container flex justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 scroll-mt-4" id="topic-wise">
      <div className="container">

        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto mb-6 max-w-2xl text-center"
        >
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-500 ring-1 ring-violet-500/20">
            Topic-Wise DSA
          </div>
          <h2 className="font-heading text-3xl font-bold md:text-4xl">Learn by Topic</h2>
          <p className="mt-2 text-muted-foreground">
            Master each data structure and algorithm individually with curated problem sets
          </p>
        </motion.div>

        {/* ── Stats pill ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="mx-auto mb-10 flex w-fit items-center gap-1 divide-x divide-border rounded-2xl border border-border/50 bg-card px-2 shadow-sm"
        >
          <div className="flex items-center gap-2.5 px-4 py-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/10">
              <BookOpen className="h-4 w-4 text-violet-500" />
            </div>
            <div>
              <div className="text-lg font-bold leading-none">{topics.length}</div>
              <div className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mt-0.5">
                Data Structures
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2.5 px-4 py-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500/10">
              <Code2 className="h-4 w-4 text-orange-500" />
            </div>
            <div>
              <div className="text-lg font-bold leading-none">{totalProblems}</div>
              <div className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mt-0.5">
                Interview Problems
              </div>
            </div>
          </div>
        </motion.div>

        {/* ── Cards — horizontal scroll with right fade ── */}
        <div className="relative">
          <div
            ref={scrollRef}
            className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide snap-x snap-mandatory"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {topics.map((t, i) => {
              const percent = t.total ? Math.round((t.solved / t.total) * 100) : 0;
              const isComplete = percent === 100 && t.total > 0;

              return (
                <motion.div
                  key={t.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.04 }}
                  whileHover={{ y: -4, transition: { duration: 0.2 } }}
                  className={`snap-start shrink-0 w-[260px] rounded-2xl border bg-card p-5 shadow-card flex flex-col gap-3 transition-all duration-300 ${isComplete
                      ? "border-emerald-500/40 shadow-[0_0_20px_rgba(16,185,129,0.1)]"
                      : "border-border/50 hover:border-violet-500/30 hover:shadow-[0_0_20px_rgba(139,92,246,0.08)]"
                    }`}
                >
                  {/* Topic number + progress circle */}
                  <div className="flex items-start justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                      Topic {t.order_index}
                    </span>
                    {/* Progress ring */}
                    <div className="relative h-9 w-9 shrink-0">
                      <svg className="h-9 w-9 -rotate-90" viewBox="0 0 36 36">
                        <circle cx="18" cy="18" r="15" fill="none" stroke="currentColor"
                          strokeWidth="3" className="text-muted/40" />
                        <circle cx="18" cy="18" r="15" fill="none"
                          stroke={isComplete ? "#10b981" : "#8b5cf6"}
                          strokeWidth="3"
                          strokeDasharray={`${(percent / 100) * 94.25} 94.25`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold">
                        {percent}%
                      </span>
                    </div>
                  </div>

                  {/* Title */}
                  <h3 className="font-heading text-base font-bold leading-snug">{t.title}</h3>

                  {/* Description — fixed typo potential, truncated */}
                  <p className="text-xs text-muted-foreground leading-relaxed flex-1 line-clamp-2">
                    {t.description || "Master this topic with curated problems from basics to advanced."}
                  </p>

                  {/* Problems count badge */}
                  <div className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-muted/50 px-2.5 py-1">
                    <BookOpen className="h-3 w-3 text-violet-400" />
                    <span className="text-xs font-semibold text-foreground/70">{t.total} Problems</span>
                  </div>

                  {/* Progress bar (only for logged in) */}
                  {user && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-muted-foreground">
                        <span>{t.solved}/{t.total} solved</span>
                        <span>{percent}%</span>
                      </div>
                      <Progress value={percent} className="h-1.5" />
                    </div>
                  )}

                  {/* CTA */}
                  <Link
                    to={`/topics/${t.id}`}
                    className="w-full mt-1 flex items-center justify-center rounded-xl bg-violet-600 hover:bg-violet-700 px-4 py-2 text-sm font-semibold text-white transition-colors duration-200"
                  >
                    {isComplete ? "Review Topic" : "Start Topic"}
                  </Link>
                </motion.div>
              );
            })}
          </div>

          {/* Right fade scroll hint */}
          {showFade && (
            <div className="pointer-events-none absolute right-0 top-0 h-full w-20 bg-gradient-to-l from-background to-transparent" />
          )}
        </div>
      </div>
    </section>
  );
}