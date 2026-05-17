import fs from "fs/promises";
import { BrainSchema, type Brain } from "../types/brain.js";
import { brainPath } from "../utils/paths.js";

/**
 * Read and validate the brain.json file.
 */
export async function readBrain(root: string): Promise<Brain> {
  const filePath = brainPath(root);
  const raw = await fs.readFile(filePath, "utf-8");
  const data = JSON.parse(raw);
  return BrainSchema.parse(data);
}

/**
 * Write a validated brain object to brain.json.
 */
export async function writeBrain(root: string, brain: Brain): Promise<void> {
  // Validate before writing
  BrainSchema.parse(brain);

  // Update the lastUpdated timestamp
  brain.metadata.lastUpdated = new Date().toISOString();

  const filePath = brainPath(root);
  await fs.writeFile(filePath, JSON.stringify(brain, null, 2), "utf-8");
}

/**
 * Merge a partial update into the existing brain.
 * Arrays are concatenated (not replaced), strings are overwritten.
 */
export async function updateBrain(
  root: string,
  updates: Partial<Omit<Brain, "metadata">>
): Promise<Brain> {
  const brain = await readBrain(root);

  for (const [key, value] of Object.entries(updates)) {
    if (key === "metadata") continue;

    if (Array.isArray(value) && Array.isArray((brain as any)[key])) {
      // Append new items, avoid duplicates
      const existing = (brain as any)[key] as string[];
      for (const item of value) {
        if (!existing.includes(item)) {
          existing.push(item);
        }
      }
    } else if (value !== undefined) {
      (brain as any)[key] = value;
    }
  }

  await writeBrain(root, brain);
  return brain;
}
