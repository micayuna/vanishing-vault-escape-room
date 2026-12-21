// VANISHING VAULT — all game data in one place: the five rooms, the chained
// puzzle answers, three-tier hints, bounty contracts, achievements, ranks

export const GAME_TITLE = 'VANISHING VAULT: Bounty Heist';
export const BOUNTY_TARGET = 75000;

export const DIFFICULTIES = {
  easy:   { label: 'EASY',   seconds: 840, alarmPerSecond: 0.045, mistakeAlarm: 6,  hintAfterSec: 15, lootBonus: 0 },
  normal: { label: 'NORMAL', seconds: 600, alarmPerSecond: 0.075, mistakeAlarm: 9,  hintAfterSec: 30, lootBonus: 0 },
  hard:   { label: 'HARD',   seconds: 420, alarmPerSecond: 0.115, mistakeAlarm: 13, hintAfterSec: 45, lootBonus: 0.25 },
};

export const ROOMS = [
  { id: 'lobby',   n: 1, name: 'BANK LOBBY',        banner: 'ROOM 1/5 · BANK LOBBY · BANK AURELIAN 1987',
    objective: 'Find the drawer keypad code — the room tells the time.' },
  { id: 'archive', n: 2, name: 'THE ARCHIVE',       banner: 'ROOM 2/5 · THE ARCHIVE · LEDGERS & CIPHER',
    objective: 'Order the four dated documents. The cipher hides a colour pattern.' },
  { id: 'sensor',  n: 3, name: 'SENSOR HALL',       banner: 'ROOM 3/5 · SENSOR HALL · LASER GRID LIVE',
    objective: 'Feed the pattern, then align the mirror.' },
  { id: 'dials',   n: 4, name: 'COMBINATION ROOM',  banner: 'ROOM 4/5 · COMBINATION ROOM · THREE BRASS DIALS',
    objective: 'Three dials. Three numbers you already carry.' },
  { id: 'vault',   n: 5, name: 'THE MAIN VAULT',    banner: 'ROOM 5/5 · THE MAIN VAULT · TWO KEYS, ONE MOMENT',
    objective: 'Both keys in. Weight the first, turn the second before it slips.' },
];

// The chained answers. Each is discoverable inside its own room:
// 11:47 stopped clock + guest ledger -> keypad; document years -> cipher
// colours; colours -> sensor panel; 47 (clock minutes) + 19/87 (1987) -> dials.
export const ANSWERS = {
  lobbyKeypad: '1147',
  documentYears: [1962, 1971, 1979, 1987],
  lightPattern: ['GOLD', 'RED', 'GOLD', 'BLUE'],
  mirrorSteps: 3,               // mirror dial clicks needed to align the beam
  dialCombination: [47, 19, 87],
  alarmOverride: '1987',        // optional vault keypad: freezes alarm 30 s
  leverWindowSeconds: 8,        // two-key simultaneity window (solo adaptation)
};

export const ITEMS = {
  brassKey:   { icon: '🗝️', name: 'BRASS KEY',    desc: 'A heavy brass key from the lobby drawer. The bow is stamped “A-1”. One of the vault’s two keys.' },
  ledger:     { icon: '📒', name: 'GUEST LEDGER', desc: 'Last entry, in a shaking hand: “E. Vane — 11:47 — do not trust the clock, trust the minute: 47.”' },
  sensorCard: { icon: '💳', name: 'SENSOR CARD',  desc: 'Archive-issued access card. The stripe is warm; the sensor panel will want this.' },
  cipherNote: { icon: '🧾', name: 'CIPHER NOTE',  desc: 'Decoded from the archive cipher: GOLD · RED · GOLD · BLUE — and below, “the bank was founded 19—87”.' },
  crank:      { icon: '⚙️', name: 'CRANK HANDLE', desc: 'A steel crank from the sensor hall cabinet. It fits the combination-room machinery.' },
  steelKey:   { icon: '🔑', name: 'STEEL KEY',    desc: 'Cold steel, stamped “A-2”. The vault’s second key. Both keys must turn together.' },
  lootSack:   { icon: '💰', name: 'MONEY SACK',   desc: 'Burlap, banknotes and a very satisfying weight. The Broker pays per dollar.' },
};

export const HINTS = {
  lobby: [
    'Something in this room stopped at the exact moment that matters.',
    'The wall clock and the guest ledger agree with each other. Four digits.',
    'The clock stopped at 11:47 and the ledger repeats it. Keypad code: 1147.',
  ],
  archive: [
    'Four documents, four years. Oldest first — the cipher only reads in order.',
    'Click the documents from the earliest year to the latest: sixties, seventies, eighties.',
    'Order: 1962 → 1971 → 1979 → 1987. The cipher then reads GOLD · RED · GOLD · BLUE.',
  ],
  sensor: [
    'The archive cipher was not about words. It was about light.',
    'Enter the colour pattern on the panel first; the mirror dial wakes up after.',
    'Pattern GOLD · RED · GOLD · BLUE, then turn the mirror dial 3 clicks until the beam turns green.',
  ],
  dials: [
    'Every number you need is already in your notes. Three numbers, three dials.',
    'The clock gave you the first. The founding year of the bank gives the other two.',
    'Dial 47 (the stopped minute), then 19, then 87 (1987, split in two).',
  ],
  vault: [
    'One pair of hands, two keys — so borrow a third hand made of iron.',
    'Insert both keys. Pull the counterweight lever, then turn the steel key fast.',
    'Brass key + steel key in, pull the lever, click the steel key within 8 seconds. Override keypad: 1987.',
  ],
};

export const CONTRACTS = [
  { id: 'ghost',     name: '👻 GHOST',        pay: 8000, desc: 'Empty the vault with the alarm under 40%.',
    test: s => s.alarm < 40 },
  { id: 'collector', name: '💎 COLLECTOR',    pay: 6000, desc: 'Pocket all 5 side valuables hidden across the rooms.',
    test: s => s.collectibles >= 5 },
  { id: 'speed',     name: '⏱ SPEED RUNNER', pay: 7000, desc: 'Finish with at least 3:00 left on the clock.',
    test: s => s.timeLeft >= 180 },
  { id: 'nohint',    name: '🧠 NO HELP',      pay: 5000, desc: 'Never spend a hint. The Broker respects pride.',
    test: s => s.hintsUsed === 0 },
  { id: 'clean',     name: '🧤 CLEAN HANDS',  pay: 5000, desc: 'No wrong codes, no tripped lasers. Zero mistakes.',
    test: s => s.mistakes === 0 },
];

export const ACHIEVEMENTS = [
  { id: 'noTrace',   name: '🏅 NO TRACE',       desc: 'Alarm under 25% at escape',      test: s => s.alarm < 25 },
  { id: 'lastSecond',name: '🏅 LAST SECOND',    desc: 'Escape with under 30s left',     test: s => s.timeLeft < 30 },
  { id: 'coldHands', name: '🏅 COLD HANDS',     desc: 'Zero mistakes, whole run',       test: s => s.mistakes === 0 },
  { id: 'collector', name: '🏅 COLLECTOR',      desc: 'All 5 side valuables pocketed',  test: s => s.collectibles >= 5 },
  { id: 'shadow',    name: '🏅 THE SHADOW',     desc: 'No hints used, whole run',       test: s => s.hintsUsed === 0 },
];

export const RANKS = [
  { min: 0,     name: 'ROOKIE HUNTER' },
  { min: 15000, name: 'PRO HUNTER' },
  { min: 32000, name: 'VETERAN HUNTER' },
  { min: 50000, name: 'MASTER HUNTER' },
  { min: 80000, name: 'LEGEND HUNTER' },
];
export function rankForTotal(total) {
  let r = RANKS[0];
  for (const x of RANKS) if (total >= x.min) r = x;
  return r.name;
}

export const LOOT_VALUES = {
  sideValuable: 2500,   // each hidden collectible
  moneySack: 26000, goldBars: 24000, diamonds: 18000, bondCase: 12000,
};
export const fmtMoney = v => '$' + Math.round(v).toLocaleString('en-US');
export const fmtTime = sec => {
  sec = Math.max(0, Math.ceil(sec));
  return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
};
