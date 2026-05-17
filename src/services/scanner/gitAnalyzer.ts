import { execSync } from "child_process";

/**
 * Parsed git commit.
 */
export interface GitCommit {
  hash: string;
  message: string;
}

/**
 * Read recent git commits from the repository.
 * Returns empty array if not a git repo or git is unavailable.
 */
export function getRecentCommits(
  root: string,
  count: number = 20
): GitCommit[] {
  try {
    const output = execSync(
      `git log --oneline -n ${count} --no-decorate`,
      {
        cwd: root,
        encoding: "utf-8",
        stdio: ["pipe", "pipe", "pipe"],
        timeout: 5000,
      }
    );

    return output
      .trim()
      .split("\n")
      .filter((line) => line.length > 0)
      .map((line) => {
        const spaceIdx = line.indexOf(" ");
        return {
          hash: line.substring(0, spaceIdx),
          message: line.substring(spaceIdx + 1),
        };
      });
  } catch {
    // Not a git repo or git not installed
    return [];
  }
}

/**
 * Keyword-to-activity mapping for commit message analysis.
 */
const ACTIVITY_PATTERNS: { keywords: string[]; activity: string }[] = [
  {
    keywords: ["auth", "login", "signup", "sign-up", "sign-in", "register"],
    activity: "Authentication",
  },
  {
    keywords: ["payment", "stripe", "billing", "checkout", "subscription"],
    activity: "Payment system",
  },
  {
    keywords: ["dashboard", "admin", "analytics"],
    activity: "Dashboard",
  },
  {
    keywords: ["api", "endpoint", "route", "controller"],
    activity: "API development",
  },
  {
    keywords: ["database", "schema", "migration", "model", "prisma", "db"],
    activity: "Database",
  },
  {
    keywords: ["test", "spec", "jest", "vitest", "testing"],
    activity: "Testing",
  },
  {
    keywords: ["deploy", "ci", "cd", "docker", "build", "release"],
    activity: "DevOps / Deployment",
  },
  {
    keywords: ["ui", "css", "style", "layout", "design", "component", "page"],
    activity: "UI/UX",
  },
  {
    keywords: ["notification", "email", "push", "sms", "alert"],
    activity: "Notifications",
  },
  {
    keywords: ["upload", "file", "storage", "s3", "image"],
    activity: "File management",
  },
  {
    keywords: ["docs", "readme", "documentation"],
    activity: "Documentation",
  },
  {
    keywords: ["config", "setup", "init", "scaffold", "boilerplate"],
    activity: "Project setup",
  },
  {
    keywords: ["fix", "bug", "patch", "hotfix", "resolve"],
    activity: "Bug fix",
  },
  {
    keywords: ["refactor", "cleanup", "clean up", "restructure"],
    activity: "Refactoring",
  },
  {
    keywords: ["security", "cors", "helmet", "sanitize", "xss"],
    activity: "Security",
  },
];

/**
 * Classify a commit message into a human-readable activity.
 */
function classifyCommit(message: string): string {
  const lower = message.toLowerCase();

  for (const pattern of ACTIVITY_PATTERNS) {
    for (const keyword of pattern.keywords) {
      if (lower.includes(keyword)) {
        // Determine action verb
        const isAdd =
          lower.startsWith("add") ||
          lower.startsWith("create") ||
          lower.startsWith("implement") ||
          lower.startsWith("feat");
        const isFix =
          lower.startsWith("fix") ||
          lower.startsWith("patch") ||
          lower.startsWith("resolve");
        const isUpdate =
          lower.startsWith("update") ||
          lower.startsWith("improve") ||
          lower.startsWith("enhance");
        const isStart =
          lower.startsWith("start") ||
          lower.startsWith("begin") ||
          lower.startsWith("wip");

        if (isFix) return `${pattern.activity} bug fixed`;
        if (isStart) return `${pattern.activity} started`;
        if (isUpdate) return `${pattern.activity} updated`;
        if (isAdd) return `${pattern.activity} added`;
        return `${pattern.activity} work`;
      }
    }
  }

  // No pattern matched — return cleaned-up commit message
  return message.charAt(0).toUpperCase() + message.slice(1);
}

/**
 * Analyze git history and return human-readable recent work items.
 * Deduplicates similar activities.
 */
export function analyzeGitHistory(root: string): string[] {
  const commits = getRecentCommits(root);
  if (commits.length === 0) return [];

  const activities: string[] = [];
  const seen = new Set<string>();

  for (const commit of commits) {
    const activity = classifyCommit(commit.message);
    // Deduplicate by normalized activity
    const key = activity.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      activities.push(activity);
    }
  }

  // Return at most 10 items
  return activities.slice(0, 10);
}
