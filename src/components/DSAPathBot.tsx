import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles, ArrowRight, RotateCcw, Send } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────
type Role = "bot" | "user";
interface Message {
  id: number;
  role: Role;
  text: string;
  options?: { label: string; value: string }[];
}

// ─── Quiz Flow ────────────────────────────────────────────────────────────────
const flow = [
  {
    key: "level",
    botMessage: "Hey! 👋 I'm your DSA guide.\n\nFirst — what's your current level?",
    options: [
      { label: "🌱 Beginner — just started DSA", value: "beginner" },
      { label: "📘 Know basics, stuck on medium", value: "intermediate" },
      { label: "🎯 Actively preparing for interviews", value: "interview" },
      { label: "🔥 Solved 200+ problems already", value: "advanced" },
    ],
  },
  {
    key: "goal",
    botMessage: "Got it! And what's your main goal?",
    options: [
      { label: "🏗️ Build strong fundamentals", value: "fundamentals" },
      { label: "💼 Crack product-based interviews", value: "crack_interview" },
      { label: "⚡ Improve problem-solving speed", value: "speed" },
      { label: "🏆 Competitive programming", value: "cp" },
    ],
  },
  {
    key: "struggle",
    botMessage: "Almost there! What's your biggest struggle right now?",
    options: [
      { label: "🗺️ Don't know which topic to study", value: "no_direction" },
      { label: "🔍 Can't recognize patterns in problems", value: "no_pattern" },
      { label: "📖 Understand theory but fail in practice", value: "theory_gap" },
      { label: "😤 Get stuck on medium/hard problems", value: "stuck_medium" },
    ],
  },
];

function getRecommendation(answers: Record<string, string>) {
  const { level, goal, struggle } = answers;

  if (
    level === "beginner" ||
    goal === "fundamentals" ||
    struggle === "no_direction" ||
    struggle === "theory_gap"
  ) {
    return {
      path: "topic" as const,
      emoji: "🧠",
      title: "Topic-Wise DSA",
      color: "from-violet-500 to-purple-600",
      message:
        "You need strong fundamentals first! Topic-Wise learning will build your conceptual clarity — understanding WHY things work before solving problems at speed.",
      href: "#topic-wise",
      cta: "Explore Topic-Wise →",
    };
  }

  if (
    level === "interview" ||
    goal === "crack_interview" ||
    goal === "speed" ||
    struggle === "no_pattern" ||
    struggle === "stuck_medium"
  ) {
    return {
      path: "pattern" as const,
      emoji: "⚡",
      title: "Pattern-Wise DSA",
      color: "from-amber-400 to-orange-500",
      message:
        "You've got the basics! Now train your brain to recognize problem patterns instantly — the skill that separates interview-ready engineers from the rest.",
      href: "#pattern-wise",
      cta: "Explore Pattern-Wise →",
    };
  }

  return {
    path: "both" as const,
    emoji: "🎯",
    title: "Topic → Then Pattern",
    color: "from-blue-500 to-cyan-500",
    message:
      "You're at a perfect transition point! Solidify your foundations with Topic-Wise first, then accelerate with Pattern-Wise to become fully interview-ready.",
    href: "#topic-wise",
    cta: "Start with Topic-Wise →",
  };
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function DSAPathBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [step, setStep] = useState(0); // 0 = not started
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [typing, setTyping] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const msgId = useRef(0);

  const nextId = () => ++msgId.current;

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  // Start conversation when opened first time
  useEffect(() => {
    if (open && !hasOpened) {
      setHasOpened(true);
      setTimeout(() => addBotMessage(flow[0].botMessage, flow[0].options), 400);
      setStep(1);
    }
  }, [open]);

  const addBotMessage = (
    text: string,
    options?: { label: string; value: string }[]
  ) => {
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMessages((prev) => [
        ...prev,
        { id: nextId(), role: "bot", text, options },
      ]);
    }, 900);
  };

  const handleOption = (label: string, value: string, key: string) => {
    // Add user bubble
    setMessages((prev) => [
      ...prev.map((m) => ({ ...m, options: undefined })), // remove options from prev
      { id: nextId(), role: "user", text: label },
    ]);

    const newAnswers = { ...answers, [key]: value };
    setAnswers(newAnswers);

    if (step < flow.length) {
      const next = flow[step];
      setTimeout(() => addBotMessage(next.botMessage, next.options), 300);
      setStep((s) => s + 1);
    } else {
      // Final recommendation
      const rec = getRecommendation(newAnswers);
      setTimeout(() => {
        setTyping(true);
        setTimeout(() => {
          setTyping(false);
          setMessages((prev) => [
            ...prev,
            {
              id: nextId(),
              role: "bot",
              text: `${rec.emoji} Based on your answers, I recommend:\n\n**${rec.title}**\n\n${rec.message}`,
            },
          ]);
          setDone(true);
        }, 1200);
      }, 300);
    }
  };

  const handleReset = () => {
    setMessages([]);
    setAnswers({});
    setStep(1);
    setDone(false);
    setTyping(false);
    setTimeout(() => addBotMessage(flow[0].botMessage, flow[0].options), 400);
  };

  const currentKey = flow[Math.min(step - 1, flow.length - 1)]?.key;

  return (
    <>
      {/* Floating Button */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
        <AnimatePresence>
          {!open && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-card border border-border/50 shadow-lg rounded-2xl px-4 py-2 text-sm font-medium text-foreground cursor-pointer max-w-[200px] text-center"
              onClick={() => setOpen(true)}
            >
              🤔 Which path is right for me?
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setOpen((o) => !o)}
          className="relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-xl"
        >
          <AnimatePresence mode="wait">
            {open ? (
              <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
                <X className="h-6 w-6" />
              </motion.span>
            ) : (
              <motion.span key="bot" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} className="text-2xl">
                🤖
              </motion.span>
            )}
          </AnimatePresence>
          {/* Pulse ring */}
          {!open && (
            <span className="absolute inset-0 rounded-full bg-violet-400 animate-ping opacity-20" />
          )}
        </motion.button>
      </div>

      {/* Chat Window */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            className="fixed bottom-24 right-6 z-50 w-[360px] max-h-[520px] flex flex-col rounded-2xl border border-border/50 bg-card shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center gap-3 bg-gradient-to-r from-violet-600 to-purple-700 px-4 py-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-xl">
                🤖
              </div>
              <div>
                <div className="font-heading text-sm font-bold text-white">DSA Path Guide</div>
                <div className="flex items-center gap-1.5 text-xs text-white/70">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />
                  Online — here to help
                </div>
              </div>
              <div className="ml-auto flex items-center gap-2">
                {done && (
                  <button onClick={handleReset} className="text-white/70 hover:text-white transition-colors" title="Restart">
                    <RotateCcw className="h-4 w-4" />
                  </button>
                )}
                <button onClick={() => setOpen(false)} className="text-white/70 hover:text-white transition-colors">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-muted/20">
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
                >
                  {/* Bubble */}
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-gradient-to-br from-violet-500 to-purple-600 text-white rounded-br-sm"
                        : "bg-card border border-border/50 text-foreground rounded-bl-sm shadow-sm"
                    }`}
                  >
                    {msg.text.split("\n").map((line, i) => (
                      <span key={i}>
                        {line.startsWith("**") && line.endsWith("**") ? (
                          <strong>{line.slice(2, -2)}</strong>
                        ) : (
                          line
                        )}
                        {i < msg.text.split("\n").length - 1 && <br />}
                      </span>
                    ))}
                  </div>

                  {/* Options */}
                  {msg.options && (
                    <div className="mt-2 w-full space-y-1.5">
                      {msg.options.map((opt) => (
                        <motion.button
                          key={opt.value}
                          whileHover={{ x: 3 }}
                          whileTap={{ scale: 0.97 }}
                          onClick={() => handleOption(opt.label, opt.value, currentKey)}
                          className="w-full text-left rounded-xl border border-border/60 bg-card px-3 py-2 text-sm font-medium hover:border-violet-400 hover:bg-violet-50 dark:hover:bg-violet-950/30 hover:text-violet-700 dark:hover:text-violet-300 transition-all duration-150 flex items-center justify-between group"
                        >
                          {opt.label}
                          <ArrowRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 text-violet-500 transition-opacity" />
                        </motion.button>
                      ))}
                    </div>
                  )}

                  {/* CTA after recommendation */}
                  {done && msg.role === "bot" && !msg.options && msg === messages[messages.length - 1] && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                      className="mt-3 flex gap-2 flex-wrap"
                    >
                      <a
                        href={getRecommendation(answers).href}
                        onClick={() => setOpen(false)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 px-4 py-2 text-xs font-bold text-white shadow hover:opacity-90 transition-opacity"
                      >
                        <Sparkles className="h-3 w-3" />
                        {getRecommendation(answers).cta}
                      </a>
                      <button
                        onClick={handleReset}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border/60 px-4 py-2 text-xs font-medium hover:bg-muted transition-colors"
                      >
                        <RotateCcw className="h-3 w-3" /> Try Again
                      </button>
                    </motion.div>
                  )}
                </motion.div>
              ))}

              {/* Typing indicator */}
              {typing && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-start"
                >
                  <div className="rounded-2xl rounded-bl-sm border border-border/50 bg-card px-4 py-3 shadow-sm">
                    <div className="flex gap-1 items-center">
                      {[0, 1, 2].map((i) => (
                        <motion.span
                          key={i}
                          className="h-2 w-2 rounded-full bg-muted-foreground/50"
                          animate={{ y: [0, -4, 0] }}
                          transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                        />
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              <div ref={bottomRef} />
            </div>

            {/* Footer hint */}
            {!done && (
              <div className="border-t border-border/30 bg-card px-4 py-2 text-center text-xs text-muted-foreground">
                Select an option above to continue ↑
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
