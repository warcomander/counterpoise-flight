// COUNTERPOISE valley: a river-cut mountain valley at golden hour.
// Layered depth on purpose: snow peaks, pine slopes, terraced fields,
// a village with lit windows, the river bend, and one big marked
// strip. The active gate ring is huge and labelled; the next is
// smaller and farther — never a stack of identical rings.
import * as THREE from '../vendor/three.module.min.js';

function rng(seed) { let s = seed >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
const M = (color, opts = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, flatShading: true, ...opts });

export function terrainHeight(x, z) {
  const valley = Math.exp(-Math.pow((x + Math.sin(z * 0.012) * 26) / 52, 2));
  let h = (1 - valley) * 46 + Math.sin(x * 0.03) * Math.cos(z * 0.025) * 7
        + Math.sin(x * 0.11 + z * 0.07) * 2.2;
  h += Math.max(0, Math.abs(x) - 95) * 0.85;               // rising walls
  h += Math.max(0, -z - 130) * 0.35;                        // head of valley
  h -= valley * 6;
  // Airfield bench: flatten the strip, apron, hangar and village
  // ground so the valley walls stand back from the field.
  const bench = Math.max(Math.abs(x - 32) / 78, Math.abs(z) / 112);
  const t = Math.max(0, Math.min(1, (bench - 0.72) / 0.5));
  return 0.15 + (h - 0.15) * (t * t * (3 - 2 * t));
}

function buildTerrain() {
  const geo = new THREE.PlaneGeometry(460, 460, 84, 84);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cMeadow = new THREE.Color(0x5d9450), cField = new THREE.Color(0xbfa15a),
        cForest = new THREE.Color(0x2c5638), cRock = new THREE.Color(0x8a7a68),
        cSnow = new THREE.Color(0xf4f7fa), cSand = new THREE.Color(0xd9c08a);
  const rand = rng(20261221);
  const jitter = Array.from({ length: pos.count }, () => rand());
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const h = terrainHeight(x, z);
    pos.setY(i, h);
    let c;
    if (h > 52) c = cSnow;
    else if (h > 34) c = cRock;
    else if (h > 15) c = cForest;
    else if (h > 4) c = jitter[i] > 0.72 ? cField : cMeadow;
    else if (h > -2) c = cMeadow;
    else c = cSand;
    const v = 0.92 + jitter[i] * 0.16;
    colors[i * 3] = c.r * v; colors[i * 3 + 1] = c.g * v; colors[i * 3 + 2] = c.b * v;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 }));
  mesh.receiveShadow = true;
  return mesh;
}

function buildRiver() {
  const pts = [];
  for (let z = -220; z <= 220; z += 10) pts.push(new THREE.Vector3(-Math.sin(z * 0.012) * 26 - 14, 0, z));
  const curve = new THREE.CatmullRomCurve3(pts);
  const geo = new THREE.TubeGeometry(curve, 80, 5.2, 6, false);
  const river = new THREE.Mesh(geo, M(0x2e7fa8, { roughness: 0.25, metalness: 0.3 }));
  river.scale.y = 0.16; river.position.y = -3.4;
  return river;
}

export function runwayTexture(number) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 1024;
  const g = cv.getContext('2d');
  g.fillStyle = '#33373d'; g.fillRect(0, 0, 256, 1024);
  g.fillStyle = '#3d4249';
  let seed = 4242; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 500; i++) g.fillRect(rnd() * 256, rnd() * 1024, 3, 3);
  g.fillStyle = '#f5f2e8';
  g.fillRect(8, 0, 5, 1024); g.fillRect(243, 0, 5, 1024);            // edge lines
  for (let y = 60; y < 1000; y += 90) g.fillRect(124, y, 8, 46);    // centreline
  for (let i = 0; i < 6; i++) g.fillRect(26 + i * 36, 18, 18, 64);  // piano keys
  for (let i = 0; i < 6; i++) g.fillRect(26 + i * 36, 942, 18, 64);
  g.font = 'bold 92px Arial'; g.textAlign = 'center';
  g.fillText(number, 128, 215);
  g.save(); g.translate(128, 880); g.rotate(Math.PI); g.fillText(number, 0, 0); g.restore();
  const tex = new THREE.CanvasTexture(cv);
  tex.anisotropy = 4;
  tex.wrapT = THREE.RepeatWrapping; tex.repeat.y = -1;
  return tex;
}

export function buildRunway(number = '09') {
  const g = new THREE.Group();
  const strip = new THREE.Mesh(new THREE.BoxGeometry(20, 0.5, 170),
    [M(0x2c2f34), M(0x2c2f34), new THREE.MeshStandardMaterial({ map: runwayTexture(number), roughness: 0.95 }),
     M(0x2c2f34), M(0x2c2f34), M(0x2c2f34)]);
  strip.receiveShadow = true;
  g.add(strip);
  // Edge lights + PAPI boxes.
  const lightGeo = new THREE.SphereGeometry(0.22, 8, 8);
  const amber = new THREE.MeshBasicMaterial({ color: 0xffc46b });
  for (let z = -80; z <= 80; z += 16) for (const s of [-1, 1]) {
    const l = new THREE.Mesh(lightGeo, amber); l.position.set(s * 11, 0.55, z); g.add(l);
  }
  const papiCols = [0xffffff, 0xffffff, 0xff2222, 0xff2222];
  papiCols.forEach((c, i) => {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.55, 0.7), M(0x1c1e22));
    box.position.set(-13.5, 0.5, -58 + i * 2.2); g.add(box);
    const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.24, 10), new THREE.MeshBasicMaterial({ color: c }));
    lamp.position.set(-13.5, 0.55, -58.4 + i * 2.2); lamp.rotation.y = Math.PI; g.add(lamp);
  });
  // Threshold chevrons apron.
  const apron = new THREE.Mesh(new THREE.BoxGeometry(46, 0.35, 30), M(0x4a4e55));
  apron.position.set(30, 0.05, 34); apron.receiveShadow = true; g.add(apron);
  return g;
}

function buildVillage(rand) {
  const g = new THREE.Group();
  const wallCols = [0xf0e2c4, 0xe8d3ae, 0xd9c8a8, 0xf5ead2, 0xe2b48a];
  const roofCols = [0x9c3d2e, 0x7a4a2f, 0x5d6e7a, 0x8a3324];
  for (let i = 0; i < 46; i++) {
    const x = 36 + rand() * 52, z = -70 + rand() * 150;
    const h = terrainHeight(x, z);
    if (h > 16) continue;
    if (x > 26 && x < 62 && z > 14 && z < 56) continue; // apron + hangar clear
    const w = 3.4 + rand() * 3, d = 3 + rand() * 3, ht = 2.2 + rand() * 1.8;
    const house = new THREE.Group();
    const walls = new THREE.Mesh(new THREE.BoxGeometry(w, ht, d), M(wallCols[i % wallCols.length]));
    walls.position.y = ht / 2; walls.castShadow = true; house.add(walls);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, 1.7, 4), M(roofCols[i % roofCols.length]));
    roof.position.y = ht + 0.85; roof.rotation.y = Math.PI / 4; roof.castShadow = true; house.add(roof);
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.7, 0.06),
      new THREE.MeshBasicMaterial({ color: 0xffd98a }));
    win.position.set((rand() - 0.5) * w * 0.6, ht * 0.55, -d / 2 - 0.03); house.add(win);
    house.position.set(x, h - 0.85, z);
    house.rotation.y = (rand() - 0.5) * 0.7;
    g.add(house);
  }
  // Church with a spire — the village landmark.
  const church = new THREE.Group();
  const nave = new THREE.Mesh(new THREE.BoxGeometry(6, 5, 11), M(0xf5ead2));
  nave.position.y = 2.5; nave.castShadow = true; church.add(nave);
  const naveRoof = new THREE.Mesh(new THREE.ConeGeometry(4.6, 2.6, 4), M(0x5d6e7a));
  naveRoof.position.y = 6.3; naveRoof.rotation.y = Math.PI / 4; naveRoof.scale.z = 1.7; church.add(naveRoof);
  const tower = new THREE.Mesh(new THREE.BoxGeometry(2.6, 10, 2.6), M(0xf0e2c4));
  tower.position.set(0, 5, -6.4); tower.castShadow = true; church.add(tower);
  const spire = new THREE.Mesh(new THREE.ConeGeometry(2.1, 4.6, 4), M(0x14665e));
  spire.position.set(0, 12.3, -6.4); spire.rotation.y = Math.PI / 4; church.add(spire);
  church.position.set(56, terrainHeight(56, -18) - 0.85, -18);
  g.add(church);
  return g;
}

function buildForest(rand) {
  const count = 650;
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.14, 0.2, 1.4, 5), M(0x5a4230), count);
  const crown = new THREE.InstancedMesh(new THREE.ConeGeometry(1.35, 4.6, 7), M(0x2e5d3a), count);
  const crown2 = new THREE.InstancedMesh(new THREE.ConeGeometry(0.95, 3.2, 7), M(0x3a7048), count);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  let placed = 0, guard = 0;
  while (placed < count && guard++ < count * 6) {
    const x = (rand() - 0.5) * 420, z = (rand() - 0.5) * 420;
    const h = terrainHeight(x, z);
    if (h < 3 || h > 38) continue;
    if (Math.abs(x - 8) < 27 && z > -125 && z < 95) continue;      // keep the strip clear
    if (x > 18 && x < 92 && z > -80 && z < 88 && rand() > 0.25) continue; // village clearing
    const s = 0.75 + rand() * 1.15;
    e.set(0, rand() * Math.PI, 0); q.setFromEuler(e);
    v.set(x, h + 0.6 * s, z); sc.set(s, s, s); m.compose(v, q, sc); trunk.setMatrixAt(placed, m);
    v.set(x, h + (1.4 + 2.1) * s, z); m.compose(v, q, sc); crown.setMatrixAt(placed, m);
    v.set(x, h + (1.4 + 3.9) * s, z); m.compose(v, q, sc); crown2.setMatrixAt(placed, m);
    placed++;
  }
  trunk.count = crown.count = crown2.count = placed;
  crown.castShadow = true;
  const g = new THREE.Group(); g.add(trunk, crown, crown2);
  return g;
}

function buildClouds(rand) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0xfff4e0, roughness: 1, flatShading: true, transparent: true, opacity: 0.92 });
  for (let i = 0; i < 22; i++) {
    const cloud = new THREE.Group();
    const puffs = 3 + Math.floor(rand() * 4);
    for (let p = 0; p < puffs; p++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(4 + rand() * 6, 8, 6), mat);
      s.position.set(p * 5 - puffs * 2.4, rand() * 2, (rand() - 0.5) * 5);
      s.scale.y = 0.42; cloud.add(s);
    }
    cloud.position.set((rand() - 0.5) * 420, 72 + rand() * 34, (rand() - 0.5) * 420);
    g.add(cloud);
  }
  return g;
}

export function buildGateRing(radius, color) {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, radius * 0.045, 10, 48),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.55, roughness: 0.4 }));
  g.add(ring);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.07, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xfff2cc }));
    lamp.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0);
    g.add(lamp);
  }
  return g;
}

export function buildHangar() {
  const g = new THREE.Group();
  const walls = new THREE.Mesh(new THREE.BoxGeometry(30, 11, 22), M(0x7d8a8f));
  walls.position.y = 5.5; walls.castShadow = true; g.add(walls);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 11.5, 30.5, 16, 1, false, 0, Math.PI), M(0x9c3d2e));
  roof.rotation.z = Math.PI / 2; roof.rotation.y = Math.PI / 2;
  roof.position.y = 11; roof.scale.set(1, 1, 0.55); roof.castShadow = true; g.add(roof);
  const door = new THREE.Mesh(new THREE.BoxGeometry(20, 8.6, 0.4), M(0x2c3438));
  door.position.set(0, 4.3, -11.1); g.add(door);
  for (let i = 0; i < 5; i++) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.35, 8.6, 0.2), M(0x55636a));
    rib.position.set(-8 + i * 4, 4.3, -11.35); g.add(rib);
  }
  const sign = new THREE.Mesh(new THREE.BoxGeometry(14, 2.2, 0.3), M(0xe8641c));
  sign.position.set(0, 10.2, -11.2); g.add(sign);
  return g;
}

export function buildDropTarget() {
  const g = new THREE.Group();
  const cols = [0xe8641c, 0xf5f2e8, 0xe8641c];
  cols.forEach((c, i) => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(3.2 + i * 2.6, 5.4 + i * 2.6, 36),
      new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.12 + i * 0.02; g.add(ring);
  });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 7, 6), M(0x333333));
  pole.position.y = 3.5; g.add(pole);
  const flag = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.9, 0.05), M(0xe8641c));
  flag.position.set(1.15, 6.4, 0); g.add(flag);
  return g;
}

export function buildValley() {
  const rand = rng(987654);
  const world = new THREE.Group();
  world.add(buildTerrain());
  world.add(buildRiver());
  const runway = buildRunway('09');
  runway.position.set(8, 0.55, 0);
  world.add(runway);
  world.add(buildVillage(rand));
  world.add(buildForest(rand));
  world.add(buildClouds(rand));
  const hangar = buildHangar();
  hangar.position.set(60, Math.max(0, terrainHeight(60, 62)), 64);
  hangar.rotation.y = -0.5;
  world.add(hangar);
  const target = buildDropTarget();
  target.position.set(-24, terrainHeight(-24, -34) + 0.3, -34);
  world.add(target);
  // Terrace field strips on the sunny slope.
  for (let i = 0; i < 7; i++) {
    const x = -58 - i * 7, z = 30 + i * 9;
    const field = new THREE.Mesh(new THREE.BoxGeometry(26, 0.5, 7), M(i % 2 ? 0xc9a84c : 0x7fae4e));
    field.position.set(x, terrainHeight(x, z) + 0.4, z);
    field.rotation.y = 0.35; field.receiveShadow = true;
    world.add(field);
  }
  return { world, runway, hangar, target };
}

export function skyDome() {
  const cv = document.createElement('canvas'); cv.width = 32; cv.height = 512;
  const g = cv.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#2e5f8a');
  grad.addColorStop(0.42, '#7fb2d9');
  grad.addColorStop(0.62, '#f7c873');
  grad.addColorStop(0.74, '#f79d5c');
  grad.addColorStop(1, '#e87a4a');
  g.fillStyle = grad; g.fillRect(0, 0, 32, 512);
  const tex = new THREE.CanvasTexture(cv);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(620, 24, 16),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false }));
  return dome;
}
