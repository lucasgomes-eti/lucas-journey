// @ts-check
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';

import { DEFAULT_SITE_URL } from './src/lib/site.ts';

// astro.config is evaluated before Astro loads .env files, so read them here.
// https://docs.astro.build/en/guides/configuring-astro/#environment-variables
const { PUBLIC_SITE_URL } = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');

// https://astro.build/config
export default defineConfig({
  site: PUBLIC_SITE_URL || DEFAULT_SITE_URL,
  output: 'static',
});
