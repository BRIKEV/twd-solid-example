import { defineConfig } from 'vite';
import tailwindcss from "@tailwindcss/vite";
import solidPlugin from 'vite-plugin-solid';
import devtools from 'solid-devtools/vite';
import { twd } from 'twd-js/vite-plugin';
import istanbul from 'vite-plugin-istanbul';

export default defineConfig({
  plugins: [
    devtools(),
    solidPlugin(),
    tailwindcss(),
    twd({
      testFilePattern: '/**/*.twd.test.ts',
      search: true, // filter box
      pace: true, // speed selector
    }),
    istanbul({
      include: 'src/**/*',
      exclude: ['node_modules', '**/*.twd.test.ts', 'src/twd-tests/**'],
      requireEnv: !process.env.CI,
      extension: ['.ts', '.tsx'],
      checkProd: false,
    }),
  ],
  // The devtools plugin injects this import. Found late, it would reload the page in the middle of a test.
  optimizeDeps: {
    include: ['solid-devtools/setup'],
  },
  server: {
    port: 3000,
    watch: {
      // Written by twd-cli and json-server: neither should reload the page.
      ignored: ['**/.twd/**', '**/data/data.json'],
    },
  },
  build: {
    target: 'esnext',
  },
});
