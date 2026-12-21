// Capture deterministic ?shot= states at 1280x720 (final four) + QA frames.
// JPEG quality is stepped down until each final shot is <= 256 KiB.
// Run: node scripts/capture-shots.mjs   (needs playwright-core in /tmp/pw)
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, statSync, mkdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire('/tmp/pw/package.json');
const { chromium } = require('playwright-core');
const repo = join(dirname(fileURLToPath(import.meta.url)), '..');
const plan = JSON.parse(readFileSync(join(repo, 'shots.json'), 'utf8'));

const server = spawn('node', [join(repo, 'serve.ts')], {
  env: { ...process.env, PORT: '18080' }, stdio: 'ignore',
});
await new Promise(r => setTimeout(r, 900));

const browser = await chromium.launch({
  executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
  args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'],
});

async function capture(entry, final) {
  const vp = entry.viewport || plan.viewport;
  const page = await browser.newPage({ viewport: vp });
  page.on('pageerror', e => console.log('PAGE ERROR', entry.shot, e.message));
  await page.goto(`http://localhost:18080/?shot=${entry.shot}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 20000 });
  await page.waitForTimeout(1400); // let shadows / pulses settle
  const out = join(repo, entry.file);
  mkdirSync(dirname(out), { recursive: true });
  let quality = 88;
  for (;;) {
    const buf = await page.screenshot({ type: 'jpeg', quality });
    if (!final || buf.length <= 262144 || quality <= 45) {
      writeFileSync(out, buf);
      console.log(`${entry.file}  ${vp.width}x${vp.height}  q${quality}  ${buf.length} bytes`);
      break;
    }
    quality -= 7;
  }
  await page.close();
}

for (const entry of plan.final) await capture(entry, true);
if (!process.env.ONLY_FINAL) for (const entry of plan.qa) await capture(entry, false);
await browser.close();
server.kill();
console.log('capture done');
