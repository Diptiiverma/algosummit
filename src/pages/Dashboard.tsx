import { useNavigate, Link, useLocation } from "react-router-dom";
import { useEffect, useState, useMemo, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import { formatDistanceToNow, format } from "date-fns";
import Logo from "@/components/Logo";
import { useRecentlySolved, useDashboardStats, useStreakData, usePurchasedNotes, useDifficultyStats, useTopicsProgress, usePatternsProgress, useCompanyProgress, useNotifications, markAsRead, markAllAsRead, type TopicProgress, type PatternProgress, type CompanyProgress, type RecentlySolved as RecentlySolvedType } from "../hooks/userdashboard";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from "recharts";
import CalendarHeatmap from 'react-calendar-heatmap';
import 'react-calendar-heatmap/dist/styles.css';
import Chart from "react-apexcharts";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Zap,
  Target,
  Trophy,
  Calendar,
  ChevronRight,
  ArrowUpRight,
  MoreHorizontal,
  CheckCircle2,
  Lock,
  ChevronDown,
  Trash2,
  Bell,
  User,
  Mail,
  Camera,
  LogOut,
  ShieldCheck,
  Smartphone,
  AlertTriangle,
  Eye,
  EyeOff,
  ArrowRight,
  X,
  Menu
} from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

import NotificationDropdown from "@/components/NotificationDropdown";
import { type TabId as SharedTabId } from "@/components/NotificationDropdown";


import { supabase } from "@/lib/supabase";

// ─── Types ────────────────────────────────────────────────────────────────────
type TabId = SharedTabId;

// ─── Helpers ──────────────────────────────────────────────────────────────────
const diffColor = (d: string) =>
  d === "Easy" ? "#10b981" : d === "Medium" ? "#f59e0b" : "#ef4444";
const diffBg = (d: string) =>
  d === "Easy" ? "#10b98120" : d === "Medium" ? "#f59e0b20" : "#ef444420";

const ProgressBar = ({ pct, color }: { pct: number; color?: string }) => {
  const getProgressColor = (p: number) => {
    if (p >= 100) return "#10b981"; // Green
    if (p >= 80) return "#10b981";  // Green
    if (p >= 50) return "#3b82f6";  // Blue
    if (p >= 20) return "#f59e0b";  // Orange
    return "#475569";               // Gray
  };

  const finalColor = color || getProgressColor(pct);

  return (
    <div className="bg-muted/30 overflow-hidden rounded-full h-2 flex-1 relative border border-white/5">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 1.2, ease: "easeOut" }}
        style={{ background: finalColor, boxShadow: pct >= 100 ? `0 0 10px ${finalColor}88` : "none" }}
        className="absolute top-0 left-0 h-full rounded-full transition-shadow duration-500"
      />
    </div>
  );
};

const AsciiBar = ({ solved, total }: { solved: number; total: number }) => {
  const bars = 10;
  const filled = total > 0 ? Math.round((solved / total) * bars) : 0;
  return (
    <span className="font-mono text-xs tracking-tighter">
      <span className="text-primary">{"█".repeat(filled)}</span>
      <span className="text-muted-foreground/30">{"░".repeat(bars - filled)}</span>
    </span>
  );
};

const Skeleton = ({ w = "100%", h = 16 }: { w?: string | number; h?: string | number }) => (
  <div
    className="bg-muted rounded-md animate-pulse"
    style={{ width: typeof w === 'number' ? `${w}px` : w, height: typeof h === 'number' ? `${h}px` : h }}
  />
);

const Card = ({ children, style = {}, className = "" }: { children: React.ReactNode; style?: React.CSSProperties; className?: string }) => (
  <div
    className={`bg-card rounded-2xl p-5 border border-border ${className}`}
    style={style}
  >
    {children}
  </div>
);

const SectionTitle = ({ icon, title }: { icon: string; title: string }) => (
  <div className="flex items-center gap-2 mb-4">
    <span className="text-xl">{icon}</span>
    <h2 className="text-foreground font-bold text-lg font-heading">{title}</h2>
  </div>
);

// ─── Success Modal Component ──────────────────────────────────────────────────
const SuccessModal = ({ isOpen, onClose, title, message }: {
  isOpen: boolean; onClose: () => void; title: string; message: string;
}) => (
  <AnimatePresence>
    {isOpen && (
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-background/60 backdrop-blur-sm"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative bg-card border border-border shadow-2xl rounded-3xl p-8 max-w-sm w-full text-center overflow-hidden group"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-purple-500 to-emerald-500" />

          <div className="mb-6 inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 group-hover:scale-110 transition-transform duration-500">
            <CheckCircle2 size={40} />
          </div>

          <h3 className="text-2xl font-extrabold text-foreground mb-3 font-heading">
            {title}
          </h3>

          <div className="text-muted-foreground text-sm leading-relaxed mb-8 whitespace-pre-line">
            {message}
          </div>

          <button
            onClick={onClose}
            className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-3.5 rounded-2xl shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
          >
            OK
          </button>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

// ─── Reset Password Email Modal ──────────────────────────────────────────────
const ResetEmailModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSendReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      setSent(true);
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-background/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative bg-card border border-border shadow-2xl rounded-3xl p-8 max-w-sm w-full text-center overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-purple-600" />

            <h3 className="text-2xl font-extrabold text-foreground mb-2 font-heading">Reset Password</h3>
            <p className="text-muted-foreground text-sm mb-6">
              {sent
                ? "Check your email for the reset link!"
                : "Enter your email address to receive a password reset link."}
            </p>

            {!sent ? (
              <form onSubmit={handleSendReset} className="space-y-4">
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-muted/30 border border-border/50 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-3.5 rounded-2xl shadow-lg shadow-primary/20 transition-all disabled:opacity-50"
                >
                  {loading ? "Sending..." : "Send Reset Link"}
                </button>
              </form>
            ) : (
              <button
                onClick={onClose}
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3.5 rounded-2xl transition-all"
              >
                Got it!
              </button>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
// ─── Sidebar Nav Items ─────────────────────────────────────────────────────────
const NAV_ITEMS: { id: TabId; icon: string; label: string }[] = [
  { id: "dashboard", icon: "🏠", label: "Dashboard" },
  { id: "progress", icon: "📊", label: "Progress" },
  { id: "streak", icon: "📅", label: "Streak" },
  { id: "notes", icon: "📝", label: "Notes" },
  { id: "history", icon: "📜", label: "History" },
  { id: "settings", icon: "⚙️", label: "Settings" },
  { id: "notifications", icon: "🔔", label: "Notifications" },
];

// ─── Sidebar Content Component ────────────────────────────────────────────────
function SidebarContent({
  activeTab,
  setActiveTab,
  sidebarStreak,
  sidebarStats,
  profile,
  signOut,
  navigate
}: {
  activeTab: TabId;
  setActiveTab: (t: TabId) => void;
  sidebarStreak: any;
  sidebarStats: any;
  profile: any;
  signOut: () => Promise<void>;
  navigate: (path: string) => void;
}) {
  return (
    <div className="flex flex-col h-full overflow-hidden">
      <nav className="flex-1 overflow-y-auto p-4 flex flex-col gap-1.5 custom-scrollbar">
        <button
          onClick={() => navigate("/")}
          className="mt-2 flex items-center gap-3 px-3 py-2.5 rounded-lg text-[14px] text-muted-foreground font-semibold hover:bg-muted/50 hover:text-foreground transition-all cursor-pointer bg-transparent border-l-[3px] border-l-transparent text-left w-full"
        >
          <span className="text-lg shrink-0">🏛️</span>
          <span>Home</span>
        </button>

        <div className="my-1 border-t border-border/50" />


        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`
                flex items-center gap-3 px-3 py-2.5 rounded-lg text-[14px] transition-all cursor-pointer text-left w-full
                ${isActive
                  ? "bg-primary/10 border-l-[3px] border-l-primary text-primary font-bold shadow-sm"
                  : "bg-transparent border-l-[3px] border-l-transparent text-muted-foreground font-medium hover:bg-muted/50 hover:text-foreground"}
              `}
            >
              <span className="text-lg shrink-0">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* User Profile Card */}
      <div className="mx-3 mb-2 p-3 rounded-xl bg-muted/30 border border-border/50 flex flex-col items-center gap-2">
        <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-primary/30 shrink-0">
          {profile?.avatar_url
            ? <img src={profile.avatar_url} alt="avatar" className="w-full h-full object-cover" />
            : <div className="w-full h-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center font-extrabold text-white text-sm">
              {(profile?.full_name ?? profile?.email ?? "U").charAt(0).toUpperCase()}
            </div>
          }
        </div>
        <div className="text-foreground font-semibold text-[12px] leading-tight truncate w-full text-center">
          {profile?.username ?? profile?.full_name ?? "User"}
        </div>
        <div className="flex flex-col gap-1 w-full">
          <div className="flex items-center gap-1.5 bg-primary/10 border border-primary/20 rounded-full px-3 py-1">
            <span className="text-[13px]">🔥</span>
            <span className="text-[11px] font-semibold text-primary/90">
              {sidebarStreak?.currentStreak ?? 0} Day Streak
            </span>
          </div>
          <div className="flex items-center gap-1.5 bg-primary/10 border border-primary/20 rounded-full px-3 py-1">
            <span className="text-[13px]">✅</span>
            <span className="text-[11px] font-semibold text-primary/90">
              {sidebarStats?.totalSolved ?? 0} Problems
            </span>
          </div>
        </div>
      </div>

      <div className="mx-4 mt-1 mb-0 border-t border-border/50" />
      <div className="px-5 pt-2 pb-1 text-[11px] text-muted-foreground/50 font-medium">
        Need a break?
      </div>
      <button
        onClick={async () => { await signOut(); navigate("/"); }}
        className="mx-3 mb-4 bg-transparent border border-border text-muted-foreground rounded-lg py-2 text-[13px] cursor-pointer shrink-0 hover:bg-muted hover:text-foreground transition-colors w-[calc(100%-24px)]"
      >
        Sign Out
      </button>
    </div>
  );
}


// ─── Tab: Dashboard ───────────────────────────────────────────────────────────
function DashboardTab({ userId, setActiveTab }: { userId: string; setActiveTab: (t: TabId) => void }) {
  const navigate = useNavigate();
  const { data: stats, isLoading: statsLoading } = useDashboardStats(userId);
  const { data: recent, isLoading: recentLoading } = useRecentlySolved(userId);
  const { data: streak, isLoading: streakLoading } = useStreakData(userId);
  const { profile } = useAuth();

  const statCards = [
    {
      label: "Total Solved", icon: "🍏",
      value: statsLoading ? null : `${stats?.totalSolved ?? 0}`,
      grad: "linear-gradient(135deg, #4A1D96, #9333EA, #8B5CF6)", color: "#9333ea",
      sub: statsLoading ? "" : (stats?.solvedThisWeek ?? 0) > 0 ? `+${stats?.solvedThisWeek} this week` : "No problems solved this week",
    },
    {
      label: "Topics Completed", icon: "🛡️",
      value: statsLoading ? null : `${stats?.topicsCompleted ?? 0} / ${stats?.totalTopics ?? 0}`,
      grad: "linear-gradient(135deg, #064E3B, #059669, #A3E635)", color: "#10b981",
      sub: statsLoading ? "" : (stats?.topicsCompletedThisWeek ?? 0) > 0 ? `+${stats?.topicsCompletedThisWeek} this week` : "No problems solved this week",
    },
    {
      label: "Patterns Completed", icon: "📚",
      value: statsLoading ? null : `${stats?.patternsCompleted ?? 0} / ${stats?.totalPatterns ?? 0}`,
      grad: "linear-gradient(135deg, #78350F, #D97706, #FCD34D)", color: "#f59e0b",
      sub: statsLoading ? "" : (stats?.patternsCompletedThisWeek ?? 0) > 0 ? `+${stats?.patternsCompletedThisWeek} this week` : "No problems solved this week",
    },
    {
      label: "Companies Covered", icon: "⚛️",
      value: statsLoading ? null : `${stats?.companiesCompleted ?? 0} / ${stats?.totalCompanies ?? 0}`,
      grad: "linear-gradient(135deg, #831843, #BE185D, #F472B6)", color: "#ec4899",
      sub: statsLoading ? "" : (stats?.companiesUnlocked ?? 0) > 0 ? `${stats?.companiesUnlocked} companies unlocked` : "Unlock company tracks",
    },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Greeting */}
      <div className="mb-2">
        <h1 className="font-heading text-3xl font-extrabold text-foreground flex items-center gap-2 m-0">
          Welcome back, {profile?.username ?? profile?.full_name?.split(" ")[0] ?? "there"} 👋
        </h1>
        <p className="text-muted-foreground text-sm mt-1 font-medium">
          Here's your DSA progress overview.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6">

        {statCards.map((s, i) => (
          <motion.div key={s.label}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="rounded-2xl p-6 relative overflow-hidden"
            style={{
              background: s.grad,
              boxShadow: `0 8px 32px ${s.color}44`,
            }}>
            <div className="text-[32px] mb-2">{s.icon}</div>
            <div className="text-white/70 text-[11px] font-mono tracking-widest uppercase">{s.label}</div>
            <div className="text-white text-[28px] font-extrabold font-[Sora,sans-serif] min-h-[34px] my-1.5">
              {s.value ?? <Skeleton h={26} w="90px" />}
            </div>
            <div className="text-white/60 text-[11px] font-semibold">{s.sub}</div>
            <div className="absolute -right-3.5 -bottom-3.5 text-[80px] opacity-[0.08]">{s.icon}</div>
          </motion.div>
        ))}
      </div>

      {/* Row: Recently Solved + Streak Mini */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">


        {/* Recently Solved */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <SectionTitle icon="🕐" title="Recently Solved" />
            <button
              onClick={() => setActiveTab("history")}
              className="text-primary hover:text-primary/80 text-[13px] font-bold cursor-pointer transition-colors flex items-center gap-1"
            >
              View All →
            </button>
          </div>
          <div className="flex flex-col">
            {recentLoading
              ? Array(5).fill(0).map((_, i) => <Skeleton key={i} h={44} />)
              : recent?.length === 0
                ? <p className="text-muted-foreground text-[13px] text-center py-5">No problems solved yet. Start solving! 🚀</p>
                : recent?.slice(0, 5).map((r, i) => (
                  <div
                    key={i}
                    onClick={() => {
                      if (r.topicId) navigate(`/topics/${r.topicId}`);
                      else if (r.patternId) navigate(`/patterns/${r.patternId}`);
                      else if (r.companyId) navigate(`/company/${r.companyId}`);
                    }}
                    className="flex items-center gap-3 p-2.5 bg-card hover:bg-muted/50 cursor-pointer transition-colors group"
                  >
                    <span style={{
                      background: diffBg(r.difficulty), color: diffColor(r.difficulty),
                    }} className="rounded-md px-2 py-0.5 text-[10px] font-bold min-w-[75px] text-center font-mono uppercase flex items-center justify-center gap-1.5">
                      <span className="text-[8px]">{r.difficulty === 'Easy' ? '🟢' : r.difficulty === 'Medium' ? '🟡' : '🔴'}</span>
                      {r.difficulty}
                    </span>
                    <div className="flex flex-col flex-1 gap-0.5">
                      <span className="text-foreground text-[13px] font-medium leading-none group-hover:text-primary transition-colors">{r.title}</span>
                      <span className="text-primary text-[10px] font-medium">{r.topicName ?? r.patternName ?? r.companyName ?? "—"}</span>
                    </div>
                    <span className="text-muted-foreground text-[11px] whitespace-nowrap font-mono">
                      {formatDistanceToNow(new Date(r.solvedAt), { addSuffix: true })
                        .replace('about ', '')
                        .replace(' hours', 'h')
                        .replace(' hour', 'h')
                        .replace(' minutes', 'm')
                        .replace(' minute', 'm')
                        .replace(' days', 'd')
                        .replace(' day', 'd')
                      }
                    </span>
                  </div>
                ))
            }
          </div>
        </Card>

        {/* Streak Mini Summary */}
        <Card>
          <SectionTitle icon="🔥" title="Streak Overview" />
          {streakLoading
            ? <Skeleton h={120} />
            : (
              <div className="flex flex-col gap-3">
                {[
                  { icon: "🔥", label: "Current Streak", val: `${streak?.currentStreak ?? 0} Days`, accent: true },
                  { icon: "🏆", label: "Longest Streak", val: `${streak?.longestStreak ?? 0} Days` },
                  { icon: "📅", label: "Problems This Month", val: `${streak?.solvedThisMonth ?? 0}` },
                ].map(s => (
                  <div key={s.label} className="flex items-center justify-between bg-muted/40 rounded-lg px-3.5 py-3 border border-border/50">
                    <div className="flex items-center gap-2.5">
                      <span className="text-lg">{s.icon}</span>
                      <span className={`${(s as any).accent ? "text-orange-500 font-bold" : "text-muted-foreground"} text-[13px]`}>{s.label}</span>
                    </div>
                    <span className="text-foreground font-extrabold text-base font-[Sora,sans-serif]">{s.val}</span>
                  </div>
                ))}
                <div className="text-muted-foreground text-xs text-center mt-1">
                  Full calendar → Streak Calendar tab
                </div>
              </div>
            )
          }
        </Card>
      </div>
    </div>
  );
}

// ─── Tab: Progress ────────────────────────────────────────────────────────────
function ProgressTab({ userId }: { userId: string }) {
  const { data: topics, isLoading: topicsLoading } = useTopicsProgress(userId);
  const { data: patterns, isLoading: patternsLoading } = usePatternsProgress(userId);
  const { data: companies, isLoading: companiesLoading } = useCompanyProgress(userId);
  const { data: stats } = useDashboardStats(userId);

  const isCompanyUnlocked = (stats?.companiesUnlocked ?? 0) > 0;

  const ProgressItem = ({ title, solved, total, pct, type = "topic", isLocked = false }: { title: string; solved: number; total: number; pct: number; type?: "topic" | "pattern" | "company"; isLocked?: boolean }) => {
    const isCompleted = pct >= 100;

    return (
      <motion.div
        whileHover={!isLocked ? { x: 4, backgroundColor: "rgba(255,255,255,0.02)" } : {}}
        className={`mb-5 p-3 rounded-xl transition-all border border-transparent ${!isLocked ? "hover:border-white/5 group" : "opacity-40"} relative overflow-hidden`}
      >
        <div className="flex justify-between items-center mb-2.5 relative z-10">
          <div className="flex items-center gap-2.5">
            <div className="relative w-5 h-5 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="2" fill="transparent" className="text-white/5" />
                {!isLocked && (
                  <motion.circle
                    cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="2" fill="transparent"
                    className={isCompleted ? "text-emerald-500" : pct >= 50 ? "text-blue-500" : pct >= 20 ? "text-orange-500" : "text-slate-500"}
                    strokeDasharray={50}
                    initial={{ strokeDashoffset: 50 }}
                    animate={{ strokeDashoffset: 50 - (pct / 100) * 50 }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                  />
                )}
              </svg>
              {isLocked && <div className="absolute inset-0 flex items-center justify-center text-[10px]">🔒</div>}
            </div>
            <span className={`text-[13px] font-bold tracking-tight transition-colors ${isCompleted ? "text-emerald-400" : !isLocked ? "text-foreground/80 group-hover:text-foreground" : "text-muted-foreground"}`}>
              {title}
              {isCompleted && !isLocked && (
                <span className="ml-2 inline-flex items-center gap-1.5 bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-lg text-[9px] font-black uppercase border border-emerald-500/20">
                  {type === "topic" ? "✓ Completed" : type === "pattern" ? "✓ Mastered" : "✓ Conquered"} 🏅
                </span>
              )}
            </span>
          </div>

          {!isLocked && (
            <div className="flex items-center gap-3">
              <div className="flex items-baseline gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                <span className="text-[12px] font-mono font-bold text-foreground">{solved}</span>
                <span className="text-[10px] font-mono text-muted-foreground">/ {total}</span>
              </div>
              <div className={`text-[12px] font-bold font-mono min-w-[35px] text-right ${isCompleted ? "text-emerald-400" : "text-muted-foreground"}`}>
                {pct}%
              </div>
            </div>
          )}
        </div>

        <ProgressBar pct={isLocked ? 0 : pct} />

        {!isLocked && (
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 pointer-events-none" />
        )}
      </motion.div>
    );
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">


      {/* Topics */}
      <Card>
        <div className="flex items-center justify-between mb-2">
          <SectionTitle icon="🎯" title="DSA Topic Progress" />
          {topics && (
            <div className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold font-mono uppercase">
              {topics.length} Topics | {topics.reduce((sum, t) => sum + t.totalProblems, 0)} Problems
            </div>
          )}
        </div>
        <div className="max-h-[520px] overflow-y-auto pr-1 custom-scrollbar">
          {topicsLoading
            ? Array(6).fill(0).map((_, i) => <Skeleton key={i} h={50} />)
            : topics?.map(t => (
              <ProgressItem key={t.id} title={t.title} solved={t.solvedProblems} total={t.totalProblems} pct={t.percentage} type="topic" />
            ))
          }
        </div>
      </Card>

      {/* Patterns */}
      <Card>
        <div className="flex items-center justify-between mb-2">
          <SectionTitle icon="🧩" title="Pattern Mastery" />
          {patterns && (
            <div className="text-[10px] bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-full font-bold font-mono uppercase">
              {patterns.length} Patterns | {patterns.reduce((sum, p) => sum + p.totalProblems, 0)} Problems
            </div>
          )}
        </div>
        <div className="max-h-[520px] overflow-y-auto pr-1 custom-scrollbar">
          {patternsLoading
            ? Array(6).fill(0).map((_, i) => <Skeleton key={i} h={50} />)
            : patterns?.map(p => (
              <ProgressItem key={p.id} title={p.title} solved={p.solvedProblems} total={p.totalProblems} pct={p.percentage} type="pattern" />
            ))
          }
        </div>
      </Card>

      {/* Company Mastery (Locked/Premium) */}
      <Card className="relative overflow-hidden">
        <div className="flex items-center justify-between mb-2">
          <SectionTitle icon="💼" title="Company Mastery" />
          {companies && (
            <div className="text-[10px] bg-orange-500/10 text-orange-500 px-2 py-0.5 rounded-full font-bold font-mono uppercase">
              {companies.length} Companies | {companies.reduce((sum, c) => sum + c.totalProblems, 0)} Problems
            </div>
          )}
        </div>

        <div className={`max-h-[520px] overflow-y-auto pr-1 custom-scrollbar ${!isCompanyUnlocked ? "blur-[2px] pointer-events-none" : ""}`}>
          {companiesLoading
            ? Array(6).fill(0).map((_, i) => <Skeleton key={i} h={50} />)
            : companies?.map(c => (
              <ProgressItem
                key={c.id}
                title={c.name}
                solved={c.solvedProblems}
                total={c.totalProblems}
                pct={c.percentage}
                type="company"
                isLocked={!isCompanyUnlocked}
              />
            ))
          }
        </div>

        {!isCompanyUnlocked && (
          <div className="absolute inset-0 bg-background/40 backdrop-blur-[4px] z-50 flex flex-col items-center justify-center p-6 text-center">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-card/80 border border-white/10 p-8 rounded-3xl shadow-2xl max-w-[280px]"
            >
              <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-red-500 rounded-2xl flex items-center justify-center text-3xl shadow-lg shadow-orange-500/20 mb-4 mx-auto">
                🔒
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">Premium Track</h3>
              <p className="text-muted-foreground text-sm mb-6 leading-relaxed">
                Unlock company-specific curated problem sets and progress tracking.
              </p>
              <button className="w-full py-3 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-xl font-bold text-sm shadow-xl shadow-orange-500/20 hover:scale-[1.03] transition-transform">
                Unlock Now →
              </button>
              <p className="mt-4 text-[10px] text-muted-foreground uppercase tracking-widest font-black opacity-50">
                Google • Amazon • Meta • Apple
              </p>
            </motion.div>
          </div>
        )}
      </Card>
    </div>
  );
}

// ─── Tab: Streak Calendar Components ──────────────────────────────────────────
function Heatmap({ data, total, activeDays, maxStreak }: { data: { date: string; count: number }[], total: number, activeDays: number, maxStreak: number }) {
  const [range, setRange] = useState<'year' | 'all'>('year');
  const yesterday = new Date();
  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

  const filteredData = range === 'year'
    ? data.filter(d => new Date(d.date) >= oneYearAgo)
    : data;

  return (
    <Card className="flex-1 min-w-0 bg-card/40 border-border/40 stat-card-glow transition-all p-6 hover:translate-y-[-4px] duration-300 shadow-[0_10px_25px_rgba(0,0,0,0.4)]">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-3">
            <h3 className="text-foreground font-bold text-lg font-heading">Activity Heatmap</h3>
            <div className="flex gap-2">
              <div className="flex items-center gap-1.5 bg-orange-500/10 text-orange-500 px-2.5 py-1 rounded-full text-[10px] font-bold border border-orange-500/20 shadow-[0_0_15px_-5px_rgba(249,115,22,0.4)]">
                <span>🔥</span> Active days: {activeDays}
              </div>
              <div className="flex items-center gap-1.5 bg-blue-500/10 text-blue-500 px-2.5 py-1 rounded-full text-[10px] font-bold border border-blue-500/20 shadow-[0_0_15px_-5px_rgba(59,130,246,0.4)]">
                <span>⚡</span> Max streak: {maxStreak}
              </div>
            </div>
          </div>
          <p className="text-muted-foreground text-xs font-medium">🔥 {total} problems solved in the last year</p>
        </div>

        <div className="relative group">
          <button className="flex items-center gap-2 bg-muted/40 hover:bg-muted text-foreground text-[11px] font-bold px-3 py-1.5 rounded-lg border border-border/50 transition-all">
            {range === "year" ? "Past Year" : "All Time"} <ChevronDown size={14} className="opacity-50" />
          </button>
          <div className="absolute right-0 top-full mt-1 w-32 bg-popover border border-border rounded-xl shadow-2xl opacity-0 translate-y-2 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 transition-all z-50 overflow-hidden">
            <button onClick={() => setRange('year')} className="w-full text-left px-4 py-2.5 text-[11px] hover:bg-muted transition-colors font-medium border-b border-border/50">Past Year</button>
            <button onClick={() => setRange('all')} className="w-full text-left px-4 py-2.5 text-[11px] hover:bg-muted transition-colors font-medium">All Time</button>
          </div>
        </div>
      </div>

      <div className="heatmap-container px-1 pt-2">
        <TooltipProvider delayDuration={0}>
          <CalendarHeatmap
            startDate={oneYearAgo}
            endDate={yesterday}
            values={filteredData}
            classForValue={(value) => {
              if (!value || value.count === 0) return 'color-empty';
              if (value.count >= 6) return 'color-scale-4';
              if (value.count >= 3) return 'color-scale-3';
              if (value.count >= 1) return 'color-scale-1';
              return 'color-empty';
            }}
            transformDayElement={(element, value) => {
              const count = value?.count || 0;
              return (
                <Tooltip key={value?.date || Math.random()}>
                  <TooltipTrigger asChild>
                    {element}
                  </TooltipTrigger>
                  <TooltipContent className="heatmap-tooltip bg-black/90 border-border/50 backdrop-blur-md shadow-2xl p-3 rounded-xl border border-white/10">
                    <div className="font-bold text-[#cbd5f5] text-xs mb-1">{value?.date ? format(new Date(value.date), "MMM d, yyyy") : "No activity"}</div>
                    <div className="text-emerald-400 font-bold text-[11px] flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Solved {count} problems
                    </div>
                  </TooltipContent>
                </Tooltip>
              );
            }}
            gutterSize={3}
          />
        </TooltipProvider>
      </div>
    </Card>
  );
}

function ProgressCircle({ title, stats, isLocked = false }: { title: string, stats: any, isLocked?: boolean }) {
  if (!stats) return <Skeleton h={150} />;

  const solved = stats.solved || 0;
  const total = stats.total || 0;

  const chartOptions: any = {
    chart: {
      type: 'donut',
      sparkline: { enabled: true }
    },
    stroke: { width: 0 },
    colors: ['#10b981', '#f59e0b', '#ef4444'],
    labels: ['Easy', 'Medium', 'Hard'],
    plotOptions: {
      pie: {
        donut: {
          size: '76%', // Slightly smaller donut to increase visual "thickness" area
          background: 'transparent',
          labels: {
            show: false
          }
        }
      }
    },
    dataLabels: { enabled: false },
    legend: { show: false },
    tooltip: { enabled: false },
    states: {
      hover: { filter: { type: 'none' } },
      active: { filter: { type: 'none' } }
    }
  };

  const chartSeries = [stats.easy.solved, stats.medium.solved, stats.hard.solved];

  // Internal component defined outside return to avoid re-renders but still inside ProgressCircle for scope
  const DifficultyBox = ({ label, solved, total, color }: { label: string, solved: number, total: number, color: string }) => {
    return (
      <div className="flex flex-col bg-[#1f1f2e]/40 border border-[#2e2e4a] rounded-xl p-3 min-w-[120px] items-center justify-center transition-all hover:bg-[#1c1c32] hover:border-primary/30 group cursor-default">
        <div className="flex items-center gap-2 mb-1.5">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground group-hover:text-foreground transition-colors">{label}</span>
        </div>
        <div className="flex items-baseline gap-1">
          <span className="text-lg font-black font-mono text-foreground leading-none">{solved}</span>
          <span className="text-[11px] text-muted-foreground font-mono opacity-50 font-bold">/ {total}</span>
        </div>
      </div>
    );
  };

  return (
    <Card className={`p-6 min-h-[280px] bg-card/30 border-border/30 backdrop-blur-sm relative overflow-hidden group shadow-[0_10px_25px_rgba(0,0,0,0.4)] hover:translate-y-[-4px] transition-all duration-300 ${isLocked ? "grayscale-[0.5] opacity-80" : ""}`}>
      {isLocked && (
        <div className="absolute inset-0 z-20 bg-background/60 backdrop-blur-[6px] flex flex-col items-center justify-center gap-4 text-center p-6 text-foreground">
          <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center text-primary shadow-2xl border border-primary/30 animate-pulse">
            <Lock size={24} />
          </div>
          <div className="space-y-1">
            <h4 className="font-bold text-sm tracking-tight text-foreground">🔒 Unlock Company Insights</h4>
            <p className="text-[10px] text-muted-foreground leading-relaxed px-4">
              Get detailed analytics for Amazon, Google, Microsoft and 50+ companies.
            </p>
          </div>
          <button className="text-[11px] font-bold text-white bg-primary hover:bg-primary/90 px-6 py-2 rounded-xl shadow-xl transition-all active:scale-95 border border-primary/20">Upgrade to Pro →</button>
        </div>
      )}

      <div className="text-foreground/90 font-bold text-sm mb-6 font-heading border-b border-border/10 pb-3 flex items-center gap-2">
        <span className="opacity-50 font-medium">{title.split(' ')[0]}</span>
        <span className="tracking-tight">{title.split(' ').slice(1).join(' ')}</span>
      </div>

      <div className="flex items-center gap-10">
        {/* Left: Donut Chart with Center Text */}
        <div className="relative w-[160px] h-[160px] flex items-center justify-center">
          <div className="w-full h-full transform -rotate-90">
            <Chart options={chartOptions} series={chartSeries} type="donut" width="100%" height="100%" />
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <div className="flex flex-col items-center gap-0">
              <span className="text-3xl font-black font-heading tracking-tighter leading-none text-foreground">{solved}</span>
              <span className="text-[12px] text-muted-foreground font-bold uppercase tracking-widest mt-0.5">Solved</span>
              <span className="text-[10px] text-muted-foreground font-mono opacity-40 mt-1 italic">of {total}</span>
            </div>
            <div className="mt-2 flex items-center gap-1.5 opacity-30">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
              <span className="text-[9px] font-mono font-bold tracking-tight">TRACKING</span>
            </div>
          </div>
        </div>

        {/* Right: Difficulty Boxes */}
        <div className="flex flex-col gap-2.5 flex-1">
          <DifficultyBox label="Easy" solved={stats.easy.solved} total={stats.easy.total} color="#10b981" />
          <DifficultyBox label="Medium" solved={stats.medium.solved} total={stats.medium.total} color="#f59e0b" />
          <DifficultyBox label="Hard" solved={stats.hard.solved} total={stats.hard.total} color="#ef4444" />
        </div>
      </div>
    </Card>
  );
}

// ─── Tab: Streak Calendar ─────────────────────────────────────────────────────
function StreakTab({ userId }: { userId: string }) {
  const { data: streak, isLoading: streakLoading } = useStreakData(userId);
  const { data: diffStats, isLoading: statsLoading } = useDifficultyStats(userId);
  const { data: stats } = useDashboardStats(userId);
  const navigate = useNavigate();

  const now = new Date();
  const todayDate = now.getDate();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).getDay();
  const weeks: (number | null)[][] = [];
  let day = 1 - firstDay;
  while (day <= daysInMonth) {
    const week: (number | null)[] = [];
    for (let d = 0; d < 7; d++, day++) {
      week.push(day >= 1 && day <= daysInMonth ? day : null);
    }
    weeks.push(week);
  }
  const activeSet = new Set(streak?.activeDates.map(d => parseInt(d.split("-")[2])) ?? []);
  const monthName = now.toLocaleString("default", { month: "long" });


  // ── Daily Motivation ──
  const [quote, setQuote] = useState<{ text: string; author: string } | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(true);

  const fetchQuote = (forceRefresh = false) => {
    if (!forceRefresh) {
      const cached = sessionStorage.getItem("daily_quote");
      if (cached) {
        try { setQuote(JSON.parse(cached)); setQuoteLoading(false); return; } catch { }
      }
    }
    setQuoteLoading(true);
    const url = "https://api.allorigins.win/get?url=" + encodeURIComponent("https://zenquotes.io/api/random");
    fetch(url)
      .then(r => r.json())
      .then(wrapper => {
        const data = JSON.parse(wrapper.contents);
        const q = { text: data[0].q, author: data[0].a };
        setQuote(q);
        sessionStorage.setItem("daily_quote", JSON.stringify(q));
      })
      .catch(() => {
        setQuote({ text: "Consistency beats intensity.", author: "James Clear" });
      })
      .finally(() => setQuoteLoading(false));
  };

  useEffect(() => { fetchQuote(false); }, []);

  if (streakLoading) return <div className="space-y-5"><Skeleton h={220} /><Skeleton h={300} /></div>;

  return (
    <div className="flex flex-col gap-10"> {/* Increased spacing between major sections */}

      {/* ROW 1: Heatmap (Left) + Monthly Calendar (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr,300px] gap-6">

        <Heatmap
          data={streak?.yearlyData ?? []}
          total={streak?.solvedPastYear ?? 0}
          activeDays={streak?.totalActiveDays ?? 0}
          maxStreak={streak?.longestStreak ?? 0}
        />
        <Card className="p-5 flex flex-col items-center stat-card-glow transition-all hover:translate-y-[-4px] duration-300 shadow-[0_10px_25px_rgba(0,0,0,0.4)]">
          <div className="text-foreground font-bold text-sm mb-5 font-heading tracking-tight">{monthName} {now.getFullYear()}</div>
          <div className="grid grid-cols-7 w-full gap-1.5">
            {["S", "M", "T", "W", "T", "F", "S"].map(d => (
              <div key={d} className="text-center text-muted-foreground text-[9px] font-black opacity-40 uppercase">{d}</div>
            ))}
            {weeks.flat().map((d, i) => {
              const solved = d !== null && activeSet.has(d);
              const isToday = d === todayDate;
              return (
                <div key={i} className="flex justify-center items-center h-8">
                  {d && (
                    <motion.div
                      whileHover={{ scale: 1.15 }}
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-mono transition-all cursor-default
                        ${solved ? "bg-[#22c55e] text-white font-black shadow-[0_0_12px_-2px_#22c55e]" :
                          isToday ? "border-2 border-[#8b5cf6] text-[#8b5cf6] font-black animate-today-pulse shadow-[0_0_15px_-3px_#8b5cf6]" : "text-muted-foreground/40 hover:text-foreground/60"}`}
                    >
                      {d}
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Calendar Legend */}
          <div className="mt-6 pt-5 border-t border-border/20 w-full grid grid-cols-2 gap-y-2.5">
            {[
              { label: "Solved", color: "bg-[#22c55e]" },
              { label: "Today", color: "border-2 border-[#8b5cf6]", isRing: true },
              { label: "No Activity", color: "bg-muted-foreground/20" },
            ].map(l => (
              <div key={l.label} className="flex items-center gap-2.5 text-foreground">
                <div className={`w-3 h-3 rounded-full ${l.color}`} />
                <span className="text-[10px] text-muted-foreground font-bold tracking-tight uppercase opacity-70">{l.label}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* ROW 2: LeetCode Style Tracks + Motivation (3-Column Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.2fr,1.2fr,0.85fr] gap-8">
        <ProgressCircle title="📌 Topic & Pattern Track" stats={diffStats?.topicPattern} />

        <ProgressCircle
          title="🏢 Company-Wise Track"
          stats={diffStats?.company}
          isLocked={!streakLoading && (stats?.companiesUnlocked === 0 || !stats?.companiesUnlocked)}
        />

        <Card className="p-7 bg-gradient-to-br from-[#1f1f2e] to-background relative overflow-hidden flex flex-col justify-between border-primary/20 stat-card-glow transition-all group hover:translate-y-[-4px] duration-300 shadow-[0_10px_25px_rgba(0,0,0,0.4)] min-h-[280px]">
          <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-primary/5 rounded-full blur-[80px] group-hover:bg-primary/10 transition-colors" />

          <div>
            <div className="flex items-center justify-between mb-8 relative z-10 text-foreground">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-lg">💡</div>
                <span className="text-foreground font-bold text-sm font-heading tracking-tight uppercase">Motivation</span>
              </div>
              <button onClick={() => fetchQuote(true)} className="p-1.5 rounded-lg bg-muted/40 hover:bg-muted hover:text-primary transition-all text-[12px] shadow-sm">🔄</button>
            </div>

            <div className="relative z-10 py-2">
              {quoteLoading ? <Skeleton h={60} /> : (
                <div className="space-y-4">
                  <div className="relative">
                    <span className="absolute -top-4 -left-2 text-4xl text-primary/20 font-serif leading-none italic select-none">❝</span>
                    <p className="text-foreground italic text-sm leading-relaxed font-heading border-l-2 border-primary/30 pl-6 py-1 relative z-10 font-medium">
                      {quote?.text}
                    </p>
                    <span className="absolute -bottom-8 -right-2 text-4xl text-primary/20 font-serif leading-none italic select-none">❞</span>
                  </div>
                  <p className="text-right text-[11px] text-muted-foreground font-mono font-bold tracking-wider opacity-60 mt-2">— {quote?.author?.toUpperCase()}</p>
                </div>
              )}
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.03, translateY: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/topics')}
            className="mt-8 relative z-10 w-full bg-primary hover:bg-primary/90 text-white h-12 rounded-xl font-black text-xs uppercase tracking-widest shadow-[0_0_25px_rgba(139,92,246,0.4)] transition-all flex items-center justify-center gap-3 border border-white/10"
          >
            Practice Now 🚀
          </motion.button>
        </Card>
      </div>
    </div>
  );
}

// ─── Tab: Notes ───────────────────────────────────────────────────────────────
function NotesTab({ userId }: { userId: string }) {
  const { data: notes, isLoading } = usePurchasedNotes(userId);

  const totalPages = notes?.reduce((sum, n) => sum + (n.pages ?? 0), 0) ?? 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

        <Card className="bg-gradient-to-br from-card to-background border-border text-center flex flex-col items-center justify-center min-h-[120px]">
          <div className="text-primary text-[11px] uppercase tracking-widest font-mono">Total Notes Purchased</div>
          <div className="text-foreground font-extrabold text-4xl font-[Sora,sans-serif] mt-2 mb-1">
            {isLoading ? <Skeleton h={36} w="80px" /> : `${notes?.length ?? 0} Notes`}
          </div>
        </Card>
        <Card className="bg-gradient-to-br from-card to-background border-border text-center flex flex-col items-center justify-center min-h-[120px]">
          <div className="text-primary text-[11px] uppercase tracking-widest font-mono">Total Pages</div>
          <div className="text-foreground font-extrabold text-4xl font-[Sora,sans-serif] mt-2 mb-1">
            {isLoading ? <Skeleton h={36} w="80px" /> : `${totalPages} PGs`}
          </div>
        </Card>
      </div>

      {/* Notes List */}
      <Card>
        <SectionTitle icon="📝" title="Purchased Notes" />
        {isLoading
          ? Array(3).fill(0).map((_, i) => <Skeleton key={i} h={80} />)
          : notes?.length === 0
            ? (
              <div style={{ textAlign: "center", padding: "40px 0" }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>📭</div>
                <p style={{ color: "#475569", fontSize: 14 }}>No notes purchased yet.</p>
                <p style={{ color: "#334155", fontSize: 12, marginTop: 6 }}>Visit the Notes Store to unlock premium study materials.</p>
              </div>
            )
            : (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-3">
                {notes?.map(n => (
                  <div key={n.noteId} className="bg-muted/30 rounded-xl p-[16px_18px] border border-border/50 flex flex-col gap-2.5">
                    <div className="text-foreground font-semibold text-sm">{n.title}</div>
                    {n.pages && <div className="text-muted-foreground text-xs font-mono">{n.pages} Pages</div>}
                    <div className="text-muted-foreground/80 text-[11px]">
                      Purchased {formatDistanceToNow(new Date(n.purchasedAt), { addSuffix: true })}
                    </div>
                    <button style={{
                      background: "linear-gradient(90deg,#4F46E5,#7C3AED)",
                      border: "none", color: "#fff", borderRadius: 8, padding: "8px 0",
                      fontSize: 12, fontWeight: 700, cursor: "pointer", marginTop: 4,
                    }}>
                      ⬇ Re-download
                    </button>
                  </div>
                ))}
              </div>
            )
        }
      </Card>
    </div>
  );
}

// ─── Tab: Company Questions ───────────────────────────────────────────────────
function CompanyTab({ userId }: { userId: string }) {
  const { data: companies, isLoading } = useCompanyProgress(userId);

  const unlocked = companies?.filter(c => !c.isLocked) ?? [];
  const locked = companies?.filter(c => c.isLocked) ?? [];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {unlocked.length > 0 && (
        <div className="mb-4">
          <div className="text-foreground font-bold font-[Sora,sans-serif] mb-3">✅ Unlocked Companies</div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3">
            {unlocked.map(c => (
              <Card key={c.id}>
                <div className="flex justify-between mb-3 text-foreground">
                  <span className="font-bold text-[15px]">{c.name}</span>
                  <span className="text-orange-500 font-bold font-mono">{c.percentage}%</span>
                </div>
                <ProgressBar pct={c.percentage} color="#f97316" />
                <div className="text-muted-foreground text-xs mt-2 font-mono">
                  {c.solvedProblems} / {c.totalProblems} problems solved
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {locked.length > 0 && (
        <div>
          <div className="text-foreground font-bold font-[Sora,sans-serif] mb-3">🔒 Locked Companies</div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3">
            {locked.map(c => (
              <div key={c.id} className="bg-muted/20 rounded-2xl p-[20px_22px] border border-border/50 opacity-70 flex flex-col gap-2 items-center text-center text-foreground">
                <div className="text-[28px] grayscale opacity-50">🔒</div>
                <div className="text-muted-foreground font-semibold text-sm">{c.name}</div>
                <div className="text-muted-foreground/60 text-xs text-foreground">Unlock company specific interview questions</div>
                <button className="mt-2 bg-gradient-to-r from-primary to-purple-600 text-white rounded-lg px-5 py-2 text-xs font-bold cursor-pointer opacity-80 hover:opacity-100 transition-opacity">
                  Unlock →
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {isLoading && Array(4).fill(0).map((_, i) => <Skeleton key={i} h={120} />)}
    </div>
  );
}

// ─── Tab: History ─────────────────────────────────────────────────────────────
function HistoryTab({ userId }: { userId: string }) {
  const navigate = useNavigate();
  const { data: recent, isLoading } = useRecentlySolved(userId, 100);
  const [activeTab, setActiveTab] = useState<"Recent" | "Topic" | "Pattern" | "Company">("Recent");
  const [showAll, setShowAll] = useState(false);

  // Filter based on active tab
  const list = useMemo(() => {
    if (!recent) return [];
    if (activeTab === "Recent") return recent;
    if (activeTab === "Topic") return recent.filter(r => r.topicName);
    if (activeTab === "Pattern") return recent.filter(r => r.patternName);
    if (activeTab === "Company") return recent.filter(r => r.companyName);
    return recent;
  }, [recent, activeTab]);

  const displayedList = showAll ? list : list.slice(0, 5);

  return (
    <Card>
      <div className="flex items-center justify-between mb-5">
        <SectionTitle icon="📜" title="Problem History" />
        {/* Section Tabs */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 max-w-full">
          {(["Recent", "Topic", "Pattern", "Company"] as const).map(tab => (
            <button key={tab} onClick={() => { setActiveTab(tab); setShowAll(false); }} className={`
              rounded-lg px-3.5 py-1.5 text-[13px] whitespace-nowrap cursor-pointer transition-all
              ${activeTab === tab
                ? "bg-primary/20 border border-primary text-primary font-semibold"
                : "bg-transparent border border-border/50 text-muted-foreground hover:bg-muted font-normal"}
            `}>
              {tab === "Recent" ? "All Recent" : `${tab}-wise`}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border border-border/50">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-muted/30 border-b border-border/50">
              {["Date", "Problem Name", "Difficulty", activeTab === "Recent" ? "Topic/Pattern" : activeTab, "Action"].map(h => (
                <th key={h} className="text-muted-foreground text-[11px] font-mono text-left p-[12px_14px] font-bold uppercase tracking-wider">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading
              ? Array(5).fill(0).map((_, i) => (
                <tr key={i} className="border-b border-border/50">
                  <td colSpan={4} className="p-[12px_14px]"><Skeleton h={20} /></td>
                </tr>
              ))
              : list?.length === 0
                ? (
                  <tr><td colSpan={4} className="text-center text-muted-foreground py-10 text-[13px]">
                    No problems found in this section.
                  </td></tr>
                )
                : displayedList?.map((r, i) => (
                  <tr key={i} className="border-b border-border/50 transition-colors hover:bg-muted/20 group">
                    <td className="p-[12px_14px] text-muted-foreground text-xs font-mono whitespace-nowrap">
                      {format(new Date(r.solvedAt), "MMM d, yyyy")}
                    </td>
                    <td className="p-[12px_14px]">
                      <button
                        onClick={() => {
                          if (r.topicId) navigate(`/topics/${r.topicId}`);
                          else if (r.patternId) navigate(`/patterns/${r.patternId}`);
                          else if (r.companyId) navigate(`/company/${r.companyId}`);
                        }}
                        className="text-foreground text-sm font-medium hover:text-primary transition-colors cursor-pointer text-left"
                      >
                        {r.title}
                      </button>
                    </td>
                    <td className="p-[12px_14px]">
                      <span style={{
                        background: diffBg(r.difficulty), color: diffColor(r.difficulty),
                      }} className="rounded-md px-2.5 py-1 text-[11px] font-bold font-mono inline-block">
                        {r.difficulty}
                      </span>
                    </td>
                    <td className="p-[12px_14px] text-primary text-xs font-medium">
                      {activeTab === "Recent"
                        ? (r.topicName ?? r.patternName ?? r.companyName ?? "—")
                        : activeTab === "Topic"
                          ? (r.topicName ?? "—")
                          : activeTab === "Pattern"
                            ? (r.patternName ?? "—")
                            : (r.companyName ?? "—")
                      }
                    </td>
                    <td className="p-[12px_14px]">
                      <button
                        onClick={() => {
                          if (r.topicId) navigate(`/topics/${r.topicId}`);
                          else if (r.patternId) navigate(`/patterns/${r.patternId}`);
                          else if (r.companyId) navigate(`/company/${r.companyId}`);
                        }}
                        className="p-1.5 rounded-md hover:bg-primary/10 text-primary transition-colors cursor-pointer"
                        title="Solve again"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></svg>
                      </button>
                    </td>
                  </tr>
                ))
            }
          </tbody>
        </table>
      </div>

      {/* View All Button */}
      {list.length > 10 && (
        <div className="text-center mt-5">
          <button
            onClick={() => setShowAll(!showAll)}
            className="bg-transparent border border-primary text-primary hover:bg-primary hover:text-primary-foreground rounded-lg px-6 py-2 text-[13px] font-semibold cursor-pointer transition-colors"
          >
            {showAll ? "Show Less" : `View All (${list.length})`}
          </button>
        </div>
      )}
    </Card>
  );
}

// ─── Tab: Notifications ──────────────────────────────────────────────────────
function NotificationsTab({ userId, setActiveTab }: { userId: string; setActiveTab: (t: TabId) => void }) {
  const { data: notifications, refetch } = useNotifications(userId);
  const [activeFilter, setActiveFilter] = useState<string>("all");

  const categories = [
    { id: "all", label: "All", icon: "✨" },
    { id: "problem", label: "Content", icon: "📂" },
    { id: "resource", label: "Resources", icon: "📚" },
    { id: "note", label: "Notes", icon: "📝" },
    { id: "system", label: "Security", icon: "🔒" },
  ];

  const filtered = notifications?.filter(n => activeFilter === "all" || n.type === activeFilter) || [];

  const handleMarkAll = async () => {
    await markAllAsRead(userId);
    refetch();
  };

  return (
    <div className="flex flex-col gap-8 max-w-[1200px] mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20 px-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-card/40 backdrop-blur-xl p-8 rounded-[2.5rem] border border-border/50 shadow-2xl">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-3xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
            <Bell size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-foreground font-heading tracking-tight">Notifications Center</h1>
            <p className="text-muted-foreground font-medium mt-1">Stay updated with your learning journey</p>
          </div>
        </div>
        <button
          onClick={handleMarkAll}
          className="bg-primary hover:bg-primary/90 text-white font-black text-[13px] uppercase tracking-widest px-8 py-4 rounded-2xl shadow-xl shadow-primary/25 transition-all hover:scale-[1.03] active:scale-95 flex items-center gap-2"
        >
          Check All Done
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveFilter(cat.id)}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-black transition-all border-2 ${activeFilter === cat.id
              ? "bg-primary border-primary text-white shadow-lg shadow-primary/20 scale-105"
              : "bg-muted/30 border-transparent text-muted-foreground hover:bg-muted/50 hover:border-border"
              }`}
          >
            <span>{cat.icon}</span>
            {cat.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4">
        <AnimatePresence mode="popLayout">
          {filtered.length > 0 ? (
            filtered.map((n) => (
              <motion.div
                key={n.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={`p-6 rounded-[2rem] border-2 transition-all flex items-start gap-5 hover:scale-[1.01] cursor-pointer ${n.is_read
                  ? "bg-muted/10 border-transparent opacity-80"
                  : "bg-card border-primary/20 shadow-xl shadow-primary/5"
                  }`}
                onClick={() => {
                  if (!n.is_read) markAsRead(n.id).then(() => refetch());
                  if (n.type === "problem") setActiveTab("progress");
                  else if (n.type === "note") setActiveTab("notes");
                  else if (n.type === "resource") setActiveTab("dashboard");
                  else if (n.type === "system") setActiveTab("settings");
                  else if (n.type === "streak" || n.type === "success") setActiveTab("streak");
                }}
              >
                <div className={`w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center text-xl shadow-sm ${n.type === "problem" ? "bg-purple-500/10 text-purple-500" :
                  n.type === "note" ? "bg-blue-500/10 text-blue-500" :
                    n.type === "resource" ? "bg-orange-500/10 text-orange-500" :
                      "bg-emerald-500/10 text-emerald-500"
                  }`}>
                  {n.type === "problem" ? "📊" : n.type === "note" ? "📚" : n.type === "resource" ? "📖" : n.type === "success" ? "🏆" : n.type === "streak" ? "🔥" : "🔔"}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-4 mb-1">
                    <h3 className={`font-black tracking-tight ${n.is_read ? "text-foreground" : "text-primary text-lg"}`}>
                      {n.title}
                    </h3>
                    {!n.is_read && <span className="w-2 h-2 rounded-full bg-primary shrink-0 shadow-[0_0_8px_var(--primary)]" />}
                  </div>
                  <p className="text-muted-foreground font-medium leading-relaxed">
                    {n.message}
                  </p>
                  <div className="flex items-center gap-3 mt-3">
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 bg-muted/50 px-3 py-1 rounded-full">
                      {n.type}
                    </span>
                    <span className="text-[11px] font-bold text-muted-foreground/50">
                      {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                    </span>
                  </div>
                </div>
                {!n.is_read && (
                  <button
                    onClick={() => markAsRead(n.id).then(() => refetch())}
                    className="p-3 bg-muted/50 hover:bg-primary/20 rounded-xl text-muted-foreground hover:text-primary transition-all group"
                  >
                    <CheckCircle2 size={18} className="group-hover:scale-110 transition-transform" />
                  </button>
                )}
              </motion.div>
            ))
          ) : (
            <div className="py-20 text-center bg-muted/20 rounded-[3rem] border-2 border-dashed border-border/50">
              <div className="w-24 h-24 rounded-full bg-muted/50 flex items-center justify-center text-4xl mx-auto mb-6 opacity-50">📭</div>
              <h3 className="text-xl font-bold text-muted-foreground">No notifications found</h3>
              <p className="text-muted-foreground/60 mt-2">Check back later for updates!</p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ─── Tab: Settings ────────────────────────────────────────────────────────────
function SettingsTab({ profile, signOut, navigate, setActiveTab }: {
  profile: any; signOut: () => Promise<void>; navigate: (p: string) => void;
  setActiveTab: (t: TabId) => void;
}) {
  const { user, refreshProfile, updateProfile, uploadAvatar, preferences, updateUserPreferences } = useAuth();
  const [isUpdating, setIsUpdating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    fullName: profile?.full_name || "",
    username: profile?.username || "",
    email: profile?.email || "",
  });

  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: "",
  });

  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [showResetModal, setShowResetModal] = useState(false);

  const [modal, setModal] = useState<{ open: boolean; title: string; message: string }>({
    open: false,
    title: "",
    message: ""
  });

  // Rate Limiting Reference
  const changePasswordAttempts = useRef({ count: 0, lastTry: 0 });

  // Password Strength Logic
  const evalPasswordStrength = (pwd: string) => {
    if (!pwd) return "";
    const hasLowercase = /[a-z]/.test(pwd);
    const hasUppercase = /[A-Z]/.test(pwd);
    const hasNumber = /\d/.test(pwd);
    const hasSpecial = /[@$!%*?&]/.test(pwd);
    const isLongEnough = pwd.length >= 8;

    const conditionsMet = [hasLowercase, hasUppercase, hasNumber, hasSpecial, isLongEnough].filter(Boolean).length;

    if (conditionsMet <= 2) return "Weak";
    if (conditionsMet <= 4) return "Medium";
    return "Strong";
  };

  const pwdStrength = evalPasswordStrength(passwords.new);
  const getPwdStrengthColor = () => {
    if (pwdStrength === "Weak") return "text-red-500 bg-red-500/10 border-red-500/20";
    if (pwdStrength === "Medium") return "text-orange-500 bg-orange-500/10 border-orange-500/20";
    if (pwdStrength === "Strong") return "text-emerald-500 bg-emerald-500/10 border-emerald-500/20";
    return "text-muted-foreground bg-muted/30 border-white/5";
  };

  // Sync form data when profile change (e.g. after refresh)
  useEffect(() => {
    setFormData({
      fullName: profile?.full_name || "",
      username: profile?.username || "",
      email: profile?.email || "",
    });
  }, [profile]);

  const handleUpdateProfile = async () => {
    setIsUpdating(true);
    const { error } = await updateProfile({
      full_name: formData.fullName,
      username: formData.username
    });

    if (error) {
      alert("Update failed: " + error);
    } else {
      setModal({
        open: true,
        title: "Success",
        message: "Profile updated successfully! ✨"
      });
    }
    setIsUpdating(false);
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUpdating(true);
    const { publicUrl, error } = await uploadAvatar(file);
    if (error) alert("Upload failed: " + error);
    else {
      setModal({
        open: true,
        title: "Success",
        message: "Avatar updated! 📸"
      });
    }
    setIsUpdating(false);
  };

  const handleChangePassword = async () => {
    // 1. Validate Form
    if (!passwords.current) {
      alert("Please enter your current password to verify your identity.");
      return;
    }
    if (passwords.new !== passwords.confirm) {
      alert("New passwords do not match!");
      return;
    }

    // 2. Validate Strength
    const strongPasswordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;
    if (!strongPasswordPattern.test(passwords.new)) {
      alert("Password must be at least 8 characters and include uppercase, lowercase, a number, and a special character.");
      return;
    }

    // 3. Rate Limiting (Max 3 attempts per minute)
    const now = Date.now();
    const attempts = changePasswordAttempts.current;
    if (now - attempts.lastTry > 60000) {
      // Reset after a minute has passed
      attempts.count = 0;
    }

    if (attempts.count >= 3) {
      alert("Too many attempts. Please wait 1 minute before trying again.");
      return;
    }

    attempts.lastTry = now;
    attempts.count += 1;

    setIsUpdating(true);

    try {
      // 4. Verify Current Password (Re-authentication)
      // Call signInWithPassword to make sure they know the current password before changing
      if (profile?.email) {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: profile.email,
          password: passwords.current,
        });

        if (signInError) {
          throw new Error("Incorrect current password.");
        }
      }

      // 5. Update Password
      const { error: updateError } = await supabase.auth.updateUser({
        password: passwords.new
      });

      if (updateError) throw updateError;

      // Success
      setPasswords({ current: "", new: "", confirm: "" });
      setModal({
        open: true,
        title: "Success",
        message: "Password updated successfully. \n\nAll other active sessions have been logged out."
      });

    } catch (error: any) {
      alert("Error: " + error.message);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmDelete = window.confirm("⚠️ DANGER ZONE: This action cannot be undone. All your progress will be permanently deleted. Are you absolutely sure?");
    if (confirmDelete) {
      try {
        await supabase.from("users").delete().eq("id", user?.id);
        await signOut();
        navigate("/");
        alert("Account deleted. We're sorry to see you go. ✌️");
      } catch (err: any) {
        alert("Error deleting account: " + err.message);
      }
    }
  };

  return (
    <div className="flex flex-col gap-8 max-w-[1600px] mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20 px-4">

      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleAvatarChange}
        className="hidden"
        accept="image/*"
      />

      {/* ── Top Row: Profile, Security & Notifications ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">

        {/* Profile Section */}
        <Card className="flex flex-col overflow-hidden group min-h-[450px]">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2.5 bg-primary/10 rounded-2xl text-primary shadow-sm">
              <User size={22} />
            </div>
            <h3 className="text-foreground font-black text-xl font-heading tracking-tight">Profile Settings</h3>
          </div>

          <div className="flex flex-col gap-8 flex-1">
            <div className="flex justify-center items-center">
              <div className="relative group/avatar">
                <div className="w-32 h-32 rounded-[2rem] bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center font-extrabold text-[42px] text-white shadow-2xl shadow-primary/30 ring-4 ring-background overflow-hidden relative transition-transform duration-500 group-hover/avatar:scale-105">
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    profile?.full_name?.charAt(0)?.toUpperCase() ?? "U"
                  )}
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover/avatar:opacity-100 transition-opacity flex items-center justify-center">
                    <Camera size={24} className="text-white" />
                  </div>
                </div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute -bottom-2 -right-2 p-3 bg-card border-2 border-border rounded-2xl shadow-xl hover:scale-110 active:scale-95 transition-all text-muted-foreground hover:text-primary z-10"
                >
                  <Camera size={18} />
                </button>
              </div>
            </div>

            <div className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-[11px] font-black uppercase tracking-[0.15em] text-muted-foreground ml-1">Full Name</label>
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full bg-muted/40 border-2 border-transparent focus:border-primary/20 rounded-2xl px-5 py-4 text-sm focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all font-semibold"
                  placeholder="Enter your name"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-black uppercase tracking-[0.15em] text-muted-foreground ml-1">Username</label>
                <div className="relative">
                  <span className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground/40 font-bold text-base">@</span>
                  <input
                    type="text"
                    value={formData.username}
                    onChange={e => setFormData({ ...formData, username: e.target.value })}
                    className="w-full bg-muted/40 border-2 border-transparent focus:border-primary/20 rounded-2xl px-10 py-4 text-sm focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all font-semibold"
                    placeholder="username"
                  />
                </div>
              </div>
              <div className="space-y-1.5 opacity-60">
                <label className="text-[11px] font-black uppercase tracking-[0.15em] text-muted-foreground ml-1">Account Email</label>
                <div className="relative">
                  <Mail size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground/50" />
                  <input
                    type="email"
                    value={formData.email}
                    disabled
                    className="w-full bg-muted/20 border-2 border-border/50 rounded-2xl px-12 py-4 text-sm font-semibold cursor-not-allowed"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-border/50 flex justify-end">
            <button
              disabled={isUpdating}
              onClick={handleUpdateProfile}
              className="bg-primary text-white font-black text-[13px] uppercase tracking-wider px-10 py-4 rounded-2xl shadow-xl shadow-primary/25 hover:scale-[1.03] active:scale-95 transition-all disabled:opacity-50"
            >
              {isUpdating ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </Card>

        {/* Security Section */}
        <Card className="flex flex-col group min-h-[450px]">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2.5 bg-emerald-500/10 rounded-2xl text-emerald-500 shadow-sm">
              <ShieldCheck size={22} />
            </div>
            <h3 className="text-foreground font-black text-xl font-heading tracking-tight">Account Security</h3>
          </div>

          <div className="space-y-6 flex-1">
            {[
              { label: "Current Password", key: "current" },
              { label: "New Password", key: "new" },
              { label: "Confirm New Password", key: "confirm" },
            ].map(field => (
              <div key={field.key} className="space-y-2">
                <label className="text-[11px] font-black uppercase tracking-[0.15em] text-muted-foreground ml-1">{field.label}</label>
                <div className="relative group/input">
                  <input
                    type={(showPassword as any)[field.key] ? "text" : "password"}
                    value={(passwords as any)[field.key]}
                    onChange={e => setPasswords({ ...passwords, [field.key]: e.target.value })}
                    className="w-full bg-muted/40 border-2 border-transparent focus:border-emerald-500/20 rounded-2xl px-5 py-4 pb-4 pr-12 text-sm focus:outline-none focus:ring-4 focus:ring-emerald-500/5 transition-all font-mono tracking-widest"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(s => ({ ...s, [field.key]: !(s as any)[field.key] }))}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-emerald-500 transition-colors p-2"
                  >
                    {(showPassword as any)[field.key] ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {field.key === "new" && passwords.new.length > 0 && (
                  <div className="flex items-center gap-2 mt-2 px-1">
                    <div className="flex-1 h-1.5 rounded-full bg-muted relative overflow-hidden">
                      <div
                        className={`absolute top-0 left-0 h-full transition-all duration-500 ${pwdStrength === "Weak" ? "w-[33%] bg-red-500" :
                          pwdStrength === "Medium" ? "w-[66%] bg-orange-500" : "w-full bg-emerald-500"
                          }`}
                      />
                    </div>
                    <span className={`text-[10px] font-black uppercase tracking-wider ${pwdStrength === "Weak" ? "text-red-500" :
                      pwdStrength === "Medium" ? "text-orange-500" : "text-emerald-500"
                      }`}>
                      {pwdStrength}
                    </span>
                  </div>
                )}
              </div>
            ))}

            <div className="bg-emerald-500/5 p-5 rounded-[1.5rem] border-2 border-emerald-500/10 flex items-start gap-4 mt-8">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 shrink-0">
                <Zap size={20} />
              </div>
              <div className="text-[12px] font-semibold text-emerald-700/80 dark:text-emerald-400/90 leading-relaxed italic">
                {passwords.new && pwdStrength !== "Strong"
                  ? "Security Check: Mix uppercase, numbers & special characters for maximum safety."
                  : "Pro Tip: Use a password that's at least 12 characters long for elite protection."}
              </div>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-border/50 flex flex-col gap-5">
            <button
              onClick={handleChangePassword}
              disabled={isUpdating || !passwords.current || !passwords.new || pwdStrength !== "Strong" || passwords.new !== passwords.confirm}
              className="w-full bg-emerald-500 text-white font-black text-[13px] uppercase tracking-wider py-4 rounded-2xl shadow-xl shadow-emerald-500/25 hover:scale-[1.01] active:scale-95 transition-all disabled:opacity-50"
            >
              {isUpdating ? "Verifying..." : "Update Security"}
            </button>
            <div className="text-center">
              <button
                onClick={() => setShowResetModal(true)}
                className="text-primary hover:text-primary-dark font-bold text-[13px] transition-all cursor-pointer hover:underline underline-offset-4"
              >
                Forgot your password? Reset via email →
              </button>
            </div>
          </div>
        </Card>

        {/* Notifications & Danger Zone Column */}
        <div className="flex flex-col gap-8">
          <Card className="flex flex-col group min-h-[450px]">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2.5 bg-orange-500/10 rounded-2xl text-orange-500 shadow-sm">
                <Bell size={22} />
              </div>
              <h3 className="text-foreground font-black text-xl font-heading tracking-tight">Notifications</h3>
            </div>

            <div className="flex flex-col gap-4 flex-1">
              {[
                { id: "new_problems", label: "New Problems Added", desc: "Alerts for new problems", icon: "🧠" },
                { id: "new_notes", label: "New Notes", desc: "Notify when new notes are added", icon: "📚" },
                { id: "new_resources", label: "New Resources", desc: "Updates for new study material", icon: "📖" },
              ].map(opt => (
                <div key={opt.id} className="flex items-center gap-4 p-4 rounded-2xl bg-muted/30 border border-transparent hover:border-orange-500/10 transition-all group/opt">
                  <span className="text-xl group-hover/opt:scale-110 transition-transform shrink-0">{opt.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-black text-foreground mb-0.5 tracking-tight truncate">{opt.label}</div>
                    <div className="text-[10px] text-muted-foreground font-medium leading-relaxed truncate">{opt.desc}</div>
                  </div>
                  <button
                    onClick={() => updateUserPreferences({ [opt.id]: !((preferences as any)?.[opt.id] ?? true) })}
                    className={`w-10 h-5 rounded-full transition-all relative shrink-0 ${((preferences as any)?.[opt.id] ?? true) ? "bg-orange-500 shadow-lg shadow-orange-500/10" : "bg-muted-foreground/20"}`}
                  >
                    <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all ${((preferences as any)?.[opt.id] ?? true) ? "left-5.5" : "left-0.5"}`} />
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-6 border-t border-border/50 flex justify-center">
              <button
                onClick={() => setActiveTab("notifications")}
                className="text-primary hover:text-primary-dark font-bold text-[13px] transition-all cursor-pointer hover:underline underline-offset-4 flex items-center gap-2 group/link"
              >
                View all notifications
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </Card>

          {/* ── Compact Danger Zone Bar ── */}
          <Card className="border-red-500/20 bg-red-500/5 relative overflow-hidden group p-5">
            <div className="flex flex-col gap-4 relative z-10">
              <div className="flex items-center gap-4">
                <div className="p-2.5 bg-red-500/20 rounded-xl text-red-500 shadow-lg shadow-red-500/10">
                  <AlertTriangle size={20} />
                </div>
                <div>
                  <h3 className="text-red-500 font-extrabold text-sm font-heading tracking-tight">Danger Zone</h3>
                  <p className="text-red-500/60 text-[10px] font-semibold mt-0.5"> Erase all solving history permanently.</p>
                </div>
              </div>
              <button
                onClick={handleDeleteAccount}
                className="w-full flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 text-white font-black text-[11px] uppercase tracking-widest py-3.5 rounded-xl shadow-xl shadow-red-500/20 transition-all hover:scale-[1.02] active:scale-95 whitespace-nowrap"
              >
                <Trash2 size={14} />
                Delete Account
              </button>
            </div>
          </Card>
        </div>
      </div>


      {/* ── Footer Logout ── */}
      <div className="flex justify-center pt-4">
        <button
          onClick={async () => { await signOut(); navigate("/"); }}
          className="flex items-center gap-3 text-muted-foreground/60 hover:text-foreground text-sm font-black uppercase tracking-widest transition-all group px-8 py-4 rounded-2xl hover:bg-white/5 border border-transparent hover:border-border/50"
        >
          <LogOut size={18} className="group-hover:-translate-x-1 transition-transform" />
          Logout from Dashboard
        </button>
      </div>

      <SuccessModal
        isOpen={modal.open}
        onClose={() => setModal({ ...modal, open: false })}
        title={modal.title}
        message={modal.message}
      />

      <ResetEmailModal
        isOpen={showResetModal}
        onClose={() => setShowResetModal(false)}
      />

    </div>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────
export default function Dashboard() {
  const { profile, user, signOut, isAdmin, profileLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const userId = user?.id ?? "";
  
  // Initialize from location state if coming from landing page notification
  const [activeTab, setActiveTab] = useState<TabId>(
    (location.state as any)?.activeTab || "dashboard"
  );
  const [showNotifications, setShowNotifications] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);


  const { data: sidebarStreak } = useStreakData(userId);
  const { data: sidebarStats } = useDashboardStats(userId);
  const { data: notifications } = useNotifications(userId);

  useEffect(() => {
    if (!profileLoading && isAdmin) navigate("/admin", { replace: true });
  }, [isAdmin, profileLoading, navigate]);

  const SIDEBAR_W = 240;

  return (
    <div className="min-h-screen bg-background font-body text-foreground flex flex-col">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=DM+Sans:wght@400;500;600&family=DM+Mono:wght@400;500;700&display=swap');
        * { box-sizing: border-box; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        ::-webkit-scrollbar{width:5px} ::-webkit-scrollbar-track{background:transparent} ::-webkit-scrollbar-thumb{background:var(--border);border-radius:99px}
        body { margin: 0; }
      `}</style>

      {/* ── Top Navbar ── */}
      <nav className="h-16 shrink-0 bg-background/90 backdrop-blur-xl border-b border-border sticky top-0 z-[100]">
        <div className="flex h-full items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-10">
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <button className="p-2 md:hidden hover:bg-muted rounded-lg text-muted-foreground transition-colors">
                  <Menu size={20} />
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-[280px] bg-card border-r border-border">
                <SheetHeader className="p-4 border-b border-border/50">
                  <SheetTitle className="flex items-center gap-2">
                    <Logo alt="AlgoSummit" />
                    <span className="font-heading text-lg font-bold">
                      <span className="text-foreground">Algo</span>
                      <span className="text-gradient">Summit</span>
                    </span>
                  </SheetTitle>
                </SheetHeader>
                <SidebarContent
                  activeTab={activeTab}
                  setActiveTab={(t) => { setActiveTab(t); setIsMobileMenuOpen(false); }}
                  sidebarStreak={sidebarStreak}
                  sidebarStats={sidebarStats}
                  profile={profile}
                  signOut={signOut}
                  navigate={navigate}
                />
              </SheetContent>
            </Sheet>
            <Link to="/" className="flex items-center gap-2.5 group">
              <Logo alt="AlgoSummit" />
              <span className="font-heading text-lg font-bold">
                <span className="text-foreground">Algo</span>
                <span className="text-gradient">Summit</span>
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className={`p-2 rounded-full hover:bg-muted transition-all relative group ${showNotifications ? "bg-muted text-primary" : "text-muted-foreground"}`}
              >
                <Bell size={20} className="group-hover:scale-110 transition-transform" />
                {notifications?.some((n: any) => !n.is_read) && (
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-primary border-2 border-background rounded-full" />
                )}
              </button>
              <AnimatePresence>
                {showNotifications && (
                  <>
                    <div className="fixed inset-0 z-[105]" onClick={() => setShowNotifications(false)} />
                    <NotificationDropdown userId={userId} onClose={() => setShowNotifications(false)} setActiveTab={setActiveTab} />
                  </>
                )}
              </AnimatePresence>
            </div>

            <div className="flex items-center gap-2.5 bg-muted/50 rounded-full p-[4px_16px_4px_4px] border border-border/50 hover:bg-muted transition-colors cursor-pointer group">
              <div className="w-8 h-8 rounded-full overflow-hidden border border-primary/20 bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center font-extrabold text-xs text-white">
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  profile?.full_name?.charAt(0)?.toUpperCase() ?? "U"
                )}
              </div>
              <span className="text-[13px] font-bold text-foreground group-hover:text-primary transition-colors">
                {profile?.username ?? profile?.full_name ?? "User"}
              </span>
            </div>
          </div>
        </div>
      </nav>

      <div className="flex flex-1 overflow-hidden">
        {/* ── Desktop Sidebar ── */}
        <div style={{ width: SIDEBAR_W }} className="hidden md:flex shrink-0 bg-card border-r border-border flex-col transition-all overflow-hidden z-[90]">
          <SidebarContent
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            sidebarStreak={sidebarStreak}
            sidebarStats={sidebarStats}
            profile={profile}
            signOut={signOut}
            navigate={navigate}
          />
        </div>

        {/* Main Content */}
        <main className="flex-1 overflow-auto p-4 sm:p-6 md:p-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
            >
              {/* Tab Title - Hidden for Dashboard, custom greeting instead */}
              {activeTab !== "dashboard" && (
                <div className="mb-6">
                  <h1 className="font-heading text-2xl font-extrabold text-foreground m-0">
                    {NAV_ITEMS.find(n => n.id === activeTab)?.icon} {NAV_ITEMS.find(n => n.id === activeTab)?.label}
                  </h1>
                </div>
              )}

              {/* Tab Content */}
              {activeTab === "dashboard" && <DashboardTab userId={userId} setActiveTab={setActiveTab} />}
              {activeTab === "progress" && <ProgressTab userId={userId} />}
              {activeTab === "streak" && <StreakTab userId={userId} />}
              {activeTab === "notes" && <NotesTab userId={userId} />}
              {activeTab === "company" && <CompanyTab userId={userId} />}
              {activeTab === "history" && <HistoryTab userId={userId} />}
              {activeTab === "settings" && <SettingsTab profile={profile} signOut={signOut} navigate={navigate} setActiveTab={setActiveTab} />}
              {activeTab === "notifications" && <NotificationsTab userId={userId} setActiveTab={setActiveTab} />}
            </motion.div>
          </AnimatePresence>
        </main >
      </div >
    </div >
  );
}