import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { motion } from "framer-motion";
import { Send, Mail, ArrowRight } from "lucide-react";
import { toast } from "sonner";

export default function ContactAndCTA() {
  const [email, setEmail] = useState("");

  const handleRoadmap = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Roadmap PDF sent! Check your email.");
    setEmail("");
  };

  return (
    <>
      {/* Email capture */}
      <section className="py-20 bg-card/50">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mx-auto max-w-xl text-center"
          >
            <Mail className="mx-auto mb-4 h-10 w-10 text-primary" />
            <h2 className="mb-3 font-heading text-2xl font-bold md:text-3xl">
              Get Free DSA Roadmap PDF
            </h2>
            <p className="mb-6 text-muted-foreground">
              Enter your email to receive a structured DSA learning roadmap — completely free
            </p>
            <form onSubmit={handleRoadmap} className="flex gap-3">
              <Input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="flex-1"
              />
              <Button variant="hero" type="submit">
                Send <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </form>
          </motion.div>
        </div>
      </section>

      {/* Feedback */}
      <section className="py-20" id="contact">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mx-auto max-w-xl"
          >
            <h2 className="mb-3 text-center font-heading text-2xl font-bold md:text-3xl">
              Get in Touch
            </h2>
            <p className="mb-8 text-center text-muted-foreground">
              Have a question or feedback? We'd love to hear from you
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                toast.success("Message sent! We'll get back to you soon.");
              }}
              className="flex flex-col gap-4"
            >
              <Input placeholder="Your name" required />
              <Input type="email" placeholder="Your email" required />
              <Textarea placeholder="Your message..." rows={4} required />
              <Button variant="hero" type="submit" className="self-end">
                <Send className="mr-2 h-4 w-4" />
                Send Message
              </Button>
            </form>
          </motion.div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mx-auto max-w-2xl rounded-3xl bg-hero-gradient p-10 text-center text-primary-foreground shadow-xl md:p-14"
          >
            <h2 className="mb-4 font-heading text-3xl font-bold md:text-4xl">
              Ready to Master DSA?
            </h2>
            <p className="mb-8 text-primary-foreground/80">
              Start your journey today with structured notes and curated problem sets
            </p>
            <Button variant="accent" size="xl" asChild>
              <a href="#topic-wise">
                Start Learning Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </a>
            </Button>
          </motion.div>
        </div>
      </section>
    </>
  );
}
