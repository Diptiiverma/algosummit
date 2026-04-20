import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Lock, ShieldCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { useEffect } from "react";

const PACK_PRICE_INR = 199;
const PACK_NOTE_ID = "company-interview-pack";


interface CompanyPremiumOverlayProps {
    open: boolean;
    onClose: () => void;
    onUnlocked?: () => void;
}

export default function CompanyPremiumOverlay({ open, onClose, onUnlocked }: CompanyPremiumOverlayProps) {
    const { user } = useAuth();

    useEffect(() => {
        if (open) {
            const script = document.createElement("script");
            script.src = "https://checkout.razorpay.com/v1/checkout.js";
            script.async = true;
            document.body.appendChild(script);
            return () => {
                const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
                if (existing) document.body.removeChild(existing);
            };
        }
    }, [open]);

    const handleBuyNow = async () => {
        if (!user) {
            toast.error("Please login to continue");
            return;
        }

        const toastId = toast.loading("Initializing payment...");
        try {
            const { data: session } = await supabase.auth.getSession();
            const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/razorpay`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${session.session?.access_token}`,
                    "apikey": import.meta.env.VITE_SUPABASE_ANON_KEY,
                },
                body: JSON.stringify({ action: "create-order", noteId: PACK_NOTE_ID, amount: PACK_PRICE_INR }),
            });

            const order = await res.json();
            if (order.error) throw new Error(order.error);

            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_SMsvrtunaAYZN4",
                amount: order.amount,
                currency: order.currency,
                name: "AlgoSummit",
                description: "Company Interview Pack — Lifetime Access",
                order_id: order.id,
                config: {
                    display: {
                        blocks: { upi: { name: "Pay via UPI / QR", instruments: [{ method: "upi" }] } },
                        sequence: ["block.upi"],
                        preferences: { show_default_blocks: true },
                    },
                },
                handler: async (response: any) => {
                    const vToastId = toast.loading("Verifying payment...", { id: toastId });
                    try {
                        // ✅ Fresh session lo — purana token expire ho sakta hai payment ke dauran
                        const { data: freshSession } = await supabase.auth.getSession();

                        const vRes = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/razorpay`, {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json",
                                "Authorization": `Bearer ${freshSession.session?.access_token}`,
                                "apikey": import.meta.env.VITE_SUPABASE_ANON_KEY,
                            },
                            body: JSON.stringify({
                                action: "verify-payment",
                                noteId: PACK_NOTE_ID,
                                amount: PACK_PRICE_INR,
                                paymentId: response.razorpay_payment_id,
                                orderId: response.razorpay_order_id,
                                signature: response.razorpay_signature,
                            }),
                        });
                        const vData = await vRes.json();
                        if (vData.error) throw new Error(vData.error);

                        toast.success("🎉 Premium Unlocked! You now have access to all company questions.", { id: vToastId, duration: 6000 });
                        onUnlocked?.();
                        onClose();
                    } catch (err: any) {
                        toast.error(err.message || "Verification failed", { id: vToastId });
                    }
                },
                prefill: { method: "upi", name: user.user_metadata?.full_name || "", email: user.email },
                theme: { color: "#f59e0b" },
            };

            const rzp = new (window as any).Razorpay(options);
            rzp.on("payment.failed", (response: any) => {
                toast.error("Payment failed: " + response.error.description);
            });
            rzp.open();
            toast.dismiss(toastId);
        } catch (err: any) {
            toast.error(err.message || "Failed to start payment", { id: toastId });
        }
    };

    return (
        <AnimatePresence>
            {open && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-background/80 backdrop-blur-sm"
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="relative w-full max-w-4xl bg-card border border-border/50 shadow-2xl rounded-3xl overflow-hidden max-h-[90vh] overflow-y-auto custom-scrollbar"
                    >
                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 p-2 rounded-full bg-muted/50 hover:bg-muted transition-colors z-[110]"
                        >
                            <X className="h-5 w-5" />
                        </button>

                        <div className="p-6 sm:p-10">
                            <div className="text-center mb-8">
                                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-4">
                                    <Lock className="h-6 w-6" />
                                </div>
                                <h2 className="font-heading text-2xl sm:text-3xl font-extrabold mb-2 tracking-tight">Unlock Company Interview Pack</h2>
                                <p className="text-muted-foreground text-sm sm:text-base max-w-xl mx-auto">
                                    Practice real interview questions asked in top tech companies.
                                    One-time payment. Lifetime access.
                                </p>
                            </div>

                            <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
                                <div className="w-full max-w-md mx-auto">
                                    <div className="rounded-2xl border-2 border-amber-500/60 bg-card/50 px-6 py-6 sm:px-8 sm:py-8 shadow-xl flex flex-col gap-5 relative overflow-hidden h-full">
                                        <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />

                                        <div>
                                            <p className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest mb-2">
                                                Company Interview Pack
                                            </p>
                                            <div className="flex items-baseline gap-2 mb-1">
                                                <span className="font-heading text-4xl font-extrabold tracking-tight">₹199</span>
                                                <span className="text-muted-foreground text-sm line-through font-medium">₹499</span>
                                            </div>
                                            <p className="text-sm text-muted-foreground font-medium">One-time payment • Lifetime access</p>
                                        </div>

                                        <ul className="space-y-3 flex-1">
                                            {[
                                                "3000+ curated problems",
                                                "Top product companies",
                                                "Real interview patterns",
                                                "Lifetime access",
                                                "No subscription",
                                            ].map((f) => (
                                                <li key={f} className="flex items-center gap-2.5 text-sm font-medium">
                                                    <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
                                                    {f}
                                                </li>
                                            ))}
                                        </ul>

                                        <Button
                                            onClick={handleBuyNow}
                                            className="w-full h-14 text-lg font-bold bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 shadow-lg hover:shadow-amber-500/30 hover:scale-[1.02] transition-all duration-200 mt-2"
                                        >
                                            Unlock Full Pack — ₹199
                                        </Button>

                                        <div className="flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground">
                                            <ShieldCheck className="h-3.5 w-3.5 text-green-500" />
                                            Secure Payment with Razorpay
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col items-center justify-center relative w-full">
                                    <div className="w-full relative px-6 py-4 rounded-3xl bg-[radial-gradient(circle,rgba(245,158,11,0.1),transparent_70%)]">
                                        <div className="animate-[float_5s_ease-in-out_infinite]">
                                            <img src="/success.png" alt="Success offer" className="w-full h-auto drop-shadow-2xl max-w-[320px] mx-auto" />
                                        </div>
                                    </div>
                                    <div className="text-center mt-6">
                                        <p className="text-sm font-bold text-foreground mb-1">Prepare like a Pro</p>
                                        <p className="text-xs text-muted-foreground leading-relaxed">
                                            Trusted by thousands of students getting placed at
                                            <span className="block font-bold text-foreground mt-1 opacity-80">Google • Amazon • Microsoft • Adobe</span>
                                        </p>
                                    </div>
                                    <p className="text-center text-[10px] sm:text-xs font-semibold text-muted-foreground mt-6">
                                        From DSA practice <span className="text-amber-500 mx-1">→</span> Your dream tech job
                                    </p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}