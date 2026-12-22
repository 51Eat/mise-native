/** @type {import('jest').Config} */
module.exports = {
  preset: "jest-expo",
  // The workbench has its own node_modules, with a second React Native.
  modulePathIgnorePatterns: ["<rootDir>/workbench"],
  testMatch: ["<rootDir>/src/**/__tests__/**/*.test.ts?(x)"],
};
