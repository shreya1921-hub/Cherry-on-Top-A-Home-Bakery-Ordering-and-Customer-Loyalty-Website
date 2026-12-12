// Jest setup: tests run in a fake browser (jsdom).
module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.js'],
  moduleNameMapper: {
    // config.js uses import.meta.env (Vite only), so tests use a plain mock instead
    '^.+/config\\.js$': '<rootDir>/src/__mocks__/config.js',
    '\\.(svg|png|jpe?g|css)$': '<rootDir>/src/__mocks__/fileMock.js',
  },
  testMatch: ['<rootDir>/src/__tests__/**/*.test.{js,jsx}'],
  collectCoverageFrom: [
    'src/**/*.{js,jsx}',
    '!src/main.jsx', '!src/setupTests.js', '!src/__mocks__/**', '!src/__tests__/**', '!src/data/**',
  ],
  clearMocks: true,
}
