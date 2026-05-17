import { z } from "zod";

/**
 * Result of a full project scan.
 */
export const ScanResultSchema = z.object({
  /** All source file paths (relative to root) */
  files: z.array(z.string()),
  /** All folder paths (relative to root) */
  folders: z.array(z.string()),
  /** Production dependencies from package.json */
  dependencies: z.record(z.string(), z.string()),
  /** Dev dependencies from package.json */
  devDependencies: z.record(z.string(), z.string()),
  /** Scripts from package.json */
  scripts: z.record(z.string(), z.string()),
  /** Primary detected framework */
  framework: z.string(),
  /** All detected frameworks/tools */
  frameworks: z.array(z.string()),
  /** Detected programming languages */
  languages: z.array(z.string()),
  /** Project name from package.json or folder */
  projectName: z.string(),
  /** Flags */
  hasTypescript: z.boolean(),
  hasDocker: z.boolean(),
  hasCICD: z.boolean(),
  hasTests: z.boolean(),
});

export type ScanResult = z.infer<typeof ScanResultSchema>;

/**
 * A framework detection signature.
 * If indicators match, the framework is detected.
 */
export interface FrameworkSignature {
  /** Display name, e.g. "Next.js" */
  name: string;
  /** Indicators that suggest this framework is in use */
  indicators: {
    /** File names or paths that must exist (any match) */
    files?: string[];
    /** Package names in dependencies (any match) */
    dependencies?: string[];
    /** Folder names that must exist (any match) */
    folders?: string[];
  };
  /** Priority for "primary framework" selection (higher = more specific) */
  priority: number;
}

/**
 * Language extension mapping.
 */
export const LANGUAGE_EXTENSIONS: Record<string, string> = {
  ".ts": "TypeScript",
  ".tsx": "TypeScript",
  ".js": "JavaScript",
  ".jsx": "JavaScript",
  ".py": "Python",
  ".rb": "Ruby",
  ".go": "Go",
  ".rs": "Rust",
  ".java": "Java",
  ".kt": "Kotlin",
  ".swift": "Swift",
  ".cs": "C#",
  ".cpp": "C++",
  ".c": "C",
  ".php": "PHP",
  ".vue": "Vue",
  ".svelte": "Svelte",
  ".dart": "Dart",
  ".lua": "Lua",
  ".ex": "Elixir",
  ".exs": "Elixir",
};
