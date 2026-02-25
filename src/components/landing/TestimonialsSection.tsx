import { motion } from "framer-motion";
import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Rahul Sharma",
    role: "SDE at Google",
    text: "These notes were my go-to resource during interview prep. The pattern-wise approach helped me solve problems I'd never seen before.",
    rating: 5,
  },
  {
    name: "Priya Patel",
    role: "SDE at Amazon",
    text: "The handwritten notes with clear diagrams made complex topics like DP and Graphs so much easier to understand. Highly recommend!",
    rating: 5,
  },
  {
    name: "Arjun Mehta",
    role: "CS Student, IIT Delhi",
    text: "I loved the free preview feature — it helped me decide which notes to buy. The curated problem sets are gold for interview prep.",
    rating: 5,
  },
];

export default function TestimonialsSection() {
  return (
    <section className="py-20" id="testimonials">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto mb-14 max-w-2xl text-center"
        >
          <h2 className="mb-4 font-heading text-3xl font-bold md:text-4xl">
            What Learners Say
          </h2>
          <p className="text-muted-foreground">
            Trusted by students and professionals at top tech companies
          </p>
        </motion.div>

        <div className="mx-auto grid max-w-4xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12 }}
              className="rounded-2xl border border-border/50 bg-card p-6 shadow-card"
            >
              <div className="mb-3 flex gap-0.5">
                {Array.from({ length: t.rating }).map((_, j) => (
                  <Star key={j} className="h-4 w-4 fill-accent text-accent" />
                ))}
              </div>
              <p className="mb-4 text-sm text-muted-foreground leading-relaxed">"{t.text}"</p>
              <div>
                <div className="font-heading text-sm font-bold">{t.name}</div>
                <div className="text-xs text-muted-foreground">{t.role}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
