import { Command } from "commander";
import chalk from "chalk";
import { readBrainV2, writeBrainV2 } from "../core/brain.js";
import { appendTimelineEvent } from "../core/timeline.js";
import { createSnapshot } from "../core/snapshot.js";
import { buildKnowledge, calculateOverallConfidence } from "../services/knowledge/knowledgeService.js";
import { startWatcher } from "../services/watcher/watchService.js";
import { requireContextRoot } from "../utils/paths.js";
import { logger } from "../utils/logger.js";

/**
 * Register the `watch` command.
 */
export function registerWatchCommand(program: Command): void {
  program
    .command("watch")
    .description(
      "Watch for project changes and auto-update the brain"
    )
    .option(
      "-d, --debounce <ms>",
      "Debounce delay in milliseconds",
      "2000"
    )
    .action(async (options) => {
      try {
        const root = await requireContextRoot();
        const debounceMs = parseInt(options.debounce, 10) || 2000;

        console.log();
        console.log(
          chalk.bold.magenta("👁  ContextDrop — Watch Mode")
        );
        console.log(
          chalk.dim("  Monitoring your project for changes...\n")
        );

        // Run initial scan
        logger.info("Running initial scan...");

        const brain = await readBrainV2(root);
        const result = await buildKnowledge(root, brain);
        await writeBrainV2(root, result.brain);
        await createSnapshot(root, result.brain, []);
        await appendTimelineEvent(
          root,
          "watch",
          "Watch mode started with initial scan"
        );

        const confidence = calculateOverallConfidence(result.brain);

        logger.success(
          `Initial scan complete — ${result.scan.files.length} files, ` +
            `${result.analysis.modules.length} modules, ` +
            `${confidence}% confidence`
        );

        console.log();
        console.log(
          chalk.cyan("  Watching for changes...") +
            chalk.dim(` (debounce: ${debounceMs}ms)`)
        );
        console.log(chalk.dim("  Press Ctrl+C to stop\n"));

        // Start watcher
        const watcher = startWatcher(root, {
          debounceMs,
          onUpdate: () => {
            console.log(
              chalk.dim(
                `  [${new Date().toLocaleTimeString()}] Brain updated`
              )
            );
          },
        });

        // Keep process alive and handle graceful shutdown
        process.on("SIGINT", () => {
          console.log();
          logger.info("Stopping watcher...");
          watcher.stop();
          logger.success("Watch mode ended");
          process.exit(0);
        });

        // Prevent Node from exiting
        setInterval(() => {}, 60000);
      } catch (err: any) {
        logger.error(err.message);
        process.exit(1);
      }
    });
}
