import { Search, BookOpen, CreditCard, Download } from "lucide-react";
import { motion } from "framer-motion";

const steps = [
  { icon: Search, title: "Browse Notes", description: "Explore topic-wise and pattern-wise DSA notes" },
  { icon: BookOpen, title: "Preview Free", description: "Read the first 10 pages before buying" },
  { icon: CreditCard, title: "Purchase Securely", description: "One-time payment, instant access" },
  { icon: Download, title: "Download & Learn", description: "Get the full PDF delivered to your email" },
];

export default function HowItWorksSection() {
  return (
    <section className="py-20 bg-card/50">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto mb-14 max-w-2xl text-center"
        >
          <h2 className="mb-4 font-heading text-3xl font-bold md:text-4xl">
            How It Works
          </h2>
          <p className="text-muted-foreground">Four simple steps to start your DSA journey</p>
        </motion.div>

        <div className="mx-auto grid max-w-4xl gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="relative text-center"
            >
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-hero-gradient text-primary-foreground shadow-lg">
                <step.icon className="h-7 w-7" />
              </div>
              <div className="mb-2 text-xs font-bold text-primary">STEP {i + 1}</div>
              <h3 className="mb-2 font-heading text-lg font-bold">{step.title}</h3>
              <p className="text-sm text-muted-foreground">{step.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
