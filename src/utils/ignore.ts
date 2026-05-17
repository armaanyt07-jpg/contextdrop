/**
 * Default patterns to ignore when scanning project files.
 */
export const DEFAULT_IGNORE_PATTERNS: string[] = [
  "node_modules",
  ".git",
  ".contextdrop",
  "dist",
  "build",
  "out",
  ".next",
  ".nuxt",
  ".cache",
  "coverage",
  "__pycache__",
  ".venv",
  "venv",
  ".env",
  ".DS_Store",
  "Thumbs.db",
];

/** File extensions to ignore (binary / lock files) */
export const IGNORED_EXTENSIONS: string[] = [
  ".lock",
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".svg",
  ".ico",
  ".woff",
  ".woff2",
  ".ttf",
  ".eot",
  ".mp3",
  ".mp4",
  ".webm",
  ".webp",
  ".zip",
  ".tar",
  ".gz",
  ".rar",
  ".7z",
  ".exe",
  ".dll",
  ".so",
  ".dylib",
  ".pdf",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".ppt",
  ".pptx",
  ".db",
  ".sqlite",
  ".sqlite3",
];

/** Lock file names to always skip */
export const LOCK_FILES: string[] = [
  "package-lock.json",
  "yarn.lock",
  "pnpm-lock.yaml",
  "bun.lockb",
  "Gemfile.lock",
  "poetry.lock",
  "Cargo.lock",
  "composer.lock",
];

/**
 * Check if a directory name should be ignored.
 */
export function shouldIgnoreDir(name: string): boolean {
  return DEFAULT_IGNORE_PATTERNS.includes(name);
}

/**
 * Check if a file should be ignored based on name and extension.
 */
export function shouldIgnoreFile(fileName: string): boolean {
  // Check lock files
  if (LOCK_FILES.includes(fileName)) return true;

  // Check extensions
  const ext = fileName.substring(fileName.lastIndexOf(".")).toLowerCase();
  if (IGNORED_EXTENSIONS.includes(ext)) return true;

  // Check dotfiles (except common config files)
  if (fileName.startsWith(".") && fileName !== ".env.example") return true;

  return false;
}
