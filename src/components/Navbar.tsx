import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Menu, X, ChevronDown, Sun, Moon, User,
  LayoutDashboard, Settings, LogOut, ShieldCheck,
  Eye, EyeOff, Bell, BookOpen
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from "@/components/ui/dropdown-menu";
import { motion, AnimatePresence } from "framer-motion";
import Logo from "@/components/Logo";
import { useTheme } from "next-themes";
import { useAuth } from "@/contexts/AuthContext";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { useNotifications } from "@/hooks/userdashboard";
import NotificationDropdown from "@/components/NotificationDropdown";

const otherLinks = [
  { label: "Roadmap", href: "/roadmap" },
  { label: "Store", href: "/store" },
  { label: "Resources", href: "/#resources" },
];

const practiceLinks = [
  { label: "Topic-wise DSA", href: "/#topic-wise" },
  { label: "Pattern-wise DSA", href: "/#pattern-wise" },
  { label: "Company Interview Sets", href: "/#company-sets" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const { user, profile, isAdmin, isTrueAdmin, viewAsUser, setViewAsUser, signOut, loading } = useAuth();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const { data: notifications } = useNotifications(user?.id ?? "");
  const unreadCount = notifications?.filter(n => !n.is_read).length ?? 0;

  return (
    <nav className="sticky top-0 z-50 border-b border-border/50 bg-card/80 backdrop-blur-xl">
      <div className="container flex h-16 items-center justify-between">
        <a href="/" className="flex items-center gap-2 font-heading text-xl font-bold">
          <Logo alt="AlgoSummit" />
          <span>Algo<span className="text-gradient">Summit</span></span>
        </a>

        {/* Desktop */}
        <div className="hidden items-center gap-0.5 lg:flex">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-1 rounded-full px-4 py-1.5 text-sm font-medium text-muted-foreground transition-all duration-200 hover:bg-yellow-100/70 hover:text-yellow-800 dark:hover:bg-yellow-400/10 dark:hover:text-yellow-300 focus:outline-none">
                Practice <ChevronDown className="h-3.5 w-3.5 mt-0.5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-52">
              <DropdownMenuItem asChild>
                <a href="/#topic-wise" className="cursor-pointer">Topic-Wise DSA</a>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <a href="/#pattern-wise" className="cursor-pointer">Pattern-Wise DSA</a>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <a href="/#company-sets" className="cursor-pointer">Company Interview Sets</a>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          {otherLinks.map((link) => (
            link.href.startsWith("/") && !link.href.startsWith("/#") ? (
              <Link
                key={link.href}
                to={link.href}
                className="rounded-full px-4 py-1.5 text-sm font-medium text-muted-foreground transition-all duration-200 hover:bg-yellow-100/70 hover:text-yellow-800 dark:hover:bg-yellow-400/10 dark:hover:text-yellow-300"
              >
                {link.label}
              </Link>
            ) : (
              <a
                key={link.href}
                href={link.href}
                className="rounded-full px-4 py-1.5 text-sm font-medium text-muted-foreground transition-all duration-200 hover:bg-yellow-100/70 hover:text-yellow-800 dark:hover:bg-yellow-400/10 dark:hover:text-yellow-300"
              >
                {link.label}
              </a>
            )
          ))}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <button
            onClick={() => setTheme(isDark ? "light" : "dark")}
            aria-label="Toggle dark mode"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border/60 bg-muted/50 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <AnimatePresence mode="wait" initial={false}>
              {isDark ? (
                <motion.span
                  key="sun"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Sun className="h-4 w-4" />
                </motion.span>
              ) : (
                <motion.span
                  key="moon"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Moon className="h-4 w-4" />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
          {!loading && (user ? (
            <div className="flex items-center gap-4">
              <div className="relative">
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className={`relative p-2 rounded-full transition-all group ${showNotifications ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`}
                >
                  <Bell className="h-5 w-5 group-hover:scale-110 transition-transform" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5 items-center justify-center rounded-full bg-primary border-2 border-card shadow-lg animate-in zoom-in-50 duration-300" />
                  )}
                </button>

                <AnimatePresence>
                  {showNotifications && (
                    <>
                      <div className="fixed inset-0 z-[105]" onClick={() => setShowNotifications(false)} />
                      <NotificationDropdown 
                        userId={user.id} 
                        onClose={() => setShowNotifications(false)} 
                      />
                    </>
                  )}
                </AnimatePresence>
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 rounded-full p-0.5 pr-3 bg-muted/50 border border-border/50 hover:bg-muted transition-all duration-200 focus:outline-none group">
                    <Avatar className="h-8 w-8 border-2 border-primary/20 group-hover:border-primary/40 transition-colors">
                      <AvatarImage src={profile?.avatar_url} />
                      <AvatarFallback className="bg-gradient-to-br from-primary/20 to-purple-500/20 text-primary text-xs font-bold">
                        {(profile?.full_name || user?.email || "U").charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col items-start pr-1">
                      <div className="flex items-center gap-1.5 leading-none">
                        <span className="text-xs font-black text-foreground">
                          {profile?.username || profile?.full_name || user?.email?.split('@')[0]}
                        </span>
                      </div>
                    </div>
                    <ChevronDown className="h-3 w-3 text-muted-foreground group-hover:text-foreground transition-colors" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64 p-2 rounded-2xl border-border/60 shadow-2xl backdrop-blur-xl">
                  <DropdownMenuLabel className="flex flex-col gap-1 px-3 py-2">
                    <p className="text-sm font-bold text-foreground truncate">{profile?.full_name || "Profile"}</p>
                    <p className="text-[11px] font-medium text-muted-foreground truncate">{user?.email}</p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="my-2 bg-border/40" />
                  
                  <div className="px-1.5 py-1.5 space-y-0.5">
                    <DropdownMenuItem asChild>
                      <Link to="/profile" className="flex items-center gap-2.5 px-3 py-2 cursor-pointer rounded-xl hover:bg-primary/5 hover:text-primary transition-all">
                        <User className="h-4 w-4" />
                        <span className="text-sm font-medium">My Profile</span>
                      </Link>
                    </DropdownMenuItem>
                    {isTrueAdmin ? (
                      <DropdownMenuItem
                        onClick={() => {
                          setViewAsUser(false);
                          navigate("/admin");
                        }}
                        className="flex items-center gap-2.5 px-3 py-2 cursor-pointer rounded-xl hover:bg-primary/5 hover:text-primary transition-all"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        <span className="text-sm font-medium">Admin Dashboard</span>
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem asChild>
                        <Link to="/dashboard" className="flex items-center gap-2.5 px-3 py-2 cursor-pointer rounded-xl hover:bg-primary/5 hover:text-primary transition-all">
                          <LayoutDashboard className="h-4 w-4" />
                          <span className="text-sm font-medium">User Dashboard</span>
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem asChild>
                      <Link to="/settings" className="flex items-center gap-2.5 px-3 py-2 cursor-pointer rounded-xl hover:bg-primary/5 hover:text-primary transition-all">
                        <Settings className="h-4 w-4" />
                        <span className="text-sm font-medium">Settings</span>
                      </Link>
                    </DropdownMenuItem>
                  </div>

                  {isTrueAdmin && (
                    <>
                      <DropdownMenuSeparator className="my-2 bg-border/40" />
                      <div className="px-3 py-2 pb-1">
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Admin Controls</p>
                      </div>
                      <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-orange-500/5 border border-orange-500/10">
                        <div className="flex items-center gap-2.5">
                          {viewAsUser ? <EyeOff className="h-4 w-4 text-orange-500" /> : <Eye className="h-4 w-4 text-orange-500" />}
                          <span className="text-xs font-bold text-orange-600">
                            {viewAsUser ? "Exit User View" : "Switch to User View"}
                          </span>
                        </div>
                        <Switch
                          checked={viewAsUser}
                          onCheckedChange={setViewAsUser}
                          className="data-[state=checked]:bg-orange-500"
                        />
                      </div>
                    </>
                  )}

                  <DropdownMenuSeparator className="my-2 bg-border/40" />
                  <DropdownMenuItem onClick={() => signOut()} className="flex items-center gap-2.5 px-3 py-2 cursor-pointer rounded-xl text-red-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 transition-all font-bold">
                    <LogOut className="h-4 w-4" />
                    <span className="text-sm">Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" asChild className="rounded-full font-bold px-5">
                <Link to="/login">Log in</Link>
              </Button>
              <Button size="sm" asChild className="rounded-full font-bold px-6 bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20">
                <Link to="/signup">Get Started</Link>
              </Button>
            </div>
          ))}
        </div>

        {/* Mobile toggle & notification bell */}
        <div className="flex lg:hidden items-center gap-2">
          {user && (
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className={`relative p-2 rounded-full transition-all group ${showNotifications ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"}`}
              >
                <Bell className="h-5.5 w-5.5 group-hover:scale-110 transition-transform" />
                {unreadCount > 0 && (
                  <span className="absolute top-2 right-2 flex h-2.5 w-2.5 items-center justify-center rounded-full bg-primary border-2 border-card shadow-lg animate-in zoom-in-50 duration-300" />
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <>
                    <div className="fixed inset-0 z-[105]" onClick={() => setShowNotifications(false)} />
                    <NotificationDropdown 
                      userId={user.id} 
                      onClose={() => setShowNotifications(false)} 
                    />
                  </>
                )}
              </AnimatePresence>
            </div>
          )}
          <button
            onClick={() => setOpen(!open)}
            className="rounded-lg p-2 text-foreground"
            aria-label="Toggle menu"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-border/50 bg-card lg:hidden"
          >
            <div className="container flex flex-col gap-1 py-4">
              <div className="rounded-lg px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Practice</div>
              <a
                href="/#topic-wise"
                onClick={() => setOpen(false)}
                className="rounded-lg px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-yellow-100/70 hover:text-yellow-800 dark:hover:bg-yellow-400/10 dark:hover:text-yellow-300"
              >
                Topic-Wise DSA
              </a>
              <a
                href="/#pattern-wise"
                onClick={() => setOpen(false)}
                className="rounded-lg px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-yellow-100/70 hover:text-yellow-800 dark:hover:bg-yellow-400/10 dark:hover:text-yellow-300"
              >
                Pattern-Wise DSA
              </a>
              <a
                href="/#company-sets"
                onClick={() => setOpen(false)}
                className="rounded-lg px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-yellow-100/70 hover:text-yellow-800 dark:hover:bg-yellow-400/10 dark:hover:text-yellow-300"
              >
                Company Interview Sets
              </a>
              <div className="my-1 h-px bg-border/50" />
              {otherLinks.map((link) => (
                link.href.startsWith("/") && !link.href.startsWith("/#") ? (
                  <Link
                    key={link.href}
                    to={link.href}
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-3 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-yellow-100/70 hover:text-yellow-800 dark:hover:bg-yellow-400/10 dark:hover:text-yellow-300"
                  >
                    {link.label}
                  </Link>
                ) : (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-3 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-yellow-100/70 hover:text-yellow-800 dark:hover:bg-yellow-400/10 dark:hover:text-yellow-300"
                  >
                    {link.label}
                  </a>
                )
              ))}
              <div className="mt-3 flex flex-col gap-2">
                {user ? (
                  <div className="flex flex-col gap-3 p-2 bg-muted/30 rounded-2xl border border-border/50">
                    <div className="flex items-center gap-3 p-2">
                      <Avatar className="h-10 w-10 border-2 border-primary/20">
                        <AvatarImage src={profile?.avatar_url} />
                        <AvatarFallback className="bg-primary/10 text-primary font-bold">
                          {(profile?.full_name || user?.email || "U").charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-foreground leading-none">
                          {profile?.username || profile?.full_name || "User"}
                        </span>
                        <span className="text-[10px] text-muted-foreground font-medium">{user?.email}</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {isTrueAdmin ? (
                        <Button variant="outline" size="sm"
                          onClick={() => {
                            setViewAsUser(false);
                            navigate("/admin");
                            setOpen(false);
                          }}
                          className="justify-start gap-2 h-10 rounded-xl"
                        >
                          <ShieldCheck className="h-4 w-4" /> Admin Dashboard
                        </Button>
                      ) : (
                        <Button variant="outline" size="sm" asChild className="justify-start gap-2 h-10 rounded-xl">
                          <Link to="/dashboard" onClick={() => setOpen(false)}>
                            <LayoutDashboard className="h-4 w-4" /> User Dashboard
                          </Link>
                        </Button>
                      )}
                      <Button variant="outline" size="sm" asChild className="justify-start gap-2 h-10 rounded-xl">
                        <Link to="/profile" onClick={() => setOpen(false)}>
                          <User className="h-4 w-4" /> Profile
                        </Link>
                      </Button>
                    </div>
                    <Button variant="destructive" size="sm" className="w-full h-10 rounded-xl font-bold gap-2" onClick={() => { signOut(); setOpen(false); }}>
                      <LogOut className="h-4 w-4" /> Logout
                    </Button>
                  </div>
                ) : (
                  <>
                    <Button variant="outline" asChild>
                      <Link to="/login">Log in</Link>
                    </Button>
                    <Button variant="hero" asChild>
                      <Link to="/signup">Get Started</Link>
                    </Button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
