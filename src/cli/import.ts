import { Command } from "commander";
import fs from "fs/promises";
import path from "path";
import { BrainSchema, type Brain } from "../types/brain.js";
import { readBrain, writeBrain } from "../core/brain.js";
import { createSnapshot } from "../core/snapshot.js";
import { appendTimelineEvent } from "../core/timeline.js";
import { requireContextRoot } from "../utils/paths.js";
import { logger } from "../utils/logger.js";

/**
 * Register the `import` command.
 */
export function registerImportCommand(program: Command): void {
  program
    .command("import <file>")
    .description("Import project context from an exported file")
    .option("--merge", "Merge with existing brain instead of replacing")
    .action(async (file: string, options) => {
      try {
        const root = await requireContextRoot();
        const filePath = path.resolve(file);

        // Verify file exists
        try {
          await fs.access(filePath);
        } catch {
          logger.error(`File not found: ${filePath}`);
          process.exit(1);
        }

        logger.header("Importing Context");

        // Read and parse the file
        const raw = await fs.readFile(filePath, "utf-8");
        let data: any;

        try {
          data = JSON.parse(raw);
        } catch {
          logger.error("Invalid JSON file.");
          process.exit(1);
        }

        // Strip export metadata if present
        const { _exportedBy, _exportedAt, _version, ...brainData } = data;

        // Validate with Zod
        const result = BrainSchema.safeParse(brainData);
        if (!result.success) {
          logger.error("Invalid brain schema:");
          result.error.errors.forEach((e) => {
            logger.bullet(`${e.path.join(".")}: ${e.message}`);
          });
          process.exit(1);
        }

        const importedBrain = result.data;

        // Snapshot current state before import
        const currentBrain = await readBrain(root);
        await createSnapshot(root, currentBrain, [
          {
            file: "brain.json",
            type: "modified",
            description: "Pre-import snapshot",
          },
        ]);
        logger.success("Created pre-import snapshot");

        if (options.merge) {
          // Merge arrays, keep newer strings
          const merged: Brain = { ...currentBrain };

          if (importedBrain.projectName)
            merged.projectName = importedBrain.projectName;
          if (importedBrain.goal) merged.goal = importedBrain.goal;
          if (importedBrain.description)
            merged.description = importedBrain.description;

          // Merge arrays without duplicates
          const arrayFields = [
            "currentState",
            "decisions",
            "completedTasks",
            "pendingTasks",
            "knownIssues",
            "nextSteps",
            "importantFiles",
          ] as const;

          for (const field of arrayFields) {
            const existing = new Set(merged[field]);
            for (const item of importedBrain[field]) {
              existing.add(item);
            }
            merged[field] = Array.from(existing);
          }

          await writeBrain(root, merged);
          logger.success("Merged imported context with existing brain");
        } else {
          // Full replace
          await writeBrain(root, importedBrain);
          logger.success("Replaced brain with imported context");
        }

        // Timeline event
        await appendTimelineEvent(
          root,
          "import",
          `Imported context from ${path.basename(filePath)}${options.merge ? " (merged)" : ""}`
        );

        logger.break();
        logger.info(
          `Project: ${importedBrain.projectName}`
        );
        logger.info('Run "context load" to view the imported context.');
      } catch (err: any) {
        logger.error(err.message);
        process.exit(1);
      }
    });
}
