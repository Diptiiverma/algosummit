import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase"; // Changed supabase import path
import { useR2Upload } from "@/hooks/useR2Upload";
import Navbar from "@/components/Navbar"; // Added Navbar import
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  LayoutDashboard,
  Home,
  BookOpen,
  Lightbulb,
  Building2,
  Code2,
  Users,
  Plus,
  Pencil,
  Trash2,
  LogOut,
  Shield,
  X,
  Search,
  RefreshCw,
  ChevronRight,
  Ban,
  CheckCircle2,
  ExternalLink,
  ShoppingBag,
  Star,
  FileText,
  Upload,
  Eye,
  TrendingUp,
  Type,
} from "lucide-react";
import { Bell, MessageSquare, Globe, Bot, Newspaper } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Topic {
  id: string;
  title: string;
  slug: string;
  description?: string;
  difficulty?: string;
  order_index?: number;
}

interface Pattern {
  id: string;
  title: string;
  slug: string;
  description?: string;
  difficulty?: string;
  order_index?: number;
}

interface Company {
  id: string;
  name: string;
  slug: string;
  description?: string;
  order_index?: number;
}

interface Problem {
  id: string;
  title: string;
  difficulty: string;
  topic_id?: string;
  pattern_id?: string;
  company_id?: string;
  problem_url?: string;
  description?: string;
  is_premium?: boolean;
  topics?: { title: string };
  patterns?: { title: string };
  companies?: { name: string };
}

interface UserRow {
  id: string;
  email: string;
  full_name?: string;
  role: string;
  is_blocked: boolean;
}

interface Note {
  id: string;
  title: string;
  description: string;
  category?: string;
  difficulty?: string;
  tags?: string[];
  pages?: number;
  price: number;
  original_price?: number;
  pdf_url?: string;
  preview_url?: string;
  buy_link?: string;
  status: "draft" | "published";
  badge?: "new" | "bestseller" | "highly-recommended" | null;
  created_at?: string;
}

interface Purchase {
  id: string;
  user_id?: string;
  note_id?: string;
  payment_id?: string;
  amount?: number;
  status?: string;
  created_at?: string;
  users?: { email: string; full_name?: string };
  notes?: { title: string };
}

interface Review {
  id: string;
  note_id?: string;
  user_id?: string;
  rating?: number;
  review?: string;
  created_at?: string;
  users?: { email: string; full_name?: string };
  notes?: { title: string };
}

interface Order {
  id: number;
  user_id?: string;
  note_id?: number;
  payment_provider_order_id?: string;
  payment_id?: string;
  amount?: number;
  status?: string;
  created_at?: string;
  users?: { email: string; full_name?: string };
  notes?: { title: string };
}

interface PathBotQuestion {
  id: number;
  question_text: string;
  order_index: number;
}

interface PathBotOption {
  id: number;
  question_id: number;
  option_text: string;
  recommendation_type?: string;
  recommendation_id?: number;
}

interface Resource {
  id: string;
  title: string;
  description?: string;
  link: string;
  category: string;
  tag?: string;
  display_order?: number;
}

interface Testimonial {
  id: string;
  name: string;
  role?: string;
  company?: string;
  message: string;
  rating?: number;
  image_url?: string;
  is_featured?: boolean;
  display_order?: number;
}

interface SiteContent {
  id: string;
  key: string;
  value: string;
  label?: string;
  section?: string;
}

interface FeedbackRow {
  id: string;
  user_id?: string;
  type?: string;
  message: string;
  status?: string;
  created_at?: string;
  users?: { email: string; full_name?: string };
}

interface NotificationRow {
  id: string;
  user_id?: string | null;
  type: string;
  title: string;
  message: string;
  is_read?: boolean;
  created_at?: string;
}

type TabKey =
  | "overview"
  | "topics"
  | "patterns"
  | "companies"
  | "problems"
  | "users"
  | "notes"
  | "reviews"
  | "orders"
  | "pathbot"
  | "resources"
  | "content"
  | "feedback"
  | "notifications";

// ─── Sidebar config ───────────────────────────────────────────────────────────

const NAV: { key: TabKey; label: string; icon: React.ElementType; group?: string }[] = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "topics", label: "Topics", icon: BookOpen, group: "Learning Section" },
  { key: "patterns", label: "Patterns", icon: Lightbulb, group: "Learning Section" },
  { key: "companies", label: "Companies", icon: Building2, group: "Learning Section" },
  { key: "problems", label: "Problems", icon: Code2, group: "Learning Section" },
  { key: "resources", label: "Resources", icon: Globe, group: "Learning Section" },
  { key: "notes", label: "Notes", icon: FileText, group: "Notes Store" },
  { key: "orders", label: "Orders & Purchases", icon: ShoppingBag, group: "Notes Store" },
  { key: "reviews", label: "Reviews", icon: Star, group: "Notes Store" },
  { key: "pathbot", label: "Path Bot", icon: Bot, group: "Control" },
  { key: "content", label: "Content", icon: Newspaper, group: "Control" },
  { key: "users", label: "Users", icon: Users, group: "Control" },
  { key: "feedback", label: "Feedback", icon: MessageSquare, group: "Control" },
  { key: "notifications", label: "Notifications", icon: Bell, group: "Control" },
];

// ─── Generic useTable hook ────────────────────────────────────────────────────

function useTable<T extends { id: string | number }>(
  tableName: string,
  selectQuery: string = "*",
  options?: {
    from?: number;
    to?: number;
    serverFilters?: (q: any) => any;
    orderBy?: string;
    orderAsc?: boolean;
  }
) {
  const [rows, setRows] = useState<T[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetch = useCallback(async () => {
    setLoading(true);
    let query = supabase
      .from(tableName)
      .select(selectQuery, { count: "exact" })
      .order(options?.orderBy || "created_at", { ascending: options?.orderAsc ?? false });

    if (options?.from !== undefined && options?.to !== undefined) {
      query = query.range(options.from, options.to);
    } else {
      query = query.limit(tableName === "problems" ? 10000 : 1000);
    }

    if (options?.serverFilters) query = options.serverFilters(query);

    const { data, error, count } = await query;
    if (error) {
      toast.error(`Failed to load ${tableName}: ${error.message}`);
    } else {
      setRows((data as T[]) ?? []);
      if (count !== null) setTotalCount(count);
    }
    setLoading(false);
  }, [tableName, selectQuery, JSON.stringify(options), options?.serverFilters]);

  useEffect(() => { fetch(); }, [fetch]);

  const remove = async (id: string | number) => {
    const { error } = await supabase.from(tableName).delete().eq("id", id);
    if (error) { toast.error(error.message); return false; }
    setRows(prev => prev.filter(r => r.id !== id));
    toast.success("Deleted successfully");
    return true;
  };

  const upsert = async (payload: Partial<T> & { id?: string | number }) => {
    const isEdit = !!payload.id;
    const { topics, patterns, companies, users, notes, ...cleanPayload } = payload as any;
    const { data, error } = isEdit
      ? await supabase.from(tableName).update(cleanPayload).eq("id", payload.id!).select(selectQuery).single()
      : await supabase.from(tableName).insert(cleanPayload).select(selectQuery).single();
    if (error) { toast.error(error.message); return null; }
    if (isEdit) setRows(prev => prev.map(r => r.id === payload.id ? data as T : r));
    else setRows(prev => [data as T, ...prev]);
    toast.success(isEdit ? "Updated!" : "Added!");
    return data as T;
  };

  return { rows, totalCount, loading, refetch: fetch, remove, upsert };
}

// ─── Shared UI helpers ────────────────────────────────────────────────────────

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</label>
      {children}
    </div>
  );
}

function DiffBadge({ diff }: { diff?: string }) {
  if (!diff) return <span className="text-muted-foreground text-xs">—</span>;
  const d = diff.toLowerCase();
  const cls = d === "easy" ? "text-green-600 border-green-300"
    : d === "medium" ? "text-yellow-600 border-yellow-300"
      : "text-red-600 border-red-300";
  return <Badge variant="outline" className={cls}>{diff}</Badge>;
}

function StatusBadge({ status }: { status?: string }) {
  if (!status) return <span className="text-muted-foreground text-xs">—</span>;
  const map: Record<string, string> = {
    published: "text-green-600 border-green-300",
    draft: "text-gray-500 border-gray-300",
    new: "text-blue-600 border-blue-300",
    success: "text-green-600 border-green-300",
    pending: "text-yellow-600 border-yellow-300",
    failed: "text-red-600 border-red-300",
    resolved: "text-green-600 border-green-300",
  };
  return <Badge variant="outline" className={map[status] ?? ""}>{status}</Badge>;
}

function SectionHeader({
  title, count, onAdd, onRefresh, search, onSearch, hideAdd,
}: {
  title: string; count: number; onAdd: () => void; onRefresh: () => void;
  search: string; onSearch: (v: string) => void; hideAdd?: boolean;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
      <div>
        <h2 className="text-xl font-bold">{title}</h2>
        <p className="text-sm text-muted-foreground">{count} total</p>
      </div>
      <div className="flex items-center gap-2">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-muted-foreground" />
          <Input className="pl-8 h-9 w-48 text-sm" placeholder="Search…" value={search} onChange={e => onSearch(e.target.value)} />
        </div>
        <Button variant="ghost" size="icon" className="h-9 w-9" onClick={onRefresh}>
          <RefreshCw className="w-4 h-4" />
        </Button>
        {!hideAdd && (
          <Button size="sm" onClick={onAdd} className="h-9">
            <Plus className="w-4 h-4 mr-1" /> Add
          </Button>
        )}
      </div>
    </div>
  );
}

function ConfirmDelete({ open, onClose, onConfirm, name }: {
  open: boolean; onClose: () => void; onConfirm: () => void; name: string;
}) {
  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader><DialogTitle>Delete "{name}"?</DialogTitle></DialogHeader>
        <p className="text-sm text-muted-foreground">This action cannot be undone.</p>
        <DialogFooter className="gap-2 mt-2">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="destructive" onClick={onConfirm}>Delete</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface FieldDef<T> {
  key: keyof T;
  label: string;
  type?: "text" | "textarea" | "select" | "checkbox";
  options?: string[];
  required?: boolean;
}

function CrudModal<T>({
  open, onClose, onSave, title, initial = {}, fields,
}: {
  open: boolean; onClose: () => void; onSave: (data: Partial<T>) => void;
  title: string; initial?: Partial<T>; fields: FieldDef<T>[];
}) {
  const [form, setForm] = useState<Partial<T>>(initial);
  useEffect(() => { setForm(initial); }, [open]);
  const set = (key: keyof T, val: string | boolean) => setForm(prev => ({ ...prev, [key]: val }));

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-lg border border-border/60 shadow-2xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold">{title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          {fields.map(f => (
            <Field key={String(f.key)} label={f.label}>
              {f.type === "textarea" ? (
                <Textarea value={(form[f.key] as string) ?? ""} onChange={e => set(f.key, e.target.value)} rows={3} className="resize-none" />
              ) : f.type === "select" ? (
                <select value={(form[f.key] as string) ?? ""} onChange={e => set(f.key, e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                  <option value="">Select…</option>
                  {f.options?.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              ) : f.type === "checkbox" ? (
                <div className="flex items-center gap-2 pt-1">
                  <input type="checkbox" id={String(f.key)} checked={(form[f.key] as boolean) ?? false}
                    onChange={e => set(f.key, e.target.checked)} className="w-4 h-4 rounded border-input accent-foreground" />
                  <label htmlFor={String(f.key)} className="text-sm text-muted-foreground">{f.label}</label>
                </div>
              ) : (
                <Input value={(form[f.key] as string) ?? ""} onChange={e => set(f.key, e.target.value)} />
              )}
            </Field>
          ))}
        </div>
        <DialogFooter className="gap-2">
          <Button variant="ghost" onClick={onClose}><X className="w-4 h-4 mr-1" />Cancel</Button>
          <Button onClick={() => onSave(form)}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── TOPICS SECTION ───────────────────────────────────────────────────────────

function TopicsSection() {
  const { rows, loading, refetch, remove, upsert } = useTable<Topic>("topics", "*", { orderBy: "order_index", orderAsc: true });
  const [modal, setModal] = useState<{ open: boolean; data?: Partial<Topic> }>({ open: false });
  const [del, setDel] = useState<Topic | null>(null);
  const [search, setSearch] = useState("");

  const filtered = rows.filter(r =>
    r.title?.toLowerCase().includes(search.toLowerCase()) ||
    r.slug?.toLowerCase().includes(search.toLowerCase())
  );

  const fields: FieldDef<Topic>[] = [
    { key: "title", label: "Title", required: true },
    { key: "slug", label: "Slug", required: true },
    { key: "difficulty", label: "Difficulty", type: "select", options: ["easy", "medium", "hard"] },
    { key: "description", label: "Description", type: "textarea" },
    { key: "order_index", label: "Order Index" },
  ];

  return (
    <div>
      <SectionHeader title="Topics" count={filtered.length} onAdd={() => setModal({ open: true, data: {} })} onRefresh={refetch} search={search} onSearch={setSearch} />
      <div className="rounded-xl border border-border/60 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead>Title</TableHead><TableHead>Slug</TableHead><TableHead>Difficulty</TableHead>
              <TableHead>Description</TableHead><TableHead>Order</TableHead><TableHead className="w-20 text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-10">Loading…</TableCell></TableRow>
            ) : filtered.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-10">No topics found</TableCell></TableRow>
            ) : filtered.map(row => (
              <TableRow key={row.id} className="hover:bg-muted/20 transition-colors">
                <TableCell className="font-medium">{row.title}</TableCell>
                <TableCell className="text-muted-foreground font-mono text-xs">{row.slug}</TableCell>
                <TableCell><DiffBadge diff={row.difficulty} /></TableCell>
                <TableCell className="text-muted-foreground text-sm max-w-xs truncate">{row.description ?? "—"}</TableCell>
                <TableCell className="text-muted-foreground text-sm">{row.order_index ?? "—"}</TableCell>
                <TableCell>
                  <div className="flex items-center justify-center gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-blue-500" onClick={() => setModal({ open: true, data: row })}><Pencil className="w-3.5 h-3.5" /></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-red-500" onClick={() => setDel(row)}><Trash2 className="w-3.5 h-3.5" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <CrudModal<Topic> open={modal.open} onClose={() => setModal({ open: false })}
        onSave={async data => {
          const isEdit = !!modal.data?.id;
          const otherRows = isEdit ? rows.filter(r => r.id !== modal.data?.id) : rows;
          if (otherRows.some(r => r.title === data.title)) { toast.error("Title already exists"); return; }
          if (data.order_index && otherRows.some(r => Number(r.order_index) === Number(data.order_index))) { toast.error("Order index taken"); return; }
          const ok = await upsert({ ...modal.data, ...data });
          if (ok) setModal({ open: false });
        }}
        title={modal.data?.id ? "Edit Topic" : "Add Topic"} initial={modal.data} fields={fields}
      />
      <ConfirmDelete open={!!del} name={del?.title ?? ""} onClose={() => setDel(null)} onConfirm={async () => { await remove(del!.id); setDel(null); }} />
    </div>
  );
}

// ─── PATTERNS SECTION ────────────────────────────────────────────────────────

function PatternsSection() {
  const { rows, loading, refetch, remove, upsert } = useTable<Pattern>("patterns", "*", { orderBy: "order_index", orderAsc: true });
  const [modal, setModal] = useState<{ open: boolean; data?: Partial<Pattern> }>({ open: false });
  const [del, setDel] = useState<Pattern | null>(null);
  const [search, setSearch] = useState("");

  const filtered = rows.filter(r => r.title?.toLowerCase().includes(search.toLowerCase()));

  const fields: FieldDef<Pattern>[] = [
    { key: "title", label: "Title", required: true },
    { key: "slug", label: "Slug", required: true },
    { key: "difficulty", label: "Difficulty", type: "select", options: ["easy", "medium", "hard"] },
    { key: "description", label: "Description", type: "textarea" },
    { key: "order_index", label: "Order Index" },
  ];

  return (
    <div>
      <SectionHeader title="Patterns" count={filtered.length} onAdd={() => setModal({ open: true, data: {} })} onRefresh={refetch} search={search} onSearch={setSearch} />
      <div className="rounded-xl border border-border/60 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead>Title</TableHead><TableHead>Slug</TableHead><TableHead>Difficulty</TableHead>
              <TableHead>Description</TableHead><TableHead>Order</TableHead><TableHead className="w-20 text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={6} className="text-center py-10 text-muted-foreground">Loading…</TableCell></TableRow>
            ) : filtered.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center py-10 text-muted-foreground">No patterns found</TableCell></TableRow>
            ) : filtered.map(row => (
              <TableRow key={row.id} className="hover:bg-muted/20 transition-colors">
                <TableCell className="font-medium">{row.title}</TableCell>
                <TableCell className="text-muted-foreground font-mono text-xs">{row.slug}</TableCell>
                <TableCell><DiffBadge diff={row.difficulty} /></TableCell>
                <TableCell className="text-muted-foreground text-sm max-w-xs truncate">{row.description ?? "—"}</TableCell>
                <TableCell className="text-muted-foreground text-sm">{row.order_index ?? "—"}</TableCell>
                <TableCell>
                  <div className="flex items-center justify-center gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-blue-500" onClick={() => setModal({ open: true, data: row })}><Pencil className="w-3.5 h-3.5" /></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-red-500" onClick={() => setDel(row)}><Trash2 className="w-3.5 h-3.5" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <CrudModal<Pattern> open={modal.open} onClose={() => setModal({ open: false })}
        onSave={async data => {
          const isEdit = !!modal.data?.id;
          const otherRows = isEdit ? rows.filter(r => r.id !== modal.data?.id) : rows;
          if (otherRows.some(r => r.title === data.title)) { toast.error("Title already exists"); return; }
          const ok = await upsert({ ...modal.data, ...data });
          if (ok) setModal({ open: false });
        }}
        title={modal.data?.id ? "Edit Pattern" : "Add Pattern"} initial={modal.data} fields={fields}
      />
      <ConfirmDelete open={!!del} name={del?.title ?? ""} onClose={() => setDel(null)} onConfirm={async () => { await remove(del!.id); setDel(null); }} />
    </div>
  );
}

// ─── COMPANIES SECTION ───────────────────────────────────────────────────────

function CompaniesSection() {
  const { rows, loading, refetch, remove, upsert } = useTable<Company>("companies", "*", { orderBy: "order_index", orderAsc: true });
  const [modal, setModal] = useState<{ open: boolean; data?: Partial<Company> }>({ open: false });
  const [del, setDel] = useState<Company | null>(null);
  const [search, setSearch] = useState("");

  const filtered = rows.filter(r => r.name?.toLowerCase().includes(search.toLowerCase()));

  const fields: FieldDef<Company>[] = [
    { key: "name", label: "Company Name", required: true },
    { key: "slug", label: "Slug", required: true },
    { key: "description", label: "Description", type: "textarea" },
    { key: "order_index", label: "Order Index" },
  ];

  return (
    <div>
      <SectionHeader title="Companies" count={filtered.length} onAdd={() => setModal({ open: true, data: {} })} onRefresh={refetch} search={search} onSearch={setSearch} />
      <div className="rounded-xl border border-border/60 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead>Name</TableHead><TableHead>Slug</TableHead><TableHead>Description</TableHead>
              <TableHead>Order</TableHead><TableHead className="w-20 text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={5} className="text-center py-10 text-muted-foreground">Loading…</TableCell></TableRow>
            ) : filtered.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center py-10 text-muted-foreground">No companies found</TableCell></TableRow>
            ) : filtered.map(row => (
              <TableRow key={row.id} className="hover:bg-muted/20 transition-colors">
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded bg-muted flex items-center justify-center text-xs font-bold shrink-0">{row.name[0]}</div>
                    <span className="font-medium">{row.name}</span>
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground font-mono text-xs">{row.slug}</TableCell>
                <TableCell className="text-muted-foreground text-sm max-w-xs truncate">{row.description ?? "—"}</TableCell>
                <TableCell className="text-muted-foreground text-sm">{row.order_index ?? "—"}</TableCell>
                <TableCell>
                  <div className="flex items-center justify-center gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-blue-500" onClick={() => setModal({ open: true, data: row })}><Pencil className="w-3.5 h-3.5" /></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-red-500" onClick={() => setDel(row)}><Trash2 className="w-3.5 h-3.5" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <CrudModal<Company> open={modal.open} onClose={() => setModal({ open: false })}
        onSave={async data => {
          const isEdit = !!modal.data?.id;
          const otherRows = isEdit ? rows.filter(r => r.id !== modal.data?.id) : rows;
          if (otherRows.some(r => r.name === data.name)) { toast.error("Company already exists"); return; }
          const ok = await upsert({ ...modal.data, ...data });
          if (ok) setModal({ open: false });
        }}
        title={modal.data?.id ? "Edit Company" : "Add Company"} initial={modal.data} fields={fields}
      />
      <ConfirmDelete open={!!del} name={del?.name ?? ""} onClose={() => setDel(null)} onConfirm={async () => { await remove(del!.id); setDel(null); }} />
    </div>
  );
}

// ─── PROBLEMS SECTION ────────────────────────────────────────────────────────

interface ProblemModalProps {
  open: boolean; onClose: () => void; onSave: (data: Partial<Problem>) => void;
  title: string; initial?: Partial<Problem>;
  topics: Topic[]; patterns: Pattern[]; companies: Company[];
}

function ProblemModal({ open, onClose, onSave, title, initial = {}, topics, patterns, companies }: ProblemModalProps) {
  const [form, setForm] = useState<Partial<Problem>>(initial);
  useEffect(() => { setForm(initial); }, [open]);
  const set = (key: keyof Problem, val: string | boolean) => setForm(prev => ({ ...prev, [key]: val }));

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-lg border border-border/60 shadow-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle className="text-lg font-bold">{title}</DialogTitle></DialogHeader>
        <div className="space-y-4 py-2">
          <Field label="Title *"><Input value={form.title ?? ""} onChange={e => set("title", e.target.value)} placeholder="Two Sum" /></Field>
          <Field label="Difficulty *">
            <select value={form.difficulty ?? ""} onChange={e => set("difficulty", e.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
              <option value="">Select…</option>
              <option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
            </select>
          </Field>
          <Field label="Topic">
            <select value={form.topic_id ?? ""} onChange={e => set("topic_id", e.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
              <option value="">None</option>
              {topics.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
            </select>
          </Field>
          <Field label="Pattern">
            <select value={form.pattern_id ?? ""} onChange={e => set("pattern_id", e.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
              <option value="">None</option>
              {patterns.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
          </Field>
          <Field label="Company">
            <select value={form.company_id ?? ""} onChange={e => set("company_id", e.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
              <option value="">None</option>
              {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Problem URL"><Input value={form.problem_url ?? ""} onChange={e => set("problem_url", e.target.value)} placeholder="https://leetcode.com/problems/two-sum" /></Field>
          <Field label="Description"><Textarea value={form.description ?? ""} onChange={e => set("description", e.target.value)} rows={3} className="resize-none" /></Field>
          <Field label="Premium">
            <div className="flex items-center gap-2 pt-1">
              <input type="checkbox" id="is_premium" checked={form.is_premium ?? false} onChange={e => set("is_premium", e.target.checked)} className="w-4 h-4 rounded border-input accent-foreground" />
              <label htmlFor="is_premium" className="text-sm text-muted-foreground">Mark as premium (locked for free users)</label>
            </div>
          </Field>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="ghost" onClick={onClose}><X className="w-4 h-4 mr-1" />Cancel</Button>
          <Button onClick={() => onSave(form)}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ProblemsSection() {
  const [page, setPage] = useState(1);
  const pageSize = 50;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const [search, setSearch] = useState("");
  const [diffFilter, setDiffFilter] = useState<string>("All");
  const [sourceFilter, setSourceFilter] = useState<string>("All Sources");

  const serverFilters = useCallback((query: any) => {
    let q = query;
    if (diffFilter !== "All") q = q.ilike("difficulty", diffFilter);
    if (search) q = q.ilike("title", `% ${search}% `);
    if (sourceFilter === "Topic") q = q.is("company_id", null).not("topic_id", "is", null);
    else if (sourceFilter === "Pattern") q = q.is("company_id", null).not("pattern_id", "is", null);
    else if (sourceFilter === "Company") q = q.not("company_id", "is", null);
    return q;
  }, [diffFilter, search, sourceFilter]);

  const { rows, totalCount, loading, refetch, remove, upsert } = useTable<Problem>(
    "problems",
    "id, title, difficulty, topic_id, pattern_id, company_id, problem_url, is_premium, topics(title), patterns(title), companies(name)",
    { from, to, serverFilters }
  );

  useEffect(() => { setPage(1); }, [search, diffFilter, sourceFilter]);

  const topics = useTable<Topic>("topics", "*", { orderBy: "order_index", orderAsc: true });
  const patterns = useTable<Pattern>("patterns", "*", { orderBy: "order_index", orderAsc: true });
  const companies = useTable<Company>("companies", "*", { orderBy: "order_index", orderAsc: true });
  const [modal, setModal] = useState<{ open: boolean; data?: Partial<Problem> }>({ open: false });
  const [del, setDel] = useState<Problem | null>(null);

  return (
    <div>
      <div className="space-y-4 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">Problems</h2>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">{totalCount} total in DB</span>
              <p className="text-sm text-muted-foreground">Showing {from + 1}–{Math.min(to + 1, totalCount)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {["All", "Easy", "Medium", "Hard"].map(d => (
              <button key={d} onClick={() => setDiffFilter(d)}
                className={`px - 3 py - 1 rounded - full text - xs font - semibold border transition - colors ${diffFilter === d
                  ? d === "Easy" ? "bg-green-500 text-white border-green-500"
                    : d === "Medium" ? "bg-yellow-500 text-white border-yellow-500"
                      : d === "Hard" ? "bg-red-500 text-white border-red-500"
                        : "bg-foreground text-background border-foreground"
                  : "border-border text-muted-foreground hover:border-foreground"
                  } `}>{d}</button>
            ))}
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-muted-foreground" />
              <Input className="pl-8 h-9 w-44 text-sm" placeholder="Search…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <Button variant="ghost" size="icon" className="h-9 w-9" onClick={refetch}><RefreshCw className="w-4 h-4" /></Button>
            <Button size="sm" className="h-9" onClick={() => setModal({ open: true, data: {} })}><Plus className="w-4 h-4 mr-1" /> Add</Button>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap pt-1">
          {["All Sources", "Topic", "Pattern", "Company"].map(s => (
            <button key={s} onClick={() => setSourceFilter(s)}
              className={`px - 4 py - 1.5 rounded - lg text - xs font - medium border transition - all ${sourceFilter === s
                ? "bg-primary/10 text-primary border-primary ring-1 ring-primary"
                : "bg-background border-border text-muted-foreground hover:border-foreground"
                } `}>{s}</button>
          ))}
          {(search || diffFilter !== "All" || sourceFilter !== "All Sources") && (
            <Button variant="ghost" size="sm" onClick={() => { setSearch(""); setDiffFilter("All"); setSourceFilter("All Sources"); }}
              className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground hover:text-foreground h-7">Clear Filters</Button>
          )}
        </div>
      </div>
      <div className="rounded-xl border border-border/60 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead>Title</TableHead><TableHead>Difficulty</TableHead><TableHead>Topic</TableHead>
              <TableHead>Pattern</TableHead><TableHead>Company</TableHead><TableHead>Premium</TableHead>
              <TableHead>Link</TableHead><TableHead className="w-20 text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={8} className="text-center py-10 text-muted-foreground">Loading…</TableCell></TableRow>
            ) : rows.length === 0 ? (
              <TableRow><TableCell colSpan={8} className="text-center py-10 text-muted-foreground">No problems found</TableCell></TableRow>
            ) : rows.map(row => (
              <TableRow key={row.id} className="hover:bg-muted/20 transition-colors">
                <TableCell className="font-medium max-w-[180px] truncate">{row.title}</TableCell>
                <TableCell><DiffBadge diff={row.difficulty} /></TableCell>
                <TableCell className="text-sm text-muted-foreground">{row.topics?.title || "-"}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{row.patterns?.title || "-"}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{row.companies?.name || "-"}</TableCell>
                <TableCell><Badge variant={row.is_premium ? "default" : "secondary"} className="text-[10px] h-5">{row.is_premium ? "Yes" : "No"}</Badge></TableCell>
                <TableCell>{row.problem_url ? <a href={row.problem_url} target="_blank" rel="noreferrer" className="text-blue-500 hover:text-blue-600"><ExternalLink className="w-3.5 h-3.5" /></a> : <span className="text-muted-foreground text-xs">—</span>}</TableCell>
                <TableCell>
                  <div className="flex items-center justify-center gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-blue-500" onClick={() => setModal({ open: true, data: row })}><Pencil className="w-3.5 h-3.5" /></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-red-500" onClick={() => setDel(row)}><Trash2 className="w-3.5 h-3.5" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="p-4 border-t border-border/60 flex items-center justify-between bg-muted/20">
          <p className="text-xs text-muted-foreground font-medium">Page {page} of {Math.ceil(totalCount / pageSize)}</p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" disabled={page === 1 || loading} onClick={() => setPage(p => Math.max(1, p - 1))} className="h-8 text-xs">Previous</Button>
            <Button variant="outline" size="sm" disabled={page * pageSize >= totalCount || loading} onClick={() => setPage(p => p + 1)} className="h-8 text-xs">Next</Button>
          </div>
        </div>
      </div>
      <ProblemModal open={modal.open} onClose={() => setModal({ open: false })}
        onSave={async data => { const ok = await upsert({ ...modal.data, ...data }); if (ok) setModal({ open: false }); }}
        title={modal.data?.id ? "Edit Problem" : "Add Problem"} initial={modal.data}
        topics={topics.rows} patterns={patterns.rows} companies={companies.rows}
      />
      <ConfirmDelete open={!!del} name={del?.title ?? ""} onClose={() => setDel(null)} onConfirm={async () => { await remove(del!.id); setDel(null); }} />
    </div>
  );
}

// ─── USER DETAIL MODAL ────────────────────────────────────────────────────────

function UserDetailModal({ open, onClose, user }: { open: boolean; onClose: () => void; user: UserRow | null; }) {
  const [purchases, setPurchases] = useState<any[]>([]);
  const [progress, setProgress] = useState<{ solved: number; total: number }>({ solved: 0, total: 0 });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !user) return;
    setLoading(true);
    Promise.all([
      supabase.from("purchases").select("id, amount, status, created_at, notes(title)").eq("user_id", user.id).order("created_at", { ascending: false }),
      supabase.from("user_problem_progress").select("id", { count: "exact", head: true }).eq("user_id", user.id),
      supabase.from("problems").select("id", { count: "exact", head: true }),
    ]).then(([p, prog, total]) => {
      setPurchases((p.data as any[]) ?? []);
      setProgress({ solved: prog.count ?? 0, total: total.count ?? 0 });
      setLoading(false);
    });
  }, [open, user]);

  if (!user) return null;

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold">
              {(user.full_name ?? user.email)[0].toUpperCase()}
            </div>
            {user.full_name ?? "—"}&nbsp;
            <span className="text-sm text-muted-foreground font-normal">{user.email}</span>
          </DialogTitle>
        </DialogHeader>
        {loading ? (
          <div className="py-10 text-center text-muted-foreground">Loading…</div>
        ) : (
          <div className="space-y-5 py-2">
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Role", value: user.role },
                { label: "Status", value: user.is_blocked ? "Blocked" : "Active" },
                { label: "Problems Solved", value: `${progress.solved} / ${progress.total}` },
              ].map(s => (
                <div key={s.label} className="rounded-xl border border-border/60 p-3 text-center">
                  <div className="text-xs text-muted-foreground mb-1">{s.label}</div>
                  <div className="font-semibold text-sm">{s.value}</div>
                </div>
              ))}
            </div >
            <div>
              <h3 className="text-sm font-semibold mb-2">Purchased Notes ({purchases.length})</h3>
              {purchases.length === 0 ? (
                <p className="text-sm text-muted-foreground">No purchases yet.</p>
              ) : (
                <div className="rounded-xl border border-border/60 overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/40">
                        <TableHead>Note</TableHead><TableHead>Amount</TableHead><TableHead>Status</TableHead><TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {purchases.map(p => (
                        <TableRow key={p.id}>
                          <TableCell className="text-sm">{(p.notes as any)?.title ?? "—"}</TableCell>
                          <TableCell className="text-sm font-semibold text-green-600">₹{p.amount ?? "—"}</TableCell>
                          <TableCell><StatusBadge status={p.status} /></TableCell>
                          <TableCell className="text-xs text-muted-foreground">{p.created_at ? new Date(p.created_at).toLocaleDateString() : "—"}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          </div >
        )}
        <DialogFooter><Button variant="ghost" onClick={onClose}>Close</Button></DialogFooter>
      </DialogContent >
    </Dialog >
  );
}

// ─── USERS SECTION (Enhanced) ─────────────────────────────────────────────────

function UsersSection() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [detailUser, setDetailUser] = useState<UserRow | null>(null);
  const { user: currentUser } = useAuth();

  const fetchUsers = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("users").select("id, email, full_name, role, is_blocked").order("email");
    if (error) toast.error(error.message);
    else setUsers((data as UserRow[]) ?? []);
    setLoading(false);
  };

  useEffect(() => { fetchUsers(); }, []);

  const toggleBlock = async (user: UserRow) => {
    const { error } = await supabase.from("users").update({ is_blocked: !user.is_blocked }).eq("id", user.id);
    if (error) { toast.error(error.message); return; }
    setUsers(prev => prev.map(u => u.id === user.id ? { ...u, is_blocked: !u.is_blocked } : u));
    toast.success(user.is_blocked ? "User unblocked" : "User blocked");
  };

  const makeAdmin = async (user: UserRow) => {
    const { error } = await supabase.from("users").update({ role: "admin" }).eq("id", user.id);
    if (error) { toast.error(error.message); return; }
    setUsers(prev => prev.map(u => u.id === user.id ? { ...u, role: "admin" } : u));
    toast.success(`${user.email} is now an admin`);
  };

  const removeAdmin = async (user: UserRow) => {
    const { error } = await supabase.from("users").update({ role: "user" }).eq("id", user.id);
    if (error) { toast.error(error.message); return; }
    setUsers(prev => prev.map(u => u.id === user.id ? { ...u, role: "user" } : u));
    toast.success(`${user.email} is now a regular user`);
  };

  const filtered = users.filter(u =>
    (roleFilter === "All" || u.role === roleFilter) &&
    (u.email?.toLowerCase().includes(search.toLowerCase()) || u.full_name?.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-xl font-bold">Users</h2>
          <p className="text-sm text-muted-foreground">{filtered.length} total</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {["All", "user", "admin"].map(r => (
            <button key={r} onClick={() => setRoleFilter(r)}
              className={`px-3 py-1 rounded-full text-xs font-semibold border capitalize transition-colors ${roleFilter === r
                ? "bg-foreground text-background border-foreground"
                : "border-border text-muted-foreground hover:border-foreground"}`}>{r}</button>
          ))}
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-muted-foreground" />
            <Input className="pl-8 h-9 w-48 text-sm" placeholder="Search…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Button variant="ghost" size="icon" className="h-9 w-9" onClick={fetchUsers}><RefreshCw className="w-4 h-4" /></Button>
        </div>
      </div>
      <div className="rounded-xl border border-border/60 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead>Email</TableHead><TableHead>Name</TableHead><TableHead>Role</TableHead>
              <TableHead>Status</TableHead><TableHead className="w-52 text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={5} className="text-center py-10 text-muted-foreground">Loading…</TableCell></TableRow>
            ) : filtered.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center py-10 text-muted-foreground">No users found</TableCell></TableRow>
            ) : filtered.map(user => (
              <TableRow key={user.id} className="hover:bg-muted/20 transition-colors">
                <TableCell className="font-medium text-sm">
                  {user.email}
                  {user.id === currentUser?.id && <Badge variant="outline" className="ml-2 text-xs text-blue-500 border-blue-300">You</Badge>}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">{user.full_name ?? "—"}</TableCell>
                <TableCell>
                  <Badge variant={user.role === "admin" ? "default" : "secondary"} className="text-xs">
                    {user.role === "admin" && <Shield className="w-3 h-3 mr-1" />}{user.role}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={user.is_blocked ? "text-red-500 border-red-300" : "text-green-600 border-green-300"}>
                    {user.is_blocked ? "Blocked" : "Active"}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-center gap-1 flex-wrap">
                    <Button variant="ghost" size="sm" className="h-7 text-xs gap-1 hover:text-primary" onClick={() => setDetailUser(user)}>
                      <Eye className="w-3.5 h-3.5" /> View
                    </Button>
                    {user.id !== currentUser?.id && (
                      <>
                        <Button variant="ghost" size="sm"
                          className={`h-7 text-xs gap-1 ${user.is_blocked ? "hover:text-green-600" : "hover:text-red-500"}`}
                          onClick={() => toggleBlock(user)}>
                          {user.is_blocked ? <><CheckCircle2 className="w-3.5 h-3.5" /> Unblock</> : <><Ban className="w-3.5 h-3.5" /> Block</>}
                        </Button>
                        {user.role !== "admin" ? (
                          <Button variant="ghost" size="sm" className="h-7 text-xs gap-1 hover:text-blue-500" onClick={() => makeAdmin(user)}>
                            <Shield className="w-3.5 h-3.5" /> Make Admin
                          </Button>
                        ) : (
                          <Button variant="ghost" size="sm" className="h-7 text-xs gap-1 hover:text-orange-500" onClick={() => removeAdmin(user)}>
                            <Shield className="w-3.5 h-3.5" /> Remove Admin
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <UserDetailModal open={!!detailUser} onClose={() => setDetailUser(null)} user={detailUser} />
    </div>
  );
}

// ─── NOTES SECTION ────────────────────────────────────────────────────────────

function NoteFormModal({ open, onClose, onSave, initial }: {
  open: boolean; onClose: () => void; onSave: (data: Partial<Note>) => void; initial?: Partial<Note>;
}) {
  const [form, setForm] = useState<Partial<Note>>(initial ?? {});
  const [tagInput, setTagInput] = useState("");
  const pdfRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<HTMLInputElement>(null);
  const { upload, uploading } = useR2Upload();

  useEffect(() => {
    setForm(initial ?? {});
    setTagInput(Array.isArray(initial?.tags) ? initial.tags.join(", ") : "");
  }, [open, initial]);
  const set = (k: keyof Note, v: any) => setForm(prev => ({ ...prev, [k]: v }));

  const handleUpload = async (file: File, folder: "notes" | "preview", field: "pdf_url" | "preview_url") => {
    const result = await upload(file, folder, field);
    if (result) set(field, result.publicUrl);
  };

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-lg border border-border/60 shadow-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle className="text-lg font-bold">{initial?.id ? "Edit Note" : "Add Note"}</DialogTitle></DialogHeader>
        <div className="space-y-4 py-2">
          <Field label="Title *"><Input value={form.title ?? ""} onChange={e => set("title", e.target.value)} placeholder="e.g. Arrays & Hashing" /></Field>
          <Field label="Description *"><Textarea value={form.description ?? ""} onChange={e => set("description", e.target.value)} rows={3} className="resize-none" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Category">
              <select value={form.category ?? ""} onChange={e => set("category", e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                <option value="">Select…</option><option>Topic</option><option>Pattern</option><option>Sheet</option><option>Revision</option>
              </select>
            </Field>
            <Field label="Difficulty">
              <select value={form.difficulty ?? ""} onChange={e => set("difficulty", e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                <option value="">Select…</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option>
              </select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Pages"><Input type="number" value={form.pages ?? ""} onChange={e => set("pages", Number(e.target.value))} placeholder="42" /></Field>
            <Field label="Tags (comma separated)">
              <Input
                value={tagInput}
                onChange={e => {
                  setTagInput(e.target.value);
                  const tags = e.target.value.split(",").map(t => t.trim()).filter(Boolean);
                  set("tags", tags);
                }}
                placeholder="arrays, hashing"
              />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Badge">
              <select
                value={form.badge ?? ""}
                onChange={e => set("badge", e.target.value || null)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="">None</option>
                <option value="new">New</option>
                <option value="bestseller">Bestseller</option>
                <option value="highly-recommended">Highly Recommended</option>
              </select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Price (₹) *"><Input type="number" value={form.price ?? ""} onChange={e => set("price", Number(e.target.value))} placeholder="99" /></Field>
            <Field label="Original Price (₹)"><Input type="number" value={form.original_price ?? ""} onChange={e => set("original_price", Number(e.target.value))} placeholder="149" /></Field>
          </div>
          <Field label="Buy Link"><Input value={form.buy_link ?? ""} onChange={e => set("buy_link", e.target.value)} placeholder="https://..." /></Field>
          <Field label="Full PDF → Cloudflare R2">
            <div className="flex items-center gap-3 mt-1">
              <Button type="button" variant="outline" size="sm" className="gap-1.5 shrink-0" disabled={uploading["pdf_url"]} onClick={() => pdfRef.current?.click()}>
                <Upload className="w-3.5 h-3.5" />{uploading["pdf_url"] ? "Uploading…" : "Upload Full PDF"}
              </Button>
              <input ref={pdfRef} type="file" accept=".pdf" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) handleUpload(f, "notes", "pdf_url"); e.target.value = ""; }} />
              {form.pdf_url ? <span className="text-xs text-green-600 truncate max-w-[160px]">✓ {form.pdf_url.split("/").pop()}</span> : <span className="text-xs text-muted-foreground">No file chosen</span>}
            </div>
          </Field>
          <Field label="Preview PDF → Cloudflare R2">
            <div className="flex items-center gap-3 mt-1">
              <Button type="button" variant="outline" size="sm" className="gap-1.5 shrink-0" disabled={uploading["preview_url"]} onClick={() => previewRef.current?.click()}>
                <Upload className="w-3.5 h-3.5" />{uploading["preview_url"] ? "Uploading…" : "Upload Preview PDF"}
              </Button>
              <input ref={previewRef} type="file" accept=".pdf" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) handleUpload(f, "preview", "preview_url"); e.target.value = ""; }} />
              {form.preview_url ? <span className="text-xs text-green-600 truncate max-w-[160px]">✓ {form.preview_url.split("/").pop()}</span> : <span className="text-xs text-muted-foreground">No file chosen</span>}
            </div>
          </Field>
          <Field label="Status">
            <div className="flex gap-2 flex-wrap pt-1">
              {(["draft", "published"] as const).map(s => (
                <button key={s} type="button" onClick={() => set("status", s)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-all capitalize ${form.status === s
                    ? s === "published" ? "bg-green-500/10 text-green-600 border-green-300" : "bg-muted text-foreground border-border"
                    : "border-border text-muted-foreground hover:border-foreground"}`}>{s}</button>
              ))}
            </div>
          </Field>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="ghost" onClick={onClose}><X className="w-4 h-4 mr-1" />Cancel</Button>
          <Button onClick={() => onSave(form)} disabled={uploading["pdf_url"] || uploading["preview_url"]}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function NotesSection() {
  const { rows, loading, refetch, remove, upsert } = useTable<Note>("notes", "*");
  const [modal, setModal] = useState<{ open: boolean; data?: Partial<Note> }>({ open: false });
  const [del, setDel] = useState<Note | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filtered = rows.filter(n =>
    n.title?.toLowerCase().includes(search.toLowerCase()) &&
    (statusFilter === "All" || n.status === statusFilter)
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div><h2 className="text-xl font-bold">Notes</h2><p className="text-sm text-muted-foreground">{filtered.length} total</p></div>
        <div className="flex items-center gap-2 flex-wrap">
          {["All", "published", "draft"].map(s => (
            <button key={s} onClick={() => setStatusFilter(s)} className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors capitalize ${statusFilter === s ? "bg-foreground text-background border-foreground" : "border-border text-muted-foreground hover:border-foreground"}`}>{s}</button>
          ))}
          <div className="relative"><Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-muted-foreground" /><Input className="pl-8 h-9 w-44 text-sm" placeholder="Search…" value={search} onChange={e => setSearch(e.target.value)} /></div>
          <Button variant="ghost" size="icon" className="h-9 w-9" onClick={refetch}><RefreshCw className="w-4 h-4" /></Button>
          <Button size="sm" className="h-9" onClick={() => setModal({ open: true, data: { status: "draft" } })}><Plus className="w-4 h-4 mr-1" /> Add Note</Button>
        </div>
      </div>
      <div className="rounded-xl border border-border/60 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead>Title</TableHead><TableHead>Category</TableHead><TableHead>Difficulty</TableHead>
              <TableHead>Pages</TableHead><TableHead>Price</TableHead><TableHead>Status</TableHead>
              <TableHead>Files</TableHead><TableHead className="w-24 text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (<TableRow><TableCell colSpan={8} className="text-center py-10 text-muted-foreground">Loading…</TableCell></TableRow>
            ) : filtered.length === 0 ? (<TableRow><TableCell colSpan={8} className="text-center py-10 text-muted-foreground">No notes found</TableCell></TableRow>
            ) : filtered.map(row => (
              <TableRow key={row.id} className="hover:bg-muted/20 transition-colors">
                <TableCell>
                  <div className="font-medium max-w-[160px] truncate flex items-center gap-1.5">
                    {row.title}
                    {row.badge && (
                      <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase ${row.badge === "bestseller" ? "bg-amber-100 text-amber-600 border border-amber-200" :
                        row.badge === "new" ? "bg-blue-100 text-blue-600 border border-blue-200" :
                          "bg-purple-100 text-purple-600 border border-purple-200"
                        }`}>
                        {row.badge.replace("-", " ")}
                      </span>
                    )}
                  </div>
                  {row.tags && row.tags.length > 0 && <div className="flex gap-1 mt-1 flex-wrap">{row.tags.slice(0, 2).map(t => <span key={t} className="text-[10px] bg-muted px-1.5 py-0.5 rounded text-muted-foreground">{t}</span>)}</div>}
                </TableCell>
                <TableCell><Badge variant="secondary" className="text-xs">{row.category ?? "—"}</Badge></TableCell>
                <TableCell><DiffBadge diff={row.difficulty} /></TableCell>
                <TableCell className="text-sm text-muted-foreground">{row.pages ? `${row.pages}p` : "—"}</TableCell>
                <TableCell><div className="font-semibold text-sm">₹{row.price}</div>{row.original_price && <div className="text-xs text-muted-foreground line-through">₹{row.original_price}</div>}</TableCell>
                <TableCell><StatusBadge status={row.status} /></TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    {row.preview_url && <a href={row.preview_url} target="_blank" rel="noreferrer"><Eye className="w-4 h-4 text-muted-foreground hover:text-blue-500" /></a>}
                    {row.pdf_url && <a href={row.pdf_url} target="_blank" rel="noreferrer"><FileText className="w-4 h-4 text-muted-foreground hover:text-green-500" /></a>}
                    {!row.pdf_url && !row.preview_url && <span className="text-xs text-muted-foreground">—</span>}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-center gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-blue-500" onClick={() => setModal({ open: true, data: row })}><Pencil className="w-3.5 h-3.5" /></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-red-500" onClick={() => setDel(row)}><Trash2 className="w-3.5 h-3.5" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <NoteFormModal open={modal.open} onClose={() => setModal({ open: false })} initial={modal.data}
        onSave={async data => {
          if (!data.title) { toast.error("Title is required"); return; }
          if (!data.price) { toast.error("Price is required"); return; }
          const ok = await upsert({ ...modal.data, ...data });
          if (ok) setModal({ open: false });
        }} />
      <ConfirmDelete open={!!del} name={del?.title ?? ""} onClose={() => setDel(null)} onConfirm={async () => { await remove(del!.id); setDel(null); }} />
    </div>
  );
}


// ─── REVIEWS SECTION ─────────────────────────────────────────────────────────

function ReviewsSection() {
  const { rows, loading, refetch, remove } = useTable<Review>("reviews", "id, note_id, user_id, rating, review, created_at, users(email, full_name), notes(title)");
  const [del, setDel] = useState<Review | null>(null);
  const [search, setSearch] = useState("");

  const filtered = rows.filter(r =>
    r.users?.email?.toLowerCase().includes(search.toLowerCase()) ||
    r.notes?.title?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <SectionHeader title="Reviews" count={filtered.length} onAdd={() => { }} onRefresh={refetch} search={search} onSearch={setSearch} hideAdd />
      <div className="rounded-xl border border-border/60 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead>User</TableHead><TableHead>Note</TableHead><TableHead>Rating</TableHead>
              <TableHead>Review</TableHead><TableHead>Date</TableHead><TableHead className="w-16 text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (<TableRow><TableCell colSpan={6} className="text-center py-10 text-muted-foreground">Loading…</TableCell></TableRow>
            ) : filtered.length === 0 ? (<TableRow><TableCell colSpan={6} className="text-center py-10 text-muted-foreground">No reviews found</TableCell></TableRow>
            ) : filtered.map(row => (
              <TableRow key={row.id} className="hover:bg-muted/20 transition-colors">
                <TableCell><div className="font-medium text-sm">{row.users?.full_name ?? "—"}</div><div className="text-xs text-muted-foreground">{row.users?.email ?? row.user_id}</div></TableCell>
                <TableCell className="text-sm">{row.notes?.title ?? "—"}</TableCell>
                <TableCell><div className="flex items-center gap-0.5">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`w-3.5 h-3.5 ${i < (row.rating ?? 0) ? "text-yellow-400 fill-yellow-400" : "text-muted-foreground"}`} />)}</div></TableCell>
                <TableCell className="text-sm text-muted-foreground max-w-xs truncate">{row.review ?? "—"}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{row.created_at ? new Date(row.created_at).toLocaleDateString() : "—"}</TableCell>
                <TableCell><div className="flex justify-center"><Button variant="ghost" size="icon" className="h-8 w-8 hover:text-red-500" onClick={() => setDel(row)}><Trash2 className="w-3.5 h-3.5" /></Button></div></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <ConfirmDelete open={!!del} name={`review by ${del?.users?.email ?? "user"}`} onClose={() => setDel(null)} onConfirm={async () => { await remove(del!.id); setDel(null); }} />
    </div>
  );
}

// ─── ORDERS SECTION (merged with Purchases via subtabs) ───────────────────────

function OrdersSection() {
  const [activeSubTab, setActiveSubTab] = useState<"orders" | "purchases">("orders");
  const { rows: orders, loading: oLoading, refetch: oRefetch } = useTable<Order>(
    "orders", "id, user_id, note_id, payment_provider_order_id, payment_id, amount, status, created_at, users(email, full_name), notes(title)"
  );
  const { rows: purchases, loading: pLoading, refetch: pRefetch } = useTable<Purchase>(
    "purchases", "id, user_id, note_id, payment_id, amount, status, created_at, users(email, full_name), notes(title)"
  );
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredOrders = orders.filter(o =>
    (statusFilter === "All" || o.status === statusFilter) &&
    ((o.users?.email ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (o.payment_id ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (o.notes?.title ?? "").toLowerCase().includes(search.toLowerCase()))
  );

  const filteredPurchases = purchases.filter(p =>
    (statusFilter === "All" || p.status === statusFilter) &&
    ((p.users?.email ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (p.payment_id ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (p.notes?.title ?? "").toLowerCase().includes(search.toLowerCase()))
  );

  const statuses = ["All", "success", "pending", "failed"];

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-xl font-bold">Orders & Payments</h2>
          <p className="text-sm text-muted-foreground">
            {activeSubTab === "orders" ? filteredOrders.length : filteredPurchases.length} records
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {statuses.map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`px-3 py-1 rounded-full text-xs font-semibold border capitalize transition-colors ${statusFilter === s
                ? "bg-foreground text-background border-foreground"
                : "border-border text-muted-foreground hover:border-foreground"}`}>{s}</button>
          ))}
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-muted-foreground" />
            <Input className="pl-8 h-9 w-44 text-sm" placeholder="Search…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Button variant="ghost" size="icon" className="h-9 w-9" onClick={activeSubTab === "orders" ? oRefetch : pRefetch}><RefreshCw className="w-4 h-4" /></Button>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-4 gap-3 mb-5">
        {[
          { label: "Total Orders", count: orders.length, color: "text-foreground" },
          { label: "Total Purchases", count: purchases.length, color: "text-blue-600" },
          { label: "Revenue (Orders)", count: `₹${orders.filter(o => o.status === "success").reduce((s, o) => s + (o.amount ?? 0), 0)}`, color: "text-green-600" },
          { label: "Pending", count: orders.filter(o => o.status === "pending").length + purchases.filter(p => p.status === "pending").length, color: "text-yellow-600" },
        ].map(s => (
          <div key={s.label} className="rounded-xl border border-border/60 p-3 text-center">
            <div className={`text-2xl font-bold ${s.color}`}>{s.count}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Sub tabs */}
      <div className="flex gap-2 mb-4">
        {(["orders", "purchases"] as const).map(t => (
          <button key={t} onClick={() => setActiveSubTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium border capitalize transition-all ${activeSubTab === t
              ? "bg-primary/10 text-primary border-primary"
              : "border-border text-muted-foreground hover:border-foreground"}`}>{t}</button>
        ))}
      </div>

      {/* Orders Table */}
      {activeSubTab === "orders" && (
        <div className="rounded-xl border border-border/60 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead>User</TableHead><TableHead>Note</TableHead><TableHead>Amount</TableHead>
                <TableHead>Payment ID</TableHead><TableHead>Provider Order ID</TableHead>
                <TableHead>Status</TableHead><TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {oLoading ? (<TableRow><TableCell colSpan={7} className="text-center py-10 text-muted-foreground">Loading…</TableCell></TableRow>
              ) : filteredOrders.length === 0 ? (<TableRow><TableCell colSpan={7} className="text-center py-10 text-muted-foreground">No orders found</TableCell></TableRow>
              ) : filteredOrders.map(row => (
                <TableRow key={row.id} className="hover:bg-muted/20 transition-colors">
                  <TableCell><div className="font-medium text-sm">{row.users?.full_name ?? "—"}</div><div className="text-xs text-muted-foreground">{row.users?.email ?? row.user_id}</div></TableCell>
                  <TableCell className="text-sm">{row.notes?.title ?? `Note #${row.note_id}`}</TableCell>
                  <TableCell><span className="font-semibold text-green-600">₹{row.amount ?? "—"}</span></TableCell>
                  <TableCell><code className="text-xs bg-muted px-1.5 py-0.5 rounded">{row.payment_id ?? "—"}</code></TableCell>
                  <TableCell><code className="text-xs bg-muted px-1.5 py-0.5 rounded">{row.payment_provider_order_id ?? "—"}</code></TableCell>
                  <TableCell><StatusBadge status={row.status} /></TableCell>
                  <TableCell className="text-xs text-muted-foreground">{row.created_at ? new Date(row.created_at).toLocaleDateString() : "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Purchases Table */}
      {activeSubTab === "purchases" && (
        <div className="rounded-xl border border-border/60 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead>User</TableHead><TableHead>Note</TableHead><TableHead>Amount</TableHead>
                <TableHead>Payment ID</TableHead><TableHead>Status</TableHead><TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pLoading ? (<TableRow><TableCell colSpan={6} className="text-center py-10 text-muted-foreground">Loading…</TableCell></TableRow>
              ) : filteredPurchases.length === 0 ? (<TableRow><TableCell colSpan={6} className="text-center py-10 text-muted-foreground">No purchases found</TableCell></TableRow>
              ) : filteredPurchases.map(row => (
                <TableRow key={row.id} className="hover:bg-muted/20 transition-colors">
                  <TableCell><div className="font-medium text-sm">{row.users?.full_name ?? "—"}</div><div className="text-xs text-muted-foreground">{row.users?.email ?? row.user_id}</div></TableCell>
                  <TableCell className="text-sm">{row.notes?.title ?? "—"}</TableCell>
                  <TableCell><span className="font-semibold text-green-600">₹{row.amount ?? "—"}</span></TableCell>
                  <TableCell><code className="text-xs bg-muted px-1.5 py-0.5 rounded">{row.payment_id ?? "—"}</code></TableCell>
                  <TableCell><StatusBadge status={row.status} /></TableCell>
                  <TableCell className="text-xs text-muted-foreground">{row.created_at ? new Date(row.created_at).toLocaleDateString() : "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

// ─── OVERVIEW ────────────────────────────────────────────────────────────────

function OverviewSection({ onNavigate }: { onNavigate: (tab: TabKey) => void }) {
  const [counts, setCounts] = useState({
    topics: 0, patterns: 0, companies: 0, problems: 0, users: 0,
    notes: 0, purchases: 0, reviews: 0, orders: 0, resources: 0,
  });
  const [topNotes, setTopNotes] = useState<{ title: string; count: number }[]>([]);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);

  useEffect(() => {
    const tables = ["topics", "patterns", "companies", "problems", "users", "notes", "purchases", "reviews", "orders", "resources"];
    tables.forEach(async t => {
      const { count } = await supabase.from(t).select("*", { count: "exact", head: true });
      setCounts(prev => ({ ...prev, [t]: count ?? 0 }));
    });

    // Fetch most purchased notes analytics
    const fetchAnalytics = async () => {
      setAnalyticsLoading(true);
      const { data } = await supabase
        .from("purchases")
        .select("note_id, notes(title)")
        .eq("status", "success");

      if (data) {
        const countMap: Record<string, { title: string; count: number }> = {};
        data.forEach((p: any) => {
          const id = p.note_id;
          const title = p.notes?.title ?? `Note #${id}`;
          if (!countMap[id]) countMap[id] = { title, count: 0 };
          countMap[id].count++;
        });
        const sorted = Object.values(countMap).sort((a, b) => b.count - a.count).slice(0, 5);
        setTopNotes(sorted);
      }
      setAnalyticsLoading(false);
    };
    fetchAnalytics();
  }, []);

  const dsa = [
    { label: "Topics", count: counts.topics, icon: BookOpen, tab: "topics" as TabKey, color: "from-blue-500/20 to-blue-500/5 border-blue-500/20" },
    { label: "Patterns", count: counts.patterns, icon: Lightbulb, tab: "patterns" as TabKey, color: "from-purple-500/20 to-purple-500/5 border-purple-500/20" },
    { label: "Companies", count: counts.companies, icon: Building2, tab: "companies" as TabKey, color: "from-orange-500/20 to-orange-500/5 border-orange-500/20" },
    { label: "Problems", count: counts.problems, icon: Code2, tab: "problems" as TabKey, color: "from-green-500/20 to-green-500/5 border-green-500/20" },
    { label: "Resources", count: counts.resources, icon: Globe, tab: "resources" as TabKey, color: "from-teal-500/20 to-teal-500/5 border-teal-500/20" },
    { label: "Users", count: counts.users, icon: Users, tab: "users" as TabKey, color: "from-pink-500/20 to-pink-500/5 border-pink-500/20" },
  ];

  const store = [
    { label: "Notes", count: counts.notes, icon: FileText, tab: "notes" as TabKey, color: "from-indigo-500/20 to-indigo-500/5 border-indigo-500/20" },
    { label: "Purchases", count: counts.purchases, icon: ShoppingBag, tab: "purchases" as TabKey, color: "from-emerald-500/20 to-emerald-500/5 border-emerald-500/20" },
    { label: "Reviews", count: counts.reviews, icon: Star, tab: "reviews" as TabKey, color: "from-yellow-500/20 to-yellow-500/5 border-yellow-500/20" },
    { label: "Orders", count: counts.orders, icon: ShoppingBag, tab: "orders" as TabKey, color: "from-rose-500/20 to-rose-500/5 border-rose-500/20" },
  ];

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-xl font-bold mb-1">Dashboard Overview</h2>
        <p className="text-sm text-muted-foreground">Manage your DSA Study Hub content</p>
      </div>

      {/* DSA Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {dsa.map(({ label, count, icon: Icon, tab, color }) => (
          <motion.button key={tab} whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }}
            onClick={() => onNavigate(tab)}
            className={`relative rounded-2xl border bg-gradient-to-b ${color} p-5 text-left transition-shadow hover:shadow-lg`}>
            <Icon className="w-6 h-6 mb-3 text-foreground/70" />
            <div className="text-3xl font-bold tabular-nums">{count}</div>
            <div className="text-sm text-muted-foreground mt-1">{label}</div>
            <ChevronRight className="absolute right-3 top-3 w-4 h-4 text-muted-foreground/50" />
          </motion.button>
        ))}
      </div>

      {/* Notes Store Stats */}
      <div className="mb-8">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Notes Store</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {store.map(({ label, count, icon: Icon, tab, color }) => (
            <motion.button key={tab} whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }}
              onClick={() => onNavigate(tab)}
              className={`relative rounded-2xl border bg-gradient-to-b ${color} p-5 text-left transition-shadow hover:shadow-lg`}>
              <Icon className="w-6 h-6 mb-3 text-foreground/70" />
              <div className="text-3xl font-bold tabular-nums">{count}</div>
              <div className="text-sm text-muted-foreground mt-1">{label}</div>
              <ChevronRight className="absolute right-3 top-3 w-4 h-4 text-muted-foreground/50" />
            </motion.button>
          ))}
        </div>
      </div>

      {/* Analytics — Most Purchased Notes */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="w-4 h-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Top Purchased Notes</h3>
        </div>
        {analyticsLoading ? (
          <div className="text-sm text-muted-foreground py-4">Loading analytics…</div>
        ) : topNotes.length === 0 ? (
          <div className="text-sm text-muted-foreground py-4">No purchase data yet.</div>
        ) : (
          <div className="rounded-xl border border-border/60 overflow-hidden">
            {topNotes.map((note, idx) => (
              <div key={note.title} className={`flex items-center gap-4 px-5 py-3 ${idx !== topNotes.length - 1 ? "border-b border-border/60" : ""} hover:bg-muted/20 transition-colors`}>
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${idx === 0 ? "bg-yellow-500/20 text-yellow-600" : idx === 1 ? "bg-gray-400/20 text-gray-500" : idx === 2 ? "bg-orange-400/20 text-orange-500" : "bg-muted text-muted-foreground"}`}>
                  #{idx + 1}
                </div>
                <div className="flex-1 font-medium text-sm truncate">{note.title}</div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <ShoppingBag className="w-3.5 h-3.5 text-muted-foreground" />
                  <span className="text-sm font-semibold">{note.count}</span>
                  <span className="text-xs text-muted-foreground">purchases</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── PATH BOT SECTION ────────────────────────────────────────────────────────

function PathBotSection() {
  const [questions, setQuestions] = useState<PathBotQuestion[]>([]);
  const [options, setOptions] = useState<PathBotOption[]>([]);
  const [loadingQ, setLoadingQ] = useState(false);
  const [qModal, setQModal] = useState<{ open: boolean; data?: Partial<PathBotQuestion> }>({ open: false });
  const [oModal, setOModal] = useState<{ open: boolean; questionId?: number; data?: Partial<PathBotOption> }>({ open: false });
  const [expandedQ, setExpandedQ] = useState<number | null>(null);
  const [delQ, setDelQ] = useState<PathBotQuestion | null>(null);
  const [delO, setDelO] = useState<PathBotOption | null>(null);

  const fetchAll = async () => {
    setLoadingQ(true);
    const [qRes, oRes] = await Promise.all([
      supabase.from("pathbot_questions").select("*").order("order_index"),
      supabase.from("pathbot_options").select("*").order("id"),
    ]);
    if (qRes.error) toast.error(qRes.error.message);
    else setQuestions((qRes.data as PathBotQuestion[]) ?? []);
    if (oRes.error) toast.error(oRes.error.message);
    else setOptions((oRes.data as PathBotOption[]) ?? []);
    setLoadingQ(false);
  };

  useEffect(() => { fetchAll(); }, []);

  const saveQuestion = async (data: Partial<PathBotQuestion>) => {
    if (!data.question_text?.trim()) { toast.error("Question text required"); return; }
    const isEdit = !!qModal.data?.id;
    const payload = { ...qModal.data, ...data };
    const { error } = isEdit
      ? await supabase.from("pathbot_questions").update(payload).eq("id", payload.id!)
      : await supabase.from("pathbot_questions").insert(payload);
    if (error) { toast.error(error.message); return; }
    toast.success(isEdit ? "Question updated!" : "Question added!");
    setQModal({ open: false });
    fetchAll();
  };

  const deleteQuestion = async (q: PathBotQuestion) => {
    await supabase.from("pathbot_options").delete().eq("question_id", q.id);
    const { error } = await supabase.from("pathbot_questions").delete().eq("id", q.id);
    if (error) { toast.error(error.message); return; }
    toast.success("Question deleted");
    setDelQ(null);
    fetchAll();
  };

  const saveOption = async (data: Partial<PathBotOption>) => {
    if (!data.option_text?.trim()) { toast.error("Option text required"); return; }
    const isEdit = !!oModal.data?.id;
    const payload = { ...oModal.data, ...data, question_id: oModal.questionId };
    const { error } = isEdit
      ? await supabase.from("pathbot_options").update(payload).eq("id", payload.id!)
      : await supabase.from("pathbot_options").insert(payload);
    if (error) { toast.error(error.message); return; }
    toast.success(isEdit ? "Option updated!" : "Option added!");
    setOModal({ open: false });
    fetchAll();
  };

  const deleteOption = async (o: PathBotOption) => {
    const { error } = await supabase.from("pathbot_options").delete().eq("id", o.id);
    if (error) { toast.error(error.message); return; }
    toast.success("Option deleted");
    setDelO(null);
    fetchAll();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div><h2 className="text-xl font-bold">Path Bot Control</h2><p className="text-sm text-muted-foreground">Edit questions, options & recommendation logic</p></div>
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" className="h-9 w-9" onClick={fetchAll}><RefreshCw className="w-4 h-4" /></Button>
          <Button size="sm" onClick={() => setQModal({ open: true, data: { order_index: questions.length + 1 } })}><Plus className="w-4 h-4 mr-1" /> Add Question</Button>
        </div>
      </div>
      {loadingQ ? (<div className="text-center py-10 text-muted-foreground">Loading…</div>
      ) : questions.length === 0 ? (<div className="text-center py-10 text-muted-foreground">No questions yet. Add one!</div>
      ) : (
        <div className="space-y-3">
          {questions.map(q => {
            const qOptions = options.filter(o => o.question_id === q.id);
            const isExpanded = expandedQ === q.id;
            return (
              <div key={q.id} className="rounded-xl border border-border/60 overflow-hidden">
                <div className="flex items-center gap-3 p-4 cursor-pointer hover:bg-muted/20 transition-colors" onClick={() => setExpandedQ(isExpanded ? null : q.id)}>
                  <div className="w-7 h-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0">{q.order_index}</div>
                  <p className="flex-1 font-medium text-sm">{q.question_text}</p>
                  <Badge variant="secondary" className="text-xs">{qOptions.length} options</Badge>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-7 w-7 hover:text-blue-500" onClick={e => { e.stopPropagation(); setQModal({ open: true, data: q }); }}><Pencil className="w-3.5 h-3.5" /></Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7 hover:text-red-500" onClick={e => { e.stopPropagation(); setDelQ(q); }}><Trash2 className="w-3.5 h-3.5" /></Button>
                    <ChevronRight className={`w-4 h-4 text-muted-foreground transition-transform ${isExpanded ? "rotate-90" : ""}`} />
                  </div>
                </div>
                {isExpanded && (
                  <div className="border-t border-border/60 bg-muted/10">
                    <div className="p-3 flex items-center justify-between">
                      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Answer Options</span>
                      <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => setOModal({ open: true, questionId: q.id, data: {} })}><Plus className="w-3 h-3 mr-1" /> Add Option</Button>
                    </div>
                    {qOptions.length === 0 ? (
                      <p className="px-4 pb-4 text-sm text-muted-foreground">No options yet.</p>
                    ) : (
                      <div className="px-3 pb-3 space-y-2">
                        {qOptions.map(o => (
                          <div key={o.id} className="flex items-center gap-2 p-3 rounded-lg border border-border/40 bg-background">
                            <div className="flex-1">
                              <p className="text-sm font-medium">{o.option_text}</p>
                              {o.recommendation_type && <p className="text-xs text-muted-foreground mt-0.5">→ Recommends: <span className="text-primary font-medium">{o.recommendation_type}</span>{o.recommendation_id ? ` #${o.recommendation_id}` : ""}</p>}
                            </div>
                            <Button variant="ghost" size="icon" className="h-7 w-7 hover:text-blue-500" onClick={() => setOModal({ open: true, questionId: q.id, data: o })}><Pencil className="w-3 h-3" /></Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7 hover:text-red-500" onClick={() => setDelO(o)}><Trash2 className="w-3 h-3" /></Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      <Dialog open={qModal.open} onOpenChange={v => !v && setQModal({ open: false })}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{qModal.data?.id ? "Edit Question" : "Add Question"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <Field label="Question Text *"><Textarea defaultValue={qModal.data?.question_text ?? ""} id="q-text" rows={3} className="resize-none" placeholder="Where do you stand right now?" /></Field>
            <Field label="Order Index"><Input defaultValue={qModal.data?.order_index ?? ""} id="q-order" type="number" /></Field>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="ghost" onClick={() => setQModal({ open: false })}>Cancel</Button>
            <Button onClick={() => {
              const text = (document.getElementById("q-text") as HTMLTextAreaElement)?.value;
              const order = (document.getElementById("q-order") as HTMLInputElement)?.value;
              saveQuestion({ ...qModal.data, question_text: text, order_index: Number(order) });
            }}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={oModal.open} onOpenChange={v => !v && setOModal({ open: false })}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{oModal.data?.id ? "Edit Option" : "Add Option"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <Field label="Option Text *"><Input defaultValue={oModal.data?.option_text ?? ""} id="o-text" placeholder="Beginner — exploring DSA for the first time" /></Field>
            <Field label="Recommendation Type">
              <select defaultValue={oModal.data?.recommendation_type ?? ""} id="o-rec-type" className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                <option value="">None</option><option value="topic">Topic</option><option value="pattern">Pattern</option><option value="path">Learning Path</option><option value="custom">Custom</option>
              </select>
            </Field>
            <Field label="Recommendation ID (optional)"><Input defaultValue={oModal.data?.recommendation_id ?? ""} id="o-rec-id" type="number" placeholder="e.g. 1" /></Field>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="ghost" onClick={() => setOModal({ open: false })}>Cancel</Button>
            <Button onClick={() => {
              const text = (document.getElementById("o-text") as HTMLInputElement)?.value;
              const recType = (document.getElementById("o-rec-type") as HTMLSelectElement)?.value;
              const recId = (document.getElementById("o-rec-id") as HTMLInputElement)?.value;
              saveOption({ ...oModal.data, option_text: text, recommendation_type: recType || undefined, recommendation_id: recId ? Number(recId) : undefined });
            }}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConfirmDelete open={!!delQ} name={delQ?.question_text ?? ""} onClose={() => setDelQ(null)} onConfirm={() => delQ && deleteQuestion(delQ)} />
      <ConfirmDelete open={!!delO} name={delO?.option_text ?? ""} onClose={() => setDelO(null)} onConfirm={() => delO && deleteOption(delO)} />
    </div>
  );
}

// ─── RESOURCES SECTION ───────────────────────────────────────────────────────

function ResourcesSection() {
  const { rows, loading, refetch, remove, upsert } = useTable<Resource>("resources", "*", { orderBy: "display_order", orderAsc: true });
  const [modal, setModal] = useState<{ open: boolean; data?: Partial<Resource> }>({ open: false });
  const [del, setDel] = useState<Resource | null>(null);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState<"all" | "youtube" | "article">("all");

  const filtered = rows.filter(r =>
    (catFilter === "all" || r.category === catFilter) &&
    (r.title?.toLowerCase().includes(search.toLowerCase()) || r.tag?.toLowerCase().includes(search.toLowerCase()))
  );

  const fields: FieldDef<Resource>[] = [
    { key: "title", label: "Title *", required: true },
    { key: "description", label: "Description", type: "textarea" },
    { key: "link", label: "URL *", required: true },
    { key: "category", label: "Category", type: "select", options: ["youtube", "article"] },
    { key: "tag", label: "Tag (e.g. Highly Recommended)" },
    { key: "display_order", label: "Display Order" },
  ];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div><h2 className="text-xl font-bold">Resources</h2><p className="text-sm text-muted-foreground">{filtered.length} total</p></div>
        <div className="flex items-center gap-2 flex-wrap">
          {(["all", "youtube", "article"] as const).map(c => (
            <button key={c} onClick={() => setCatFilter(c)} className={`px-3 py-1 rounded-full text-xs font-semibold border capitalize transition-colors ${catFilter === c ? "bg-foreground text-background border-foreground" : "border-border text-muted-foreground hover:border-foreground"}`}>{c}</button>
          ))}
          <div className="relative"><Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-muted-foreground" /><Input className="pl-8 h-9 w-44 text-sm" placeholder="Search…" value={search} onChange={e => setSearch(e.target.value)} /></div>
          <Button variant="ghost" size="icon" className="h-9 w-9" onClick={refetch}><RefreshCw className="w-4 h-4" /></Button>
          <Button size="sm" className="h-9" onClick={() => setModal({ open: true, data: {} })}><Plus className="w-4 h-4 mr-1" /> Add Resource</Button>
        </div>
      </div>
      <div className="rounded-xl border border-border/60 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead>Title</TableHead><TableHead>Category</TableHead><TableHead>Tag</TableHead>
              <TableHead>Link</TableHead><TableHead>Order</TableHead><TableHead className="w-20 text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (<TableRow><TableCell colSpan={6} className="text-center py-10 text-muted-foreground">Loading…</TableCell></TableRow>
            ) : filtered.length === 0 ? (<TableRow><TableCell colSpan={6} className="text-center py-10 text-muted-foreground">No resources found</TableCell></TableRow>
            ) : filtered.map(row => (
              <TableRow key={row.id} className="hover:bg-muted/20 transition-colors">
                <TableCell><div className="font-medium text-sm max-w-[180px] truncate">{row.title}</div>{row.description && <div className="text-xs text-muted-foreground truncate max-w-[180px]">{row.description}</div>}</TableCell>
                <TableCell><Badge variant={row.category === "youtube" ? "default" : "secondary"} className="text-xs capitalize">{row.category}</Badge></TableCell>
                <TableCell>{row.tag ? <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">{row.tag}</span> : <span className="text-muted-foreground text-xs">—</span>}</TableCell>
                <TableCell><a href={row.link} target="_blank" rel="noreferrer" className="text-blue-500 hover:text-blue-600"><ExternalLink className="w-3.5 h-3.5" /></a></TableCell>
                <TableCell className="text-sm text-muted-foreground">{row.display_order ?? "—"}</TableCell>
                <TableCell>
                  <div className="flex items-center justify-center gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-blue-500" onClick={() => setModal({ open: true, data: row })}><Pencil className="w-3.5 h-3.5" /></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-red-500" onClick={() => setDel(row)}><Trash2 className="w-3.5 h-3.5" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <CrudModal<Resource> open={modal.open} onClose={() => setModal({ open: false })}
        onSave={async data => { if (!data.title || !data.link) { toast.error("Title and Link required"); return; } const ok = await upsert({ ...modal.data, ...data }); if (ok) setModal({ open: false }); }}
        title={modal.data?.id ? "Edit Resource" : "Add Resource"} initial={modal.data} fields={fields} />
      <ConfirmDelete open={!!del} name={del?.title ?? ""} onClose={() => setDel(null)} onConfirm={async () => { await remove(del!.id); setDel(null); }} />
    </div>
  );
}

// ─── WEBSITE CONTENT SECTION (with Site Content tab) ─────────────────────────

function ContentSection() {
  const [tab, setTab] = useState<"testimonials" | "site_content">("testimonials");

  // Testimonials
  const { rows: testimonials, loading: tLoading, refetch: tRefetch, remove: tRemove, upsert: tUpsert } =
    useTable<Testimonial>("testimonials", "*", { orderBy: "display_order", orderAsc: true });
  const [tModal, setTModal] = useState<{ open: boolean; data?: Partial<Testimonial> }>({ open: false });
  const [tDel, setTDel] = useState<Testimonial | null>(null);
  const [tSearch, setTSearch] = useState("");

  // Site Content
  const [siteContent, setSiteContent] = useState<SiteContent[]>([]);
  const [scLoading, setScLoading] = useState(false);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");

  const fetchSiteContent = async () => {
    setScLoading(true);
    const { data, error } = await supabase.from("site_content").select("*").order("section");
    if (error) toast.error(error.message);
    else setSiteContent((data as SiteContent[]) ?? []);
    setScLoading(false);
  };

  useEffect(() => { if (tab === "site_content") fetchSiteContent(); }, [tab]);

  const saveSiteContent = async (item: SiteContent) => {
    const { error } = await supabase.from("site_content").update({ value: editValue }).eq("id", item.id);
    if (error) { toast.error(error.message); return; }
    setSiteContent(prev => prev.map(s => s.id === item.id ? { ...s, value: editValue } : s));
    toast.success("Content updated!");
    setEditingKey(null);
  };

  const filteredTestimonials = testimonials.filter(t =>
    t.name?.toLowerCase().includes(tSearch.toLowerCase()) || t.message?.toLowerCase().includes(tSearch.toLowerCase())
  );

  const tFields: FieldDef<Testimonial>[] = [
    { key: "name", label: "Name *", required: true },
    { key: "role", label: "Role (e.g. Software Engineer)" },
    { key: "company", label: "Company" },
    { key: "message", label: "Message *", type: "textarea", required: true },
    { key: "rating", label: "Rating (1-5)" },
    { key: "image_url", label: "Avatar URL" },
    { key: "display_order", label: "Display Order" },
    { key: "is_featured", label: "Featured", type: "checkbox" },
  ];

  // Group site content by section
  const groupedContent = siteContent.reduce((acc, item) => {
    const section = item.section ?? "general";
    if (!acc[section]) acc[section] = [];
    acc[section].push(item);
    return acc;
  }, {} as Record<string, SiteContent[]>);

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold">Website Content</h2>
        <p className="text-sm text-muted-foreground">Manage testimonials, hero text and site content</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {([
          { key: "testimonials", label: "Testimonials" },
          { key: "site_content", label: "Hero & Text Content" },
        ] as const).map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${tab === t.key
              ? "bg-primary/10 text-primary border-primary"
              : "border-border text-muted-foreground hover:border-foreground"}`}>{t.label}</button>
        ))}
      </div>

      {/* Testimonials */}
      {tab === "testimonials" && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-muted-foreground">{filteredTestimonials.length} testimonials</span>
            <div className="flex items-center gap-2">
              <div className="relative"><Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-muted-foreground" /><Input className="pl-8 h-9 w-44 text-sm" placeholder="Search…" value={tSearch} onChange={e => setTSearch(e.target.value)} /></div>
              <Button variant="ghost" size="icon" className="h-9 w-9" onClick={tRefetch}><RefreshCw className="w-4 h-4" /></Button>
              <Button size="sm" onClick={() => setTModal({ open: true, data: { rating: 5 } })}><Plus className="w-4 h-4 mr-1" /> Add</Button>
            </div>
          </div>
          <div className="rounded-xl border border-border/60 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead>Name</TableHead><TableHead>Role / Company</TableHead><TableHead>Message</TableHead>
                  <TableHead>Rating</TableHead><TableHead>Featured</TableHead><TableHead>Order</TableHead>
                  <TableHead className="w-20 text-center">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tLoading ? (<TableRow><TableCell colSpan={7} className="text-center py-10 text-muted-foreground">Loading…</TableCell></TableRow>
                ) : filteredTestimonials.length === 0 ? (<TableRow><TableCell colSpan={7} className="text-center py-10 text-muted-foreground">No testimonials found</TableCell></TableRow>
                ) : filteredTestimonials.map(row => (
                  <TableRow key={row.id} className="hover:bg-muted/20 transition-colors">
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {row.image_url ? <img src={row.image_url} className="w-7 h-7 rounded-full object-cover" alt="" /> : <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold">{row.name[0]}</div>}
                        <span className="font-medium text-sm">{row.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{[row.role, row.company].filter(Boolean).join(" @ ") || "—"}</TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-xs truncate">{row.message}</TableCell>
                    <TableCell><div className="flex gap-0.5">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`w-3 h-3 ${i < (row.rating ?? 5) ? "text-yellow-400 fill-yellow-400" : "text-muted-foreground"}`} />)}</div></TableCell>
                    <TableCell><Badge variant={row.is_featured ? "default" : "secondary"} className="text-xs">{row.is_featured ? "Yes" : "No"}</Badge></TableCell>
                    <TableCell className="text-sm text-muted-foreground">{row.display_order ?? "—"}</TableCell>
                    <TableCell>
                      <div className="flex items-center justify-center gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-blue-500" onClick={() => setTModal({ open: true, data: row })}><Pencil className="w-3.5 h-3.5" /></Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-red-500" onClick={() => setTDel(row)}><Trash2 className="w-3.5 h-3.5" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <CrudModal<Testimonial> open={tModal.open} onClose={() => setTModal({ open: false })}
            onSave={async data => { if (!data.name || !data.message) { toast.error("Name and Message required"); return; } const ok = await tUpsert({ ...tModal.data, ...data }); if (ok) setTModal({ open: false }); }}
            title={tModal.data?.id ? "Edit Testimonial" : "Add Testimonial"} initial={tModal.data} fields={tFields} />
          <ConfirmDelete open={!!tDel} name={tDel?.name ?? ""} onClose={() => setTDel(null)} onConfirm={async () => { await tRemove(tDel!.id); setTDel(null); }} />
        </div>
      )}

      {/* Site Content — Hero text, Why Notes etc */}
      {tab === "site_content" && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground">Edit text content directly from the database</p>
            <Button variant="ghost" size="icon" className="h-9 w-9" onClick={fetchSiteContent}><RefreshCw className="w-4 h-4" /></Button>
          </div>
          {scLoading ? (
            <div className="text-center py-10 text-muted-foreground">Loading…</div>
          ) : Object.keys(groupedContent).length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">No site content found. Make sure the site_content table is seeded.</div>
          ) : (
            <div className="space-y-6">
              {Object.entries(groupedContent).map(([section, items]) => (
                <div key={section}>
                  <div className="flex items-center gap-2 mb-3">
                    <Type className="w-4 h-4 text-muted-foreground" />
                    <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground capitalize">{section.replace("_", " ")}</h3>
                  </div>
                  <div className="rounded-xl border border-border/60 overflow-hidden divide-y divide-border/60">
                    {items.map(item => (
                      <div key={item.id} className="p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">{item.label ?? item.key}</p>
                            {editingKey === item.key ? (
                              <div className="space-y-2">
                                <Textarea
                                  value={editValue}
                                  onChange={e => setEditValue(e.target.value)}
                                  rows={2}
                                  className="resize-none text-sm"
                                  autoFocus
                                />
                                <div className="flex gap-2">
                                  <Button size="sm" className="h-7 text-xs" onClick={() => saveSiteContent(item)}>Save</Button>
                                  <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setEditingKey(null)}>Cancel</Button>
                                </div>
                              </div>
                            ) : (
                              <p className="text-sm text-foreground">{item.value}</p>
                            )}
                          </div>
                          {editingKey !== item.key && (
                            <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-blue-500 shrink-0"
                              onClick={() => { setEditingKey(item.key); setEditValue(item.value); }}>
                              <Pencil className="w-3.5 h-3.5" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── FEEDBACK SECTION ────────────────────────────────────────────────────────

function FeedbackSection() {
  const [feedbacks, setFeedbacks] = useState<FeedbackRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchFeedback = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      // First try: simple select to ensure table exists and has data
      const { data, error } = await supabase
        .from("feedback")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Feedback fetch error:", error);
        setErrorMsg(error.message);
        setFeedbacks([]);
      } else {
        setFeedbacks((data as FeedbackRow[]) ?? []);

        // Secondary attempt: try to get user details if any feedback has user_id
        if (data && data.length > 0) {
          const { data: joinData, error: joinError } = await supabase
            .from("feedback")
            .select("*, users(email, full_name)")
            .order("created_at", { ascending: false });

          if (!joinError && joinData) {
            setFeedbacks((joinData as FeedbackRow[]));
          }
        }
      }
    } catch (err: any) {
      console.error("Unexpected error fetching feedback:", err);
      setErrorMsg(err.message || "Unknown error occurred");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchFeedback(); }, []);

  const types = ["All", ...Array.from(new Set(feedbacks.map(f => f.type ?? "other").filter(Boolean)))];
  const filtered = feedbacks.filter(f =>
    (typeFilter === "All" || f.type === typeFilter) &&
    (f.message?.toLowerCase().includes(search.toLowerCase()) || (f.users as any)?.email?.toLowerCase().includes(search.toLowerCase()))
  );

  const markResolved = async (id: string) => {
    const { error } = await supabase.from("feedback").update({ status: "resolved" }).eq("id", id);
    if (error) { toast.error(error.message); return; }
    setFeedbacks(prev => prev.map(f => f.id === id ? { ...f, status: "resolved" } : f));
    toast.success("Marked as resolved");
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div><h2 className="text-xl font-bold">Feedback & Support</h2><p className="text-sm text-muted-foreground">{filtered.length} entries</p></div>
        <div className="flex items-center gap-2 flex-wrap">
          {types.map(t => (<button key={t} onClick={() => setTypeFilter(t)} className={`px-3 py-1 rounded-full text-xs font-semibold border capitalize transition-colors ${typeFilter === t ? "bg-foreground text-background border-foreground" : "border-border text-muted-foreground hover:border-foreground"}`}>{t}</button>))}
          <div className="relative"><Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-muted-foreground" /><Input className="pl-8 h-9 w-44 text-sm" placeholder="Search…" value={search} onChange={e => setSearch(e.target.value)} /></div>
          <Button variant="ghost" size="icon" className="h-9 w-9" onClick={fetchFeedback}><RefreshCw className="w-4 h-4" /></Button>
        </div>
      </div>
      <div className="rounded-xl border border-border/60 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead>User</TableHead><TableHead>Type</TableHead><TableHead>Message</TableHead>
              <TableHead>Status</TableHead><TableHead>Date</TableHead><TableHead className="w-24 text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (<TableRow><TableCell colSpan={6} className="text-center py-10 text-muted-foreground">Loading…</TableCell></TableRow>
            ) : errorMsg ? (<TableRow><TableCell colSpan={6} className="text-center py-10 text-destructive font-medium border-destructive/20 bg-destructive/5">Error: {errorMsg}</TableCell></TableRow>
            ) : filtered.length === 0 ? (<TableRow><TableCell colSpan={6} className="text-center py-10 text-muted-foreground">No feedback found. If you just sent feedback, wait a moment and refresh.</TableCell></TableRow>
            ) : filtered.map(row => (
              <TableRow key={row.id} className="hover:bg-muted/20 transition-colors">
                <TableCell><div className="font-medium text-sm">{(row.users as any)?.full_name ?? "—"}</div><div className="text-xs text-muted-foreground">{(row.users as any)?.email ?? row.user_id ?? "Anonymous"}</div></TableCell>
                <TableCell><Badge variant="outline" className="text-xs capitalize">{row.type ?? "general"}</Badge></TableCell>
                <TableCell className="text-sm text-muted-foreground max-w-xs truncate">{row.message}</TableCell>
                <TableCell><StatusBadge status={row.status ?? "pending"} /></TableCell>
                <TableCell className="text-xs text-muted-foreground">{row.created_at ? new Date(row.created_at).toLocaleDateString() : "—"}</TableCell>
                <TableCell>
                  <div className="flex justify-center gap-1">
                    {row.status !== "resolved" && (
                      <Button variant="ghost" size="sm" className="h-7 text-xs text-green-600 hover:text-green-700" onClick={() => markResolved(row.id)}>
                        <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Resolve
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

// ─── NOTIFICATIONS SECTION ───────────────────────────────────────────────────

function NotificationsSection() {
  const { rows, loading, refetch, remove } = useTable<NotificationRow>(
    "notifications", "id, user_id, type, title, message, is_read, created_at", { orderBy: "created_at", orderAsc: false }
  );
  const [sendModal, setSendModal] = useState(false);
  const [sending, setSending] = useState(false);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [del, setDel] = useState<NotificationRow | null>(null);
  const [form, setForm] = useState({ title: "", message: "", type: "system" as "problem" | "note" | "resource" | "system", target: "all" as "all" | "specific", user_id: "" });

  const sendNotification = async () => {
    if (!form.title.trim() || !form.message.trim()) { toast.error("Title and message required"); return; }
    setSending(true);
    if (form.target === "all") {
      const { data: users } = await supabase.from("users").select("id");
      const inserts = (users ?? []).map(u => ({ user_id: u.id, type: form.type, title: form.title, message: form.message, is_read: false }));
      const { error } = await supabase.from("notifications").insert(inserts);
      if (error) toast.error(error.message); else toast.success(`Sent to ${inserts.length} users!`);
    } else {
      if (!form.user_id.trim()) { toast.error("Enter a user ID"); setSending(false); return; }
      const { error } = await supabase.from("notifications").insert({ user_id: form.user_id.trim(), type: form.type, title: form.title, message: form.message, is_read: false });
      if (error) toast.error(error.message); else toast.success("Notification sent!");
    }
    setSending(false); setSendModal(false);
    setForm({ title: "", message: "", type: "system", target: "all", user_id: "" });
    refetch();
  };

  const filtered = rows.filter(n => (typeFilter === "All" || n.type === typeFilter) && (n.title?.toLowerCase().includes(search.toLowerCase()) || n.message?.toLowerCase().includes(search.toLowerCase())));
  const types = ["All", "system", "problem", "note", "resource"];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div><h2 className="text-xl font-bold">Notifications</h2><p className="text-sm text-muted-foreground">{filtered.length} total</p></div>
        <div className="flex items-center gap-2 flex-wrap">
          {types.map(t => (<button key={t} onClick={() => setTypeFilter(t)} className={`px-3 py-1 rounded-full text-xs font-semibold border capitalize transition-colors ${typeFilter === t ? "bg-foreground text-background border-foreground" : "border-border text-muted-foreground hover:border-foreground"}`}>{t}</button>))}
          <div className="relative"><Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-muted-foreground" /><Input className="pl-8 h-9 w-44 text-sm" placeholder="Search…" value={search} onChange={e => setSearch(e.target.value)} /></div>
          <Button variant="ghost" size="icon" className="h-9 w-9" onClick={refetch}><RefreshCw className="w-4 h-4" /></Button>
          <Button size="sm" className="h-9" onClick={() => setSendModal(true)}><Plus className="w-4 h-4 mr-1" /> Send</Button>
        </div>
      </div>
      <div className="grid grid-cols-4 gap-3 mb-6">
        {[
          { label: "Total Sent", count: rows.length, color: "text-foreground" },
          { label: "Unread", count: rows.filter(n => !n.is_read).length, color: "text-yellow-600" },
          { label: "System", count: rows.filter(n => n.type === "system").length, color: "text-blue-600" },
          { label: "Notes", count: rows.filter(n => n.type === "note").length, color: "text-purple-600" },
        ].map(s => (<div key={s.label} className="rounded-xl border border-border/60 p-3 text-center"><div className={`text-2xl font-bold ${s.color}`}>{s.count}</div><div className="text-xs text-muted-foreground mt-0.5">{s.label}</div></div>))}
      </div>
      <div className="rounded-xl border border-border/60 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead>Title</TableHead><TableHead>Message</TableHead><TableHead>Type</TableHead>
              <TableHead>Read</TableHead><TableHead>Date</TableHead><TableHead className="w-16 text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (<TableRow><TableCell colSpan={6} className="text-center py-10 text-muted-foreground">Loading…</TableCell></TableRow>
            ) : filtered.length === 0 ? (<TableRow><TableCell colSpan={6} className="text-center py-10 text-muted-foreground">No notifications found</TableCell></TableRow>
            ) : filtered.map(row => (
              <TableRow key={row.id} className="hover:bg-muted/20 transition-colors">
                <TableCell className="font-medium text-sm">{row.title}</TableCell>
                <TableCell className="text-sm text-muted-foreground max-w-xs truncate">{row.message}</TableCell>
                <TableCell><Badge variant="outline" className="text-xs capitalize">{row.type}</Badge></TableCell>
                <TableCell><Badge variant={row.is_read ? "secondary" : "outline"} className={`text-xs ${!row.is_read ? "text-yellow-600 border-yellow-300" : ""}`}>{row.is_read ? "Read" : "Unread"}</Badge></TableCell>
                <TableCell className="text-xs text-muted-foreground">{row.created_at ? new Date(row.created_at).toLocaleDateString() : "—"}</TableCell>
                <TableCell><div className="flex justify-center"><Button variant="ghost" size="icon" className="h-8 w-8 hover:text-red-500" onClick={() => setDel(row)}><Trash2 className="w-3.5 h-3.5" /></Button></div></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <Dialog open={sendModal} onOpenChange={v => !v && setSendModal(false)}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Send Notification</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <Field label="Title *"><Input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="New Notes Available!" /></Field>
            <Field label="Message *"><Textarea value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} rows={3} className="resize-none" /></Field>
            <Field label="Type">
              <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value as any }))} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                <option value="system">System</option><option value="note">Note</option><option value="problem">Problem</option><option value="resource">Resource</option>
              </select>
            </Field>
            <Field label="Target">
              <div className="flex gap-2">
                {(["all", "specific"] as const).map(t => (
                  <button key={t} type="button" onClick={() => setForm(p => ({ ...p, target: t }))}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium border capitalize transition-all ${form.target === t ? "bg-primary/10 text-primary border-primary" : "border-border text-muted-foreground hover:border-foreground"}`}>{t === "all" ? "All Users" : "Specific User"}</button>
                ))}
              </div>
            </Field>
            {form.target === "specific" && <Field label="User ID"><Input value={form.user_id} onChange={e => setForm(p => ({ ...p, user_id: e.target.value }))} placeholder="uuid of user" /></Field>}
          </div>
          <DialogFooter className="gap-2">
            <Button variant="ghost" onClick={() => setSendModal(false)}>Cancel</Button>
            <Button onClick={sendNotification} disabled={sending}>{sending ? "Sending…" : `Send${form.target === "all" ? " to All" : ""}`}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConfirmDelete open={!!del} name={del?.title ?? ""} onClose={() => setDel(null)} onConfirm={async () => { await remove(del!.id); setDel(null); }} />
    </div>
  );
}

// ─── MAIN ADMIN PANEL ─────────────────────────────────────────────────────────

export default function AdminPanel() {
  const { profile, signOut, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = (searchParams.get("tab") as TabKey) || "overview";

  const setActiveTab = (tab: TabKey) => {
    setSearchParams({ tab });
  };

  useEffect(() => {
    if (!isAdmin) navigate("/dashboard", { replace: true });
  }, [isAdmin]);

  if (!isAdmin) return null;

  const content: Record<TabKey, React.ReactNode> = {
    overview: <OverviewSection onNavigate={setActiveTab} />,
    topics: <TopicsSection />,
    patterns: <PatternsSection />,
    companies: <CompaniesSection />,
    problems: <ProblemsSection />,
    users: <UsersSection />,
    notes: <NotesSection />,
    reviews: <ReviewsSection />,
    orders: <OrdersSection />,
    pathbot: <PathBotSection />,
    resources: <ResourcesSection />,
    content: <ContentSection />,
    feedback: <FeedbackSection />,
    notifications: <NotificationsSection />,
  };

  const mainNav = NAV.filter(n => !n.group);
  const storeNav = NAV.filter(n => n.group === "Notes Store");
  const controlNav = NAV.filter(n => n.group === "Control");
  const learningNav = NAV.filter(n => n.group === "Learning Section");

  const navBtn = (key: TabKey, label: string, Icon: React.ElementType) => (
    <button key={key} onClick={() => setActiveTab(key)}
      className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${activeTab === key
        ? "bg-foreground text-background"
        : "text-muted-foreground hover:text-foreground hover:bg-muted/60"}`}>
      <Icon className="w-4 h-4" />{label}
    </button>
  );

  const groupLabel = (label: string) => (
    <div className="pt-4 pb-1">
      <p className="px-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">{label}</p>
    </div>
  );

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Navbar />
      <div className="flex flex-1">
        <aside className="w-56 shrink-0 border-r border-border/60 flex flex-col py-6 px-3 sticky top-16 h-[calc(100vh-64px)] overflow-y-auto">
          <div className="flex items-center gap-2 px-3 mb-8">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Shield className="w-4 h-4 text-primary" />
            </div>
            <div>
              <div className="text-sm font-bold leading-tight">Admin</div>
              <div className="text-[10px] text-muted-foreground leading-tight truncate max-w-[100px] font-medium tracking-wide uppercase">Control Center</div>
            </div>
          </div>

          <nav className="flex-1 space-y-0.5">
            <button onClick={() => navigate("/")}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors">
              <Home className="w-4 h-4" />Home
            </button>
            {mainNav.map(({ key, label, icon: Icon }) => navBtn(key, label, Icon))}
            {groupLabel("Learning Section")}
            {learningNav.map(({ key, label, icon: Icon }) => navBtn(key, label, Icon))}
            {groupLabel("Notes Store")}
            {storeNav.map(({ key, label, icon: Icon }) => navBtn(key, label, Icon))}
            {groupLabel("Control")}
            {controlNav.map(({ key, label, icon: Icon }) => navBtn(key, label, Icon))}
          </nav>

          <button onClick={async () => { await signOut(); navigate("/login"); }}
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-red-500 hover:bg-red-500/10 transition-colors mt-4">
            <LogOut className="w-4 h-4" />Sign Out
          </button>
        </aside>

        <main className="flex-1 p-8 overflow-auto">
          <AnimatePresence mode="wait">
            <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.15 }}>
              {content[activeTab]}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}