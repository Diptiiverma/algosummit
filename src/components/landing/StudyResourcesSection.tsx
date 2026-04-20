import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ExternalLink, PlayCircle, BookText, Star, ArrowLeft, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/lib/supabase";

const categories = [
    { id: "youtube", label: "YouTube Channels", icon: PlayCircle },
    { id: "articles", label: "Must-Read Articles", icon: BookText },
];

type ResourceCategory = "youtube" | "article" | "articles";
interface ResourceRow {
    id: string;
    title: string;
    description: string | null;
    link: string | null;
    category: ResourceCategory;
    tag: string | null;
    display_order: number | null;
}

const colorPalette = [
    { color: "from-rose-500/10 to-rose-500/5", iconColor: "text-rose-500" },
    { color: "from-blue-500/10 to-blue-500/5", iconColor: "text-blue-500" },
    { color: "from-orange-500/10 to-orange-500/5", iconColor: "text-orange-500" },
    { color: "from-emerald-500/10 to-emerald-500/5", iconColor: "text-emerald-500" },
    { color: "from-violet-500/10 to-violet-500/5", iconColor: "text-violet-500" },
    { color: "from-amber-500/10 to-amber-500/5", iconColor: "text-amber-500" },
];

export default function StudyResourcesSection() {
    const [activeTab, setActiveTab] = useState(categories[0].id);
    const [resources, setResources] = useState<ResourceRow[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const scrollerRef = useRef<HTMLDivElement | null>(null);
    const [scrollProgress, setScrollProgress] = useState(0);
    const [canLeft, setCanLeft] = useState(false);
    const [canRight, setCanRight] = useState(true);

    useEffect(() => {
        const fetchResources = async () => {
            setLoading(true);
            setError(null);
            const { data, error } = await supabase
                .from("resources")
                .select("id, title, description, link, category, tag, display_order")
                .order("display_order", { ascending: true })
                .order("title", { ascending: true, nullsFirst: false });

            if (error) {
                console.error("[StudyResources] Supabase error:", error.message);
                setError(error.message);
            }
            if (data) {
                const normalized = (data as ResourceRow[]).map((r) => ({
                    ...r,
                    category: r.category === "article" ? "articles" : r.category,
                })) as ResourceRow[];
                setResources(normalized);
            }
            setLoading(false);
        };
        fetchResources();
    }, []);

    type ResourceDisplay = {
        title: string;
        desc: string;
        link: string;
        badge: string;
        color: string;
        iconColor: string;
    };

    const grouped = useMemo(() => {
        const map: Record<"youtube" | "articles", ResourceDisplay[]> = { youtube: [], articles: [] };
        const buckets: Record<"youtube" | "articles", ResourceRow[]> = { youtube: [], articles: [] };
        for (const r of resources) {
            if (r.category === "youtube") buckets.youtube.push(r);
            else buckets.articles.push(r);
        }
        (["youtube", "articles"] as const).forEach((cat) => {
            map[cat] = buckets[cat].map((r, i) => {
                const palette = colorPalette[i % colorPalette.length];
                return {
                    title: r.title,
                    desc: r.description ?? "",
                    link: r.link ?? "#",
                    badge: r.tag ?? "",
                    color: palette.color,
                    iconColor: palette.iconColor,
                };
            });
        });
        return map;
    }, [resources]);

    const fallbackGrouped = useMemo(() => {
        const y: ResourceDisplay[] = [
            { title: "NeetCode", desc: "Visual DSA explanations, patterns and practice.", link: "https://youtube.com/c/neetcode", badge: "Editor's Pick", color: colorPalette[0].color, iconColor: colorPalette[0].iconColor },
            { title: "Take U Forward", desc: "A–Z DSA for product-based interviews.", link: "https://youtube.com/@takeuforward", badge: "Highly Recommended", color: colorPalette[1].color, iconColor: colorPalette[1].iconColor },
            { title: "Aditya Verma", desc: "Dynamic Programming and intuition.", link: "https://youtube.com/c/adityaverma", badge: "", color: colorPalette[2].color, iconColor: colorPalette[2].iconColor },
            { title: "Striver", desc: "Master DSA with SDE Sheet.", link: "https://takeuforward.org/", badge: "Essential", color: colorPalette[3].color, iconColor: colorPalette[3].iconColor },
        ];
        const a: ResourceDisplay[] = [
            { title: "System Design Primer", desc: "Open-source guide to system design.", link: "https://github.com/donnemartin/system-design-primer", badge: "Essential", color: colorPalette[4].color, iconColor: colorPalette[4].iconColor },
            { title: "BaseCS", desc: "CS fundamentals explained clearly.", link: "https://basecs.org/", badge: "", color: colorPalette[5].color, iconColor: colorPalette[5].iconColor },
        ];
        return { youtube: y, articles: a } as Record<"youtube" | "articles", ResourceDisplay[]>;
    }, []);

    // Horizontal scroll controls (matching other sections)
    const updateScroll = () => {
        const el = scrollerRef.current;
        if (!el) return;
        const { scrollLeft, scrollWidth, clientWidth } = el;
        const EPS = 2;
        setCanLeft(scrollLeft > EPS);
        setCanRight(scrollLeft + clientWidth < scrollWidth - EPS);

        // Progress calculation
        if (scrollWidth > clientWidth) {
            const progress = (scrollLeft / (scrollWidth - clientWidth)) * 100;
            setScrollProgress(progress);
        } else {
            setScrollProgress(0);
        }
    };

    useEffect(() => {
        const el = scrollerRef.current;
        const handler: EventListener = () => updateScroll();
        requestAnimationFrame(updateScroll);
        const t = setTimeout(updateScroll, 300);
        el?.addEventListener("scroll", handler, { passive: true });
        window.addEventListener("resize", handler as EventListener);
        return () => {
            clearTimeout(t);
            el?.removeEventListener("scroll", handler as EventListener);
            window.removeEventListener("resize", handler as EventListener);
        };
    }, [activeTab, grouped]);

    const scrollByAmount = (amount: number) => {
        scrollerRef.current?.scrollBy({ left: amount, behavior: "smooth" });
    };

    return (
        <section className="py-12 sm:py-24 bg-background relative overflow-hidden scroll-mt-4" id="resources">
            {/* Background Decorative Elements */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/5 rounded-full blur-3xl -z-10" />

            <div className="relative z-10">
                {/* Header */}
                <div className="text-center mb-10 sm:mb-16 px-6">
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="mb-3 sm:mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 sm:px-4 sm:py-1.5 text-xs sm:text-sm font-medium text-primary ring-1 ring-primary/20"
                    >
                        <Star className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        Top Resources
                    </motion.div>
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 }}
                        className="mb-3 sm:mb-4 font-heading text-2xl sm:text-3xl md:text-5xl font-bold"
                    >
                        Curated Study Resources
                    </motion.h2>
                    <motion.p
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        className="mx-auto max-w-2xl text-base sm:text-lg text-muted-foreground"
                    >
                        Handpicked learning resources trusted by developers for mastering DSA.
                    </motion.p>
                </div>

                {/* Tabs */}
                <div className="flex justify-center overflow-x-auto pb-4 mb-6 sm:mb-8 no-scrollbar px-4">
                    <div className="flex bg-secondary/50 p-1 rounded-2xl border border-border/50 min-w-max">
                        {categories.map((category) => {
                            const isActive = activeTab === category.id;
                            const Icon = category.icon;
                            return (
                                <button
                                    key={category.id}
                                    onClick={() => setActiveTab(category.id)}
                                    className={`
                    flex items-center gap-2 px-4 py-2 sm:px-5 sm:py-2.5 rounded-xl font-medium text-sm transition-all duration-300 relative
                    ${isActive ? "text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground hover:bg-secondary/80"}
                  `}
                                >
                                    {isActive && (
                                        <motion.div
                                            layoutId="activeTabIndicator"
                                            className="absolute inset-0 bg-background rounded-xl shadow-sm border border-border/40"
                                            transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                        />
                                    )}
                                    <span className="relative z-10 flex items-center gap-2">
                                        <Icon className={`w-4 h-4 ${isActive ? "text-primary" : ""}`} />
                                        {category.label}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Resource Slider */}
                <div className="relative group/scroll">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
                            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                            exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
                            transition={{ duration: 0.3 }}
                            ref={scrollerRef}
                            className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth gap-5 pb-8 pt-2 no-scrollbar"
                            style={{
                                paddingLeft: "max(1.5rem, calc((100vw - 1280px) / 2 + 1.5rem))",
                                paddingRight: "max(1.5rem, calc((100vw - 1280px) / 2 + 1.5rem))",
                            } as React.CSSProperties}
                        >
                            {(loading ? [] : grouped[activeTab as "youtube" | "articles"].length > 0
                                ? grouped[activeTab as "youtube" | "articles"]
                                : fallbackGrouped[activeTab as "youtube" | "articles"]
                            ).map((resource, index) => {
                                return (
                                    <motion.div
                                        key={`${resource.title}-${index}`}
                                        initial={{ opacity: 0, y: 20 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: index * 0.05 }}
                                        whileHover={{ y: -6, transition: { duration: 0.2 } }}
                                        className="snap-start shrink-0 w-[260px] sm:w-[320px] flex flex-col justify-between rounded-2xl border border-border/50 bg-card p-4 sm:p-6 shadow-card transition-all duration-300 hover:shadow-xl"
                                    >
                                        <div className="flex items-start justify-between mb-2 sm:mb-3">
                                            <div>
                                                {resource.badge && (
                                                    <div className="inline-flex items-center gap-1 sm:gap-1.5 rounded-full bg-primary/10 px-1.5 py-0.5 text-[9px] sm:text-[10px] font-bold text-primary ring-1 ring-primary/20 uppercase tracking-wider">
                                                        {resource.badge}
                                                    </div>
                                                )}
                                                <div className="font-heading text-lg sm:text-xl font-bold mt-1">{resource.title}</div>
                                            </div>
                                            <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-background border shadow-sm flex items-center justify-center ${resource.iconColor}`}>
                                                {activeTab === "youtube" ? <PlayCircle className="w-4 h-4 sm:w-5 sm:h-5" /> : <BookText className="w-4 h-4 sm:w-5 sm:h-5" />}
                                            </div>
                                        </div>
                                        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mb-4 sm:mb-6 line-clamp-3">
                                            {resource.desc}
                                        </p>
                                        <a
                                            href={resource.link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 text-sm font-bold text-foreground/80 hover:text-primary transition-colors mt-auto"
                                        >
                                            Visit Resource
                                            <ExternalLink className="w-4 h-4" />
                                        </a>
                                    </motion.div>
                                );
                            })}
                        </motion.div>
                    </AnimatePresence>


                    {/* Navigation Buttons */}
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

            </div>
        </section>
    );
}
