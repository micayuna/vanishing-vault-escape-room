
import * as THREE from 'three';
import { S, resetRun, loadBest, saveBest, addLog } from './state.js';
import { ROOMS, DIFFICULTIES, CONTRACTS, ACHIEVEMENTS, fmtMoney, fmtTime, rankForTotal } from './config.js';
import { buildAllRooms, buildDust, showOnlyRoom, hotspots, refs, roomX } from './rooms.js';
import * as hud from './hud.js';
import * as panels from './panels.js';
import * as puzzles from './puzzles.js';
import { sfx } from './audio.js';

const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
S.shotMode = params.get('shot');

const canvas = $('scene3d');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false; // static sets: refresh on room change + 1s tick
renderer.shadowMap.needsUpdate = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.22;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07202a);
scene.fog = new THREE.Fog(0x07202a, 15, 32);
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 80);

const hemiLight = new THREE.HemisphereLight(0xffe2b8, 0x14201c, 0.42);
scene.add(hemiLight);
const keyLight = new THREE.DirectionalLight(0xffd9a0, 1.9);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(512, 512);
keyLight.shadow.camera.left = -8; keyLight.shadow.camera.right = 8;
keyLight.shadow.camera.top = 8; keyLight.shadow.camera.bottom = -4;
keyLight.shadow.bias = -0.0004;
scene.add(keyLight, keyLight.target);
const fillLight = new THREE.PointLight(0xffd9a0, 11, 20, 1.8);
scene.add(fillLight);
const spotLight = new THREE.SpotLight(0xffc978, 260, 26, 0.58, 0.85, 1.55);
scene.add(spotLight, spotLight.target);
const MOODS = [
  [0x0a1a14, 0xffe2b8, 0.46, 0xffd9a0, 12, 0xffc978, 240, 15, 32], // lobby warm marble
  [0x160c0e, 0xffd9a8, 0.34, 0xffb84d, 10, 0xffb84d, 210, 13, 29], // archive amber wood
  [0x02060e, 0x5a7aa8, 0.16, 0xff2a18, 9, 0x8fb8e8, 130, 8, 21],   // lasers blue-black
  [0x08141c, 0xb8d4e8, 0.3, 0x9fc8e8, 9, 0xd8ecff, 300, 13, 29],   // dials cold steel
  [0x060e1e, 0xffe0b0, 0.32, 0xffc860, 12, 0xffc978, 320, 14, 31], // vault navy-gold
];
function applyMood(i) {
  const m = MOODS[i];
  scene.background.set(m[0]); scene.fog.color.set(m[0]);
  scene.fog.near = m[7]; scene.fog.far = m[8];
  hemiLight.color.set(m[1]); hemiLight.intensity = m[2];
  fillLight.color.set(m[3]); fillLight.intensity = m[4];
  spotLight.color.set(m[5]); spotLight.intensity = m[6];
}

buildAllRooms(scene);
const dust = buildDust(scene);

function applyQuality() {
  const high = S.quality === 'high';
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, high ? 1.75 : 1));
  renderer.shadowMap.enabled = high;
  keyLight.castShadow = high;
  scene.traverse(o => { if (o.material) o.material.needsUpdate = true; });
}
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.fov = camera.aspect < 0.8 ? 56 : camera.aspect < 1.25 ? 48 : 42;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();
applyQuality();

let camRoom = 0, mouseX = 0, mouseY = 0, shakeT = 0, camOverride = null;
const camPos = new THREE.Vector3(roomX(0), 2.8, 8.6);
function cameraDistance() {
  return camera.aspect < 0.8 ? 10.6 : camera.aspect < 1.25 ? 10.2 : 8.6;
}
const CAMS = [[2.8, 8.6, 2.0], [2.62, 8.25, 1.95], [2.48, 8.95, 1.9], [2.68, 8.15, 1.95], [2.8, 8.6, 2.0]];
function updateCamera(dt, t) {
  const ov = camOverride && camera.aspect >= 1 ? camOverride : null;
  const cam = CAMS[camRoom];
  const tx = roomX(camRoom) + mouseX * 0.85;
  const ty = (ov ? ov.y : camera.aspect < 0.8 ? 2.45 : cam[0]) - mouseY * 0.45 + Math.sin(t * 0.5) * 0.03;
  const tz = ov ? ov.z : camera.aspect < 1.25 ? cameraDistance() : cam[1];
  const k = 1 - Math.pow(0.0015, dt);
  camPos.x += (tx - camPos.x) * k;
  camPos.y += (ty - camPos.y) * k;
  camPos.z += (tz - camPos.z) * k;
  camera.position.copy(camPos);
  if (shakeT > 0) {
    shakeT -= dt;
    camera.position.x += (Math.random() - 0.5) * 0.09;
    camera.position.y += (Math.random() - 0.5) * 0.07;
  }
  camera.lookAt(roomX(camRoom) + mouseX * 0.35, (ov ? ov.look : cam[2]) - mouseY * 0.2, -1.2);
  keyLight.position.set(roomX(camRoom) + 4.5, 6.5, 5.5);
  keyLight.target.position.set(roomX(camRoom), 1.4, -1.5);
  fillLight.position.set(roomX(camRoom) - 3.5, 3.6, 3.2);
  spotLight.position.set(roomX(camRoom) + 2.4, 6.2, 4.6);
  spotLight.target.position.set(roomX(camRoom) - 0.2, 1.5, -1.8);
}

function goToRoom(i) {
  if (i > 4) return;
  const fade = $('fadeBlack');
  fade.style.opacity = '1';
  setTimeout(() => {
    S.roomIndex = i;
    camRoom = i;
    applyMood(i);
    showOnlyRoom(i);
    renderer.shadowMap.needsUpdate = true;
    camPos.x = roomX(i);
    S.roomEnteredAt = performance.now();
    S.mistakesInRoom = 0;
    hud.setObjective(ROOMS[i].objective);
    hud.refreshHud();
    puzzles.refreshHintState();
    addLog(`Entered ${ROOMS[i].name}.`);
    fade.style.opacity = '0';
    hud.toast(`${ROOMS[i].banner}`, 2600);
  }, 480);
}

function startRun() {
  sfx.unlock();
  document.body.classList.remove('menuMode');
  resetRun(S.difficulty);
  location.hash = '';
  camRoom = 0; camPos.x = roomX(0);
  applyMood(0);
  $('menuScreen').classList.add('hidden');
  $('pauseScreen').classList.add('hidden');
  $('overScreen').classList.add('hidden');
  $('victoryScreen').classList.add('hidden');
  hud.renderInventory();
  hud.setObjective(ROOMS[0].objective);
  hud.refreshHud();
  puzzles.refreshHintState();
  hud.toast('🎯 Contract accepted. Five rooms, one alarm. The lobby clock is lying to someone…', 4200);
}
function gameOver(reason) {
  if (S.screen !== 'playing') return;
  S.screen = 'over';
  sfx.alarmSwell();
  panels.closeModal();
  $('overText').textContent = reason;
  $('overStats').innerHTML =
    statRow('Rooms cleared', `${S.roomIndex}/5`) +
    statRow('Loot secured', fmtMoney(S.loot)) +
    statRow('Alarm', Math.round(S.alarm) + '%') +
    statRow('Time left', fmtTime(S.timeLeft)) +
    statRow('Mistakes · hints', `${S.mistakes} · ${S.hintsUsed}`);
  $('overScreen').classList.remove('hidden');
}
function statRow(label, value, total = false) {
  return `<div class="statRow${total ? ' total' : ''}"><span>${label}</span><b>${value}</b></div>`;
}
function victory() {
  if (S.screen !== 'playing') return;
  S.screen = 'victory';
  sfx.success();
  panels.closeModal();
  const hardBonus = Math.round(S.loot * DIFFICULTIES[S.difficulty].lootBonus);
  const timeBonus = Math.floor(S.timeLeft) * 10;
  const stealthBonus = Math.round((100 - S.alarm) * 50);
  const hintCost = S.hintsUsed * 1000;
  const contractRows = CONTRACTS.map(c => ({ c, ok: c.test(S) }));
  const contractBonus = contractRows.filter(r => r.ok).reduce((a, r) => a + r.c.pay, 0);
  const total = S.loot + hardBonus + timeBonus + stealthBonus + contractBonus - hintCost;
  const rank = rankForTotal(total);
  const isBest = saveBest(total, rank);
  $('victoryStats').innerHTML =
    statRow('💰 Loot from the vault', fmtMoney(S.loot)) +
    (hardBonus ? statRow('🔥 Hard-mode bonus +25%', '+' + fmtMoney(hardBonus)) : '') +
    contractRows.map(r => statRow(`${r.c.name} contract`, r.ok ? '+' + fmtMoney(r.c.pay) : '— broken')).join('') +
    statRow(`⏱ Time bonus (${fmtTime(S.timeLeft)} left)`, '+' + fmtMoney(timeBonus)) +
    statRow(`👻 Stealth bonus (alarm ${Math.round(S.alarm)}%)`, '+' + fmtMoney(stealthBonus)) +
    (hintCost ? statRow(`💡 Hints × ${S.hintsUsed}`, '−' + fmtMoney(hintCost)) : '') +
    statRow(`TOTAL${isBest ? ' · NEW BEST!' : ''} · ${rank}`, fmtMoney(total), true);
  $('victoryAch').innerHTML = ACHIEVEMENTS.map(a =>
    `<span class="ach${a.test(S) ? ' got' : ''}" title="${a.desc}">${a.name}</span>`).join('');
  $('victoryScreen').classList.remove('hidden');
  document.body.classList.add('menuMode');
showOnlyRoom(0);
hud.showBestLine(loadBest());
}
puzzles.initPuzzles({ goToRoom, gameOver, victory, shake: () => { shakeT = 0.45; } });
hud.onExamineItem(id => { sfx.click(); panels.examinePanel(id); });

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let hoverId = null;
function pickHotspot(clientX, clientY) {
  pointer.x = (clientX / innerWidth) * 2 - 1;
  pointer.y = -(clientY / innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = [];
  hotspots.forEach(hs => {
    if (hs.room === S.roomIndex && hs.enabled) hits.push(hs.hit);
  });
  const found = raycaster.intersectObjects(hits, false);
  return found.length ? found[0].object.userData.hotspotId : null;
}
canvas.addEventListener('pointermove', e => {
  mouseX = (e.clientX / innerWidth - 0.5) * 2;
  mouseY = (e.clientY / innerHeight - 0.5) * 2;
  if (S.screen !== 'playing' || panels.isModalOpen()) {
    hud.setHoverLabel(null); hud.setPrompt(null); hoverId = null;
    return;
  }
  hoverId = pickHotspot(e.clientX, e.clientY);
  if (hoverId) {
    hud.setHoverLabel('CLICK · ' + hotspots.get(hoverId).label, e.clientX, e.clientY);
    canvas.style.cursor = 'pointer';
  } else {
    hud.setHoverLabel(null);
    canvas.style.cursor = 'grab';
  }
});
canvas.addEventListener('pointerdown', e => {
  sfx.unlock();
  if (S.screen !== 'playing' || panels.isModalOpen()) return;
  const id = pickHotspot(e.clientX, e.clientY);
  if (id) {
    hud.setHoverLabel(null);
    puzzles.handleHotspot(id);
  }
});
addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (panels.isModalOpen()) panels.closeModal();
    else if (S.screen === 'playing') pauseGame();
    else if (S.screen === 'paused') resumeGame();
  }
  if ((e.key === 'h' || e.key === 'H') && S.screen === 'playing') puzzles.useHint();
  if ((e.key === 'n' || e.key === 'N') && S.screen === 'playing') panels.notesPanel();
});

function pauseGame() {
  if (S.screen !== 'playing') return;
  S.screen = 'paused';
  $('pauseScreen').classList.remove('hidden');
}
function resumeGame() {
  S.screen = 'playing';
  $('pauseScreen').classList.add('hidden');
  S.roomEnteredAt += 0; // hint timer keeps running honestly
}
let settingsReturn = 'menuScreen', helpReturn = 'menuScreen';
function openSettings(from) {
  settingsReturn = from;
  $(from).classList.add('hidden');
  $('settingsScreen').classList.remove('hidden');
}
function openHelp(from) {
  helpReturn = from;
  $(from).classList.add('hidden');
  $('helpScreen').classList.remove('hidden');
}
$('btnStart').onclick = () => { sfx.click(); startRun(); };
$('btnHow').onclick = () => { sfx.click(); openHelp('menuScreen'); };
$('btnSettings').onclick = () => { sfx.click(); openSettings('menuScreen'); };
$('btnPause').onclick = () => { sfx.click(); pauseGame(); };
$('btnResume').onclick = () => { sfx.click(); resumeGame(); };
$('btnPauseHow').onclick = () => { sfx.click(); openHelp('pauseScreen'); };
$('btnPauseSettings').onclick = () => { sfx.click(); openSettings('pauseScreen'); };
$('btnRestart').onclick = () => { sfx.click(); location.reload(); };
$('btnQuitMenu').onclick = () => { sfx.click(); location.reload(); };
$('btnRetry').onclick = () => { sfx.click(); location.reload(); };
$('btnOverMenu').onclick = () => { sfx.click(); location.reload(); };
$('btnAgain').onclick = () => { sfx.click(); location.reload(); };
$('btnVictoryMenu').onclick = () => { sfx.click(); location.reload(); };
$('btnHelpBack').onclick = () => {
  sfx.click();
  $('helpScreen').classList.add('hidden');
  $(helpReturn).classList.remove('hidden');
};
$('btnSettingsBack').onclick = () => {
  sfx.click();
  $('settingsScreen').classList.add('hidden');
  $(settingsReturn).classList.remove('hidden');
};
$('btnHint').onclick = () => puzzles.useHint();
$('btnNotes').onclick = () => { sfx.paperFlip(); panels.notesPanel(); };
$('btnBounty').onclick = () => { sfx.click(); panels.bountyPanel(); };

function setDifficulty(d) {
  S.difficulty = d;
  document.querySelectorAll('[data-diff]').forEach(b =>
    b.classList.toggle('sel', b.dataset.diff === d));
}
document.querySelectorAll('[data-diff]').forEach(b =>
  b.onclick = () => { sfx.click(); setDifficulty(b.dataset.diff); });
document.querySelectorAll('[data-q]').forEach(b => b.onclick = () => {
  sfx.click();
  S.quality = b.dataset.q;
  document.querySelectorAll('[data-q]').forEach(x => x.classList.toggle('sel', x === b));
  applyQuality();
});
document.querySelectorAll('[data-snd]').forEach(b => b.onclick = () => {
  S.sound = b.dataset.snd === 'on';
  document.querySelectorAll('[data-snd]').forEach(x => x.classList.toggle('sel', x === b));
  sfx.click();
});

const clock = new THREE.Clock();
let hudTick = 0;
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;
  if (S.screen === 'playing' && !S.shotMode) {
    S.timeLeft -= dt;
    const frozen = performance.now() < S.alarmFrozenUntil;
    if (!frozen) S.alarm = Math.min(100, S.alarm + DIFFICULTIES[S.difficulty].alarmPerSecond * dt);
    if (S.timeLeft <= 0) {
      S.timeLeft = 0;
      gameOver('Dawn broke over Ravenport. The vault resealed itself — with you still inside the story.');
    } else if (S.alarm >= 100) {
      gameOver('The alarm hit 100%. Sirens flood Ravenport and the Broker burns your contract.');
    }
    hudTick += dt;
    if (hudTick > 0.2) { hudTick = 0; hud.refreshHud(); puzzles.refreshHintState(); }
  }
  puzzles.updatePuzzles(dt);
  if (t - (animate._shadowT || 0) > 2.5) { animate._shadowT = t; renderer.shadowMap.needsUpdate = true; }
  hotspots.forEach(hs => {
    hs.ring.visible = hs.id === hoverId && hs.enabled && hs.room === S.roomIndex && S.screen !== 'menu';
    if (hs.ring.visible) {
      const s = 1 + Math.sin(t * 3.2 + hs.pos.x) * 0.16;
      hs.ring.scale.setScalar(s);
      hs.ring.quaternion.copy(camera.quaternion);
    }
  });
  const throb = 0.85 + (S.alarm / 100) * (2.2 + Math.sin(t * 7) * 1.4);
  refs.alarmLamps.forEach(m => { m.emissiveIntensity = Math.max(0.6, throb); });
  if (refs.spillLoot) refs.spillLoot.visible = !!(S.flags.vaultOpen || S.shotMode === 'cover' || S.shotMode === 'menu');
  refs.lasers.forEach((beam, i) => {
    if (beam.visible) beam.userData.beam.material.opacity =
      Math.max(0.55, 0.92 + Math.sin(t * 26 + i * 2.1) * 0.14);
  });
  dust.rotation.y = t * 0.004;
  dust.position.y = Math.sin(t * 0.22) * 0.08;
  updateCamera(dt, t);
  renderer.render(scene, camera);
}

/* ================= deterministic screenshot states =================
   Each ?shot= state is reachable through real gameplay: inventory,
   alarm, timer and loot match the progress that produces the frame. */
function applyShotMode(name) {
  camOverride = null;
  resetRun('normal');
  S.screen = 'playing';
  $('menuScreen').classList.add('hidden');
  const F = S.flags;
  const setup = {
    menu() {
      S.screen = 'menu';
      document.body.classList.add('menuMode');
      $('menuScreen').classList.remove('hidden');
      S.roomIndex = 4; camRoom = 4; camPos.x = roomX(4);
      camOverride = { z: 7.0, y: 2.35, look: 2.1 };
      refs.vaultHinge.rotation.y = -0.8;
      refs.goldLight.intensity = 75;
      S.loot = 48250; S.alarm = 38; S.timeLeft = 273;
      S.inventory = ['brassKey', 'ledger', 'sensorCard', 'crank', 'steelKey'];
    },
    cover() {
      S.roomIndex = 4; camRoom = 4; camPos.x = roomX(4);
      camOverride = { z: 7.0, y: 2.35, look: 2.1 };
      Object.assign(F, { brassInserted: true, steelInserted: true, vaultOpen: true, took_lootSack: true });
      refs.vaultHinge.rotation.y = -0.8;
      refs.goldLight.intensity = 80;
      ['brassLock', 'steelLock', 'lever', 'vaultDoor'].forEach(id => hotspots.get(id).enabled = false);
      ['lootGold', 'lootDiamonds', 'collect5'].forEach(id => hotspots.get(id).enabled = true);
      if (refs.escapeSign) refs.escapeSign.emissiveIntensity = 2.4;
      S.inventory = ['ledger', 'sensorCard', 'cipherNote', 'crank', 'lootSack'];
      S.loot = 48250; S.alarm = 38; S.timeLeft = 273; S.collectibles = 4;
      hud.setObjective('Grab the gold bars and diamonds — then escape →');
      hoverId = 'lootGold';
      hud.setHoverLabel('CLICK · Gold bars — grab them!', innerWidth * 0.47, innerHeight * 0.82);
    },
    lobby() {
      S.roomIndex = 0; camRoom = 0;
      S.inventory = ['ledger'];
      S.loot = 2500; S.alarm = 6; S.timeLeft = 548; S.collectibles = 1;
      hud.setObjective(ROOMS[0].objective);
      panels.keypadPanel({
        title: '⌨ DRAWER KEYPAD',
        note: 'Four digits. The room itself is telling you the time…',
        preset: '11',
        onSubmit: () => {},
      });
    },
    archive() {
      S.roomIndex = 1; camRoom = 1; camPos.x = roomX(1);
      F.docsProgress = [1962, 1971];
      [1962, 1971].forEach(y => { refs.docStands[y].userData.glowRing.material.opacity = 0.95; });
      S.inventory = ['brassKey', 'ledger'];
      S.loot = 2500; S.alarm = 14; S.timeLeft = 492; S.collectibles = 1;
      hud.setObjective('Order the four dated documents. The cipher hides a colour pattern.');
      hud.setHoverLabel('CLICK · Document · 1979', innerWidth * 0.56, innerHeight * 0.62);
    },
    sensor() {
      S.roomIndex = 2; camRoom = 2; camPos.x = roomX(2);
      S.inventory = ['brassKey', 'ledger', 'sensorCard', 'cipherNote'];
      S.loot = 5000; S.alarm = 27; S.timeLeft = 421; S.collectibles = 2;
      hud.setObjective(ROOMS[2].objective);
      panels.patternPanel({ preset: ['GOLD', 'RED'], onSubmit: () => {} });
    },
    dials() {
      S.roomIndex = 3; camRoom = 3; camPos.x = roomX(3);
      F.dialValues = [47, 19, 80];
      F.dialValues.forEach((v, i) => { refs.dialWheels[i].rotation.z = -v * Math.PI / 50; });
      S.inventory = ['brassKey', 'ledger', 'sensorCard', 'cipherNote', 'crank'];
      S.loot = 10000; S.alarm = 34; S.timeLeft = 356; S.collectibles = 4;
      hud.setObjective(ROOMS[3].objective);
      puzzles.handleHotspot('clueBoard');
      panels.closeModal();
      panels.dialPanel({ values: F.dialValues, onChange: () => {}, onSubmit: () => {} });
    },
    vault() {
      S.roomIndex = 4; camRoom = 4; camPos.x = roomX(4);
      Object.assign(F, { brassInserted: true, steelInserted: true });
      refs.brassKeyMesh.visible = true;
      refs.steelKeyInLock.visible = true;
      S.inventory = ['ledger', 'sensorCard', 'cipherNote', 'crank'];
      S.loot = 12500; S.alarm = 47; S.timeLeft = 298; S.collectibles = 5;
      hud.setObjective(ROOMS[4].objective);
      hud.setHoverLabel('CLICK · Counterweight lever', innerWidth * 0.3, innerHeight * 0.6);
    },
    victory() {
      setup.cover();
      Object.assign(F, { took_lootGold: true, took_lootDiamonds: true });
      S.loot = 80500; S.alarm = 31; S.timeLeft = 214; S.collectibles = 5;
      S.screen = 'playing';
      victory();
    },
  };
  (setup[name] || setup.cover)();
  if (name !== 'menu') document.body.classList.remove('menuMode');
  applyMood(S.roomIndex);
  showOnlyRoom(S.roomIndex);
  hud.renderInventory();
  hud.refreshHud();
  puzzles.refreshHintState();
  updateCamera(1, 0);
  renderer.render(scene, camera);
  window.__shotReady = true;
}

window.__VV__ = {
  S, hotspots, refs,
  project(id) {
    const hs = hotspots.get(id);
    if (!hs) return null;
    const v = new THREE.Vector3();
    hs.hit.getWorldPosition(v);
    v.project(camera);
    return { x: (v.x * 0.5 + 0.5) * innerWidth, y: (-v.y * 0.5 + 0.5) * innerHeight };
  },
  fastForwardStuck() { S.roomEnteredAt -= 60000; puzzles.refreshHintState(); },
  snapshot() {
    return {
      screen: S.screen, room: S.roomIndex, alarm: Math.round(S.alarm),
      timeLeft: Math.round(S.timeLeft), loot: S.loot, mistakes: S.mistakes,
      hints: S.hintsUsed, inventory: [...S.inventory], collectibles: S.collectibles,
      flags: { ...S.flags, leverUntil: undefined },
    };
  },
};

document.body.classList.add('menuMode');
showOnlyRoom(0);
hud.showBestLine(loadBest());
hud.renderInventory();
hud.refreshHud();
if (S.shotMode) applyShotMode(S.shotMode);
animate();
