import path from "path";
import fs from "fs/promises";

/** Name of the context directory */
export const CONTEXT_DIR = ".contextdrop";

/** Brain state file */
export const BRAIN_FILE = "brain.json";

/** Timeline events file */
export const TIMELINE_FILE = "timeline.json";

/** Snapshots directory */
export const SNAPSHOTS_DIR = "snapshots";

/**
 * Resolve a path relative to the .contextdrop directory.
 */
export function contextPath(root: string, ...segments: string[]): string {
  return path.join(root, CONTEXT_DIR, ...segments);
}

/**
 * Get the brain.json path for a project root.
 */
export function brainPath(root: string): string {
  return contextPath(root, BRAIN_FILE);
}

/**
 * Get the timeline.json path for a project root.
 */
export function timelinePath(root: string): string {
  return contextPath(root, TIMELINE_FILE);
}

/**
 * Get the snapshots directory path for a project root.
 */
export function snapshotsPath(root: string): string {
  return contextPath(root, SNAPSHOTS_DIR);
}

/**
 * Walk up the directory tree to find the nearest .contextdrop folder.
 * Returns the project root (parent of .contextdrop) or null if not found.
 */
export async function findContextRoot(
  startDir?: string
): Promise<string | null> {
  let current = startDir || process.cwd();

  while (true) {
    const candidate = path.join(current, CONTEXT_DIR);
    try {
      const stat = await fs.stat(candidate);
      if (stat.isDirectory()) {
        return current;
      }
    } catch {
      // Directory doesn't exist, keep searching
    }

    const parent = path.dirname(current);
    if (parent === current) {
      // Reached filesystem root
      return null;
    }
    current = parent;
  }
}

/**
 * Ensure a .contextdrop directory exists, or throw if not found.
 * Useful for commands that require an initialized project.
 */
export async function requireContextRoot(): Promise<string> {
  const root = await findContextRoot();
  if (!root) {
    throw new Error(
      "No .contextdrop directory found. Run 'context init' first."
    );
  }
  return root;
}
