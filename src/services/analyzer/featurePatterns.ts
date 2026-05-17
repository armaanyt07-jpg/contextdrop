import type { FeaturePattern } from "../../types/analyzer.js";

/**
 * Feature detection patterns for the code understanding engine.
 * Each pattern describes how to detect a specific feature in a project.
 */
export const FEATURE_PATTERNS: FeaturePattern[] = [
  // ── Authentication ──
  {
    name: "Authentication",
    filePatterns: [
      "auth",
      "login",
      "signup",
      "sign-up",
      "register",
      "session",
      "jwt",
      "oauth",
      "passport",
      "credential",
      "signin",
      "sign-in",
    ],
    dependencyPatterns: [
      "passport",
      "next-auth",
      "@auth/core",
      "bcrypt",
      "bcryptjs",
      "jsonwebtoken",
      "@clerk/nextjs",
      "lucia",
      "better-auth",
      "auth0",
    ],
    folderPatterns: ["auth", "authentication"],
    typicalDependencies: [],
    completeThreshold: 4,
    progressThreshold: 2,
  },

  // ── Payments ──
  {
    name: "Payments",
    filePatterns: [
      "payment",
      "stripe",
      "billing",
      "checkout",
      "subscription",
      "invoice",
      "pricing",
      "webhook",
    ],
    dependencyPatterns: [
      "stripe",
      "@stripe/stripe-js",
      "@stripe/react-stripe-js",
      "paypal",
      "razorpay",
      "lemon-squeezy",
    ],
    folderPatterns: ["payments", "billing", "checkout"],
    typicalDependencies: ["Authentication"],
    completeThreshold: 4,
    progressThreshold: 2,
  },

  // ── Database ──
  {
    name: "Database",
    filePatterns: [
      "schema",
      "migration",
      "model",
      "database",
      "db",
      "seed",
      "entity",
    ],
    dependencyPatterns: [
      "prisma",
      "@prisma/client",
      "drizzle-orm",
      "mongoose",
      "mongodb",
      "typeorm",
      "sequelize",
      "knex",
      "pg",
      "mysql2",
      "better-sqlite3",
    ],
    folderPatterns: [
      "prisma",
      "models",
      "entities",
      "migrations",
      "database",
      "db",
    ],
    typicalDependencies: [],
    completeThreshold: 3,
    progressThreshold: 1,
  },

  // ── API ──
  {
    name: "API",
    filePatterns: [
      "api",
      "route",
      "controller",
      "endpoint",
      "handler",
      "middleware",
      "router",
    ],
    dependencyPatterns: [
      "express",
      "fastify",
      "@nestjs/core",
      "hono",
      "koa",
      "trpc",
      "@trpc/server",
    ],
    folderPatterns: [
      "api",
      "routes",
      "controllers",
      "handlers",
      "middleware",
    ],
    typicalDependencies: ["Database"],
    completeThreshold: 4,
    progressThreshold: 2,
  },

  // ── Dashboard ──
  {
    name: "Dashboard",
    filePatterns: [
      "dashboard",
      "admin",
      "analytics",
      "stats",
      "overview",
      "metrics",
    ],
    dependencyPatterns: [
      "recharts",
      "chart.js",
      "@tremor/react",
      "nivo",
      "victory",
      "d3",
    ],
    folderPatterns: ["dashboard", "admin"],
    typicalDependencies: ["Authentication", "Database"],
    completeThreshold: 3,
    progressThreshold: 1,
  },

  // ── Notifications ──
  {
    name: "Notifications",
    filePatterns: [
      "notification",
      "email",
      "push",
      "sms",
      "alert",
      "mailer",
      "sendgrid",
      "resend",
    ],
    dependencyPatterns: [
      "nodemailer",
      "@sendgrid/mail",
      "resend",
      "postmark",
      "twilio",
      "web-push",
      "@react-email/components",
    ],
    folderPatterns: ["notifications", "emails", "mailers"],
    typicalDependencies: ["Authentication"],
    completeThreshold: 3,
    progressThreshold: 1,
  },

  // ── File Upload / Storage ──
  {
    name: "File Upload",
    filePatterns: [
      "upload",
      "file-upload",
      "fileupload",
      "attachment",
      "s3",
      "dropzone",
    ],
    dependencyPatterns: [
      "multer",
      "@aws-sdk/client-s3",
      "uploadthing",
      "@uploadthing/react",
      "cloudinary",
      "sharp",
    ],
    folderPatterns: ["uploads", "media"],
    typicalDependencies: ["API"],
    completeThreshold: 3,
    progressThreshold: 1,
  },

  // ── Testing ──
  {
    name: "Testing",
    filePatterns: [
      "test",
      "spec",
      "__test__",
      "__tests__",
      ".test.",
      ".spec.",
    ],
    dependencyPatterns: [
      "jest",
      "vitest",
      "mocha",
      "chai",
      "@testing-library/react",
      "@testing-library/jest-dom",
      "cypress",
      "playwright",
      "supertest",
    ],
    folderPatterns: ["test", "tests", "__tests__", "spec", "e2e"],
    typicalDependencies: [],
    completeThreshold: 4,
    progressThreshold: 2,
  },

  // ── CI/CD ──
  {
    name: "CI/CD",
    filePatterns: [
      "workflow",
      "pipeline",
      "deploy",
      "ci",
      "cd",
      "github-actions",
    ],
    dependencyPatterns: [],
    folderPatterns: [".github/workflows", ".circleci", ".gitlab"],
    typicalDependencies: ["Testing"],
    completeThreshold: 2,
    progressThreshold: 1,
  },

  // ── Docker / Containerization ──
  {
    name: "Containerization",
    filePatterns: [
      "dockerfile",
      "docker-compose",
      "docker",
      "container",
    ],
    dependencyPatterns: [],
    folderPatterns: ["docker"],
    typicalDependencies: [],
    completeThreshold: 2,
    progressThreshold: 1,
  },

  // ── Real-time / WebSocket ──
  {
    name: "Real-time",
    filePatterns: ["socket", "websocket", "ws", "realtime", "live", "sse"],
    dependencyPatterns: [
      "socket.io",
      "ws",
      "@socket.io/client",
      "pusher",
      "ably",
    ],
    folderPatterns: ["sockets", "realtime"],
    typicalDependencies: ["API"],
    completeThreshold: 3,
    progressThreshold: 1,
  },

  // ── Search ──
  {
    name: "Search",
    filePatterns: ["search", "elasticsearch", "algolia", "meilisearch"],
    dependencyPatterns: [
      "elasticsearch",
      "@elastic/elasticsearch",
      "algoliasearch",
      "meilisearch",
      "fuse.js",
      "lunr",
    ],
    folderPatterns: ["search"],
    typicalDependencies: ["Database"],
    completeThreshold: 2,
    progressThreshold: 1,
  },

  // ── Internationalization ──
  {
    name: "Internationalization",
    filePatterns: ["i18n", "locale", "translation", "intl"],
    dependencyPatterns: [
      "next-intl",
      "react-i18next",
      "i18next",
      "formatjs",
      "@formatjs/intl",
    ],
    folderPatterns: ["locales", "i18n", "translations"],
    typicalDependencies: [],
    completeThreshold: 3,
    progressThreshold: 1,
  },

  // ── State Management ──
  {
    name: "State Management",
    filePatterns: ["store", "state", "redux", "zustand", "atom"],
    dependencyPatterns: [
      "zustand",
      "redux",
      "@reduxjs/toolkit",
      "jotai",
      "recoil",
      "valtio",
      "mobx",
      "xstate",
    ],
    folderPatterns: ["store", "stores", "state"],
    typicalDependencies: [],
    completeThreshold: 2,
    progressThreshold: 1,
  },

  // ── Logging / Monitoring ──
  {
    name: "Logging",
    filePatterns: ["sentry", "telemetry", "monitoring", "observability"],
    dependencyPatterns: [
      "winston",
      "pino",
      "@sentry/node",
      "@sentry/nextjs",
      "morgan",
      "loglevel",
      "@opentelemetry/sdk-node",
    ],
    folderPatterns: ["logging", "logs", "monitoring"],
    typicalDependencies: [],
    completeThreshold: 2,
    progressThreshold: 1,
  },
];
