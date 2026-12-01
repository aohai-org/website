// @ts-check
import { defineConfig } from 'astro/config';

// BASE_PATH lets the same build run under a sub-path, e.g. a GitHub Pages
// preview at /website/. Production on Cloudflare Pages uses the root.
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site: process.env.SITE_URL || 'https://aohai.pages.dev',
  base,
  trailingSlash: 'always',
  build: { format: 'directory', assets: 'assets' },
});
