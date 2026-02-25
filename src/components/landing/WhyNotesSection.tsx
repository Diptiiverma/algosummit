import { motion } from "framer-motion";
import { PenTool, Eye, ListChecks, Sparkles } from "lucide-react";

const reasons = [
  {
    icon: PenTool,
    title: "Handwritten with Care",
    description: "Each note is handwritten with clear diagrams, intuitions, and step-by-step explanations.",
  },
  {
    icon: Eye,
    title: "Free 10-Page Preview",
    description: "Preview the first 10 pages of every note — no payment needed. See the quality before you buy.",
  },
  {
    icon: ListChecks,
    title: "Curated Problem Sets",
    description: "Every topic includes a curated list of must-solve problems with difficulty tags and links.",
  },
  {
    icon: Sparkles,
    title: "Interview Ready",
    description: "Notes are designed to help you crack coding interviews at top tech companies.",
  },
];

export default function WhyNotesSection() {
  return (
    <section className="py-20 bg-card/50" id="why-notes">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto mb-14 max-w-2xl text-center"
        >
          <h2 className="mb-4 font-heading text-3xl font-bold md:text-4xl">
            Why My Handwritten Notes?
          </h2>
          <p className="text-muted-foreground">
            Built by someone who cracked it — for those who want to
          </p>
        </motion.div>

        <div className="mx-auto grid max-w-4xl gap-6 sm:grid-cols-2">
          {reasons.map((reason, i) => (
            <motion.div
              key={reason.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="flex gap-4 rounded-2xl border border-border/50 bg-card p-6 shadow-card"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <reason.icon className="h-6 w-6" />
              </div>
              <div>
                <h3 className="mb-1 font-heading text-lg font-bold">{reason.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{reason.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
