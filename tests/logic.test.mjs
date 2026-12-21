// COUNTERPOISE logic checks: composition, CG walking aft on every
// nose-first drop, sled authority, stall penalty, landing grade.
import assert from 'node:assert';
import { STRIPS, LOAD_PLANS, WINDS, CONTRACTS, REFITS, computeCg, cgState,
         callOptions, gradeLanding, TOTAL_APPROACHES, TOTAL_MEDALS } from '../game/src/cg-ledger.js';
import { newFlight, dropNextCrate, slideSled, flightCg, stallKt, pitchTendency, cgForecast } from '../game/src/balance-flight-model.js';

let n = 0;
const ok = (name, cond) => { assert(cond, name); n++; console.log('PASS', name); };

ok('composition 16/5/3/240/48/9/720',
  STRIPS.length === 16 && LOAD_PLANS.length === 5 && WINDS.length === 3 &&
  TOTAL_APPROACHES === 240 && CONTRACTS.length === 48 && REFITS.length === 9 && TOTAL_MEDALS === 720);
ok('every contract names strip, cargo, keeper, plan',
  CONTRACTS.every(c => c.strip && c.cargo && c.keeper && c.plan && c.payCr > 0));

const f = newFlight(LOAD_PLANS[2]); // TAIL-HEAVY
const cg0 = flightCg(f).cg;
ok('tail-heavy loads inside envelope', cg0 > 2.02 && cg0 < 2.46);
let prev = cg0, walked = true;
for (let i = 0; i < 4; i++) {
  const r = dropNextCrate(f);
  if (!(r.cgAfter > prev)) walked = false;
  prev = r.cgAfter;
}
ok('every nose-first drop walks CG aft', walked);
ok('four drops push CG toward aft limit', prev > cg0 + 0.08);
const fc = cgForecast(f);
ok('forecast matches the next drop', fc && Math.abs(fc.cgAfter - computeCg(f.crates.filter(c => c.aboard).slice(1), f.sled).cg) < 1e-9);
const cgBeforeSled = flightCg(f).cg;
slideSled(f, -0.95);
ok('sled full forward pulls CG back inside', flightCg(f).cg < cgBeforeSled - 0.05 && cgState(flightCg(f).cg) === 'IN ENVELOPE');
slideSled(f, 5);
ok('sled clamps at aft rail end', f.sled === 3.20);
slideSled(f, -5);
ok('sled clamps at forward rail end', f.sled === 1.30);

const fAft = newFlight(LOAD_PLANS[3]); // ANVIL AFT
dropNextCrate(fAft); dropNextCrate(fAft); dropNextCrate(fAft);
ok('aft CG raises stall speed', stallKt(fAft) > stallKt(newFlight(LOAD_PLANS[1])) + 2);
ok('aft CG pitches her up uncorrected', pitchTendency(fAft) > 1.5);
fAft.trim = 1;
ok('trim fights the pitch tendency', pitchTendency(fAft) < pitchTendency({ ...fAft, trim: 0 }));

const opts = callOptions(2.41, 155);
ok('three priced call options', opts.length === 3 && opts.every(o => o.label && o.detail));
const good = gradeLanding({ sinkFpm: 96, centreM: 0.7, threshKt: 57, cgAtTouch: 2.3, rollM: 238, gatesHit: 5, gatesTotal: 6 });
const bad = gradeLanding({ sinkFpm: 420, centreM: 4, threshKt: 74, cgAtTouch: 2.5, rollM: 430, gatesHit: 1, gatesTotal: 6 });
ok('balanced landing grades A/B, aft slam grades worse', good.score >= 74 && bad.score < good.score - 25);

console.log(`LOGIC ${n}/${n} PASS`);
