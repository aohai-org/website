#!/usr/bin/env node
// Lists values in apps/web/src/site.config.ts that are still placeholders.
// Run from the repo root: pnpm check:config
import { readFileSync } from 'node:fs';

const file = new URL('../apps/web/src/site.config.ts', import.meta.url);
const lines = readFileSync(file, 'utf8').split('\n');

const patterns = [
  [/example\.org/, 'placeholder email'],
  [/0000/, 'placeholder number'],
  [/'Bank name'/, 'placeholder bank'],
  [/Office address/, 'placeholder address'],
  [/https:\/\/(facebook|instagram|x)\.com\/'/, 'social link without a profile'],
  [/paystackPublicKey: ''/, 'Paystack public key not set'],
  [/showPlaceholderNotes: true/, 'placeholder notes are switched on'],
  [/url: 'https:\/\/aohai\.pages\.dev'/, 'site URL is the preview address'],
];

const found = [];
lines.forEach((line, i) => {
  for (const [re, why] of patterns) if (re.test(line)) found.push(`  line ${i + 1}: ${why}\n    ${line.trim()}`);
});

if (found.length) {
  console.log(`site.config.ts still has ${found.length} placeholder value(s):\n`);
  console.log(found.join('\n'));
  process.exitCode = process.env.CI_STRICT ? 1 : 0;
} else {
  console.log('site.config.ts: no placeholders left.');
}
