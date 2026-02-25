import { BookOpen } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="border-t border-border/50 bg-card/50 py-12">
      <div className="container">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link to="/" className="mb-3 flex items-center gap-2 font-heading text-xl font-bold">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-hero-gradient">
                <BookOpen className="h-5 w-5 text-primary-foreground" />
              </div>
              <span>DSANotes</span>
            </Link>
            <p className="max-w-sm text-sm text-muted-foreground">
              Structured DSA notes, curated problem sets, and roadmaps to help you crack coding interviews.
            </p>
          </div>

          <div>
            <h4 className="mb-3 font-heading text-sm font-bold">Quick Links</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#topic-wise" className="hover:text-foreground transition-colors">Topic-Wise DSA</a></li>
              <li><a href="#pattern-wise" className="hover:text-foreground transition-colors">Pattern-Wise DSA</a></li>
              <li><a href="#why-notes" className="hover:text-foreground transition-colors">Why My Notes</a></li>
              <li><a href="#testimonials" className="hover:text-foreground transition-colors">Testimonials</a></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 font-heading text-sm font-bold">Account</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/login" className="hover:text-foreground transition-colors">Login</Link></li>
              <li><Link to="/signup" className="hover:text-foreground transition-colors">Sign Up</Link></li>
              <li><Link to="/dashboard" className="hover:text-foreground transition-colors">Dashboard</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-border/50 pt-6 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} DSANotes. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
