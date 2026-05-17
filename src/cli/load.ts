import { Command } from "commander";
import chalk from "chalk";
import { readBrainV2 } from "../core/brain.js";
import { calculateOverallConfidence } from "../services/knowledge/knowledgeService.js";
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
        const brain = await readBrainV2(root);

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

        // ── V2: Detected Frameworks & Languages ──
        if (brain.detectedFrameworks && brain.detectedFrameworks.length > 0) {
          logger.label("Tech Stack", brain.detectedFrameworks.join(", "));
        }

        if (brain.detectedLanguages && brain.detectedLanguages.length > 0) {
          logger.label("Languages", brain.detectedLanguages.join(", "));
        }

        // ── V2: Detected Modules ──
        if (brain.modules && brain.modules.length > 0) {
          console.log();
          console.log(chalk.bold.yellow("  Detected Modules:"));

          for (const mod of brain.modules) {
            const icon =
              mod.status === "complete"
                ? chalk.green("✓")
                : mod.status === "in_progress"
                  ? chalk.yellow("◐")
                  : mod.status === "partial"
                    ? chalk.hex("#FFA500")("◔")
                    : chalk.red("✗");

            const conf = chalk.dim(
              `(${Math.round(mod.confidence * 100)}%)`
            );
            console.log(`    ${icon} ${mod.name} ${conf}`);
          }
        }

        // ── V2: Recent Work (from git) ──
        if (brain.recentWork && brain.recentWork.length > 0) {
          console.log();
          console.log(chalk.bold.blue("  Recent Work:"));
          for (const work of brain.recentWork.slice(0, 7)) {
            console.log(chalk.blue("    • ") + work);
          }
        }

        // Current State (V1 field, still shown)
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

        // ── V2: Missing Features ──
        if (brain.missingFeatures && brain.missingFeatures.length > 0) {
          console.log();
          console.log(chalk.bold.red("  Missing Features:"));
          for (const feat of brain.missingFeatures) {
            console.log(chalk.red("    ✗ ") + feat);
          }
        }

        // Known Issues
        if (brain.knownIssues.length > 0) {
          console.log();
          console.log(chalk.bold.red("  Known Issues:"));
          brain.knownIssues.forEach((i) =>
            console.log(chalk.red("  ⚠  ") + i)
          );
        }

        // ── V2: Suggested Next Steps ──
        if (brain.nextSuggestions && brain.nextSuggestions.length > 0) {
          console.log();
          console.log(chalk.bold.green("  Suggested Next Steps:"));
          for (const sug of brain.nextSuggestions.slice(0, 5)) {
            console.log(chalk.green("    → ") + sug);
          }
        } else if (brain.nextSteps.length > 0) {
          // Fallback to V1 next steps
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

        // ── V2: Overall Confidence ──
        if (brain.modules && brain.modules.length > 0) {
          const confidence = calculateOverallConfidence(brain);
          console.log();
          const confColor =
            confidence >= 80
              ? chalk.green
              : confidence >= 50
                ? chalk.yellow
                : chalk.red;
          console.log(
            chalk.bold.white("  Confidence: ") +
              confColor.bold(`${confidence}%`)
          );
        }

        // Metadata
        console.log();
        logger.dim(
          `Last updated: ${new Date(brain.metadata.lastUpdated).toLocaleString()}`
        );
        if (brain.scanMetadata) {
          logger.dim(
            `Last scan: ${new Date(brain.scanMetadata.lastScan).toLocaleString()} (${brain.scanMetadata.fileCount} files)`
          );
        }
        console.log();
      } catch (err: any) {
        logger.error(err.message);
        process.exit(1);
      }
    });
}

