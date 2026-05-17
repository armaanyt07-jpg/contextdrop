import fs from "fs/promises";
import path from "path";
import type { BrainV2 } from "../types/brain.js";
import type { ChangeRecord, Snapshot } from "../types/snapshot.js";
import { SnapshotSchema } from "../types/snapshot.js";
import { snapshotsPath } from "../utils/paths.js";

/**
 * Get the next snapshot ID (e.g., "snapshot-001", "snapshot-002").
 */
export async function getNextSnapshotId(root: string): Promise<string> {
  const dir = snapshotsPath(root);
  let files: string[];

  try {
    files = await fs.readdir(dir);
  } catch {
    files = [];
  }

  const snapshotFiles = files
    .filter((f) => f.startsWith("snapshot-") && f.endsWith(".json"))
    .sort();

  const nextNum = snapshotFiles.length + 1;
  return `snapshot-${String(nextNum).padStart(3, "0")}`;
}

/**
 * Create a new snapshot of the current brain state.
 * Accepts BrainV2 (superset of Brain) for full context capture.
 */
export async function createSnapshot(
  root: string,
  brain: BrainV2,
  changes: ChangeRecord[] = []
): Promise<Snapshot> {
  const id = await getNextSnapshotId(root);

  const snapshot: Snapshot = {
    id,
    time: new Date().toISOString(),
    brainState: { ...brain },
    changes,
  };

  // Validate
  SnapshotSchema.parse(snapshot);

  const filePath = path.join(snapshotsPath(root), `${id}.json`);
  await fs.writeFile(filePath, JSON.stringify(snapshot, null, 2), "utf-8");

  return snapshot;
}

/**
 * List all snapshots in chronological order.
 */
export async function listSnapshots(root: string): Promise<string[]> {
  const dir = snapshotsPath(root);

  try {
    const files = await fs.readdir(dir);
    return files
      .filter((f) => f.startsWith("snapshot-") && f.endsWith(".json"))
      .sort();
  } catch {
    return [];
  }
}

/**
 * Load a specific snapshot by its ID (e.g., "snapshot-001").
 */
export async function loadSnapshot(
  root: string,
  id: string
): Promise<Snapshot> {
  const fileName = id.endsWith(".json") ? id : `${id}.json`;
  const filePath = path.join(snapshotsPath(root), fileName);

  const raw = await fs.readFile(filePath, "utf-8");
  const data = JSON.parse(raw);

  // Try strict parse first; fall back to a lenient migration for old V1 snapshots
  const result = SnapshotSchema.safeParse(data);
  if (result.success) return result.data;

  // Legacy V1 snapshot: brainState may be missing V2 fields — inject defaults
  const migrated = {
    ...data,
    brainState: {
      modules: [],
      recentWork: [],
      missingFeatures: [],
      nextSuggestions: [],
      detectedFrameworks: [],
      detectedLanguages: [],
      ...data.brainState,
    },
  };
  return SnapshotSchema.parse(migrated);
}

