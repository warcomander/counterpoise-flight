// COUNTERPOISE sortie director: contract 7, the TAIL-HEAVY load
// plan into Kestrel Ford. Thread the gates, drop the manifest
// nose-first, and every drop walks her CG aft — slide the brass
// sled, answer the priced call, then land her on the strip.
import * as THREE from '../vendor/three.module.min.js';
import { STRIPS, LOAD_PLANS, WINDS, CONTRACTS, REFITS, callOptions, gradeLanding,
         TOTAL_APPROACHES, TOTAL_MEDALS } from './cg-ledger.js';
import { newFlight, stepFlight, dropNextCrate, slideSled, flightCg, stallKt,
         pitchTendency, cgForecast } from './balance-flight-model.js';
import { buildCargoPlane, buildParachuteCrate } from './cargoplane-airframe.js';
import { buildValley, buildGateRing, skyDome, terrainHeight } from './valley-world.js';
import { renderHud, renderHangar, renderDebrief } from './hud-balance-dashboard.js';

const params = new URLSearchParams(location.search);
const sceneNo = Number(params.get('scene') || 1);
const frozenPose = params.has('scene');
const contract = CONTRACTS[32];           // #33 KESTREL 09, TAIL-HEAVY
const plan = LOAD_PLANS[2];
const wind = WINDS[1];                    // CROSS SHEAR
const GATES_TOTAL = 6;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(1);
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
document.getElementById('scene').appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xf2c184, 190, 560);
const camera = new THREE.PerspectiveCamera(54, innerWidth / innerHeight, 0.1, 1400);
scene.add(skyDome());
scene.add(new THREE.HemisphereLight(0xbfd9ea, 0x6a7a4a, 0.95));
const sun = new THREE.DirectionalLight(0xffdfae, 2.5);
sun.position.set(-90, 95, -60);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -90; sun.shadow.camera.right = 90;
sun.shadow.camera.top = 90; sun.shadow.camera.bottom = -90;
scene.add(sun);
const sunBall = new THREE.Mesh(new THREE.SphereGeometry(17, 16, 12),
  new THREE.MeshBasicMaterial({ color: 0xffe9b8, fog: false }));
sunBall.position.set(-330, 150, -420);
scene.add(sunBall);

const { world } = buildValley();
scene.add(world);
const air = buildCargoPlane();
scene.add(air.group);
const gateBig = buildGateRing(9.5, 0xffb03a);
const gateNext = buildGateRing(7, 0xffd98a);
scene.add(gateBig, gateNext);
const falling = [];

let f = newFlight(plan);
let radio = '"Counterpoise Seven, Kestrel keeper: sled rail greased, valley is yours."';
let bannerSub = 'EVERY CRATE YOU DROP MOVES HER BALANCE';
let gateLabel = '';
const keys = {};
let mouseTrim = 0;

function resetFlight() {
  f = newFlight(plan);
  // Two crates already dropped on the way in: she is tail-heavy
  // and the call is live. This is the cover moment.
  dropNextCrate(f); dropNextCrate(f);
  f.gatesHit = 2;
  slideSled(f, 0.35);
  radio = '"Two away and she\'s pitching up on me — sled forward, sled forward."';
  syncCrates();
}
function syncCrates() {
  air.crateMeshes.forEach((m, i) => { m.visible = f.crates[i].aboard; });
}

function checklist() {
  return [
    { text: `Thread the ${GATES_TOTAL} balance gates`, done: f.gatesHit >= GATES_TOTAL },
    { text: `Drop ${contract.cargo} for ${contract.keeper}`, done: f.droppedCount >= 4 },
    { text: 'Answer the balance call', done: !!f.call },
    { text: `Land ${contract.strip} inside the envelope`, done: f.phase === 'debrief' },
  ];
}

function hudState() {
  const { cg, massKg } = flightCg(f);
  const fc = cgForecast(f);
  return {
    altFt: f.altFt, spdKt: f.spdKt, hdg: f.hdg, score: f.score, bannerSub,
    checklist: checklist(), cg, sled: f.sled, crates: f.crates, forecast: fc,
    cgOk: cg >= 2.02 && cg <= 2.46,
    cgState: cg > 2.46 ? 'AFT OF LIMIT' : cg < 2.02 ? 'FORWARD OF LIMIT' : 'IN ENVELOPE',
    massKg, stallKt: stallKt(f), tendency: pitchTendency(f),
    vsiFpm: f.vsiFpm, throttle: f.throttle, fuelL: f.fuelL, hull: f.hull,
    radio, gateLabel, call: f.call,
    callTitle: `⚠ YOUR CALL — CG ${cg.toFixed(2)} M AND WALKING AFT`,
    callOptions: f.phase === 'call' ? callOptions(cg, contract.payCr) : null,
  };
}

function setChrome({ left = true, right = true, cg = true, gauges = true, radioOn = true, banner = true }) {
  document.getElementById('leftPanel').style.display = left ? 'block' : 'none';
  document.getElementById('rightPanel').style.display = right ? 'block' : 'none';
  document.getElementById('cgPanel').style.display = cg ? 'block' : 'none';
  document.getElementById('gauges').style.display = gauges ? 'flex' : 'none';
  document.getElementById('radio').style.display = radioOn ? 'block' : 'none';
  document.getElementById('banner').style.display = banner ? 'block' : 'none';
  document.getElementById('scoreBig').style.display = banner ? 'block' : 'none';
}

function poseCover() {
  document.getElementById('altBox').style.display = 'block';
  document.getElementById('spdBox').style.display = 'block';
  air.group.visible = true;
  air.group.position.set(0, 34, 0);
  air.group.rotation.set(0.05, -0.9, 0.3);
  gateBig.visible = gateNext.visible = true;
  gateBig.position.set(20, 36, -16);
  gateBig.rotation.y = -0.9;
  gateNext.position.set(42, 42, -34);
  gateNext.rotation.y = -0.9;
  camera.position.set(-11, 38, 9);
  camera.lookAt(4, 33, -4);
  gateLabel = `GATE ${f.gatesHit + 1}/${GATES_TOTAL} · CG ${flightCg(f).cg.toFixed(2)} M AFT`;
  document.getElementById('sortieTitle').textContent =
    `CONTRACT #${contract.n}/48 · ${contract.strip} · ${contract.crateKg} KG`;
  document.getElementById('windLine').innerHTML =
    `<b>${wind.id}</b> — ${wind.kt} kt ${wind.dir}, gust ${wind.gustKt} kt<br>` +
    `Load plan <b>${plan.id}</b>: nose crates leave first,<br>every drop walks her CG aft.<br>` +
    `Cargo ${contract.cargo} for ${contract.keeper} · pay ${contract.payCr} cr`;
  setChrome({});
}

function poseCockpit() {
  air.group.visible = false;
  gateBig.visible = gateNext.visible = false;
  f.altFt = 640; f.spdKt = 71; f.hdg = 270; f.phase = 'final';
  camera.position.set(8, 16, -112);
  camera.lookAt(8, 0, -20);
  gateLabel = '';
  bannerSub = 'KESTREL 09 FINAL · PAPI 2W 2R · CG 2.41 M AFT';
  document.getElementById('cockpit').style.display = 'block';
  document.getElementById('annunciators').innerHTML =
    Array.from({ length: 14 }, (_, i) =>
      `<div class="annun ${i === 3 || i === 10 ? 'red' : i % 3 === 0 ? 'lit' : ''}"></div>`).join('');
  document.getElementById('pfdAlt').textContent = '640 FT';
  document.getElementById('pfdSpd').textContent = '71 KT · HDG 270°';
  document.getElementById('ndLabel').textContent = 'KESTREL 09 · 0.8 NM';
  document.getElementById('warnSmall').textContent = 'CG AFT — SLED FWD';
  document.getElementById('warnBig').textContent = `${flightCg(f).cg.toFixed(2)} M`;
  document.getElementById('warnSub').textContent = 'SLIDE THE SLED — Q · TRIM HELD +4°';
  setChrome({ left: false, right: false, cg: false, gauges: false, radioOn: false });
  document.getElementById('altBox').style.display = 'none';
  document.getElementById('spdBox').style.display = 'none';
}

function poseHangar() {
  air.group.visible = true;
  gateBig.visible = gateNext.visible = false;
  f.altFt = 1240; f.spdKt = 0; f.hdg = 90;
  air.group.position.set(44, 3.0, 40);
  air.group.rotation.set(0, 2.4, 0);
  camera.position.set(29, 6.5, 23);
  camera.lookAt(46, 3.5, 42);
  gateLabel = '';
  bannerSub = 'THE BOARD — 48 CONTRACTS, EVERY ONE A BALANCE PROBLEM';
  renderHangar(contract);
  document.getElementById('hangar').style.display = 'block';
  setChrome({ left: false, right: false, cg: false, gauges: false, radioOn: false });
}

function poseDebrief() {
  air.group.visible = true;
  gateBig.visible = gateNext.visible = false;
  f.phase = 'debrief';
  f.altFt = 1240; f.spdKt = 34; f.hdg = 90;
  air.group.position.set(8, 3.0, -2);
  air.group.rotation.set(0, 2.8, 0);
  camera.position.set(-1, 5, -14);
  camera.lookAt(8, 3, 0);
  gateLabel = '';
  bannerSub = 'SHE LANDED BALANCED — THE SLED EARNED ITS KEEP';
  const { cg } = flightCg(f);
  const g = gradeLanding({ sinkFpm: 82, centreM: 0.6, threshKt: 56, cgAtTouch: cg,
    rollM: 224, gatesHit: 6, gatesTotal: GATES_TOTAL });
  renderDebrief({ ...g, strip: contract.strip, sinkFpm: 82, centreM: 0.6, threshKt: 56,
    cgAtTouch: cg, rollM: 224, gatesHit: 6, gatesTotal: GATES_TOTAL,
    cratesLanded: f.crates.filter(c => c.aboard).length, payCr: contract.payCr,
    cgTrace: f.cgTrace,
    note: '"Balanced all the way down, Seven. Kestrel keeper signs the manifest — sled rail strain noted, tea is on."' });
  document.getElementById('debrief').style.display = 'block';
  setChrome({ left: false, right: false, cg: false, gauges: false, radioOn: false });
}

function applyCall(key) {
  if (f.phase !== 'call') return;
  f.call = key;
  if (key === '1') { f.sled = 1.30; radio = '"Sled full forward — feel her settle. Rail strain logged."'; }
  if (key === '2') {
    const tail = [...f.crates].reverse().find(c => c.aboard);
    if (tail) { tail.aboard = false; f.droppedCount++; }
    radio = '"Tail crate away early. The valley floor can keep that one."';
  }
  if (key === '3') { f.trim = 0.85; radio = '"Trim hard, fly her aft. Stall margin is thin — mind the speed."'; }
  f.phase = 'final';
  f.score += 350;
  syncCrates();
}

function dropCrate() {
  const res = dropNextCrate(f);
  if (!res) { radio = '"Bay is empty, Seven. Nothing left to balance with."'; return; }
  const chute = buildParachuteCrate();
  chute.position.copy(air.group.position).add(new THREE.Vector3(0, -2.2, 0));
  scene.add(chute);
  falling.push({ mesh: chute, vy: -1.5, sway: Math.random() * 6 });
  f.score += 420;
  radio = `"Crate away — CG walked ${res.shiftCm.toFixed(0)} cm aft to ${res.cgAfter.toFixed(2)} m. Sled, Seven, sled."`;
  syncCrates();
}

addEventListener('keydown', e => {
  keys[e.code] = true;
  if (e.code === 'Space') { e.preventDefault(); dropCrate(); }
  if (['Digit1', 'Digit2', 'Digit3'].includes(e.code)) applyCall(e.code.slice(-1));
  if (e.code === 'KeyC') {
    const ck = document.getElementById('cockpit');
    if (ck.style.display === 'block') { ck.style.display = 'none'; poseCover(); }
    else poseCockpit();
  }
  if (e.code === 'KeyH') {
    const h = document.getElementById('hangar');
    if (h.style.display === 'block') { h.style.display = 'none'; poseCover(); }
    else poseHangar();
  }
  if (e.code === 'Enter') poseDebrief();
  if (e.code === 'KeyR') {
    document.getElementById('debrief').style.display = 'none';
    document.getElementById('hangar').style.display = 'none';
    document.getElementById('cockpit').style.display = 'none';
    resetFlight(); poseCover();
  }
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('mousemove', e => { mouseTrim = (e.clientX / innerWidth - 0.5) * 2; });

resetFlight();
if (sceneNo === 2) poseCockpit();
else if (sceneNo === 3) poseHangar();
else if (sceneNo === 4) poseDebrief();
else poseCover();
renderHud(hudState());

window.__counterpoise = {
  get state() {
    const { cg } = flightCg(f);
    return { phase: f.phase, throttle: f.throttle, bank: f.bank, spdKt: f.spdKt,
      hdg: f.hdg, fuelL: f.fuelL, droppedCount: f.droppedCount, call: f.call,
      trim: f.trim, gatesHit: f.gatesHit, score: f.score, cg, sled: f.sled };
  },
  totalStrips: STRIPS.length, totalContracts: CONTRACTS.length,
  totalApproaches: TOTAL_APPROACHES, totalRefits: REFITS.length, totalMedals: TOTAL_MEDALS,
};

let last = performance.now(), hudTimer = 0, t = 0;
function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.max(0, Math.min(0.5, (now - last) / 1000)); last = now; t += dt;
  const input = {
    roll: (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0),
    pitch: (keys.ArrowUp || keys.KeyW ? 1 : 0) - (keys.ArrowDown || keys.KeyS ? 1 : 0),
    throttle: (keys.ShiftLeft || keys.ShiftRight ? 1 : 0) - (keys.ControlLeft || keys.ControlRight ? 1 : 0),
    sled: (keys.KeyE ? 1 : 0) - (keys.KeyQ ? 1 : 0),
    trim: mouseTrim * 0.4,
  };
  if (!frozenPose && (f.phase === 'call' || f.phase === 'final')) {
    const steps = Math.max(1, Math.ceil(dt / 0.05));
    for (let i = 0; i < steps; i++) stepFlight(f, input, dt / steps, wind);
  }
  air.prop.rotation.z += dt * (14 + f.throttle * 46);
  air.propDisc.material.opacity = 0.06 + f.throttle * 0.08;
  air.beacon.material.color.setHex(Math.sin(t * 6) > 0 ? 0xff3333 : 0x661111);
  air.ailerons[0].rotation.x = f.bank * 0.7;
  air.ailerons[1].rotation.x = -f.bank * 0.7;
  air.elevator.rotation.x = -pitchTendency(f) * 0.02 - f.trim * 0.25;
  // The brass sled rides its rail: station 1.30..3.20 -> z -1.35..2.45.
  air.sled.position.z = -1.35 + (f.sled - 1.30) / 1.90 * 3.8;
  if (sceneNo === 1 && f.phase !== 'debrief') {
    air.group.rotation.z = 0.3 + f.bank * 0.55 + Math.sin(t * 1.3) * 0.012;
    air.group.rotation.x = 0.06 - pitchTendency(f) * 0.008;
    air.group.position.y = 34 + Math.sin(t * 0.9) * 0.35;
    gateBig.rotation.z = Math.sin(t * 0.7) * 0.05;
  }
  for (let i = falling.length - 1; i >= 0; i--) {
    const c = falling[i];
    c.vy = Math.max(-6.5, c.vy - dt * 3);
    c.mesh.position.y += c.vy * dt;
    c.mesh.position.x += Math.sin(t * 1.6 + c.sway) * dt * 1.4;
    c.mesh.rotation.z = Math.sin(t * 1.6 + c.sway) * 0.16;
    if (c.mesh.position.y < terrainHeight(c.mesh.position.x, c.mesh.position.z) + 0.6) {
      scene.remove(c.mesh); falling.splice(i, 1);
    }
  }
  hudTimer += dt;
  if (hudTimer > 0.25) { hudTimer = 0; renderHud(hudState()); }
  renderer.render(scene, camera);
}
requestAnimationFrame(animate);
