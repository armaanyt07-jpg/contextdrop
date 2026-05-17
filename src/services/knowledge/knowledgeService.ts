import type { BrainV2 } from "../../types/brain.js";
import type { ScanResult } from "../../types/scanner.js";
import type { AnalysisResult } from "../../types/analyzer.js";
import { scanProject } from "../scanner/scannerService.js";
import { analyzeProject } from "../analyzer/analyzerService.js";
import { analyzeGitHistory } from "../scanner/gitAnalyzer.js";

/**
 * Full result from the knowledge pipeline.
 */
export interface KnowledgeResult {
  scan: ScanResult;
  analysis: AnalysisResult;
  recentWork: string[];
  brain: BrainV2;
}

/**
 * Run the full autonomous knowledge pipeline:
 * 1. Scan project
 * 2. Analyze code features
 * 3. Read git history
 * 4. Build updated brain V2
 */
export async function buildKnowledge(
  root: string,
  existingBrain: BrainV2
): Promise<KnowledgeResult> {
  // 1. Scan project structure
  const scan = await scanProject(root);

  // 2. Analyze features
  const analysis = analyzeProject(scan);

  // 3. Read git history
  const recentWork = analyzeGitHistory(root);

  // 4. Calculate overall confidence
  const moduleConfidences = analysis.modules.map((m) => m.confidence);
  const avgConfidence =
    moduleConfidences.length > 0
      ? moduleConfidences.reduce((a, b) => a + b, 0) /
        moduleConfidences.length
      : 0;

  // 5. Build updated brain
  const updatedBrain: BrainV2 = {
    ...existingBrain,
    projectName: scan.projectName || existingBrain.projectName,
    modules: analysis.modules,
    recentWork,
    missingFeatures: analysis.missingFeatures,
    nextSuggestions: analysis.suggestions,
    detectedFrameworks: scan.frameworks,
    detectedLanguages: scan.languages,
    scanMetadata: {
      lastScan: new Date().toISOString(),
      fileCount: scan.files.length,
      confidence: Math.round(avgConfidence * 100) / 100,
    },
    metadata: {
      ...existingBrain.metadata,
      lastUpdated: new Date().toISOString(),
    },
  };

  return {
    scan,
    analysis,
    recentWork,
    brain: updatedBrain,
  };
}

/**
 * Calculate overall project confidence as a percentage.
 */
export function calculateOverallConfidence(brain: BrainV2): number {
  if (!brain.modules || brain.modules.length === 0) return 0;

  const total = brain.modules.reduce((sum, m) => sum + m.confidence, 0);
  return Math.round((total / brain.modules.length) * 100);
}
