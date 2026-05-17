import type { ScanResult } from "../../types/scanner.js";
import type {
  AnalysisResult,
  DetectedModule,
  ModuleStatus,
  FeaturePattern,
} from "../../types/analyzer.js";
import { FEATURE_PATTERNS } from "./featurePatterns.js";

/**
 * Analyze a scanned project and detect implemented features/modules.
 */
export function analyzeProject(scan: ScanResult): AnalysisResult {
  const allDeps = [
    ...Object.keys(scan.dependencies),
    ...Object.keys(scan.devDependencies),
  ];

  const modules: DetectedModule[] = [];
  const missingFeatures: string[] = [];
  const suggestions: string[] = [];

  for (const pattern of FEATURE_PATTERNS) {
    const result = evaluatePattern(pattern, scan.files, scan.folders, allDeps);

    if (result.evidence.length > 0) {
      modules.push(result);

      // Generate suggestions for partial/in_progress modules
      if (result.status === "partial" || result.status === "in_progress") {
        suggestions.push(`Complete ${result.name} implementation`);
      }
    } else {
      // Track as potentially missing (only for common features)
      // Don't flag niche features as missing
    }
  }

  // Detect missing features that are likely needed based on what exists
  const detectedNames = new Set(modules.map((m) => m.name));
  for (const mod of modules) {
    const pattern = FEATURE_PATTERNS.find((p) => p.name === mod.name);
    if (pattern) {
      for (const dep of pattern.typicalDependencies) {
        if (!detectedNames.has(dep)) {
          // Check if this dependency module was even partially detected
          const depModule = modules.find((m) => m.name === dep);
          if (!depModule) {
            if (!missingFeatures.includes(dep)) {
              missingFeatures.push(dep);
              suggestions.push(
                `Add ${dep} (needed by ${mod.name})`
              );
            }
          }
        }
      }
    }
  }

  // Suggest testing if not detected
  if (!detectedNames.has("Testing") && modules.length >= 3) {
    suggestions.push("Add automated tests for better reliability");
  }

  // Suggest CI/CD if testing exists but CI doesn't
  if (detectedNames.has("Testing") && !detectedNames.has("CI/CD")) {
    suggestions.push("Set up CI/CD pipeline for automated testing");
  }

  return { modules, missingFeatures, suggestions };
}

/**
 * Evaluate a single feature pattern against the project.
 */
function evaluatePattern(
  pattern: FeaturePattern,
  files: string[],
  folders: string[],
  dependencies: string[]
): DetectedModule {
  const evidence: string[] = [];

  // Check file patterns
  for (const filePattern of pattern.filePatterns) {
    const lower = filePattern.toLowerCase();
    for (const file of files) {
      const fileLower = file.toLowerCase();
      const baseName = fileLower.split("/").pop() || "";
      if (
        baseName.includes(lower) ||
        fileLower.includes(`/${lower}/`) ||
        fileLower.includes(`/${lower}.`)
      ) {
        const key = `file:${file}`;
        if (!evidence.includes(key)) {
          evidence.push(key);
        }
        // Don't break — count all matching files for confidence
      }
    }
  }

  // Check dependency patterns
  for (const depPattern of pattern.dependencyPatterns) {
    if (dependencies.includes(depPattern)) {
      evidence.push(`dep:${depPattern}`);
    }
  }

  // Check folder patterns
  for (const folderPattern of pattern.folderPatterns) {
    const lower = folderPattern.toLowerCase();
    for (const folder of folders) {
      if (folder.toLowerCase() === lower || folder.toLowerCase().endsWith(`/${lower}`)) {
        evidence.push(`folder:${folder}`);
        break;
      }
    }
  }

  // Determine status and confidence
  const { status, confidence } = calculateStatus(
    evidence.length,
    pattern.completeThreshold,
    pattern.progressThreshold
  );

  return {
    name: pattern.name,
    status,
    confidence,
    evidence,
    dependencies: pattern.typicalDependencies,
  };
}

/**
 * Calculate module status and confidence from evidence count.
 */
function calculateStatus(
  evidenceCount: number,
  completeThreshold: number,
  progressThreshold: number
): { status: ModuleStatus; confidence: number } {
  if (evidenceCount === 0) {
    return { status: "missing", confidence: 0 };
  }

  if (evidenceCount >= completeThreshold) {
    // Confidence scales from 0.85 to 0.99 as evidence exceeds threshold
    const extra = evidenceCount - completeThreshold;
    const confidence = Math.min(0.99, 0.85 + extra * 0.03);
    return { status: "complete", confidence: round(confidence) };
  }

  if (evidenceCount >= progressThreshold) {
    // Between progress and complete threshold
    const ratio = evidenceCount / completeThreshold;
    if (ratio >= 0.6) {
      return {
        status: "in_progress",
        confidence: round(0.5 + ratio * 0.3),
      };
    }
    return {
      status: "partial",
      confidence: round(0.3 + ratio * 0.3),
    };
  }

  // Below progress threshold but has some evidence
  return {
    status: "partial",
    confidence: round(evidenceCount / completeThreshold * 0.5),
  };
}

/**
 * Round to 2 decimal places.
 */
function round(n: number): number {
  return Math.round(n * 100) / 100;
}
