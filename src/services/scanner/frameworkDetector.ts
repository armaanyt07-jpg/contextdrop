import type { FrameworkSignature } from "../../types/scanner.js";

/**
 * Table-driven framework/tool detection signatures.
 * Ordered by priority (higher = more specific).
 */
export const FRAMEWORK_SIGNATURES: FrameworkSignature[] = [
  // ── Full-stack Frameworks ──
  {
    name: "Next.js",
    indicators: {
      files: ["next.config.js", "next.config.ts", "next.config.mjs"],
      dependencies: ["next"],
      folders: ["app", "pages"],
    },
    priority: 90,
  },
  {
    name: "Nuxt",
    indicators: {
      files: ["nuxt.config.ts", "nuxt.config.js"],
      dependencies: ["nuxt"],
      folders: [".nuxt"],
    },
    priority: 90,
  },
  {
    name: "Remix",
    indicators: {
      files: ["remix.config.js", "remix.config.ts"],
      dependencies: ["@remix-run/node", "@remix-run/react"],
    },
    priority: 85,
  },
  {
    name: "Astro",
    indicators: {
      files: ["astro.config.mjs", "astro.config.ts"],
      dependencies: ["astro"],
    },
    priority: 85,
  },

  // ── Frontend Frameworks ──
  {
    name: "React",
    indicators: {
      dependencies: ["react", "react-dom"],
    },
    priority: 60,
  },
  {
    name: "Vue",
    indicators: {
      dependencies: ["vue"],
      files: ["vue.config.js"],
    },
    priority: 60,
  },
  {
    name: "Svelte",
    indicators: {
      files: ["svelte.config.js"],
      dependencies: ["svelte"],
    },
    priority: 60,
  },
  {
    name: "Angular",
    indicators: {
      files: ["angular.json"],
      dependencies: ["@angular/core"],
    },
    priority: 60,
  },

  // ── Backend Frameworks ──
  {
    name: "Express",
    indicators: {
      dependencies: ["express"],
    },
    priority: 50,
  },
  {
    name: "Fastify",
    indicators: {
      dependencies: ["fastify"],
    },
    priority: 50,
  },
  {
    name: "NestJS",
    indicators: {
      dependencies: ["@nestjs/core"],
      files: ["nest-cli.json"],
    },
    priority: 55,
  },
  {
    name: "Hono",
    indicators: {
      dependencies: ["hono"],
    },
    priority: 50,
  },

  // ── Databases & ORMs ──
  {
    name: "Prisma",
    indicators: {
      dependencies: ["prisma", "@prisma/client"],
      folders: ["prisma"],
      files: ["prisma/schema.prisma"],
    },
    priority: 40,
  },
  {
    name: "Drizzle",
    indicators: {
      dependencies: ["drizzle-orm"],
      files: ["drizzle.config.ts"],
    },
    priority: 40,
  },
  {
    name: "MongoDB",
    indicators: {
      dependencies: ["mongoose", "mongodb"],
    },
    priority: 40,
  },
  {
    name: "Supabase",
    indicators: {
      dependencies: ["@supabase/supabase-js"],
      files: ["supabase/config.toml"],
    },
    priority: 45,
  },
  {
    name: "Firebase",
    indicators: {
      dependencies: ["firebase", "firebase-admin"],
      files: ["firebase.json", ".firebaserc"],
    },
    priority: 45,
  },

  // ── CSS / Styling ──
  {
    name: "Tailwind CSS",
    indicators: {
      dependencies: ["tailwindcss"],
      files: [
        "tailwind.config.js",
        "tailwind.config.ts",
        "tailwind.config.cjs",
      ],
    },
    priority: 30,
  },

  // ── Payments ──
  {
    name: "Stripe",
    indicators: {
      dependencies: ["stripe", "@stripe/stripe-js"],
    },
    priority: 35,
  },

  // ── Testing ──
  {
    name: "Jest",
    indicators: {
      dependencies: ["jest", "@jest/core"],
      files: ["jest.config.js", "jest.config.ts"],
    },
    priority: 20,
  },
  {
    name: "Vitest",
    indicators: {
      dependencies: ["vitest"],
      files: ["vitest.config.ts"],
    },
    priority: 20,
  },

  // ── Runtime ──
  {
    name: "Node.js",
    indicators: {
      files: ["package.json"],
    },
    priority: 10,
  },
  {
    name: "Bun",
    indicators: {
      files: ["bun.lockb", "bunfig.toml"],
    },
    priority: 15,
  },
  {
    name: "Deno",
    indicators: {
      files: ["deno.json", "deno.jsonc"],
    },
    priority: 15,
  },
];

/**
 * Detect frameworks from file list and dependency list.
 * Returns detected framework names sorted by priority (highest first).
 */
export function detectFrameworks(
  files: string[],
  folders: string[],
  dependencies: string[]
): string[] {
  const fileSet = new Set(files.map((f) => f.replace(/\\/g, "/")));
  const folderSet = new Set(folders.map((f) => f.replace(/\\/g, "/")));
  const depSet = new Set(dependencies);

  const detected: { name: string; priority: number }[] = [];

  for (const sig of FRAMEWORK_SIGNATURES) {
    let matched = false;

    // Check file indicators
    if (sig.indicators.files) {
      for (const file of sig.indicators.files) {
        if (fileSet.has(file)) {
          matched = true;
          break;
        }
      }
    }

    // Check dependency indicators
    if (!matched && sig.indicators.dependencies) {
      for (const dep of sig.indicators.dependencies) {
        if (depSet.has(dep)) {
          matched = true;
          break;
        }
      }
    }

    // Check folder indicators
    if (!matched && sig.indicators.folders) {
      for (const folder of sig.indicators.folders) {
        if (folderSet.has(folder)) {
          matched = true;
          break;
        }
      }
    }

    if (matched) {
      detected.push({ name: sig.name, priority: sig.priority });
    }
  }

  // Sort by priority descending
  detected.sort((a, b) => b.priority - a.priority);
  return detected.map((d) => d.name);
}
