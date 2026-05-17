import { Command } from "commander";
import chalk from "chalk";
import { readBrain } from "../core/brain.js";
import { requireContextRoot } from "../utils/paths.js";
import { logger } from "../utils/logger.js";

/**
 * Register the `load` command.
 */
export function registerLoadCommand(program: Command): void {
  program
    .command("load")
    .description("Load and display current project context")
    .option("--json", "Output as raw JSON")
    .action(async (options) => {
      try {
        const root = await requireContextRoot();
        const brain = await readBrain(root);

        if (options.json) {
          console.log(JSON.stringify(brain, null, 2));
          return;
        }

        // Pretty-print the project context
        console.log();
        console.log(
          chalk.bold.cyan("╔══════════════════════════════════════╗")
        );
        console.log(
          chalk.bold.cyan("║") +
            chalk.bold.white("        PROJECT CONTEXT              ") +
            chalk.bold.cyan("║")
        );
        console.log(
          chalk.bold.cyan("╚══════════════════════════════════════╝")
        );
        console.log();

        logger.label("Project", brain.projectName);

        if (brain.goal) {
          logger.label("Goal", brain.goal);
        }

        if (brain.description) {
          logger.label("Description", brain.description);
        }

        // Current State
        if (brain.currentState.length > 0) {
          console.log();
          console.log(chalk.bold.yellow("  Current Progress:"));
          brain.currentState.forEach((s) => logger.bullet(s));
        }

        // Completed Tasks
        if (brain.completedTasks.length > 0) {
          console.log();
          console.log(chalk.bold.green("  Completed:"));
          brain.completedTasks.forEach((t) =>
            console.log(chalk.green("  ✅ ") + t)
          );
        }

        // Pending Tasks
        if (brain.pendingTasks.length > 0) {
          console.log();
          console.log(chalk.bold.magenta("  Pending:"));
          brain.pendingTasks.forEach((t) =>
            console.log(chalk.magenta("  ⬜ ") + t)
          );
        }

        // Known Issues
        if (brain.knownIssues.length > 0) {
          console.log();
          console.log(chalk.bold.red("  Known Issues:"));
          brain.knownIssues.forEach((i) =>
            console.log(chalk.red("  ⚠  ") + i)
          );
        }

        // Next Steps
        if (brain.nextSteps.length > 0) {
          console.log();
          console.log(chalk.bold.blue("  Next Steps:"));
          brain.nextSteps.forEach((s) =>
            console.log(chalk.blue("  →  ") + s)
          );
        }

        // Important Files
        if (brain.importantFiles.length > 0) {
          console.log();
          console.log(chalk.bold.gray("  Important Files:"));
          brain.importantFiles.forEach((f) =>
            console.log(chalk.gray("  📄 ") + chalk.underline(f))
          );
        }

        // Decisions
        if (brain.decisions.length > 0) {
          console.log();
          console.log(chalk.bold.white("  Key Decisions:"));
          brain.decisions.forEach((d) =>
            console.log(chalk.white("  📌 ") + d)
          );
        }

        // Metadata
        console.log();
        logger.dim(
          `Last updated: ${new Date(brain.metadata.lastUpdated).toLocaleString()}`
        );
        console.log();
      } catch (err: any) {
        logger.error(err.message);
        process.exit(1);
      }
    });
}
