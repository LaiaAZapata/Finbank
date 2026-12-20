/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  // CI runners with coverage are much slower than a laptop; integration tests render whole screens.
  testTimeout: 20000,
  testPathIgnorePatterns: ['/node_modules/', '/.expo/'],
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/app/**',
    '!src/**/index.ts',
    '!src/components/atoms/iconPaths.ts',
    '!src/components/atoms/illustrationData.ts',
  ],
  coverageThreshold: { global: { lines: 70 } },
};
