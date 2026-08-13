/** @type {import('jest').Config} */
module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  roots: ["<rootDir>/src", "<rootDir>/tests"],
  testMatch: ["**/*.test.ts", "**/*.spec.ts"],
  setupFiles: ["<rootDir>/tests/setup.ts"],
  globalSetup: "<rootDir>/tests/globalSetup.ts",
  moduleNameMapper: {
    // sanitize-html -> htmlparser2 is ESM-only and breaks the CJS Jest runner.
    "^sanitize-html$": "<rootDir>/tests/mocks/sanitize-html.ts",
  },
  transform: {
    "^.+\\.tsx?$": [
      "ts-jest",
      {
        tsconfig: {
          noEmit: true,
          allowImportingTsExtensions: true,
          module: "CommonJS",
        },
      },
    ],
  },
  clearMocks: true,
  restoreMocks: true,
  testTimeout: 180000,
  maxWorkers: 1,
  verbose: true,
};
