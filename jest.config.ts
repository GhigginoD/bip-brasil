module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",

  roots: ["<rootDir>/tests"],

  testMatch: ["**/*.spec.ts"],

  moduleFileExtensions: ["ts", "js", "json"],

  clearMocks: true,
  resetMocks: true,
  restoreMocks: true,

  coverageDirectory: "coverage",
  collectCoverageFrom: ["src/**/*.ts", "!src/app.ts", "!src/**/index.ts"],
};
