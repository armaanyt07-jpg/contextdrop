import { z } from "zod";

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
