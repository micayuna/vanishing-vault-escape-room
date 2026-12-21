// VANISHING VAULT — run state: one object every system reads and writes.
// Holds progress flags for the puzzle chain, inventory, alarm/timer,

import { DIFFICULTIES } from './config.js';

export const S = {
  screen: 'menu',            // menu | playing | paused | over | victory
  difficulty: 'normal',
  quality: 'high',
  sound: true,
  roomIndex: 0,              // 0..4
  timeLeft: 600,
  alarm: 0,                  // 0..100 — at 100 the run fails
  alarmFrozenUntil: 0,       // performance.now() ms, from the override keypad
  loot: 0,
  inventory: [],             // item ids, max 6 slots
  collectibles: 0,
  collectibleIds: new Set(),
  mistakes: 0,
  hintsUsed: 0,
  hintTierByRoom: {},        // roomId -> tiers already revealed
  roomEnteredAt: 0,          // performance.now() ms
  mistakesInRoom: 0,
  flags: {},                 // puzzle-chain progress flags
  notes: [],                 // {title, body} documents tab
  log: [],                   // strings, log tab
  startedAt: 0,
  shotMode: null,            // ?shot=cover|lobby|... deterministic render states
};

export function resetRun(difficulty) {
  const d = DIFFICULTIES[difficulty] || DIFFICULTIES.normal;
  S.difficulty = difficulty;
  S.screen = 'playing';
  S.roomIndex = 0;
  S.timeLeft = d.seconds;
  S.alarm = 0;
  S.alarmFrozenUntil = 0;
  S.loot = 0;
  S.inventory = [];
  S.collectibles = 0;
  S.collectibleIds = new Set();
  S.mistakes = 0;
  S.hintsUsed = 0;
  S.hintTierByRoom = {};
  S.roomEnteredAt = performance.now();
  S.mistakesInRoom = 0;
  S.flags = {};
  S.notes = [{
    title: '📜 THE BROKER’S CONTRACT',
    body: '“Aurelian Bank, Ravenport. Five rooms between you and the vault. ' +
      'Target haul $75,000. Side contracts on the Bounty Board pay extra. ' +
      'If the alarm hits 100%, I never knew you.” — The Broker, 1987',
  }];
  S.log = ['Contract accepted. The lobby clock is already lying to someone.'];
  S.startedAt = performance.now();
}

export function addItem(id) {
  if (!S.inventory.includes(id) && S.inventory.length < 6) S.inventory.push(id);
}
export function hasItem(id) { return S.inventory.includes(id); }
export function addNote(title, body) {
  if (!S.notes.some(n => n.title === title)) S.notes.push({ title, body });
}
export function addLog(line) { S.log.push(line); }

export function loadBest() {
  try { return JSON.parse(localStorage.getItem('vanishingVaultBest') || 'null'); }
  catch { return null; }
}
export function saveBest(total, rank) {
  const prev = loadBest();
  if (!prev || total > prev.total) {
    try { localStorage.setItem('vanishingVaultBest', JSON.stringify({ total, rank })); } catch {}
    return true;
  }
  return false;
}
