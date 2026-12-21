// COUNTERPOISE ledger: 16 valley strips, 5 load plans, 3 winds,
// 240 approaches, 48 named contracts, 9 refits, 720 medals.
// Every crate aboard sits at a station (metres aft of datum); dropping
// one moves the centre of gravity, and the ballast sled is how you
// buy the balance back. All numbers the HUD shows come from here.

export const STRIPS = [
  { id: 'KESTREL 09', town: 'Kestrel Ford', elevFt: 1240, lenM: 640, slope: 1.2, surface: 'asphalt' },
  { id: 'VESPER 14', town: 'Vesper Hollow', elevFt: 2180, lenM: 520, slope: 2.4, surface: 'gravel' },
  { id: 'MILLRACE 27', town: 'Millrace', elevFt: 860, lenM: 710, slope: 0.6, surface: 'asphalt' },
  { id: 'OTTER 03', town: 'Otter Bend', elevFt: 640, lenM: 580, slope: 1.0, surface: 'grass' },
  { id: 'HALCYON 18', town: 'Halcyon Reach', elevFt: 1520, lenM: 600, slope: 1.8, surface: 'gravel' },
  { id: 'BRAMBLE 31', town: 'Bramblewick', elevFt: 980, lenM: 540, slope: 2.1, surface: 'grass' },
  { id: 'TARN 07', town: 'Tarnside', elevFt: 2640, lenM: 490, slope: 2.8, surface: 'gravel' },
  { id: 'LOWWATER 22', town: 'Lowwater', elevFt: 420, lenM: 760, slope: 0.4, surface: 'asphalt' },
  { id: 'FOXGLOVE 11', town: 'Foxglove', elevFt: 1310, lenM: 560, slope: 1.5, surface: 'grass' },
  { id: 'ANVIL 29', town: 'Anvil Creek', elevFt: 1890, lenM: 530, slope: 2.2, surface: 'gravel' },
  { id: 'SORREL 05', town: 'Sorrel Flats', elevFt: 730, lenM: 690, slope: 0.8, surface: 'asphalt' },
  { id: 'WREN 16', town: 'Wren Hollow', elevFt: 1670, lenM: 510, slope: 2.6, surface: 'grass' },
  { id: 'GALE 33', town: 'Gale Point', elevFt: 2050, lenM: 570, slope: 1.9, surface: 'gravel' },
  { id: 'MOSS 08', town: 'Mossgate', elevFt: 1110, lenM: 620, slope: 1.1, surface: 'grass' },
  { id: 'CINDER 24', town: 'Cinder Vale', elevFt: 2380, lenM: 500, slope: 3.0, surface: 'gravel' },
  { id: 'HERON 12', town: 'Heron Marsh', elevFt: 510, lenM: 730, slope: 0.5, surface: 'asphalt' },
];

// A load plan is where the six crates ride. Station = metres aft of
// datum; the CG envelope runs 2.02 m (forward limit) to 2.46 m (aft).
export const LOAD_PLANS = [
  { id: 'NOSE-HEAVY', crates: [ { kg: 180, station: 1.45 }, { kg: 160, station: 1.70 }, { kg: 140, station: 1.95 }, { kg: 120, station: 2.20 }, { kg: 100, station: 2.50 }, { kg: 80, station: 2.80 } ] },
  { id: 'EVEN KEEL', crates: [ { kg: 130, station: 1.45 }, { kg: 130, station: 1.70 }, { kg: 130, station: 1.95 }, { kg: 130, station: 2.20 }, { kg: 130, station: 2.50 }, { kg: 130, station: 2.80 } ] },
  { id: 'TAIL-HEAVY', crates: [ { kg: 80, station: 1.45 }, { kg: 100, station: 1.70 }, { kg: 120, station: 1.95 }, { kg: 140, station: 2.20 }, { kg: 160, station: 2.50 }, { kg: 180, station: 2.80 } ] },
  { id: 'ANVIL AFT', crates: [ { kg: 60, station: 1.45 }, { kg: 60, station: 1.70 }, { kg: 90, station: 1.95 }, { kg: 150, station: 2.20 }, { kg: 210, station: 2.50 }, { kg: 210, station: 2.80 } ] },
  { id: 'MEDIC RUN', crates: [ { kg: 210, station: 1.45 }, { kg: 150, station: 1.70 }, { kg: 90, station: 1.95 }, { kg: 90, station: 2.20 }, { kg: 120, station: 2.50 }, { kg: 120, station: 2.80 } ] },
];

export const WINDS = [
  { id: 'VALLEY CALM', kt: 4, gustKt: 3, dir: 'down-valley' },
  { id: 'CROSS SHEAR', kt: 14, gustKt: 9, dir: 'over the ridge' },
  { id: 'ROTOR', kt: 22, gustKt: 16, dir: 'off Cinder peak' },
];

const CARGO = ['clinic insulin', 'school roof tin', 'seed potatoes', 'mail sacks', 'generator coil',
  'wedding cake', 'survey theodolite', 'goat medicine', 'piano strings', 'bridge bolts',
  'exam papers', 'beehive frames', 'radio valves', 'winter tyres', 'midwife kit',
  'orchard grafts', 'ferry cable', 'stove bricks', 'library books', 'signal lamps',
  'vaccine cold-box', 'saw blades', 'honey supers', 'telegraph wire'];
const KEEPERS = ['Mara Voss', 'Tomas Rey', 'Ines Halden', 'Piotr Lan', 'Sefa Ade', 'Ruth Calloway',
  'Emil Brandt', 'Nadia Sorin', 'Old Fenwick', 'Lena Falk', 'Marco Iles', 'Aunt Bree'];

export const CONTRACTS = Array.from({ length: 48 }, (_, i) => {
  const strip = STRIPS[i % 16];
  const plan = LOAD_PLANS[i % 5];
  const wind = WINDS[i % 3];
  const crateKg = plan.crates.reduce((a, c) => a + c.kg, 0);
  return {
    n: i + 1,
    strip: strip.id,
    town: strip.town,
    cargo: CARGO[i % CARGO.length],
    keeper: KEEPERS[i % KEEPERS.length],
    plan: plan.id,
    wind: wind.id,
    crateKg,
    payCr: 90 + ((i * 37) % 140),
    gates: 4 + (i % 4),
  };
});

export const REFITS = [
  { id: 'LONG SLED RAIL', effect: 'ballast travel 1.9 m instead of 1.4 m', costCr: 240 },
  { id: 'HEAVY SLED', effect: 'sled 260 kg instead of 180 kg', costCr: 310 },
  { id: 'TRIM TAB SERVO', effect: 'trim answers twice as fast', costCr: 180 },
  { id: 'CG PLOTTER', effect: 'envelope dot shows drop forecast', costCr: 150 },
  { id: 'STOL WINGTIPS', effect: 'stall 4 kt slower at aft CG', costCr: 420 },
  { id: 'CARGO WINCH', effect: 'shift one crate a station in flight', costCr: 360 },
  { id: 'ROTOR DAMPERS', effect: 'gust pitch halved', costCr: 290 },
  { id: 'BIG RUDDER', effect: 'crosswind authority +30%', costCr: 210 },
  { id: 'FEATHER PROP', effect: 'glide 12% farther engine-out', costCr: 260 },
];

export const EMPTY_KG = 1120;
export const EMPTY_STATION = 2.34;
export const SLED_KG = 230;
export const CG_FWD = 2.02;
export const CG_AFT = 2.46;
export const TOTAL_APPROACHES = STRIPS.length * LOAD_PLANS.length * WINDS.length; // 240
export const TOTAL_MEDALS = TOTAL_APPROACHES * 3; // 720

// Centre of gravity from what is still aboard plus the sled position.
export function computeCg(cratesAboard, sledStation) {
  let moment = EMPTY_KG * EMPTY_STATION + SLED_KG * sledStation;
  let mass = EMPTY_KG + SLED_KG;
  for (const c of cratesAboard) { moment += c.kg * c.station; mass += c.kg; }
  return { cg: moment / mass, massKg: mass };
}

export function cgState(cg) {
  if (cg < CG_FWD) return 'FORWARD OF LIMIT';
  if (cg > CG_AFT) return 'AFT OF LIMIT';
  const margin = Math.min(cg - CG_FWD, CG_AFT - cg);
  return margin < 0.05 ? 'ON THE EDGE' : 'IN ENVELOPE';
}

// The priced call when a drop shoves the CG toward the aft limit.
export function callOptions(cgAfterDrop, payCr) {
  return [
    { key: '1', label: 'SLIDE THE SLED FULL FWD', detail: `sled to 1.30 m, CG back to ${(cgAfterDrop - 0.11).toFixed(2)} m, pay ${payCr} cr, sled rail strain +18%`, cost: 'rail strain' },
    { key: '2', label: 'DROP THE TAIL CRATE EARLY', detail: `lose the ${Math.round(payCr * 0.4)} cr crate, CG centred at 2.24 m, valley floor gets it`, cost: 'cargo' },
    { key: '3', label: 'FLY HER AFT AND TRIM HARD', detail: `keep every crate, pitch-up 6 deg held on trim, stall +7 kt, pay ${payCr} cr if you land it`, cost: 'stall margin' },
  ];
}

export function gradeLanding({ sinkFpm, centreM, threshKt, cgAtTouch, rollM, gatesHit, gatesTotal }) {
  let score = 100;
  score -= Math.max(0, (sinkFpm - 120) / 9);
  score -= centreM * 6;
  score -= Math.max(0, threshKt - 58) * 1.4;
  score -= Math.max(0, Math.abs(cgAtTouch - 2.24) - 0.1) * 90;
  score -= Math.max(0, rollM - 260) / 14;
  score -= (gatesTotal - gatesHit) * 4;
  score = Math.max(5, Math.min(100, Math.round(score)));
  const grade = score >= 88 ? 'A' : score >= 74 ? 'B' : score >= 58 ? 'C' : score >= 40 ? 'D' : 'E';
  const medal = score >= 88 ? 'GOLD' : score >= 74 ? 'SILVER' : score >= 58 ? 'BRONZE' : 'NONE';
  return { score, grade, medal };
}
