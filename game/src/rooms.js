
import * as THREE from 'three';
import * as P from './props.js';
import * as TX from './textures.js';

export const ROOM_SPACING = 16;
export const roomX = i => i * ROOM_SPACING;

export const hotspots = new Map(); // id -> {id, room, label, ring, hit, pos}
export const refs = {
  alarmLamps: [], lasers: [], doorLamps: [], dialWheels: [],
  keypadLamps: {}, vaultHinge: null, vaultWheel: null, goldLight: null,
  mirror: null, mirrorWheel: null, leverArm: null, leverWeight: null,
  drawer: null, cardCabinetDoor: null, crankCabinetDoor: null,
  safeFront: null, steelKeyMesh: null, brassKeyMesh: null, steelKeyInLock: null,
  lootGroup: null, spillLoot: null, escapeSign: null, docStands: {}, beamAligned: null,
  sensorCardMesh: null, crankMesh: null,
};

function addHotspot(id, room, parent, x, y, z, label, radius = 0.55) {
  const ring = P.buildHotspotRing();
  ring.position.set(x, y, z);
  parent.add(ring);
  const hit = new THREE.Mesh(new THREE.SphereGeometry(radius, 10, 8),
    new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.set(x, y, z);
  hit.userData.hotspotId = id;
  parent.add(hit);
  hotspots.set(id, { id, room, label, ring, hit, enabled: true, pos: new THREE.Vector3(x, y, z), parent });
  return ring;
}

function buildRoomShell(scene, i, wallTex, wallColor) {
  const g = new THREE.Group();
  g.position.x = roomX(i);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(13.4, 9.5),
    new THREE.MeshStandardMaterial({ map: TX.marbleCheckerTexture(), roughness: 0.13, metalness: 0.32 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 1.6);
  floor.receiveShadow = true;
  g.add(floor);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(13.4, 6.4),
    new THREE.MeshStandardMaterial({ map: wallTex, color: wallColor, roughness: 0.85 }));
  wall.position.set(0, 3.2, -2.4);
  wall.receiveShadow = true;
  g.add(wall);
  g.add(P.box(13.4, 1.05, 0.12, P.woodDarkMaterial(), 0, 0.52, -2.33));
  g.add(P.box(13.4, 0.09, 0.16, P.MAT.brassOld, 0, 1.08, -2.32));
  g.add(P.box(13.4, 0.34, 0.2, P.woodDarkMaterial(), 0, 5.55, -2.3));
  g.add(P.box(13.4, 0.1, 0.24, P.MAT.brassOld, 0, 5.34, -2.29));
  [-6.55, 6.55].forEach(x => { // side returns so edges never show void
    const side = new THREE.Mesh(new THREE.PlaneGeometry(9.5, 6.4),
      new THREE.MeshStandardMaterial({ map: wallTex, color: wallColor, roughness: 0.9 }));
    side.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2;
    side.position.set(x, 3.2, 1.6);
    g.add(side);
  });
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(13.4, 9.5),
    new THREE.MeshStandardMaterial({ color: 0x12262e, roughness: 0.95 }));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 6.35, 1.6);
  g.add(ceil);
  [-5.35, 5.35].forEach(x => {
    const col = P.buildColumn(5.6);
    col.position.set(x, 0, -1.55);
    g.add(col);
  });
  [-3.4, 3.4].forEach(x => {
    const lamp = P.buildAlarmLamp();
    lamp.position.set(x, 4.85, -2.18);
    g.add(lamp);
    refs.alarmLamps.push(lamp.userData.dome);
  });
  [-5.9, 5.9].forEach(x => {
    const sc = P.buildWallSconce();
    sc.position.set(x, 3.5, -2.3);
    g.add(sc);
  });
  const aoMat = o => new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: o, depthWrite: false });
  [0.34, 0.2, 0.1].forEach((o, k) => {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(13.4, 0.34), aoMat(o));
    strip.position.set(0, 0.17 + k * 0.33, -2.27 + k * 0.01); g.add(strip);
    const foot = new THREE.Mesh(new THREE.PlaneGeometry(13.4, 0.5 - k * 0.13), aoMat(o * 0.8));
    foot.rotation.x = -Math.PI / 2; foot.position.set(0, 0.006 + k * 0.002, -2.12 + k * 0.16); g.add(foot);
  });
  [-6.3, 6.3].forEach(x => {
    const corner = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 6.4), aoMat(0.3));
    corner.position.set(x, 3.2, -2.26); g.add(corner);
  });
  const shaft = new THREE.Mesh(new THREE.ConeGeometry(1.35, 6.4, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0.024, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  shaft.position.set(2.3, 3.3, -0.7); shaft.rotation.z = 0.34; shaft.rotation.x = -0.16;
  g.add(shaft);
  scene.add(g);
  return g;
}

function buildExitDoor(parent, room, x, id) {
  const g = new THREE.Group();
  g.position.set(x, 0, -2.28);
  g.add(P.box(1.5, 3.3, 0.16, P.woodDarkMaterial(), 0, 1.65, 0));
  g.add(P.box(0.62, 2.9, 0.08, P.woodMaterial(), -0.34, 1.58, 0.1));
  g.add(P.box(0.62, 2.9, 0.08, P.woodMaterial(), 0.34, 1.58, 0.1));
  g.add(P.box(1.7, 0.22, 0.24, P.MAT.brassOld, 0, 3.42, 0.04));
  [-0.1, 0.1].forEach(dx => {
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), P.MAT.brass);
    knob.position.set(dx, 1.55, 0.2); g.add(knob);
  });
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), P.MAT.redLamp.clone());
  lamp.position.set(0, 3.68, 0.12);
  g.add(lamp);
  refs.doorLamps[room] = lamp;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.3),
    new THREE.MeshStandardMaterial({ map: TX.crestPlaqueTexture(), roughness: 0.5 }));
  sign.position.set(0, 3.05, 0.16);
  g.add(sign);
  parent.add(g);
  addHotspot(id, room, parent, x, 1.7, -1.95, 'Locked door — next room', 0.85);
  return g;
}

function framedPlane(tex, w, h) {
  const g = new THREE.Group();
  g.add(P.box(w + 0.14, h + 0.14, 0.07, P.woodDarkMaterial(), 0, 0, 0));
  g.add(P.box(w + 0.05, h + 0.05, 0.08, P.MAT.brassOld, 0, 0, 0.005));
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }));
  p.position.z = 0.05;
  g.add(p);
  return g;
}
function buildLobby(scene) {
  const g = buildRoomShell(scene, 0, TX.panelWallTexture(), 0x17573c);
  const crest = framedPlane(TX.crestPlaqueTexture(), 4.6, 1.15);
  crest.position.set(0, 4.72, -2.3); g.add(crest);
  const clock = P.buildWallClock();
  clock.position.set(-2.8, 3.42, -2.28); clock.scale.setScalar(1.32); g.add(clock);
  addHotspot('clock', 0, g, -2.85, 3.35, -2.0, 'Wall clock — stopped');
  const poster = framedPlane(TX.posterTexture(), 1.05, 1.4);
  poster.position.set(3.05, 3.15, -2.3); g.add(poster);
  addHotspot('poster', 0, g, 3.05, 3.15, -2.0, 'Bank poster');

  const rug = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.4),
    new THREE.MeshStandardMaterial({ map: TX.rugTexture(), roughness: 0.96 }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.012, 0.7); rug.receiveShadow = true;
  g.add(rug);

  const desk = P.buildDesk(3.1);
  desk.position.set(-0.4, 0, -0.55); g.add(desk);
  const ledger = P.buildOpenBook(TX.guestLedgerTexture());
  ledger.position.set(-1.35, 0.98, -0.42); ledger.rotation.y = 0.22; ledger.scale.setScalar(1.4); g.add(ledger);
  addHotspot('ledger', 0, g, -1.35, 1.3, -0.3, 'Guest ledger — read it', 0.55);
  const lampBase = P.cyl(0.09, 0.12, 0.05, P.MAT.brass, 0.55, 0.99, -0.8, 14); g.add(lampBase);
  const lampArm = P.cyl(0.02, 0.02, 0.55, P.MAT.brass, 0.55, 1.28, -0.8, 8); lampArm.rotation.z = 0.35; g.add(lampArm);
  const shade = P.cyl(0.1, 0.19, 0.22, new THREE.MeshStandardMaterial({
    color: 0x0a5c2c, emissive: 0x0d7a38, emissiveIntensity: 0.35, roughness: 0.4, side: THREE.DoubleSide }),
    0.42, 1.56, -0.72, 16);
  g.add(shade);
  const lampGlow = new THREE.PointLight(0x3aff7a, 3, 4.5, 1.8);
  lampGlow.position.set(0.42, 1.62, -0.35); g.add(lampGlow);
  const drawer = P.box(0.86, 0.24, 0.7, P.woodMaterial(), -0.4, 0.66, -0.18);
  g.add(drawer); refs.drawer = drawer;
  const dKnob = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), P.MAT.brass);
  dKnob.position.set(-0.4, 0.66, 0.2); g.add(dKnob);
  addHotspot('drawer', 0, g, -0.4, 0.8, 0.25, 'Locked desk drawer', 0.42);

  const keypad = P.buildKeypadPedestal();
  keypad.position.set(1.85, 0, 0.15); keypad.rotation.y = -0.28; g.add(keypad);
  refs.keypadLamps.lobby = keypad.userData.lamp;
  addHotspot('keypad1', 0, g, 1.85, 1.45, 0.35, 'Drawer keypad — enter code');

  const plant = P.buildPlant(); plant.position.set(-4.1, 0, -0.9); g.add(plant);
  addHotspot('plant', 0, g, -4.1, 0.95, -0.8, 'Lobby palm');
  const sideTable = P.cyl(0.42, 0.36, 0.78, P.woodDarkMaterial(), 3.9, 0.39, -0.7, 18); g.add(sideTable);
  const coins = P.buildCoinPile(); coins.position.set(3.9, 0.8, -0.7); g.add(coins);
  addHotspot('collect1', 0, g, 3.9, 1.05, -0.6, 'Something glitters…', 0.45);
  const crate = P.buildCrate(0.72); crate.position.set(-3.6, 0, 0.9); crate.rotation.y = 0.4; g.add(crate);
  const crate2 = P.buildCrate(0.55); crate2.position.set(-3.5, 0.72, 0.85); crate2.rotation.y = -0.2; g.add(crate2);
  const bench = P.box(2.0, 0.14, 0.55, P.MAT.leather, 3.4, 0.52, 1.5); g.add(bench);
  [-0.85, 0.85].forEach(dx => g.add(P.box(0.12, 0.48, 0.5, P.woodDarkMaterial(), 3.4 + dx, 0.24, 1.5)));
  buildExitDoor(g, 0, 5.85, 'door1');
  return g;
}
function buildArchive(scene) {
  const g = buildRoomShell(scene, 1, TX.panelWallTexture(), 0x5e1f2c);
  [-3.7, 3.7].forEach(x => {
    const shelf = P.buildBookshelf(2.5, 3.6);
    shelf.position.set(x, 0, -2.05); g.add(shelf);
  });
  const cipher = framedPlane(TX.cipherTexture(), 1.9, 1.42);
  cipher.position.set(0, 3.85, -2.3); g.add(cipher);
  addHotspot('cipher', 1, g, 0, 3.85, -2.0, 'Archive cipher — framed');
  const table = P.buildDesk(4.4);
  table.position.set(0, 0, -0.35); g.add(table);
  const docs = [[1962, 'FOUNDING LEDGER'], [1971, 'BOND REGISTER'], [1979, 'VAULT AUDIT'], [1987, 'NIGHT DEPOSIT']];
  docs.forEach((d, i) => {
    const stand = P.buildDocumentStand(d[0], d[1]);
    stand.position.set(-1.65 + i * 1.1, 0.97, -0.35);
    g.add(stand);
    refs.docStands[d[0]] = stand;
    addHotspot('doc' + d[0], 1, g, -1.65 + i * 1.1, 1.5, -0.2, `Document · ${d[0]}`, 0.5);
  });
  g.add(P.cyl(0.1, 0.13, 0.05, P.MAT.brassOld, 2.05, 0.99, -0.72, 14));
  const readArm = P.cyl(0.02, 0.02, 0.6, P.MAT.brassOld, 2.05, 1.3, -0.72, 8); readArm.rotation.z = 0.4; g.add(readArm);
  g.add(P.cyl(0.09, 0.2, 0.24, new THREE.MeshStandardMaterial({
    color: 0x8a5a1e, emissive: 0xff9a2a, emissiveIntensity: 0.9, roughness: 0.5, side: THREE.DoubleSide }), 1.92, 1.6, -0.66, 16));
  const readGlow = new THREE.PointLight(0xffb84d, 5, 5, 1.8);
  readGlow.position.set(1.92, 1.66, -0.3); g.add(readGlow);
  [-2.15, 2.3].forEach(x => { // paper stacks
    for (let k = 0; k < 4; k++) {
      const sheet = P.box(0.52, 0.035, 0.38, P.MAT.paper, x, 1.0 + k * 0.04, -0.15);
      sheet.rotation.y = (k - 1.5) * 0.09; g.add(sheet);
    }
  });
  const cab = new THREE.Group(); cab.position.set(2.75, 0, 0.55);
  cab.add(P.box(0.95, 1.7, 0.55, P.woodDarkMaterial(), 0, 0.85, 0));
  const cabDoor = new THREE.Group(); cabDoor.position.set(-0.44, 0.95, 0.29);
  const glassPane = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.3), P.MAT.glass);
  glassPane.position.set(0.44, 0, 0); cabDoor.add(glassPane);
  cabDoor.add(P.box(0.88, 0.07, 0.04, P.MAT.brassOld, 0.44, 0.68, 0));
  cabDoor.add(P.box(0.88, 0.07, 0.04, P.MAT.brassOld, 0.44, -0.68, 0));
  cab.add(cabDoor); refs.cardCabinetDoor = cabDoor;
  const card = P.box(0.34, 0.22, 0.02, new THREE.MeshStandardMaterial({
    color: 0x2456a8, emissive: 0x123a70, emissiveIntensity: 0.5, roughness: 0.35 }), 0, 1.0, 0.1);
  card.rotation.x = -0.4; cab.add(card); refs.sensorCardMesh = card;
  g.add(cab);
  addHotspot('cabinet2', 1, g, 2.75, 1.35, 0.85, 'Glass cabinet — sensor card inside');
  const gold = P.buildGoldBarStack(2); gold.position.set(-2.8, 0.97, -0.3); g.add(gold);
  addHotspot('collect2', 1, g, -2.8, 1.3, -0.2, 'Gold bars on the table', 0.45);
  addHotspot('shelfLore', 1, g, -3.7, 2.2, -1.7, 'Ledger shelves');
  const ladder = new THREE.Group(); ladder.position.set(4.6, 0, -1.5); ladder.rotation.z = 0.16;
  [-0.24, 0.24].forEach(dx => ladder.add(P.box(0.07, 3.4, 0.07, P.woodMaterial(), dx, 1.7, 0)));
  for (let i = 0; i < 8; i++) ladder.add(P.box(0.5, 0.05, 0.06, P.woodMaterial(), 0, 0.35 + i * 0.4, 0));
  g.add(ladder);
  const crate = P.buildCrate(0.8); crate.position.set(-4.3, 0, 0.7); crate.rotation.y = 0.3; g.add(crate);
  const files = P.box(0.7, 0.45, 0.5, P.MAT.paper, -4.25, 1.02, 0.68); files.rotation.y = -0.15; g.add(files);
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 14),
    new THREE.MeshStandardMaterial({ color: 0x3a5c7a, roughness: 0.5 }));
  globe.position.set(4.35, 1.25, 0.5); globe.castShadow = true; g.add(globe);
  g.add(P.cyl(0.05, 0.16, 0.95, P.woodDarkMaterial(), 4.35, 0.48, 0.5, 12));
  buildExitDoor(g, 1, 5.85, 'door2');
  return g;
}
function buildSensor(scene) {
  const g = buildRoomShell(scene, 2, TX.stoneWallTexture(), 0x14263c);
  const sign = framedPlane(TX.posterTexture(), 1.05, 1.4);
  sign.position.set(-3.1, 3.5, -2.3); g.add(sign);
  for (let i = 0; i < 9; i++) {
    const stripe = P.box(0.55, 0.015, 0.34,
      new THREE.MeshStandardMaterial({ color: i % 2 ? 0x10161a : 0xffc81e, roughness: 0.6, emissive: i % 2 ? 0x000000 : 0x4a3200 }),
      -2.4 + i * 0.6, 0.012, 1.55, false);
    stripe.rotation.y = 0.5; g.add(stripe);
  }
  const beamPairs = [
    [[-3.3, 2.5, -1.2], [3.3, 1.1, -0.6]], [[-3.3, 1.1, -0.6], [3.3, 2.5, -1.2]],
    [[-3.3, 1.8, -0.9], [3.3, 1.8, -0.9]], [[-3.3, 0.55, -0.2], [3.3, 0.55, -0.2]],
    [[-1.6, 3.1, -1.6], [1.8, 0.5, -0.1]], [[1.6, 3.1, -1.6], [-1.8, 0.5, -0.1]],
  ];
  beamPairs.forEach(pair => {
    const beam = P.buildLaserBeam(new THREE.Vector3(...pair[0]), new THREE.Vector3(...pair[1]));
    g.add(beam); refs.lasers.push(beam);
  });
  [[-3.3, 2.5], [-3.3, 1.1], [-3.3, 0.55], [3.3, 2.5], [3.3, 1.1], [3.3, 0.55]].forEach(p => {
    const em = P.buildLaserEmitter();
    em.scale.setScalar(1.4);
    em.position.set(p[0], p[1], -0.9);
    em.rotation.y = p[0] < 0 ? Math.PI / 2.6 : -Math.PI / 2.6;
    g.add(em);
  });
  addHotspot('laserLore', 2, g, -3.3, 1.8, -0.6, 'Laser emitters — live grid', 0.6);
  [[-1.4, 0.5], [0, 0.9], [1.4, 0.5], [-0.7, -0.2], [0.8, -0.3]].forEach(p => {
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.55),
      new THREE.MeshBasicMaterial({ color: 0xff1a08, transparent: true, opacity: 0.13, blending: THREE.AdditiveBlending, depthWrite: false }));
    pool.rotation.x = -Math.PI / 2; pool.rotation.z = p[0] * 0.35;
    pool.position.set(p[0], 0.015, p[1]); g.add(pool);
  });
  const laserGlow = new THREE.PointLight(0xff2010, 7, 7, 1.7);
  laserGlow.position.set(0, 1.7, -0.4); g.add(laserGlow);
  const panel = P.buildKeypadPedestal();
  panel.position.set(-2.5, 0, 0.9); panel.rotation.y = 0.35; g.add(panel);
  refs.keypadLamps.sensor = panel.userData.lamp;
  addHotspot('patternPanel', 2, g, -2.5, 1.5, 1.15, 'Light-pattern panel');
  const mirror = P.buildMirrorDial();
  mirror.position.set(0.45, 0, 0.95); g.add(mirror);
  refs.mirror = mirror.userData.mirror; refs.mirrorWheel = mirror.userData.wheel;
  addHotspot('mirror', 2, g, 0.45, 1.55, 1.1, 'Beam mirror dial');
  const aligned = P.buildLaserBeam(new THREE.Vector3(0.45, 1.42, 1.0), new THREE.Vector3(3.3, 1.8, -0.9), 0x2aff5a);
  aligned.visible = false; g.add(aligned); refs.beamAligned = aligned;
  const cab = new THREE.Group(); cab.position.set(3.6, 0, -1.55);
  cab.add(P.box(1.0, 1.8, 0.55, P.MAT.steelDark, 0, 0.9, 0));
  const cabDoor = new THREE.Group(); cabDoor.position.set(-0.47, 0.95, 0.29);
  cabDoor.add(P.box(0.9, 1.5, 0.05, P.MAT.steel, 0.45, 0, 0));
  cabDoor.add(P.box(0.7, 0.5, 0.03, P.MAT.glass, 0.45, 0.35, 0.03));
  cab.add(cabDoor); refs.crankCabinetDoor = cabDoor;
  const crank = new THREE.Group(); crank.position.set(0, 0.95, 0.12);
  crank.add(P.cyl(0.035, 0.035, 0.4, P.MAT.steel, 0, 0, 0, 10));
  const crankArm = P.box(0.34, 0.05, 0.05, P.MAT.steel, 0.15, 0.22, 0); crank.add(crankArm);
  crank.add(P.cyl(0.04, 0.04, 0.22, P.woodDarkMaterial(), 0.3, 0.22, 0.1, 10));
  cab.add(crank); refs.crankMesh = crank;
  g.add(cab);
  addHotspot('cabinet3', 2, g, 3.6, 1.4, -1.15, 'Steel cabinet — crank handle');
  const coins = P.buildCoinPile(); coins.position.set(-4.2, 0.02, 0.6); g.add(coins);
  const sackSmall = P.buildMoneySack(0.62); sackSmall.position.set(-4.35, 0, -0.5); sackSmall.rotation.y = 0.7; g.add(sackSmall);
  addHotspot('collect3', 2, g, -4.25, 0.75, 0.1, 'Dropped coin pile', 0.5);
  const crate = P.buildCrate(0.75); crate.position.set(4.5, 0, 0.9); crate.rotation.y = -0.3; g.add(crate);
  buildExitDoor(g, 2, 5.85, 'door3');
  return g;
}
function buildDials(scene) {
  const g = buildRoomShell(scene, 3, TX.stoneWallTexture(), 0x2c4652);
  const safe = P.buildDialSafe();
  safe.position.set(-0.72, 0, -1.28); safe.scale.setScalar(1.14); g.add(safe);
  refs.dialWheels = safe.userData.dials;
  addHotspot('dialSafe', 3, g, -0.72, 1.7, -0.55, 'Three-dial combination safe', 1.05);
  const steelKey = P.buildKey(P.MAT.steel);
  steelKey.position.set(-0.72, 1.1, -0.62); steelKey.rotation.z = 0.4; steelKey.visible = false;
  g.add(steelKey); refs.steelKeyMesh = steelKey;
  addHotspot('steelKeyPickup', 3, g, -0.72, 1.15, -0.45, 'Steel key — take it', 0.5);
  hotspots.get('steelKeyPickup').enabled = false;
  const board = new THREE.Group(); board.position.set(-3.3, 2.85, -2.28); board.scale.setScalar(1.12);
  board.add(P.box(2.1, 1.6, 0.08, new THREE.MeshStandardMaterial({ color: 0x9a7648, roughness: 0.95 }), 0, 0, 0));
  board.add(P.box(2.24, 1.74, 0.05, P.woodDarkMaterial(), 0, 0, -0.02));
  const noteTex = TX.clueNoteTexture();
  [[-0.55, 0.32, 0.08], [0.45, 0.38, -0.06], [-0.1, -0.42, 0.04]].forEach(p => {
    const note = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.72),
      new THREE.MeshStandardMaterial({ map: noteTex, roughness: 0.9 }));
    note.position.set(p[0], p[1], 0.06); note.rotation.z = p[2];
    board.add(note);
  });
  g.add(board);
  addHotspot('clueBoard', 3, g, -3.3, 2.85, -2.0, 'Pinned clue notes');
  const bench = P.buildDesk(2.4); bench.position.set(3.3, 0, -0.9); g.add(bench);
  const diamonds = P.buildDiamondCluster(); diamonds.position.set(3.0, 0.97, -0.85); g.add(diamonds);
  addHotspot('collect4', 3, g, 3.0, 1.35, -0.7, 'Diamonds on velvet', 0.45);
  addHotspot('workbench', 3, g, 3.75, 1.2, -0.7, 'Locksmith’s workbench', 0.55);
  const vice = P.box(0.4, 0.3, 0.3, P.MAT.steelDark, 3.85, 1.12, -1.0); g.add(vice);
  const pipeMat = P.MAT.steel;
  const pipe = P.cyl(0.09, 0.09, 7.5, pipeMat, 0, 4.6, -2.2, 14); pipe.rotation.z = Math.PI / 2; g.add(pipe);
  const pipe2 = P.cyl(0.06, 0.06, 7.5, P.MAT.brassOld, 0, 4.32, -2.2, 12); pipe2.rotation.z = Math.PI / 2; g.add(pipe2);
  [-2.6, 2.6].forEach(x => {
    const valve = P.torus(0.2, 0.035, new THREE.MeshStandardMaterial({ color: 0xb02a18, roughness: 0.5 }), x, 4.6, -2.02);
    g.add(valve);
  });
  const crate = P.buildCrate(0.8); crate.position.set(-4.2, 0, 0.6); crate.rotation.y = 0.25; g.add(crate);
  const sack = P.buildMoneySack(0.7); sack.position.set(-3.3, 0, 0.9); sack.rotation.y = -0.4; g.add(sack);
  const barrel = P.cyl(0.42, 0.38, 1.0, P.woodMaterial(), 4.55, 0.5, 0.7, 16); g.add(barrel);
  g.add(P.torus(0.43, 0.025, P.MAT.ironBlack, 4.55, 0.82, 0.7)).children;
  g.children[g.children.length - 1].rotation.x = Math.PI / 2;
  buildExitDoor(g, 3, 5.85, 'door4');
  return g;
}
function buildVault(scene) {
  const g = buildRoomShell(scene, 4, TX.stoneWallTexture(), 0x122c4e);
  const frame = P.torus(1.78, 0.2, P.MAT.steelDark, 0, 2.35, -2.15);
  g.add(frame);
  const frame2 = P.torus(1.95, 0.14, P.MAT.brass, 0, 2.35, -2.2);
  g.add(frame2);
  const chamber = new THREE.Mesh(new THREE.CircleGeometry(1.72, 40),
    new THREE.MeshBasicMaterial({ map: TX.vaultGlowTexture() }));
  chamber.position.set(0, 2.35, -2.36); g.add(chamber);
  const loot = new THREE.Group(); loot.position.set(0.15, 0.62, -2.05);
  const sack1 = P.buildMoneySack(0.92); sack1.position.set(-1.02, 0, 0.1); sack1.rotation.y = 0.18; loot.add(sack1);
  const sack2 = P.buildMoneySack(0.8); sack2.position.set(1.08, 0, 0.05); sack2.rotation.y = -0.22; loot.add(sack2);
  const gold = P.buildGoldBarStack(4); gold.position.set(0, 0.02, 0.55); gold.scale.setScalar(1.65); loot.add(gold);
  const goldB = P.buildGoldBarStack(3); goldB.position.set(-0.72, 0.02, 0.72); goldB.scale.setScalar(1.15); loot.add(goldB);
  const diamonds = P.buildDiamondCluster(); diamonds.position.set(0.88, 0.62, 0.5); diamonds.scale.setScalar(1.15); loot.add(diamonds);
  loot.add(P.cyl(0.3, 0.36, 0.62, P.MAT.glass, 0.88, 0.31, 0.5, 18));
  loot.add(P.cyl(0.38, 0.42, 0.07, P.MAT.steelDark, 0.88, 0.035, 0.5, 18));
  const coins = P.buildCoinPile(); coins.position.set(-0.35, 0.02, 0.95); coins.scale.setScalar(1.3); loot.add(coins);
  [-1.58, 1.58].forEach(x => {
    loot.add(P.box(0.34, 2.6, 0.1, P.MAT.steelDark, x, 1.5, -0.22));
    for (let k = 0; k < 5; k++) loot.add(P.box(0.26, 0.4, 0.05, P.MAT.steel, x, 0.55 + k * 0.48, -0.16));
  });
  const bondCase = P.box(0.72, 0.22, 0.5, P.MAT.leather, -1.0, 0.75, -0.1);
  bondCase.rotation.y = 0.3; loot.add(bondCase);
  loot.add(P.box(0.74, 0.06, 0.52, P.MAT.brassOld, -1.0, 0.88, -0.1));
  g.add(loot); refs.lootGroup = loot;
  const goldLight = new THREE.PointLight(0xffc860, 0, 8, 1.5);
  goldLight.position.set(0.3, 2.4, -0.9);
  g.add(goldLight); refs.goldLight = goldLight;
  const spill = new THREE.Group(); spill.visible = false;
  const bigSack = P.buildMoneySack(0.95); bigSack.position.set(2.05, 0, -1.05); bigSack.rotation.y = -0.15; spill.add(bigSack);
  const fgSack = P.buildMoneySack(0.78); fgSack.position.set(-1.88, 0, 0.3); fgSack.rotation.y = 0.3; spill.add(fgSack);
  const fgGold = P.buildGoldBarStack(4); fgGold.position.set(-0.42, 0, 0.28); fgGold.scale.setScalar(1.75); spill.add(fgGold);
  const fgGoldB = P.buildGoldBarStack(3); fgGoldB.position.set(0.62, 0, 0.55); fgGoldB.scale.setScalar(1.25); spill.add(fgGoldB);
  const fgCoins = P.buildCoinPile(); fgCoins.position.set(0.12, 0, -0.28); fgCoins.scale.setScalar(1.5); spill.add(fgCoins);
  spill.add(P.cyl(0.3, 0.38, 0.72, P.MAT.steel, 1.5, 0.36, 0.02, 18));
  spill.add(P.cyl(0.36, 0.4, 0.3, P.MAT.glass, 1.5, 0.6, 0.02, 18));
  spill.add(P.cyl(0.46, 0.5, 0.08, P.MAT.steelDark, 1.5, 0.04, 0.02, 18));
  spill.add(P.torus(0.37, 0.028, P.MAT.brass, 1.5, 0.74, 0.02)).children;
  spill.children[spill.children.length - 1].rotation.x = Math.PI / 2;
  const fgDia = P.buildDiamondCluster(); fgDia.position.set(1.5, 0.76, 0.02); fgDia.scale.setScalar(1.15); spill.add(fgDia);
  [[-1.28, 0.05, 0.62, 0.3], [-1.24, 0.145, 0.64, -0.2], [1.02, 0.05, 0.78, 0.5]].forEach(p => {
    const bundle = P.box(0.44, 0.09, 0.2, new THREE.MeshStandardMaterial({ color: 0x6f9a5e, roughness: 0.85 }), p[0], p[1], p[2]);
    bundle.rotation.y = p[3]; spill.add(bundle);
    const band = P.box(0.1, 0.1, 0.21, P.MAT.paper, p[0], p[1], p[2]);
    band.rotation.y = p[3]; spill.add(band);
  });
  [[1.55, 3.6, 0.09], [0.95, 3.2, 0.13]].forEach(c => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(c[0], c[1], 24, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffc83e, transparent: true, opacity: c[2], blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    cone.position.set(0.35, 1.75, -0.75); cone.rotation.x = -1.22; spill.add(cone);
  });
  const sp = new Float32Array(90 * 3);
  for (let i = 0; i < 90; i++) { sp[i * 3] = (Math.random() - 0.5) * 3.4; sp[i * 3 + 1] = Math.random() * 3 + 0.3; sp[i * 3 + 2] = -1.9 + Math.random() * 2.2; }
  const spGeo = new THREE.BufferGeometry();
  spGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  spill.add(new THREE.Points(spGeo, new THREE.PointsMaterial({ color: 0xffe9a8, size: 0.07, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })));
  g.add(spill); refs.spillLoot = spill;

  const hinge = P.buildVaultDoor();
  hinge.position.set(-1.55, 2.35, -2.05);
  g.add(hinge);
  refs.vaultHinge = hinge; refs.vaultWheel = hinge.userData.wheel;
  addHotspot('vaultDoor', 4, g, 0, 2.5, -1.5, 'The great vault door', 1.0);
  addHotspot('brassLock', 4, g, -0.62, 1.57, -1.55, 'Brass keyhole (A-1)', 0.42);
  addHotspot('steelLock', 4, g, 0.62, 1.57, -1.55, 'Steel keyhole (A-2)', 0.42);
  const brassIn = P.buildKey(P.MAT.brass);
  brassIn.position.set(-0.62, 1.5, -1.62); brassIn.rotation.x = 0.5; brassIn.visible = false;
  g.add(brassIn); refs.brassKeyMesh = brassIn;
  const steelIn = P.buildKey(P.MAT.steel);
  steelIn.position.set(0.62, 1.5, -1.62); steelIn.rotation.x = 0.5; steelIn.visible = false;
  g.add(steelIn); refs.steelKeyInLock = steelIn;
  const lever = P.buildLever();
  lever.position.set(-3.1, 0, -0.7); g.add(lever);
  refs.leverArm = lever.userData.arm; refs.leverWeight = lever.userData.weight;
  addHotspot('lever', 4, g, -3.1, 1.55, -0.55, 'Counterweight lever', 0.6);
  const keypad = P.buildKeypadPedestal();
  keypad.position.set(3.0, 0, -0.55); keypad.rotation.y = 0.3; g.add(keypad);
  refs.keypadLamps.vault = keypad.userData.lamp;
  addHotspot('overrideKeypad', 4, g, 3.0, 1.5, -0.3, 'Alarm-override keypad');
  const note = framedPlane(TX.clueNoteTexture(), 0.78, 0.78);
  note.position.set(2.45, 3.3, -2.3); note.rotation.z = -0.05; g.add(note);
  addHotspot('clueNote', 4, g, 2.45, 3.3, -2.0, 'Pinned note — two keys');
  addHotspot('lootSack', 4, g, -0.55, 1.35, -1.7, 'Money sacks — grab them!', 0.7);
  addHotspot('lootGold', 4, g, 0.35, 1.0, -1.75, 'Gold bars — grab them!', 0.6);
  addHotspot('lootDiamonds', 4, g, 1.0, 1.5, -1.7, 'Diamonds — grab them!', 0.5);
  addHotspot('collect5', 4, g, -1.15, 1.55, -1.85, 'Bond case', 0.5);
  ['lootSack', 'lootGold', 'lootDiamonds', 'collect5'].forEach(id => {
    hotspots.get(id).enabled = false;
  });
  const hatch = new THREE.Group(); hatch.position.set(5.85, 0, -2.28);
  hatch.add(P.box(1.5, 3.3, 0.16, P.MAT.steelDark, 0, 1.65, 0));
  hatch.add(P.box(1.24, 2.9, 0.08, P.MAT.steel, 0, 1.58, 0.1));
  const wheelH = P.torus(0.34, 0.04, P.MAT.brass, 0, 1.6, 0.22); hatch.add(wheelH);
  const signMat = new THREE.MeshStandardMaterial({ map: TX.exitSignTexture(), emissive: 0x1e7a34, emissiveMap: TX.exitSignTexture(), emissiveIntensity: 1.3, roughness: 0.5 });
  const sign = P.box(1.2, 0.4, 0.06, signMat, 0, 3.15, 0.14); hatch.add(sign);
  refs.escapeSign = signMat;
  g.add(hatch);
  addHotspot('escapeDoor', 4, g, 5.85, 1.8, -1.95, 'Escape hatch', 0.85);
  [-3.55, 3.55].forEach(x => {
    const bank = new THREE.Group(); bank.position.set(x, 0, -2.22);
    bank.add(P.box(1.9, 3.6, 0.18, P.MAT.steelDark, 0, 1.9, 0));
    for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) {
      bank.add(P.box(0.54, 0.5, 0.05, (r + c) % 3 ? P.MAT.steel : P.MAT.steelDark, -0.6 + c * 0.6, 0.55 + r * 0.56, 0.11));
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), P.MAT.brass);
      knob.position.set(-0.6 + c * 0.6, 0.55 + r * 0.56, 0.16); bank.add(knob);
    }
    g.add(bank);
  });
  const sackSide = P.buildMoneySack(0.8); sackSide.position.set(-3.5, 0, 0.4); sackSide.rotation.y = 0.25; g.add(sackSide);
  const crate = P.buildCrate(0.7); crate.position.set(4.3, 0, 0.9); crate.rotation.y = 0.35; g.add(crate);
  return g;
}

export const roomGroups = [];
export function buildAllRooms(scene) {
  roomGroups.push(buildLobby(scene), buildArchive(scene), buildSensor(scene),
    buildDials(scene), buildVault(scene));
  return { hotspots, refs, roomGroups };
}
export function showOnlyRoom(i) {
  roomGroups.forEach((g, k) => { g.visible = k === i; });
}

export function buildDust(scene) {
  const N = 900;
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const room = Math.floor(Math.random() * 5);
    pos[i * 3] = roomX(room) + (Math.random() - 0.5) * 11;
    pos[i * 3 + 1] = Math.random() * 5 + 0.3;
    pos[i * 3 + 2] = -2 + Math.random() * 6;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(geo, new THREE.PointsMaterial({
    color: 0xffe0b0, size: 0.035, transparent: true, opacity: 0.55, depthWrite: false,
  }));
  scene.add(dust);
  return dust;
}
