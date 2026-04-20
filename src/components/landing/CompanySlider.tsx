import { useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Building2, FileCode2, BookOpen, Lock, ArrowLeft, ArrowRight, BookMarked, Tags, TrendingUp, Star, Zap, Flame, GraduationCap, Code2 } from "lucide-react";
import { Link } from "react-router-dom";
import { fetchAllCompanies } from "@/lib/problemAPI";
import type { Company } from "@/lib/problemAPI";
import { supabase } from "@/lib/supabase";

const freeCompanies = ["Accenture", "Accolite"];
const topRequested = ["Amazon", "Google", "Microsoft", "Meta", "Apple", "Uber", "Salesforce", "Bloomberg", "Oracle", "Walmart"];

export default function CompanySlider({ id }: { id?: string }) {
    const ref = useRef<HTMLDivElement>(null);
    const [canLeft, setCanLeft] = useState(false);
    const [canRight, setCanRight] = useState(true);
    const [companies, setCompanies] = useState<Company[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ companies: 0, problems: 0, topics: 0 });
    const [companyStats, setCompanyStats] = useState<Record<string, { problems: number; topics: number }>>({});

    useEffect(() => {
        fetchAllCompanies().then((data) => {
            const sorted = [...data].sort((a, b) => {
                const iA = topRequested.indexOf(a.name);
                const iB = topRequested.indexOf(b.name);
                if (iA !== -1 && iB !== -1) return iA - iB;
                if (iA !== -1) return -1;
                if (iB !== -1) return 1;
                return a.order_index - b.order_index;
            });
            setCompanies(sorted);
            setLoading(false);
        }).catch(() => setLoading(false));
    }, []);

    useEffect(() => {
        const fetchStats = async () => {
            const [{ count: companiesCount }, { count: problemsCount }, { count: topicsCount }] = await Promise.all([
                supabase.from("companies").select("*", { count: "exact", head: true }),
                supabase.from("problems").select("*", { count: "exact", head: true }).not("company_id", "is", null),
                supabase.from("topics").select("*", { count: "exact", head: true }),
            ]);
            setStats({
                companies: companiesCount ?? 0,
                problems: problemsCount ?? 0,
                topics: topicsCount ?? 0,
            });
        };
        fetchStats();
    }, []);

    useEffect(() => {
        const fetchCompanyStats = async () => {
            // Fetch all problems' company_id in batches to avoid Supabase's default 1000-row limit
            const PAGE_SIZE = 1000;
            const map: Record<string, { problems: number; topics: number }> = {};
            let from = 0;
            let hasMore = true;

            while (hasMore) {
                const { data, error } = await supabase
                    .from("problems")
                    .select("company_id, difficulty")
                    .not("company_id", "is", null)
                    .range(from, from + PAGE_SIZE - 1);

                if (error || !data) break;

                for (const row of data) {
                    if (!row.company_id) continue;
                    const diff = row.difficulty?.toLowerCase();
                    if (diff === "easy" || diff === "medium" || diff === "hard") {
                        if (!map[row.company_id]) map[row.company_id] = { problems: 0, topics: 0 };
                        map[row.company_id].problems += 1;
                    }
                }

                hasMore = data.length === PAGE_SIZE;
                from += PAGE_SIZE;
            }

            setCompanyStats(map);
        };
        fetchCompanyStats();
    }, []);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const handler = () => {
            setCanLeft(el.scrollLeft > 0);
            setCanRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 5);
        };
        el.addEventListener("scroll", handler);
        window.addEventListener("resize", handler);
        handler();
        return () => {
            el.removeEventListener("scroll", handler);
            window.removeEventListener("resize", handler);
        };
    }, [companies]);

    const scrollByAmount = (amount: number) => {
        ref.current?.scrollBy({ left: amount, behavior: "smooth" });
    };

    const getBadgeStyle = (badgeText: string | null | undefined) => {
        if (!badgeText) return null;
        // Normalize text by replacing underscores with spaces and making it lowercase
        const text = badgeText.toLowerCase().replace(/_/g, " ");

        if (text.includes("most asked") || text.includes("hot") || text.includes("fire")) {
            return {
                style: "bg-red-500/10 text-red-500 ring-1 ring-red-500/20",
                icon: <Flame className="h-3 w-3 mr-1 shrink-0" />
            };
        }
        if (text.includes("new") || text.includes("trending") || text.includes("latest")) {
            return {
                style: "bg-emerald-500/10 text-emerald-500 ring-1 ring-emerald-500/20",
                icon: <TrendingUp className="h-3 w-3 mr-1 shrink-0" />
            };
        }
        if (text.includes("premium") || text.includes("pro") || text.includes("exclusive")) {
            return {
                style: "bg-purple-500/10 text-purple-500 ring-1 ring-purple-500/20",
                icon: <Zap className="h-3 w-3 mr-1 shrink-0" />
            };
        }
        // Default style (Popular, Recommended, etc.)
        return {
            style: "bg-blue-500/10 text-blue-500 ring-1 ring-blue-500/20",
            icon: <Star className="h-3 w-3 mr-1 shrink-0" />
        };
    };

    return (
        <section className="py-20 overflow-hidden bg-background" id={id || "company-sets"}>
            <div className="container">
                {/* Hero */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="mx-auto mb-10 max-w-3xl text-center"
                >
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-amber-500/10 border border-amber-500/20 px-4 py-1.5 text-sm font-semibold text-amber-500">
                        <Lock className="h-3.5 w-3.5" /> Premium Interview Sets
                    </div>
                    <h2 className="mb-2 font-heading text-3xl font-bold md:text-4xl bg-clip-text text-transparent bg-gradient-to-r from-amber-700 via-yellow-600 to-orange-500 drop-shadow-sm">
                        Master FAANG Interview Questions
                    </h2>
                    <p className="text-muted-foreground">
                        Master real interview problems curated from top tech companies.
                    </p>
                </motion.div>

                {/* Stats Bar */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.1 }}
                    className="flex flex-row flex-nowrap items-center justify-center gap-2.5 sm:gap-12 mx-auto w-full max-w-[calc(100vw-1rem)] sm:w-fit rounded-2xl bg-muted/40 border border-border/50 py-2.5 px-3 sm:py-5 sm:px-16 mb-12 overflow-x-auto no-scrollbar"
                >
                    <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                        <div className="flex h-8 w-8 sm:h-12 sm:w-12 items-center justify-center rounded-lg sm:rounded-xl bg-violet-500/10 text-violet-500">
                            <Building2 className="h-4 w-4 sm:h-6 sm:w-6" />
                        </div>
                        <div>
                            <div className="font-heading text-lg sm:text-2xl font-bold text-foreground leading-none">{stats.companies || "—"}</div>
                            <div className="text-[9px] sm:text-xs font-medium text-muted-foreground uppercase tracking-tight sm:tracking-widest mt-0.5">Companies</div>
                        </div>
                    </div>

                    <div className="w-px h-6 sm:h-12 bg-border/60 shrink-0" />

                    <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                        <div className="flex h-8 w-8 sm:h-12 sm:w-12 items-center justify-center rounded-lg sm:rounded-xl bg-orange-500/10 text-orange-500">
                            <Code2 className="h-4 w-4 sm:h-6 sm:w-6" />
                        </div>
                        <div>
                            <div className="font-heading text-lg sm:text-2xl font-bold text-foreground leading-none">{stats.problems || "—"}</div>
                            <div className="text-[9px] sm:text-xs font-medium text-muted-foreground uppercase tracking-tight sm:tracking-widest mt-0.5">Problems</div>
                        </div>
                    </div>

                    <div className="w-px h-6 sm:h-12 bg-border/60 shrink-0" />

                    <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                        <div className="flex h-8 w-8 sm:h-12 sm:w-12 items-center justify-center rounded-lg sm:rounded-xl bg-blue-500/10 text-blue-500">
                            <GraduationCap className="h-4 w-4 sm:h-6 sm:w-6" />
                        </div>
                        <div>
                            <div className="font-heading text-lg sm:text-2xl font-bold text-foreground leading-none">{stats.topics || "—"}</div>
                            <div className="text-[9px] sm:text-xs font-medium text-muted-foreground uppercase tracking-tight sm:tracking-widest mt-0.5">Topics</div>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Cards Slider */}
            <div className="relative group/scroll">
                <div
                    ref={ref}
                    className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth gap-5 pb-8 pt-4 no-scrollbar"
                    style={{
                        paddingLeft: "max(1.5rem, calc((100vw - 1280px) / 2 + 1.5rem))",
                        paddingRight: "max(1.5rem, calc((100vw - 1280px) / 2 + 1.5rem))",
                    } as React.CSSProperties}
                >
                    {loading ? (
                        Array.from({ length: 6 }).map((_, i) => (
                            <div key={i} className="snap-start shrink-0 w-[280px] sm:w-[320px] h-[280px] rounded-2xl border border-border/50 bg-muted/30 animate-pulse" />
                        ))
                    ) : (
                        companies.map((co, i) => {
                            const isLocked = !freeCompanies.includes(co.name);
                            return (
                                <motion.div
                                    key={co.id}
                                    initial={{ opacity: 0, y: 24 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: i * 0.04, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                                    whileHover={{ y: -8, transition: { duration: 0.22 } }}
                                    className="snap-start shrink-0 w-[280px] sm:w-[300px] flex flex-col justify-between rounded-2xl border border-amber-500/20 bg-card p-6 shadow-md hover:shadow-2xl hover:shadow-amber-500/15 hover:border-amber-500/50 transition-all duration-300 relative group overflow-hidden cursor-pointer"
                                >
                                    {/* Hover gradient */}
                                    <div className="absolute inset-0 bg-gradient-to-br from-amber-500/8 via-transparent to-orange-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl pointer-events-none" />

                                    {/* Top: Tag & Name */}
                                    <div className="flex items-start justify-between mb-6 relative z-10">
                                        <div className="flex flex-col gap-1 items-start">
                                            {co.badge && getBadgeStyle(co.badge) && (
                                                <div className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${getBadgeStyle(co.badge)?.style}`}>
                                                    {getBadgeStyle(co.badge)?.icon}
                                                    {co.badge.replace(/_/g, " ")}
                                                </div>
                                            )}
                                            <div className="flex items-center gap-3 mt-1">
                                                <div className="flex items-center justify-center w-12 h-12 shrink-0 rounded-xl bg-muted font-bold text-lg text-foreground shadow-sm group-hover:scale-105 transition-transform duration-300">
                                                    {co.name?.[0] ?? "?"}
                                                </div>
                                                <h3 className="font-heading text-2xl font-bold group-hover:text-amber-500 transition-colors duration-300">{co.name ?? "—"}</h3>
                                            </div>
                                        </div>
                                        {isLocked && (
                                            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-amber-500/10 text-amber-500 shadow-sm group-hover:bg-amber-500/20 transition-colors duration-300">
                                                <Lock className="h-4 w-4" />
                                            </div>
                                        )}
                                    </div>

                                    {/* Stats */}
                                    <div className="space-y-3 mb-6 relative z-10">
                                        <div className="flex items-center gap-3 text-sm font-medium text-foreground bg-muted/30 px-3 py-2 rounded-lg group-hover:bg-muted/50 transition-colors duration-300">
                                            <BookMarked className="h-4 w-4 text-primary" />
                                            📄 {companyStats[co.id]?.problems ?? "—"} Problems
                                        </div>
                                        <div className="flex items-center gap-3 text-sm text-muted-foreground bg-muted/30 px-3 py-2 rounded-lg group-hover:bg-muted/50 transition-colors duration-300 line-clamp-1">
                                            <Tags className="h-4 w-4 text-purple-500 shrink-0" />
                                            {co.description ?? "Interview preparation set"}
                                        </div>
                                    </div>

                                    {/* CTA */}
                                    <div className="mt-auto relative z-10">
                                        <Button
                                            asChild
                                            variant={isLocked ? "hero" : "default"}
                                            className={`w-full font-bold transition-all duration-300 ${isLocked ? "shadow-md hover:shadow-lg hover:shadow-amber-500/20" : ""}`}
                                        >
                                            <Link to={`/company/${co.id}`} className="flex items-center justify-center gap-2">
                                                {isLocked ? (
                                                    <>
                                                        <Lock className="h-4 w-4" />
                                                        Unlock Premium
                                                    </>
                                                ) : (
                                                    "View Questions"
                                                )}
                                            </Link>
                                        </Button>
                                    </div>
                                </motion.div>
                            );
                        })
                    )}
                </div>

                {canLeft && (
                    <button
                        aria-label="Scroll left"
                        onClick={() => scrollByAmount(-340)}
                        className="group absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 rounded-full border border-border/50 bg-card/70 backdrop-blur-md shadow-lg w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center transition-all hover:scale-110 active:scale-95 z-20 hover:bg-primary/10 hover:border-primary/30"
                    >
                        <ArrowLeft className="h-5 w-5 text-foreground/80 group-hover:text-foreground" />
                    </button>
                )}
                {canRight && (
                    <button
                        aria-label="Scroll right"
                        onClick={() => scrollByAmount(340)}
                        className="group absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 rounded-full border border-border/50 bg-card/70 backdrop-blur-md shadow-lg w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center transition-all hover:scale-110 active:scale-95 z-20 hover:bg-primary/10 hover:border-primary/30"
                    >
                        <ArrowRight className="h-5 w-5 text-foreground/80 group-hover:text-foreground" />
                    </button>
                )}
            </div>
        </section>
    );
}
