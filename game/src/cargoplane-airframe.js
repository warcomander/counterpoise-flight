// COUNTERPOISE airframe: a high-wing valley freighter built from
// shaped parts — tapered fuselage, greenhouse cabin, open cargo bay
// with the six manifest crates visible, tail wheel, spatted gear.
// The sled rail under the belly is the game's signature: a brass
// ballast block that visibly slides fore and aft.
import * as THREE from '../vendor/three.module.min.js';

const M = (color, opts = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.08, flatShading: true, ...opts });

export function buildCargoPlane() {
  const plane = new THREE.Group();
  const cream = M(0xf3e5c8), teal = M(0x14665e), orange = M(0xe8641c),
        dark = M(0x23272e), glass = M(0x9fd4e8, { roughness: 0.15, metalness: 0.35 }),
        brass = M(0xc9973f, { roughness: 0.35, metalness: 0.65 }),
        crateWood = M(0xa97a45), crateDark = M(0x7d5a33);

  // Fuselage: lathed profile, fat at the cabin, tapering to the tail.
  const profile = [
    [0.02, -3.4], [0.42, -3.25], [0.62, -2.7], [0.78, -1.9], [0.86, -0.9],
    [0.88, 0.1], [0.82, 1.0], [0.66, 1.9], [0.44, 2.7], [0.24, 3.3], [0.05, 3.7],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const fus = new THREE.Mesh(new THREE.LatheGeometry(profile, 14), cream);
  fus.rotation.x = Math.PI / 2; // lathe axis -> +Z tail, nose at -Z
  plane.add(fus);

  // Teal cheatline + orange belly band.
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.885, 0.885, 1.15, 14, 1, true), teal);
  band.rotation.x = Math.PI / 2; band.position.z = -0.35; plane.add(band);
  const belly = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.62, 2.6, 12, 1, true, Math.PI * 1.15, Math.PI * 0.7), orange);
  belly.rotation.x = Math.PI / 2; belly.position.set(0, -0.12, 0.9); plane.add(belly);

  // Engine cowling + spinner + three-blade prop.
  const cowl = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.66, 0.85, 14), teal);
  cowl.rotation.x = Math.PI / 2; cowl.position.z = -3.35; plane.add(cowl);
  const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.55, 12), orange);
  spinner.rotation.x = -Math.PI / 2; spinner.position.z = -4.0; plane.add(spinner);
  const prop = new THREE.Group(); prop.position.z = -3.86;
  for (let i = 0; i < 3; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.55, 0.05), dark);
    blade.position.y = 0.82;
    const holder = new THREE.Group(); holder.rotation.z = i * Math.PI * 2 / 3;
    blade.rotation.y = 0.5; holder.add(blade); prop.add(holder);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.3, 0.055), M(0xf5c542));
    tip.position.y = 1.48; tip.rotation.y = 0.5; holder.add(tip);
  }
  plane.add(prop);
  const propDisc = new THREE.Mesh(new THREE.CircleGeometry(1.66, 32),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.10, side: THREE.DoubleSide }));
  propDisc.position.z = -3.88; plane.add(propDisc);

  // Greenhouse cabin: glasshouse with framed panes.
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.72, 1.7), glass);
  cabin.position.set(0, 0.78, -1.55); plane.add(cabin);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.1, 1.85), teal);
  roof.position.set(0, 1.18, -1.55); plane.add(roof);
  for (const sx of [-0.54, 0.54]) for (let i = 0; i < 3; i++) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.72, 0.06), dark);
    post.position.set(sx, 0.78, -2.25 + i * 0.7); plane.add(post);
  }
  // Cabin side windows aft.
  for (const sx of [-0.83, 0.83]) for (let i = 0; i < 3; i++) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.34, 0.42), glass);
    win.position.set(sx, 0.42, -0.5 + i * 0.62); plane.add(win);
  }

  // High wing with dihedral tips, orange top, teal underside stripe.
  const wing = new THREE.Group(); wing.position.set(0, 1.22, -1.35);
  const centre = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.13, 1.55), cream);
  wing.add(centre);
  const ailerons = [];
  for (const s of [-1, 1]) {
    const outer = new THREE.Group(); outer.position.x = s * 1.7; outer.rotation.z = s * 0.09;
    const panel = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.11, 1.32), cream);
    panel.position.x = s * 1.45; outer.add(panel);
    const tipCap = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.13, 1.32), orange);
    tipCap.position.x = s * 2.72; outer.add(tipCap);
    const ail = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.06, 0.34), teal);
    ail.position.set(s * 1.9, 0, 0.8); outer.add(ail); ailerons.push(ail);
    const nav = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8),
      new THREE.MeshBasicMaterial({ color: s < 0 ? 0xff2a2a : 0x2aff66 }));
    nav.position.set(s * 2.95, 0.02, 0); outer.add(nav);
    wing.add(outer);
    // Wing struts down to the fuselage.
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.5, 6), dark);
    strut.position.set(s * 1.55, 0.45, -1.5); strut.rotation.z = s * 1.12; plane.add(strut);
  }
  plane.add(wing);

  // Tail: fin with orange rudder, stabiliser with elevators.
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.35, 1.15), teal);
  fin.position.set(0, 0.78, 3.15); fin.rotation.x = -0.18; plane.add(fin);
  const rudder = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.1, 0.55), orange);
  rudder.position.set(0, 0.72, 3.78); plane.add(rudder);
  const stab = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.09, 0.85), cream);
  stab.position.set(0, 0.32, 3.35); plane.add(stab);
  const elevator = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.06, 0.4), teal);
  elevator.position.set(0, 0.32, 3.92); plane.add(elevator);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xff3333 }));
  beacon.position.set(0, 1.52, 3.05); plane.add(beacon);

  // Fixed gear: spatted legs, big tundra tyres, tail wheel.
  const wheels = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.5, 6), dark);
    leg.position.set(s * 0.95, -1.05, -1.15); leg.rotation.z = s * 0.42; plane.add(leg);
    const spat = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.95, 1.25), orange);
    spat.position.set(s * 1.28, -1.62, -1.15); plane.add(spat);
    const tyre = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.3, 16), dark);
    tyre.rotation.z = Math.PI / 2; tyre.position.set(s * 1.28, -1.95, -1.15);
    plane.add(tyre); wheels.push(tyre);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.32, 12), brass);
    hub.rotation.z = Math.PI / 2; hub.position.copy(tyre.position); plane.add(hub);
  }
  const tailWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 12), dark);
  tailWheel.rotation.z = Math.PI / 2; tailWheel.position.set(0, -0.62, 3.45); plane.add(tailWheel);

  // Open cargo bay: six manifest crates in a row, nose crate first.
  const crateMeshes = [];
  for (let i = 0; i < 6; i++) {
    const crate = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.62, 0.58), i % 2 ? crateDark : crateWood);
    crate.add(box);
    for (const e of [-0.3, 0.3]) {
      const batten = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.09, 0.62), dark);
      batten.position.y = e; crate.add(batten);
    }
    const stencil = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.3, 0.02), cream);
    stencil.position.set(0, 0, -0.3); crate.add(stencil);
    crate.position.set(0, -0.78, -0.9 + i * 0.68);
    plane.add(crate); crateMeshes.push(crate);
  }
  // Bay rails.
  for (const s of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 4.3), dark);
    rail.position.set(s * 0.46, -0.44, 0.8); plane.add(rail);
  }

  // THE SLED: brass ballast block on a belly rail, slides fore/aft.
  const sledRail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 3.6), dark);
  sledRail.position.set(0, -1.22, 0.55); plane.add(sledRail);
  const sled = new THREE.Group();
  const block = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.42, 0.85), brass);
  sled.add(block);
  const blockStripe = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.12, 0.87), orange);
  sled.add(blockStripe);
  sled.position.set(0, -1.42, 0.55);
  plane.add(sled);

  plane.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
  return { group: plane, prop, propDisc, ailerons, elevator, rudder, beacon, crateMeshes, sled, wheels };
}

// A dropped crate under a round canopy, swinging as it falls.
export function buildParachuteCrate() {
  const g = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.62, 0.58), M(0xa97a45));
  g.add(box);
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(1.05, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2),
    M(0xe8641c, { side: THREE.DoubleSide }));
  canopy.position.y = 1.55; canopy.scale.y = 0.55; g.add(canopy);
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + Math.PI / 4;
    const line = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.5, 4), M(0x333333));
    line.position.set(Math.cos(a) * 0.55, 0.85, Math.sin(a) * 0.55);
    line.rotation.z = Math.cos(a) * 0.62; line.rotation.x = -Math.sin(a) * 0.62;
    g.add(line);
  }
  return g;
}
