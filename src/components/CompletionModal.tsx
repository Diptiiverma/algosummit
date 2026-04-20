import { motion, AnimatePresence } from "framer-motion";
import { Trophy, PartyPopper, ArrowRight, Share2, Sparkles, Flame, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import confetti from "canvas-confetti";

interface CompletionModalProps {
    open: boolean;
    onClose: () => void;
    title: string;
    itemName: string;
    itemType: "Topic" | "Pattern";
    problemCount: number;
}

export default function CompletionModal({
    open,
    onClose,
    title = "Congratulations! 🎉",
    itemName,
    itemType,
    problemCount,
}: CompletionModalProps) {
    const [arrowHovered, setArrowHovered] = useState(false);

    useEffect(() => {
        if (open) {
            // Confetti with lower opacity/density feel
            const fire = (particleRatio: number, opts: any) => {
                confetti({
                    ...opts,
                    particleCount: Math.floor(100 * particleRatio),
                    zIndex: 100,
                    opacity: 0.8,
                    ticks: 200,
                    scalar: 0.9,
                });
            };

            fire(0.25, { spread: 26, startVelocity: 45 });
            fire(0.2, { spread: 60 });
            fire(0.35, { spread: 100, decay: 0.91, scalar: 0.7 });

            setTimeout(() => {
                fire(0.2, { spread: 80, origin: { x: 0.3, y: 0.6 } });
                fire(0.2, { spread: 80, origin: { x: 0.7, y: 0.6 } });
            }, 300);
        }
    }, [open]);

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
                        onClick={onClose}
                        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[4px]"
                    />

                    {/* Modal Container */}
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 pointer-events-none">
                        <motion.div
                            key="modal"
                            initial={{ opacity: 0, scale: 0.9, y: 15 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 15 }}
                            transition={{ type: "spring", damping: 25, stiffness: 450 }}
                            className="pointer-events-auto relative w-[90%] max-w-[480px] overflow-hidden rounded-[2rem] border border-white/40 bg-gradient-to-br from-[#F8F5FF] to-[#FFF6F2] shadow-[0_24px_48px_-12px_rgba(123,97,255,0.15)]"
                        >
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle,rgba(123,97,255,0.1)_0%,transparent_70%)] pointer-events-none" />

                            {/* Ultra Compact Content */}
                            <div className="relative p-6 flex flex-col items-center text-center">

                                {/* Minimalist Trophy Section */}
                                <motion.div
                                    initial={{ scale: 0, rotate: -10 }}
                                    animate={{ scale: 1, rotate: 0 }}
                                    transition={{ type: "spring", stiffness: 500, damping: 20, delay: 0.05 }}
                                    className="relative mb-3"
                                >
                                    <div className="absolute inset-0 blur-xl bg-primary/15 rounded-full scale-110" />

                                    <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7B61FF] to-[#9F7CFF] text-white shadow-lg ring-2 ring-white/50">
                                        <Trophy className="h-8 w-8 drop-shadow-sm" />

                                        <motion.div
                                            animate={{ opacity: [0, 1, 0], scale: [0.6, 1, 0.6] }}
                                            transition={{ repeat: Infinity, duration: 3 }}
                                            className="absolute -top-2 -left-2 text-amber-400"
                                        >
                                            <Sparkles className="h-5 w-5" />
                                        </motion.div>
                                    </div>

                                    <div className="absolute -top-1 -right-1 h-7 w-7 flex items-center justify-center rounded-full bg-amber-400 text-amber-900 shadow-md ring-2 ring-white">
                                        <PartyPopper className="h-4 w-4" />
                                    </div>
                                </motion.div>

                                <h2 className="mb-1 font-heading text-[24px] md:text-[28px] font-black tracking-tight text-[#1A1A1A]">
                                    {title}
                                </h2>

                                <div className="mb-3 flex flex-col items-center gap-2">
                                    <div className="flex items-center gap-1.5 text-[18px] md:text-[20px] font-bold text-[#333]">
                                        <Sparkles className="h-4 w-4 text-amber-500" />
                                        {itemName}
                                    </div>

                                    <div className="inline-flex items-center rounded-full bg-emerald-500/10 px-4 py-1 text-[11px] font-black uppercase tracking-wider text-emerald-600 ring-1 ring-emerald-500/15">
                                        {itemType} MASTERED
                                    </div>
                                </div>

                                <p className="mb-5 text-[#666] text-[14px] leading-relaxed max-w-[260px] mx-auto font-medium">
                                    You've solved all <span className="text-[#1A1A1A] font-bold">{problemCount} problems</span> in this {itemType.toLowerCase()}.
                                    Your DSA skills are leveling up 🚀
                                </p>

                                {/* Compact Stats Row */}
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: 0.3 }}
                                    className="flex gap-2.5 mb-6 w-full justify-center px-2"
                                >
                                    <div className="bg-white/70 border border-white/60 p-2.5 rounded-xl shadow-sm flex-1 flex flex-col items-center">
                                        <Zap className="h-4 w-4 text-primary mb-0.5" />
                                        <span className="text-base font-black text-[#1A1A1A]">+120 XP</span>
                                        <span className="text-[8px] uppercase font-black tracking-widest text-[#999]">earned</span>
                                    </div>
                                    <div className="bg-white/70 border border-white/60 p-2.5 rounded-xl shadow-sm flex-1 flex flex-col items-center">
                                        <Flame className="h-4 w-4 text-orange-500 mb-0.5" />
                                        <span className="text-base font-black text-[#1A1A1A]">3 DAY</span>
                                        <span className="text-[8px] uppercase font-black tracking-widest text-[#999]">STREAK</span>
                                    </div>
                                    <div className="bg-white/70 border border-white/60 p-2.5 rounded-xl shadow-sm flex-1 flex flex-col items-center">
                                        <Trophy className="h-4 w-4 text-emerald-500 mb-0.5" />
                                        <span className="text-base font-black text-[#1A1A1A]">{itemName.split(' ')[0]}</span>
                                        <span className="text-[8px] uppercase font-black tracking-widest text-[#999]">MASTER</span>
                                    </div>
                                </motion.div>

                                {/* Minimalist Horizontal Buttons */}
                                <div className="flex flex-row gap-2.5 w-full">
                                    <Button
                                        onClick={onClose}
                                        onMouseEnter={() => setArrowHovered(true)}
                                        onMouseLeave={() => setArrowHovered(false)}
                                        className="flex-[1.4] h-11 text-[14px] font-black rounded-xl bg-gradient-to-r from-[#7B61FF] to-[#9F7CFF] shadow-sm transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                                    >
                                        Keep Learning
                                        <motion.div animate={{ x: arrowHovered ? 3 : 0 }}>
                                            <ArrowRight className="ml-1.5 h-4 w-4" />
                                        </motion.div>
                                    </Button>

                                    <Button
                                        variant="outline"
                                        className="flex-1 h-11 rounded-xl border border-[#E5E5E5] bg-white text-[14px] font-black text-[#555] transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] hover:bg-white hover:border-[#7B61FF] hover:text-[#7B61FF]"
                                        onClick={() => {
                                            if (navigator.share) {
                                                navigator.share({
                                                    title: `Mastered ${itemName} on AlgoSummit!`,
                                                    text: `I just completed all ${problemCount} problems in ${itemName} on AlgoSummit.`,
                                                    url: window.location.href
                                                });
                                            }
                                        }}
                                    >
                                        <Share2 className="mr-1.5 h-4 w-4" />
                                        Share 🏆
                                    </Button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>
    );
}
