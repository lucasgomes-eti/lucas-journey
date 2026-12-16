/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

// Reuses Astro's Vite setup so unit tests resolve modules the way the site does.
export default getViteConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
  },
});
