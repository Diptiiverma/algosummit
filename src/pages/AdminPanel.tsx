import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { createClient } from "@supabase/supabase-js";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, BookOpen, GitBranch, ShoppingBag, Settings,
  Megaphone, Star, LogOut, Plus, Trash2, Pencil, Save, X,
  ChevronDown, ChevronUp, Eye, EyeOff, Lock, Loader2,
  DollarSign, Type, Link, Image, Tag, ToggleLeft, ToggleRight,
  ListChecks, BookMarked
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

// ─── Supabase client ────────────────────────────────────────────────────────
const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

// ─── Types ───────────────────────────────────────────────────────────────────
type Difficulty = "Easy" | "Medium" | "Hard";

interface Problem {
  id?: string;
  title: string;
  difficulty: Difficulty;
  url: string;
  order_index?: number;
}

interface Note {
  id?: string;
  title: string;
  description: string;
  category: "topic-wise" | "pattern-wise";
  topic_or_pattern: string;
  price: number;
  original_price?: number;
  thumbnail_url?: string;
  preview_url?: string;
  buy_url?: string;
  is_published: boolean;
  order_index?: number;
}

interface Testimonial {
  id: string;
  name: string;
  role: string;
  text: string;
  rating: number;
}

const PATTERN_SLUGS = [
  { slug: "two-pointers", name: "Two Pointers" },
  { slug: "fast-and-slow-pointers", name: "Fast and Slow Pointers" },
  { slug: "sliding-window", name: "Sliding Window" },
  { slug: "intervals", name: "Intervals" },
  { slug: "linked-list-in-place-manipulati", name: "Linked List: In-Place Manipulation" },
  { slug: "heaps", name: "Heaps" },
  { slug: "k-way-merge", name: "K-way Merge" },
  { slug: "top-k-elements", name: "Top K Elements" },
  { slug: "binary-search", name: "Binary Search" },
  { slug: "subsets", name: "Subsets" },
  { slug: "greedy-programming", name: "Greedy Programming" },
  { slug: "backtracking", name: "Backtracking" },
  { slug: "dynamic-programming", name: "Dynamic Programming" },
  { slug: "cyclic-sort", name: "Cyclic Sort" },
  { slug: "topological-sort", name: "Topological Sort" },
  { slug: "sort-and-search", name: "Sort and Search" },
  { slug: "matrices", name: "Matrices" },
  { slug: "stacks", name: "Stacks" },
  { slug: "graphs", name: "Graphs" },
  { slug: "tree-depth-first-search", name: "Tree Depth-First Search" },
  { slug: "tree-breadth-first-search", name: "Tree Breadth-First Search" },
  { slug: "trie", name: "Trie" },
  { slug: "hashmaps", name: "HashMaps" },
  { slug: "union-find", name: "Union Find" },
  { slug: "custom-data-structures", name: "Custom Data Structures" },
  { slug: "bitwise-manipulation", name: "Bitwise Manipulation" },
  { slug: "math-and-geometry", name: "Math & Geometry" },
  { slug: "segment-trees", name: "Segment Trees" },
  { slug: "prefix-sum", name: "Prefix Sum" },
];

const TOPIC_SLUGS = [
  { slug: "array", name: "Array" },
  { slug: "string", name: "String" },
  { slug: "linked-list", name: "Linked List" },
  { slug: "stack", name: "Stack" },
  { slug: "queue", name: "Queue" },
  { slug: "heap", name: "Heap" },
  { slug: "binary-search", name: "Binary Search" },
  { slug: "tree", name: "Tree" },
  { slug: "graph", name: "Graph" },
  { slug: "dynamic-programming", name: "Dynamic Programming" },
  { slug: "recursion", name: "Recursion" },
];

const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD ?? "algosummit@admin";

// ─── Difficulty badge ─────────────────────────────────────────────────────────
function DiffBadge({ d }: { d: Difficulty }) {
  const cls = d === "Easy" ? "bg-green-100 text-green-700 border-green-200"
    : d === "Medium" ? "bg-yellow-100 text-yellow-700 border-yellow-200"
    : "bg-red-100 text-red-700 border-red-200";
  return <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${cls}`}>{d}</span>;
}

// ─── Login Screen ─────────────────────────────────────────────────────────────
function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState(false);
  const [show, setShow] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pw === ADMIN_PASSWORD) { onLogin(); }
    else { setErr(true); setPw(""); }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm rounded-2xl border border-border/50 bg-card p-8 shadow-xl"
      >
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
            <Lock className="h-7 w-7 text-primary" />
          </div>
          <h1 className="font-heading text-2xl font-bold">Admin Portal</h1>
          <p className="mt-1 text-sm text-muted-foreground">AlgoSummit Dashboard</p>
        </div>
        <form onSubmit={submit} className="flex flex-col gap-4">
          <div className="relative">
            <Input
              type={show ? "text" : "password"}
              placeholder="Enter admin password"
              value={pw}
              onChange={e => { setPw(e.target.value); setErr(false); }}
              className={err ? "border-destructive" : ""}
            />
            <button type="button" onClick={() => setShow(s => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {err && <p className="text-xs text-destructive">Incorrect password</p>}
          <Button variant="hero" type="submit" className="w-full">Enter Dashboard</Button>
        </form>
      </motion.div>
    </div>
  );
}

// ─── Problem Manager (shared for topic + pattern) ─────────────────────────────
function ProblemManager({ table, slugs, slugKey, nameKey }:
  { table: string; slugs: { slug: string; name: string }[]; slugKey: string; nameKey: string }) {
  const [selected, setSelected] = useState(slugs[0].slug);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [loading, setLoading] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<Problem>({ title: "", difficulty: "Easy", url: "" });
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);

  const selectedName = slugs.find(s => s.slug === selected)?.name ?? selected;

  const fetchProblems = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from(table).select("*")
      .eq(slugKey, selected).order("order_index");
    setProblems(data ?? []);
    setLoading(false);
  }, [table, slugKey, selected]);

  useEffect(() => { fetchProblems(); }, [fetchProblems]);

  const saveNew = async () => {
    if (!form.title || !form.url) return toast.error("Title and URL required");
    setSaving(true);
    const { error } = await supabase.from(table).insert({
      [slugKey]: selected,
      [nameKey]: selectedName,
      title: form.title.trim(),
      difficulty: form.difficulty,
      url: form.url.trim(),
      order_index: problems.length,
    });
    setSaving(false);
    if (error) return toast.error("Failed to add");
    toast.success("Problem added!");
    setForm({ title: "", difficulty: "Easy", url: "" });
    setAdding(false);
    fetchProblems();
  };

  const saveEdit = async (id: string) => {
    setSaving(true);
    const { error } = await supabase.from(table).update({
      title: form.title.trim(),
      difficulty: form.difficulty,
      url: form.url.trim(),
      updated_at: new Date().toISOString(),
    }).eq("id", id);
    setSaving(false);
    if (error) return toast.error("Failed to update");
    toast.success("Updated!");
    setEditId(null);
    fetchProblems();
  };

  const deleteProblem = async (id: string) => {
    if (!confirm("Delete this problem?")) return;
    await supabase.from(table).delete().eq("id", id);
    toast.success("Deleted");
    fetchProblems();
  };

  const startEdit = (p: Problem) => {
    setEditId(p.id!);
    setForm({ title: p.title, difficulty: p.difficulty, url: p.url });
  };

  const diffColors: Record<Difficulty, string> = {
    Easy: "text-green-600", Medium: "text-yellow-600", Hard: "text-red-600"
  };

  return (
    <div className="flex gap-6 h-full">
      {/* Sidebar: pattern/topic list */}
      <div className="w-56 shrink-0 rounded-xl border border-border/50 bg-card overflow-y-auto max-h-[70vh]">
        {slugs.map(s => (
          <button key={s.slug} onClick={() => setSelected(s.slug)}
            className={`w-full text-left px-4 py-2.5 text-sm border-b border-border/30 transition-colors
              ${selected === s.slug ? "bg-primary/10 text-primary font-semibold" : "hover:bg-muted text-muted-foreground"}`}>
            {s.name}
          </button>
        ))}
      </div>

      {/* Main: problems table */}
      <div className="flex-1 min-w-0">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="font-heading text-lg font-bold">{selectedName}</h3>
            <p className="text-xs text-muted-foreground">{problems.length} problems</p>
          </div>
          <Button variant="hero" size="sm" onClick={() => setAdding(true)}>
            <Plus className="h-4 w-4 mr-1" /> Add Problem
          </Button>
        </div>

        {/* Add form */}
        <AnimatePresence>
          {adding && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="mb-4 rounded-xl border border-primary/30 bg-primary/5 p-4">
              <div className="grid grid-cols-[1fr_120px_1fr_auto] gap-3 items-end">
                <div>
                  <label className="text-xs font-medium mb-1 block">Problem Title</label>
                  <Input placeholder="e.g. Two Sum" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
                </div>
                <div>
                  <label className="text-xs font-medium mb-1 block">Difficulty</label>
                  <select value={form.difficulty} onChange={e => setForm(f => ({ ...f, difficulty: e.target.value as Difficulty }))}
                    className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm">
                    <option>Easy</option><option>Medium</option><option>Hard</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium mb-1 block">LeetCode / GFG URL</label>
                  <Input placeholder="https://leetcode.com/..." value={form.url} onChange={e => setForm(f => ({ ...f, url: e.target.value }))} />
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="hero" onClick={saveNew} disabled={saving}>
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setAdding(false)}><X className="h-4 w-4" /></Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Problems list */}
        <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : problems.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground text-sm">
              No problems yet. Click "Add Problem" to get started.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-[1fr_100px_1fr_80px] gap-3 px-4 py-3 bg-muted/30 border-b border-border/30 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                <span>Title</span><span>Difficulty</span><span>URL</span><span>Actions</span>
              </div>
              {problems.map((p, i) => (
                <div key={p.id} className={`grid grid-cols-[1fr_100px_1fr_80px] gap-3 items-center px-4 py-3 ${i < problems.length - 1 ? "border-b border-border/20" : ""} hover:bg-muted/20`}>
                  {editId === p.id ? (
                    <>
                      <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="h-8 text-sm" />
                      <select value={form.difficulty} onChange={e => setForm(f => ({ ...f, difficulty: e.target.value as Difficulty }))}
                        className="h-8 rounded-md border border-input bg-background px-2 text-xs">
                        <option>Easy</option><option>Medium</option><option>Hard</option>
                      </select>
                      <Input value={form.url} onChange={e => setForm(f => ({ ...f, url: e.target.value }))} className="h-8 text-sm" />
                      <div className="flex gap-1">
                        <Button size="icon" className="h-7 w-7" onClick={() => saveEdit(p.id!)} disabled={saving}>
                          {saving ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
                        </Button>
                        <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => setEditId(null)}>
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    </>
                  ) : (
                    <>
                      <span className="text-sm font-medium truncate">{p.title}</span>
                      <DiffBadge d={p.difficulty} />
                      <a href={p.url} target="_blank" rel="noreferrer"
                        className="text-xs text-primary hover:underline truncate">{p.url}</a>
                      <div className="flex gap-1">
                        <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => startEdit(p)}>
                          <Pencil className="h-3 w-3" />
                        </Button>
                        <Button size="icon" variant="outline" className="h-7 w-7 text-destructive hover:text-destructive"
                          onClick={() => deleteProblem(p.id!)}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Notes Manager ────────────────────────────────────────────────────────────
function NotesManager() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [filterCat, setFilterCat] = useState<"all" | "topic-wise" | "pattern-wise">("all");

  const emptyNote: Note = {
    title: "", description: "", category: "topic-wise", topic_or_pattern: "",
    price: 0, original_price: undefined, thumbnail_url: "", preview_url: "",
    buy_url: "", is_published: true,
  };
  const [form, setForm] = useState<Note>(emptyNote);

  const fetchNotes = useCallback(async () => {
    setLoading(true);
    const q = supabase.from("notes").select("*").order("order_index");
    const { data } = filterCat === "all" ? await q : await q.eq("category", filterCat);
    setNotes(data ?? []);
    setLoading(false);
  }, [filterCat]);

  useEffect(() => { fetchNotes(); }, [fetchNotes]);

  const saveNote = async () => {
    if (!form.title || !form.topic_or_pattern) return toast.error("Title and topic required");
    setSaving(true);
    if (editId) {
      await supabase.from("notes").update({ ...form, updated_at: new Date().toISOString() }).eq("id", editId);
    } else {
      await supabase.from("notes").insert({ ...form, order_index: notes.length });
    }
    setSaving(false);
    toast.success(editId ? "Note updated!" : "Note added!");
    setAdding(false); setEditId(null); setForm(emptyNote);
    fetchNotes();
  };

  const deleteNote = async (id: string) => {
    if (!confirm("Delete this note?")) return;
    await supabase.from("notes").delete().eq("id", id);
    toast.success("Deleted");
    fetchNotes();
  };

  const togglePublish = async (note: Note) => {
    await supabase.from("notes").update({ is_published: !note.is_published }).eq("id", note.id!);
    fetchNotes();
  };

  const NoteForm = () => (
    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
      className="mb-6 rounded-xl border border-primary/30 bg-primary/5 p-5">
      <h4 className="font-heading font-bold mb-4">{editId ? "Edit Note" : "Add New Note"}</h4>
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="text-xs font-medium mb-1 block">Note Title *</label>
          <Input placeholder="e.g. Arrays Complete Notes" value={form.title}
            onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
        </div>
        <div>
          <label className="text-xs font-medium mb-1 block">Category *</label>
          <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value as any }))}
            className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm">
            <option value="topic-wise">Topic-Wise</option>
            <option value="pattern-wise">Pattern-Wise</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-medium mb-1 block">Topic / Pattern Name *</label>
          <Input placeholder="e.g. Arrays" value={form.topic_or_pattern}
            onChange={e => setForm(f => ({ ...f, topic_or_pattern: e.target.value }))} />
        </div>
        <div>
          <label className="text-xs font-medium mb-1 block">Price (₹) *</label>
          <Input type="number" placeholder="99" value={form.price}
            onChange={e => setForm(f => ({ ...f, price: parseFloat(e.target.value) || 0 }))} />
        </div>
        <div>
          <label className="text-xs font-medium mb-1 block">Original Price (₹) — for strikethrough</label>
          <Input type="number" placeholder="199" value={form.original_price ?? ""}
            onChange={e => setForm(f => ({ ...f, original_price: parseFloat(e.target.value) || undefined }))} />
        </div>
        <div className="col-span-2">
          <label className="text-xs font-medium mb-1 block">Description</label>
          <Textarea placeholder="Short description of this note..." value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} />
        </div>
        <div>
          <label className="text-xs font-medium mb-1 block flex items-center gap-1"><Image className="h-3 w-3" /> Thumbnail Image URL</label>
          <Input placeholder="https://..." value={form.thumbnail_url ?? ""}
            onChange={e => setForm(f => ({ ...f, thumbnail_url: e.target.value }))} />
        </div>
        <div>
          <label className="text-xs font-medium mb-1 block flex items-center gap-1"><Eye className="h-3 w-3" /> PDF Preview URL</label>
          <Input placeholder="https://... (free preview link)" value={form.preview_url ?? ""}
            onChange={e => setForm(f => ({ ...f, preview_url: e.target.value }))} />
        </div>
        <div>
          <label className="text-xs font-medium mb-1 block flex items-center gap-1"><Link className="h-3 w-3" /> Buy Now Link</label>
          <Input placeholder="https://razorpay.com/..." value={form.buy_url ?? ""}
            onChange={e => setForm(f => ({ ...f, buy_url: e.target.value }))} />
        </div>
        <div className="flex items-center gap-3 pt-5">
          <button onClick={() => setForm(f => ({ ...f, is_published: !f.is_published }))}
            className={`flex items-center gap-2 text-sm font-medium ${form.is_published ? "text-green-600" : "text-muted-foreground"}`}>
            {form.is_published ? <ToggleRight className="h-5 w-5" /> : <ToggleLeft className="h-5 w-5" />}
            {form.is_published ? "Published" : "Draft"}
          </button>
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <Button variant="hero" onClick={saveNote} disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Save className="h-4 w-4 mr-1" />}
          {editId ? "Update Note" : "Add Note"}
        </Button>
        <Button variant="outline" onClick={() => { setAdding(false); setEditId(null); setForm(emptyNote); }}>
          <X className="h-4 w-4 mr-1" /> Cancel
        </Button>
      </div>
    </motion.div>
  );

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex gap-2">
          {(["all", "topic-wise", "pattern-wise"] as const).map(c => (
            <button key={c} onClick={() => setFilterCat(c)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors
                ${filterCat === c ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}>
              {c === "all" ? "All Notes" : c === "topic-wise" ? "Topic-Wise" : "Pattern-Wise"}
            </button>
          ))}
        </div>
        <Button variant="hero" size="sm" onClick={() => { setAdding(true); setEditId(null); setForm(emptyNote); }}>
          <Plus className="h-4 w-4 mr-1" /> Add Note
        </Button>
      </div>

      <AnimatePresence>{(adding || editId) && <NoteForm />}</AnimatePresence>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : notes.length === 0 ? (
        <div className="rounded-xl border border-border/50 bg-card py-12 text-center text-muted-foreground text-sm">
          No notes yet. Click "Add Note" to add your first note.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {notes.map(n => (
            <div key={n.id} className={`rounded-xl border ${n.is_published ? "border-border/50" : "border-border/30 opacity-60"} bg-card p-4`}>
              {n.thumbnail_url && (
                <img src={n.thumbnail_url} alt={n.title} className="w-full h-28 object-cover rounded-lg mb-3" />
              )}
              <div className="flex items-start justify-between gap-2 mb-2">
                <h4 className="font-heading font-bold text-sm leading-tight">{n.title}</h4>
                <span className={`shrink-0 text-xs px-2 py-0.5 rounded-full ${n.category === "topic-wise" ? "bg-primary/10 text-primary" : "bg-accent/20 text-accent-foreground"}`}>
                  {n.category}
                </span>
              </div>
              {n.description && <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{n.description}</p>}
              <div className="flex items-center gap-2 mb-3">
                <span className="font-bold text-primary">₹{n.price}</span>
                {n.original_price && <span className="text-xs text-muted-foreground line-through">₹{n.original_price}</span>}
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="flex-1 h-7 text-xs"
                  onClick={() => { setEditId(n.id!); setForm(n); setAdding(false); }}>
                  <Pencil className="h-3 w-3 mr-1" /> Edit
                </Button>
                <Button size="sm" variant="outline" className={`h-7 text-xs ${n.is_published ? "text-yellow-600" : "text-green-600"}`}
                  onClick={() => togglePublish(n)}>
                  {n.is_published ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                </Button>
                <Button size="sm" variant="outline" className="h-7 text-xs text-destructive"
                  onClick={() => deleteNote(n.id!)}>
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Site Settings Manager ────────────────────────────────────────────────────
function SiteSettingsManager() {
  const [hero, setHero] = useState({ headline: "", subheadline: "", cta_primary_text: "", cta_secondary_text: "" });
  const [announcement, setAnnouncement] = useState({ enabled: false, text: "", link: "", link_text: "", bg_color: "#f5c842" });
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.from("site_settings").select("*");
      data?.forEach(row => {
        if (row.key === "hero") setHero(row.value);
        if (row.key === "announcement") setAnnouncement(row.value);
        if (row.key === "testimonials") setTestimonials(row.value);
      });
      setLoading(false);
    };
    load();
  }, []);

  const saveSetting = async (key: string, value: any) => {
    setSaving(key);
    await supabase.from("site_settings").upsert({ key, value, updated_at: new Date().toISOString() });
    setSaving(null);
    toast.success(`${key} settings saved!`);
  };

  const addTestimonial = () => {
    setTestimonials(t => [...t, { id: Date.now().toString(), name: "", role: "", text: "", rating: 5 }]);
  };

  const updateTestimonial = (id: string, field: keyof Testimonial, val: any) => {
    setTestimonials(ts => ts.map(t => t.id === id ? { ...t, [field]: val } : t));
  };

  const removeTestimonial = (id: string) => {
    setTestimonials(ts => ts.filter(t => t.id !== id));
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-8 max-w-2xl">
      {/* Hero Section */}
      <section className="rounded-xl border border-border/50 bg-card p-6">
        <div className="flex items-center gap-2 mb-5">
          <Type className="h-5 w-5 text-primary" />
          <h3 className="font-heading font-bold text-lg">Hero Section</h3>
        </div>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium mb-1 block">Headline</label>
            <Input value={hero.headline} onChange={e => setHero(h => ({ ...h, headline: e.target.value }))} />
          </div>
          <div>
            <label className="text-xs font-medium mb-1 block">Subheadline</label>
            <Textarea value={hero.subheadline} onChange={e => setHero(h => ({ ...h, subheadline: e.target.value }))} rows={2} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium mb-1 block">Primary CTA Text</label>
              <Input value={hero.cta_primary_text} onChange={e => setHero(h => ({ ...h, cta_primary_text: e.target.value }))} />
            </div>
            <div>
              <label className="text-xs font-medium mb-1 block">Secondary CTA Text</label>
              <Input value={hero.cta_secondary_text} onChange={e => setHero(h => ({ ...h, cta_secondary_text: e.target.value }))} />
            </div>
          </div>
        </div>
        <Button variant="hero" size="sm" className="mt-4" onClick={() => saveSetting("hero", hero)} disabled={saving === "hero"}>
          {saving === "hero" ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Save className="h-4 w-4 mr-1" />} Save Hero
        </Button>
      </section>

      {/* Announcement Banner */}
      <section className="rounded-xl border border-border/50 bg-card p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-primary" />
            <h3 className="font-heading font-bold text-lg">Announcement Banner</h3>
          </div>
          <button onClick={() => setAnnouncement(a => ({ ...a, enabled: !a.enabled }))}
            className={`flex items-center gap-1.5 text-sm font-medium ${announcement.enabled ? "text-green-600" : "text-muted-foreground"}`}>
            {announcement.enabled ? <ToggleRight className="h-5 w-5" /> : <ToggleLeft className="h-5 w-5" />}
            {announcement.enabled ? "Live" : "Off"}
          </button>
        </div>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium mb-1 block">Banner Text</label>
            <Input placeholder="🎉 New DP Notes just added! Limited time 20% off"
              value={announcement.text} onChange={e => setAnnouncement(a => ({ ...a, text: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium mb-1 block">Link URL (optional)</label>
              <Input placeholder="https://..." value={announcement.link}
                onChange={e => setAnnouncement(a => ({ ...a, link: e.target.value }))} />
            </div>
            <div>
              <label className="text-xs font-medium mb-1 block">Link Text</label>
              <Input placeholder="Get Now" value={announcement.link_text}
                onChange={e => setAnnouncement(a => ({ ...a, link_text: e.target.value }))} />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium mb-1 block">Banner Color</label>
            <div className="flex items-center gap-3">
              <input type="color" value={announcement.bg_color}
                onChange={e => setAnnouncement(a => ({ ...a, bg_color: e.target.value }))}
                className="h-9 w-16 rounded border border-input cursor-pointer" />
              <span className="text-sm text-muted-foreground">{announcement.bg_color}</span>
            </div>
          </div>
          {announcement.enabled && (
            <div className="rounded-lg px-4 py-2.5 text-sm font-medium" style={{ background: announcement.bg_color }}>
              {announcement.text || "Preview will appear here"}{" "}
              {announcement.link_text && <span className="underline ml-2">{announcement.link_text}</span>}
            </div>
          )}
        </div>
        <Button variant="hero" size="sm" className="mt-4" onClick={() => saveSetting("announcement", announcement)} disabled={saving === "announcement"}>
          {saving === "announcement" ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Save className="h-4 w-4 mr-1" />} Save Banner
        </Button>
      </section>

      {/* Testimonials */}
      <section className="rounded-xl border border-border/50 bg-card p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Star className="h-5 w-5 text-primary" />
            <h3 className="font-heading font-bold text-lg">Testimonials</h3>
          </div>
          <Button size="sm" variant="outline" onClick={addTestimonial}>
            <Plus className="h-4 w-4 mr-1" /> Add
          </Button>
        </div>
        <div className="space-y-4">
          {testimonials.map(t => (
            <div key={t.id} className="rounded-lg border border-border/40 bg-muted/20 p-4">
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <label className="text-xs font-medium mb-1 block">Name</label>
                  <Input value={t.name} onChange={e => updateTestimonial(t.id, "name", e.target.value)} className="h-8" />
                </div>
                <div>
                  <label className="text-xs font-medium mb-1 block">Role</label>
                  <Input value={t.role} onChange={e => updateTestimonial(t.id, "role", e.target.value)} className="h-8" placeholder="SDE at Google" />
                </div>
              </div>
              <div className="mb-3">
                <label className="text-xs font-medium mb-1 block">Review Text</label>
                <Textarea value={t.text} onChange={e => updateTestimonial(t.id, "text", e.target.value)} rows={2} />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <label className="text-xs font-medium">Rating:</label>
                  <div className="flex gap-1">
                    {[1,2,3,4,5].map(n => (
                      <button key={n} onClick={() => updateTestimonial(t.id, "rating", n)}>
                        <Star className={`h-4 w-4 ${n <= t.rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`} />
                      </button>
                    ))}
                  </div>
                </div>
                <Button size="sm" variant="outline" className="text-destructive h-7" onClick={() => removeTestimonial(t.id)}>
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>
        <Button variant="hero" size="sm" className="mt-4" onClick={() => saveSetting("testimonials", testimonials)} disabled={saving === "testimonials"}>
          {saving === "testimonials" ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Save className="h-4 w-4 mr-1" />} Save Testimonials
        </Button>
      </section>
    </div>
  );
}

// ─── Sidebar nav items ────────────────────────────────────────────────────────
const NAV = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "patterns", label: "Pattern Problems", icon: GitBranch },
  { id: "topics", label: "Topic Problems", icon: ListChecks },
  { id: "notes", label: "Notes Store", icon: BookMarked },
  { id: "settings", label: "Site Settings", icon: Settings },
];

// ─── Stats card ───────────────────────────────────────────────────────────────
function StatCard({ label, value, icon: Icon, color }: { label: string; value: number | string; icon: any; color: string }) {
  return (
    <div className="rounded-xl border border-border/50 bg-card p-5">
      <div className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl ${color}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="font-heading text-2xl font-bold">{value}</div>
      <div className="text-sm text-muted-foreground">{label}</div>
    </div>
  );
}

// ─── Dashboard overview ───────────────────────────────────────────────────────
function DashboardOverview() {
  const [stats, setStats] = useState({ patterns: 0, topics: 0, notes: 0 });

  useEffect(() => {
    const load = async () => {
      const [p, t, n] = await Promise.all([
        supabase.from("pattern_problems").select("id", { count: "exact", head: true }),
        supabase.from("topic_problems").select("id", { count: "exact", head: true }),
        supabase.from("notes").select("id", { count: "exact", head: true }),
      ]);
      setStats({ patterns: p.count ?? 0, topics: t.count ?? 0, notes: n.count ?? 0 });
    };
    load();
  }, []);

  return (
    <div>
      <h2 className="font-heading text-2xl font-bold mb-6">Welcome back 👋</h2>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 mb-8">
        <StatCard label="Pattern Problems" value={stats.patterns} icon={GitBranch} color="bg-primary/10 text-primary" />
        <StatCard label="Topic Problems" value={stats.topics} icon={ListChecks} color="bg-blue-100 text-blue-600" />
        <StatCard label="Notes Listed" value={stats.notes} icon={BookMarked} color="bg-purple-100 text-purple-600" />
        <StatCard label="Patterns" value={PATTERN_SLUGS.length} icon={LayoutDashboard} color="bg-green-100 text-green-600" />
      </div>
      <div className="rounded-xl border border-border/50 bg-card p-6">
        <h3 className="font-heading font-bold mb-3">Quick Actions</h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Add Pattern Problem", id: "patterns" },
            { label: "Add Topic Problem", id: "topics" },
            { label: "Add New Note", id: "notes" },
            { label: "Edit Hero Text", id: "settings" },
          ].map(q => (
            <div key={q.id} className="rounded-lg border border-border/40 bg-muted/20 px-4 py-3 text-sm font-medium text-center cursor-pointer hover:bg-muted/40 transition-colors">
              {q.label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Main Admin Panel ─────────────────────────────────────────────────────────
export default function AdminPanel() {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem("admin_authed") === "1");
  const [tab, setTab] = useState("dashboard");
  const navigate = useNavigate();

  const login = () => {
    sessionStorage.setItem("admin_authed", "1");
    setAuthed(true);
  };

  const logout = () => {
    sessionStorage.removeItem("admin_authed");
    setAuthed(false);
  };

  if (!authed) return <LoginScreen onLogin={login} />;

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-60 shrink-0 border-r border-border/50 bg-card flex flex-col">
        <div className="p-5 border-b border-border/50">
          <div className="font-heading text-lg font-bold">
            Algo<span className="text-primary">Summit</span>
          </div>
          <div className="text-xs text-muted-foreground mt-0.5">Admin Portal</div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {NAV.map(item => (
            <button key={item.id} onClick={() => setTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                ${tab === item.id ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`}>
              <item.icon className="h-4 w-4" />
              {item.label}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-border/50">
          <button onClick={() => navigate("/")}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors mb-1">
            <Eye className="h-4 w-4" /> View Site
          </button>
          <button onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors">
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 overflow-auto">
        <div className="p-8">
          <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
            {tab === "dashboard" && <DashboardOverview />}
            {tab === "patterns" && (
              <div>
                <h2 className="font-heading text-2xl font-bold mb-6">Pattern-Wise Problems</h2>
                <ProblemManager table="pattern_problems" slugs={PATTERN_SLUGS} slugKey="pattern_slug" nameKey="pattern_name" />
              </div>
            )}
            {tab === "topics" && (
              <div>
                <h2 className="font-heading text-2xl font-bold mb-6">Topic-Wise Problems</h2>
                <ProblemManager table="topic_problems" slugs={TOPIC_SLUGS} slugKey="topic_slug" nameKey="topic_name" />
              </div>
            )}
            {tab === "notes" && (
              <div>
                <h2 className="font-heading text-2xl font-bold mb-6">Notes Store</h2>
                <NotesManager />
              </div>
            )}
            {tab === "settings" && (
              <div>
                <h2 className="font-heading text-2xl font-bold mb-6">Site Settings</h2>
                <SiteSettingsManager />
              </div>
            )}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
