import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  BookOpen, GitBranch, Eye, FileText, ShoppingCart,
  Star, ArrowRight, Search, X, Lock, SlidersHorizontal,
  Download, CheckCircle2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Navbar from "@/components/Navbar";
import Footer from "@/components/landing/Footer";

type Category = "all" | "topic" | "pattern";
type Difficulty = "all" | "beginner" | "intermediate" | "advanced";

interface Note {
  id: string;
  title: string;
  description: string;
  category: "topic" | "pattern";
  difficulty: "beginner" | "intermediate" | "advanced";
  pages: number;
  price: number;
  originalPrice: number;
  rating: number;
  reviews: number;
  topics: string[];
  isBestseller?: boolean;
  isNew?: boolean;
}

const NOTES: Note[] = [
  { id: "arrays", title: "Arrays & Hashing", description: "Complete guide to arrays with prefix sums, hash maps, and frequency counting techniques.", category: "topic", difficulty: "beginner", pages: 42, price: 99, originalPrice: 149, rating: 4.9, reviews: 128, topics: ["Arrays", "HashMap", "Prefix Sum"], isBestseller: true },
  { id: "trees", title: "Trees & Binary Search Trees", description: "Deep dive into tree structures, traversals, BST operations with visual diagrams.", category: "topic", difficulty: "intermediate", pages: 58, price: 129, originalPrice: 179, rating: 4.8, reviews: 94, topics: ["BST", "DFS", "BFS", "Recursion"] },
  { id: "dp", title: "Dynamic Programming", description: "Master DP from scratch — memoization, tabulation, all classic patterns explained.", category: "topic", difficulty: "advanced", pages: 76, price: 149, originalPrice: 199, rating: 4.9, reviews: 211, topics: ["Memoization", "Tabulation", "Knapsack"], isBestseller: true },
  { id: "graphs", title: "Graphs Complete Guide", description: "Everything graphs — DFS, BFS, Dijkstra, Union Find with interview problems.", category: "topic", difficulty: "advanced", pages: 64, price: 139, originalPrice: 189, rating: 4.7, reviews: 76, topics: ["DFS", "BFS", "Dijkstra", "Union Find"] },
  { id: "strings", title: "Strings & Pattern Matching", description: "String manipulation, KMP, Rabin-Karp and Trie data structure explained clearly.", category: "topic", difficulty: "intermediate", pages: 38, price: 99, originalPrice: 149, rating: 4.6, reviews: 52, topics: ["KMP", "Rabin Karp", "Tries"], isNew: true },
  { id: "sliding-window", title: "Sliding Window Pattern", description: "Fixed and variable window problems — master this pattern for interview success.", category: "pattern", difficulty: "intermediate", pages: 34, price: 109, originalPrice: 159, rating: 4.9, reviews: 163, topics: ["Fixed Window", "Variable Window", "String Problems"], isBestseller: true },
  { id: "two-pointers", title: "Two Pointers Pattern", description: "Sorted arrays, linked lists, Dutch national flag — all two pointer problems covered.", category: "pattern", difficulty: "beginner", pages: 28, price: 89, originalPrice: 129, rating: 4.8, reviews: 117, topics: ["Sorted Arrays", "Linked List", "Dutch Flag"] },
  { id: "bfs-dfs", title: "BFS & DFS Patterns", description: "Tree traversal, grid problems, word ladder — all graph traversal patterns.", category: "pattern", difficulty: "intermediate", pages: 52, price: 119, originalPrice: 169, rating: 4.7, reviews: 88, topics: ["Tree Traversal", "Grid Problems", "Word Ladder"], isNew: true },
  { id: "binary-search", title: "Binary Search Pattern", description: "Search space reduction, rotated arrays, condition-based binary search mastered.", category: "pattern", difficulty: "intermediate", pages: 36, price: 99, originalPrice: 149, rating: 4.8, reviews: 142, topics: ["Search Space", "Rotated Arrays", "Conditions"] },
];

const difficultyConfig = {
  beginner: { label: "Beginner", color: "bg-green-100 text-green-700 border-green-200 dark:bg-green-950/40 dark:text-green-400 dark:border-green-800" },
  intermediate: { label: "Intermediate", color: "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-950/40 dark:text-yellow-400 dark:border-yellow-800" },
  advanced: { label: "Advanced", color: "bg-red-100 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-800" },
};

function NoteCard({ note, index }: { note: Note; index: number }) {
  const diff = difficultyConfig[note.difficulty];
  const isPattern = note.category === "pattern";
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="group relative flex flex-col rounded-2xl border border-border/50 bg-card shadow-card hover:shadow-card-hover transition-all duration-300 overflow-hidden"
    >
      <div className={`h-1 w-full ${isPattern ? "bg-gradient-to-r from-amber-400 to-orange-500" : "bg-gradient-to-r from-violet-500 to-purple-600"}`} />

      {(note.isBestseller || note.isNew) && (
        <div className="absolute top-4 right-4 flex flex-col gap-1 items-end z-10">
          {note.isBestseller && <span className="rounded-full bg-amber-100 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 px-2.5 py-0.5 text-xs font-bold text-amber-700 dark:text-amber-400">🔥 Bestseller</span>}
          {note.isNew && <span className="rounded-full bg-blue-100 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 px-2.5 py-0.5 text-xs font-bold text-blue-700 dark:text-blue-400">✨ New</span>}
        </div>
      )}

      <div className="flex flex-col flex-1 p-5">
        <div className="mb-3 flex items-center gap-2 flex-wrap">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${isPattern ? "bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400" : "bg-violet-50 dark:bg-violet-950/30 text-violet-700 dark:text-violet-400"}`}>
            {isPattern ? <GitBranch className="h-3 w-3" /> : <BookOpen className="h-3 w-3" />}
            {isPattern ? "Pattern-Wise" : "Topic-Wise"}
          </span>
          <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${diff.color}`}>{diff.label}</span>
        </div>

        <h3 className="font-heading text-base font-bold mb-1.5 group-hover:text-primary transition-colors pr-14">{note.title}</h3>
        <p className="text-xs text-muted-foreground leading-relaxed mb-3 line-clamp-2">{note.description}</p>

        <div className="flex flex-wrap gap-1.5 mb-4">
          {note.topics.map((t) => (
            <span key={t} className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">{t}</span>
          ))}
        </div>

        <div className="mt-auto">
          <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground border-t border-border/30 pt-3">
            <span className="flex items-center gap-1"><FileText className="h-3.5 w-3.5" /> {note.pages} pages</span>
            <span className="flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {note.rating} <span className="opacity-60">({note.reviews})</span></span>
            <span className="flex items-center gap-1"><Download className="h-3.5 w-3.5" /> PDF</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-1.5">
              <span className="font-heading text-xl font-bold text-primary">₹{note.price}</span>
              <span className="text-xs text-muted-foreground line-through">₹{note.originalPrice}</span>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="h-8 gap-1 text-xs px-3"><Eye className="h-3.5 w-3.5" /> Preview</Button>
              <Button variant="hero" size="sm" className="h-8 gap-1 text-xs px-3"><ShoppingCart className="h-3.5 w-3.5" /> Buy</Button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function Store() {
  const [category, setCategory] = useState<Category>("all");
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty>("all");

  const filtered = NOTES.filter((n) => {
    const matchCat = category === "all" || n.category === category;
    const matchDiff = difficulty === "all" || n.difficulty === difficulty;
    const matchSearch = n.title.toLowerCase().includes(search.toLowerCase()) || n.topics.some((t) => t.toLowerCase().includes(search.toLowerCase()));
    return matchCat && matchDiff && matchSearch;
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* ── Store Mini Hero (dark, different from homepage) ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-16">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-10 left-1/4 h-64 w-64 rounded-full bg-violet-600/20 blur-3xl" />
          <div className="absolute -bottom-10 right-1/4 h-64 w-64 rounded-full bg-amber-500/15 blur-3xl" />
        </div>
        <div className="container relative">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-2xl text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm font-medium text-white/70 backdrop-blur">
              <Lock className="h-3.5 w-3.5 text-amber-400" /> Premium Handwritten Notes
            </div>
            <h1 className="mb-3 font-heading text-4xl font-bold text-white md:text-5xl">
              DSA <span className="bg-gradient-to-r from-violet-400 to-amber-400 bg-clip-text text-transparent">Notes Store</span>
            </h1>
            <p className="mb-7 text-slate-400 md:text-lg">
              Structured, handwritten notes for deep understanding and interview clarity.
              One-time purchase — download and keep forever.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-5 mb-8">
              {["Handwritten with diagrams", "Interview-focused", "Instant PDF download", "Lifetime access"].map((f) => (
                <div key={f} className="flex items-center gap-1.5 text-sm text-slate-300">
                  <CheckCircle2 className="h-4 w-4 text-green-400 shrink-0" /> {f}
                </div>
              ))}
            </div>

            {/* Category Cards */}
            <div className="mx-auto grid max-w-md gap-3 sm:grid-cols-2">
              <button
                onClick={() => setCategory(category === "topic" ? "all" : "topic")}
                className={`group flex items-center gap-3 rounded-xl border p-4 text-left transition-all duration-200 ${category === "topic" ? "border-violet-400 bg-violet-500/10" : "border-white/10 bg-white/5 hover:border-violet-400/50"}`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 text-white">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-heading text-sm font-bold text-white">Topic-Wise Notes</div>
                  <div className="text-xs text-slate-400">Concept-first structured notes</div>
                </div>
                <ArrowRight className={`ml-auto h-4 w-4 transition-colors ${category === "topic" ? "text-violet-400" : "text-slate-500 group-hover:text-violet-400"}`} />
              </button>

              <button
                onClick={() => setCategory(category === "pattern" ? "all" : "pattern")}
                className={`group flex items-center gap-3 rounded-xl border p-4 text-left transition-all duration-200 ${category === "pattern" ? "border-amber-400 bg-amber-500/10" : "border-white/10 bg-white/5 hover:border-amber-400/50"}`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-white">
                  <GitBranch className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-heading text-sm font-bold text-white">Pattern-Wise Notes</div>
                  <div className="text-xs text-slate-400">Interview-focused pattern notes</div>
                </div>
                <ArrowRight className={`ml-auto h-4 w-4 transition-colors ${category === "pattern" ? "text-amber-400" : "text-slate-500 group-hover:text-amber-400"}`} />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Cross-link to Learning Journey ── */}
      <div className="border-b border-border/40 bg-muted/30 py-2.5">
        <div className="container flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          Want to practice problems?
          <Link to="/#topic-wise" className="font-semibold text-primary hover:underline inline-flex items-center gap-0.5">
            Visit Learning Journey <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {/* ── Filters + Notes Grid ── */}
      <section className="py-10">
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
              Showing <span className="font-semibold text-foreground">{filtered.length}</span> notes
              {(category !== "all" || difficulty !== "all" || search) && (
                <button onClick={() => { setCategory("all"); setDifficulty("all"); setSearch(""); }} className="ml-2 text-primary hover:underline text-xs">
                  Clear all ×
                </button>
              )}
            </p>
          </div>

          {filtered.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((note, i) => <NoteCard key={note.id} note={note} index={i} />)}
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
