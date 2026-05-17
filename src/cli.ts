import { Command } from "commander";
import { registerInitCommand } from "./cli/init.js";
import { registerSaveCommand } from "./cli/save.js";
import { registerLoadCommand } from "./cli/load.js";
import { registerExportCommand } from "./cli/export.js";
import { registerImportCommand } from "./cli/import.js";
import { registerSnapshotCommand } from "./cli/snapshot.js";
import { registerScanCommand } from "./cli/scan.js";
import { registerWatchCommand } from "./cli/watch.js";

const program = new Command();

program
  .name("context")
  .description(
    "ContextDrop — A persistent brain for software projects. Track decisions, goals, progress, and context across AI sessions."
  )
  .version("1.0.0");

// Register all commands
registerInitCommand(program);
registerSaveCommand(program);
registerLoadCommand(program);
registerExportCommand(program);
registerImportCommand(program);
registerSnapshotCommand(program);
registerScanCommand(program);
registerWatchCommand(program);

program.parse();

