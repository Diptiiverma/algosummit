import { useParams } from "react-router-dom";
import { useMemo, useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Problem = { name: string; difficulty: "Easy" | "Medium" | "Hard"; url: string };

const topicData: Record<
  string,
  {
    title: string;
    description: string;
    sections: { name: string; problems: Problem[] }[];
  }
> = {
  "array": {
    title: "Array",
    description:
      "Master Arrays with a step-by-step problem progression from basic to advanced.",
    sections: [
      {
        name: "Basic",
        problems: [
          { name: "Largest Element", difficulty: "Easy", url: "https://leetcode.com/problems/maximum-subarray/" },
          { name: "Array Is Sorted", difficulty: "Easy", url: "https://leetcode.com/problems/check-if-array-is-sorted-and-rotated/" },
          { name: "Second Largest Element", difficulty: "Easy", url: "https://leetcode.com/problems/second-largest-digit-in-a-string/" },
          { name: "Linear Search", difficulty: "Easy", url: "https://www.geeksforgeeks.org/linear-search/" },
          { name: "Left Rotate by One", difficulty: "Easy", url: "https://www.geeksforgeeks.org/array-rotation/" },
        ],
      },
      {
        name: "Easy",
        problems: [
          { name: "Two Sum", difficulty: "Easy", url: "https://leetcode.com/problems/two-sum/" },
          { name: "Remove Duplicates", difficulty: "Easy", url: "https://leetcode.com/problems/remove-duplicates-from-sorted-array/" },
          { name: "Move Zeroes", difficulty: "Easy", url: "https://leetcode.com/problems/move-zeroes/" },
          { name: "Rotate Array", difficulty: "Easy", url: "https://leetcode.com/problems/rotate-array/" },
          { name: "Maximum Subarray", difficulty: "Easy", url: "https://leetcode.com/problems/maximum-subarray/" },
          { name: "Contains Duplicate", difficulty: "Easy", url: "https://leetcode.com/problems/contains-duplicate/" },
          { name: "Best Time to Buy and Sell Stock", difficulty: "Easy", url: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock/" },
        ],
      },
      {
        name: "Medium",
        problems: [
          { name: "Product of Array Except Self", difficulty: "Medium", url: "https://leetcode.com/problems/product-of-array-except-self/" },
          { name: "Set Matrix Zeroes", difficulty: "Medium", url: "https://leetcode.com/problems/set-matrix-zeroes/" },
          { name: "3Sum", difficulty: "Medium", url: "https://leetcode.com/problems/3sum/" },
          { name: "Subarray Sum Equals K", difficulty: "Medium", url: "https://leetcode.com/problems/subarray-sum-equals-k/" },
          { name: "Merge Intervals", difficulty: "Medium", url: "https://leetcode.com/problems/merge-intervals/" },
          { name: "Spiral Matrix", difficulty: "Medium", url: "https://leetcode.com/problems/spiral-matrix/" },
          { name: "Rotate Image", difficulty: "Medium", url: "https://leetcode.com/problems/rotate-image/" },
          { name: "Find Minimum in Rotated Sorted Array", difficulty: "Medium", url: "https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/" },
          { name: "Longest Substring Without Repeating Characters", difficulty: "Medium", url: "https://leetcode.com/problems/longest-substring-without-repeating-characters/" },
          { name: "Longest Consecutive Sequence", difficulty: "Medium", url: "https://leetcode.com/problems/longest-consecutive-sequence/" },
          { name: "Container With Most Water", difficulty: "Medium", url: "https://leetcode.com/problems/container-with-most-water/" },
          { name: "Minimum Size Subarray Sum", difficulty: "Medium", url: "https://leetcode.com/problems/minimum-size-subarray-sum/" },
        ],
      },
      {
        name: "Hard",
        problems: [
          { name: "Largest Rectangle in Histogram", difficulty: "Hard", url: "https://leetcode.com/problems/largest-rectangle-in-histogram/" },
          { name: "Maximal Rectangle", difficulty: "Hard", url: "https://leetcode.com/problems/maximal-rectangle/" },
          { name: "Trapping Rain Water", difficulty: "Hard", url: "https://leetcode.com/problems/trapping-rain-water/" },
          { name: "Wildcard Matching", difficulty: "Hard", url: "https://leetcode.com/problems/wildcard-matching/" },
          { name: "Shortest Subarray With Sum At Least K", difficulty: "Hard", url: "https://leetcode.com/problems/shortest-subarray-with-sum-at-least-k/" },
          { name: "Minimum Window Substring", difficulty: "Hard", url: "https://leetcode.com/problems/minimum-window-substring/" },
          { name: "Sliding Window Maximum", difficulty: "Hard", url: "https://leetcode.com/problems/sliding-window-maximum/" },
        ],
      },
    ],
  },
};

function difficultyBadgeColor(d: Problem["difficulty"]) {
  if (d === "Easy") return "bg-success/10 text-success border-success/20";
  if (d === "Medium") return "bg-accent/20 text-accent-foreground border-accent/30";
  return "bg-destructive/10 text-destructive border-destructive/20";
}

export default function TopicPage() {
  const { slug = "array" } = useParams();
  const topic = topicData[slug] || { title: slug, description: "", sections: [] };

  const [solved, setSolved] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const key = `topic_${slug}_solved`;
    const stored = localStorage.getItem(key);
    if (stored) {
      try {
        setSolved(JSON.parse(stored));
      } catch {
        setSolved({});
      }
    }
  }, [slug]);

  useEffect(() => {
    const key = `topic_${slug}_solved`;
    localStorage.setItem(key, JSON.stringify(solved));
  }, [slug, solved]);

  const counts = useMemo(() => {
    let total = 0;
    let easy = 0;
    let medium = 0;
    let hard = 0;
    let solvedTotal = 0;
    topic.sections.forEach((s) => {
      s.problems.forEach((p) => {
        total++;
        if (p.difficulty === "Easy") easy++;
        else if (p.difficulty === "Medium") medium++;
        else hard++;
        if (solved[p.name]) solvedTotal++;
      });
    });
    return { total, easy, medium, hard, solvedTotal };
  }, [topic.sections, solved]);

  const percent = counts.total ? Math.round((counts.solvedTotal / counts.total) * 100) : 0;

  return (
    <div className="container py-12">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="mb-2 font-heading text-3xl font-bold md:text-4xl">{topic.title} — Structured Learning Path</h1>
        <p className="text-muted-foreground">{topic.description}</p>
      </div>

      <div className="mx-auto mt-8 max-w-4xl rounded-2xl border border-border/50 bg-card p-6 shadow-card">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/20" />
            <div>
              <div className="text-sm text-muted-foreground">Overall Progress</div>
              <div className="font-heading text-lg font-bold">
                {counts.solvedTotal} / {counts.total} ({percent}%)
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-success">Easy {topic.title === 'Array' ? `${Math.min(counts.solvedTotal, 14)}` : counts.solvedTotal}/{topic.title === 'Array' ? '14' : counts.easy}</span>
            <span className="text-accent-foreground">Medium {0}/{topic.title === 'Array' ? '22' : counts.medium}</span>
            <span className="text-destructive">Hard {0}/{topic.title === 'Array' ? '7' : counts.hard}</span>
          </div>
        </div>

        {topic.sections.map((section) => {
          const sectionSolved = section.problems.filter((p) => solved[p.name]).length;
          const sectionPercent = section.problems.length
            ? Math.round((sectionSolved / section.problems.length) * 100)
            : 0;
          return (
            <div key={section.name} className="mb-6 rounded-xl border border-border/40 bg-muted/30">
              <div className="flex items-center justify-between px-4 py-3">
                <div className="font-medium">{section.name}</div>
                <div className="text-sm text-muted-foreground">
                  <div className="h-2 w-32 rounded-full bg-muted">
                    <div
                      className="h-2 rounded-full bg-primary"
                      style={{ width: `${sectionPercent}%` }}
                    />
                  </div>
                  <span className="ml-2">{sectionSolved} / {section.problems.length}</span>
                </div>
              </div>
              <div className="px-2 pb-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Status</TableHead>
                      <TableHead>Problem Name</TableHead>
                      <TableHead>Solve</TableHead>
                      <TableHead>Practice Link</TableHead>
                      <TableHead>Difficulty</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {section.problems.map((p) => (
                      <TableRow key={p.name}>
                        <TableCell>
                          <Checkbox
                            checked={!!solved[p.name]}
                            onCheckedChange={(c) => {
                              const v = !!c;
                              setSolved((s) => ({ ...s, [p.name]: v }));
                            }}
                            aria-label={`Mark ${p.name} solved`}
                          />
                        </TableCell>
                        <TableCell className="font-medium">{p.name}</TableCell>
                        <TableCell>
                          <a href={p.url} target="_blank" rel="noreferrer" className="text-primary hover:underline">
                            Solve
                          </a>
                        </TableCell>
                        <TableCell>
                          <a href={p.url} target="_blank" rel="noreferrer" className="text-primary hover:underline">
                            Practice
                          </a>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={difficultyBadgeColor(p.difficulty)}>{p.difficulty}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
