import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle2, Lock, ShieldCheck, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { useEffect } from "react";
import Navbar from "@/components/Navbar";

const PACK_PRICE_INR = 199;
const PACK_NOTE_ID = "company-interview-pack";


const companyQuestions = [
    { icon: "🏢", title: "Amazon Interview Questions", desc: "50+ frequently asked problems" },
    { icon: "🎯", title: "Google Interview Questions", desc: "40+ real interview questions" },
    { icon: "💻", title: "Microsoft Interview Questions", desc: "45+ curated coding problems" },
    { icon: "🏆", title: "Top Product Companies", desc: "Flipkart, Adobe, Uber & more" },
];

const practiceSystem = [
    { icon: "🧩", title: "Real Interview Patterns", desc: "Based on real coding interviews" },
    { icon: "📈", title: "Difficulty Progression", desc: "Structured practice from Easy → Hard" },
    { icon: "🔗", title: "Direct Practice Links", desc: "Solve on LeetCode & GFG" },
    { icon: "♾️", title: "Lifetime Access", desc: "One-time payment • No subscription" },
];

export default function CompanyPurchasePage() {
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.async = true;
        document.body.appendChild(script);
        return () => { document.body.removeChild(script); };
    }, []);

    const handleBuyNow = async () => {
        if (!user) {
            navigate("/login", { state: { from: { pathname: "/company-pack" } } });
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
                        setTimeout(() => navigate(-1), 2000);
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
        <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,#f7f6ff,transparent_60%)] dark:bg-[radial-gradient(ellipse_at_top,#1a1a2e,transparent_60%)] bg-background">
            <Navbar />

            <div className="container max-w-[1400px] py-6 px-6">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
                >
                    <ArrowLeft className="h-4 w-4" /> Back
                </button>

                <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-6">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 mb-3">
                        <Lock className="h-6 w-6" />
                    </div>
                    <h1 className="font-heading text-2xl lg:text-3xl font-extrabold mb-2 tracking-tight">Unlock Company Interview Pack</h1>
                    <p className="text-muted-foreground text-sm lg:text-base max-w-xl mx-auto leading-relaxed">
                        Practice real interview questions asked in top tech companies.
                        One-time payment. Lifetime access.
                    </p>
                </motion.div>

                <div className="relative grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-8 lg:gap-10 items-center w-full">
                    <div className="hidden lg:block absolute left-1/2 top-1/2 -translate-x-[35%] -translate-y-[40%] text-amber-500/60 z-10 w-40">
                        <svg viewBox="0 0 160 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto drop-shadow-[0_0_15px_rgba(245,158,11,0.5)]">
                            <path d="M5 30 C 50 5, 100 5, 150 30" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeDasharray="10 8" fill="none" />
                            <path d="M135 15 L 155 30 L 135 45" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                        </svg>
                    </div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.15 }}
                        className="w-full max-w-md mx-auto"
                    >
                        <div className="rounded-2xl border-2 border-amber-500/60 bg-card px-8 py-8 shadow-2xl flex flex-col gap-5 relative overflow-hidden h-full">
                            <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />

                            <div>
                                <p className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest mb-2">
                                    Company Interview Pack
                                </p>
                                <div className="flex items-baseline gap-2 mb-1">
                                    <span className="font-heading text-4xl font-extrabold tracking-tight">₹199</span>
                                    <span className="text-muted-foreground text-sm line-through font-medium">₹499</span>
                                </div>
                                <p className="text-sm text-muted-foreground">One-time payment • Lifetime access</p>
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
                                className="w-auto mx-auto px-8 h-14 text-lg font-bold bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 shadow-lg hover:shadow-amber-500/30 hover:scale-[1.02] transition-all duration-200 mt-2"
                            >
                                Unlock Full Pack — ₹199
                            </Button>

                            <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                                <ShieldCheck className="h-3.5 w-3.5 text-green-500" />
                                Secure Payment with Razorpay
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.25 }}
                        className="flex flex-col items-center justify-center relative mt-10 lg:mt-0 lg:ml-auto w-full max-w-lg"
                    >
                        <div className="w-full relative px-6 py-8 rounded-3xl bg-[radial-gradient(circle,rgba(245,158,11,0.12),transparent_70%)] before:content-[''] before:absolute before:inset-0 before:bg-[radial-gradient(circle,rgba(255,255,255,0.8),transparent_60%)] dark:before:bg-transparent before:-z-10">
                            <div className="animate-[float_5s_ease-in-out_infinite]">
                                <img src="/success.png" alt="Success getting offer" className="w-full h-auto drop-shadow-2xl" />
                            </div>
                        </div>
                        <p className="text-center text-xs lg:text-sm font-semibold text-muted-foreground mt-2">
                            From DSA practice <span className="text-amber-500 mx-1">→</span> Your dream tech job
                        </p>
                    </motion.div>
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 }}
                    className="mt-10 pt-6 border-t border-border/40 text-center max-w-2xl mx-auto"
                >
                    <p className="text-sm text-muted-foreground font-semibold mb-2 tracking-widest uppercase">
                        Trusted by students preparing for
                    </p>
                    <div className="flex items-center justify-center gap-4 text-xl md:text-2xl font-bold text-foreground opacity-90">
                        <span>Amazon</span>
                        <span className="text-muted-foreground/40">•</span>
                        <span>Google</span>
                        <span className="text-muted-foreground/40">•</span>
                        <span>Microsoft</span>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-10"
                >
                    <div className="space-y-6">
                        <div className="flex items-center gap-3">
                            <div className="h-1 w-12 bg-amber-500 rounded-full" />
                            <h2 className="text-2xl font-bold font-heading">Companies Covered</h2>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {companyQuestions.map((item, idx) => (
                                <div key={idx} className="p-4 rounded-xl border border-border/50 bg-card/40 backdrop-blur-sm hover:border-amber-500/30 transition-colors group">
                                    <div className="text-2xl mb-2 group-hover:scale-110 transition-transform">{item.icon}</div>
                                    <h3 className="font-bold text-sm mb-1">{item.title}</h3>
                                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="flex items-center gap-3">
                            <div className="h-1 w-12 bg-amber-500 rounded-full" />
                            <h2 className="text-2xl font-bold font-heading">Why This Works</h2>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {practiceSystem.map((item, idx) => (
                                <div key={idx} className="p-4 rounded-xl border border-border/50 bg-card/40 backdrop-blur-sm hover:border-amber-500/30 transition-colors group">
                                    <div className="text-2xl mb-2 group-hover:scale-110 transition-transform">{item.icon}</div>
                                    <h3 className="font-bold text-sm mb-1">{item.title}</h3>
                                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="mt-12 mb-12"
                >
                    <div className="text-center mb-8">
                        <h2 className="text-2xl font-extrabold font-heading mb-3">Frequently Asked Questions</h2>
                        <p className="text-muted-foreground text-sm">Everything you need to know about the Company Pack</p>
                    </div>
                    <div className="max-w-3xl mx-auto grid gap-3">
                        {[
                            { q: "Is it a one-time payment?", a: "Yes, once purchased, you get lifetime access to all current and future company-specific questions." },
                            { q: "Which companies are covered?", a: "We cover top tier companies like Amazon, Google, Microsoft, Flipkart, Adobe, Uber, and many more." },
                            { q: "Are solutions provided?", a: "Yes, each problem comes with optimized solutions and direct practice links to platforms like LeetCode." },
                            { q: "How often are questions updated?", a: "We update our company packs every month based on recent interview experiences shared by students." }
                        ].map((faq, idx) => (
                            <div key={idx} className="p-4 rounded-2xl border border-border/50 bg-card/30 backdrop-blur-sm">
                                <h3 className="font-bold text-base mb-2 flex items-center gap-2">
                                    <span className="h-6 w-6 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center text-xs">Q</span>
                                    {faq.q}
                                </h3>
                                <p className="text-sm text-muted-foreground pl-8">{faq.a}</p>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>
        </div>
    );
}