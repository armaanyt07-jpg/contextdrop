import fs from "fs/promises";
import path from "path";
import { scanProjectFiles } from "../fileScanner.js";
import { detectFrameworks } from "./frameworkDetector.js";
import { LANGUAGE_EXTENSIONS, type ScanResult } from "../../types/scanner.js";

/**
 * Perform a full project scan.
 * Inspects files, folders, package.json, and detects frameworks/languages.
 */
export async function scanProject(root: string): Promise<ScanResult> {
  // 1. Scan all files using the existing scanner
  const fileInfos = await scanProjectFiles(root);
  const files = fileInfos.map((f) => f.relativePath.replace(/\\/g, "/"));

  // 2. Extract folder paths
  const folderSet = new Set<string>();
  for (const file of files) {
    const dir = path.dirname(file);
    if (dir !== ".") {
      // Add all parent folders
      const parts = dir.split("/");
      let current = "";
      for (const part of parts) {
        current = current ? `${current}/${part}` : part;
        folderSet.add(current);
      }
    }
  }
  const folders = Array.from(folderSet).sort();

  // 3. Read package.json
  let packageJson: any = {};
  try {
    const raw = await fs.readFile(path.join(root, "package.json"), "utf-8");
    packageJson = JSON.parse(raw);
  } catch {
    // No package.json — that's fine
  }

  const dependencies: Record<string, string> = packageJson.dependencies || {};
  const devDependencies: Record<string, string> =
    packageJson.devDependencies || {};
  const scripts: Record<string, string> = packageJson.scripts || {};
  const projectName: string =
    packageJson.name || path.basename(root);

  // 4. Detect languages from file extensions
  const langSet = new Set<string>();
  for (const file of files) {
    const ext = path.extname(file).toLowerCase();
    const lang = LANGUAGE_EXTENSIONS[ext];
    if (lang) langSet.add(lang);
  }
  const languages = Array.from(langSet).sort();

  // 5. Detect frameworks
  const allDeps = [
    ...Object.keys(dependencies),
    ...Object.keys(devDependencies),
  ];
  const frameworks = detectFrameworks(files, folders, allDeps);
  const framework = frameworks[0] || "Unknown";

  // 6. Detect flags
  const hasTypescript =
    files.some((f) => f.endsWith(".ts") || f.endsWith(".tsx")) ||
    allDeps.includes("typescript");

  const hasDocker = files.some(
    (f) =>
      f === "Dockerfile" ||
      f === "docker-compose.yml" ||
      f === "docker-compose.yaml"
  );

  const hasCICD = files.some(
    (f) =>
      f.startsWith(".github/workflows/") ||
      f.startsWith(".gitlab-ci") ||
      f === "Jenkinsfile" ||
      f.startsWith(".circleci/")
  );

  const hasTests =
    folders.some(
      (f) =>
        f === "test" ||
        f === "tests" ||
        f === "__tests__" ||
        f === "spec"
    ) ||
    allDeps.includes("jest") ||
    allDeps.includes("vitest") ||
    allDeps.includes("mocha");

  return {
    files,
    folders,
    dependencies,
    devDependencies,
    scripts,
    framework,
    frameworks,
    languages,
    projectName,
    hasTypescript,
    hasDocker,
    hasCICD,
    hasTests,
  };
}
