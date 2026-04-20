import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Map } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/landing/Footer";

const STAGES = [
    {
        id: 1,
        title: "Beginner Foundations",
        color: "bg-blue-500",
        hex: "#3b82f6",
        desktopPosition: { left: "12%", top: "45%" },
        mobilePosition: { x: "41%", y: "9%" },
        description: "Start your DSA journey by mastering core data structures.",
        topics: ["Arrays", "Strings", "Linked List", "Stack", "Queue"]
    },
    {
        id: 2,
        title: "Problem Solving Core",
        color: "bg-yellow-500",
        hex: "#eab308",
        desktopPosition: { left: "32%", top: "47%" },
        mobilePosition: { x: "48%", y: "27%" },
        description: "Learn to organize data efficiently using foundational structures.",
        topics: ["Two Pointers", "Sliding Window", "Binary Search", "Prefix Sum"]
    },
    {
        id: 3,
        title: "Intermediate Structures",
        color: "bg-orange-500",
        hex: "#f97316",
        desktopPosition: { left: "52%", top: "25%" },
        mobilePosition: { x: "32%", y: "44%" },
        description: "Problem-solving techniques for optimization and searching.",
        topics: ["Trees", "BST", "Heaps", "Graph Basics"]
    },
    {
        id: 4,
        title: "Advanced Mastery",
        color: "bg-red-500",
        hex: "#ef4444",
        desktopPosition: { left: "72%", top: "48%" },
        mobilePosition: { x: "52%", y: "61%" },
        description: "Complex hierarchical and network data organization.",
        topics: ["Dynamic Programming", "Backtracking", "Greedy", "Advanced Graphs"]
    },
    {
        id: 5,
        title: "Interview Ready",
        color: "bg-purple-500",
        hex: "#a855f7",
        desktopPosition: { left: "89%", top: "38%" },
        mobilePosition: { x: "44%", y: "79%" },
        description: "Advanced techniques for solving complex optimization problems.",
        topics: ["Company Sets", "Mock Interviews", "Timed Practice"]
    }
];

function MobileRoadmap({
    movingToStage,
    onStageClick,
    onMoveComplete
}: {
    movingToStage: number | null,
    onStageClick: (id: number) => void,
    onMoveComplete: (id: number) => void
}) {
    const movingStageData = STAGES.find(s => s.id === movingToStage);

    return (
        <div className="relative w-full flex justify-center px-2 mt-4 mb-6">
            <div className="relative w-full max-w-[420px]">
                <img
                    src="/roadmap-mobile.svg"
                    alt="Mobile DSA Roadmap"
                    className="w-full h-auto block"
                />

                {STAGES.map((stage, index) => (
                    <motion.button
                        key={stage.id}
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.15 * index, type: "spring", bounce: 0.55 }}
                        whileTap={{ scale: 0.88 }}
                        onClick={() => onStageClick(stage.id)}
                        className="absolute z-10 flex flex-col items-center cursor-pointer"
                        style={{
                            left: stage.mobilePosition.x,
                            top: stage.mobilePosition.y,
                            transform: "translate(-50%, -100%)"
                        }}
                    >
                        <motion.div
                            animate={{ y: [0, -5, 0] }}
                            transition={{ duration: 2.2, repeat: Infinity, delay: 0.3 * index, ease: "easeInOut" }}
                            className="flex flex-col items-center"
                        >
                            <div
                                className={`flex items-center justify-center w-8 h-8 text-white font-bold shadow-[0_4px_15px_rgba(0,0,0,0.4)] border-[2px] border-white ${stage.color}`}
                                style={{ borderRadius: "50% 50% 50% 0", transform: "rotate(-45deg)" }}
                            >
                                <span style={{ transform: "rotate(45deg)", fontSize: "11px", fontWeight: "bold" }}>
                                    {String(stage.id).padStart(2, "0")}
                                </span>
                            </div>
                            <div className="absolute -bottom-1 w-2 h-2 rounded-full opacity-50"
                                style={{ backgroundColor: stage.hex, filter: "blur(2px)" }} />
                        </motion.div>
                        <div
                            className="mt-0.5 px-1 py-0 rounded-full text-[8px] font-semibold text-white whitespace-nowrap shadow-sm opacity-90"
                            style={{ backgroundColor: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}
                        >
                            {stage.title.split(" ")[0]}
                        </div>
                    </motion.button>
                ))}
                {/* Dynamic character for mobile - Moved after pins to be on top */}
                <motion.div
                    animate={{
                        left: movingStageData ? movingStageData.mobilePosition.x : "32%",
                        top: movingStageData ? movingStageData.mobilePosition.y : "10%"
                    }}
                    onAnimationComplete={() => { if (movingToStage) onMoveComplete(movingToStage); }}
                    transition={{ type: "spring", stiffness: 45, damping: 14 }}
                    className="absolute z-40 pointer-events-none"
                    style={{ transform: "translate(-50%, -118%)" }}
                >
                    <motion.img
                        src="/walk.png"
                        alt="Mobile Character"
                        className="w-16 h-16 object-contain drop-shadow-md"
                        animate={{ y: [0, -4, 0] }}
                        transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }}
                    />
                </motion.div>
            </div>
        </div>
    );
}

export default function RoadmapPage() {
    const [movingToStage, setMovingToStage] = useState<number | null>(null);
    const [activeStage, setActiveStage] = useState<number | null>(null);

    const closeModal = () => setActiveStage(null);
    const movingStageData = STAGES.find(s => s.id === movingToStage);
    const currentStageData = STAGES.find(s => s.id === activeStage);

    return (
        <div className="min-h-screen flex flex-col bg-background overflow-x-hidden">
            <Navbar />

            <header className="pt-8 pb-0 text-center shrink-0 relative z-10">
                <div className="container mx-auto max-w-5xl px-4">
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary ring-1 ring-primary/20"
                    >
                        <Map className="h-4 w-4" />
                        Authority Learning Path
                    </motion.div>
                    <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                        className="mb-2 font-heading text-4xl font-bold md:text-5xl">
                        Complete DSA Learning Roadmap
                    </motion.h1>
                    <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                        className="text-lg text-muted-foreground mb-0">
                        From beginner to interview-ready — master DSA step-by-step with a clear learning path.
                    </motion.p>
                </div>
            </header>

            {/* MOBILE */}
            <section className="block md:hidden w-full">
                <MobileRoadmap
                    movingToStage={movingToStage}
                    onStageClick={(id) => setMovingToStage(id)}
                    onMoveComplete={(id) => setActiveStage(id)}
                />
            </section>

            {/* DESKTOP */}
            <section className="hidden md:flex items-start justify-center w-full -mt-24 md:-mt-32 -mb-16 md:-mb-32 relative">
                <motion.div className="w-full relative pointer-events-none"
                    initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}>
                    <img src="/roadmap-path.svg" alt="DSA Roadmap Path"
                        className="w-screen h-full object-contain object-top block" style={{ transform: "scale(1.15)" }} />
                </motion.div>
                <div className="absolute inset-0 max-w-[1300px] mx-auto overflow-visible pointer-events-auto z-20">
                    <div className="relative w-full h-full transform scale-[1.15] origin-top">
                        {STAGES.map((stage, index) => {
                            const isMovingHere = movingToStage === stage.id;
                            return (
                                <div key={stage.id} className="absolute z-20 flex flex-col items-center"
                                    style={{
                                        left: stage.desktopPosition.left,
                                        top: stage.desktopPosition.top,
                                        transform: 'translate(-50%, -100%)'
                                    }}>
                                    <motion.button onClick={() => setMovingToStage(stage.id)}
                                        initial={{ opacity: 0, scale: 0 }}
                                        animate={isMovingHere ? { opacity: 1, scale: [1, 1.1, 1] } : { opacity: 1, scale: 1 }}
                                        transition={isMovingHere ? { duration: 1.5, repeat: Infinity, ease: "easeInOut" } : { delay: 0.3 * (index + 1), duration: 0.4, type: "spring", bounce: 0.4 }}
                                        whileHover={{ y: -6, scale: 1.1, boxShadow: "0px 10px 25px rgba(0,0,0,0.3)" }}
                                        whileTap={{ scale: 0.95 }}
                                        className={`flex items-center justify-center w-10 h-10 md:w-14 md:h-14 rounded-full text-white font-bold text-base md:text-lg shadow-[0_8px_20px_rgba(0,0,0,0.4)] border-4 border-white cursor-pointer ${stage.color} mb-1`}
                                        style={{ borderBottomLeftRadius: '4px', rotate: '-45deg', transformOrigin: 'center' }}>
                                        <span style={{ rotate: '45deg' }}>{String(stage.id).padStart(2, '0')}</span>
                                    </motion.button>

                                    {/* Desktop Stage Tag */}
                                    <div
                                        className="px-2.5 py-0.5 rounded-full text-[10px] md:text-[11px] font-bold text-white whitespace-nowrap shadow-md opacity-90 border border-white/10"
                                        style={{ backgroundColor: "rgba(0,0,0,0.8)", backdropFilter: "blur(4px)" }}
                                    >
                                        {stage.title.split(" ")[0]}
                                    </div>
                                </div>
                            );
                        })}
                        {/* Dynamic character for desktop - Moved after pins to be on top */}
                        <motion.div initial={false}
                            animate={{
                                left: movingStageData ? movingStageData.desktopPosition.left : "3.5%",
                                top: movingStageData ? movingStageData.desktopPosition.top : "44%"
                            }}
                            onAnimationComplete={() => { if (movingToStage) setActiveStage(movingToStage); }}
                            transition={{ type: "spring", stiffness: 50, damping: 15, mass: 1 }}
                            className="absolute z-50 pointer-events-none" style={{ transform: "translate(-50%, -125%)" }}>
                            <motion.img src="/walk.png" alt="Walking Avatar"
                                className="w-20 h-20 md:w-28 md:h-28 object-contain drop-shadow-[0_8px_15px_rgba(0,0,0,0.3)]"
                                animate={{ y: [0, -8, 0] }} transition={{ duration: 0.6, repeat: Infinity, ease: "easeInOut" }} />
                        </motion.div>
                    </div>
                </div>
            </section>

            <div className="relative z-30 mt-auto"><Footer /></div>

            {/* MODAL — compact, image prominent */}
            <AnimatePresence>
                {activeStage && currentStageData && (
                    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            onClick={closeModal} className="absolute inset-0"
                            style={{ backdropFilter: "blur(6px)", backgroundColor: "rgba(0,0,0,0.3)" }}
                        />
                        <motion.div
                            initial={{ opacity: 0, y: 60 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 60 }}
                            transition={{ duration: 0.3, ease: "easeOut" }}
                            className="relative z-10 w-[92%] sm:w-full sm:max-w-[420px] bg-white sm:rounded-[24px] rounded-[24px] shadow-[0_-10px_40px_rgba(0,0,0,0.2)] overflow-hidden"
                            style={{ maxHeight: "85vh" }}
                        >
                            {/* Stage image — smaller for mobile */}
                            <div className="relative w-full h-36 sm:h-44 flex items-center justify-center overflow-hidden"
                                style={{ background: `linear-gradient(135deg, ${currentStageData.hex}22, ${currentStageData.hex}44)` }}>
                                <img
                                    src={`/stage${currentStageData.id}.png`}
                                    alt={currentStageData.title}
                                    className="h-32 sm:h-40 w-auto object-contain drop-shadow-[0_8px_20px_rgba(0,0,0,0.2)] relative z-10"
                                />
                                <div className="absolute inset-0"
                                    style={{ background: `radial-gradient(circle at 60% 50%, ${currentStageData.hex}33, transparent 70%)` }} />
                                {/* Close button */}
                                <button onClick={closeModal}
                                    className="absolute top-2 right-2 sm:top-3 sm:right-3 z-20 w-8 h-8 rounded-full bg-black/20 hover:bg-black/30 flex items-center justify-center transition-all">
                                    <X className="h-4 w-4 text-white" />
                                </button>
                                {/* Stage badge */}
                                <div className={`absolute top-2 left-2 sm:top-3 sm:left-3 z-20 px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-bold text-white shadow-sm ${currentStageData.color}`}>
                                    Stage {String(currentStageData.id).padStart(2, '0')}
                                </div>
                            </div>

                            {/* Content — reduced padding */}
                            <div className="p-4 sm:p-5 overflow-y-auto" style={{ maxHeight: "calc(85vh - 144px)" }}>
                                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 mb-1 tracking-tight">
                                    {currentStageData.title}
                                </h2>
                                <p className="text-slate-500 text-[13px] sm:text-sm leading-relaxed mb-4">
                                    {currentStageData.description}
                                </p>

                                <p className="font-bold text-[9px] sm:text-[10px] text-slate-400 uppercase tracking-[0.2em] mb-2">
                                    What you'll learn
                                </p>
                                <div className="flex flex-col gap-1.5 sm:gap-2 mb-5">
                                    {currentStageData.topics.map((topic, i) => (
                                        <div key={i} className="flex items-center gap-3 px-3 py-2 sm:px-4 sm:py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-slate-700 font-semibold text-[13px] sm:text-sm shadow-sm">
                                            <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                                                <span className="text-green-600 text-[9px] sm:text-[10px] font-bold">✔</span>
                                            </div>
                                            {topic}
                                        </div>
                                    ))}
                                </div>

                                <Button
                                    className={`w-full h-10 sm:h-11 rounded-xl font-bold text-sm sm:text-base shadow-md transition-all active:scale-[0.98] ${currentStageData.color}`}
                                    onClick={closeModal}
                                >
                                    Got it!
                                </Button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}