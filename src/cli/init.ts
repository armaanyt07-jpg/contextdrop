import { Command } from "commander";
import fs from "fs/promises";
import path from "path";
import { createEmptyBrain } from "../types/brain.js";
import { createEmptyTimeline } from "../types/timeline.js";
import {
  CONTEXT_DIR,
  contextPath,
  brainPath,
  timelinePath,
  snapshotsPath,
} from "../utils/paths.js";
import { logger } from "../utils/logger.js";

/**
 * Register the `init` command.
 */
export function registerInitCommand(program: Command): void {
  program
    .command("init")
    .description("Initialize ContextDrop in the current project")
    .option("-n, --name <name>", "Project name")
    .option("-g, --goal <goal>", "Project goal")
    .action(async (options) => {
      const root = process.cwd();
      const contextDir = path.join(root, CONTEXT_DIR);

      // Check if already initialized
      try {
        await fs.access(contextDir);
        logger.warn(
          "ContextDrop is already initialized in this directory."
        );
        logger.info(`Directory: ${contextDir}`);
        return;
      } catch {
        // Good — doesn't exist yet
      }

      // Determine project name
      const projectName =
        options.name || path.basename(root);

      const goal = options.goal || "";

      // Create directory structure
      await fs.mkdir(contextDir, { recursive: true });
      await fs.mkdir(snapshotsPath(root), { recursive: true });

      // Create brain.json
      const brain = createEmptyBrain(projectName, goal);
      await fs.writeFile(
        brainPath(root),
        JSON.stringify(brain, null, 2),
        "utf-8"
      );

      // Create timeline.json with init event
      const timeline = createEmptyTimeline();
      timeline.events.push({
        time: new Date().toISOString(),
        type: "init",
        description: `Initialized ContextDrop for project "${projectName}"`,
      });
      await fs.writeFile(
        timelinePath(root),
        JSON.stringify(timeline, null, 2),
        "utf-8"
      );

      // Success output
      logger.header("ContextDrop Initialized");
      logger.success("Created .contextdrop/");
      logger.success("Created brain.json");
      logger.success("Created timeline.json");
      logger.success("Created snapshots/");
      logger.break();
      logger.label("Project", projectName);
      if (goal) {
        logger.label("Goal", goal);
      }
      logger.break();
      logger.info('Run "context save" to capture your project state.');
    });
}
