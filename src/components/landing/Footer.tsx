import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Logo from "@/components/Logo";
import { supabase } from "@/lib/supabase";
import { motion, AnimatePresence } from "framer-motion";

// ── Social Icons ──────────────────────────────────────────────────────────────
const LinkedInIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
  </svg>
);

const GitHubIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
    <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
  </svg>
);

const XIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const socials = [
  { label: "LinkedIn", icon: LinkedInIcon, href: "https://www.linkedin.com/in/dipti-verma-088b54281/", hoverBg: "#0077b5" },
  { label: "GitHub", icon: GitHubIcon, href: "https://github.com/Diptiiverma", hoverBg: "#24292e" },
  { label: "X", icon: XIcon, href: "https://x.com/Diptiverma2027", hoverBg: "#000" },
];

// ── Column data ───────────────────────────────────────────────────────────────
const practice = [
  { label: "DSA Roadmap", href: "/roadmap", internal: true },
  { label: "Topic-Wise Practice", href: "/#topic-wise", internal: true },
  { label: "Pattern-Wise Practice", href: "/#pattern-wise", internal: true },
  { label: "Company Interview Sets", href: "/#company-sets", internal: true },
];

const notes = [
  { label: "Notes Store", href: "/store", internal: true, badge: false },
  { label: "Preview Notes", href: "/store#preview", internal: true, badge: false },
  { label: "Why These Notes", href: "/#why-notes", internal: true, badge: false },
];

const company = [
  { label: "How AlgoSummit Works", href: "/#how-it-works", internal: true },
  { label: "Not sure where to start?", href: "/#comparison", internal: true },
  { label: "Testimonials", href: "/#testimonials", internal: true },
  { label: "Resources", href: "/#resources", internal: true },
  { label: "Contact", href: "/#contact", internal: true },
];

// ── Helper: column link ───────────────────────────────────────────────────────
function ColLink({ label, href, internal, badge }: {
  label: string; href: string; internal?: boolean; badge?: boolean;
}) {
  const cls = "text-sm text-muted-foreground hover:text-foreground transition-colors duration-150 inline-flex items-center gap-1.5";
  const content = (
    <>
      {label}
      {badge && (
        <span className="rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide bg-primary/15 text-primary">
          Most
        </span>
      )}
    </>
  );
  return internal
    ? <Link to={href} className={cls}>{content}</Link>
    : <a href={href} className={cls}>{content}</a>;
}

// ── Main Footer ───────────────────────────────────────────────────────────────
export default function Footer() {
  const [email, setEmail] = useState("");
  const [toast, setToast] = useState<{ msg: string; sub: string } | null>(null);
  const [loading, setLoading] = useState(false);

  // Auto-dismiss toast after 4s
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    const { error } = await supabase
      .from("newsletter_subscribers")
      .insert([{ email: email.trim().toLowerCase() }]);
    setLoading(false);
    setEmail("");
    if (error) {
      if (error.code === "23505") {
        setToast({ msg: "🎉 Already subscribed!", sub: "We'll keep sending you the good stuff." });
      }
    } else {
      setToast({ msg: "✅ You're subscribed!", sub: "Check your inbox soon." });
    }
  };

  return (
    <>
      {/* ── Toast Popup ── */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key="toast"
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="fixed bottom-6 right-6 z-[9999] flex items-start gap-3 rounded-2xl border border-white/10 bg-slate-900/95 px-5 py-4 shadow-2xl backdrop-blur-md max-w-xs"
          >
            <div className="mt-0.5 text-xl">{toast.msg.split(" ")[0]}</div>
            <div>
              <p className="text-sm font-semibold text-white">{toast.msg.replace(/^\S+\s/, "")}</p>
              <p className="text-xs text-slate-400 mt-0.5">{toast.sub}</p>
            </div>
            <button
              onClick={() => setToast(null)}
              className="ml-auto text-slate-500 hover:text-white text-lg leading-none"
            >×</button>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="relative z-10 border-t border-border/50 bg-card/50">
        <div className="container py-14">

          {/* ── Top grid ── */}
          <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">

            {/* Brand + social */}
            <div className="flex flex-col gap-5">
              <Link to="/" className="flex items-center gap-2 font-heading text-xl font-bold">
                <Logo alt="AlgoSummit" />
                <span>Algo<span className="text-gradient">Summit</span></span>
              </Link>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-[240px]">
                A structured platform to learn DSA, practice interview problems, and prepare for top tech companies.
              </p>
              <div className="flex items-center gap-4">
                {socials.map(({ label, icon: Icon, href, hoverBg }) => (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-border/60 bg-muted/50 text-muted-foreground transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                    onMouseEnter={(e) => {
                      const el = e.currentTarget as HTMLElement;
                      el.style.backgroundColor = hoverBg;
                      el.style.color = "#fff";
                      el.style.borderColor = "transparent";
                    }}
                    onMouseLeave={(e) => {
                      const el = e.currentTarget as HTMLElement;
                      el.style.backgroundColor = "";
                      el.style.color = "";
                      el.style.borderColor = "";
                    }}
                  >
                    <Icon />
                  </a>
                ))}
              </div>
            </div>

            {/* Practice */}
            <div>
              <h4 className="mb-5 text-sm font-bold text-foreground">Practice</h4>
              <ul className="space-y-3">
                {practice.map((l) => <li key={l.label}><ColLink {...l} /></li>)}
              </ul>
            </div>

            {/* Notes */}
            <div>
              <h4 className="mb-5 text-sm font-bold text-foreground">Notes</h4>
              <ul className="space-y-3">
                {notes.map((l) => <li key={l.label}><ColLink {...l} /></li>)}
              </ul>
            </div>

            {/* Company */}
            <div>
              <h4 className="mb-5 text-sm font-bold text-foreground">Platform</h4>
              <ul className="space-y-3">
                {company.map((l) => <li key={l.label}><ColLink {...l} /></li>)}
              </ul>
            </div>
          </div>

          {/* ── Newsletter — compact centered ── */}
          <div className="mt-12 border-t border-border/50 pt-10 flex flex-col items-center gap-4 text-center">
            <p className="text-sm font-semibold text-foreground">
              Get DSA tips &amp; interview resources
            </p>
            <div className="flex flex-col items-center gap-2 w-full">
              <form onSubmit={handleSubscribe} className="flex w-full max-w-sm gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  disabled={loading}
                  className="flex-1 rounded-lg border border-border/60 bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-all hover:opacity-90 hover:shadow-[0_0_14px_rgba(139,92,246,0.4)] disabled:opacity-60"
                >
                  {loading ? "..." : "Subscribe"}
                </button>
              </form>
              <p className="text-xs text-muted-foreground/50">No spam. Unsubscribe anytime.</p>
            </div>
          </div>

          {/* ── Legal ── */}
          <div className="mt-8 border-t border-border/50 pt-6 flex flex-col items-center gap-2">
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a>
              <span className="opacity-40">|</span>
              <a href="#" className="hover:text-foreground transition-colors">Terms of Service</a>
              <span className="opacity-40">|</span>
              <a href="#" className="hover:text-foreground transition-colors">Refund Policy</a>
            </div>
            <p className="text-xs text-muted-foreground/60">
              © {new Date().getFullYear()} AlgoSummit. All rights reserved.
            </p>
          </div>

        </div>
      </footer>
    </>
  );
}
