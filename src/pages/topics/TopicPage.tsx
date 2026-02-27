import { useParams, Link } from "react-router-dom";
import { useMemo, useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, Circle, ExternalLink, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";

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
  "string": {
    title: "Strings",
    description: "Fundamental string manipulation and pattern matching problems.",
    sections: [
      {
        name: "Easy",
        problems: [
          { name: "Valid Anagram", difficulty: "Easy", url: "https://leetcode.com/problems/valid-anagram/" },
          { name: "Isomorphic Strings", difficulty: "Easy", url: "https://leetcode.com/problems/isomorphic-strings/" },
          { name: "Valid Palindrome", difficulty: "Easy", url: "https://leetcode.com/problems/valid-palindrome/" },
        ],
      },
      {
        name: "Medium",
        problems: [
          { name: "Longest Substring Without Repeating Characters", difficulty: "Medium", url: "https://leetcode.com/problems/longest-substring-without-repeating-characters/" },
          { name: "Group Anagrams", difficulty: "Medium", url: "https://leetcode.com/problems/group-anagrams/" },
          { name: "Longest Palindromic Substring", difficulty: "Medium", url: "https://leetcode.com/problems/longest-palindromic-substring/" },
        ],
      },
      {
        name: "Hard",
        problems: [
          { name: "Minimum Window Substring", difficulty: "Hard", url: "https://leetcode.com/problems/minimum-window-substring/" },
          { name: "Wildcard Matching", difficulty: "Hard", url: "https://leetcode.com/problems/wildcard-matching/" },
        ],
      },
    ],
  },
  "linked-list": {
    title: "Linked List",
    description: "Core linked list operations and interview-classic questions.",
    sections: [
      {
        name: "Easy",
        problems: [
          { name: "Reverse Linked List", difficulty: "Easy", url: "https://leetcode.com/problems/reverse-linked-list/" },
          { name: "Merge Two Sorted Lists", difficulty: "Easy", url: "https://leetcode.com/problems/merge-two-sorted-lists/" },
        ],
      },
      {
        name: "Medium",
        problems: [
          { name: "Add Two Numbers", difficulty: "Medium", url: "https://leetcode.com/problems/add-two-numbers/" },
          { name: "LRU Cache", difficulty: "Medium", url: "https://leetcode.com/problems/lru-cache/" },
        ],
      },
      {
        name: "Hard",
        problems: [
          { name: "Reverse Nodes in k-Group", difficulty: "Hard", url: "https://leetcode.com/problems/reverse-nodes-in-k-group/" },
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
  const fallbackTitle = slug
    .split("-")
    .map((s) => (s.length ? s[0].toUpperCase() + s.slice(1) : s))
    .join(" ");
  const topic = topicData[slug] || {
    title: fallbackTitle,
    description: "Curated problems arranged from easy to hard.",
    sections: [
      {
        name: "Easy",
        problems: [
          { name: "Explore easy problems", difficulty: "Easy", url: `https://leetcode.com/problemset/all/?search=${encodeURIComponent(fallbackTitle)}` },
        ],
      },
      {
        name: "Medium",
        problems: [
          { name: "Explore medium problems", difficulty: "Medium", url: `https://leetcode.com/problemset/all/?difficulty=MEDIUM&search=${encodeURIComponent(fallbackTitle)}` },
        ],
      },
      {
        name: "Hard",
        problems: [
          { name: "Explore hard problems", difficulty: "Hard", url: `https://leetcode.com/problemset/all/?difficulty=HARD&search=${encodeURIComponent(fallbackTitle)}` },
        ],
      },
    ],
  };

  const [solved, setSolved] = useState<Record<string, boolean>>({});
  const toggleSolved = (name: string) => setSolved((s) => ({ ...s, [name]: !s[name] }));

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
  const flatProblems = useMemo(() => topic.sections.flatMap((s) => s.problems), [topic.sections]);
  const easySolved = flatProblems.filter((p) => p.difficulty === "Easy" && solved[p.name]).length;
  const medSolved = flatProblems.filter((p) => p.difficulty === "Medium" && solved[p.name]).length;
  const hardSolved = flatProblems.filter((p) => p.difficulty === "Hard" && solved[p.name]).length;

  return (
    <div className="container py-12">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="mb-2 font-heading text-3xl font-bold md:text-4xl">{topic.title} — Structured Learning Path</h1>
        <p className="text-muted-foreground">{topic.description}</p>
      </div>

      {/* Progress card separate */}
      <div className="mx-auto mt-8 max-w-4xl rounded-2xl border border-border/50 bg-card p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
              <Trophy className="h-5 w-5 text-primary" />
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Overall Progress</div>
              <div className="font-heading text-xl font-bold">
                {counts.solvedTotal} / {counts.total} <span className="text-sm font-normal text-muted-foreground">({percent}%)</span>
              </div>
            </div>
          </div>
          <div className="flex gap-4 text-sm">
            <span className="text-green-600 font-semibold">Easy {easySolved}/{counts.easy}</span>
            <span className="text-yellow-600 font-semibold">Medium {medSolved}/{counts.medium}</span>
            <span className="text-red-600 font-semibold">Hard {hardSolved}/{counts.hard}</span>
          </div>
        </div>
        <Progress value={percent} className="h-2" />
      </div>

      {/* Sections in pattern-like UI */}
      <div className="mx-auto mt-6 max-w-4xl">
        {topic.sections.map((section, si) => {
          const sectionSolved = section.problems.filter((p) => solved[p.name]).length;
          const sectionPercent = section.problems.length
            ? Math.round((sectionSolved / section.problems.length) * 100)
            : 0;
          return (
            <div key={section.name} className="mb-6 rounded-2xl border border-border/50 bg-card overflow-hidden shadow-sm">
              {/* Section header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-border/40 bg-muted/30">
                <div className="font-heading font-semibold">{section.name}</div>
                <div className="flex items-center gap-2 w-32">
                  <Progress value={sectionPercent} className="h-1.5 flex-1" />
                  <span className="text-xs text-muted-foreground w-8 text-right">{sectionPercent}%</span>
                </div>
              </div>
              {/* Table header (grid) */}
              <div className="grid grid-cols-[40px_1fr_100px_100px] gap-2 px-6 py-3 border-b border-border/30 bg-muted/10">
                <div className="text-xs font-semibold text-muted-foreground">Done</div>
                <div className="text-xs font-semibold text-muted-foreground">Problem Name</div>
                <div className="text-xs font-semibold text-muted-foreground">Difficulty</div>
                <div className="text-xs font-semibold text-muted-foreground">Practice</div>
              </div>
              {/* Rows */}
              {section.problems.map((p, i) => (
                <div
                  key={p.name}
                  className={`grid grid-cols-[40px_1fr_100px_100px] gap-2 items-center px-6 py-3.5 ${
                    i < section.problems.length - 1 ? "border-b border-border/20" : ""
                  } ${solved[p.name] ? "bg-green-50/50 dark:bg-green-950/10" : "hover:bg-muted/30"}`}
                >
                  <button onClick={() => toggleSolved(p.name)} aria-label={`Mark ${p.name} solved`}>
                    {solved[p.name] ? <CheckCircle2 className="h-5 w-5 text-primary" /> : <Circle className="h-5 w-5 text-muted-foreground/50" />}
                  </button>
                  <span className={`text-sm font-medium ${solved[p.name] ? "line-through text-muted-foreground" : ""}`}>{p.name}</span>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border w-fit ${difficultyBadgeColor(p.difficulty)}`}>
                    {p.difficulty}
                  </span>
                  <a href={p.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                    Practice <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
