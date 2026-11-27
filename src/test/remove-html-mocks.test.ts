import { existsSync, readdirSync, readFileSync } from "node:fs";
import { extname, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const repositoryRoot = process.cwd();
const removedHtmlPaths = [
  ["docs", "/", "football-", "design.", "html"].join(""),
  ["docs", "/", "home-", "mock.", "html"].join(""),
  ["docs", "/", "match-", "status-", "fab-", "mock.", "html"].join(""),
  ["docs", "/", "my-", "matches-", "mock.", "html"].join(""),
];
const removedDocsAsset = ["docs", "/", "home_", "bg.", "jpg"].join("");

const excludedEntries = new Set([
  ".aidlc",
  ".aidlc-artifacts",
  ".git",
  ".next",
  ".vercel",
  ".vscode",
  "aidlc",
  "build",
  "coverage",
  "dist",
  "node_modules",
  "out",
]);
const textExtensions = new Set([
  ".cjs",
  ".css",
  ".html",
  ".js",
  ".json",
  ".jsx",
  ".md",
  ".mjs",
  ".mts",
  ".scss",
  ".sh",
  ".sql",
  ".toml",
  ".ts",
  ".tsx",
  ".yaml",
  ".yml",
]);

function projectTextFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (excludedEntries.has(entry.name) || entry.name.startsWith(".env")) {
      return [];
    }

    const absolutePath = resolve(directory, entry.name);
    if (entry.isDirectory()) return projectTextFiles(absolutePath);
    if (!entry.isFile() || !textExtensions.has(extname(entry.name))) return [];
    return [absolutePath];
  });
}

describe("obsolete HTML mock cleanup", () => {
  it("removes the four approved tracked HTML files", () => {
    for (const filePath of removedHtmlPaths) {
      expect(existsSync(resolve(repositoryRoot, filePath)), filePath).toBe(false);
    }
  });

  it("removes the orphaned docs background asset", () => {
    expect(existsSync(resolve(repositoryRoot, removedDocsAsset))).toBe(false);
  });

  it("leaves no live project reference to a removed mock artifact", () => {
    const removedPaths = [...removedHtmlPaths, removedDocsAsset];
    const staleReferences = projectTextFiles(repositoryRoot).flatMap((filePath) => {
      const content = readFileSync(filePath, "utf8");
      return removedPaths
        .filter((removedPath) => content.includes(removedPath))
        .map((removedPath) => `${relative(repositoryRoot, filePath)} -> ${removedPath}`);
    });

    expect(staleReferences).toEqual([]);
  });

  it("preserves the team creation UI prototype", () => {
    expect(
      existsSync(resolve(repositoryRoot, "docs/team-create-ui-prototype.html")),
    ).toBe(true);
  });

  it("preserves the runtime home background and its CSS reference", () => {
    expect(existsSync(resolve(repositoryRoot, "public/home_bg.jpg"))).toBe(true);

    const globalStyles = readFileSync(
      resolve(repositoryRoot, "src/app/globals.css"),
      "utf8",
    );
    expect(globalStyles).toContain('url("/home_bg.jpg")');
  });

  it("preserves the TypeScript mock match files, route, and references", () => {
    const runtimeFiles = [
      "src/app/(main)/matches/page.tsx",
      "src/app/(match)/matches/mock/[id]/page.tsx",
      "src/features/matches/components/mock-open-matches-list.tsx",
      "src/features/matches/components/mock-match-flow-actions.tsx",
      "src/features/matches/components/public-match-detail-view.tsx",
      "src/features/matches/mock-open-data.ts",
    ];

    for (const filePath of runtimeFiles) {
      expect(existsSync(resolve(repositoryRoot, filePath)), filePath).toBe(true);
    }

    const matchesPage = readFileSync(
      resolve(repositoryRoot, "src/app/(main)/matches/page.tsx"),
      "utf8",
    );
    expect(matchesPage).toContain("@/features/matches/components/mock-open-matches-list");
    expect(matchesPage).toContain("<MockOpenMatchesList");
    expect(matchesPage).toContain("@/features/matches/mock-open-data");

    const mockRoute = readFileSync(
      resolve(repositoryRoot, "src/app/(match)/matches/mock/[id]/page.tsx"),
      "utf8",
    );
    expect(mockRoute).toContain("@/features/matches/mock-open-data");

    const detailView = readFileSync(
      resolve(repositoryRoot, "src/features/matches/components/public-match-detail-view.tsx"),
      "utf8",
    );
    expect(detailView).toContain("@/features/matches/components/mock-match-flow-actions");
    expect(detailView).toContain("<MockMatchFlowActions");
  });
});
