import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";

interface LoginPromptModalProps {
    open: boolean;
    onClose: () => void;
    title?: string;
    message?: string;
    showStats?: boolean;
    redirectTo?: string; // where to go after login
}

export default function LoginPromptModal({
    open,
    onClose,
    title = "Track Your Progress",
    message,
    showStats = true,
    redirectTo,
}: LoginPromptModalProps) {
    const navigate = useNavigate();

    const handleLogin = () => {
        if (redirectTo) {
            navigate("/login", { state: { from: { pathname: redirectTo } } });
        } else {
            navigate("/login");
        }
    };

    return (
        <AnimatePresence>
            {open && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        key="backdrop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        onClick={onClose}
                        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
                    />

                    {/* Modal */}
                    <motion.div
                        key="modal"
                        initial={{ opacity: 0, scale: 0.92, y: 24 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.92, y: 24 }}
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
                    >
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="pointer-events-auto relative w-full max-w-sm mx-4 rounded-2xl border border-border/60 bg-card shadow-2xl p-8 flex flex-col items-center text-center"
                        >
                            {/* Icon */}
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-5">
                                <Lock className="h-8 w-8" />
                            </div>

                            {/* Title */}
                            <h2 className="font-heading text-2xl font-bold mb-2">
                                {title}
                            </h2>

                            {/* Description */}
                            <p className="text-muted-foreground text-sm leading-relaxed mb-7">
                                {message || "Login to save solved problems, build streaks and track your DSA progress."}
                            </p>

                            {/* Stats row — only shown for tracking context */}
                            {showStats && (
                                <div className="flex items-center gap-6 mb-7 w-full justify-center text-xs text-muted-foreground">
                                    <div className="flex flex-col items-center gap-1">
                                        <TrendingUp className="h-5 w-5 text-primary" />
                                        <span>Track Progress</span>
                                    </div>
                                    <div className="h-8 w-px bg-border" />
                                    <div className="flex flex-col items-center gap-1">
                                        <span className="text-2xl">🔥</span>
                                        <span>Build Streaks</span>
                                    </div>
                                    <div className="h-8 w-px bg-border" />
                                    <div className="flex flex-col items-center gap-1">
                                        <span className="text-2xl">📊</span>
                                        <span>View Stats</span>
                                    </div>
                                </div>
                            )}

                            {/* Primary Button */}
                            <Button
                                className="w-full h-11 text-sm font-semibold rounded-xl mb-3"
                                onClick={handleLogin}
                            >
                                Login / Sign Up
                            </Button>

                            {/* Secondary Link */}
                            <button
                                onClick={onClose}
                                className="text-sm text-muted-foreground hover:text-foreground transition-colors underline-offset-4 hover:underline"
                            >
                                Continue without tracking
                            </button>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
