import fs from "fs/promises";
import path from "path";
import { shouldIgnoreDir, shouldIgnoreFile } from "../utils/ignore.js";

/** Metadata about a scanned file */
export interface FileInfo {
  /** Relative path from project root */
  relativePath: string;
  /** Absolute path */
  absolutePath: string;
  /** File size in bytes */
  size: number;
  /** Last modified time as ISO string */
  modified: string;
}

/**
 * Recursively scan a project directory and return file metadata.
 * Respects ignore patterns for directories and files.
 */
export async function scanProjectFiles(
  root: string,
  maxDepth: number = 10
): Promise<FileInfo[]> {
  const files: FileInfo[] = [];
  await walkDir(root, root, files, 0, maxDepth);
  return files;
}

async function walkDir(
  root: string,
  currentDir: string,
  results: FileInfo[],
  depth: number,
  maxDepth: number
): Promise<void> {
  if (depth > maxDepth) return;

  let entries;
  try {
    entries = await fs.readdir(currentDir, { withFileTypes: true });
  } catch {
    return;
  }

  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (shouldIgnoreDir(entry.name)) continue;
      await walkDir(
        root,
        path.join(currentDir, entry.name),
        results,
        depth + 1,
        maxDepth
      );
    } else if (entry.isFile()) {
      if (shouldIgnoreFile(entry.name)) continue;

      const absolutePath = path.join(currentDir, entry.name);
      try {
        const stat = await fs.stat(absolutePath);
        results.push({
          relativePath: path.relative(root, absolutePath),
          absolutePath,
          size: stat.size,
          modified: stat.mtime.toISOString(),
        });
      } catch {
        // Skip files that can't be stat'd
      }
    }
  }
}

/**
 * Compare two file lists and identify changes.
 */
export function diffFileLists(
  oldFiles: string[],
  newFiles: string[]
): { added: string[]; deleted: string[] } {
  const oldSet = new Set(oldFiles);
  const newSet = new Set(newFiles);

  const added = newFiles.filter((f) => !oldSet.has(f));
  const deleted = oldFiles.filter((f) => !newSet.has(f));

  return { added, deleted };
}
