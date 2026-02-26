import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  BookOpen, GitBranch, ShoppingBag, LogOut,
  CheckCircle2, Target, User, ChevronRight, Lock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/contexts/AuthContext";
import Logo from "@/components/Logo";

interface Purchase {
  id: string;
  note_id: string;
  purchased_at: string;
  notes: { title: string; category: string; price: number } | null;
}

const QUICK_LINKS = [
  { label: "Topic-Wise DSA", href: "/#topic-wise", icon: BookOpen, color: "bg-primary/10 text-primary" },
  { label: "Pattern-Wise DSA", href: "/#pattern-wise", icon: GitBranch, color: "bg-accent/20 text-accent-foreground" },
  { label: "Notes Store", href: "/store", icon: ShoppingBag, color: "bg-purple-100 text-purple-600" },
];

export default function Dashboard() {
  const { profile, signOut, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPurchases = async () => {
      if (!profile?.id) return;
      const { data } = await supabase
        .from("purchases")
        .select("id, note_id, purchased_at, notes(title, category, price)")
        .eq("user_id", profile.id)
        .order("purchased_at", { ascending: false });
      setPurchases((data as any) ?? []);
      setLoading(false);
    };
    fetchPurchases();
  }, [profile?.id]);

  const handleLogout = async () => {
    await signOut();
    navigate("/");
  };

  const initials = profile?.full_name
    ? profile.full_name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()
    : profile?.email?.[0]?.toUpperCase() ?? "U";

  return (
    <div className="min-h-screen bg-background">
      {/* Top Nav */}
      <nav className="sticky top-0 z-50 border-b border-border/50 bg-card/80 backdrop-blur-xl">
        <div className="container flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-heading text-xl font-bold">
            <Logo alt="AlgoSummit" />
            <span>Algo<span className="text-gradient">Summit</span></span>
          </Link>
          <div className="flex items-center gap-3">
            {isAdmin && (
              <Button variant="outline" size="sm" asChild>
                <Link to="/admin">⚙️ Admin Panel</Link>
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-1.5" /> Logout
            </Button>
          </div>
        </div>
      </nav>

      <div className="container py-10 max-w-4xl">
        {/* Welcome header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex items-center gap-5"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-hero-gradient text-primary-foreground font-heading text-xl font-bold shadow-lg">
            {initials}
          </div>
          <div>
            <h1 className="font-heading text-2xl font-bold">
              Welcome back, {profile?.full_name?.split(" ")[0] ?? "there"}! 👋
            </h1>
            <p className="text-sm text-muted-foreground">{profile?.email}</p>
          </div>
        </motion.div>

        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8 grid grid-cols-3 gap-4"
        >
          {[
            { label: "Notes Purchased", value: purchases.length, icon: ShoppingBag, color: "text-primary" },
            { label: "Patterns Available", value: 29, icon: GitBranch, color: "text-purple-600" },
            { label: "Topics Available", value: 11, icon: BookOpen, color: "text-blue-600" },
          ].map((s, i) => (
            <div key={i} className="rounded-xl border border-border/50 bg-card p-5">
              <s.icon className={`h-5 w-5 mb-3 ${s.color}`} />
              <div className="font-heading text-2xl font-bold">{s.value}</div>
              <div className="text-xs text-muted-foreground">{s.label}</div>
            </div>
          ))}
        </motion.div>

        {/* Quick links */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="mb-8"
        >
          <h2 className="font-heading font-bold mb-4">Quick Access</h2>
          <div className="grid grid-cols-3 gap-4">
            {QUICK_LINKS.map(l => (
              <Link key={l.href} to={l.href}
                className="group flex items-center gap-3 rounded-xl border border-border/50 bg-card p-4 hover:border-primary/30 hover:shadow-card transition-all">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${l.color}`}>
                  <l.icon className="h-5 w-5" />
                </div>
                <span className="font-medium text-sm">{l.label}</span>
                <ChevronRight className="h-4 w-4 ml-auto text-muted-foreground group-hover:text-primary transition-colors" />
              </Link>
            ))}
          </div>
        </motion.div>

        {/* Purchased Notes */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="font-heading font-bold mb-4">My Purchased Notes</h2>
          {loading ? (
            <div className="rounded-xl border border-border/50 bg-card p-8 text-center text-muted-foreground text-sm">
              Loading...
            </div>
          ) : purchases.length === 0 ? (
            <div className="rounded-xl border border-border/50 bg-card p-10 text-center">
              <Lock className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="font-medium mb-1">No notes purchased yet</p>
              <p className="text-sm text-muted-foreground mb-5">
                Browse our collection of handwritten DSA notes
              </p>
              <Button variant="hero" size="sm" asChild>
                <Link to="/store">Browse Notes Store</Link>
              </Button>
            </div>
          ) : (
            <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
              {purchases.map((p, i) => (
                <div key={p.id}
                  className={`flex items-center justify-between px-5 py-4 ${i < purchases.length - 1 ? "border-b border-border/20" : ""}`}>
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0" />
                    <div>
                      <div className="font-medium text-sm">{p.notes?.title ?? "Note"}</div>
                      <div className="text-xs text-muted-foreground capitalize">
                        {p.notes?.category} • Purchased {new Date(p.purchased_at).toLocaleDateString("en-IN")}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-sm text-primary">₹{p.notes?.price}</span>
                    <Button size="sm" variant="outline" className="h-7 text-xs">
                      Download
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
