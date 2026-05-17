import type { FileInfo } from "./fileScanner.js";
import type { ChangeRecord } from "../types/snapshot.js";
import path from "path";

/**
 * Compare old and new file scans to produce change records.
 */
export function summarizeChanges(
  oldFiles: FileInfo[],
  newFiles: FileInfo[]
): ChangeRecord[] {
  const changes: ChangeRecord[] = [];

  const oldMap = new Map(oldFiles.map((f) => [f.relativePath, f]));
  const newMap = new Map(newFiles.map((f) => [f.relativePath, f]));

  // Find added & modified files
  for (const [relPath, newFile] of newMap) {
    const oldFile = oldMap.get(relPath);
    if (!oldFile) {
      changes.push({
        file: relPath,
        type: "added",
        description: `New file: ${relPath}`,
      });
    } else if (oldFile.modified !== newFile.modified || oldFile.size !== newFile.size) {
      changes.push({
        file: relPath,
        type: "modified",
        description: `Modified: ${relPath}`,
      });
    }
  }

  // Find deleted files
  for (const [relPath] of oldMap) {
    if (!newMap.has(relPath)) {
      changes.push({
        file: relPath,
        type: "deleted",
        description: `Deleted: ${relPath}`,
      });
    }
  }

  return changes;
}

/**
 * Identify important files using heuristics.
 * These are files that are typically crucial to understanding a project.
 */
export function identifyImportantFiles(files: FileInfo[]): string[] {
  const importantPatterns = [
    "package.json",
    "tsconfig.json",
    "README.md",
    "readme.md",
    ".env.example",
    "docker-compose.yml",
    "Dockerfile",
    "Makefile",
    "Cargo.toml",
    "go.mod",
    "requirements.txt",
    "pyproject.toml",
  ];

  /** Patterns for entry point files */
  const entryPatterns = [
    /^src\/(index|main|app|cli)\.(ts|js|tsx|jsx)$/,
    /^(index|main|app)\.(ts|js|tsx|jsx)$/,
  ];

  const important: string[] = [];

  for (const file of files) {
    const baseName = path.basename(file.relativePath);

    // Check exact name matches
    if (importantPatterns.includes(baseName)) {
      important.push(file.relativePath);
      continue;
    }

    // Check entry point patterns
    const normalized = file.relativePath.replace(/\\/g, "/");
    for (const pattern of entryPatterns) {
      if (pattern.test(normalized)) {
        important.push(file.relativePath);
        break;
      }
    }
  }

  return important;
}

/**
 * Generate a human-readable summary of detected changes.
 */
export function generateChangeSummary(changes: ChangeRecord[]): string {
  if (changes.length === 0) return "No changes detected.";

  const added = changes.filter((c) => c.type === "added");
  const modified = changes.filter((c) => c.type === "modified");
  const deleted = changes.filter((c) => c.type === "deleted");

  const parts: string[] = [];

  if (added.length > 0) {
    parts.push(`${added.length} file(s) added`);
  }
  if (modified.length > 0) {
    parts.push(`${modified.length} file(s) modified`);
  }
  if (deleted.length > 0) {
    parts.push(`${deleted.length} file(s) deleted`);
  }

  return parts.join(", ");
}
