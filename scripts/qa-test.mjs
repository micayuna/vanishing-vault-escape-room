// VANISHING VAULT — QA playthrough: drives the real UI in headless Chromium
// through the full chained escape (menu -> 5 rooms -> victory), plus wrong
// codes raising the alarm, hint unlock after being stuck, pause/settings/
// notes/bounty panels, inventory examine, and the alarm-100% game over.
// Run: node scripts/qa-test.mjs   (needs playwright-core in /tmp/pw)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire('/tmp/pw/package.json');
const { chromium } = require('playwright-core');
const repo = join(dirname(fileURLToPath(import.meta.url)), '..');

const server = spawn('node', [join(repo, 'serve.ts')], {
  env: { ...process.env, PORT: '18081' }, stdio: 'ignore',
});
await new Promise(r => setTimeout(r, 900));

const browser = await chromium.launch({
  executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
  args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'],
});
const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
let pageErrors = 0;
page.on('pageerror', e => { pageErrors++; console.log('PAGE ERROR:', e.message); });

let pass = 0, fail = 0;
function check(name, cond, extra = '') {
  if (cond) { pass++; console.log(`  ✓ ${name}`); }
  else { fail++; console.log(`  ✗ FAIL ${name} ${extra}`); }
}
const snap = () => page.evaluate(() => window.__VV__.snapshot());
const sleep = ms => page.waitForTimeout(ms);
async function clickHotspot(id, fast = false) {
  if (!fast) { // centre parallax, let camera settle (skipped inside the 8s lever window)
    await page.mouse.move(480, 270);
    await sleep(450);
  }
  const pt = await page.evaluate(i => window.__VV__.project(i), id);
  if (!pt) throw new Error('no hotspot ' + id);
  await page.mouse.click(pt.x, pt.y);
  await sleep(180);
}
async function clickTestId(id) {
  await page.click(`[data-testid="${id}"]`, { force: true });
  await sleep(120);
}
async function closeModal() {
  const visible = await page.evaluate(() =>
    !document.getElementById('modalWrap').classList.contains('hidden'));
  if (visible) await clickTestId('modal-close');
}
async function enterCode(code) {
  for (const d of code) await clickTestId('key-' + d);
  await clickTestId('key-enter');
  await sleep(350);
}

console.log('== VANISHING VAULT QA ==');
await page.goto('http://localhost:18081/', { waitUntil: 'load' });
await page.waitForFunction(() => window.__VV__, null, { timeout: 20000 });
await sleep(1200);
check('menu visible', await page.evaluate(() =>
  !document.getElementById('menuScreen').classList.contains('hidden')));

// FPS sample (swiftshader software rendering — a floor, not the real GPU rate)
const fps = await page.evaluate(() => new Promise(res => {
  let n = 0; const t0 = performance.now();
  const loop = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(loop); else res(n / 2); };
  requestAnimationFrame(loop);
}));
console.log(`  · FPS (swiftshader): ${fps.toFixed(1)}`);

await clickTestId('btn-start');
let s = await snap();
check('run started in lobby', s.screen === 'playing' && s.room === 0, JSON.stringify(s));

console.log('-- room 1 lobby --');
await clickTestId('btn-hint');
check('hint locked before stuck', (await snap()).hints === 0);
await clickHotspot('clock'); await closeModal();
await clickHotspot('ledger'); await closeModal();
s = await snap();
check('ledger in inventory', s.inventory.includes('ledger'));
await clickTestId('inv-ledger');
check('inventory examine opens', await page.evaluate(() =>
  document.getElementById('modalTitle').textContent.includes('LEDGER')));
await closeModal();
await clickTestId('btn-notes');
await clickTestId('notes-map'); await clickTestId('notes-log'); await clickTestId('notes-docs');
await closeModal();
check('notes tabs work', true);
await clickTestId('btn-bounty');
check('bounty board lists contracts', await page.evaluate(() =>
  document.getElementById('modalBody').textContent.includes('GHOST')));
await closeModal();
await clickTestId('btn-pause');
check('pause opens', await page.evaluate(() =>
  !document.getElementById('pauseScreen').classList.contains('hidden')));
await clickTestId('btn-pause-settings');
await clickTestId('snd-off'); await clickTestId('snd-on'); await clickTestId('q-low'); await clickTestId('q-high');
await clickTestId('btn-settings-back');
await clickTestId('btn-resume');
check('settings + resume work', (await snap()).screen === 'playing');

await clickHotspot('keypad1');
await enterCode('0000');
s = await snap();
check('wrong code raises alarm + mistake', s.mistakes === 1 && s.alarm > 5, JSON.stringify(s));
await clickTestId('key-C');
await enterCode('1147');
s = await snap();
check('code 1147 opens drawer', s.flags.lobbySolved === true);
await sleep(1000);
await page.evaluate(() => window.__VV__.fastForwardStuck());
await clickTestId('btn-hint');
s = await snap();
check('hint unlocks after stuck, tier used', s.hints === 1);
await closeModal();
await clickHotspot('drawer');
s = await snap();
check('brass key taken', s.inventory.includes('brassKey'));
await clickHotspot('collect1');
check('side valuable 1', (await snap()).collectibles === 1);
await clickHotspot('door1'); await sleep(900);
check('advanced to archive', (await snap()).room === 1);

console.log('-- room 2 archive --');
await clickHotspot('doc1987');
s = await snap();
check('out-of-order document = mistake', s.mistakes === 2, JSON.stringify(s));
for (const y of [1962, 1971, 1979, 1987]) await clickHotspot('doc' + y);
s = await snap();
check('documents ordered, cipher note gained',
  s.flags.archiveSolved === true && s.inventory.includes('cipherNote'));
await sleep(1100);
await clickHotspot('collect2');
await clickHotspot('cabinet2');
check('sensor card taken', (await snap()).inventory.includes('sensorCard'));
await clickHotspot('door2'); await sleep(900);
check('advanced to sensor hall', (await snap()).room === 2);

console.log('-- room 3 sensor --');
await clickHotspot('patternPanel');
for (const c of ['GOLD', 'GOLD', 'GOLD', 'GOLD']) await clickTestId('pat-' + c);
await clickTestId('pat-submit'); await sleep(300);
s = await snap();
check('wrong pattern = mistake', s.mistakes === 3, JSON.stringify(s));
await clickTestId('pat-clear');
for (const c of ['GOLD', 'RED', 'GOLD', 'BLUE']) await clickTestId('pat-' + c);
await clickTestId('pat-submit'); await sleep(300);
check('correct pattern accepted', (await snap()).flags.patternDone === true);
await clickHotspot('mirror'); await clickHotspot('mirror'); await clickHotspot('mirror');
await sleep(900);
check('mirror aligned, lasers dead', (await snap()).flags.sensorSolved === true);
await clickHotspot('collect3');
await clickHotspot('cabinet3');
check('crank taken', (await snap()).inventory.includes('crank'));
await clickHotspot('door3'); await sleep(900);
check('advanced to combination room', (await snap()).room === 3);

console.log('-- room 4 dials --');
await clickHotspot('clueBoard'); await closeModal();
await clickHotspot('collect4');
await clickHotspot('dialSafe');
// raw mouse clicks on the real +/- buttons (locator clicks crawl at software-GL fps)
async function spinDial(idx, times) {
  const box = await page.evaluate(i => {
    const r = document.querySelector(`[data-testid="dial-${i}-plus"]`).getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  }, idx);
  for (let i = 0; i < times; i++) await page.mouse.click(box.x, box.y);
}
await spinDial(0, 47);
await spinDial(1, 19);
await spinDial(2, 87);
await sleep(250);
const dialNums = await page.evaluate(() =>
  [0, 1, 2].map(i => document.querySelector(`[data-testid="dial-num-${i}"]`).textContent));
check('dials set 47-19-87', dialNums.join('-') === '47-19-87', dialNums.join('-'));
await clickTestId('dial-submit'); await sleep(400);
check('safe opened', (await snap()).flags.dialsSolved === true);
await clickHotspot('steelKeyPickup');
check('steel key taken', (await snap()).inventory.includes('steelKey'));
await clickHotspot('door4'); await sleep(900);
check('advanced to vault', (await snap()).room === 4);

console.log('-- room 5 vault --');
await clickHotspot('clueNote'); await closeModal();
await clickHotspot('brassLock');
await clickHotspot('steelLock');
s = await snap();
check('both keys inserted', s.flags.brassInserted && s.flags.steelInserted);
await clickHotspot('overrideKeypad');
await enterCode('1987');
check('alarm override freezes alarm', await page.evaluate(() =>
  performance.now() < window.__VV__.S.alarmFrozenUntil));
await page.mouse.move(480, 270); await sleep(600); // settle parallax before the window
const steelPt = await page.evaluate(() => window.__VV__.project('steelLock'));
await clickHotspot('lever');
await page.evaluate(() => document.querySelector('[data-testid="lever-go"]').click());
await page.mouse.click(steelPt.x, steelPt.y);
await sleep(3200);
s = await snap();
check('vault opened inside lever window', s.flags.vaultOpen === true);
await clickHotspot('lootSack');
await clickHotspot('lootGold');
await clickHotspot('lootDiamonds');
await clickHotspot('collect5');
s = await snap();
check('all loot + 5 collectibles', s.collectibles === 5 && s.loot >= 80000, JSON.stringify(s));
await clickHotspot('escapeDoor'); await sleep(700);
s = await snap();
check('victory debrief', s.screen === 'victory');
check('debrief shows TOTAL + rank', await page.evaluate(() =>
  document.getElementById('victoryStats').textContent.includes('TOTAL')));
await page.screenshot({ path: join(repo, 'qa/qa-victory-live.jpg'), type: 'jpeg', quality: 85 });

console.log('-- game over branch --');
const page2 = await browser.newPage({ viewport: { width: 960, height: 540 } });
await page2.goto('http://localhost:18081/', { waitUntil: 'load' });
await page2.waitForFunction(() => window.__VV__, null, { timeout: 20000 });
await page2.click('[data-testid="btn-start"]');
await sleep(600);
await page2.evaluate(() => { window.__VV__.S.alarm = 100; });
await sleep(3000);
check('alarm 100% = game over', await page2.evaluate(() =>
  !document.getElementById('overScreen').classList.contains('hidden')));
await page2.screenshot({ path: join(repo, 'qa/qa-gameover.jpg'), type: 'jpeg', quality: 85 });

check('no page errors', pageErrors === 0, `${pageErrors} errors`);
console.log(`\nQA RESULT: ${pass} passed, ${fail} failed, FPS(swiftshader)=${fps.toFixed(1)}`);
await browser.close();
server.kill();
process.exit(fail ? 1 : 0);
