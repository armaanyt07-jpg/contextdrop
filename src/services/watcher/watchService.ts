import fs from "fs";
import path from "path";
import { readBrainV2, writeBrainV2 } from "../../core/brain.js";
import { appendTimelineEvent } from "../../core/timeline.js";
import { createSnapshot } from "../../core/snapshot.js";
import { buildKnowledge } from "../knowledge/knowledgeService.js";
import { logger } from "../../utils/logger.js";
import { DEFAULT_IGNORE_PATTERNS } from "../../utils/ignore.js";

/** Directories to always ignore during watching */
const WATCH_IGNORE = new Set([
  ...DEFAULT_IGNORE_PATTERNS,
  "node_modules",
  ".git",
  "dist",
  "build",
  ".next",
  "coverage",
  ".contextdrop",
]);

/**
 * Start watching a project for changes.
 * Debounces file changes and re-runs the knowledge pipeline.
 */
export function startWatcher(
  root: string,
  options: {
    /** Debounce delay in ms (default: 2000) */
    debounceMs?: number;
    /** Callback after each successful scan */
    onUpdate?: () => void;
  } = {}
): { stop: () => void } {
  const debounceMs = options.debounceMs ?? 2000;
  let debounceTimer: ReturnType<typeof setTimeout> | null = null;
  let isScanning = false;
  const watchers: fs.FSWatcher[] = [];

  /**
   * Handle a file change event.
   */
  function handleChange(eventType: string, filename: string | null) {
    if (!filename) return;

    // Check if the changed file is in an ignored directory
    const parts = filename.replace(/\\/g, "/").split("/");
    for (const part of parts) {
      if (WATCH_IGNORE.has(part)) return;
    }

    // Debounce
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }

    debounceTimer = setTimeout(async () => {
      if (isScanning) return;
      isScanning = true;

      try {
        logger.info(`Change detected: ${filename}`);
        logger.info("Re-scanning project...");

        const brain = await readBrainV2(root);
        const result = await buildKnowledge(root, brain);

        // Write updated brain
        await writeBrainV2(root, result.brain);

        // Create snapshot
        await createSnapshot(root, result.brain, []);

        // Append timeline event
        await appendTimelineEvent(
          root,
          "watch",
          `Auto-scan triggered by change in ${filename}`
        );

        const moduleCount = result.analysis.modules.length;
        logger.success(
          `Brain updated — ${moduleCount} modules, ${result.scan.files.length} files`
        );

        options.onUpdate?.();
      } catch (err: any) {
        logger.error(`Watch scan failed: ${err.message}`);
      } finally {
        isScanning = false;
      }
    }, debounceMs);
  }

  // Start recursive watching
  // Use fs.watch with recursive option (supported on Windows and macOS)
  try {
    const watcher = fs.watch(
      root,
      { recursive: true },
      handleChange
    );
    watchers.push(watcher);
  } catch {
    // Fallback: watch top-level directories individually
    logger.warn("Recursive watch not supported, watching top-level dirs");
    try {
      const entries = fs.readdirSync(root, { withFileTypes: true });
      for (const entry of entries) {
        if (entry.isDirectory() && !WATCH_IGNORE.has(entry.name)) {
          try {
            const watcher = fs.watch(
              path.join(root, entry.name),
              { recursive: true },
              handleChange
            );
            watchers.push(watcher);
          } catch {
            // Skip dirs that can't be watched
          }
        }
      }
    } catch {
      logger.error("Failed to set up file watchers");
    }
  }

  return {
    stop() {
      if (debounceTimer) clearTimeout(debounceTimer);
      for (const w of watchers) {
        w.close();
      }
    },
  };
}
