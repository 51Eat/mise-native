const { transformIgnorePatterns } = require('jest-expo/jest-preset');

/** @type {import('jest').Config} */
module.exports = {
  preset: "jest-expo",
  // The workbench has its own node_modules, with a second React Native.
  modulePathIgnorePatterns: ["<rootDir>/workbench"],
  testMatch: ["<rootDir>/src/**/__tests__/**/*.test.ts?(x)"],
  // yoga-layout (the layout engine React Native uses, run in the layout tests) ships as ESM that
  // reads import.meta, so it is compiled with Expo's import.meta polyfill.
  transform: {
    "/node_modules/yoga-layout/.+\\.js$": [
      "babel-jest",
      { configFile: false, presets: [[require.resolve("expo/internal/babel-preset"), { unstable_transformImportMeta: true }]] },
    ],
  },
  transformIgnorePatterns: transformIgnorePatterns.map((pattern) => pattern.replace("(?!(", "(?!(yoga-layout|")),
};
