import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Generated Prisma client — không lint code sinh tự động.
    "src/generated/**",
    // AI-DLC workflow files are not application TypeScript.
    ".aidlc/**",
    ".github/hooks/aidlc*",
    ".github/skills/aidlc*/**",
  ]),
]);

export default eslintConfig;
