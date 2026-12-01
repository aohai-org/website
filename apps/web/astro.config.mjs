// @ts-check
import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

// Build details shown on review builds, so reviewers can say which version
// they looked at. GitHub Actions provides the commit and run number;
// local builds fall back to git and "local".
const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
const gitSha = () => {
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return 'unknown';
  }
};
const build = {
  version: pkg.version,
  number: process.env.GITHUB_RUN_NUMBER || 'local',
  commit: (process.env.GITHUB_SHA || gitSha()).slice(0, 7),
  time: new Date().toISOString(),
};

// BASE_PATH lets the same build run under a sub-path, e.g. a GitHub Pages
// preview at /website/. Production on Cloudflare Pages uses the root.
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site: process.env.SITE_URL || 'https://aohai.pages.dev',
  base,
  trailingSlash: 'always',
  integrations: [preact()],
  build: { format: 'directory', assets: 'assets' },
  vite: {
    define: { 'import.meta.env.BUILD_INFO': JSON.stringify(build) },
  },
});
