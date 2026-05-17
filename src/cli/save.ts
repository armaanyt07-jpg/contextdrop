import { Command } from "commander";
import { readBrain, updateBrain } from "../core/brain.js";
import { appendTimelineEvent } from "../core/timeline.js";
import { createSnapshot } from "../core/snapshot.js";
import { scanProjectFiles } from "../services/fileScanner.js";
import {
  summarizeChanges,
  identifyImportantFiles,
  generateChangeSummary,
} from "../services/summarizer.js";
import { requireContextRoot } from "../utils/paths.js";
import { logger } from "../utils/logger.js";

/**
 * Register the `save` command.
 */
export function registerSaveCommand(program: Command): void {
  program
    .command("save")
    .description("Save current project context")
    .option("-m, --message <message>", "Description of what changed")
    .option(
      "--tasks <tasks>",
      "Comma-separated list of completed tasks to add"
    )
    .option(
      "--pending <pending>",
      "Comma-separated list of pending tasks to add"
    )
    .option(
      "--issues <issues>",
      "Comma-separated list of known issues to add"
    )
    .option(
      "--decisions <decisions>",
      "Comma-separated list of decisions to add"
    )
    .option(
      "--next <next>",
      "Comma-separated list of next steps to add"
    )
    .action(async (options) => {
      try {
        const root = await requireContextRoot();

        logger.header("Saving Context");

        // 1. Scan project files
        logger.info("Scanning project files...");
        const currentFiles = await scanProjectFiles(root);
        logger.dim(`Found ${currentFiles.length} files`);

        // 2. Identify important files
        const importantFiles = identifyImportantFiles(currentFiles);

        // 3. Read current brain to compare
        const brain = await readBrain(root);
        const oldFileList = brain.importantFiles;

        // 4. Build updates
        const updates: Record<string, any> = {};

        if (importantFiles.length > 0) {
          updates.importantFiles = importantFiles;
        }

        if (options.message) {
          updates.currentState = [options.message];
        }

        if (options.tasks) {
          updates.completedTasks = options.tasks
            .split(",")
            .map((t: string) => t.trim());
        }

        if (options.pending) {
          updates.pendingTasks = options.pending
            .split(",")
            .map((t: string) => t.trim());
        }

        if (options.issues) {
          updates.knownIssues = options.issues
            .split(",")
            .map((i: string) => i.trim());
        }

        if (options.decisions) {
          updates.decisions = options.decisions
            .split(",")
            .map((d: string) => d.trim());
        }

        if (options.next) {
          updates.nextSteps = options.next
            .split(",")
            .map((n: string) => n.trim());
        }

        // 5. Update brain
        const updatedBrain = await updateBrain(root, updates);
        logger.success("Updated brain.json");

        // 6. Detect file changes for snapshot
        const fileChanges = summarizeChanges([], currentFiles); // First save treats all as new
        const changeSummary = generateChangeSummary(fileChanges);

        // 7. Create snapshot
        const snapshot = await createSnapshot(
          root,
          updatedBrain,
          fileChanges
        );
        logger.success(`Created ${snapshot.id}`);

        // 8. Append timeline event
        const description =
          options.message || `Saved context: ${changeSummary}`;
        await appendTimelineEvent(root, "save", description);
        logger.success("Updated timeline");

        // Summary
        logger.break();
        logger.info(`Changes: ${changeSummary}`);
        logger.info(`Files tracked: ${currentFiles.length}`);
        logger.info(`Important files: ${importantFiles.length}`);

      } catch (err: any) {
        logger.error(err.message);
        process.exit(1);
      }
    });
}
