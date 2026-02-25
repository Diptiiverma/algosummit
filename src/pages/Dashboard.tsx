import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { BookOpen, Download, LogOut, User } from "lucide-react";
import type { User as SupaUser } from "@supabase/supabase-js";

export default function DashboardPage() {
  const [user, setUser] = useState<SupaUser | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
      if (!session?.user) navigate("/login");
    });
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
      if (!session?.user) navigate("/login");
    });
    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  if (loading) return <div className="flex min-h-screen items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>;

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b border-border/50 bg-card/80 backdrop-blur-xl">
        <div className="container flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-heading text-xl font-bold">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-hero-gradient">
              <BookOpen className="h-5 w-5 text-primary-foreground" />
            </div>
            DSANotes
          </Link>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">{user?.email}</span>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="mr-1 h-4 w-4" /> Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="container py-10">
        <h1 className="mb-8 font-heading text-3xl font-bold">My Dashboard</h1>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-border/50 bg-card p-6 shadow-card">
            <User className="mb-3 h-8 w-8 text-primary" />
            <h3 className="mb-1 font-heading text-lg font-bold">Profile</h3>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
            <p className="text-xs text-muted-foreground mt-1">Member since {new Date(user?.created_at ?? "").toLocaleDateString()}</p>
          </div>

          <div className="rounded-2xl border border-border/50 bg-card p-6 shadow-card md:col-span-2">
            <Download className="mb-3 h-8 w-8 text-primary" />
            <h3 className="mb-1 font-heading text-lg font-bold">Purchased Notes</h3>
            <p className="text-sm text-muted-foreground">
              Your purchased notes will appear here after you make a purchase.
            </p>
            <Button variant="hero" size="sm" className="mt-4" asChild>
              <Link to="/#topic-wise">Browse Notes</Link>
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
