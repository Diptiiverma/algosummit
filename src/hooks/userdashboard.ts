// src/hooks/useDashboard.ts
// Dashboard ke saare API functions — Supabase + TanStack Query

import { useQuery } from "@tanstack/react-query";
//import { supabase } from "@/integrations/supabase/client";
import { supabase } from "@/contexts/AuthContext";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface DashboardStats {
    totalSolved: number;
    solvedThisWeek: number;
    topicsCompleted: number;
    topicsCompletedThisWeek: number;
    totalTopics: number;
    patternsCompleted: number;
    patternsCompletedThisWeek: number;
    totalPatterns: number;
    companiesCompleted: number;
    companiesUnlocked: number;
    totalCompanies: number;
}

export interface TopicProgress {
    id: string;
    title: string;
    slug: string;
    totalProblems: number;
    solvedProblems: number;
    percentage: number;
}

export interface PatternProgress {
    id: string;
    title: string;
    slug: string;
    totalProblems: number;
    solvedProblems: number;
    percentage: number;
}

export interface CompanyProgress {
    id: string;
    name: string;
    slug: string;
    totalProblems: number;
    solvedProblems: number;
    percentage: number;
    isLocked: boolean;
}

export interface RecentlySolved {
    problemId: number;
    title: string;
    difficulty: "Easy" | "Medium" | "Hard";
    solvedAt: string;
    topicName: string | null;
    topicId?: string | null;
    patternName: string | null;
    patternId?: string | null;
    companyId: number | null;
    companyName?: string | null;
}

export interface StreakData {
    activeDates: string[];        // "YYYY-MM-DD" format
    currentStreak: number;
    longestStreak: number;
    solvedThisMonth: number;
    yearlyData: { date: string; count: number }[]; // array for react-calendar-heatmap
    solvedPastYear: number;
    totalActiveDays: number;
}

export interface PurchasedNote {
    noteId: number;
    title: string;
    pages: number | null;
    fileKey: string | null;
    purchasedAt: string;
}

export interface Notification {
    id: string;
    user_id: string;
    type: "problem" | "note" | "resource" | "system";
    title: string;
    message: string;
    is_read: boolean;
    created_at: string;
}

export interface DifficultyStats {
    topicPattern: {
        total: number;
        solved: number;
        easy: { solved: number; total: number };
        medium: { solved: number; total: number };
        hard: { solved: number; total: number };
    };
    company: {
        total: number;
        solved: number;
        easy: { solved: number; total: number };
        medium: { solved: number; total: number };
        hard: { solved: number; total: number };
    };
}

// ─── 1. DASHBOARD STATS (Top 4 Cards) ────────────────────────────────────────

export const useDashboardStats = (userId: string) => {
    return useQuery({
        queryKey: ["dashboard-stats", userId],
        enabled: !!userId,
        queryFn: async (): Promise<DashboardStats> => {
            const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

            const PAGE_SIZE = 1000;
            let allProblems: any[] = [];
            let from = 0;
            let hasMore = true;

            while (hasMore) {
                const { data, error } = await supabase
                    .from("problems")
                    .select("id, topic_id, pattern_id, company_id, difficulty")
                    .range(from, from + PAGE_SIZE - 1);

                if (error || !data || data.length === 0) break;
                allProblems = [...allProblems, ...data];
                hasMore = data.length === PAGE_SIZE;
                from += PAGE_SIZE;
            }

            const topicTotals: Record<string, number> = {};
            const patternTotals: Record<string, number> = {};
            const companyTotals: Record<string, number> = {};

            allProblems.forEach(p => {
                const diff = p.difficulty?.toLowerCase();
                const isValid = diff === "easy" || diff === "medium" || diff === "hard";
                if (isValid) {
                    if (p.topic_id) topicTotals[p.topic_id] = (topicTotals[p.topic_id] || 0) + 1;
                    if (p.pattern_id) patternTotals[p.pattern_id] = (patternTotals[p.pattern_id] || 0) + 1;
                    if (p.company_id) companyTotals[p.company_id] = (companyTotals[p.company_id] || 0) + 1;
                }
            });

            // 2. Fetch all user progress
            let progress: any[] = [];
            from = 0;
            hasMore = true;

            while (hasMore) {
                const { data, error } = await supabase
                    .from("user_problem_progress")
                    .select(`
                        problem_id,
                        solved_at,
                        problems!inner (id, topic_id, pattern_id, company_id, difficulty)
                    `)
                    .eq("user_id", userId)
                    .range(from, from + PAGE_SIZE - 1);

                if (error || !data || data.length === 0) break;
                progress = [...progress, ...data];
                hasMore = data.length === PAGE_SIZE;
                from += PAGE_SIZE;
            }

            let totalSolved = 0;
            let solvedThisWeek = 0;

            // Track solved counts and latest solve times per topic/pattern
            const topicSolved: Record<string, number> = {};
            const topicLatestSolve: Record<string, string> = {};
            const patternSolved: Record<string, number> = {};
            const patternLatestSolve: Record<string, string> = {};
            const companySolved: Record<string, number> = {};
            const companyLatestSolve: Record<string, string> = {};

            progress?.forEach((row: any) => {
                const p = Array.isArray(row.problems) ? row.problems[0] : row.problems;
                if (!p) return;

                const diff = p.difficulty?.toLowerCase();
                const isValid = diff === "easy" || diff === "medium" || diff === "hard";
                if (!isValid) return;

                totalSolved++;
                if (row.solved_at >= oneWeekAgo) solvedThisWeek++;

                const tId = p.topic_id;
                const ptId = p.pattern_id;
                const cId = p.company_id;

                if (tId) {
                    topicSolved[tId] = (topicSolved[tId] || 0) + 1;
                    if (!topicLatestSolve[tId] || row.solved_at > topicLatestSolve[tId]) {
                        topicLatestSolve[tId] = row.solved_at;
                    }
                }
                if (ptId) {
                    patternSolved[ptId] = (patternSolved[ptId] || 0) + 1;
                    if (!patternLatestSolve[ptId] || row.solved_at > patternLatestSolve[ptId]) {
                        patternLatestSolve[ptId] = row.solved_at;
                    }
                }
                if (cId) {
                    companySolved[cId] = (companySolved[cId] || 0) + 1;
                    if (!companyLatestSolve[cId] || row.solved_at > companyLatestSolve[cId]) {
                        companyLatestSolve[cId] = row.solved_at;
                    }
                }
            });

            // 3. Compute completed Topics
            const { count: totalTopicsCount } = await supabase.from("topics").select("*", { count: "exact", head: true });
            let topicsCompleted = 0;
            let topicsCompletedThisWeek = 0;

            Object.entries(topicTotals).forEach(([tId, total]) => {
                const solved = topicSolved[tId] || 0;
                if (solved >= total) {
                    topicsCompleted++;
                    if (topicLatestSolve[tId] >= oneWeekAgo) topicsCompletedThisWeek++;
                }
            });

            // 4. Compute completed Patterns
            const { count: totalPatternsCount } = await supabase.from("patterns").select("*", { count: "exact", head: true });
            let patternsCompleted = 0;
            let patternsCompletedThisWeek = 0;

            Object.entries(patternTotals).forEach(([ptId, total]) => {
                const solved = patternSolved[ptId] || 0;
                if (solved >= total) {
                    patternsCompleted++;
                    if (patternLatestSolve[ptId] >= oneWeekAgo) patternsCompletedThisWeek++;
                }
            });

            // 5. Companies
            const { count: totalCompanies } = await supabase.from("companies").select("*", { count: "exact", head: true });
            const { count: companiesUnlocked } = await supabase.from("user_company_access").select("*", { count: "exact", head: true }).eq("user_id", userId);

            let companiesCompleted = 0;
            Object.entries(companyTotals).forEach(([cId, total]) => {
                const solved = companySolved[cId] || 0;
                if (solved >= total) {
                    companiesCompleted++;
                }
            });

            return {
                totalSolved,
                solvedThisWeek,
                topicsCompleted,
                topicsCompletedThisWeek,
                totalTopics: totalTopicsCount ?? 0,
                patternsCompleted,
                patternsCompletedThisWeek,
                totalPatterns: totalPatternsCount ?? 0,
                companiesCompleted,
                companiesUnlocked: companiesUnlocked ?? 0,
                totalCompanies: totalCompanies ?? 0,
            };
        },
    });
};

// ─── 2. TOPICS PROGRESS ───────────────────────────────────────────────────────

export const useTopicsProgress = (userId: string) => {
    return useQuery({
        queryKey: ["topics-progress", userId],
        enabled: !!userId,
        queryFn: async (): Promise<TopicProgress[]> => {
            const { data: topics } = await supabase
                .from("topics")
                .select("id, title, slug")
                .order("order_index");

            if (!topics) return [];

            const results: TopicProgress[] = await Promise.all(
                topics.map(async (topic) => {
                    const { count: total } = await supabase
                        .from("problems")
                        .select("*", { count: "exact", head: true })
                        .eq("topic_id", topic.id)
                        .in("difficulty", ["Easy", "Medium", "Hard", "easy", "medium", "hard"]);

                    const { count: solved } = await (supabase
                        .from("user_problem_progress")
                        .select("problem_id, problems!inner(topic_id, difficulty)", { count: "exact", head: true })
                        .eq("user_id", userId) as any)
                        .eq("problems.topic_id", topic.id)
                        .in("problems.difficulty", ["Easy", "Medium", "Hard", "easy", "medium", "hard"]);

                    const t = total ?? 0;
                    const s = solved ?? 0;

                    return {
                        id: topic.id,
                        title: topic.title,
                        slug: topic.slug,
                        totalProblems: t,
                        solvedProblems: s,
                        percentage: t > 0 ? Math.round((s / t) * 100) : 0,
                    };
                })
            );

            return results;
        },
    });
};

// ─── 3. PATTERNS PROGRESS ─────────────────────────────────────────────────────

export const usePatternsProgress = (userId: string) => {
    return useQuery({
        queryKey: ["patterns-progress", userId],
        enabled: !!userId,
        queryFn: async (): Promise<PatternProgress[]> => {
            const { data: patterns } = await supabase
                .from("patterns")
                .select("id, title, slug")
                .order("order_index");

            if (!patterns) return [];

            const results: PatternProgress[] = await Promise.all(
                patterns.map(async (pattern) => {
                    const { count: total } = await supabase
                        .from("problems")
                        .select("*", { count: "exact", head: true })
                        .eq("pattern_id", pattern.id)
                        .in("difficulty", ["Easy", "Medium", "Hard", "easy", "medium", "hard"]);

                    const { count: solved } = await (supabase
                        .from("user_problem_progress")
                        .select("problem_id, problems!inner(pattern_id, difficulty)", { count: "exact", head: true })
                        .eq("user_id", userId) as any)
                        .eq("problems.pattern_id", pattern.id)
                        .in("problems.difficulty", ["Easy", "Medium", "Hard", "easy", "medium", "hard"]);

                    const t = total ?? 0;
                    const s = solved ?? 0;

                    return {
                        id: pattern.id,
                        title: pattern.title,
                        slug: pattern.slug,
                        totalProblems: t,
                        solvedProblems: s,
                        percentage: t > 0 ? Math.round((s / t) * 100) : 0,
                    };
                })
            );

            return results;
        },
    });
};

// ─── 4. COMPANY PROGRESS ──────────────────────────────────────────────────────

export const useCompanyProgress = (userId: string) => {
    return useQuery({
        queryKey: ["company-progress", userId],
        enabled: !!userId,
        queryFn: async (): Promise<CompanyProgress[]> => {
            const { data: companies } = await supabase
                .from("companies")
                .select("id, name, slug")
                .order("order_index");

            if (!companies) return [];

            // 1. Check if user has purchased the global pack "company-interview-pack" (UUID)
            const { data: purchase } = await supabase
                .from("purchases")
                .select("id")
                .eq("user_id", userId)
                .eq("note_id", "7b9e1c5a-d1b4-4e3a-9c7f-8d2b7a1e0fcd")
                .maybeSingle();

            const isGlobalUnlocked = !!purchase;

            // 2. Check which individual companies user has unlocked (already in user_company_access)
            const { data: accessData } = await supabase
                .from("user_company_access")
                .select("company_id")
                .eq("user_id", userId);

            const unlockedIds = new Set(accessData?.map((a) => a.company_id) ?? []);

            const results: CompanyProgress[] = await Promise.all(
                companies.map(async (company) => {
                    const isLocked = !isGlobalUnlocked && !unlockedIds.has(company.id);


                    const { count: total } = await supabase
                        .from("problems")
                        .select("*", { count: "exact", head: true })
                        .eq("company_id", company.id)
                        .in("difficulty", ["Easy", "Medium", "Hard", "easy", "medium", "hard"]);

                    let solved = 0;
                    if (!isLocked) {
                        const { count } = await (supabase
                            .from("user_problem_progress")
                            .select("problem_id, problems!inner(company_id, difficulty)", { count: "exact", head: true })
                            .eq("user_id", userId) as any)
                            .eq("problems.company_id", company.id)
                            .in("problems.difficulty", ["Easy", "Medium", "Hard", "easy", "medium", "hard"]);
                        solved = count ?? 0;
                    }

                    const t = total ?? 0;

                    return {
                        id: company.id,
                        name: company.name,
                        slug: company.slug,
                        totalProblems: t,
                        solvedProblems: solved,
                        percentage: !isLocked && t > 0 ? Math.round((solved / t) * 100) : 0,
                        isLocked,
                    };
                })
            );

            return results;
        },
    });
};

// ─── 5. RECENTLY SOLVED ───────────────────────────────────────────────────────

export const useRecentlySolved = (userId: string, limit = 10) => {
    return useQuery({
        queryKey: ["recently-solved", userId, limit],
        enabled: !!userId,
        queryFn: async (): Promise<RecentlySolved[]> => {
            const { data } = await supabase
                .from("user_problem_progress")
                .select(`
          problem_id,
          solved_at,
          problems (
            title,
            difficulty,
            topic_id,
            pattern_id,
            company_id,
            topics(title),
            patterns(title),
            companies(name)
          )
        `)
                .eq("user_id", userId)
                .order("solved_at", { ascending: false });

            if (!data) return [];

            return data.map((row: any) => {
                const p = Array.isArray(row.problems) ? row.problems[0] : row.problems;
                return {
                    problemId: row.problem_id,
                    title: p?.title ?? "Unknown",
                    difficulty: p?.difficulty ?? "Medium",
                    solvedAt: row.solved_at,
                    topicName: p?.topics?.title ?? null,
                    topicId: p?.topic_id ?? null,
                    patternName: p?.patterns?.title ?? null,
                    patternId: p?.pattern_id ?? null,
                    companyId: p?.company_id ?? null,
                    companyName: p?.companies?.name ?? null,
                };
            });
        },
    });
};

// ─── 8. NOTIFICATIONS ────────────────────────────────────────────────────────

export const useNotifications = (userId: string) => {
    return useQuery({
        queryKey: ["notifications", userId],
        enabled: !!userId,
        queryFn: async (): Promise<Notification[]> => {
            const { data, error } = await supabase
                .from("notifications")
                .select("*")
                .or(`user_id.eq.${userId},user_id.is.null`)
                .order("created_at", { ascending: false })
                .limit(20);

            if (error) {
                console.warn("[useNotifications] Error fetching notifications:", error.message);
                return [];
            }
            return data || [];
        },
    });
};

export const markAsRead = async (notificationId: string) => {
    const { error } = await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("id", notificationId);
    return { error };
};

export const markAllAsRead = async (userId: string) => {
    const { error } = await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("user_id", userId)
        .eq("is_read", false);
    return { error };
};

// ─── 6. STREAK CALENDAR ───────────────────────────────────────────────────────

export const useStreakData = (userId: string) => {
    return useQuery({
        queryKey: ["streak-data", userId],
        enabled: !!userId,
        queryFn: async (): Promise<StreakData> => {
            const { data } = await supabase
                .from("user_problem_progress")
                .select("solved_at")
                .eq("user_id", userId)
                .order("solved_at", { ascending: true });

            if (!data || data.length === 0) {
                return {
                    activeDates: [], currentStreak: 0, longestStreak: 0,
                    solvedThisMonth: 0, yearlyData: [], solvedPastYear: 0,
                    totalActiveDays: 0
                };
            }

            const now = new Date();
            const oneYearAgo = new Date();
            oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
            oneYearAgo.setHours(0, 0, 0, 0);

            const thisYearStart = new Date(now.getFullYear(), 0, 1);

            const yearlyDataMap: Record<string, number> = {};
            let solvedPastYear = 0;
            const uniqueDatesAllTime = new Set<string>();
            const uniqueDatesPastYear = new Set<string>();

            data.forEach((r: any) => {
                const dateStr = r.solved_at.split("T")[0];
                const solveDate = new Date(dateStr);

                uniqueDatesAllTime.add(dateStr);

                if (solveDate >= oneYearAgo) {
                    yearlyDataMap[dateStr] = (yearlyDataMap[dateStr] || 0) + 1;
                    solvedPastYear++;
                    uniqueDatesPastYear.add(dateStr);
                }
            });

            const uniqueDatesSorted = Array.from(uniqueDatesAllTime).sort();
            const thisMonthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
            const activeDates = uniqueDatesSorted.filter(d => d.startsWith(thisMonthPrefix));
            const solvedThisMonth = data.filter(r => r.solved_at.startsWith(thisMonthPrefix)).length;

            // Streak calculation (All-time)
            let currentStreak = 0;
            let longestStreak = 0;
            if (uniqueDatesSorted.length > 0) {
                let tempStreak = 1;
                for (let i = 1; i < uniqueDatesSorted.length; i++) {
                    const prev = new Date(uniqueDatesSorted[i - 1]);
                    const curr = new Date(uniqueDatesSorted[i]);
                    const diff = Math.round((curr.getTime() - prev.getTime()) / 86400000);
                    if (diff === 1) {
                        tempStreak++;
                    } else {
                        longestStreak = Math.max(longestStreak, tempStreak);
                        tempStreak = 1;
                    }
                }
                longestStreak = Math.max(longestStreak, tempStreak);

                const todayStr = now.toISOString().split("T")[0];
                const yesterdayStr = new Date(Date.now() - 86400000).toISOString().split("T")[0];
                const startFrom = uniqueDatesAllTime.has(todayStr) ? todayStr : uniqueDatesAllTime.has(yesterdayStr) ? yesterdayStr : null;

                if (startFrom) {
                    let check = new Date(startFrom);
                    while (uniqueDatesAllTime.has(check.toISOString().split("T")[0])) {
                        currentStreak++;
                        check = new Date(check.getTime() - 86400000);
                    }
                }
            }

            const heatmapArray = Object.entries(yearlyDataMap).map(([date, count]) => ({
                date,
                count
            }));

            return {
                activeDates,
                currentStreak,
                longestStreak,
                solvedThisMonth,
                yearlyData: heatmapArray,
                solvedPastYear,
                totalActiveDays: uniqueDatesPastYear.size
            };
        },
    });
};

// ─── 7. DIFFICULTY STATS ──────────────────────────────────────────────────────

export const useDifficultyStats = (userId: string) => {
    return useQuery({
        queryKey: ["difficulty-stats", userId],
        enabled: !!userId,
        queryFn: async (): Promise<DifficultyStats> => {
            const difficulties: ("Easy" | "Medium" | "Hard")[] = ["Easy", "Medium", "Hard"];
            const stats: DifficultyStats = {
                topicPattern: { total: 0, solved: 0, easy: { solved: 0, total: 0 }, medium: { solved: 0, total: 0 }, hard: { solved: 0, total: 0 } },
                company: { total: 0, solved: 0, easy: { solved: 0, total: 0 }, medium: { solved: 0, total: 0 }, hard: { solved: 0, total: 0 } }
            };

            // 1. Get TOTAL counts (Scalable with count: exact)
            for (const diff of difficulties) {
                const level = diff.toLowerCase() as "easy" | "medium" | "hard";
                const { count: topicT } = await supabase.from("problems").select("*", { count: "exact", head: true }).eq("difficulty", diff).or("topic_id.not.is.null,pattern_id.not.is.null");
                const { count: companyT } = await supabase.from("problems").select("*", { count: "exact", head: true }).eq("difficulty", diff).not("company_id", "is", null);

                stats.topicPattern[level].total = topicT ?? 0;
                stats.topicPattern.total += (topicT ?? 0);
                stats.company[level].total = companyT ?? 0;
                stats.company.total += (companyT ?? 0); // Corrected from companyTotal to companyT
            }

            // 2. Get SOLVED metadata (Safe because solved problems are usually < 1000)
            const { data: solved } = await supabase
                .from("user_problem_progress")
                .select("problems(difficulty, topic_id, pattern_id, company_id)")
                .eq("user_id", userId);

            solved?.forEach((row: any) => {
                const p = Array.isArray(row.problems) ? row.problems[0] : row.problems;
                if (!p) return;
                const diff = (p.difficulty || "Medium") as "Easy" | "Medium" | "Hard";
                const level = diff.toLowerCase() as "easy" | "medium" | "hard";

                if (p.topic_id || p.pattern_id) {
                    stats.topicPattern.solved++;
                    stats.topicPattern[level].solved++;
                }
                if (p.company_id) {
                    stats.company.solved++;
                    stats.company[level].solved++;
                }
            });

            return stats;
        }
    });
};

// ─── 7. PURCHASED NOTES ───────────────────────────────────────────────────────

export const usePurchasedNotes = (userId: string) => {
    return useQuery({
        queryKey: ["purchased-notes", userId],
        enabled: !!userId,
        queryFn: async (): Promise<PurchasedNote[]> => {
            const { data } = await supabase
                .from("purchases")
                .select(`
          note_id,
          granted_at,
          notes (
            title,
            r2_file_key,
            preview_key
          )
        `)
                .eq("user_id", userId)
                .order("granted_at", { ascending: false });

            if (!data) return [];

            return data.map((row: any) => ({
                noteId: row.note_id,
                title: row.notes?.title ?? "Unknown",
                pages: null,           // notes table mein pages column nahi dikh raha — add kar sakte ho baad mein
                fileKey: row.notes?.r2_file_key ?? null,
                purchasedAt: row.granted_at,
            }));
        },
    });
};