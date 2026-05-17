import { Command } from "commander";
import fs from "fs/promises";
import path from "path";
import { readBrain } from "../core/brain.js";
import { appendTimelineEvent } from "../core/timeline.js";
import {
  generateMarkdown,
  generateJSON,
  generateAIPrompt,
} from "../services/exportService.js";
import { requireContextRoot } from "../utils/paths.js";
import { logger } from "../utils/logger.js";

/**
 * Register the `export` command.
 */
export function registerExportCommand(program: Command): void {
  program
    .command("export")
    .description("Export project context as portable files")
    .option(
      "-o, --output <dir>",
      "Output directory",
      "."
    )
    .option("--md-only", "Export only markdown")
    .option("--json-only", "Export only JSON")
    .option("--prompt-only", "Export only AI prompt")
    .action(async (options) => {
      try {
        const root = await requireContextRoot();
        const brain = await readBrain(root);
        const outDir = path.resolve(root, options.output);

        logger.header("Exporting Context");

        const exportAll =
          !options.mdOnly && !options.jsonOnly && !options.promptOnly;

        // Generate and write markdown
        if (exportAll || options.mdOnly) {
          const md = generateMarkdown(brain);
          const mdPath = path.join(outDir, "context.md");
          await fs.writeFile(mdPath, md, "utf-8");
          logger.success(`Created context.md`);
        }

        // Generate and write JSON
        if (exportAll || options.jsonOnly) {
          const json = generateJSON(brain);
          const jsonPath = path.join(outDir, "context.json");
          await fs.writeFile(jsonPath, json, "utf-8");
          logger.success(`Created context.json`);
        }

        // Generate and write AI prompt
        if (exportAll || options.promptOnly) {
          const prompt = generateAIPrompt(brain);
          const promptPath = path.join(outDir, "AI-prompt.txt");
          await fs.writeFile(promptPath, prompt, "utf-8");
          logger.success(`Created AI-prompt.txt`);
        }

        // Timeline event
        await appendTimelineEvent(root, "export", "Exported project context");

        logger.break();
        logger.info(`Files written to: ${outDir}`);
        logger.info(
          'Paste AI-prompt.txt into any AI assistant to continue your project.'
        );
      } catch (err: any) {
        logger.error(err.message);
        process.exit(1);
      }
    });
}
