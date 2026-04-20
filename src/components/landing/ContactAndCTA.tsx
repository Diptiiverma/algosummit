import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { motion } from "framer-motion";
import { Send, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth, supabase } from "@/contexts/AuthContext";

export default function ContactAndCTA() {
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: ""
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const { error } = await supabase.from("feedback").insert({
        user_id: user?.id || null,
        type: "feedback",
        name: formData.name,
        email: formData.email,
        message: formData.message,
        status: "pending"
      });

      if (error) throw error;

      toast.success("Message sent! We'll get back to you soon.");
      setFormData({ name: "", email: "", message: "" });
    } catch (error: any) {
      console.error("Feedback submission error:", error);
      toast.error(error.message || "Failed to send message. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <section className="py-20 scroll-mt-4" id="contact">
        <div className="container">
          <div className="mx-auto flex max-w-5xl items-center justify-center">

            {/* Form with relative positioning so girl can overlap */}
            <div className="relative w-full max-w-xl">

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="w-full text-center"
              >
                <h2 className="mb-3 font-heading text-2xl font-bold md:text-3xl">
                  Get in Touch
                </h2>
                <p className="mb-8 text-muted-foreground">
                  Have a question or feedback? We'd love to hear from you
                </p>
                <form
                  onSubmit={handleSubmit}
                  className="flex flex-col gap-4"
                >
                  <Input
                    placeholder="Your name"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    disabled={isSubmitting}
                  />
                  <Input
                    type="email"
                    placeholder="Your email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    disabled={isSubmitting}
                  />
                  <Textarea
                    placeholder="Your message..."
                    rows={4}
                    required
                    value={formData.message}
                    onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                    disabled={isSubmitting}
                  />
                  <Button
                    variant="hero"
                    type="submit"
                    className="self-center min-w-[160px]"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="mr-2 h-4 w-4" />
                    )}
                    {isSubmitting ? "Sending..." : "Send Message"}
                  </Button>
                </form>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="hidden md:block absolute -right-56 top-24 -translate-y-[85%] z-10"
              >
                <motion.img
                  src="/contact.png"
                  alt="Support"
                  className="w-[22rem] lg:w-[26rem] object-contain"
                  style={{ filter: "none" }}
                  animate={{ y: [0, -6, 0] }}
                  transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                />
              </motion.div>

            </div>

          </div>
        </div>
      </section>
    </>
  );
}
