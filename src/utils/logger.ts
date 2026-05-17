import chalk from "chalk";

/**
 * Styled logging utilities for terminal output.
 */
export const logger = {
  /** Green checkmark + message */
  success(msg: string): void {
    console.log(chalk.green("✔ ") + msg);
  },

  /** Red cross + message */
  error(msg: string): void {
    console.log(chalk.red("✖ ") + msg);
  },

  /** Yellow warning + message */
  warn(msg: string): void {
    console.log(chalk.yellow("⚠ ") + msg);
  },

  /** Blue info + message */
  info(msg: string): void {
    console.log(chalk.blue("ℹ ") + msg);
  },

  /** Bold header with underline */
  header(msg: string): void {
    console.log();
    console.log(chalk.bold.underline(msg));
    console.log();
  },

  /** Dimmed secondary text */
  dim(msg: string): void {
    console.log(chalk.dim("  " + msg));
  },

  /** Labeled key-value line */
  label(key: string, value: string): void {
    console.log(chalk.cyan.bold(`  ${key}: `) + value);
  },

  /** Bullet point list item */
  bullet(msg: string): void {
    console.log(chalk.gray("  • ") + msg);
  },

  /** Empty line */
  break(): void {
    console.log();
  },
};
