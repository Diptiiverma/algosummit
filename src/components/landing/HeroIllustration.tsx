import { useMemo, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import clsx from "clsx";

type Props = {
  className?: string;
};

// Floating sparkle/star positions around the mountain
const sparkles = [
  { x: "72%", y: "4%",  size: 18, delay: 0,    duration: 2.8 },
  { x: "88%", y: "10%", size: 12, delay: 0.6,  duration: 3.2 },
  { x: "62%", y: "8%",  size: 10, delay: 1.1,  duration: 2.5 },
  { x: "92%", y: "28%", size: 14, delay: 0.3,  duration: 3.6 },
  { x: "58%", y: "22%", size: 8,  delay: 1.8,  duration: 2.9 },
  { x: "95%", y: "48%", size: 16, delay: 0.9,  duration: 3.1 },
  { x: "55%", y: "42%", size: 9,  delay: 2.1,  duration: 2.7 },
  { x: "78%", y: "62%", size: 11, delay: 0.4,  duration: 3.4 },
  { x: "48%", y: "65%", size: 7,  delay: 1.5,  duration: 2.6 },
  { x: "90%", y: "70%", size: 13, delay: 0.7,  duration: 3.0 },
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
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 400], [0, -20]);

  const handleError = () => {
    setIndex((i) => (i + 1 < candidates.length ? i + 1 : i));
  };

  return (
    <motion.div
      style={{ y }}
      className={clsx("relative mx-auto max-w-xl md:max-w-2xl lg:max-w-3xl z-0 select-none", className)}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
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
        }}
        onError={handleError}
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* ── Radial glow under mountain ──────────────────────── */}
      <motion.div
        className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 w-[70%] h-24 rounded-full blur-3xl"
        style={{ background: "hsl(var(--primary) / 0.25)" }}
        animate={{ opacity: [0.4, 0.8, 0.4], scaleX: [1, 1.1, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* ── Subtle glow at mountain top ─────────────────────── */}
      <motion.div
        className="pointer-events-none absolute"
        style={{ top: "5%", right: "22%", width: 80, height: 80 }}
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      >
        <div
          className="w-full h-full rounded-full blur-2xl"
          style={{ background: "hsl(45 100% 60% / 0.4)" }}
        />
      </motion.div>

      {/* ── Floating sparkles ───────────────────────────────── */}
      {sparkles.map((s, i) => (
        <motion.div
          key={i}
          className="pointer-events-none absolute text-primary"
          style={{ left: s.x, top: s.y, width: s.size, height: s.size }}
          initial={{ opacity: 0, scale: 0 }}
          animate={{
            opacity: [0, 0.9, 0],
            scale: [0.5, 1, 0.5],
            y: [0, -10, 0],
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

      {/* ── Pink dot accent (top right) ─────────────────────── */}
      <motion.div
        className="pointer-events-none absolute rounded-full"
        style={{
          top: "12%", right: "5%",
          width: 10, height: 10,
          background: "hsl(290 100% 65%)",
          boxShadow: "0 0 12px hsl(290 100% 65%)",
        }}
        animate={{ scale: [1, 1.6, 1], opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
      />
      <motion.div
        className="pointer-events-none absolute rounded-full"
        style={{
          top: "35%", right: "3%",
          width: 7, height: 7,
          background: "hsl(270 100% 72%)",
          boxShadow: "0 0 8px hsl(270 100% 72%)",
        }}
        animate={{ scale: [1, 1.5, 1], opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 1.4 }}
      />
      <motion.div
        className="pointer-events-none absolute rounded-full"
        style={{
          bottom: "20%", left: "5%",
          width: 8, height: 8,
          background: "hsl(200 100% 65%)",
          boxShadow: "0 0 10px hsl(200 100% 65%)",
        }}
        animate={{ scale: [1, 1.4, 1], opacity: [0.5, 0.9, 0.5] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
      />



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
            x: [0, (i % 2 === 0 ? 6 : -6), 0],
            opacity: [0, 0.8, 0],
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

      {/* ── Outer ring glow (depth effect) ───────────────────── */}
      <motion.div
        className="pointer-events-none absolute inset-0 rounded-full"
        style={{
          background: "radial-gradient(ellipse at 65% 40%, hsl(var(--primary) / 0.10) 0%, transparent 60%)",
        }}
        animate={{ opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />
    </motion.div>
  );
}
