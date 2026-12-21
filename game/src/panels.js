// VANISHING VAULT — interactive panels: 4-digit keypad, three brass dials,
// light-pattern pad, notes (documents / map / log tabs), the Bounty Board

import { S } from './state.js';
import { ROOMS, ITEMS, CONTRACTS, fmtMoney } from './config.js';
import { sfx } from './audio.js';

const $ = id => document.getElementById(id);
let modalOpen = false;
export const isModalOpen = () => modalOpen;

export function openModal(title, buildBody, side = false) {
  $('modalTitle').textContent = title;
  const body = $('modalBody');
  body.innerHTML = '';
  buildBody(body);
  const wrap = $('modalWrap');
  wrap.classList.remove('hidden');
  wrap.style.justifyContent = side ? 'flex-end' : 'center';
  wrap.style.paddingRight = side ? '3.5vw' : '0';
  modalOpen = true;
}
export function closeModal() {
  $('modalWrap').classList.add('hidden');
  modalOpen = false;
}
$('modalClose').onclick = () => { sfx.click(); closeModal(); };
$('modalWrap').addEventListener('pointerdown', e => {
  if (e.target === $('modalWrap')) closeModal();
});

function el(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
}
export function keypadPanel({ title, note, length = 4, onSubmit, preset = '' }) {
  openModal(title, body => {
    body.appendChild(el('div', 'modalNote', note));
    let entry = preset;
    const disp = el('div', 'keyDisplay');
    disp.dataset.testid = 'keypad-display';
    const draw = () => { disp.textContent = (entry + '----').slice(0, length); };
    draw();
    body.appendChild(disp);
    const grid = el('div', 'keyGrid');
    const press = k => {
      if (k === 'C') { entry = ''; sfx.click(); }
      else if (k === '⌫') { entry = entry.slice(0, -1); sfx.click(); }
      else if (entry.length < length) { entry += k; sfx.keyBeep(Number(k)); }
      draw();
    };
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].forEach(k => {
      const b = el('button', 'keyBtn' + (isNaN(k) ? ' fn' : ''), k);
      b.dataset.testid = 'key-' + k;
      b.onclick = () => press(k);
      grid.appendChild(b);
    });
    body.appendChild(grid);
    const enter = el('button', 'keyBtn enter', '⏎ &nbsp;ENTER CODE');
    enter.style.cssText = 'width:100%;margin-top:9px;padding:14px 0';
    enter.dataset.testid = 'key-enter';
    enter.onclick = () => onSubmit(entry);
    body.appendChild(enter);
  }, true);
}
export function dialPanel({ values, onChange, onSubmit }) {
  openModal('🔐 THREE-DIAL SAFE', body => {
    body.appendChild(el('div', 'modalNote',
      'Three dials, three numbers from your journey. Turn each wheel with − / +, then pull the handle.'));
    const row = el('div', 'dialRow');
    const labels = ['DIAL I · THE MINUTE', 'DIAL II · THE YEAR', 'DIAL III · THE YEAR'];
    values.forEach((v, i) => {
      const unit = el('div', 'dialUnit');
      const wheel = el('div', 'dialWheel',
        `<div class="dialTick"></div><div class="dialNum" data-testid="dial-num-${i}">${String(v).padStart(2, '0')}</div>`);
      unit.appendChild(wheel);
      const btns = el('div', 'dialBtns');
      const minus = el('button', 'dialBtn', '−'); minus.dataset.testid = `dial-${i}-minus`;
      const plus = el('button', 'dialBtn', '+'); plus.dataset.testid = `dial-${i}-plus`;
      const step = d => {
        values[i] = (values[i] + d + 100) % 100;
        wheel.querySelector('.dialNum').textContent = String(values[i]).padStart(2, '0');
        wheel.style.transform = `rotate(${values[i] * 3.6}deg)`;
        sfx.dialRatchet();
        onChange(values);
      };
      minus.onclick = () => step(-1);
      plus.onclick = () => step(1);
      btns.append(minus, plus);
      unit.appendChild(btns);
      unit.appendChild(el('div', 'dialLabel', labels[i]));
      row.appendChild(unit);
    });
    body.appendChild(row);
    const pull = el('button', 'bigAction', '⚙ &nbsp;PULL THE HANDLE');
    pull.dataset.testid = 'dial-submit';
    pull.onclick = () => onSubmit(values);
    body.appendChild(pull);
  }, true);
}
export function patternPanel({ onSubmit, preset = [] }) {
  openModal('🔴 LIGHT-PATTERN PANEL', body => {
    body.appendChild(el('div', 'modalNote',
      'The archive cipher spoke in colours. Replay the four-light pattern exactly.'));
    let seq = [...preset];
    const seqEl = el('div', 'patSeq');
    seqEl.dataset.testid = 'pattern-seq';
    const draw = () => {
      seqEl.textContent = seq.length ? seq.join(' · ') : '— — — —';
    };
    draw();
    body.appendChild(seqEl);
    const row = el('div', 'patternRow');
    const colors = [['GOLD', '#c9962e'], ['RED', '#b02a18'], ['BLUE', '#2456a8'], ['GREEN', '#2a7a3a']];
    colors.forEach(([name, bg]) => {
      const b = el('button', 'patBtn', name);
      b.style.background = `radial-gradient(circle at 38% 30%, ${bg}dd, ${bg})`;
      b.dataset.testid = 'pat-' + name;
      b.onclick = () => {
        if (seq.length < 4) { seq.push(name); sfx.keyBeep(name.length); draw(); }
      };
      row.appendChild(b);
    });
    body.appendChild(row);
    const clear = el('button', 'keyBtn fn', 'CLEAR');
    clear.style.cssText = 'width:100%;padding:11px 0';
    clear.dataset.testid = 'pat-clear';
    clear.onclick = () => { seq = []; sfx.click(); draw(); };
    body.appendChild(clear);
    const send = el('button', 'bigAction', '📡 &nbsp;SEND PATTERN');
    send.dataset.testid = 'pat-submit';
    send.onclick = () => onSubmit(seq);
    body.appendChild(send);
  }, true);
}
export function notesPanel() {
  openModal('🗒 FIELD NOTES', body => {
    const tabs = el('div', 'tabRow');
    const content = el('div');
    const show = tab => {
      [...tabs.children].forEach(b => b.classList.toggle('sel', b.dataset.tab === tab));
      content.innerHTML = '';
      if (tab === 'docs') {
        S.notes.forEach(n => content.appendChild(
          el('div', 'noteLine', `<b>${n.title}</b><br>${n.body}`)));
      } else if (tab === 'map') {
        ROOMS.forEach((r, i) => {
          const state = i < S.roomIndex ? 'done' : i === S.roomIndex ? 'now' : 'locked';
          const mark = i < S.roomIndex ? '✓ CLEARED' : i === S.roomIndex ? '● YOU ARE HERE' : '🔒 LOCKED';
          content.appendChild(el('div', 'mapRow ' + state,
            `<span style="flex:1"><b>${r.n}. ${r.name}</b></span><span>${mark}</span>`));
        });
        content.appendChild(el('div', 'modalNote',
          'Clue chain: clock & ledger → documents & cipher → light pattern & mirror → three dials → two keys.'));
      } else {
        [...S.log].reverse().forEach(line =>
          content.appendChild(el('div', 'noteLine', line)));
      }
    };
    [['docs', '📄 DOCUMENTS'], ['map', '🗺 MAP'], ['log', '✒ LOG']].forEach(([tab, label]) => {
      const b = el('button', 'tabBtn', label);
      b.dataset.tab = tab; b.dataset.testid = 'notes-' + tab;
      b.onclick = () => { sfx.paperFlip(); show(tab); };
      tabs.appendChild(b);
    });
    body.append(tabs, content);
    show('docs');
  });
}
export function bountyPanel() {
  openModal('🎯 BOUNTY BOARD', body => {
    body.appendChild(el('div', 'modalNote',
      'The Broker pays bonuses for style. Contracts settle at the debrief — watch them live here.'));
    CONTRACTS.forEach(c => {
      const ok = c.test(S);
      const div = el('div', 'contract' + (ok ? '' : ' failed'),
        `<div class="cHead"><b>${c.name}</b><span class="cPay">+${fmtMoney(c.pay)}</span></div>` +
        `<div class="cDesc">${c.desc}</div>` +
        `<div class="cState">${ok ? '✓ ON TRACK — bonus secured if you escape' : '✗ BROKEN — bonus lost'}</div>`);
      body.appendChild(div);
    });
    body.appendChild(el('div', 'noteLine',
      `<b>Side valuables:</b> ${S.collectibles}/5 pocketed &nbsp;·&nbsp; <b>Mistakes:</b> ${S.mistakes} &nbsp;·&nbsp; <b>Hints:</b> ${S.hintsUsed}`));
  });
}
export function examinePanel(itemId) {
  const item = ITEMS[itemId];
  openModal(item.name, body => {
    body.appendChild(el('div', 'examineIco', item.icon));
    body.appendChild(el('div', 'modalNote', item.desc));
  });
}
export function lorePanel(title, bodyHtml) {
  openModal(title, body => body.appendChild(el('div', 'modalNote', bodyHtml)));
}
export function leverPanel({ seconds, onExpire }) {
  openModal('⚖ COUNTERWEIGHT LEVER', body => {
    body.appendChild(el('div', 'modalNote',
      `The weight holds the <b>brass key</b> turned. You have <b>${seconds} seconds</b> to close this and turn the <b>steel key</b> in its lock!`));
    const wrap = el('div', 'leverWrap');
    const track = el('div', 'leverTrack');
    const knob = el('div', 'leverKnob');
    knob.style.top = '96px';
    track.appendChild(knob);
    wrap.appendChild(track);
    const bar = el('div', 'windowBar');
    const fill = el('div', 'windowFill');
    fill.dataset.testid = 'lever-window';
    bar.appendChild(fill);
    wrap.appendChild(bar);
    const go = el('button', 'bigAction', '🔑 &nbsp;NOW — TURN THE STEEL KEY!');
    go.dataset.testid = 'lever-go';
    go.onclick = () => closeModal();
    wrap.appendChild(go);
    body.appendChild(wrap);
    const t0 = performance.now();
    const tick = () => {
      if (!modalOpen) return;
      const left = 1 - (performance.now() - t0) / (seconds * 1000);
      fill.style.width = Math.max(0, left * 100) + '%';
      if (left <= 0) { closeModal(); onExpire(); return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}
