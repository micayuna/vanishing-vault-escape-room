// VANISHING VAULT — the chained puzzle logic. Every answer is earned in
// its own room and spent in the next: 11:47 clock+ledger -> keypad -> brass

import { S, addItem, hasItem, addNote, addLog } from './state.js';
import { ROOMS, ANSWERS, HINTS, DIFFICULTIES, LOOT_VALUES, fmtMoney } from './config.js';
import { hotspots, refs } from './rooms.js';
import * as panels from './panels.js';
import * as hud from './hud.js';
import { sfx } from './audio.js';

let ctx = { goToRoom() {}, gameOver() {}, victory() {}, shake() {} };
export function initPuzzles(c) { ctx = c; }

const F = () => S.flags;
const tweens = [];
function tween(dur, fn, done) { tweens.push({ t: 0, dur, fn, done }); }
export function updatePuzzles(dt) {
  for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i];
    tw.t += dt;
    const k = Math.min(1, tw.t / tw.dur);
    tw.fn(k * k * (3 - 2 * k)); // smoothstep
    if (k >= 1) { tweens.splice(i, 1); tw.done && tw.done(); }
  }
  // counterweight window expiry (3D lever falls back)
  if (F().leverUntil && performance.now() > F().leverUntil && !F().vaultOpen) {
    F().leverUntil = 0;
    animateLever(false);
    hud.toast('⚖ The counterweight slipped — the brass key sprang back. Pull the lever again!');
    sfx.error();
  }
}

export function raiseAlarm(amount, reason) {
  if (S.shotMode) return;
  S.alarm = Math.min(100, S.alarm + amount);
  hud.flashAlarm();
  hud.refreshHud();
  if (reason) addLog(reason);
  if (S.alarm >= 100) ctx.gameOver('The alarm hit 100%. Sirens flood Ravenport and the Broker burns your contract.');
}
function mistake(reason) {
  S.mistakes++;
  S.mistakesInRoom++;
  ctx.shake();
  raiseAlarm(DIFFICULTIES[S.difficulty].mistakeAlarm, reason);
  refreshHintState();
}
function collect(id, label) {
  if (S.collectibleIds.has(id)) return;
  S.collectibleIds.add(id);
  S.collectibles++;
  S.loot += LOOT_VALUES.sideValuable;
  hotspots.get(id).enabled = false;
  sfx.coin();
  hud.toast(`💎 ${label} pocketed (+${fmtMoney(LOOT_VALUES.sideValuable)}) — side valuables ${S.collectibles}/5`);
  addLog(`Pocketed a side valuable (${S.collectibles}/5).`);
  hud.refreshHud();
}
function unlockDoor(room) {
  const lamp = refs.doorLamps[room];
  if (lamp) { lamp.material = lamp.material.clone(); lamp.material.color.set(0x1e5c2a); lamp.material.emissive.set(0x2aff5a); }
  const doorId = 'door' + (room + 1);
  if (hotspots.get(doorId)) hotspots.get(doorId).label = 'Door unlocked — next room →';
  sfx.heavyClunk();
}
function solveRoom(room, toastMsg) {
  unlockDoor(room);
  hud.toast(toastMsg, 4200);
  hud.setObjective('Room cleared — take the glowing door to the next room →');
  addLog(`${ROOMS[room].name} cleared.`);
  hud.refreshHud();
}
export function hintAvailable() {
  const room = ROOMS[S.roomIndex];
  const tier = S.hintTierByRoom[room.id] || 0;
  if (tier >= 3) return false;
  const stuckSec = (performance.now() - S.roomEnteredAt) / 1000;
  return stuckSec >= DIFFICULTIES[S.difficulty].hintAfterSec || S.mistakesInRoom >= 2;
}
export function refreshHintState() {
  const room = ROOMS[S.roomIndex];
  hud.refreshHintButton(hintAvailable(), S.hintTierByRoom[room.id] || 0, 3);
}
export function useHint() {
  const room = ROOMS[S.roomIndex];
  const tier = S.hintTierByRoom[room.id] || 0;
  if (tier >= 3) { hud.toast('All three hint tiers already revealed for this room.'); return; }
  if (!hintAvailable()) {
    const wait = Math.ceil(DIFFICULTIES[S.difficulty].hintAfterSec -
      (performance.now() - S.roomEnteredAt) / 1000);
    hud.toast(`💡 Hints unlock when you are truly stuck — explore ~${Math.max(1, wait)}s more, or make 2 mistakes.`);
    sfx.click();
    return;
  }
  S.hintTierByRoom[room.id] = tier + 1;
  S.hintsUsed++;
  S.roomEnteredAt = performance.now(); // next tier needs fresh stuck time
  S.mistakesInRoom = 0;
  sfx.hint();
  panels.lorePanel(`💡 HINT · ${room.name} · TIER ${tier + 1}/3`,
    HINTS[room.id][tier] + '<br><br><i>Each hint costs $1,000 of bonus at the debrief.</i>');
  addLog(`Used a tier-${tier + 1} hint in ${room.name}.`);
  refreshHintState();
  hud.refreshHud();
}
function lobbyHotspot(id) {
  const f = F();
  if (id === 'clock') {
    sfx.click();
    panels.lorePanel('🕰 THE STOPPED CLOCK',
      'The lobby clock froze at <b>11:47</b> — hour hand near XII, minute hand on <b>47</b>. ' +
      'Someone stopped it on purpose. A stopped clock is a message.');
    addNote('🕰 STOPPED CLOCK', 'Lobby clock frozen at 11:47. The minute — 47 — feels deliberate.');
  } else if (id === 'ledger') {
    sfx.paperFlip();
    panels.lorePanel('📒 GUEST LEDGER',
      'Last entry, shaking hand: <b>“E. Vane — 11:47 — DO NOT TRUST THE CLOCK.”</b><br><br>' +
      'The clock and the ledger agree. Four digits, hiding in plain sight.');
    if (!hasItem('ledger')) {
      addItem('ledger'); hud.renderInventory('ledger'); sfx.pickup();
      addNote('📒 GUEST LEDGER', 'E. Vane signed in at 11:47. “Trust the minute: 47.”');
    }
  } else if (id === 'poster') {
    sfx.click();
    panels.lorePanel('🔐 BANK POSTER',
      '“YOUR GOLD SLEEPS SAFE — behind <b>two keys</b> and one alarm. Since <b>1987</b>.”<br><br>' +
      'Two keys. So the vault will want a pair, turned together.');
    addNote('🔐 POSTER', 'Vault: two keys + one alarm. Bank founded 1987.');
  } else if (id === 'plant') {
    sfx.click();
    hud.toast('🌿 A very expensive palm. Nothing hidden in the fronds — this time.');
  } else if (id === 'drawer') {
    if (f.lobbySolved && !f.brassKey) takeBrassKey();
    else if (f.lobbySolved) hud.toast('The drawer is empty now. The brass key is yours.');
    else { sfx.error(); hud.toast('🔒 Locked. A 4-digit keypad guards this drawer — the code is somewhere in this room.'); }
  } else if (id === 'keypad1') {
    if (f.lobbySolved) { hud.toast('✓ Drawer already open.'); return; }
    sfx.click();
    panels.keypadPanel({
      title: '⌨ DRAWER KEYPAD',
      note: 'Four digits. The room itself is telling you the time…',
      onSubmit: entry => {
        if (entry === ANSWERS.lobbyKeypad) {
          panels.closeModal();
          f.lobbySolved = true;
          sfx.success(); sfx.drawerSlide();
          if (refs.keypadLamps.lobby) refs.keypadLamps.lobby.material = refs.keypadLamps.lobby.material.clone(),
            refs.keypadLamps.lobby.material.emissive.set(0x2aff5a);
          const z0 = refs.drawer.position.z;
          tween(0.9, k => { refs.drawer.position.z = z0 + k * 0.55; });
          addLog('Keypad accepted 1147. The desk drawer slid open.');
          hud.toast('✓ CLICK — drawer open! Take what is inside.', 4000);
          hud.setObjective('Take the brass key from the open drawer.');
          refreshHintState();
        } else {
          sfx.error();
          mistake(`Wrong keypad code (${entry || 'empty'}) in the lobby.`);
          hud.toast(`✗ ${entry || '····'} rejected — alarm +${DIFFICULTIES[S.difficulty].mistakeAlarm}%! The clock and ledger agree on four digits.`);
        }
      },
    });
  } else if (id === 'collect1') collect('collect1', 'A tray of gold coins');
}
function takeBrassKey() {
  F().brassKey = true;
  addItem('brassKey');
  hud.renderInventory('brassKey');
  sfx.pickup();
  hotspots.get('drawer').enabled = false;
  solveRoom(0, '🗝 BRASS KEY secured (A-1). The archive door unlocks →');
}
function archiveHotspot(id) {
  const f = F();
  if (id.startsWith('doc')) {
    const year = Number(id.slice(3));
    if (f.archiveSolved) { hud.toast(`📄 ${year} — already filed in order.`); return; }
    f.docsProgress = f.docsProgress || [];
    const expected = ANSWERS.documentYears[f.docsProgress.length];
    sfx.paperFlip();
    if (year === expected) {
      f.docsProgress.push(year);
      const stand = refs.docStands[year];
      if (stand) stand.userData.glowRing.material.opacity = 0.95;
      hud.toast(`📄 ${year} filed ✓ (${f.docsProgress.length}/4)${f.docsProgress.length < 4 ? ' — next oldest…' : ''}`);
      if (f.docsProgress.length === 4) {
        f.archiveSolved = true;
        sfx.success();
        addItem('cipherNote'); hud.renderInventory('cipherNote');
        addNote('🧾 CIPHER DECODED', 'GOLD · RED · GOLD · BLUE — the sensor light pattern. “The bank was founded 19—87.”');
        addLog('Documents ordered 1962→1971→1979→1987. Cipher read: GOLD RED GOLD BLUE.');
        hud.toast('🧾 Cipher decoded: GOLD · RED · GOLD · BLUE — the cabinet lock released!', 4600);
        hud.setObjective('Take the sensor card from the glass cabinet.');
        tween(1.0, k => { refs.cardCabinetDoor.rotation.y = -k * 1.9; });
      }
    } else {
      sfx.error();
      mistake(`Document ${year} filed out of order.`);
      f.docsProgress = [];
      Object.values(refs.docStands).forEach(s => { s.userData.glowRing.material.opacity = 0; });
      hud.toast(`✗ ${year} breaks the sequence — the cipher resets. Oldest first! Alarm rising.`);
    }
    refreshHintState();
  } else if (id === 'cipher') {
    sfx.click();
    panels.lorePanel('🧾 ARCHIVE CIPHER',
      'Four coloured cells, each stamped with a year: <b>1962 · 1971 · 1979 · 1987</b>.<br>' +
      '“Read in the order of years. Light remembers what paper forgets.”<br><br>' +
      'File the four documents on the table from oldest to newest.');
  } else if (id === 'cabinet2') {
    if (!f.archiveSolved) { sfx.error(); hud.toast('🔒 The cabinet lock wants the cipher solved first — order the documents.'); }
    else if (!f.sensorCard) {
      f.sensorCard = true;
      addItem('sensorCard'); hud.renderInventory('sensorCard');
      if (refs.sensorCardMesh) refs.sensorCardMesh.visible = false;
      hotspots.get('cabinet2').enabled = false;
      sfx.pickup();
      solveRoom(1, '💳 SENSOR CARD secured. The sensor hall door unlocks →');
    }
  } else if (id === 'shelfLore') {
    sfx.click();
    panels.lorePanel('📚 LEDGER SHELVES',
      'Forty years of other people’s money, bound in leather. One spine is newer than the rest: ' +
      '<b>1987</b> — the founding year, again. The bank loves that number.');
  } else if (id === 'collect2') collect('collect2', 'Gold bars');
}
function sensorHotspot(id) {
  const f = F();
  if (id === 'patternPanel') {
    if (f.patternDone) { hud.toast('✓ Pattern accepted — the mirror dial is live.'); return; }
    if (!hasItem('sensorCard')) { sfx.error(); hud.toast('💳 The panel wants a sensor card first.'); return; }
    sfx.click();
    panels.patternPanel({
      onSubmit: seq => {
        if (seq.join() === ANSWERS.lightPattern.join()) {
          panels.closeModal();
          f.patternDone = true;
          sfx.success();
          if (refs.keypadLamps.sensor) refs.keypadLamps.sensor.material = refs.keypadLamps.sensor.material.clone(),
            refs.keypadLamps.sensor.material.emissive.set(0x2aff5a);
          addLog('Light pattern GOLD RED GOLD BLUE accepted. Mirror dial live.');
          hud.toast('✓ Pattern accepted! Now turn the beam mirror dial until the beam aligns.', 4400);
          hud.setObjective('Turn the mirror dial (click it) — align the beam to kill the lasers.');
        } else {
          sfx.laserTrip();
          mistake('Wrong light pattern — lasers flared.');
          hud.toast('✗ Pattern rejected — lasers flare, alarm rising! Recall the cipher colours.');
        }
        refreshHintState();
      },
    });
  } else if (id === 'mirror') {
    if (f.sensorSolved) { hud.toast('✓ Beam aligned. The grid is dark.'); return; }
    if (!f.patternDone) {
      sfx.error();
      hud.toast('🪞 The mirror dial is dead — feed the light-pattern panel first.');
      return;
    }
    f.mirrorSteps = (f.mirrorSteps || 0) + 1;
    sfx.dialRatchet();
    const target = f.mirrorSteps * 0.42;
    const m0 = refs.mirror.rotation.y;
    tween(0.45, k => { refs.mirror.rotation.y = m0 + (target - m0) * k; });
    if (f.mirrorSteps >= ANSWERS.mirrorSteps) {
      f.sensorSolved = true;
      sfx.laserOff(); sfx.success();
      refs.lasers.forEach((beam, i) => {
        tween(0.5 + i * 0.12, k => {
          beam.userData.beam.material.opacity = 0.75 * (1 - k);
          beam.userData.glow.material.opacity = 0.16 * (1 - k);
        }, () => { beam.visible = false; });
      });
      if (refs.beamAligned) refs.beamAligned.visible = true;
      tween(1.0, k => { refs.crankCabinetDoor.rotation.y = -k * 1.9; });
      addLog('Mirror aligned on the third click. Laser grid dead.');
      hud.toast('🪞 Beam aligned — LASERS DEAD. The steel cabinet released!', 4400);
      hud.setObjective('Take the crank handle from the steel cabinet.');
    } else {
      hud.toast(`🪞 Mirror clicks… the beam creeps closer (${f.mirrorSteps}/${ANSWERS.mirrorSteps}).`);
    }
    refreshHintState();
  } else if (id === 'cabinet3') {
    if (!f.sensorSolved) {
      sfx.laserTrip();
      mistake('Reached through the live laser grid.');
      hud.toast('🔴 ZAP — the live grid guards the cabinet. Kill the lasers first! Alarm rising.');
    } else if (!f.crank) {
      f.crank = true;
      addItem('crank'); hud.renderInventory('crank');
      if (refs.crankMesh) refs.crankMesh.visible = false;
      hotspots.get('cabinet3').enabled = false;
      sfx.pickup();
      solveRoom(2, '⚙ CRANK HANDLE secured. The combination room unlocks →');
    }
  } else if (id === 'laserLore') {
    sfx.click();
    panels.lorePanel('🔴 LASER GRID',
      'Six emitters, one receiver, zero mercy. The grid answers to two things: ' +
      'the <b>light-pattern panel</b> and the <b>beam mirror</b>. In that order.');
  } else if (id === 'collect3') collect('collect3', 'A dropped coin pile');
}
function dialsHotspot(id) {
  const f = F();
  if (id === 'dialSafe') {
    if (f.dialsSolved) { hud.toast('✓ Safe open — take the steel key.'); return; }
    if (!hasItem('crank')) { sfx.error(); hud.toast('⚙ The dials are seized — they need the crank handle from the sensor hall.'); return; }
    sfx.click();
    f.dialValues = f.dialValues || [0, 0, 0];
    panels.dialPanel({
      values: f.dialValues,
      onChange: vals => {
        vals.forEach((v, i) => {
          if (refs.dialWheels[i]) refs.dialWheels[i].rotation.z = -v * Math.PI / 50;
        });
      },
      onSubmit: vals => {
        if (vals.join() === ANSWERS.dialCombination.join()) {
          panels.closeModal();
          f.dialsSolved = true;
          sfx.heavyClunk(); sfx.success();
          if (refs.steelKeyMesh) refs.steelKeyMesh.visible = true;
          hotspots.get('steelKeyPickup').enabled = true;
          hotspots.get('dialSafe').enabled = false;
          addLog('Dials 47-19-87. The safe swung open.');
          hud.toast('🔓 47 · 19 · 87 — the safe swings open! The steel key glints inside.', 4400);
          hud.setObjective('Take the steel key from the open safe.');
        } else {
          sfx.error();
          mistake(`Wrong dial combination (${vals.join('-')}).`);
          hud.toast('✗ The safe rejects it with a clang — alarm rising. Your notes hold all three numbers.');
        }
        refreshHintState();
      },
    });
  } else if (id === 'steelKeyPickup') {
    if (!f.dialsSolved || f.steelKey) return;
    f.steelKey = true;
    addItem('steelKey'); hud.renderInventory('steelKey');
    if (refs.steelKeyMesh) refs.steelKeyMesh.visible = false;
    hotspots.get('steelKeyPickup').enabled = false;
    sfx.pickup();
    solveRoom(3, '🔑 STEEL KEY secured (A-2). Both keys in hand — the vault awaits →');
  } else if (id === 'clueBoard') {
    sfx.paperFlip();
    panels.lorePanel('📌 PINNED CLUE NOTES',
      'Three notes, three numbers, one handwriting:<br><br>' +
      '• “the minute it stopped: <b>47</b>”<br>' +
      '• “the year it began: <b>19</b>”<br>' +
      '• “the year it ends: <b>87</b>”<br><br>' +
      'Below, underlined twice: <b>47 · 19 · 87</b>.');
    addNote('📌 CLUE BOARD', '47 (stopped minute) · 19 · 87 (1987 split). The dial combination.');
  } else if (id === 'workbench') {
    sfx.click();
    panels.lorePanel('🛠 LOCKSMITH’S BENCH',
      'Picks, blanks and a vice still warm. Someone serviced this safe recently — ' +
      'and left the combination scattered across the bank for whoever pays attention.');
  } else if (id === 'collect4') collect('collect4', 'Diamonds on velvet');
}
function animateLever(pulled) {
  if (!refs.leverArm) return;
  const from = refs.leverArm.rotation.z;
  const to = pulled ? 0.55 : -0.55;
  tween(0.4, k => { refs.leverArm.rotation.z = from + (to - from) * k; });
}
function openVault() {
  const f = F();
  f.vaultOpen = true;
  f.leverUntil = 0;
  sfx.vaultOpen();
  const hinge = refs.vaultHinge;
  tween(2.6, k => {
    hinge.rotation.y = -1.85 * k;
    if (refs.goldLight) refs.goldLight.intensity = 60 * k;
  });
  if (refs.brassKeyMesh) refs.brassKeyMesh.visible = false;
  if (refs.steelKeyInLock) refs.steelKeyInLock.visible = false;
  ['brassLock', 'steelLock', 'lever', 'vaultDoor'].forEach(id => {
    if (hotspots.get(id)) hotspots.get(id).enabled = false;
  });
  ['lootSack', 'lootGold', 'lootDiamonds', 'collect5'].forEach(id => {
    if (!S.collectibleIds.has(id) && !F()['took_' + id]) hotspots.get(id).enabled = true;
  });
  if (refs.escapeSign) refs.escapeSign.emissiveIntensity = 1.6;
  addLog('Both keys turned together. THE VAULT IS OPEN.');
  hud.toast('🏆 THE VAULT SWINGS OPEN — golden light, money sacks, gold, diamonds. GRAB THE LOOT!', 5200);
  hud.setObjective('Grab the money sacks, gold bars and diamonds — then escape through the hatch →');
  hud.refreshHud();
}
function lootLeft() {
  const f = F();
  return ['lootSack', 'lootGold', 'lootDiamonds'].filter(id => !f['took_' + id]);
}
function vaultHotspot(id) {
  const f = F();
  if (id === 'vaultDoor') {
    sfx.heavyClunk();
    hud.toast(f.vaultOpen ? 'The great door stands open.' :
      '🚪 Two keyholes: brass (A-1) and steel (A-2). Both must turn in the same moment.');
  } else if (id === 'brassLock') {
    if (f.vaultOpen) return;
    if (!hasItem('brassKey')) { sfx.error(); hud.toast('🗝 You need the brass key from the lobby drawer.'); return; }
    if (f.brassInserted) { hud.toast('🗝 Brass key inserted. The lever can hold it turned.'); return; }
    f.brassInserted = true;
    if (refs.brassKeyMesh) refs.brassKeyMesh.visible = true;
    sfx.keyTurn();
    hud.toast('🗝 Brass key seated in A-1. Now the steel key — then the lever.');
    addLog('Brass key inserted.');
  } else if (id === 'steelLock') {
    if (f.vaultOpen) return;
    if (!hasItem('steelKey')) { sfx.error(); hud.toast('🔑 You need the steel key from the combination safe.'); return; }
    if (!f.steelInserted) {
      f.steelInserted = true;
      if (refs.steelKeyInLock) refs.steelKeyInLock.visible = true;
      sfx.keyTurn();
      hud.toast('🔑 Steel key seated in A-2. Pull the counterweight lever, then turn this key — fast!');
      addLog('Steel key inserted.');
      return;
    }
    // turning the steel key: only works inside the lever window
    if (f.leverUntil && performance.now() < f.leverUntil) {
      sfx.keyTurn();
      openVault();
    } else {
      sfx.error();
      mistake('Turned the steel key alone — the brass lock sprang back.');
      hud.toast('✗ It turns alone and springs back — the brass key must be held by the counterweight lever first!');
    }
    refreshHintState();
  } else if (id === 'lever') {
    if (f.vaultOpen) return;
    if (!f.brassInserted || !f.steelInserted) {
      sfx.error();
      hud.toast('⚖ The lever holds a turned key — insert BOTH keys first (brass A-1, steel A-2).');
      return;
    }
    sfx.leverPull();
    animateLever(true);
    f.leverUntil = performance.now() + ANSWERS.leverWindowSeconds * 1000;
    addLog('Counterweight lever pulled — 8-second window.');
    panels.leverPanel({
      seconds: ANSWERS.leverWindowSeconds,
      onExpire: () => { /* updatePuzzles handles the fall-back + toast */ },
    });
  } else if (id === 'overrideKeypad') {
    sfx.click();
    panels.keypadPanel({
      title: '🚨 ALARM-OVERRIDE KEYPAD',
      note: 'Maintenance override: the bank’s founding year freezes the alarm for 30 seconds.',
      onSubmit: entry => {
        if (entry === ANSWERS.alarmOverride) {
          panels.closeModal();
          S.alarmFrozenUntil = performance.now() + 30000;
          sfx.success();
          if (refs.keypadLamps.vault) refs.keypadLamps.vault.material = refs.keypadLamps.vault.material.clone(),
            refs.keypadLamps.vault.material.emissive.set(0x2aff5a);
          addLog('Alarm override 1987 accepted — alarm frozen 30s.');
          hud.toast('🧊 Override accepted — alarm frozen for 30 seconds. Move!');
          hud.refreshHud();
        } else {
          sfx.error();
          mistake('Wrong override code at the vault.');
          hud.toast('✗ Override rejected — alarm rising. The founding year is on every plaque…');
        }
      },
    });
  } else if (id === 'clueNote') {
    sfx.paperFlip();
    panels.lorePanel('📌 PINNED NOTE',
      '“<b>Two keys, one moment.</b> Weight the first — turn the second fast.”<br><br>' +
      'Below: <b>47 · 19 · 87</b>. E. Vane was here before you.');
  } else if (id === 'lootSack' || id === 'lootGold' || id === 'lootDiamonds') {
    if (!f.vaultOpen || f['took_' + id]) return;
    f['took_' + id] = true;
    const values = { lootSack: LOOT_VALUES.moneySack, lootGold: LOOT_VALUES.goldBars, lootDiamonds: LOOT_VALUES.diamonds };
    const names = { lootSack: '💰 Money sacks', lootGold: '🟨 Gold bars', lootDiamonds: '💎 Diamonds' };
    S.loot += values[id];
    hotspots.get(id).enabled = false;
    sfx.coin(); sfx.pickup();
    if (id === 'lootSack' && !hasItem('lootSack')) { addItem('lootSack'); hud.renderInventory('lootSack'); }
    const left = lootLeft();
    hud.toast(`${names[id]} secured (+${fmtMoney(values[id])})! ${left.length ? left.length + ' loot pile(s) still inside.' : 'Vault emptied — ESCAPE through the hatch!'}`, 4200);
    addLog(`${names[id]} taken. Loot now ${fmtMoney(S.loot)}.`);
    if (!left.length) hud.setObjective('Vault emptied! Escape through the glowing hatch →');
    hud.refreshHud();
  } else if (id === 'collect5') {
    if (!f.vaultOpen) return;
    collect('collect5', 'The bond case');
  } else if (id === 'escapeDoor') {
    if (!f.vaultOpen) { sfx.error(); hud.toast('🔒 The escape hatch is sealed until the vault is open.'); return; }
    const left = lootLeft();
    if (left.length) {
      sfx.click();
      hud.toast(`💰 The Broker wants it ALL — ${left.length} loot pile(s) still in the vault!`);
      return;
    }
    sfx.doorCreak();
    ctx.victory();
  }
}
const ROOM_SOLVED = [
  () => F().brassKey, () => F().sensorCard, () => F().crank, () => F().steelKey, () => F().vaultOpen,
];
export function handleHotspot(id) {
  if (S.screen !== 'playing' && !S.shotMode) return;
  const hs = hotspots.get(id);
  if (!hs) return;
  if (id.startsWith('door')) {
    const room = hs.room;
    if (ROOM_SOLVED[room]()) {
      sfx.doorCreak();
      ctx.goToRoom(room + 1);
    } else {
      sfx.error();
      hud.toast(`🔒 Locked. ${ROOMS[room].objective}`);
    }
    return;
  }
  [lobbyHotspot, archiveHotspot, sensorHotspot, dialsHotspot, vaultHotspot][hs.room](id);
  hud.refreshHud();
}
