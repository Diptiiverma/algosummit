import { useMemo, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import clsx from "clsx";

type Props = {
  className?: string;
};

export default function HeroIllustration({ className }: Props) {
  const candidates = useMemo(
    () => ["/Hero.jpg", "/Hero.png", "/hero.png", "/hero.webp", "/hero.jpg", "/hero-name.png", "/hero_illustration.png"],
    []
  );
  const [index, setIndex] = useState(0);
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 400], [0, -20]);
  const glowScale = useTransform(scrollY, [0, 400], [1, 1.05]);

  const handleError = () => {
    setIndex((i) => (i + 1 < candidates.length ? i + 1 : i));
  };

  return (
    <motion.div
      style={{ y }}
      className={clsx("relative mx-auto max-w-xl md:max-w-2xl lg:max-w-3xl z-0", className)}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <img
        src={candidates[index]}
        alt="AlgoSummit hero illustration"
        className="w-full object-contain mix-blend-multiply dark:mix-blend-normal drop-shadow-2xl"
        onError={handleError}
        style={{
          WebkitMaskImage: "radial-gradient(ellipse at 50% 60%, black 75%, transparent 95%)",
          maskImage: "radial-gradient(ellipse at 50% 60%, black 75%, transparent 95%)",
        }}
      />

      <motion.div
        style={{ scale: glowScale }}
        className="pointer-events-none absolute right-10 top-6 h-20 w-20 rounded-full"
        initial={{ opacity: 0.25 }}
        animate={{ opacity: [0.25, 0.45, 0.25] }}
        transition={{ duration: 4, repeat: Infinity }}
      >
        <div className="h-full w-full rounded-full bg-primary/30 blur-xl" />
      </motion.div>

      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="pointer-events-none absolute h-2 w-2 rounded-full bg-accent"
          style={{
            left: `${62 + i * 20}%`,
            top: `${6 + i * 9}%`,
          }}
          initial={{ opacity: 0.8, y: 0 }}
          animate={{ opacity: [0.6, 1, 0.6], y: [-2, 2, -2] }}
          transition={{ duration: 3 + i, repeat: Infinity }}
        />
      ))}
    </motion.div>
  );
}
