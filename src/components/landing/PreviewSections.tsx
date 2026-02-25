import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";

interface NotePreview {
  title: string;
  difficulty: string;
  description: string;
  price: string;
}

const topicNotes: NotePreview[] = [
  { title: "Arrays & Strings", difficulty: "Beginner", description: "Complete guide with 50+ problems", price: "₹99" },
  { title: "Trees & BST", difficulty: "Intermediate", description: "In-depth traversals and operations", price: "₹149" },
  { title: "Dynamic Programming", difficulty: "Advanced", description: "40+ DP patterns explained visually", price: "₹199" },
];

const patternNotes: NotePreview[] = [
  { title: "Sliding Window", difficulty: "Beginner", description: "Master the sliding window technique", price: "₹99" },
  { title: "Two Pointers", difficulty: "Intermediate", description: "Efficient two-pointer strategies", price: "₹99" },
  { title: "Graph Traversal (BFS/DFS)", difficulty: "Advanced", description: "Complete BFS & DFS patterns", price: "₹149" },
];

function difficultyColor(d: string) {
  if (d === "Beginner") return "bg-success/10 text-success border-success/20";
  if (d === "Intermediate") return "bg-accent/20 text-accent-foreground border-accent/30";
  return "bg-destructive/10 text-destructive border-destructive/20";
}

function NoteCard({ note }: { note: NotePreview }) {
  return (
    <div className="rounded-2xl border border-border/50 bg-card p-6 shadow-card transition-all duration-300 hover:shadow-card-hover">
      <div className="mb-3 flex items-center justify-between">
        <Badge variant="outline" className={difficultyColor(note.difficulty)}>
          {note.difficulty}
        </Badge>
        <span className="font-heading text-lg font-bold text-primary">{note.price}</span>
      </div>
      <h4 className="mb-2 font-heading text-lg font-bold">{note.title}</h4>
      <p className="mb-4 text-sm text-muted-foreground">{note.description}</p>
      <Button variant="outline" size="sm" className="w-full">
        <Eye className="mr-2 h-4 w-4" />
        Preview Notes
      </Button>
    </div>
  );
}

export default function PreviewSections() {
  return (
    <>
      <section className="py-20" id="topic-wise">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mx-auto mb-12 max-w-2xl text-center"
          >
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
              Topic-Wise DSA
            </div>
            <h2 className="mb-4 font-heading text-3xl font-bold md:text-4xl">
              Learn by Topic
            </h2>
            <p className="text-muted-foreground">
              Master each data structure and algorithm individually with curated problem sets
            </p>
          </motion.div>

          <div className="mx-auto grid max-w-4xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {topicNotes.map((note, i) => (
              <motion.div
                key={note.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <NoteCard note={note} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-card/50" id="pattern-wise">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mx-auto mb-12 max-w-2xl text-center"
          >
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-accent/20 px-4 py-1.5 text-sm font-medium text-accent-foreground">
              Pattern-Wise DSA
            </div>
            <h2 className="mb-4 font-heading text-3xl font-bold md:text-4xl">
              Learn by Pattern
            </h2>
            <p className="text-muted-foreground">
              Crack interviews faster by mastering recurring problem-solving patterns
            </p>
          </motion.div>

          <div className="mx-auto grid max-w-4xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {patternNotes.map((note, i) => (
              <motion.div
                key={note.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <NoteCard note={note} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
