import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Star, ArrowLeft, ArrowRight, CheckCircle } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface Testimonial {
  id: string;
  name: string;
  role: string | null;
  company: string | null;
  message: string;
  rating: number;
  image_url: string | null;
  is_featured: boolean | null;
  display_order: number | null;
}

export default function TestimonialsSection() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement | null>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);

  useEffect(() => {
    const fetchRows = async () => {
      setLoading(true);
      setLoadError(null);
      const { data, error } = await supabase
        .from("testimonials")
        .select("*")
        .eq("is_featured", true)
        .order("display_order", { ascending: true });

      if (error) {
        console.error("[Testimonials] Supabase error:", error.message);
        setLoadError(error.message);
      }
      if (data) {
        const normalized = (data as any[]).map((r) => ({
          ...r,
          name: r.name ?? "",
          message: r.message ?? "",
          rating: Number(r.rating ?? 5),
          is_featured: r.is_featured ?? null,
        }));
        setItems(normalized);
      }
      setLoading(false);
    };
    fetchRows();
  }, []);

  const update = () => {
    const el = ref.current;
    if (!el) return;
    const EPS = 2;
    setCanLeft(el.scrollLeft > EPS);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - EPS);
  };

  useEffect(() => {
    const el = ref.current;
    const handler: EventListener = () => update();
    requestAnimationFrame(update);
    const t = setTimeout(update, 300);
    el?.addEventListener("scroll", handler, { passive: true });
    window.addEventListener("resize", handler as EventListener);
    return () => {
      clearTimeout(t);
      el?.removeEventListener("scroll", handler as EventListener);
      window.removeEventListener("resize", handler as EventListener);
    };
  }, [items]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const id = setInterval(() => {
      el.scrollBy({ left: 340, behavior: "smooth" });
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 10) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      }
    }, 3500);
    return () => clearInterval(id);
  }, [items]);

  const scrollByAmount = (amount: number) => {
    ref.current?.scrollBy({ left: amount, behavior: "smooth" });
  };

  const fallback: Testimonial[] = [
    {
      id: "rahul",
      name: "Rahul Sharma",
      role: "SDE at Google",
      company: "Google",
      message: "These notes were my go-to resource during interview prep. The pattern-wise approach helped me solve problems I'd never seen before.",
      rating: 5,
      image_url: null,
      is_featured: true,
      display_order: 1,
    },
    {
      id: "priya",
      name: "Priya Patel",
      role: "SDE at Amazon",
      company: "Amazon",
      message: "The handwritten notes with clear diagrams made complex topics like DP and Graphs so much easier to understand. Highly recommend!",
      rating: 5,
      image_url: null,
      is_featured: true,
      display_order: 2,
    },
    {
      id: "arjun",
      name: "Arjun Mehta",
      role: "CS Student, IIT Delhi",
      company: "IIT Delhi",
      message: "I loved the free preview feature — it helped me decide which notes to buy. The curated problem sets are gold for interview prep.",
      rating: 5,
      image_url: null,
      is_featured: true,
      display_order: 3,
    },
  ];

  const list = items.length > 0 ? items : fallback;

  return (
    <section className="py-12 sm:py-20 scroll-mt-4" id="testimonials">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto mb-8 sm:mb-14 max-w-2xl text-center"
        >
          <h2 className="mb-3 sm:mb-4 font-heading text-2xl sm:text-3xl md:text-4xl font-bold">
            What Our Learners Say
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground px-4">
            Trusted by students and professionals at top tech companies
          </p>
        </motion.div>

        <div className="relative">
          {loadError && (
            <div className="mx-auto mb-4 max-w-2xl text-center text-xs text-muted-foreground">
              Unable to load testimonials from server. Showing sample testimonials.
            </div>
          )}
          <div
            ref={ref}
            className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth gap-5 pb-6 pt-2"
            style={{
              scrollbarWidth: "none",
              paddingLeft: "max(1.5rem, calc((100vw - 1280px) / 2 + 1.5rem))",
              paddingRight: "max(1.5rem, calc((100vw - 1280px) / 2 + 1.5rem))",
            } as React.CSSProperties}
          >
            {(loading ? [] : list).map((t, i) => {
              const roleLine = (() => {
                const role = t.role?.trim();
                const company = t.company?.trim();
                if (role && company) {
                  const isStudent = /student/i.test(role);
                  return `${role} ${isStudent ? "•" : "@"} ${company}`;
                }
                return role || company || "";
              })();

              return (
                <motion.div
                  key={t.id || `${t.name}-${i}`}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06 }}
                  className="snap-start shrink-0 w-[260px] sm:w-[340px] rounded-2xl border border-border/50 bg-card p-4 sm:p-6 shadow-card flex flex-col items-center text-center"
                >
                  {/* Profile Image */}
                  <div className="mb-2 sm:mb-4 relative">
                    {t.image_url ? (
                      <img
                        src={t.image_url}
                        alt={t.name}
                        className="h-20 w-20 sm:h-24 w-24 rounded-full object-cover border-2 sm:border-4 border-primary/20 shadow-lg"
                      />
                    ) : (
                      <div className="h-20 w-20 sm:h-24 w-24 rounded-full bg-muted flex items-center justify-center font-bold text-xl sm:text-2xl border-2 sm:border-4 border-primary/20 shadow-lg">
                        {t.name?.[0] ?? "?"}
                      </div>
                    )}
                    {t.is_featured && (
                      <div className="absolute -bottom-1 -right-1 bg-emerald-500 rounded-full p-0.5">
                        <CheckCircle className="h-4 w-4 text-white" />
                      </div>
                    )}
                  </div>

                  {/* Name & Role */}
                  <div className="mb-3">
                    <div className="font-heading text-base font-bold">{t.name}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{roleLine}</div>
                  </div>

                  {/* Stars */}
                  <div className="mb-3 sm:mb-4 flex gap-0.5 justify-center">
                    {Array.from({ length: Math.max(0, Math.min(5, t.rating || 0)) }).map((_, j) => (
                      <Star key={j} className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-accent text-accent" />
                    ))}
                  </div>

                  {/* Message */}
                  <p className="text-sm text-muted-foreground leading-relaxed">"{t.message}"</p>
                </motion.div>
              );
            })}
          </div>

          {canLeft && (
            <button
              aria-label="Scroll left"
              onClick={() => scrollByAmount(-360)}
              className="group absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/3 rounded-full border border-border/50 bg-card/70 backdrop-blur-md shadow-lg w-10 h-10 items-center justify-center transition-transform hover:scale-110 hover:shadow-xl hidden sm:flex"
            >
              <ArrowLeft className="h-5 w-5 text-foreground/80 group-hover:text-foreground" />
            </button>
          )}
          {canRight && (
            <button
              aria-label="Scroll right"
              onClick={() => scrollByAmount(360)}
              className="group absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/3 rounded-full border border-border/50 bg-card/70 backdrop-blur-md shadow-lg w-10 h-10 items-center justify-center transition-transform hover:scale-110 hover:shadow-xl hidden sm:flex"
            >
              <ArrowRight className="h-5 w-5 text-foreground/80 group-hover:text-foreground" />
            </button>
          )}
        </div>

        {/* Share Review CTA - Floating Pill */}
        <div className="mt-6 sm:mt-10 flex justify-center">
          <div className="inline-flex items-center gap-3 sm:gap-4 bg-card/60 backdrop-blur-sm border border-border/50 rounded-full px-4 py-2 sm:px-6 sm:py-3 shadow-md transition-all">
            <span className="text-xs sm:text-sm font-medium text-muted-foreground whitespace-nowrap">⭐ Loved AlgoSummit?</span>
            <SubmitReviewDialog onSubmit={async (payload) => {
              const { error } = await supabase.from("testimonials").insert([{
                name: payload.name,
                role: payload.role || null,
                company: payload.company || null,
                message: payload.message,
                rating: payload.rating,
                image_url: payload.image_url || null,
                is_featured: false,
                display_order: (items?.length ?? 0) + 100
              }]);
              if (!error) {
                const { data } = await supabase
                  .from("testimonials")
                  .select("*")
                  .order("display_order", { ascending: true });
                setItems(((data ?? []) as any[]).map((r: any) => ({ ...r, rating: Number(r.rating ?? 5) })));
              }
              return { error: error?.message || null };
            }} />
          </div>
        </div>

      </div>
    </section>
  );
}

function SubmitReviewDialog({ onSubmit }: {
  onSubmit: (p: {
    name: string; role?: string; company?: string; message: string; rating: number; image_url?: string;
  }) => Promise<{ error: string | null }>
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [company, setCompany] = useState("");
  const [message, setMessage] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const submit = async () => {
    setSubmitting(true);
    setErr(null);

    let uploadedImageUrl: string | undefined = undefined;

    if (imageFile) {
      const fileExt = imageFile.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("testimonial-images")
        .upload(fileName, imageFile, { upsert: true });

      if (uploadError) {
        setErr("Image upload failed: " + uploadError.message);
        setSubmitting(false);
        return;
      }

      const { data: urlData } = supabase.storage
        .from("testimonial-images")
        .getPublicUrl(uploadData.path);

      uploadedImageUrl = urlData.publicUrl;
    }

    const res = await onSubmit({ name, role, company, message, rating, image_url: uploadedImageUrl });
    if (res.error) {
      setErr(res.error);
    } else {
      setOpen(false);
      setName(""); setRole(""); setCompany(""); setMessage("");
      setImageFile(null); setImagePreview(null); setRating(5);
    }
    setSubmitting(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="rounded-full">Share Your Review</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share Your Experience</DialogTitle>
          <DialogDescription>We'll feature the best reviews on this page.</DialogDescription>
        </DialogHeader>

        <div className="grid gap-3">
          <div className="grid gap-1.5">
            <label className="text-sm font-medium">Name</label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <label className="text-sm font-medium">Role</label>
              <Input value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g., SDE, CS Student" />
            </div>
            <div className="grid gap-1.5">
              <label className="text-sm font-medium">Company / College</label>
              <Input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="e.g., Google / IIT Delhi" />
            </div>
          </div>
          <div className="grid gap-1.5">
            <label className="text-sm font-medium">Message</label>
            <Textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Write a short review…" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <label className="text-sm font-medium">Rating (0–5)</label>
              <Input type="number" min={0} max={5} value={rating} onChange={(e) => setRating(Number(e.target.value))} />
            </div>
            <div className="grid gap-1.5">
              <label className="text-sm font-medium">Profile Photo</label>
              <Input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0] ?? null;
                  setImageFile(file);
                  if (file) setImagePreview(URL.createObjectURL(file));
                  else setImagePreview(null);
                }}
              />
            </div>
          </div>
          {imagePreview && (
            <div className="flex items-center gap-3">
              <img src={imagePreview} alt="preview" className="h-12 w-12 rounded-full object-cover border" />
              <span className="text-xs text-muted-foreground">Preview</span>
            </div>
          )}
          {err && <div className="text-xs text-destructive">{err}</div>}
        </div>

        <DialogFooter>
          <Button onClick={submit} disabled={submitting || !name || !message}>
            {submitting ? "Submitting…" : "Submit"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}