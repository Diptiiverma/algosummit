import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff, Loader2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import Logo from "@/components/Logo";

type AuthView = "login" | "forgot-password" | "verify-otp" | "new-password" | "success";

export default function Login() {
  const [view, setView] = useState<AuthView>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const signingIn = useRef(false);

  const { signIn, resetPassword, verifyResetOtp, updatePassword, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? "/dashboard";

  useEffect(() => {
    if (signingIn.current && !authLoading && user) {
      signingIn.current = false;
      setLoading(false);
      navigate(from, { replace: true });
    }
  }, [authLoading, user, from, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    signingIn.current = true;
    const { error } = await signIn(email, password);
    if (error) {
      signingIn.current = false;
      setError(error);
      setLoading(false);
    }
  };

  const handleSendResetCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError("Please enter your email address.");
      return;
    }
    setError("");
    setLoading(true);
    const { error } = await resetPassword(email);
    setLoading(false);
    if (error) {
      setError(error);
    } else {
      setView("verify-otp");
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length < 6) {
      setError("Please enter the 6-digit code.");
      return;
    }
    setError("");
    setLoading(true);
    const { error } = await verifyResetOtp(email, otp);
    setLoading(false);
    if (error) {
      setError(error);
    } else {
      setView("new-password");
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setError("");
    setLoading(true);
    const { error } = await updatePassword(newPassword);
    setLoading(false);
    if (error) {
      setError(error);
    } else {
      setView("success");
    }
  };

  const evalPasswordStrength = (pwd: string) => {
    if (!pwd) return 0;
    let strength = 0;
    if (pwd.length >= 8) strength++;
    if (/[A-Z]/.test(pwd)) strength++;
    if (/[0-9]/.test(pwd)) strength++;
    if (/[^A-Za-z0-9]/.test(pwd)) strength++;
    return strength;
  };

  const pwdStrength = evalPasswordStrength(newPassword);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4">
      <Link to="/" className="flex items-center gap-2 mb-8 font-heading text-xl font-bold">
        <Logo alt="AlgoSummit" />
        <span>Algo<span className="text-gradient">Summit</span></span>
      </Link>

      <motion.div
        key={view}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md rounded-2xl border border-border/50 bg-card p-8 shadow-card"
      >
        {view === "login" && (
          <>
            <h1 className="font-heading text-2xl font-bold mb-1 text-center">Welcome back</h1>
            <p className="text-sm text-muted-foreground text-center mb-7">Sign in to your account</p>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-500/10 border border-red-500 text-red-400 px-4 py-3 rounded-lg flex items-center gap-2 mb-6 text-sm"
              >
                <span>⚠️</span>
                <p>{error === "Invalid login credentials" ? "Invalid password. Please try again." : error}</p>
              </motion.div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Email</label>
                <Input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className={error ? "border-red-500 focus-visible:ring-red-500" : ""}
                  required
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-1.5 block">Password</label>
                <div className="relative">
                  <Input
                    type={showPw ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className={error ? "border-red-500 focus-visible:ring-red-500" : ""}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(s => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <div className="flex justify-end mt-1.5">
                  <button
                    type="button"
                    onClick={() => { setView("forgot-password"); setError(""); }}
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
              </div>

              <Button variant="hero" type="submit" className="w-full" disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <ArrowRight className="h-4 w-4 mr-2" />}
                {loading ? "Signing in..." : "Sign In"}
              </Button>
            </form>
          </>
        )}

        {view === "forgot-password" && (
          <>
            <button
              onClick={() => setView("login")}
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6"
            >
              <ArrowRight className="h-4 w-4 rotate-180" /> Back to Sign In
            </button>
            <h1 className="font-heading text-2xl font-bold mb-1 text-center">Forgot password?</h1>
            <p className="text-sm text-muted-foreground text-center mb-7">Enter your email and we'll send a reset OTP.</p>

            <form onSubmit={handleSendResetCode} className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Email address</label>
                <Input
                  type="email"
                  placeholder="correct@demo.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                />
              </div>

              {error && (
                <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">{error}</p>
              )}

              <Button variant="hero" type="submit" className="w-full" disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <span className="mr-2">📧</span>}
                {loading ? "Sending..." : "Send Reset Code"}
              </Button>
            </form>
          </>
        )}

        {view === "verify-otp" && (
          <>
            <button
              onClick={() => setView("forgot-password")}
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6"
            >
              <ArrowRight className="h-4 w-4 rotate-180" /> Change email
            </button>
            <h1 className="font-heading text-2xl font-bold mb-1 text-center">Check your mail</h1>
            <p className="text-sm text-muted-foreground text-center mb-7">
              We sent a 6-digit code to <span className="font-bold text-foreground">{email}</span>
            </p>

            <form onSubmit={handleVerifyCode} className="space-y-6">
              <div className="flex justify-between gap-2">
                {[...Array(6)].map((_, i) => (
                  <input
                    key={i}
                    type="text"
                    maxLength={1}
                    className="w-12 h-12 text-center text-xl font-bold bg-[#1f1f2e] border border-white/5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50"
                    value={otp[i] || ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (!/[0-9]/.test(val) && val !== "") return;
                      const newOtp = otp.split("");
                      newOtp[i] = val;
                      setOtp(newOtp.join(""));
                      if (val && e.target.nextSibling) {
                        (e.target.nextSibling as HTMLInputElement).focus();
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Backspace" && !otp[i] && (e.target as HTMLInputElement).previousSibling) {
                        ((e.target as HTMLInputElement).previousSibling as HTMLInputElement).focus();
                      }
                    }}
                  />
                ))}
              </div>

              {error && (
                <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">{error}</p>
              )}

              <Button variant="hero" type="submit" className="w-full" disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <span className="mr-2">✓</span>}
                {loading ? "Verifying..." : "Verify Code"}
              </Button>

              <p className="text-center text-xs text-muted-foreground">
                Didn't receive it? <button type="button" onClick={handleSendResetCode} className="text-primary font-medium hover:underline">Resend in 29s</button>
              </p>
            </form>
          </>
        )}

        {view === "new-password" && (
          <>
            <h1 className="font-heading text-2xl font-bold mb-1 text-center">New password</h1>
            <p className="text-sm text-muted-foreground text-center mb-7">Choose a strong password for your account.</p>

            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">New Password</label>
                <div className="relative">
                  <Input
                    type={showPw ? "text" : "password"}
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(s => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  >
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <div className="flex gap-1 mt-2">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className={`h-1 flex-1 rounded-full ${i <= pwdStrength ? "bg-emerald-500" : "bg-white/10"}`} />
                  ))}
                </div>
                <p className={`text-[10px] mt-1 font-bold uppercase tracking-wider ${pwdStrength >= 3 ? "text-emerald-500" : "text-muted-foreground"}`}>
                  {pwdStrength === 0 ? "Empty" : pwdStrength <= 2 ? "Weak" : "Strong"}
                </p>
              </div>

              <div>
                <label className="text-sm font-medium mb-1.5 block">Confirm Password</label>
                <div className="relative">
                  <Input
                    type={showPw ? "text" : "password"}
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              {error && (
                <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">{error}</p>
              )}

              <Button variant="hero" type="submit" className="w-full" disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <span className="mr-2">🔒</span>}
                {loading ? "Updating..." : "Reset Password"}
              </Button>
            </form>
          </>
        )}

        {view === "success" && (
          <div className="text-center py-4">
            <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-emerald-500/20 text-emerald-500">
              <span className="text-3xl">✓</span>
            </div>
            <h1 className="font-heading text-2xl font-bold mb-2">Password Reset!</h1>
            <p className="text-sm text-muted-foreground mb-8">Your password has been updated successfully. You can now sign in.</p>
            <Button variant="hero" onClick={() => setView("login")} className="w-full">
              <ArrowRight className="h-4 w-4 mr-2" /> Back to Sign In
            </Button>
          </div>
        )}

        {view === "login" && (
          <p className="mt-6 text-center text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Link to="/signup" className="font-medium text-primary hover:underline">
              Sign up
            </Link>
          </p>
        )}
      </motion.div>
    </div>
  );
}

