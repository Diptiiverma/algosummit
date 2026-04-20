import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ShieldCheck, Eye, EyeOff, Zap, 
  Loader2, ArrowLeft, Lock, 
  ShieldAlert, Fingerprint, History
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";

export default function Settings() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isUpdating, setIsUpdating] = useState(false);
  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: "",
  });
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const getPasswordStrength = (pwd: string) => {
    if (pwd.length === 0) return "";
    if (pwd.length < 8) return "Weak";
    const hasNum = /\d/.test(pwd);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pwd);
    const hasUpper = /[A-Z]/.test(pwd);
    if (hasNum && hasSpecial && hasUpper && pwd.length >= 12) return "Strong";
    if ((hasNum || hasSpecial) && pwd.length >= 8) return "Medium";
    return "Weak";
  };

  const pwdStrength = getPasswordStrength(passwords.new);

  const handleChangePassword = async () => {
    if (passwords.new !== passwords.confirm) {
      toast.error("New passwords do not match");
      return;
    }

    setIsUpdating(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: passwords.new
      });

      if (error) throw error;
      
      toast.success("Password updated successfully! 🔒");
      setPasswords({ current: "", new: "", confirm: "" });
    } catch (err: any) {
      toast.error(err.message || "Failed to update password");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container max-w-4xl py-12 px-4 sm:px-6">
        <div className="flex items-center justify-between mb-10">
          <button 
            onClick={() => navigate(-1)}
            className="group flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <div className="p-2 rounded-xl bg-muted/50 group-hover:bg-primary/10 group-hover:text-primary transition-all">
              <ArrowLeft size={18} />
            </div>
            <span className="font-bold text-sm tracking-tight">Back</span>
          </button>
          
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
              <ShieldCheck size={20} />
            </div>
            <h1 className="text-2xl font-black font-heading tracking-tight">Account Security</h1>
          </div>
        </div>

        <div className="flex justify-center">
          <div className="w-full max-w-md">
            <Card className="p-7 shadow-xl shadow-emerald-500/5 border-emerald-500/10">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                  <Lock size={20} />
                </div>
                <h3 className="text-xl font-black font-heading tracking-tight">Update Password</h3>
              </div>
              
              <div className="space-y-6">
                {[
                  { label: "Current Password", key: "current" },
                  { label: "New Password", key: "new" },
                  { label: "Confirm New Password", key: "confirm" },
                ].map((field) => (
                  <div key={field.key} className="space-y-2">
                    <label className="text-[11px] font-black uppercase tracking-[0.15em] text-muted-foreground ml-1">
                      {field.label}
                    </label>
                    <div className="relative group/input">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within/input:text-emerald-500 transition-colors" size={18} />
                      <input
                        type={showPassword[field.key as keyof typeof showPassword] ? "text" : "password"}
                        value={passwords[field.key as keyof typeof passwords]}
                        onChange={(e) => setPasswords(prev => ({ ...prev, [field.key]: e.target.value }))}
                        className="w-full h-14 bg-muted/40 border-2 border-transparent focus:border-emerald-500/20 rounded-2xl px-12 text-sm focus:outline-none focus:ring-4 focus:ring-emerald-500/5 transition-all font-mono tracking-widest"
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(prev => ({ ...prev, [field.key]: !prev[field.key as keyof typeof showPassword] }))}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-emerald-500 transition-colors p-2"
                      >
                        {showPassword[field.key as keyof typeof showPassword] ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>

                    {field.key === "new" && passwords.new.length > 0 && (
                      <div className="flex items-center gap-2 mt-2 px-1">
                        <div className="flex-1 h-1.5 rounded-full bg-muted relative overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ 
                              width: pwdStrength === "Weak" ? "33%" : pwdStrength === "Medium" ? "66%" : "100%",
                              backgroundColor: pwdStrength === "Weak" ? "#ef4444" : pwdStrength === "Medium" ? "#f59e0b" : "#10b981"
                            }}
                            className="absolute top-0 left-0 h-full"
                          />
                        </div>
                        <span className={`text-[10px] font-black uppercase tracking-wider ${
                          pwdStrength === "Weak" ? "text-red-500" : pwdStrength === "Medium" ? "text-orange-500" : "text-emerald-500"
                        }`}>
                          {pwdStrength}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="bg-emerald-500/5 p-6 rounded-2xl border-2 border-emerald-500/10 flex items-start gap-4 mt-8">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 shrink-0">
                  <Zap size={20} />
                </div>
                <div className="text-[12px] font-semibold text-emerald-700/80 dark:text-emerald-400/90 leading-relaxed italic">
                  {passwords.new && pwdStrength !== "Strong"
                    ? "Security Check: Mix uppercase, numbers & special characters for maximum safety."
                    : "Pro Tip: Use a password that's at least 12 characters long for elite protection."}
                </div>
              </div>

              <div className="mt-10 pt-6 border-t border-border/50 flex flex-col sm:flex-row gap-4 justify-between items-center">
                <button
                  onClick={() => navigate("/login")}
                  className="text-[13px] font-bold text-primary hover:text-primary-dark hover:underline underline-offset-4"
                >
                  Forgot your password? Reset via email →
                </button>
                <Button 
                  onClick={handleChangePassword}
                  disabled={isUpdating || !passwords.new || pwdStrength !== "Strong" || passwords.new !== passwords.confirm}
                  className="h-14 px-10 rounded-2xl font-black text-[13px] uppercase tracking-widest bg-emerald-500 hover:bg-emerald-600 text-white border-0 shadow-xl shadow-emerald-500/25 transition-all"
                >
                  {isUpdating ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Verifying...</> : "Update Security"}
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
