import { defineConfig } from 'vitest/config'

// Seam 2 of D-020: Vitest runs on pure modules only (no DOM, no GPU).
export default defineConfig({
  resolve: {
    alias: { '@': import.meta.dirname },
  },
  test: {
    environment: 'node',
    include: ['lib/**/*.test.ts', 'content/**/*.test.ts'],
  },
})
