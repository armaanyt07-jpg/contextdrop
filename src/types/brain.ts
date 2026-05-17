import { z } from "zod";
import { DetectedModuleSchema } from "./analyzer.js";

/**
 * Zod schema for the brain.json file.
 * This is the core project state that persists between sessions.
 */
export const BrainSchema = z.object({
  projectName: z.string(),
  goal: z.string(),
  description: z.string(),
  currentState: z.array(z.string()),
  decisions: z.array(z.string()),
  completedTasks: z.array(z.string()),
  pendingTasks: z.array(z.string()),
  knownIssues: z.array(z.string()),
  nextSteps: z.array(z.string()),
  importantFiles: z.array(z.string()),
  metadata: z.object({
    createdAt: z.string(),
    lastUpdated: z.string(),
  }),
});

/** TypeScript type inferred from the Zod schema */
export type Brain = z.infer<typeof BrainSchema>;

/**
 * V2 Brain schema — extends V1 with autonomous scanning fields.
 * All new fields are optional for backward compatibility.
 */
export const BrainV2Schema = BrainSchema.extend({
  /** Detected project modules with status and confidence */
  modules: z.array(DetectedModuleSchema).default([]),
  /** Recent work inferred from git commits */
  recentWork: z.array(z.string()).default([]),
  /** Features the project likely needs but doesn't have */
  missingFeatures: z.array(z.string()).default([]),
  /** AI-suggested next steps based on analysis */
  nextSuggestions: z.array(z.string()).default([]),
  /** Detected frameworks and languages */
  detectedFrameworks: z.array(z.string()).default([]),
  detectedLanguages: z.array(z.string()).default([]),
  /** Metadata from the last autonomous scan */
  scanMetadata: z
    .object({
      lastScan: z.string(),
      fileCount: z.number(),
      confidence: z.number(),
    })
    .optional(),
});

/** TypeScript type for the V2 brain */
export type BrainV2 = z.infer<typeof BrainV2Schema>;

/**
 * Create an empty brain with sensible defaults.
 */
export function createEmptyBrain(
  projectName: string,
  goal: string = ""
): Brain {
  const now = new Date().toISOString();
  return {
    projectName,
    goal,
    description: "",
    currentState: [],
    decisions: [],
    completedTasks: [],
    pendingTasks: [],
    knownIssues: [],
    nextSteps: [],
    importantFiles: [],
    metadata: {
      createdAt: now,
      lastUpdated: now,
    },
  };
}

/**
 * Migrate a V1 brain to V2 by adding default values for new fields.
 */
export function migrateBrainV1toV2(brain: Brain): BrainV2 {
  return {
    ...brain,
    modules: [],
    recentWork: [],
    missingFeatures: [],
    nextSuggestions: [],
    detectedFrameworks: [],
    detectedLanguages: [],
    scanMetadata: undefined,
  };
}
