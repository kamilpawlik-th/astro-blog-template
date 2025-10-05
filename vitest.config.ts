/**
 * Vitest Configuration
 *
 * Configuration for unit testing with Vitest.
 *
 * Based on: docs/ADR/003-testing-approach.md
 */

import { defineConfig } from 'vitest/config';
import { resolve } from 'path';

export default defineConfig({
  test: {
    // Use jsdom environment for DOM testing
    environment: 'jsdom',

    // Enable global test APIs (describe, it, expect) without imports
    globals: true,

    // Coverage configuration
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],

      // Exclude test files and config from coverage
      exclude: [
        '**/*.test.ts',
        '**/*.spec.ts',
        '**/test/**',
        '**/node_modules/**',
        '**/.astro/**',
        '**/dist/**',
        '**/*.config.*',
      ],

      // Coverage thresholds (enforce minimum coverage)
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 75,
        statements: 80,
      },
    },

    // Test file patterns
    include: ['src/test/unit/**/*.test.ts'],

    // Setup files (run before each test file)
    // setupFiles: ['./src/test/setup.ts'],
  },

  // Resolve path aliases (same as tsconfig.json)
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
});
