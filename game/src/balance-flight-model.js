// COUNTERPOISE flight model: the balance IS the flight model.
// Pitch moment comes from where the CG sits against the wing's
// aerodynamic centre (2.24 m). Drop a nose crate and she pitches up;
// drop a tail crate and the nose falls. The sled and the trim tab
// are the two hands you hold her level with.
import { computeCg, cgState, CG_FWD, CG_AFT } from './cg-ledger.js';

export const AERO_CENTRE = 2.24;
export const SLED_MIN = 1.30;
export const SLED_MAX = 3.20;

export function newFlight(plan) {
  return {
    crates: plan.crates.map(c => ({ ...c, aboard: true })),
    sled: 2.25,
    trim: 0,            // -1 nose-down .. +1 nose-up trim tab
    throttle: 0.62,
    spdKt: 96,
    altFt: 1480,
    hdg: 63,
    bank: 0,
    pitch: 0,
    vsiFpm: 0,
    fuelL: 210,
    hull: 100,
    gatesHit: 0,
    droppedCount: 0,
    score: 18450,
    phase: 'call',
    call: null,
    cgTrace: [],
  };
}

export function aboardCrates(f) { return f.crates.filter(c => c.aboard); }
export function flightCg(f) { return computeCg(aboardCrates(f), f.sled); }

// Stall speed rises when heavy and when the CG runs aft: the tail
// has to push down harder, and the wing pays for it.
export function stallKt(f) {
  const { cg, massKg } = flightCg(f);
  return 46 + (massKg - 1900) / 55 + Math.max(0, cg - AERO_CENTRE) * 58;
}

// Pitch tendency in degrees the pilot must hold against, right now.
export function pitchTendency(f) {
  const { cg } = flightCg(f);
  return (cg - AERO_CENTRE) * 26 - f.trim * 5.2;
}

export function dropNextCrate(f) {
  // Crates leave nose-first: the manifest is loaded that way, which
  // is exactly why every drop walks the CG aft.
  const crate = f.crates.find(c => c.aboard);
  if (!crate) return null;
  const before = flightCg(f).cg;
  crate.aboard = false;
  f.droppedCount++;
  const after = flightCg(f).cg;
  f.cgTrace.push({ drop: f.droppedCount, kg: crate.kg, station: crate.station, cgBefore: before, cgAfter: after });
  return { crate, cgBefore: before, cgAfter: after, shiftCm: (after - before) * 100 };
}

export function slideSled(f, delta) {
  f.sled = Math.max(SLED_MIN, Math.min(SLED_MAX, f.sled + delta));
  return f.sled;
}

export function stepFlight(f, input, dt, wind) {
  const { cg, massKg } = flightCg(f);
  f.throttle = Math.max(0, Math.min(1, f.throttle + input.throttle * dt * 1.7));
  if (input.sled) slideSled(f, input.sled * dt * 1.7);
  f.trim = Math.max(-1, Math.min(1, f.trim + input.trim * dt * 3.2));

  const targetBank = input.roll * 0.62;
  f.bank += (targetBank - f.bank) * Math.min(1, dt * 5.5);
  f.hdg = (f.hdg + f.bank * dt * 26 + 360) % 360;

  // The balance fights you: uncorrected aft CG pitches her up,
  // bleeds speed, and walks her toward the stall.
  const tendency = pitchTendency(f);
  const pilotPitch = input.pitch * 9;
  f.pitch += ((tendency + pilotPitch) - f.pitch) * Math.min(1, dt * 2.4);

  const gust = wind ? Math.sin(performance.now() / 700) * wind.gustKt * 0.14 : 0;
  const cruise = 52 + f.throttle * 74 - (massKg - 1900) / 26;
  f.spdKt += (cruise - f.pitch * 1.15 + gust - f.spdKt) * Math.min(1, dt * 0.9);
  f.vsiFpm = f.pitch * 96 + (f.throttle - 0.55) * 620;
  f.altFt = Math.max(180, f.altFt + f.vsiFpm * dt / 60);
  f.fuelL = Math.max(0, f.fuelL - dt * (0.55 + f.throttle * 1.5));
  return { cg, massKg, state: cgState(cg), stall: stallKt(f), tendency };
}

export function cgForecast(f) {
  // What the next drop does to the balance, before you commit.
  const next = f.crates.find(c => c.aboard);
  if (!next) return null;
  const now = flightCg(f).cg;
  const rest = aboardCrates(f).filter(c => c !== next);
  const after = computeCg(rest, f.sled).cg;
  return { crate: next, cgNow: now, cgAfter: after, shiftCm: (after - now) * 100,
           stateAfter: cgState(after), fwdLimit: CG_FWD, aftLimit: CG_AFT };
}
