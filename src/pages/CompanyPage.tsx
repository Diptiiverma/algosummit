import { useState, useMemo, useEffect, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    Building2, ArrowLeft, Trophy, Search, Filter,
    CheckCircle2, Circle, ExternalLink, Lock, Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
    Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import LoginPromptModal from "@/components/LoginPromptModal";
import CompanyPremiumOverlay from "@/components/CompanyPremiumOverlay";

interface CompanyProblem {
    id: string;
    problem_name: string;
    problem_link: string;
    topic: string;
    difficulty: string;
}

const freeCompanies = ["Accenture", "Accolite", "Amazon", "Apple", "Arcesium"];

function difficultyBadgeColor(d: string) {
    if (d === "Easy") return "bg-green-100 text-green-700 border-green-200";
    if (d === "Medium") return "bg-yellow-100 text-yellow-700 border-yellow-200";
    return "bg-red-100 text-red-700 border-red-200";
}

export default function CompanyPage() {
    const { id } = useParams();
    const { user, isAdmin } = useAuth(); // Destructure isAdmin here
    const navigate = useNavigate();

    const [showLoginModal, setShowLoginModal] = useState(false);
    const [showPremiumOverlay, setShowPremiumOverlay] = useState(false);

    const [companyName, setCompanyName] = useState("");
    const [companyProblems, setCompanyProblems] = useState<CompanyProblem[]>([]);
    const [loading, setLoading] = useState(true);
    const [solved, setSolved] = useState<Set<string>>(new Set());
    const [togglingId, setTogglingId] = useState<string | null>(null);
    const [search, setSearch] = useState("");
    const [diffFilter, setDiffFilter] = useState("All");
    const [topicFilter, setTopicFilter] = useState("All");

    const [isPremiumUnlocked, setIsPremiumUnlocked] = useState(false);

    const checkAccess = useCallback(async () => {
        if (!user || !id) return;

        console.log(`Checking access for user ${user.id} and company ${id} (${companyName})`);

        // 0. Admin bypass
        if (isAdmin) {
            console.log("Admin bypass: Unlocking company.");
            setIsPremiumUnlocked(true);
            return;
        }

        // 1. Check if it's a naturally free company
        if (freeCompanies.some(c => c.toLowerCase().trim() === companyName.toLowerCase().trim())) {
            console.log("Naturally free company:", companyName);
            setIsPremiumUnlocked(true);
            return;
        }

        try {
            // 2. Check for specific company access in user_company_access
            const { data: access, error: accessError } = await supabase
                .from("user_company_access")
                .select("id")
                .eq("user_id", user.id)
                .eq("company_id", id)
                .maybeSingle();

            if (accessError) console.error("Access table check error:", accessError);
            if (access) {
                console.log("Found specific company access in user_company_access");
                setIsPremiumUnlocked(true);
                return;
            }

            // 3. Fallback: Check if user has purchased the global pack "company-interview-pack"
            // ✅ Naya code — pack_id se check karo
            const { data: purchase, error: purchaseError } = await supabase // Added purchaseError
                .from("purchases")
                .select("id")
                .eq("user_id", user.id)
                .eq("pack_id", "company-interview-pack")
                .maybeSingle();

            if (purchaseError) console.error("Purchases table check error:", purchaseError);
            console.log("Global pack purchase record:", purchase);

            if (purchase) {
                console.log("Verified global pack purchase. Unlocking company.");
                setIsPremiumUnlocked(true);
                // Proactively grant access in user_company_access for this company if they have the pack
                await supabase.from("user_company_access").upsert({
                    user_id: user.id,
                    company_id: id,
                    unlocked_at: new Date().toISOString()
                }, { onConflict: 'user_id,company_id' });
            } else {
                console.log("No global pack purchase found.");
                setIsPremiumUnlocked(false);
            }
        } catch (err) {
            console.error("Access check failed:", err);
        }
    }, [user, id, companyName, isAdmin]); // Added isAdmin to dependency array

    useEffect(() => {
        checkAccess();
    }, [checkAccess]);

    useEffect(() => {
        async function load() {
            setLoading(true);
            try {
                const { data: company } = await supabase.from("companies").select("id, name").eq("id", id).single();

                let allProblems: any[] = [];
                let from = 0;
                let hasMore = true;
                const PAGE_SIZE = 1000;

                while (hasMore) {
                    const { data, error } = await supabase
                        .from("problems")
                        .select("id, title, problem_url, difficulty, topics(title)")
                        .eq("company_id", id)
                        .order("title")
                        .range(from, from + PAGE_SIZE - 1);

                    if (error || !data || data.length === 0) break;
                    allProblems = [...allProblems, ...data];
                    hasMore = data.length === PAGE_SIZE;
                    from += PAGE_SIZE;
                }

                setCompanyName(company?.name ?? "");
                const mapped: CompanyProblem[] = allProblems.map((p: { id: string; title: string; problem_url: string | null; difficulty: string; topics: { title: string } | null }) => ({
                    id: p.id,
                    problem_name: p.title,
                    problem_link: p.problem_url ?? "",
                    topic: p.topics?.title ?? "General",
                    difficulty: p.difficulty
                        ? p.difficulty.charAt(0).toUpperCase() + p.difficulty.slice(1).toLowerCase()
                        : "Unknown",
                }));
                setCompanyProblems(mapped);

                if (user) {
                    const problemIds = allProblems.map((p: { id: string }) => p.id);
                    const { data: progressData } = await supabase
                        .from("user_problem_progress")
                        .select("problem_id")
                        .eq("user_id", user.id)
                        .in("problem_id", problemIds);
                    setSolved(new Set(progressData?.map(p => p.problem_id) ?? []));
                }
            } catch (err) {
                console.error("Failed to load company problems:", err);
            } finally {
                setLoading(false);
            }
        }
        if (id) load();
    }, [id, user]);

    const toggleSolved = useCallback(async (problemId: string) => {
        if (!user) return;
        setTogglingId(problemId);
        const isSolved = solved.has(problemId);
        setSolved(prev => {
            const next = new Set(prev);
            if (isSolved) next.delete(problemId);
            else next.add(problemId);
            return next;
        });
        try {
            if (isSolved) {
                await supabase.from("user_problem_progress").delete()
                    .eq("user_id", user.id).eq("problem_id", problemId);
            } else {
                await supabase.from("user_problem_progress")
                    .upsert({ user_id: user.id, problem_id: problemId, solved_at: new Date().toISOString() });
            }
        } catch {
            setSolved(prev => {
                const next = new Set(prev);
                if (isSolved) next.add(problemId);
                else next.delete(problemId);
                return next;
            });
        } finally {
            setTogglingId(null);
        }
    }, [user, solved]);

    const topics = useMemo(() =>
        Array.from(new Set(companyProblems.map(p => p.topic))),
        [companyProblems]
    );

    const filtered = useMemo(() => {
        return companyProblems.filter(p => {
            if (search && !p.problem_name.toLowerCase().includes(search.toLowerCase())) return false;
            if (diffFilter !== "All" && p.difficulty !== diffFilter) return false;
            if (topicFilter !== "All" && p.topic !== topicFilter) return false;
            return true;
        });
    }, [search, diffFilter, topicFilter, companyProblems]);

    const stats = useMemo(() => {
        let easy = 0, med = 0, hard = 0, easySolved = 0, medSolved = 0, hardSolved = 0;
        companyProblems.forEach(p => {
            const isSolved = solved.has(p.id);
            if (p.difficulty === "Easy") { easy++; if (isSolved) easySolved++; }
            else if (p.difficulty === "Medium") { med++; if (isSolved) medSolved++; }
            else if (p.difficulty === "Hard") { hard++; if (isSolved) hardSolved++; }
        });
        const total = easy + med + hard;
        const totalSolved = easySolved + medSolved + hardSolved;
        const percent = total > 0 ? Math.round((totalSolved / total) * 100) : 0;
        return { easy, med, hard, easySolved, medSolved, hardSolved, total, totalSolved, percent };
    }, [solved, companyProblems]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background pb-20">
            {/* Header */}
            <div className="border-b border-border/50 bg-card/60 backdrop-blur sticky top-0 z-20">
                <div className="container flex h-14 items-center gap-3">
                    <Button variant="ghost" size="sm" asChild>
                        <Link to="/#company-interview-sets">
                            <ArrowLeft className="h-4 w-4 mr-1" /> Back
                        </Link>
                    </Button>
                    <div className="h-4 w-px bg-border" />
                    <span className="font-heading font-bold text-xs sm:text-sm truncate">{companyName} Interview Problems</span>

                </div>
            </div>

            <div className="container py-10 max-w-3xl">
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                    <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-purple-500/10 px-3 py-1 text-xs font-semibold text-purple-600 dark:text-purple-400">
                        <Building2 className="h-3 w-3" /> Interview Preparation
                    </div>
                    <h1 className="font-heading text-3xl font-bold md:text-5xl mb-3">
                        {companyName} Interview Questions
                    </h1>
                    <p className="text-muted-foreground text-lg max-w-2xl">
                        Practice curated problems frequently asked in {companyName} technical interviews.
                    </p>
                </motion.div>

                {/* Progress Dashboard */}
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
                                        <span className={stats.percent === 100 ? "text-emerald-500" : "text-foreground"}>
                                            {stats.percent === 100 && "🎉 "}{stats.percent}% Complete
                                        </span>
                                    </div>
                                    <div className="text-sm text-muted-foreground font-medium mt-1">
                                        {stats.totalSolved} / {stats.total} Problems Solved
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col gap-2 min-w-[200px] border-l border-border/50 pl-6">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-green-600 dark:text-green-400 font-semibold flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-green-500" /> Easy
                                    </span>
                                    <span className="font-medium">{stats.easySolved}/{stats.easy}</span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-yellow-600 dark:text-yellow-400 font-semibold flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-yellow-500" /> Medium
                                    </span>
                                    <span className="font-medium">{stats.medSolved}/{stats.med}</span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-red-600 dark:text-red-400 font-semibold flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-red-500" /> Hard
                                    </span>
                                    <span className="font-medium">{stats.hardSolved}/{stats.hard}</span>
                                </div>
                            </div>
                        </div>
                        <Progress value={stats.percent} className="h-3 rounded-full bg-muted overflow-hidden" indicatorColor="bg-gradient-to-r from-primary to-primary/70" />
                    </motion.div>
                ) : null}

                {/* Filter Bar */}
                <div className="mb-6 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sticky top-14 bg-card/95 backdrop-blur-md py-4 px-4 rounded-xl border border-border/50 shadow-sm z-10">

                    <div className="relative flex-1 min-w-[200px] max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search problems..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9 bg-card border-border/50"
                        />
                    </div>
                    <Select value={diffFilter} onValueChange={setDiffFilter}>
                        <SelectTrigger className="w-full sm:w-[150px] bg-card border-border/50">
                            <SelectValue placeholder="Difficulty" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="All">All Difficulties</SelectItem>
                            <SelectItem value="Easy">Easy</SelectItem>
                            <SelectItem value="Medium">Medium</SelectItem>
                            <SelectItem value="Hard">Hard</SelectItem>
                        </SelectContent>
                    </Select>
                    <Select value={topicFilter} onValueChange={setTopicFilter}>
                        <SelectTrigger className="w-full sm:w-[160px] bg-card border-border/50">
                            <SelectValue placeholder="Topic" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="All">All Topics</SelectItem>
                            {topics.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                        </SelectContent>
                    </Select>

                    {(search || diffFilter !== "All" || topicFilter !== "All") && (
                        <Button variant="ghost" size="sm"
                            onClick={() => { setSearch(""); setDiffFilter("All"); setTopicFilter("All"); }}
                            className="text-muted-foreground">
                            Reset
                        </Button>
                    )}
                </div>

                {/* Table — Questions visible, Practice locked for premium */}
                <div className="relative rounded-xl border border-border/50 bg-card overflow-hidden shadow-sm">
                    {/* Table Header */}
                    <div className="grid grid-cols-[40px_minmax(200px,_1fr)_100px_120px_110px] gap-4 px-6 py-4 border-b border-border/40 bg-muted/20 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden md:grid">
                        <div className="text-center">Done</div>
                        <div>Problem</div>
                        <div>Difficulty</div>
                        <div>Topic</div>
                        <div className="text-right">Practice</div>
                    </div>

                    {/* Rows */}
                    <div className="divide-y divide-border/30">
                        {filtered.length === 0 ? (
                            <div className="py-12 text-center text-muted-foreground flex flex-col items-center">
                                <Filter className="h-8 w-8 mb-3 opacity-20" />
                                <p>No problems found matching your filters.</p>
                            </div>
                        ) : (
                            // Limit to 100 problems if not unlocked
                            (isPremiumUnlocked ? filtered : filtered.slice(0, 100)).map((p, rowIndex) => {
                                const isDone = solved.has(p.id);
                                // Lock based on ORIGINAL position (not filtered index)
                                // so first 3 problems are always free regardless of filters
                                const originalIndex = companyProblems.findIndex(cp => cp.id === p.id);
                                const isLocked = !isPremiumUnlocked && originalIndex >= 3;

                                return (
                                    <motion.div
                                        key={p.id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className={`flex flex-col md:grid md:grid-cols-[40px_minmax(200px,_1fr)_100px_120px_110px] gap-3 md:gap-4 px-6 py-4 items-start md:items-center transition-all duration-300 ${isLocked ? "opacity-70 cursor-pointer" : isDone ? "bg-primary/5 hover:bg-primary/10" : "hover:bg-muted/30"}`}
                                        onClick={() => {
                                            if (isLocked) {
                                                if (!user) setShowLoginModal(true);
                                                else setShowPremiumOverlay(true);
                                            }
                                        }}
                                    >
                                        {/* Done circle */}
                                        <button
                                            onClick={() => !isLocked && toggleSolved(p.id)}
                                            disabled={!user || togglingId === p.id || isLocked}
                                            className="flex items-center justify-center transition-transform hover:scale-110 shrink-0 disabled:opacity-40"
                                        >
                                            {isLocked ? (
                                                <Lock className="h-5 w-5 text-amber-400/60" />
                                            ) : togglingId === p.id ? (
                                                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                                            ) : isDone ? (
                                                <CheckCircle2 className="h-6 w-6 text-primary drop-shadow-sm" />
                                            ) : (
                                                <Circle className="h-6 w-6 text-muted-foreground/30 hover:text-primary/50 transition-colors" />
                                            )}
                                        </button>

                                        {/* Problem name */}
                                        <div className="flex flex-col gap-1">
                                            <span className={`text-sm font-medium transition-colors ${isDone ? "line-through text-muted-foreground opacity-70" : "text-foreground"}`}>
                                                {p.problem_name}
                                            </span>
                                            {isDone && (
                                                <span className="text-[10px] font-bold text-green-600 dark:text-green-400 uppercase tracking-wider flex items-center gap-1">
                                                    <CheckCircle2 className="h-3 w-3" /> Completed
                                                </span>
                                            )}
                                        </div>

                                        {/* Difficulty + Topic */}
                                        <div className="flex gap-2 w-full md:w-auto md:contents">
                                            <span className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${difficultyBadgeColor(p.difficulty)}`}>
                                                {p.difficulty}
                                            </span>
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-muted text-muted-foreground border border-border/50">
                                                {p.topic}
                                            </span>
                                        </div>

                                        {/* Practice button */}
                                        <div className="w-full md:w-auto md:text-right mt-2 md:mt-0">
                                            {isLocked ? (
                                                <button
                                                    onClick={() => {
                                                        if (!user) setShowLoginModal(true);
                                                        else setShowPremiumOverlay(true);
                                                    }}
                                                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-300/50 dark:border-amber-700/50 hover:bg-amber-500/20 transition-colors"
                                                >
                                                    <Lock className="h-3 w-3" /> Practice
                                                </button>
                                            ) : (
                                                <Button size="sm" variant={isDone ? "ghost" : "default"}
                                                    className={`h-8 w-full md:w-auto rounded-full ${isDone ? "" : "shadow-sm"}`} asChild>
                                                    <a href={p.problem_link} target="_blank" rel="noreferrer">
                                                        Practice <ExternalLink className="h-3 w-3 ml-1" />
                                                    </a>
                                                </Button>
                                            )}
                                        </div>
                                    </motion.div>
                                );
                            })
                        )}
                    </div>

                    {/* Bottom teaser for premium companies - shows up when list is truncated */}
                    {!isPremiumUnlocked && filtered.length > 100 && (
                        <div className="border-t border-amber-200/40 dark:border-amber-800/30 bg-gradient-to-r from-amber-50/60 to-orange-50/40 dark:from-amber-950/20 dark:to-orange-950/10 px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-amber-400/30 to-transparent"></div>
                            <div className="text-sm text-center sm:text-left relative z-10 w-full flex items-center justify-between">
                                <div>
                                    <span className="font-bold text-amber-700 dark:text-amber-400">
                                        + {Math.max(0, filtered.length - 100)} more interview questions
                                    </span>
                                    <span className="text-muted-foreground ml-2">locked</span>
                                </div>
                                <button
                                    onClick={() => {
                                        if (!user) setShowLoginModal(true);
                                        else setShowPremiumOverlay(true);
                                    }}
                                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md hover:shadow-orange-500/30 hover:scale-[1.02] transition-all"
                                >
                                    <Lock className="h-4 w-4" /> Unlock Premium — ₹199
                                </button>
                            </div>
                        </div>
                    )}

                </div>
            </div>

            <CompanyPremiumOverlay
                open={showPremiumOverlay}
                onClose={() => setShowPremiumOverlay(false)}
                onUnlocked={checkAccess}
            />

            <LoginPromptModal
                open={showLoginModal}
                onClose={() => setShowLoginModal(false)}
                title="Login Required"
                message="Please login to purchase the Company Interview Pack and unlock all premium interview questions."
                showStats={false}
                redirectTo="/company-pack"
            />
        </div>
    );
}
