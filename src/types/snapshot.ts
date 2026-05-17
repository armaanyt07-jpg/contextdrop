import { z } from "zod";
import { BrainSchema } from "./brain.js";

/** Schema for a single file change record */
export const ChangeRecordSchema = z.object({
  file: z.string(),
  type: z.enum(["added", "modified", "deleted"]),
  description: z.string().optional(),
});

export type ChangeRecord = z.infer<typeof ChangeRecordSchema>;

/** Schema for a snapshot file */
export const SnapshotSchema = z.object({
  id: z.string(),
  time: z.string(),
  brainState: BrainSchema,
  changes: z.array(ChangeRecordSchema),
});

export type Snapshot = z.infer<typeof SnapshotSchema>;
