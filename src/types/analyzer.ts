import { z } from "zod";

/**
 * Possible statuses for a detected module.
 */
export const ModuleStatusSchema = z.enum([
  "complete",
  "in_progress",
  "partial",
  "missing",
]);

export type ModuleStatus = z.infer<typeof ModuleStatusSchema>;

/**
 * A single detected feature/module in the project.
 */
export const DetectedModuleSchema = z.object({
  /** Human-readable name, e.g. "Authentication" */
  name: z.string(),
  /** Current implementation status */
  status: ModuleStatusSchema,
  /** Confidence score 0-1 */
  confidence: z.number().min(0).max(1),
  /** Files/patterns that caused this detection */
  evidence: z.array(z.string()),
  /** Other modules this depends on */
  dependencies: z.array(z.string()),
});

export type DetectedModule = z.infer<typeof DetectedModuleSchema>;

/**
 * Full analysis result from the code understanding engine.
 */
export const AnalysisResultSchema = z.object({
  /** All detected modules with their statuses */
  modules: z.array(DetectedModuleSchema),
  /** Features the project likely needs but doesn't have */
  missingFeatures: z.array(z.string()),
  /** Suggested next steps based on analysis */
  suggestions: z.array(z.string()),
});

export type AnalysisResult = z.infer<typeof AnalysisResultSchema>;

/**
 * A feature detection pattern used by the analyzer.
 */
export interface FeaturePattern {
  /** Feature name, e.g. "Authentication" */
  name: string;
  /** File name/path patterns to search for (case-insensitive) */
  filePatterns: string[];
  /** Dependency names that indicate this feature */
  dependencyPatterns: string[];
  /** Folder names that indicate this feature */
  folderPatterns: string[];
  /** Other features this typically depends on */
  typicalDependencies: string[];
  /** Minimum evidence count for "complete" status */
  completeThreshold: number;
  /** Minimum evidence count for "in_progress" status */
  progressThreshold: number;
}
