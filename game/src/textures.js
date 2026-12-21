// VANISHING VAULT — procedural canvas textures (no external images, fully
// offline): marble checker floor, wood grain, stone-block walls, the stopped

import * as THREE from 'three';

function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
const rnd = (a, b) => a + Math.random() * (b - a);

export function marbleCheckerTexture() {
  return canvasTex(512, 512, (g, w, h) => {
    const s = w / 2;
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
      const dark = (x + y) % 2 === 0;
      g.fillStyle = dark ? '#453b2f' : '#c9b995';
      g.fillRect(x * s, y * s, s, s);
      for (let i = 0; i < 26; i++) { // marble veins
        g.strokeStyle = dark ? 'rgba(210,190,150,0.16)' : 'rgba(90,80,65,0.20)';
        g.lineWidth = rnd(0.6, 2.2); g.beginPath();
        let px = x * s + rnd(0, s), py = y * s + rnd(0, s);
        g.moveTo(px, py);
        for (let k = 0; k < 4; k++) { px += rnd(-70, 70); py += rnd(-70, 70); g.lineTo(px, py); }
        g.stroke();
      }
      g.strokeStyle = 'rgba(20,14,8,0.85)'; g.lineWidth = 5;
      g.strokeRect(x * s + 2, y * s + 2, s - 4, s - 4);
    }
  }, [7, 4]);
}

export function woodTexture(base = '#5a3d22', dark = '#3c2812') {
  return canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      g.strokeStyle = `rgba(${dark === '#3c2812' ? '40,24,10' : '20,14,8'},${rnd(0.12, 0.4)})`;
      g.lineWidth = rnd(0.7, 3); g.beginPath();
      const y = rnd(0, h); g.moveTo(0, y);
      for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * 0.02 + i) * 4 + rnd(-2, 2));
      g.stroke();
    }
    for (let i = 0; i < 7; i++) { // knots
      const x = rnd(0, w), y = rnd(0, h);
      const gr = g.createRadialGradient(x, y, 1, x, y, rnd(9, 20));
      gr.addColorStop(0, 'rgba(30,18,6,0.85)'); gr.addColorStop(1, 'rgba(30,18,6,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill();
    }
  }, [1, 1]);
}

export function stoneWallTexture() {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#6b5a44'; g.fillRect(0, 0, w, h);
    const bh = 64, bw = 170;
    for (let row = 0; row < h / bh; row++) {
      const off = (row % 2) * bw / 2;
      for (let x = -1; x < w / bw + 1; x++) {
        const l = rnd(-14, 14);
        g.fillStyle = `rgb(${118 + l},${98 + l},${74 + l})`;
        g.fillRect(x * bw + off + 3, row * bh + 3, bw - 6, bh - 6);
        g.fillStyle = 'rgba(255,235,200,0.10)';
        g.fillRect(x * bw + off + 3, row * bh + 3, bw - 6, 7);
        for (let i = 0; i < 40; i++) {
          g.fillStyle = `rgba(40,30,18,${rnd(0.04, 0.16)})`;
          g.fillRect(x * bw + off + rnd(4, bw - 8), row * bh + rnd(4, bh - 8), rnd(2, 7), rnd(1, 4));
        }
      }
    }
  }, [3, 1.6]);
}

export function panelWallTexture() {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#4a3a26'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) {
      g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,225,170' : '20,12,4'},${rnd(0.02, 0.07)})`;
      g.fillRect(rnd(0, w), rnd(0, h), rnd(4, 40), rnd(2, 8));
    }
    g.strokeStyle = '#2c2010'; g.lineWidth = 10; g.strokeRect(26, 26, w - 52, h - 52);
    g.strokeStyle = 'rgba(220,180,105,0.5)'; g.lineWidth = 3; g.strokeRect(42, 42, w - 84, h - 84);
  }, [4, 1.4]);
}

// The stopped lobby clock — hands frozen at 11:47, the first chained clue.
export function stoppedClockTexture() {
  return canvasTex(512, 512, (g, w, h) => {
    const cx = w / 2, cy = h / 2;
    const gr = g.createRadialGradient(cx, cy, 30, cx, cy, 250);
    gr.addColorStop(0, '#f6ecd2'); gr.addColorStop(0.8, '#e6d5ac'); gr.addColorStop(1, '#c9b183');
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, 250, 0, 7); g.fill();
    g.strokeStyle = '#6e5426'; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, 238, 0, 7); g.stroke();
    g.fillStyle = '#2c2010'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    g.font = 'bold 44px Georgia';
    numerals.forEach((n, i) => {
      const a = i / 12 * Math.PI * 2 - Math.PI / 2;
      g.fillText(n, cx + Math.cos(a) * 192, cy + Math.sin(a) * 192);
    });
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * Math.PI * 2, big = i % 5 === 0;
      g.strokeStyle = '#2c2010'; g.lineWidth = big ? 5 : 2;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * (big ? 218 : 226), cy + Math.sin(a) * (big ? 218 : 226));
      g.lineTo(cx + Math.cos(a) * 234, cy + Math.sin(a) * 234);
      g.stroke();
    }
    g.font = '26px Georgia'; g.fillStyle = '#6e5426';
    g.fillText('AURELIAN', cx, cy - 74);
    const hand = (angle, len, wid, col) => {
      g.strokeStyle = col; g.lineWidth = wid; g.lineCap = 'round'; g.beginPath();
      g.moveTo(cx, cy); g.lineTo(cx + Math.cos(angle) * len, cy + Math.sin(angle) * len); g.stroke();
    };
    hand((11 + 47 / 60) / 12 * Math.PI * 2 - Math.PI / 2, 128, 17, '#1c130a'); // hour ~11
    hand(47 / 60 * Math.PI * 2 - Math.PI / 2, 196, 11, '#1c130a');            // minute 47
    hand(0.6, 210, 4, '#a82c18');                                              // frozen second hand
    g.fillStyle = '#8a6a35'; g.beginPath(); g.arc(cx, cy, 17, 0, 7); g.fill();
    g.fillStyle = '#3c2812'; g.beginPath(); g.arc(cx, cy, 7, 0, 7); g.fill();
  });
}

function paperBase(g, w, h, tint = '#efe3c2') {
  g.fillStyle = tint; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 220; i++) {
    g.fillStyle = `rgba(150,120,70,${rnd(0.03, 0.1)})`;
    g.fillRect(rnd(0, w), rnd(0, h), rnd(2, 16), rnd(1, 4));
  }
  g.strokeStyle = 'rgba(110,84,38,0.65)'; g.lineWidth = 4; g.strokeRect(8, 8, w - 16, h - 16);
}

export function guestLedgerTexture() {
  return canvasTex(512, 384, (g, w, h) => {
    paperBase(g, w, h);
    g.fillStyle = '#3c2812'; g.textAlign = 'center';
    g.font = 'bold 34px Georgia'; g.fillText('GUEST LEDGER', w / 2, 52);
    g.font = '20px Georgia'; g.fillStyle = '#6e5426';
    g.fillText('— Bank Aurelian · Ravenport —', w / 2, 84);
    g.textAlign = 'left'; g.font = 'italic 25px Georgia'; g.fillStyle = '#2c2010';
    const rows = [
      ['M. Hart', '09:12', 'deposit'],
      ['R. Okafor', '10:03', 'bonds'],
      ['E. Vane', '11:47', 'DO NOT TRUST'],
      ['', '', 'THE CLOCK'],
      ['— page torn —', '', ''],
    ];
    rows.forEach((r, i) => {
      const y = 140 + i * 46;
      if (i === 2) { g.fillStyle = 'rgba(190,40,25,0.14)'; g.fillRect(24, y - 30, w - 48, 42); }
      g.fillStyle = i === 2 || i === 3 ? '#8c1f12' : '#2c2010';
      g.fillText(r[0], 44, y); g.fillText(r[1], 252, y); g.fillText(r[2], 356, y);
      g.strokeStyle = 'rgba(110,84,38,0.4)'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(36, y + 12); g.lineTo(w - 36, y + 12); g.stroke();
    });
  });
}

export function documentTexture(year, title) {
  return canvasTex(384, 512, (g, w, h) => {
    paperBase(g, w, h, '#eadfc0');
    g.fillStyle = '#3c2812'; g.textAlign = 'center';
    g.font = 'bold 92px Georgia'; g.fillText(String(year), w / 2, 128);
    g.font = 'bold 27px Georgia'; g.fillStyle = '#6e5426';
    g.fillText(title, w / 2, 182);
    g.strokeStyle = '#a87f3d'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(50, 206); g.lineTo(w - 50, 206); g.stroke();
    for (let i = 0; i < 8; i++) {
      g.fillStyle = `rgba(60,45,25,${rnd(0.4, 0.65)})`;
      g.fillRect(46, 238 + i * 30, rnd(w - 150, w - 92), 9);
    }
    g.strokeStyle = 'rgba(168,44,24,0.8)'; g.lineWidth = 4;
    g.beginPath(); g.arc(w - 84, h - 76, 42, 0, 7); g.stroke();
    g.fillStyle = 'rgba(168,44,24,0.85)'; g.font = 'bold 21px Georgia';
    g.fillText('FILED', w - 84, h - 68);
  });
}

export function cipherTexture() {
  return canvasTex(512, 384, (g, w, h) => {
    paperBase(g, w, h, '#e9dcba');
    g.fillStyle = '#3c2812'; g.textAlign = 'center';
    g.font = 'bold 32px Georgia'; g.fillText('ARCHIVE CIPHER', w / 2, 54);
    g.font = '20px Georgia'; g.fillStyle = '#6e5426';
    g.fillText('read in the order of years', w / 2, 86);
    const cells = [['1962', 'GOLD', '#c9962e'], ['1971', 'RED', '#b02a18'],
                   ['1979', 'GOLD', '#c9962e'], ['1987', 'BLUE', '#2456a8']];
    cells.forEach((c, i) => {
      const x = 40 + i * 112;
      g.fillStyle = c[2]; g.fillRect(x, 122, 96, 96);
      g.strokeStyle = '#3c2812'; g.lineWidth = 3; g.strokeRect(x, 122, 96, 96);
      g.fillStyle = '#fff'; g.font = 'bold 24px Georgia';
      g.fillText(c[1], x + 48, 178);
      g.fillStyle = '#3c2812'; g.font = 'bold 26px Georgia';
      g.fillText(c[0], x + 48, 262);
    });
    g.font = 'italic 23px Georgia'; g.fillStyle = '#2c2010';
    g.fillText('“light remembers what paper forgets”', w / 2, 322);
  });
}

export function crestPlaqueTexture() {
  return canvasTex(1024, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#3a2c18'); gr.addColorStop(0.5, '#241a0e'); gr.addColorStop(1, '#171008');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c9a35f'; g.lineWidth = 5; g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = '#f7e3ac'; g.textAlign = 'center';
    g.font = 'bold 84px Georgia'; g.fillText('BANK AURELIAN', w / 2, 118);
    g.font = '34px Georgia'; g.fillStyle = '#cdb27c';
    g.fillText('R A V E N P O R T  ·  E S T .  1 9 8 7', w / 2, 186);
    g.font = '52px Georgia'; g.fillStyle = '#ffd968';
    g.fillText('⚜', 84, 138); g.fillText('⚜', w - 84, 138);
  });
}

export function posterTexture() {
  return canvasTex(384, 512, (g, w, h) => {
    g.fillStyle = '#23301e'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c9a35f'; g.lineWidth = 6; g.strokeRect(16, 16, w - 32, h - 32);
    g.fillStyle = '#f7e3ac'; g.textAlign = 'center';
    g.font = 'bold 46px Georgia';
    g.fillText('YOUR GOLD', w / 2, 96); g.fillText('SLEEPS SAFE', w / 2, 152);
    g.font = '120px Georgia'; g.fillStyle = '#ffd968'; g.fillText('🔐', w / 2, 300);
    g.font = '25px Georgia'; g.fillStyle = '#cdb27c';
    g.fillText('behind two keys', w / 2, 384);
    g.fillText('and one alarm', w / 2, 420);
    g.font = 'italic 21px Georgia'; g.fillText('— since 1987 —', w / 2, 466);
  });
}

// Burlap money-sack cloth: coarse weave + one huge painted $ so the sack
// reads as a money sack at a glance (the BOS test build looked like a pot).
export function moneySackTexture() {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#a8895a'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 5) {
      g.fillStyle = `rgba(90,70,40,${0.1 + (y % 10 === 0 ? 0.14 : 0)})`;
      g.fillRect(0, y, w, 2);
    }
    for (let x = 0; x < w; x += 5) {
      g.fillStyle = 'rgba(230,210,170,0.10)'; g.fillRect(x, 0, 2, h);
    }
    for (let i = 0; i < 500; i++) {
      g.fillStyle = `rgba(${Math.random() < 0.5 ? '70,52,28' : '235,218,180'},${rnd(0.05, 0.16)})`;
      g.fillRect(rnd(0, w), rnd(0, h), rnd(3, 12), 2);
    }
    g.fillStyle = 'rgba(30,56,28,0.95)'; g.textAlign = 'center';
    g.font = 'bold 290px Georgia';
    g.fillText('$', w * 0.25, h / 2 + 112);
    g.fillText('$', w * 0.75, h / 2 + 112);
    g.font = 'bold 38px Georgia'; g.fillStyle = 'rgba(30,56,28,0.85)';
    g.fillText('AURELIAN', w * 0.25, h - 46);
    g.fillText('AURELIAN', w * 0.75, h - 46);
  });
}

export function banknoteTexture() {
  return canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = '#7fae72'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#2e5c2a'; g.lineWidth = 5; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#1e4420'; g.textAlign = 'center';
    g.font = 'bold 52px Georgia'; g.fillText('$100', w / 2, h / 2 + 18);
    g.font = '17px Georgia'; g.fillText('RAVENPORT RESERVE', w / 2, 34);
    g.beginPath(); g.arc(w / 2, h / 2, 34, 0, 7);
    g.strokeStyle = 'rgba(30,68,32,0.55)'; g.lineWidth = 3; g.stroke();
  });
}

export function bookSpinesTexture() {
  return canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#241708'; g.fillRect(0, 0, w, h);
    const cols = ['#6e2a1e', '#274a34', '#2a3a6e', '#6e5426', '#4a2a4e', '#7a3a1a', '#33555a', '#5c1f24'];
    let x = 6;
    while (x < w - 20) {
      const bw = rnd(20, 42), bh = rnd(h * 0.72, h * 0.94);
      g.fillStyle = cols[Math.floor(Math.random() * cols.length)];
      g.fillRect(x, h - bh, bw, bh);
      g.fillStyle = 'rgba(255,220,150,0.75)';
      g.fillRect(x + 3, h - bh + 14, bw - 6, 4);
      g.fillRect(x + 3, h - 26, bw - 6, 4);
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x + bw - 4, h - bh, 4, bh);
      x += bw + rnd(1, 5);
    }
  });
}

export function clueNoteTexture() {
  return canvasTex(384, 384, (g, w, h) => {
    paperBase(g, w, h, '#e8d9ae');
    g.fillStyle = '#8c1f12'; g.beginPath(); g.arc(w / 2, 34, 17, 0, 7); g.fill();
    g.fillStyle = '#2c2010'; g.textAlign = 'center';
    g.font = 'italic bold 40px Georgia';
    g.fillText('two keys,', w / 2, 122);
    g.fillText('one moment', w / 2, 172);
    g.font = 'italic 31px Georgia'; g.fillStyle = '#5c431c';
    g.fillText('weight the first —', w / 2, 238);
    g.fillText('turn the second fast', w / 2, 282);
    g.font = 'bold 34px Georgia'; g.fillStyle = '#8c1f12';
    g.fillText('47 · 19 · 87', w / 2, 344);
  });
}

export function rugTexture() {
  return canvasTex(512, 384, (g, w, h) => {
    g.fillStyle = '#5c1f24'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c9a35f'; g.lineWidth = 8; g.strokeRect(22, 22, w - 44, h - 44);
    g.lineWidth = 3; g.strokeRect(48, 48, w - 96, h - 96);
    g.save(); g.translate(w / 2, h / 2);
    for (let i = 0; i < 8; i++) {
      g.rotate(Math.PI / 4);
      g.strokeStyle = 'rgba(220,180,105,0.65)'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(0, -30); g.lineTo(0, -118); g.stroke();
      g.beginPath(); g.arc(0, -132, 13, 0, 7); g.stroke();
    }
    g.restore();
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(0,0,0,${rnd(0.03, 0.12)})`;
      g.fillRect(rnd(0, w), rnd(0, h), 3, 2);
    }
  });
}

// Inside the vault: warm golden glow over rows of safe-deposit boxes.
export function vaultGlowTexture() {
  return canvasTex(512, 512, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h * 0.62, 40, w / 2, h * 0.55, 340);
    gr.addColorStop(0, '#ffe9a8'); gr.addColorStop(0.45, '#c9962e');
    gr.addColorStop(0.8, '#6e4f10'); gr.addColorStop(1, '#2c1e08');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) {
      const x = 26 + c * 66, y = 30 + r * 62;
      g.fillStyle = 'rgba(60,42,14,0.55)'; g.fillRect(x, y, 56, 50);
      g.strokeStyle = 'rgba(255,233,168,0.5)'; g.lineWidth = 2; g.strokeRect(x, y, 56, 50);
      g.fillStyle = 'rgba(255,233,168,0.75)';
      g.beginPath(); g.arc(x + 28, y + 25, 5, 0, 7); g.fill();
    }
  });
}

export function exitSignTexture() {
  return canvasTex(384, 128, (g, w, h) => {
    g.fillStyle = '#0e2c16'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#2aff5a'; g.lineWidth = 5; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#a8ffc0'; g.textAlign = 'center';
    g.font = 'bold 62px Georgia'; g.fillText('EXIT →', w / 2, h / 2 + 23);
  });
}

export function keypadFaceTexture() {
  return canvasTex(256, 384, (g, w, h) => {
    g.fillStyle = '#1a140d'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#0a1408'; g.fillRect(24, 22, w - 48, 62);
    g.strokeStyle = '#4a6b3a'; g.lineWidth = 3; g.strokeRect(24, 22, w - 48, 62);
    g.fillStyle = '#9fe870'; g.font = 'bold 38px Courier New'; g.textAlign = 'center';
    g.fillText('----', w / 2, 68);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
      const x = 30 + c * 70, y = 108 + r * 66;
      g.fillStyle = '#3a2c18'; g.fillRect(x, y, 56, 52);
      g.strokeStyle = '#a87f3d'; g.lineWidth = 2; g.strokeRect(x, y, 56, 52);
      g.fillStyle = '#ffe9b0'; g.font = 'bold 26px Georgia';
      g.fillText(String(r * 3 + c + 1 > 9 ? (c === 1 ? '0' : '·') : r * 3 + c + 1), x + 28, y + 37);
    }
  });
}
