import { BookOpen, GitBranch, Briefcase, ArrowRight, Lock, Crown, BookMarked, Puzzle, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const paths = [
  {
    icon: BookOpen,
    statIcon: BookMarked,
    title: "Topic-Wise Learning",
    emoji: "🧠",
    tag: "Beginner Friendly",
    tagColor: "bg-violet-500/15 text-violet-400 ring-1 ring-violet-500/30",
    description: "Build strong fundamentals from scratch. Perfect for beginners & academic prep.",
    stat: "200+ problems covered",
    statHighlight: "200+",
    cta: "Start Learning",
    ctaVariant: "hero" as const,
    href: "/#topic-wise",
    isExternal: true,
    isPremium: false,
    iconBg: "bg-violet-500/15 text-violet-400",
    border: "border-border/50 hover:border-violet-500/40",
    glow: "hover:shadow-[0_0_30px_rgba(139,92,246,0.1)]",
    accentColor: "text-violet-400",
  },
  {
    icon: GitBranch,
    statIcon: Puzzle,
    title: "Pattern-Wise Learning",
    emoji: "⚡",
    tag: "Interview Focused",
    tagColor: "bg-violet-500/15 text-violet-400 ring-1 ring-violet-500/30",
    description: "Learn reusable problem-solving strategies. Ideal for coding interviews.",
    stat: "29 core patterns",
    statHighlight: "29",
    cta: "Practice Patterns",
    ctaVariant: "hero" as const,
    href: "/#pattern-wise",
    isExternal: true,
    isPremium: false,
    iconBg: "bg-violet-500/15 text-violet-400",
    border: "border-border/50 hover:border-violet-500/40",
    glow: "hover:shadow-[0_0_30px_rgba(139,92,246,0.1)]",
    accentColor: "text-violet-400",
  },
  {
    icon: Briefcase,
    statIcon: Trophy,
    title: "Company Interview Sets",
    emoji: "💼",
    tag: "Premium Practice",
    tagColor: "bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/30",
    description: "Real interview questions from top tech companies. Curated round-wise practice sheets.",
    stat: "FAANG + product companies",
    statHighlight: "FAANG+",
    cta: "Unlock Access",
    ctaVariant: "outline" as const,
    href: "/#company-sets",
    isExternal: false,
    isPremium: true,
    iconBg: "bg-amber-500/15 text-amber-400",
    border: "border-amber-500/40 hover:border-amber-400/60",
    glow: "shadow-[0_0_30px_rgba(245,158,11,0.12)] hover:shadow-[0_0_40px_rgba(245,158,11,0.2)]",
    accentColor: "text-amber-400",
  },
];

export default function LearningPathSection() {
  return (
    <section className="py-20 scroll-mt-24" id="learning-paths">
      <div className="container min-h-[calc(100vh-96px)] flex flex-col justify-center relative -translate-y-6 md:-translate-y-10">

        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto mb-14 max-w-2xl text-center"
        >
          <h2 className="mb-4 font-heading text-3xl font-bold md:text-4xl">
            Choose Your Learning Path
          </h2>
          <p className="text-muted-foreground text-lg">
            Start where you are — choose how you want to master DSA
          </p>
        </motion.div>

        {/* ── Cards ── */}
        <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3 items-stretch">
          {paths.map((path, i) => (
            <motion.div
              key={path.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              whileHover={{ y: -6, transition: { duration: 0.25, ease: "easeOut" } }}
              className={`group relative flex flex-col rounded-2xl border bg-card p-5 shadow-card transition-all duration-300 ${path.border} ${path.glow}`}
            >
              {/* ── Premium ribbon ── */}
              {path.isPremium && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10">
                  <div className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-400 px-3.5 py-1 text-xs font-bold text-white shadow-lg whitespace-nowrap">
                    <Crown className="h-3 w-3" />
                    Most Popular
                  </div>
                </div>
              )}

              {/* ── Golden glow border overlay for premium ── */}
              {path.isPremium && (
                <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-amber-400/40" />
              )}

              {/* ── Tag + Icon Row ── */}
              <div className="mb-4 flex items-center justify-between">
                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${path.tagColor}`}>
                  {path.tag}
                </span>
                <div className={`inline-flex h-9 w-9 items-center justify-center rounded-lg transition-transform duration-300 group-hover:scale-110 ${path.iconBg}`}>
                  <path.icon className="h-4 w-4" />
                </div>
              </div>

              {/* ── Title ── */}
              <h3 className="mb-1.5 font-heading text-lg font-bold flex items-center gap-2">
                <span>{path.emoji}</span>
                <span className="flex-1">{path.title}</span>
                {path.isPremium && <Lock className="h-3.5 w-3.5 text-amber-400 shrink-0" />}
              </h3>

              {/* ── Description ── */}
              <p className="mb-4 text-sm text-muted-foreground leading-relaxed flex-1">
                {path.description}
              </p>

              {/* ── Stat badge — more prominent ── */}
              <div className={`mb-4 flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-1.5`}>
                <path.statIcon className={`h-4 w-4 shrink-0 ${path.accentColor}`} />
                <span className="text-xs font-semibold text-foreground/80">{path.stat}</span>
              </div>

              {/* ── CTA ── */}
              {path.isPremium ? (
                <Link
                  to={path.href}
                  className="group/btn relative flex items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-amber-500 to-orange-400 px-4 py-2.5 text-sm font-bold text-white shadow-md transition-all duration-300 hover:shadow-amber-500/30 hover:shadow-lg hover:scale-[1.02]"
                >
                  <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover/btn:animate-[shimmer_0.6s_ease]" />
                  <Crown className="h-4 w-4" />
                  Unlock Access
                  <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                </Link>
              ) : path.isExternal ? (
                <Button variant={path.ctaVariant} size="sm" className="group/btn w-full justify-between" asChild>
                  <a href={path.href}>
                    {path.cta}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                  </a>
                </Button>
              ) : (
                <Button variant={path.ctaVariant} size="sm" className="group/btn w-full justify-between" asChild>
                  <Link to={path.href}>
                    {path.cta}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                  </Link>
                </Button>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}