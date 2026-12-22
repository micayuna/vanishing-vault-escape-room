
import * as THREE from 'three';
import * as TX from './textures.js';

export const MAT = {
  steel:   new THREE.MeshStandardMaterial({ color: 0x64788a, metalness: 0.92, roughness: 0.3 }),
  steelDark: new THREE.MeshStandardMaterial({ color: 0x2c3c4a, metalness: 0.9, roughness: 0.38 }),
  ironBlack: new THREE.MeshStandardMaterial({ color: 0x161c20, metalness: 0.75, roughness: 0.5 }),
  brass:   new THREE.MeshStandardMaterial({ color: 0xe0aa34, metalness: 1.0, roughness: 0.24, emissive: 0x2a1a00 }),
  brassOld: new THREE.MeshStandardMaterial({ color: 0xb08834, metalness: 1.0, roughness: 0.38 }),
  gold:    new THREE.MeshStandardMaterial({ color: 0xffd24e, metalness: 1.0, roughness: 0.08, emissive: 0xa86a00 }),
  marble:  new THREE.MeshStandardMaterial({ color: 0xdcd2ba, metalness: 0.05, roughness: 0.3 }),
  marbleDark: new THREE.MeshStandardMaterial({ color: 0x54666e, metalness: 0.08, roughness: 0.4 }),
  redLamp: new THREE.MeshStandardMaterial({ color: 0xa82312, emissive: 0xff2a14, emissiveIntensity: 1.0, roughness: 0.35 }),
  greenLamp: new THREE.MeshStandardMaterial({ color: 0x1e7a34, emissive: 0x2aff5a, emissiveIntensity: 0.9, roughness: 0.35 }),
  glass:   new THREE.MeshPhysicalMaterial({ color: 0xbfe0e8, metalness: 0, roughness: 0.08, transparent: true, opacity: 0.28 }),
  diamond: new THREE.MeshPhysicalMaterial({ color: 0x35b6e8, metalness: 0, roughness: 0.05, emissive: 0x0a6a9a, emissiveIntensity: 1.4, transparent: true, opacity: 0.94 }),
  paper:   new THREE.MeshStandardMaterial({ color: 0xefe3c2, roughness: 0.9 }),
  leather: new THREE.MeshStandardMaterial({ color: 0x6e3420, roughness: 0.75 }),
  velvet:  new THREE.MeshStandardMaterial({ color: 0x7a1626, roughness: 0.95 }),
};
let woodMat = null, woodDarkMat = null;
export function woodMaterial() {
  if (!woodMat) woodMat = new THREE.MeshStandardMaterial({ map: TX.woodTexture(), roughness: 0.62, metalness: 0.05 });
  return woodMat;
}
export function woodDarkMaterial() {
  if (!woodDarkMat) woodDarkMat = new THREE.MeshStandardMaterial({ map: TX.woodTexture('#402a14', '#241708'), roughness: 0.7 });
  return woodDarkMat;
}

export function box(w, h, d, mat, x = 0, y = 0, z = 0, shadow = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = shadow; m.receiveShadow = true;
  return m;
}
export function cyl(rt, rb, h, mat, x = 0, y = 0, z = 0, seg = 24) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
export function torus(r, tube, mat, x = 0, y = 0, z = 0, arc = Math.PI * 2) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 14, 40, arc), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
}

let sackTex = null, noteTex = null;
export function buildMoneySack(scale = 1) {
  if (!sackTex) sackTex = TX.moneySackTexture();
  if (!noteTex) noteTex = TX.banknoteTexture();
  const g = new THREE.Group();
  const pts = [];
  const profile = [[0.02, 0], [0.34, 0.02], [0.47, 0.14], [0.52, 0.34], [0.5, 0.55],
                   [0.42, 0.74], [0.27, 0.88], [0.2, 0.97], [0.23, 1.06], [0.17, 1.13]];
  profile.forEach(p => pts.push(new THREE.Vector2(p[0], p[1])));
  const body = new THREE.Mesh(
    new THREE.LatheGeometry(pts, 28),
    new THREE.MeshStandardMaterial({ map: sackTex, roughness: 0.94, bumpMap: sackTex, bumpScale: 0.6 }));
  body.castShadow = true; body.receiveShadow = true;
  body.rotation.y = Math.PI / 2; // painted $ faces +z (the camera)
  g.add(body);
  const rope = torus(0.205, 0.035, new THREE.MeshStandardMaterial({ color: 0x8a6a42, roughness: 1 }), 0, 0.99, 0);
  rope.rotation.x = Math.PI / 2;
  g.add(rope);
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), rope.material);
  knot.position.set(0.2, 0.97, 0.08); knot.scale.set(1.3, 0.8, 0.8); knot.castShadow = true;
  g.add(knot);
  const tail = cyl(0.022, 0.03, 0.3, rope.material, 0.27, 0.82, 0.1, 8);
  tail.rotation.z = 0.5; g.add(tail);
  const noteMat = new THREE.MeshStandardMaterial({ map: noteTex, color: 0x5f8a4f, roughness: 0.85, side: THREE.DoubleSide });
  for (let i = 0; i < 5; i++) {
    const note = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.22), noteMat);
    const a = i / 5 * Math.PI * 2;
    note.position.set(Math.cos(a) * 0.09, 1.16 + (i % 3) * 0.03, Math.sin(a) * 0.09);
    note.rotation.set(-0.7 + (i % 3) * 0.22, a, 0.25);
    note.castShadow = true;
    g.add(note);
  }
  const bundle = box(0.3, 0.09, 0.16, noteMat, 0, 1.13, 0);
  bundle.rotation.y = 0.5; g.add(bundle);
  g.scale.set(scale*1.14, scale*0.87, scale);
  return g;
}

export function buildGoldBarStack(rows = 3) {
  const g = new THREE.Group();
  for (let r = 0; r < rows; r++) {
    const n = rows - r;
    for (let i = 0; i < n; i++) {
      const bar = box(0.52, 0.13, 0.25, MAT.gold, (i - (n - 1) / 2) * 0.56, 0.07 + r * 0.135, 0);
      bar.rotation.y = (r % 2) * 0.12 - 0.06;
      g.add(bar);
      const cap = box(0.42, 0.025, 0.17, MAT.brass, bar.position.x, bar.position.y + 0.075, 0, false);
      cap.rotation.y = bar.rotation.y; g.add(cap);
    }
  }
  return g;
}

export function buildDiamondCluster() {
  const g = new THREE.Group();
  const cushion = box(0.62, 0.1, 0.44, MAT.velvet, 0, 0.05, 0);
  g.add(cushion);
  [[-0.16, 0.16], [0.02, 0.22], [0.18, 0.15], [-0.05, 0.13]].forEach((p, i) => {
    const d = new THREE.Mesh(new THREE.OctahedronGeometry(p[1] * 0.66), MAT.diamond);
    d.position.set(p[0], 0.1 + p[1] * 0.5, (i % 2 ? 0.09 : -0.08));
    d.scale.y = 1.45; d.castShadow = true;
    g.add(d);
  });
  return g;
}

export function buildCoinPile() {
  const g = new THREE.Group();
  for (let i = 0; i < 26; i++) {
    const c = cyl(0.055, 0.055, 0.016, MAT.gold, (Math.random() - 0.5) * 0.55, 0.02 + Math.random() * 0.09, (Math.random() - 0.5) * 0.4, 14);
    c.rotation.set((Math.random() - 0.5) * 0.5, 0, (Math.random() - 0.5) * 0.5);
    g.add(c);
  }
  return g;
}
export function buildVaultDoor() {
  const hinge = new THREE.Group();
  const door = new THREE.Group();
  door.position.x = 1.55; // door centre offset from hinge line
  const slab = cyl(1.55, 1.55, 0.34, MAT.steelDark, 0, 0, 0, 48);
  slab.rotation.x = Math.PI / 2;
  door.add(slab);
  const face = cyl(1.38, 1.38, 0.1, MAT.steel, 0, 0, 0.16, 48);
  face.rotation.x = Math.PI / 2;
  door.add(face);
  const ring1 = torus(1.24, 0.055, MAT.brassOld, 0, 0, 0.22);
  const ring2 = torus(0.86, 0.045, MAT.brass, 0, 0, 0.23);
  door.add(ring1, ring2);
  for (let i = 0; i < 12; i++) { // locking bolts around the rim
    const a = i / 12 * Math.PI * 2;
    const bolt = cyl(0.095, 0.095, 0.2, MAT.brass, Math.cos(a) * 1.42, Math.sin(a) * 1.42, 0.16, 12);
    bolt.rotation.x = Math.PI / 2;
    door.add(bolt);
  }
  const wheel = new THREE.Group();
  wheel.position.set(0, 0, 0.34);
  wheel.add(torus(0.56, 0.062, MAT.brass));
  for (let i = 0; i < 6; i++) {
    const spoke = cyl(0.04, 0.04, 1.06, MAT.brass, 0, 0, 0, 10);
    spoke.rotation.z = i * Math.PI / 3;
    wheel.add(spoke);
    const a = i * Math.PI / 3;
    const grip = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), MAT.woodDark ?? woodDarkMaterial());
    grip.position.set(Math.cos(a + Math.PI / 2) * 0.56, Math.sin(a + Math.PI / 2) * 0.56, 0.05);
    grip.castShadow = true;
    wheel.add(grip);
  }
  const hub = cyl(0.14, 0.14, 0.16, MAT.steelDark, 0, 0, 0.02, 20);
  hub.rotation.x = Math.PI / 2;
  wheel.add(hub);
  door.add(wheel);
  const pipe = cyl(0.028, 0.028, 0.78, MAT.brassOld, 0.46, -0.08, 0.27, 10);
  pipe.rotation.z = Math.PI / 2 - 0.18; door.add(pipe);
  const gauge = new THREE.Group();
  gauge.position.set(0.9, -0.16, 0.27);
  const gBody = cyl(0.175, 0.175, 0.09, MAT.brass, 0, 0, 0, 28);
  gBody.rotation.x = Math.PI / 2;
  gauge.add(gBody);
  const gFace = new THREE.Mesh(new THREE.CircleGeometry(0.145, 28),
    new THREE.MeshStandardMaterial({ map: TX.stoppedClockTexture(), roughness: 0.5 }));
  gFace.position.z = 0.05;
  gauge.add(gFace);
  door.add(gauge);
  const keyhole = (x, mat) => {
    const k = new THREE.Group(); k.position.set(x, -0.78, 0.24);
    const plate = cyl(0.17, 0.17, 0.06, mat, 0, 0, 0, 24);
    plate.rotation.x = Math.PI / 2; k.add(plate);
    const hole = cyl(0.055, 0.055, 0.08, MAT.ironBlack, 0, 0.02, 0.01, 14);
    hole.rotation.x = Math.PI / 2; k.add(hole);
    k.add(box(0.05, 0.13, 0.05, MAT.ironBlack, 0, -0.07, 0.02));
    return k;
  };
  door.add(keyhole(-0.62, MAT.brass), keyhole(0.62, MAT.steel));
  [-0.9, 0, 0.9].forEach(y => {
    const hb = cyl(0.11, 0.11, 0.52, MAT.steel, -1.55, y, 0, 14);
    door.add(hb);
  });
  hinge.add(door);
  hinge.userData = { door, wheel };
  return hinge;
}

export function buildKey(mat) {
  const g = new THREE.Group();
  const bow = torus(0.11, 0.028, mat, 0, 0.16, 0);
  g.add(bow);
  g.add(cyl(0.03, 0.03, 0.3, mat, 0, -0.05, 0, 12));
  g.add(box(0.09, 0.05, 0.035, mat, 0.055, -0.16, 0));
  g.add(box(0.07, 0.045, 0.035, mat, 0.045, -0.24, 0));
  const collar = cyl(0.05, 0.05, 0.05, mat, 0, 0.05, 0, 12);
  g.add(collar);
  return g;
}

export function buildWallClock() {
  const g = new THREE.Group();
  const rim = cyl(0.52, 0.52, 0.09, woodDarkMaterial(), 0, 0, 0, 36);
  rim.rotation.x = Math.PI / 2; g.add(rim);
  const ring = torus(0.5, 0.035, MAT.brass, 0, 0, 0.045); g.add(ring);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.48, 36),
    new THREE.MeshStandardMaterial({ map: TX.stoppedClockTexture(), roughness: 0.55 }));
  face.position.z = 0.05; g.add(face);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.48, 36), MAT.glass);
  glass.position.z = 0.075; g.add(glass);
  return g;
}

export function buildKeypadPedestal() {
  const g = new THREE.Group();
  g.add(box(0.52, 1.05, 0.42, MAT.steelDark, 0, 0.52, 0));
  g.add(box(0.62, 0.08, 0.52, MAT.ironBlack, 0, 0.04, 0));
  const head = box(0.5, 0.72, 0.12, MAT.ironBlack, 0, 1.32, 0.06);
  head.rotation.x = -0.32; g.add(head);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.66),
    new THREE.MeshStandardMaterial({ map: TX.keypadFaceTexture(), emissive: 0x223311, emissiveIntensity: 0.35, roughness: 0.4 }));
  face.position.set(0, 1.335, 0.125); face.rotation.x = -0.32;
  g.add(face);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), MAT.redLamp.clone());
  lamp.position.set(0.19, 1.62, 0.1); g.add(lamp);
  g.userData.lamp = lamp;
  return g;
}

export function buildDesk(w = 2.6) {
  const g = new THREE.Group();
  const top = box(w, 0.09, 1.05, woodMaterial(), 0, 0.92, 0); g.add(top);
  g.add(box(w - 0.2, 0.1, 0.9, woodDarkMaterial(), 0, 0.82, 0));
  [-1, 1].forEach(s => {
    g.add(box(0.62, 0.8, 0.92, woodDarkMaterial(), s * (w / 2 - 0.36), 0.42, 0));
    for (let i = 0; i < 3; i++) {
      g.add(box(0.52, 0.19, 0.03, woodMaterial(), s * (w / 2 - 0.36), 0.68 - i * 0.25, 0.475));
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), MAT.brass);
      knob.position.set(s * (w / 2 - 0.36), 0.68 - i * 0.25, 0.51); g.add(knob);
    }
  });
  return g;
}

export function buildBookshelf(w = 2.2, h = 3.1) {
  const g = new THREE.Group();
  const spineTex = TX.bookSpinesTexture();
  g.add(box(0.08, h, 0.42, woodDarkMaterial(), -w / 2, h / 2, 0));
  g.add(box(0.08, h, 0.42, woodDarkMaterial(), w / 2, h / 2, 0));
  g.add(box(w + 0.12, 0.1, 0.46, woodDarkMaterial(), 0, h + 0.03, 0));
  g.add(box(w, h, 0.04, woodDarkMaterial(), 0, h / 2, -0.2));
  for (let i = 0; i < 4; i++) {
    const y = 0.28 + i * (h - 0.5) / 4;
    g.add(box(w, 0.06, 0.42, woodMaterial(), 0, y, 0));
    const books = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.14, (h - 0.5) / 4 - 0.08),
      new THREE.MeshStandardMaterial({ map: spineTex, roughness: 0.85 }));
    books.position.set(0, y + ((h - 0.5) / 4) / 2 + 0.02, 0.16);
    g.add(books);
  }
  return g;
}

export function buildColumn(h = 4.6) {
  const g = new THREE.Group();
  g.add(box(0.86, 0.16, 0.86, MAT.marbleDark, 0, 0.08, 0));
  g.add(box(0.74, 0.2, 0.74, MAT.marble, 0, 0.26, 0));
  const shaft = cyl(0.3, 0.34, h - 0.8, MAT.marble, 0, h / 2, 0, 28);
  g.add(shaft);
  for (let i = 0; i < 14; i++) { // fluting grooves catch the raking light
    const a = i / 14 * Math.PI * 2;
    const groove = box(0.028, h - 0.95, 0.028, MAT.marbleDark, Math.cos(a) * 0.318, h / 2, Math.sin(a) * 0.318, false);
    groove.rotation.y = -a; g.add(groove);
  }
  g.add(box(0.74, 0.18, 0.74, MAT.marble, 0, h - 0.38, 0));
  const bandLow = torus(0.35, 0.035, MAT.brassOld, 0, 0.62, 0);
  bandLow.rotation.x = Math.PI / 2; g.add(bandLow);
  g.add(box(0.8, 0.3, 0.8, MAT.marbleDark, 0, h - 0.15, 0));
  g.add(torus(0.36, 0.045, MAT.brass, 0, h - 0.42, 0)).children;
  g.children[g.children.length - 1].rotation.x = Math.PI / 2;
  return g;
}

export function buildAlarmLamp() {
  const g = new THREE.Group();
  g.add(box(0.3, 0.1, 0.16, MAT.ironBlack, 0, 0.16, 0));
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), MAT.redLamp.clone());
  dome.position.y = 0.02; dome.rotation.x = Math.PI; dome.castShadow = true;
  g.add(dome);
  g.add(cyl(0.16, 0.18, 0.07, MAT.steelDark, 0, 0.05, 0, 18));
  g.userData.dome = dome;
  return g;
}

export function buildWallSconce() {
  const g = new THREE.Group();
  g.add(box(0.1, 0.42, 0.08, MAT.brassOld, 0, 0, 0));
  const arm = cyl(0.025, 0.025, 0.34, MAT.brass, 0, 0.12, 0.17, 8);
  arm.rotation.x = Math.PI / 2.4; g.add(arm);
  const shade = cyl(0.09, 0.17, 0.2, new THREE.MeshStandardMaterial({
    color: 0xf2dcae, emissive: 0xffb84d, emissiveIntensity: 0.85, roughness: 0.6, side: THREE.DoubleSide,
  }), 0, 0.24, 0.3, 16);
  g.add(shade);
  return g;
}

export function buildLaserEmitter() {
  const g = new THREE.Group();
  g.add(box(0.34, 0.46, 0.07, MAT.ironBlack, 0, 0, -0.34)); // wall backplate
  const arm = cyl(0.035, 0.035, 0.36, MAT.steel, 0, 0.1, -0.18, 10);
  arm.rotation.x = Math.PI / 2; g.add(arm);
  g.add(box(0.24, 0.34, 0.2, MAT.steelDark, 0, 0, 0));
  g.add(box(0.26, 0.05, 0.22, MAT.steel, 0, 0.19, 0));
  [-0.08, 0.08].forEach(x => g.add(cyl(0.018, 0.018, 0.24, MAT.ironBlack, x, -0.05, 0.11, 8)));
  const eye = cyl(0.055, 0.07, 0.1, MAT.ironBlack, 0, 0.05, 0.12, 14);
  eye.rotation.x = Math.PI / 2; g.add(eye);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.06, 14),
    new THREE.MeshStandardMaterial({ color: 0x330000, emissive: 0xff2010, emissiveIntensity: 3.2 }));
  lens.position.set(0, 0.05, 0.175); g.add(lens);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0xff3020, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false }));
  halo.position.set(0, 0.05, 0.19); g.add(halo);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), MAT.redLamp.clone());
  led.position.set(0.07, -0.1, 0.11); g.add(led);
  g.userData = { lens, led };
  return g;
}

export function buildLaserBeam(from, to, color = 0xff1808) {
  const dir = new THREE.Vector3().subVectors(to, from);
  const len = dir.length();
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.98, depthWrite: false });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, len, 8), mat);
  beam.position.copy(from).addScaledVector(dir, 0.5);
  beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, len, 8),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.24, blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.position.copy(beam.position); glow.quaternion.copy(beam.quaternion);
  const g = new THREE.Group(); g.add(beam, glow);
  g.userData = { beam, glow };
  return g;
}

export function buildDialSafe() {
  const g = new THREE.Group();
  const sm = new THREE.MeshStandardMaterial({ color: 0x4c5e6a, metalness: 0.88, roughness: 0.34, emissive: 0x060e14 });
  g.add(box(2.5, 2.3, 0.9, sm, 0, 1.15, 0));
  g.add(box(2.3, 2.1, 0.12, sm, 0, 1.15, 0.48));
  [-1.18, 1.18].forEach(x => g.add(box(0.09, 2.3, 0.96, MAT.ironBlack, x, 1.15, 0)));
  g.add(box(2.54, 0.1, 0.96, MAT.ironBlack, 0, 2.32, 0));
  for (let k = 0; k < 8; k++) { // rivets down both door edges
    [-1.06, 1.06].forEach(x => {
      const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), MAT.steel);
      rivet.position.set(x, 0.28 + k * 0.26, 0.56); g.add(rivet);
    });
  }
  g.add(box(2.62, 0.16, 1.0, MAT.ironBlack, 0, 0.08, 0));
  const dials = [];
  [-0.72, 0, 0.72].forEach((x, i) => {
    const d = new THREE.Group(); d.position.set(x, 1.42, 0.56);
    const disc = cyl(0.34, 0.34, 0.12, MAT.gold, 0, 0, 0, 32);
    disc.rotation.x = Math.PI / 2; d.add(disc);
    d.add(torus(0.34, 0.035, MAT.gold, 0, 0, 0.05));
    for (let k = 0; k < 12; k++) {
      const a = k / 12 * Math.PI * 2;
      d.add(box(0.025, 0.09, 0.03, MAT.ironBlack, Math.cos(a) * 0.29, Math.sin(a) * 0.29, 0.07, false))
        .children;
      d.children[d.children.length - 1].rotation.z = a - Math.PI / 2;
    }
    const pointer = box(0.045, 0.3, 0.04, MAT.redLamp, 0, 0.13, 0.09, false);
    d.add(pointer);
    const hub = cyl(0.09, 0.09, 0.1, MAT.steelDark, 0, 0, 0.07, 16);
    hub.rotation.x = Math.PI / 2; d.add(hub);
    const sock = cyl(0.07, 0.07, 0.08, MAT.ironBlack, x, 0.78, 0.56, 12);
    sock.rotation.x = Math.PI / 2; g.add(sock);
    g.add(d); dials.push(d);
  });
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.3),
    new THREE.MeshStandardMaterial({ map: TX.crestPlaqueTexture(), roughness: 0.5 }));
  plate.position.set(0, 2.12, 0.55); g.add(plate);
  g.userData.dials = dials;
  return g;
}

export function buildMirrorDial() {
  const g = new THREE.Group();
  g.add(cyl(0.3, 0.36, 0.18, MAT.steelDark, 0, 0.09, 0, 20));
  g.add(cyl(0.05, 0.05, 1.15, MAT.steel, 0, 0.7, 0, 12));
  const mirror = new THREE.Group(); mirror.position.y = 1.42;
  const disc = cyl(0.42, 0.42, 0.05, MAT.brass, 0, 0, 0, 32);
  disc.rotation.x = Math.PI / 2; mirror.add(disc);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.38, 32),
    new THREE.MeshStandardMaterial({ color: 0xeaf6fc, metalness: 0.9, roughness: 0.08, emissive: 0x39586e, emissiveIntensity: 0.7 }));
  face.position.z = 0.03; mirror.add(face);
  g.add(mirror);
  const wheel = torus(0.2, 0.03, MAT.brass, 0, 0.62, 0.22);
  g.add(wheel);
  g.userData = { mirror, wheel };
  return g;
}

export function buildLever() {
  const g = new THREE.Group();
  g.add(box(0.82, 0.95, 0.68, MAT.steelDark, 0, 0.48, 0));
  g.add(box(0.94, 0.12, 0.8, MAT.ironBlack, 0, 0.06, 0));
  const consoleTop = box(0.82, 0.08, 0.68, MAT.ironBlack, 0, 0.99, 0);
  consoleTop.rotation.x = -0.18; g.add(consoleTop);
  g.add(box(0.6, 0.5, 0.04, MAT.steel, 0, 0.52, 0.35));
  [-0.3, 0.3].forEach(x => [0.22, 0.82].forEach(y => {
    const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), MAT.brassOld);
    rivet.position.set(x, y, 0.38); g.add(rivet);
  }));
  const gaugeLamp = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), MAT.redLamp.clone());
  gaugeLamp.position.set(0.26, 0.86, 0.37); g.add(gaugeLamp);
  const slot = box(0.1, 0.5, 0.05, MAT.ironBlack, -0.18, 0.98, 0.1);
  slot.rotation.x = -0.18; g.add(slot);
  const arm = new THREE.Group(); arm.position.set(-0.18, 1.0, 0.08);
  const rod = cyl(0.035, 0.035, 0.95, MAT.steel, 0, 0.42, 0, 12);
  arm.add(rod);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0xb02a18, roughness: 0.35, emissive: 0x330a05 }));
  knob.position.y = 0.92; knob.castShadow = true;
  arm.add(knob);
  arm.rotation.z = -0.55;
  g.add(arm);
  const weight = cyl(0.19, 0.23, 0.34, MAT.ironBlack, 0.42, 0.17, 0, 16);
  g.add(weight);
  g.userData = { arm, weight };
  return g;
}

export function buildCrate(s = 0.7) {
  const g = new THREE.Group();
  g.add(box(s, s, s, woodMaterial(), 0, s / 2, 0));
  const e = s / 2 + 0.012;
  [[0, e, e], [0, -e + s, e]].forEach(() => {});
  g.add(box(s + 0.04, 0.09, 0.04, woodDarkMaterial(), 0, s - 0.06, e));
  g.add(box(s + 0.04, 0.09, 0.04, woodDarkMaterial(), 0, 0.06, e));
  g.add(box(0.09, s, 0.04, woodDarkMaterial(), -s / 2 + 0.05, s / 2, e));
  g.add(box(0.09, s, 0.04, woodDarkMaterial(), s / 2 - 0.05, s / 2, e));
  return g;
}

export function buildPlant() {
  const g = new THREE.Group();
  const pot = cyl(0.26, 0.19, 0.44, new THREE.MeshStandardMaterial({ color: 0x7a4a30, roughness: 0.85 }), 0, 0.22, 0, 16);
  g.add(pot);
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2e5c34, roughness: 0.8, side: THREE.DoubleSide });
  for (let i = 0; i < 11; i++) {
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.85, 6), leafMat);
    const a = i / 11 * Math.PI * 2;
    leaf.position.set(Math.cos(a) * 0.13, 0.78, Math.sin(a) * 0.13);
    leaf.rotation.set(Math.sin(a) * 0.55, 0, Math.cos(a) * 0.55);
    leaf.castShadow = true;
    g.add(leaf);
  }
  return g;
}

export function buildDocumentStand(year, title) {
  const g = new THREE.Group();
  const doc = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.7),
    new THREE.MeshStandardMaterial({ map: TX.documentTexture(year, title), roughness: 0.85, side: THREE.DoubleSide }));
  doc.position.y = 0.36; doc.rotation.x = -0.28; doc.castShadow = true;
  g.add(doc);
  g.add(box(0.56, 0.05, 0.3, woodDarkMaterial(), 0, 0.03, 0.02));
  const glowRing = torus(0.34, 0.012, new THREE.MeshBasicMaterial({ color: 0xffd968, transparent: true, opacity: 0 }),
    0, 0.36, 0.06);
  g.add(glowRing);
  g.userData = { doc, glowRing };
  return g;
}

export function buildOpenBook(texture) {
  const g = new THREE.Group();
  g.add(box(0.94, 0.07, 0.66, MAT.leather, 0, 0.035, 0));
  const page = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.6),
    new THREE.MeshStandardMaterial({ map: texture, roughness: 0.9 }));
  page.rotation.x = -Math.PI / 2; page.rotation.z = Math.PI;
  page.position.y = 0.075;
  g.add(page);
  const spine = cyl(0.035, 0.035, 0.62, MAT.leather, 0, 0.07, 0, 10);
  spine.rotation.x = Math.PI / 2; g.add(spine);
  return g;
}

export function buildHotspotRing() {
  const m = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.018, 10, 32),
    new THREE.MeshBasicMaterial({ color: 0xffd968, transparent: true, opacity: 0.9 }));
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0xffe9b0 }));
  const g = new THREE.Group(); g.add(m, dot);
  g.userData = { ring: m, dot };
  return g;
}
