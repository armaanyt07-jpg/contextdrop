import { Command } from "commander";
import chalk from "chalk";
import { listSnapshots, loadSnapshot } from "../core/snapshot.js";
import { writeBrain } from "../core/brain.js";
import { appendTimelineEvent } from "../core/timeline.js";
import { requireContextRoot } from "../utils/paths.js";
import { logger } from "../utils/logger.js";

/**
 * Register the `snapshot` command with subcommands.
 */
export function registerSnapshotCommand(program: Command): void {
  const snapshotCmd = program
    .command("snapshot")
    .description("Manage project snapshots");

  // snapshot list
  snapshotCmd
    .command("list")
    .description("List all snapshots")
    .action(async () => {
      try {
        const root = await requireContextRoot();
        const snapshots = await listSnapshots(root);

        if (snapshots.length === 0) {
          logger.info("No snapshots found. Run 'context save' to create one.");
          return;
        }

        logger.header("Snapshots");

        for (const fileName of snapshots) {
          const id = fileName.replace(".json", "");
          try {
            const snapshot = await loadSnapshot(root, id);
            const time = new Date(snapshot.time).toLocaleString();
            const changeCount = snapshot.changes.length;
            console.log(
              chalk.cyan.bold(`  ${id}`) +
                chalk.gray(` — ${time}`) +
                chalk.dim(` (${changeCount} changes)`)
            );
          } catch {
            console.log(
              chalk.cyan.bold(`  ${id}`) + chalk.red(" — failed to load")
            );
          }
        }

        logger.break();
        logger.dim(`Total: ${snapshots.length} snapshot(s)`);
      } catch (err: any) {
        logger.error(err.message);
        process.exit(1);
      }
    });

  // snapshot show <id>
  snapshotCmd
    .command("show <id>")
    .description("Show details of a specific snapshot")
    .action(async (id: string) => {
      try {
        const root = await requireContextRoot();
        const snapshot = await loadSnapshot(root, id);

        logger.header(`Snapshot: ${snapshot.id}`);
        logger.label("Time", new Date(snapshot.time).toLocaleString());
        logger.label("Project", snapshot.brainState.projectName);

        if (snapshot.changes.length > 0) {
          console.log();
          console.log(chalk.bold.yellow("  Changes:"));
          snapshot.changes.forEach((c) => {
            const icon =
              c.type === "added"
                ? chalk.green("+")
                : c.type === "deleted"
                  ? chalk.red("-")
                  : chalk.yellow("~");
            console.log(`  ${icon} ${c.file}`);
          });
        }

        logger.break();
      } catch (err: any) {
        logger.error(`Could not load snapshot "${id}": ${err.message}`);
        process.exit(1);
      }
    });

  // snapshot restore <id>
  snapshotCmd
    .command("restore <id>")
    .description("Restore brain state from a snapshot")
    .action(async (id: string) => {
      try {
        const root = await requireContextRoot();
        const snapshot = await loadSnapshot(root, id);

        // Write the snapshot's brain state as current
        await writeBrain(root, snapshot.brainState);

        // Timeline event
        await appendTimelineEvent(
          root,
          "restore",
          `Restored brain from ${snapshot.id}`
        );

        logger.success(`Restored brain from ${snapshot.id}`);
        logger.info('Run "context load" to view the restored state.');
      } catch (err: any) {
        logger.error(`Could not restore snapshot "${id}": ${err.message}`);
        process.exit(1);
      }
    });
}
