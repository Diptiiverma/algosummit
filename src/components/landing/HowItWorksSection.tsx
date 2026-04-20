import { Search, Code2, LockOpen, Download } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

const steps = [
  {
    icon: Search,
    title: "Explore Topics & Patterns",
    description: "Browse topic-wise and pattern-wise DSA learning paths.",
    color: "from-violet-500 to-purple-600"
  },
  {
    icon: Code2,
    title: "Practice Core Problems",
    description: "Solve curated problems to build strong DSA fundamentals.",
    color: "from-purple-500 to-pink-500"
  },
  {
    icon: LockOpen,
    title: "Unlock Premium Practice",
    description: "Get company-based interview questions.",
    color: "from-pink-500 to-rose-500"
  },
  {
    icon: Download,
    title: "Download Notes & Prepare",
    description: "Preview notes, purchase securely, and download the complete PDF.",
    color: "from-rose-500 to-orange-400"
  },
];

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="relative overflow-hidden py-12 sm:py-20 bg-card/50 scroll-mt-4">
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ background: "radial-gradient(circle, hsl(var(--primary) / 0.06) 0%, transparent 70%)" }}
        />
      </div>

      <div className="container relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-10 sm:mb-16 max-w-2xl text-center"
        >
          <h2 className="mb-3 sm:mb-4 font-heading text-2xl sm:text-3xl md:text-4xl font-bold">
            How AlgoSummit Works
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground">Start learning DSA, practice problems, and unlock premium interview sets.</p>
        </motion.div>

        <div className="mx-auto max-w-5xl xl:max-w-6xl">
          <div className="relative grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {/* Connecting line (desktop) */}
            <div className="pointer-events-none absolute left-0 right-0 top-8 hidden h-px lg:block"
              style={{ background: "linear-gradient(90deg, transparent 5%, hsl(var(--primary) / 0.2) 20%, hsl(var(--primary) / 0.2) 80%, transparent 95%)" }}
            />

            {steps.map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="relative text-center px-4 sm:px-0"
              >
                {/* Step icon */}
                <motion.div
                  className={`relative mx-auto mb-4 sm:mb-5 flex h-14 w-14 sm:h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${step.color} text-white shadow-lg`}
                  whileHover={{ scale: 1.08, rotate: 3 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                  <step.icon className="h-6 w-6 sm:h-7 sm:w-7" />
                  {/* Pulse ring */}
                  <motion.span
                    className="absolute inset-0 rounded-2xl"
                    style={{ background: `inherit` }}
                    animate={{ scale: [1, 1.3], opacity: [0.4, 0] }}
                    transition={{ duration: 2, repeat: Infinity, delay: i * 0.5 }}
                  />
                </motion.div>

                {/* Step number */}
                <motion.div
                  className="mb-1 sm:mb-2 text-[10px] sm:text-xs font-bold tracking-widest text-primary"
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 + i * 0.12 }}
                >
                  STEP {i + 1}
                </motion.div>

                <h3 className="mb-1 font-heading text-base sm:text-lg font-bold leading-tight tracking-tight">
                  {step.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed md:px-2">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="mt-10 flex justify-center">
          <Button asChild variant="hero">
            <a href="#topic-wise">Start Practicing →</a>
          </Button>
        </div>
      </div>
    </section>
  );
}
