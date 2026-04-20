import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useTransform, useSpring } from "framer-motion";
import {
  BookOpen, GitBranch, Eye, FileText, ShoppingCart,
  Star, ArrowRight, Search, X, Lock, SlidersHorizontal,
  Download, CheckCircle2, Code2, Percent, Braces, Hash,
  ExternalLink, Ban, Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import Navbar from "@/components/Navbar";
import Footer from "@/components/landing/Footer";

import { toast } from "sonner";
import { useAuth, supabase } from "@/contexts/AuthContext";

type Category = "all" | "topic" | "pattern";
type Difficulty = "all" | "beginner" | "intermediate" | "advanced";

interface Note {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  pages: number;
  price: number;
  original_price?: number;
  tags?: string[];
  status: "draft" | "published";
  badge?: "new" | "bestseller" | "highly-recommended" | null;
  pdf_url?: string;
  preview_url?: string;
  rating?: number;
  reviews?: number;
}

const difficultyConfig: Record<string, { label: string; color: string }> = {
  beginner: { label: "Beginner", color: "bg-green-100 text-green-700 border-green-200 dark:bg-green-950/40 dark:text-green-400 dark:border-green-800" },
  intermediate: { label: "Intermediate", color: "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-950/40 dark:text-yellow-400 dark:border-yellow-800" },
  advanced: { label: "Advanced", color: "bg-red-100 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-800" },
};

function PreviewModal({ note, open, onOpenChange }: { note: Note | null; open: boolean; onOpenChange: (open: boolean) => void }) {
  const [iframeLoading, setIframeLoading] = useState(true);

  useEffect(() => {
    if (open) setIframeLoading(true);
  }, [open, note?.preview_url]);

  if (!note) return null;
  const isRelative = note.preview_url && !note.preview_url.startsWith("http");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[90vh] p-0 overflow-hidden border-none bg-background/95 backdrop-blur-xl flex flex-col">
        <DialogHeader className="p-4 border-b bg-card/50 flex flex-row items-center justify-between shrink-0">
          <DialogTitle className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
              <Eye className="h-4 w-4" />
            </div>
            <span className="font-heading font-bold truncate max-w-[200px] sm:max-w-md">{note.title} — Preview</span>
          </DialogTitle>
          {note.preview_url && (
            <a
              href={note.preview_url}
              target="_blank"
              rel="noreferrer"
              className="mr-8 flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Open in New Tab
            </a>
          )}
        </DialogHeader>
        <div className="flex-1 w-full bg-slate-100 dark:bg-slate-900 overflow-hidden relative">
          {iframeLoading && !isRelative && note.preview_url && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/50 backdrop-blur-sm z-10 transition-opacity">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="mt-2 text-sm font-medium animate-pulse text-muted-foreground">Fetching Preview PDF...</p>
            </div>
          )}

          {isRelative ? (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center gap-4">
              <div className="p-4 rounded-full bg-red-100 dark:bg-red-950/30 text-red-600">
                <Ban className="h-10 w-10" />
              </div>
              <div>
                <h3 className="text-lg font-bold">Invalid Preview URL</h3>
                <p className="text-sm text-muted-foreground mt-1 max-w-sm">
                  The preview URL for this note is relative (<strong>{note.preview_url}</strong>).
                  Please <b>re-upload</b> the note after setting <code>R2_PUBLIC_URL</code>.
                </p>
              </div>
            </div>
          ) : note.preview_url ? (
            <iframe
              src={`${note.preview_url}#toolbar=0`}
              className="w-full h-full border-none"
              title={`${note.title} Preview`}
              onLoad={() => setIframeLoading(false)}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-muted-foreground">
              <FileText className="h-12 w-12 opacity-20" />
              <p>No preview available for this note.</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
function NoteCard({ 
  note, 
  index, 
  onPreview, 
  onPurchase, 
  isPurchased, 
  isAdmin 
}: { 
  note: Note; 
  index: number; 
  onPreview: (note: Note) => void; 
  onPurchase: (note: Note) => void; 
  isPurchased: boolean; 
  isAdmin: boolean; 
}) {
  const diffKey = note.difficulty.toLowerCase();
  const diff = difficultyConfig[diffKey] || difficultyConfig.beginner;
  const isPattern = note.category.toLowerCase() === "pattern";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="group relative flex flex-col rounded-2xl border border-border/50 bg-card shadow-card hover:shadow-card-hover transition-all duration-300 overflow-hidden"
    >
      <div className={`h-1 w-full ${isPattern ? "bg-gradient-to-r from-amber-400 to-orange-500" : "bg-gradient-to-r from-violet-500 to-purple-600"}`} />

      {note.badge && (
        <div className="absolute top-4 right-4 flex flex-col gap-1 items-end z-10">
          {note.badge === "bestseller" && (
            <span className="rounded-full bg-amber-100 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 px-2.5 py-0.5 text-xs font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1">
              🔥 Bestseller
            </span>
          )}
          {note.badge === "new" && (
            <span className="rounded-full bg-blue-100 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 px-2.5 py-0.5 text-xs font-bold text-blue-700 dark:text-blue-400 flex items-center gap-1">
              ✨ New
            </span>
          )}
          {note.badge === "highly-recommended" && (
            <span className="rounded-full bg-purple-100 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 px-2.5 py-0.5 text-xs font-bold text-purple-700 dark:text-white flex items-center gap-1">
              ⭐ Recommended
            </span>
          )}
        </div>
      )}

      <div className="flex flex-col flex-1 p-5">
        <div className="mb-3 flex items-center gap-2 flex-wrap">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${isPattern ? "bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400" : "bg-violet-50 dark:bg-violet-950/30 text-violet-700 dark:text-violet-400"}`}>
            {isPattern ? <GitBranch className="h-3 w-3" /> : <BookOpen className="h-3 w-3" />}
            {isPattern ? "Pattern-Wise" : "Topic-Wise"}
          </span>
          <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${diff.color}`}>{note.difficulty}</span>
        </div>

        <h3 className="font-heading text-base font-bold mb-1.5 group-hover:text-primary transition-colors pr-14">{note.title}</h3>
        <p className="text-xs text-muted-foreground leading-relaxed mb-3 line-clamp-2">{note.description}</p>

        <div className="flex flex-wrap gap-1.5 mb-4">
          {note.tags?.map((t) => (
            <span key={t} className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">{t}</span>
          )) || <span className="h-4" />}
        </div>

        <div className="mt-auto">
          <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground border-t border-border/30 pt-3">
            <span className="flex items-center gap-1"><FileText className="h-3.5 w-3.5" /> {note.pages} pages</span>
            <span className="flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {note.rating || 4.8} <span className="opacity-60">({note.reviews || 50})</span></span>
            <span className="flex items-center gap-1"><Download className="h-3.5 w-3.5" /> PDF</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-1.5">
              <span className="font-heading text-xl font-bold text-primary">₹{note.price}</span>
              {note.original_price && <span className="text-xs text-muted-foreground line-through">₹{note.original_price}</span>}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-8 gap-1 text-xs px-3"
                onClick={() => onPreview(note)}
                disabled={!note.preview_url}
              >
                <Eye className="h-3.5 w-3.5" /> Preview
              </Button>

              {isPurchased || isAdmin ? (
                <Button
                  variant="hero"
                  size="sm"
                  className="h-8 gap-1 text-xs px-3 bg-green-600 hover:bg-green-700"
                  onClick={() => {
                    if (note.pdf_url) {
                      window.open(note.pdf_url, "_blank");
                    } else {
                      toast.error("PDF not available yet");
                    }
                  }}
                >
                  <Download className="h-3.5 w-3.5" /> Download
                </Button>
              ) : (
                <Button
                  variant="hero"
                  size="sm"
                  className="h-8 gap-1 text-xs px-3"
                  onClick={() => onPurchase(note)}
                >
                  <ShoppingCart className="h-3.5 w-3.5" /> Buy
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Floating decorative icon for left side ───────────────────────────────────
function DriftIcon({ icon: Icon, style, delay, color }: {
  icon: React.ElementType; style: React.CSSProperties; delay: number; color: string;
}) {
  return (
    <motion.div
      className={`absolute pointer-events-none ${color}`}
      style={style}
      animate={{ y: [0, -8, 0], x: [0, 4, 0] }}
      transition={{ duration: 7 + delay, repeat: Infinity, ease: "easeInOut", delay }}
    >
      <Icon className="w-4 h-4 opacity-50" />
    </motion.div>
  );
}

// ─── Store Hero Component ─────────────────────────────────────────────────────
function StoreHero({ category, setCategory }: { category: Category; setCategory: (c: Category) => void }) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Mouse parallax
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [-300, 300], [3, -3]), { stiffness: 200, damping: 30 });
  const rotateY = useSpring(useTransform(mouseX, [-300, 300], [-3, 3]), { stiffness: 200, damping: 30 });

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set(e.clientX - rect.left - rect.width / 2);
    mouseY.set(e.clientY - rect.top - rect.height / 2);
  };
  const handleMouseLeave = () => { mouseX.set(0); mouseY.set(0); };

  return (
    <section
      className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-16"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      ref={containerRef}
    >
      {/* Background blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-10 left-1/4 h-72 w-72 rounded-full bg-violet-600/20 blur-3xl" />
        <div className="absolute -bottom-10 right-1/4 h-72 w-72 rounded-full bg-amber-500/15 blur-3xl" />
      </div>

      <div className="container relative">
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">

          {/* ── Left: Text content + decorative icons ── */}
          <motion.div
            initial={{ opacity: 0, x: -28 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="flex-1 text-left relative"
          >
            {/* Decorative floating icons on left */}
            <DriftIcon icon={Percent} style={{ top: "10%", right: "8%" }} delay={0} color="text-violet-400" />
            <DriftIcon icon={Code2} style={{ top: "30%", right: "2%" }} delay={1.5} color="text-amber-400" />
            <DriftIcon icon={Braces} style={{ bottom: "20%", right: "12%" }} delay={0.8} color="text-slate-400" />
            <DriftIcon icon={Hash} style={{ bottom: "40%", right: "0%" }} delay={2} color="text-violet-300" />

            {/* Two separate badges on same row */}
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: [1, 1.04, 1], scale: 1 }}
                transition={{ delay: 0.3, duration: 0.5, opacity: { duration: 2.5, repeat: Infinity, ease: "easeInOut", repeatDelay: 1.5 } }}
                className="inline-flex items-center gap-1.5 rounded-md border border-violet-400/30 bg-violet-500/10 px-2.5 py-1 text-xs font-bold text-violet-300 backdrop-blur-sm"
              >
                <Percent className="h-3 w-3" /> Save up to 40%
              </motion.div>
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.45, duration: 0.5 }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-white/70 backdrop-blur"
              >
                <Lock className="h-3 w-3 text-amber-400" /> Premium Handwritten Notes
              </motion.div>
            </div>

            <h1 className="mb-3 font-heading text-4xl font-bold text-white md:text-5xl leading-tight">
              Master DSA with <span className="bg-gradient-to-r from-violet-400 to-amber-400 bg-clip-text text-transparent">Structured, Handwritten Notes</span>
            </h1>
            <p className="mb-7 text-slate-400 md:text-lg max-w-xl">
              Structured, handwritten DSA notes crafted to help you understand concepts deeply, recognize patterns faster, and approach interviews with confidence.
            </p>
            <div className="flex flex-wrap items-center gap-4 mb-6">
              {["Interview-focused", "Instant PDF download", "Lifetime access"].map((f) => (
                <div key={f} className="flex items-center gap-1.5 text-sm text-slate-300">
                  <CheckCircle2 className="h-4 w-4 text-green-400 shrink-0" /> {f}
                </div>
              ))}
            </div>

            {/* ── Category Tab Buttons (Original Design) ── */}
            <div className="grid max-w-lg gap-2 sm:grid-cols-2">
              <button
                onClick={() => setCategory(category === "topic" ? "all" : "topic")}
                className={`group flex items-center gap-3 rounded-lg border p-3.5 text-left transition-all duration-200 ${category === "topic"
                  ? "border-violet-400 bg-violet-500/10"
                  : "border-white/10 bg-white/5 hover:border-violet-400/50"
                  }`}
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 text-white">
                  <BookOpen className="h-4 w-4" />
                </div>
                <span className="text-sm font-bold text-white">Topic-Wise Notes</span>
                <ArrowRight className={`ml-auto h-3.5 w-3.5 transition-colors ${category === "topic" ? "text-violet-400" : "text-slate-500 group-hover:text-violet-400"}`} />
              </button>

              <button
                onClick={() => setCategory(category === "pattern" ? "all" : "pattern")}
                className={`group flex items-center gap-3 rounded-lg border p-3.5 text-left transition-all duration-200 ${category === "pattern"
                  ? "border-amber-400 bg-amber-500/10"
                  : "border-white/10 bg-white/5 hover:border-amber-400/50"
                  }`}
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 text-white">
                  <GitBranch className="h-4 w-4" />
                </div>
                <span className="text-sm font-bold text-white">Pattern-Wise Notes</span>
                <ArrowRight className={`ml-auto h-3.5 w-3.5 transition-colors ${category === "pattern" ? "text-amber-400" : "text-slate-500 group-hover:text-amber-400"}`} />
              </button>
            </div>

          </motion.div>

          {/* ── Right: Animated illustration ── */}
          <motion.div
            initial={{ opacity: 0, x: 32 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
            className="flex-shrink-0 w-full max-w-xs sm:max-w-sm lg:max-w-md xl:max-w-lg relative"
          >
            {/* Soft radial glow behind image */}
            <div className="absolute inset-0 rounded-full bg-violet-500/20 blur-3xl scale-75 pointer-events-none" />

            {/* Micro-drift small icons around image */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-3 -left-3 p-2 rounded-lg bg-white/5 border border-white/10 backdrop-blur-sm"
            >
              <Code2 className="h-4 w-4 text-violet-400 opacity-60" />
            </motion.div>

            <motion.div
              animate={{ y: [0, 8, 0], x: [0, -5, 0] }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="absolute -top-2 right-6 p-1.5 rounded-md bg-amber-400/10 border border-amber-400/20 backdrop-blur-sm"
            >
              <Percent className="h-3.5 w-3.5 text-amber-400 opacity-50" />
            </motion.div>

            <motion.div
              animate={{ y: [0, -6, 0], x: [0, 6, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
              className="absolute bottom-4 -left-4 p-2 rounded-lg bg-emerald-500/10 border border-emerald-400/20 backdrop-blur-sm"
            >
              <Hash className="h-4 w-4 text-emerald-400 opacity-50" />
            </motion.div>

            {/* Cart image — float + mouse parallax + hover scale */}
            <motion.div
              style={{ rotateX, rotateY, transformPerspective: 800 }}
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              whileHover={{ scale: 1.03, transition: { duration: 0.2 } }}
              className="relative z-10"
            >
              <img
                src="/shopping.png"
                alt="DSA Notes Shopping Illustration"
                className="w-full h-auto drop-shadow-2xl"
              />
            </motion.div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}

export default function Store() {
  const { user, isAdmin } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [purchases, setPurchases] = useState<string[]>([]);
  const [category, setCategory] = useState<Category>("all");
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty>("all");
  const [previewNote, setPreviewNote] = useState<Note | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    fetchNotes();
    if (user) fetchPurchases();

    // Load Razorpay Script
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, [user]);

  const fetchNotes = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("notes")
        .select("*")
        .eq("status", "published")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setNotes(data || []);
    } catch (err) {
      console.error("Error fetching notes:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPurchases = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from("purchases")
        .select("note_id")
        .eq("user_id", user.id);

      if (error) throw error;
      setPurchases((data as { note_id: string }[]).map(p => p.note_id));
    } catch (err) {
      console.error("Error fetching purchases:", err);
    }
  };

  const handlePurchase = async (note: Note) => {
    if (!user) {
      toast.error("Please login to purchase notes");
      return;
    }

    const toastId = toast.loading("Initializing payment...");
    try {
      const { data: session } = await supabase.auth.getSession();
      const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/razorpay`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.session?.access_token}`,
          "apikey": import.meta.env.VITE_SUPABASE_ANON_KEY,
        },
        body: JSON.stringify({
          action: "create-order",
          noteId: note.id,
          amount: note.price,
        }),
      });

      const order = await res.json();
      if (order.error) throw new Error(order.error);

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_SMsvrtunaAYZN4",
        amount: order.amount,
        currency: order.currency,
        name: "AlgoSummit",
        description: `Purchase: ${note.title}`,
        order_id: order.id,
        config: {
          display: {
            blocks: {
              upi: {
                name: "Pay via UPI / QR",
                instruments: [{ method: "upi" }],
              },
            },
            sequence: ["block.upi"],
            preferences: { show_default_blocks: true },
          },
        },
        handler: async (response: { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }) => {
          const verifyToastId = toast.loading("Verifying payment...", { id: toastId });
          try {
            const vRes = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/razorpay`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${session.session?.access_token}`,
                "apikey": import.meta.env.VITE_SUPABASE_ANON_KEY,
              },
              body: JSON.stringify({
                action: "verify-payment",
                noteId: note.id,
                amount: note.price,
                paymentId: response.razorpay_payment_id,
                orderId: response.razorpay_order_id,
                signature: response.razorpay_signature,
              }),
            });

            const vData = await vRes.json();
            if (vData.error) throw new Error(vData.error);

            toast.success("Purchase successful!", { id: verifyToastId });
            fetchPurchases();
          } catch (err) {
            const error = err as Error;
            toast.error(error.message || "Verification failed", { id: verifyToastId });
          }
        },
        prefill: {
          method: "upi",
          name: user.user_metadata?.full_name || "",
          email: user.email,
        },
        theme: { color: "#7c3aed" },
      };

      const rzp = new (window as unknown as { Razorpay: new (o: unknown) => { on: (e: string, c: (res: { error: { description: string } }) => void) => void; open: () => void } }).Razorpay(options);
      rzp.on("payment.failed", (response: { error: { description: string } }) => {
        toast.error("Payment failed: " + response.error.description);
      });
      rzp.open();
      toast.dismiss(toastId);
    } catch (err) {
      const error = err as Error;
      toast.error(error.message || "Failed to start payment", { id: toastId });
    }
  };

  const filtered = notes.filter((n) => {
    const matchCat = category === "all" || n.category.toLowerCase() === category;
    const matchDiff = difficulty === "all" || n.difficulty.toLowerCase() === difficulty;
    const matchSearch =
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.tags?.some((t) => t.toLowerCase().includes(search.toLowerCase()));
    return matchCat && matchDiff && matchSearch;
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <PreviewModal
        note={previewNote}
        open={!!previewNote}
        onOpenChange={(open) => !open && setPreviewNote(null)}
      />

      {/* ── Store Hero ── */}
      <StoreHero category={category} setCategory={(c) => {
        setCategory(c);
        setTimeout(() => {
          document.getElementById("notes-grid")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 80);
      }} />

      {/* ── Filters + Notes Grid ── */}
      <section id="notes-grid" className="py-10">
        <div className="container">
          <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative max-w-xs w-full">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search notes or topics..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9" />
              {search && (
                <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <SlidersHorizontal className="h-4 w-4 text-muted-foreground shrink-0" />
              {(["all", "beginner", "intermediate", "advanced"] as const).map((d) => (
                <button key={d} onClick={() => setDifficulty(d)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold border transition-all ${difficulty === d ? "bg-primary text-primary-foreground border-primary" : "border-border/50 text-muted-foreground hover:border-primary/40 bg-card"}`}>
                  {d === "all" ? "All Levels" : difficultyConfig[d].label}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-5 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {loading ? "Loading notes..." : (
                <>
                  Showing <span className="font-semibold text-foreground">{filtered.length}</span> notes
                  {(category !== "all" || difficulty !== "all" || search) && (
                    <button onClick={() => { setCategory("all"); setDifficulty("all"); setSearch(""); }} className="ml-2 text-primary hover:underline text-xs">
                      Clear all ×
                    </button>
                  )}
                </>
              )}
            </p>
          </div>

          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-64 rounded-2xl border border-border/50 bg-card animate-pulse" />
              ))}
            </div>
          ) : filtered.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((note, i) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  index={i}
                  onPreview={setPreviewNote}
                  onPurchase={handlePurchase}
                  isPurchased={isAdmin || purchases.includes(note.id)}
                  isAdmin={isAdmin}
                />
              ))}
            </div>
          ) : (
            <div className="py-24 text-center">
              <div className="text-5xl mb-4">📭</div>
              <p className="font-heading font-bold text-lg mb-1">No notes found</p>
              <p className="text-sm text-muted-foreground mb-5">Try a different search or clear filters</p>
              <Button variant="outline" size="sm" onClick={() => { setSearch(""); setCategory("all"); setDifficulty("all"); }}>Clear All Filters</Button>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}