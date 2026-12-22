// VANISHING VAULT — HUD plates, inventory, prompt, objective, toasts.

import { S } from './state.js';
import { ROOMS, ITEMS, BOUNTY_TARGET, fmtMoney, fmtTime, rankForTotal } from './config.js';

const $ = id => document.getElementById(id);
let toastTimer = null;
let examineHandler = null;
export function onExamineItem(fn) { examineHandler = fn; }

// projected total = loot + time bonus + stealth bonus (contracts settle at debrief)
export function projectedTotal() {
  return Math.max(0, S.loot + Math.floor(S.timeLeft) * 10 + Math.round((100 - S.alarm) * 50) - S.hintsUsed * 1000);
}

export function refreshHud() {
  $('timerValue').textContent = fmtTime(S.timeLeft);
  $('timerValue').classList.toggle('low', S.timeLeft < 60);
  const frozen = performance.now() < S.alarmFrozenUntil;
  $('alarmFill').style.width = Math.min(100, S.alarm).toFixed(1) + '%';
  $('alarmPct').textContent = frozen
    ? `${Math.round(S.alarm)}% — OVERRIDE ACTIVE, alarm frozen`
    : `${Math.round(S.alarm)}% — ${S.alarm < 25 ? 'undetected' : S.alarm < 55 ? 'sensors stirring' : S.alarm < 80 ? 'guards alerted!' : 'SIRENS IMMINENT!'}`;
  $('alarmState').textContent = frozen ? '· frozen' : S.alarm < 25 ? '· quiet' : S.alarm < 55 ? '· stirring' : '· HOT';
  $('alarmState').style.color = S.alarm < 55 ? '#9fd89f' : '#ff9a7a';
  $('lootValue').textContent = fmtMoney(S.loot);
  $('bountyTarget').textContent = S.loot >= BOUNTY_TARGET
    ? `Bounty target ${fmtMoney(BOUNTY_TARGET)} — BEATEN ✓`
    : `Bounty target ${fmtMoney(BOUNTY_TARGET)}`;
  $('rankLine').textContent = 'RANK: ' + rankForTotal(projectedTotal());
  const room = ROOMS[S.roomIndex];
  $('roomBanner').textContent = room.banner;
  document.querySelectorAll('#roomTrack .pip').forEach((p, i) => {
    p.className = 'pip ' + (i < S.roomIndex ? 'done' : i === S.roomIndex ? 'now' : 'lock');
    p.firstChild.textContent = i < S.roomIndex ? '✓' : i === S.roomIndex ? '🔑' : '🔒';
  });
}

export function renderInventory(freshId = null) {
  const wrap = $('inventorySlots');
  wrap.innerHTML = '';
  for (let i = 0; i < 6; i++) {
    const id = S.inventory[i];
    const btn = document.createElement('button');
    btn.className = 'slot' + (id ? '' : ' empty') + (id === freshId ? ' fresh' : '');
    if (id) {
      btn.dataset.testid = 'inv-' + id;
      btn.innerHTML = `<span class="ico">${ITEMS[id].icon}</span><span class="nm">${ITEMS[id].name}</span>`;
      btn.title = 'Examine ' + ITEMS[id].name;
      btn.onclick = () => examineHandler && examineHandler(id);
    } else {
      btn.innerHTML = `<span class="ico" style="opacity:.35">·</span><span class="nm">EMPTY SLOT</span>`;
    }
    wrap.appendChild(btn);
  }
}

export function setPrompt(label) {
  const bar = $('promptBar');
  if (!label) { bar.classList.add('hidden'); return; }
  $('promptText').textContent = label;
  bar.classList.remove('hidden');
}
export function setHoverLabel(label, x, y) {
  const el = $('hoverLabel');
  if (!label) { el.classList.add('hidden'); return; }
  el.textContent = label;
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  el.classList.remove('hidden');
}
export function setObjective(text) {
  const bar = $('objectiveBar');
  if (!text) { bar.classList.add('hidden'); return; }
  $('objectiveText').textContent = text;
  bar.classList.remove('hidden');
}
export function toast(msg, ms = 3400) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), ms);
}
export function flashAlarm() {
  const el = $('alarmFlash');
  el.style.opacity = '1';
  setTimeout(() => { el.style.opacity = '0'; }, 260);
}
export function refreshHintButton(available, tier, maxTier) {
  const btn = $('btnHint'), sub = $('hintSub');
  btn.classList.toggle('ready', available);
  btn.classList.toggle('locked', !available);
  sub.textContent = tier >= maxTier
    ? 'all hints revealed'
    : available ? `tier ${tier + 1}/${maxTier} ready — costs bonus`
    : 'locked — explore first';
}
export function showBestLine(best) {
  $('bestLine').textContent = best
    ? `Best haul: ${fmtMoney(best.total)} · ${best.rank}`
    : 'Best haul: — no escape yet';
}
