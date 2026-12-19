import { defineConfig } from 'vitest/config';

export default defineConfig({
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: 'recordings', test: /content[\\/]qwen\.json$/ }],
        },
      },
    },
  },
  test: { include: ['tests/**/*.test.ts'] },
  server: {
    watch: { ignored: ['**/.local/**', '**/local-tts/**'] },
    fs: {
      deny: [
        '.env',
        '.env.*',
        '*.{crt,pem}',
        '**/.git/**',
        '**/.local/**',
        '**/local-tts/**',
      ],
    },
  },
});
