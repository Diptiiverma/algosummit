import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Upload } from "lucide-react";

export default function AdminUpload() {
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      toast.success("Note published successfully!");
      setLoading(false);
    }, 1000);
  };

  return (
    <div>
      <h1 className="mb-8 font-heading text-3xl font-bold">Upload New Note</h1>
      <form onSubmit={handleSubmit} className="mx-auto max-w-2xl space-y-6">
        <div className="rounded-2xl border border-border/50 bg-card p-6 shadow-card space-y-5">
          <div>
            <Label htmlFor="title">Title</Label>
            <Input id="title" required placeholder="e.g. Arrays & Strings" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Category</Label>
              <Select>
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="topic">Topic-Wise</SelectItem>
                  <SelectItem value="pattern">Pattern-Wise</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Difficulty</Label>
              <Select>
                <SelectTrigger><SelectValue placeholder="Select difficulty" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="price">Price (₹)</Label>
            <Input id="price" type="number" min={0} required placeholder="99" />
          </div>
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" rows={3} required placeholder="Describe the note contents..." />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Full PDF</Label>
              <div className="mt-1 flex items-center justify-center rounded-xl border-2 border-dashed border-border p-6 text-center text-sm text-muted-foreground cursor-pointer hover:border-primary/40 transition-colors">
                <Upload className="mr-2 h-4 w-4" />
                Upload full PDF
              </div>
            </div>
            <div>
              <Label>Preview PDF (first 10 pages)</Label>
              <div className="mt-1 flex items-center justify-center rounded-xl border-2 border-dashed border-border p-6 text-center text-sm text-muted-foreground cursor-pointer hover:border-primary/40 transition-colors">
                <Upload className="mr-2 h-4 w-4" />
                Upload preview PDF
              </div>
            </div>
          </div>
        </div>
        <Button variant="hero" size="lg" type="submit" disabled={loading} className="w-full">
          {loading ? "Publishing..." : "Publish Note"}
        </Button>
      </form>
    </div>
  );
}
