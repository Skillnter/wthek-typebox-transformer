import type { Config } from "jest";

const config: Config = {
  preset: "ts-jest",
  testEnvironment: "node",
  roots: ["<rootDir>/test"],
  testMatch: ["<rootDir>/test/**/*.spec.ts"],
  collectCoverage: true,
  coverageDirectory: "coverage",
  moduleFileExtensions: ["ts", "tsx", "js", "mjs"],
  // TypeBox 1.x (the "typebox" package) is published as ES modules only:
  // let ts-jest compile it to CommonJS for the tests.
  transform: {
    "^.+\\.ts$": "ts-jest",
    "^.+\\.mjs$": [
      "ts-jest",
      { tsconfig: { allowJs: true }, diagnostics: false },
    ],
  },
  transformIgnorePatterns: ["/node_modules/(?!typebox/)"],
  verbose: true,
  collectCoverageFrom: ["src/**/*.ts"],
  coverageThreshold: {
    global: { branches: 100, functions: 100, lines: 100, statements: 100 },
  },
};

export default config;
