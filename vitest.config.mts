import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    exclude: [
      "node_modules/**",
      ".next/**",
      "src/generated/**",
      "aidlc/**",
      "coverage/**",
    ],
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary"],
      include: [
        "src/features/fields/**",
        "src/features/matches/venue-label.ts",
        "src/features/matches/create-match-field.ts",
        "src/features/matches/components/match-form.tsx",
        "src/features/teams/create-team-match-field.ts",
        "src/features/teams/components/create-team-match-dialog.tsx",
        "src/features/teams/components/team-match-cards.tsx",
        "src/features/teams/components/team-matches-panel.tsx",
        "src/features/teams/components/create-team-dialog.tsx",
        "src/features/teams/components/team-form.tsx",
        "src/features/teams/components/team-primary-color-field.tsx",
        "src/features/teams/components/team-preview-card.tsx",
        "src/features/matches/components/area-combobox.tsx",
        "scripts/fields-migration-preflight.ts",
        "scripts/field-search-benchmark.ts",
        "scripts/field-search-explain.ts",
        "scripts/field-rollback-matrix.ts",
      ],
      exclude: ["**/*.test.ts", "**/*.test.tsx"],
      thresholds: {
        "src/features/fields/**": { lines: 80 },
        "src/features/matches/venue-label.ts": { lines: 80 },
        "src/features/matches/create-match-field.ts": { lines: 80 },
        "src/features/matches/components/match-form.tsx": { lines: 80 },
        "src/features/teams/create-team-match-field.ts": { lines: 80 },
        "src/features/teams/components/create-team-match-dialog.tsx": { lines: 80 },
        "src/features/teams/components/create-team-dialog.tsx": { lines: 80 },
        "src/features/teams/components/team-form.tsx": { lines: 80 },
        "src/features/teams/components/team-primary-color-field.tsx": { lines: 80 },
        "src/features/teams/components/team-preview-card.tsx": { lines: 80 },
        "src/features/matches/components/area-combobox.tsx": { lines: 80 },
        "src/features/teams/components/team-match-cards.tsx": { lines: 80 },
        "scripts/fields-migration-preflight.ts": { lines: 80 },
        "scripts/field-search-benchmark.ts": { lines: 80 },
        "scripts/field-search-explain.ts": { lines: 80 },
        "scripts/field-rollback-matrix.ts": { lines: 80 },
      },
    },
  },
});
