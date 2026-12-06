import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// The jsdom suites are CPU-bound: one worker per core on a many-core machine starves
// them past the per-test timeout, so the pool is capped.
const MAX_TEST_WORKERS = 8;

// Suites that render the documentation shell or run git take seconds on a busy
// machine; the default of five leaves no margin.
const TEST_TIMEOUT_MS = 20_000;

export default defineConfig({
  // tsconfig keeps jsx: "preserve" for Next.js; give Vitest a real JSX transform so
  // test files and imported .tsx modules parse (Vite config wins over tsconfig).
  oxc: {
    jsx: { runtime: "automatic", importSource: "react" },
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./frontend/src", import.meta.url)),
    },
  },
  test: {
    include: [
      "tools/tests/**/*.test.{ts,tsx}",
      "mcp/tests/**/*.test.{ts,tsx}",
      "cli/tests/**/*.test.{ts,tsx}",
      "frontend/tests/**/*.test.{ts,tsx}",
    ],
    environment: "node",
    maxWorkers: Math.min(MAX_TEST_WORKERS, availableParallelism()),
    testTimeout: TEST_TIMEOUT_MS,
    coverage: {
      provider: "v8",
      // Every workspace package is measured (SonarQube imports the lcov); only
      // the shared core in tools/src has a hard floor, enforced by the glob
      // threshold below. UI components (.tsx) are covered by Playwright E2E.
      include: [
        "tools/src/**/*.ts",
        "cli/**/*.{ts,mts,mjs}",
        "frontend/src/**/*.ts",
        "mcp/src/**/*.ts",
      ],
      exclude: [
        "tools/src/**/index.ts",
        "tools/src/ports/**", // type-only contracts
        "**/*.test.{ts,tsx}",
        "**/*.d.ts",
        "cli/tests/**",
        "cli/node_modules/**",
        "cli/prebuilt/**",
      ],
      reporter: ["text-summary"],
      thresholds: {
        "tools/src/**/*.ts": {
          lines: 80,
          functions: 80,
          statements: 80,
          branches: 70,
        },
      },
    },
  },
});
