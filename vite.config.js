import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],

  // WEEK 8 B2: Configure Vitest for automated testing.
  test: {

    // Simulate a browser environment for React component tests.
    environment: 'jsdom',

    // Run the shared test setup before each test file.
    setupFiles: ['./src/setupTests.js'],

  },
})