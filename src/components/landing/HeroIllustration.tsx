import { useMemo, useState, useRef } from "react";
import { motion, useScroll, useTransform, useInView } from "framer-motion";
import clsx from "clsx";

type Props = {
  className?: string;
};

const sparkles = [
  { x: "72%", y: "4%", size: 18, delay: 0, duration: 2.8 },
  { x: "88%", y: "10%", size: 12, delay: 0.6, duration: 3.2 },
  { x: "62%", y: "8%", size: 10, delay: 1.1, duration: 2.5 },
  { x: "92%", y: "28%", size: 14, delay: 0.3, duration: 3.6 },
  { x: "58%", y: "22%", size: 8, delay: 1.8, duration: 2.9 },
  { x: "95%", y: "48%", size: 16, delay: 0.9, duration: 3.1 },
  { x: "55%", y: "42%", size: 9, delay: 2.1, duration: 2.7 },
  { x: "78%", y: "62%", size: 11, delay: 0.4, duration: 3.4 },
  { x: "48%", y: "65%", size: 7, delay: 1.5, duration: 2.6 },
  { x: "90%", y: "70%", size: 13, delay: 0.7, duration: 3.0 },
];

// DSA topic tooltips — positioned on the mountain steps
const dsaSteps = [
  { label: "Arrays", x: "24%", y: "86%", delay: 1.8 },
  { label: "String", x: "32%", y: "78%", delay: 2.0 },
  { label: "Linked List", x: "40%", y: "70%", delay: 2.2 },
  { label: "Queue", x: "45%", y: "60%", delay: 2.4 },
  { label: "Stack", x: "51%", y: "51%", delay: 2.6 },
  { label: "Heap", x: "53.5%", y: "42%", delay: 2.8 },
  { label: "Tree", x: "57.5%", y: "34%", delay: 3.0 },
  { label: "Graph", x: "61.5%", y: "24%", delay: 3.2 },
  { label: "DP", x: "58%", y: "19%", delay: 3.4 },
];

function StarShape({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M12 2 L13.5 9 L20 12 L13.5 15 L12 22 L10.5 15 L4 12 L10.5 9 Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function HeroIllustration({ className }: Props) {
  const candidates = useMemo(
    () => ["/hero.png", "/hero.webp", "/hero.jpg", "/placeholder.svg"],
    []
  );
  const [index, setIndex] = useState(0);
  const [hoveredStep, setHoveredStep] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 400], [0, -20]);

  const handleError = () => {
    setIndex((i) => (i + 1 < candidates.length ? i + 1 : i));
  };

  return (
    <motion.div
      ref={ref}
      style={{ y }}
      className={clsx("relative mx-auto max-w-xl md:max-w-2xl lg:max-w-3xl z-0 select-none", className)}
      initial={{ opacity: 0, y: 30, filter: "blur(6px)" }}
      animate={inView ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* ── Outer glow ring (depth) ───────────────────────────── */}
      <motion.div
        className="pointer-events-none absolute inset-0 rounded-full"
        style={{
          background: "radial-gradient(ellipse at 65% 40%, hsl(var(--primary) / 0.12) 0%, transparent 60%)",
        }}
        animate={{ opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* ── Main mountain image ─────────────────────────────── */}
      <motion.img
        src={candidates[index]}
        alt="AlgoSummit hero illustration"
        loading="eager"
        decoding="async"
        draggable={false}
        className="w-full object-contain drop-shadow-2xl"
        style={{
          mixBlendMode: "normal",
          WebkitMaskImage: "radial-gradient(ellipse at 50% 60%, black 75%, transparent 95%)",
          maskImage: "radial-gradient(ellipse at 50% 60%, black 75%, transparent 95%)",
          filter: "drop-shadow(0 0 40px hsl(var(--primary) / 0.2))",
        }}
        onError={handleError}
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* ── Radial glow under mountain ──────────────────────── */}
      <motion.div
        className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 w-[70%] h-24 rounded-full blur-3xl"
        style={{ background: "hsl(var(--primary) / 0.28)" }}
        animate={{ opacity: [0.4, 0.9, 0.4], scaleX: [1, 1.12, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* ── Trophy top glow ─────────────────────────────────── */}
      <motion.div
        className="pointer-events-none absolute"
        style={{ top: "5%", right: "22%", width: 80, height: 80 }}
        animate={{ scale: [1, 1.25, 1], opacity: [0.3, 0.7, 0.3] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <div
          className="w-full h-full rounded-full blur-2xl"
          style={{ background: "hsl(45 100% 60% / 0.45)" }}
        />
      </motion.div>

      {/* ── DSA Step hover tooltips ──────────────────────────── */}
      {dsaSteps.map((step, i) => (
        <motion.div
          key={step.label}
          className="pointer-events-auto absolute z-20"
          style={{ left: step.x, top: step.y, transform: "translate(-50%, -50%)" }}
          initial={{ opacity: 0, scale: 0 }}
          animate={inView ? { opacity: 1, scale: 1 } : {}}
          transition={{ delay: step.delay, duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          onHoverStart={() => setHoveredStep(step.label)}
          onHoverEnd={() => setHoveredStep(null)}
        >
          {/* Invisible hover target */}
          <div className="w-8 h-8 cursor-pointer" />
          {/* Tooltip */}
          <motion.div
            className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 rounded-md text-[10px] font-bold whitespace-nowrap pointer-events-none"
            style={{
              background: "hsl(var(--primary))",
              color: "white",
              boxShadow: "0 4px 12px hsl(var(--primary) / 0.4)",
            }}
            initial={{ opacity: 0, y: 4, scale: 0.9 }}
            animate={{
              opacity: hoveredStep === step.label ? 1 : 0,
              y: hoveredStep === step.label ? 0 : 4,
              scale: hoveredStep === step.label ? 1 : 0.9,
            }}
            transition={{ duration: 0.15 }}
          >
            {step.label}
            <div
              className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0"
              style={{ borderLeft: "4px solid transparent", borderRight: "4px solid transparent", borderTop: `4px solid hsl(var(--primary))` }}
            />
          </motion.div>
        </motion.div>
      ))}

      {/* ── Floating sparkles ───────────────────────────────── */}
      {sparkles.map((s, i) => (
        <motion.div
          key={i}
          className="pointer-events-none absolute text-primary"
          style={{ left: s.x, top: s.y, width: s.size, height: s.size }}
          initial={{ opacity: 0, scale: 0 }}
          animate={{
            opacity: [0, 0.9, 0],
            scale: [0.4, 1, 0.4],
            y: [0, -12, 0],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: s.duration,
            repeat: Infinity,
            delay: s.delay,
            ease: "easeInOut",
          }}
        >
          <StarShape size={s.size} />
        </motion.div>
      ))}

      {/* ── Glowing accent dots ──────────────────────────────── */}
      {[
        { top: "12%", right: "5%", size: 10, color: "290 100% 65%", delay: 0.8, duration: 2.4 },
        { top: "35%", right: "3%", size: 7, color: "270 100% 72%", delay: 1.4, duration: 3.0 },
        { bottom: "20%", left: "5%", size: 8, color: "200 100% 65%", delay: 0.5, duration: 2.8 },
        { top: "55%", left: "8%", size: 6, color: "320 100% 68%", delay: 1.0, duration: 3.3 },
      ].map((dot, i) => (
        <motion.div
          key={`dot-${i}`}
          className="pointer-events-none absolute rounded-full"
          style={{
            top: dot.top,
            right: (dot as any).right,
            bottom: (dot as any).bottom,
            left: (dot as any).left,
            width: dot.size,
            height: dot.size,
            background: `hsl(${dot.color})`,
            boxShadow: `0 0 ${dot.size + 4}px hsl(${dot.color})`,
          }}
          animate={{ scale: [1, 1.7, 1], opacity: [0.6, 1, 0.6] }}
          transition={{ duration: dot.duration, repeat: Infinity, ease: "easeInOut", delay: dot.delay }}
        />
      ))}

      {/* ── Particle trail (climbing vibe) ───────────────────── */}
      {[0, 1, 2, 3].map((i) => (
        <motion.div
          key={`particle-${i}`}
          className="pointer-events-none absolute rounded-full"
          style={{
            width: 4 + i,
            height: 4 + i,
            background: `hsl(${260 + i * 15} 90% 70%)`,
            boxShadow: `0 0 ${6 + i * 2}px hsl(${260 + i * 15} 90% 70%)`,
            left: `${40 + i * 8}%`,
            bottom: `${15 + i * 12}%`,
          }}
          animate={{
            y: [0, -30 - i * 10, -60 - i * 15],
            x: [0, i % 2 === 0 ? 6 : -6, 0],
            opacity: [0, 0.85, 0],
            scale: [0.5, 1, 0.3],
          }}
          transition={{
            duration: 2.5 + i * 0.3,
            repeat: Infinity,
            delay: i * 0.7,
            ease: "easeOut",
          }}
        />
      ))}

      {/* ── Scan line effect (subtle, techy) ─────────────────── */}
      <motion.div
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
        style={{ mixBlendMode: "overlay" }}
      >
        <motion.div
          className="absolute left-0 right-0 h-px"
          style={{ background: "linear-gradient(90deg, transparent, hsl(var(--primary) / 0.4), transparent)" }}
          animate={{ top: ["0%", "100%"] }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear", repeatDelay: 3 }}
        />
      </motion.div>
    </motion.div>
  );
}