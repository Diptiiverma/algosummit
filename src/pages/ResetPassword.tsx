import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ShieldCheck, Eye, EyeOff, CheckCircle2, ArrowLeft } from "lucide-react";
import { supabase } from "@/lib/supabase";
import Logo from "@/components/Logo";

export default function ResetPassword() {
    const navigate = useNavigate();
    const [passwords, setPasswords] = useState({ new: "", confirm: "" });
    const [showPassword, setShowPassword] = useState({ new: false, confirm: false });
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    // Check if we are in a reset session
    useEffect(() => {
        supabase.auth.onAuthStateChange(async (event, session) => {
            if (event === "PASSWORD_RECOVERY") {
                // We are in the right place
            }
        });
    }, []);

    const evalPasswordStrength = (pwd: string) => {
        if (!pwd) return "";
        const hasLowercase = /[a-z]/.test(pwd);
        const hasUppercase = /[A-Z]/.test(pwd);
        const hasNumber = /\d/.test(pwd);
        const hasSpecial = /[@$!%*?&]/.test(pwd);
        const isLongEnough = pwd.length >= 8;
        const conditionsMet = [hasLowercase, hasUppercase, hasNumber, hasSpecial, isLongEnough].filter(Boolean).length;
        if (conditionsMet <= 2) return "Weak";
        if (conditionsMet <= 4) return "Medium";
        return "Strong";
    };

    const pwdStrength = evalPasswordStrength(passwords.new);
    const getPwdStrengthColor = () => {
        if (pwdStrength === "Weak") return "text-red-500 bg-red-500/10 border-red-500/20";
        if (pwdStrength === "Medium") return "text-orange-500 bg-orange-500/10 border-orange-500/20";
        if (pwdStrength === "Strong") return "text-emerald-500 bg-emerald-500/10 border-emerald-500/20";
        return "";
    };

    const handleReset = async (e: React.FormEvent) => {
        e.preventDefault();
        if (passwords.new !== passwords.confirm) {
            alert("Passwords do not match!");
            return;
        }
        if (pwdStrength !== "Strong") {
            alert("Please use a stronger password.");
            return;
        }

        setLoading(true);
        try {
            const { error } = await supabase.auth.updateUser({
                password: passwords.new
            });
            if (error) throw error;

            // Logout from other sessions too
            await supabase.auth.signOut({ scope: 'others' });

            setSuccess(true);
            setTimeout(() => navigate("/login"), 3000);
        } catch (err: any) {
            alert("Error: " + err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0a0a0c] text-white flex flex-col font-body selection:bg-primary/30">
            <nav className="p-6 flex justify-between items-center max-w-7xl mx-auto w-full">
                <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate("/")}>
                    <Logo alt="AlgoSummit" />
                    <span className="font-heading text-xl font-bold tracking-tight">Algo<span className="bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">Summit</span></span>
                </div>
            </nav>

            <main className="flex-1 flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-md bg-[#16161e] border border-white/5 p-8 rounded-[32px] shadow-2xl relative overflow-hidden"
                >
                    <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-primary via-purple-500 to-emerald-500" />

                    {success ? (
                        <div className="text-center py-8">
                            <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-emerald-500/20 text-emerald-500">
                                <CheckCircle2 size={40} />
                            </div>
                            <h2 className="text-2xl font-black mb-2 font-heading tracking-tight">Password Reset!</h2>
                            <p className="text-muted-foreground text-sm">Your password has been updated securely. Redirecting to login...</p>
                        </div>
                    ) : (
                        <>
                            <div className="flex items-center gap-4 mb-8">
                                <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shadow-lg shadow-primary/10">
                                    <ShieldCheck size={26} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black font-heading tracking-tight leading-tight">New Password</h2>
                                    <p className="text-muted-foreground text-xs font-medium uppercase tracking-widest mt-0.5 opacity-60">Set your secure credentials</p>
                                </div>
                            </div>

                            <form onSubmit={handleReset} className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[11px] font-black uppercase tracking-widest text-muted-foreground ml-1">New Password</label>
                                    <div className="relative group">
                                        <input
                                            type={showPassword.new ? "text" : "password"}
                                            required
                                            placeholder="••••••••"
                                            value={passwords.new}
                                            onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                                            className="w-full bg-[#1f1f2e] border border-white/5 rounded-2xl px-5 py-4 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-muted-foreground/30"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword({ ...showPassword, new: !showPassword.new })}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white transition-colors"
                                        >
                                            {showPassword.new ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                    {passwords.new && (
                                        <div className="flex items-center justify-between px-1">
                                            <div className="flex gap-1">
                                                {[1, 2, 3].map((i) => (
                                                    <div key={i} className={`h-1 w-8 rounded-full ${i <= (pwdStrength === "Strong" ? 3 : pwdStrength === "Medium" ? 2 : 1) ? (pwdStrength === "Strong" ? "bg-emerald-500" : pwdStrength === "Medium" ? "bg-orange-500" : "bg-red-500") : "bg-white/5"}`} />
                                                ))}
                                            </div>
                                            <span className={`text-[10px] font-bold uppercase tracking-widest ${getPwdStrengthColor()}`}>{pwdStrength}</span>
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[11px] font-black uppercase tracking-widest text-muted-foreground ml-1">Confirm Password</label>
                                    <div className="relative group">
                                        <input
                                            type={showPassword.confirm ? "text" : "password"}
                                            required
                                            placeholder="••••••••"
                                            value={passwords.confirm}
                                            onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                                            className="w-full bg-[#1f1f2e] border border-white/5 rounded-2xl px-5 py-4 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-muted-foreground/30"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword({ ...showPassword, confirm: !showPassword.confirm })}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white transition-colors"
                                        >
                                            {showPassword.confirm ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading || pwdStrength !== "Strong" || passwords.new !== passwords.confirm}
                                    className="w-full bg-primary hover:bg-primary/90 text-white font-black text-xs uppercase tracking-widest py-4 rounded-2xl shadow-xl shadow-primary/20 transition-all active:scale-[0.98] disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed"
                                >
                                    {loading ? "Updating Securely..." : "Reset Password"}
                                </button>
                            </form>

                            <button
                                onClick={() => navigate("/login")}
                                className="w-full mt-6 text-center text-xs font-bold text-muted-foreground hover:text-white transition-colors flex items-center justify-center gap-2 group"
                            >
                                <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
                                Back to Login
                            </button>
                        </>
                    )}
                </motion.div>
            </main>

            <footer className="p-8 text-center text-muted-foreground/40 text-[10px] font-bold uppercase tracking-[0.2em]">
                &copy; 2026 AlgoSummit &bull; Secure Infrastructure
            </footer>
        </div>
    );
}
