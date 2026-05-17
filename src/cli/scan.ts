import { Command } from "commander";
import chalk from "chalk";
import { readBrainV2, writeBrainV2 } from "../core/brain.js";
import { appendTimelineEvent } from "../core/timeline.js";
import { createSnapshot } from "../core/snapshot.js";
import { buildKnowledge, calculateOverallConfidence } from "../services/knowledge/knowledgeService.js";
import { requireContextRoot } from "../utils/paths.js";
import { logger } from "../utils/logger.js";

/**
 * Register the `scan` command.
 */
export function registerScanCommand(program: Command): void {
  program
    .command("scan")
    .description(
      "Autonomously scan and analyze the project — detect modules, frameworks, and progress"
    )
    .option("--json", "Output scan results as JSON")
    .action(async (options) => {
      try {
        const root = await requireContextRoot();

        console.log();
        console.log(
          chalk.bold.magenta("⚡ ContextDrop — Autonomous Scan")
        );
        console.log(
          chalk.dim("  Analyzing your project...\n")
        );

        // 1. Read existing brain (V2)
        const brain = await readBrainV2(root);

        // 2. Run full knowledge pipeline
        const result = await buildKnowledge(root, brain);

        // 3. Write updated brain
        await writeBrainV2(root, result.brain);

        // 4. Create snapshot
        await createSnapshot(root, result.brain, []);

        // 5. Timeline event
        await appendTimelineEvent(
          root,
          "scan",
          `Autonomous scan: ${result.scan.files.length} files, ${result.analysis.modules.length} modules detected`
        );

        if (options.json) {
          console.log(
            JSON.stringify(
              {
                scan: result.scan,
                analysis: result.analysis,
                recentWork: result.recentWork,
              },
              null,
              2
            )
          );
          return;
        }

        // ── Pretty print results ──
        const confidence = calculateOverallConfidence(result.brain);

        // Project info
        console.log(
          chalk.cyan.bold("  ┌─────────────────────────────────────┐")
        );
        console.log(
          chalk.cyan.bold("  │") +
            chalk.bold.white("  📦 Project Overview                ") +
            chalk.cyan.bold("│")
        );
        console.log(
          chalk.cyan.bold("  └─────────────────────────────────────┘")
        );
        console.log();

        logger.label("Project", result.brain.projectName);
        logger.label("Framework", result.scan.framework);
        logger.label(
          "Languages",
          result.scan.languages.join(", ") || "None detected"
        );
        logger.label("Files", String(result.scan.files.length));
        logger.label("Folders", String(result.scan.folders.length));

        if (result.scan.frameworks.length > 1) {
          logger.label(
            "Tech Stack",
            result.scan.frameworks.join(", ")
          );
        }

        // Flags
        const flags: string[] = [];
        if (result.scan.hasTypescript) flags.push("TypeScript");
        if (result.scan.hasDocker) flags.push("Docker");
        if (result.scan.hasCICD) flags.push("CI/CD");
        if (result.scan.hasTests) flags.push("Tests");
        if (flags.length > 0) {
          logger.label("Features", flags.join(" · "));
        }

        // Modules
        if (result.analysis.modules.length > 0) {
          console.log();
          console.log(chalk.bold.yellow("  Detected Modules:"));

          for (const mod of result.analysis.modules) {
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

        // Recent work
        if (result.recentWork.length > 0) {
          console.log();
          console.log(chalk.bold.blue("  Recent Work:"));
          for (const work of result.recentWork.slice(0, 7)) {
            console.log(chalk.blue("    • ") + work);
          }
        }

        // Missing features
        if (result.analysis.missingFeatures.length > 0) {
          console.log();
          console.log(chalk.bold.red("  Missing Features:"));
          for (const feat of result.analysis.missingFeatures) {
            console.log(chalk.red("    ✗ ") + feat);
          }
        }

        // Suggestions
        if (result.analysis.suggestions.length > 0) {
          console.log();
          console.log(chalk.bold.green("  Suggested Next Steps:"));
          for (const sug of result.analysis.suggestions.slice(0, 5)) {
            console.log(chalk.green("    → ") + sug);
          }
        }

        // Confidence
        console.log();
        const confColor =
          confidence >= 80
            ? chalk.green
            : confidence >= 50
              ? chalk.yellow
              : chalk.red;
        console.log(
          chalk.bold.white("  Overall Confidence: ") +
            confColor.bold(`${confidence}%`)
        );

        console.log();
        logger.success("Brain updated with scan results");
        logger.dim("Run 'context load' to view full context");
        console.log();
      } catch (err: any) {
        logger.error(err.message);
        process.exit(1);
      }
    });
}
