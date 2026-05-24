module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/*.test.ts'],
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/index.ts',
    '!src/**/*.d.ts'
  ],
  coverageReporters: ['text', 'lcov', 'clover'],
  coverageDirectory: 'coverage',
  moduleNameMapper: {
    '^../lib/prisma$': '<rootDir>/src/__mocks__/prisma.ts',
    '^./lib/prisma$': '<rootDir>/src/__mocks__/prisma.ts'
  }
}