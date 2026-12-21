// COUNTERPOISE dashboard: eight lit gauges, the CG envelope plot
// with a live balance dot and next-drop forecast, sortie checklist,
// priced YOUR CALL, valley minimap, hangar ledger, graded debrief
// with the CG trace, and the cockpit frame. Every number is live.
import { CG_FWD, CG_AFT, CONTRACTS, REFITS, STRIPS } from './cg-ledger.js';

const $ = id => document.getElementById(id);
const fmt = n => Math.round(n).toLocaleString('en-US');

export function gaugeSvg(label, value, frac, warn) {
  const a = -120 + Math.max(0, Math.min(1, frac)) * 240;
  const rad = (a - 90) * Math.PI / 180;
  const x = 40 + Math.cos(rad) * 26, y = 40 + Math.sin(rad) * 26;
  return `<svg viewBox="0 0 80 80" class="gauge">
    <circle cx="40" cy="40" r="36" fill="#10161d" stroke="${warn ? '#ff5a3c' : '#c9973f'}" stroke-width="2.5"/>
    ${[0, 0.25, 0.5, 0.75, 1].map(t => {
      const ta = (-120 + t * 240 - 90) * Math.PI / 180;
      return `<line x1="${40 + Math.cos(ta) * 30}" y1="${40 + Math.sin(ta) * 30}" x2="${40 + Math.cos(ta) * 34}" y2="${40 + Math.sin(ta) * 34}" stroke="#e8dcc0" stroke-width="2"/>`;
    }).join('')}
    <line x1="40" y1="40" x2="${x}" y2="${y}" stroke="${warn ? '#ff5a3c' : '#ffd98a'}" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="40" cy="40" r="4.5" fill="#c9973f"/>
    <text x="40" y="66" text-anchor="middle" fill="#e8dcc0" font-size="10.5" font-weight="bold">${label}</text>
    <text x="40" y="30" text-anchor="middle" fill="#ffffff" font-size="12.5" font-weight="bold">${value}</text>
  </svg>`;
}

// The signature instrument: side profile of the freighter with the
// CG dot on its rail, envelope limits, crate stations and the sled.
export function cgEnvelopeSvg(cg, sled, crates, forecast) {
  const X = station => 26 + (station - 1.1) / (3.5 - 1.1) * 268;
  const inEnv = cg >= CG_FWD && cg <= CG_AFT;
  const dotCol = inEnv ? '#57e389' : '#ff5a3c';
  const crateMarks = crates.map((c, i) => c.aboard
    ? `<rect x="${X(c.station) - 7}" y="34" width="14" height="15" rx="2" fill="#a97a45" stroke="#5a4230"/><text x="${X(c.station)}" y="45" text-anchor="middle" font-size="9" fill="#fff" font-weight="bold">${Math.round(c.kg / 10)}</text>`
    : `<rect x="${X(c.station) - 7}" y="34" width="14" height="15" rx="2" fill="none" stroke="#5a6a72" stroke-dasharray="3 2"/>`).join('');
  const fc = forecast ? `<circle cx="${X(forecast.cgAfter)}" cy="76" r="6" fill="none" stroke="#ffb03a" stroke-width="2.5" stroke-dasharray="4 3"/>
    <line x1="${X(cg)}" y1="76" x2="${X(forecast.cgAfter)}" y2="76" stroke="#ffb03a" stroke-width="2.5" marker-end="url(#arr)"/>
    <text x="${X(forecast.cgAfter)}" y="96" text-anchor="middle" font-size="10" fill="#ffb03a" font-weight="bold">next drop ${forecast.cgAfter.toFixed(2)} m</text>` : '';
  return `<svg viewBox="0 0 320 108" class="cgplot">
    <defs><marker id="arr" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
      <path d="M0,0 L7,3.5 L0,7 z" fill="#ffb03a"/></marker></defs>
    <rect x="${X(CG_FWD)}" y="24" width="${X(CG_AFT) - X(CG_FWD)}" height="62" fill="#57e389" opacity="0.14"/>
    <line x1="${X(CG_FWD)}" y1="20" x2="${X(CG_FWD)}" y2="90" stroke="#57e389" stroke-width="2"/>
    <line x1="${X(CG_AFT)}" y1="20" x2="${X(CG_AFT)}" y2="90" stroke="#ff5a3c" stroke-width="2.5"/>
    <text x="${X(CG_FWD)}" y="14" text-anchor="middle" font-size="10" fill="#57e389" font-weight="bold">FWD ${CG_FWD.toFixed(2)}</text>
    <text x="${X(CG_AFT)}" y="14" text-anchor="middle" font-size="10" fill="#ff5a3c" font-weight="bold">AFT ${CG_AFT.toFixed(2)}</text>
    <path d="M14 58 L60 40 L250 40 L306 54 L306 62 L250 66 L60 66 Z" fill="#f3e5c8" opacity="0.9"/>
    <rect x="${X(sled) - 11}" y="58" width="22" height="11" rx="2" fill="#c9973f" stroke="#7a5a1e"/>
    <text x="${X(sled)}" y="82" text-anchor="middle" font-size="9.5" fill="#ffd98a" font-weight="bold">SLED</text>
    ${crateMarks}
    <circle cx="${X(cg)}" cy="76" r="8" fill="${dotCol}" stroke="#10161d" stroke-width="2.5"/>
    <text x="${X(cg)}" y="80" text-anchor="middle" font-size="10" font-weight="bold" fill="#10161d">CG</text>
    ${fc}
    <text x="14" y="104" font-size="10" fill="#e8dcc0">nose</text>
    <text x="306" y="104" text-anchor="end" font-size="10" fill="#e8dcc0">tail</text>
  </svg>`;
}

export function renderHud(s) {
  $('altBig').textContent = fmt(s.altFt);
  $('spdBig').textContent = `${Math.round(s.spdKt)} KT`;
  $('hdgBig').textContent = `HDG ${String(Math.round(s.hdg)).padStart(3, '0')}°`;
  $('scoreBig').textContent = fmt(s.score);
  $('bannerSub').textContent = s.bannerSub;
  $('checklist').innerHTML = s.checklist.map(c =>
    `<div class="check ${c.done ? 'done' : ''}">${c.done ? '✓' : '○'} ${c.text}</div>`).join('');
  $('cgPlot').innerHTML = cgEnvelopeSvg(s.cg, s.sled, s.crates, s.forecast);
  $('cgReadout').innerHTML =
    `CG <b class="${s.cgOk ? 'ok' : 'bad'}">${s.cg.toFixed(2)} m</b> · ${s.cgState} · mass ${fmt(s.massKg)} kg<br>` +
    `stall ${s.stallKt.toFixed(0)} kt · pitch held ${s.tendency >= 0 ? '+' : ''}${s.tendency.toFixed(1)}° · sled ${s.sled.toFixed(2)} m (Q/E)`;
  $('gauges').innerHTML = [
    gaugeSvg('ALT', fmt(s.altFt), s.altFt / 3000),
    gaugeSvg('SPD KT', Math.round(s.spdKt), s.spdKt / 150, s.spdKt < s.stallKt + 6),
    gaugeSvg('HDG', String(Math.round(s.hdg)).padStart(3, '0'), s.hdg / 360),
    gaugeSvg('VSI', Math.round(s.vsiFpm / 10) * 10, 0.5 + s.vsiFpm / 2400),
    gaugeSvg('THR', `${Math.round(s.throttle * 100)}%`, s.throttle),
    gaugeSvg('FUEL L', Math.round(s.fuelL), s.fuelL / 240, s.fuelL < 45),
    gaugeSvg('CG M', s.cg.toFixed(2), (s.cg - 1.9) / 0.75, !s.cgOk),
    gaugeSvg('HULL', `${Math.round(s.hull)}%`, s.hull / 100, s.hull < 55),
  ].join('');
  $('radio').textContent = s.radio;
  $('gateLabel').textContent = s.gateLabel;
  $('gateLabel').style.display = s.gateLabel ? 'block' : 'none';
  if (s.callOptions) {
    $('callPanel').style.display = 'block';
    $('callTitle').textContent = s.callTitle;
    $('callOptions').innerHTML = s.callOptions.map(o =>
      `<div class="callopt ${s.call === o.key ? 'picked' : ''}"><b>[${o.key}] ${o.label}</b><span>${o.detail}</span></div>`).join('');
  } else $('callPanel').style.display = 'none';
  $('minimap').innerHTML = minimapSvg(s);
}

function minimapSvg(s) {
  const dots = STRIPS.slice(0, 10).map((st, i) => {
    const x = 52 + Math.sin(i * 2.4) * 34, y = 14 + i * 10.5;
    return `<circle cx="${x}" cy="${y}" r="3" fill="${i === 0 ? '#ffd98a' : '#7fb2d9'}"/>
      <text x="${x + 6}" y="${y + 3}" font-size="8" fill="#cfe3ee">${st.id.split(' ')[0]}</text>`;
  }).join('');
  const px = 52 + Math.sin(s.hdg * Math.PI / 180) * 16, py = 58 - Math.cos(s.hdg * Math.PI / 180) * 16;
  return `<svg viewBox="0 0 118 118">
    <circle cx="59" cy="59" r="56" fill="#0d2733" stroke="#c9973f" stroke-width="2"/>
    <path d="M30 112 C 44 80, 38 52, 54 30 C 64 16, 60 8, 66 2" stroke="#2e7fa8" stroke-width="6" fill="none" opacity="0.8"/>
    ${dots}
    <path d="M59 66 L${px} ${py}" stroke="#ffd98a" stroke-width="2.5"/>
    <circle cx="59" cy="66" r="4.5" fill="#e8641c" stroke="#fff"/>
    <text x="59" y="12" text-anchor="middle" font-size="10" fill="#ffd98a" font-weight="bold">N · VALLEY</text>
  </svg>`;
}

export function renderHangar(contract) {
  const start = Math.max(0, Math.min(41, contract.n - 4));
  const rows = CONTRACTS.slice(start, start + 6).map(c =>
    `<tr class="${c.n === contract.n ? 'now' : ''}"><td>#${c.n}</td><td>${c.strip}</td><td>${c.cargo}</td>
     <td>${c.plan}</td><td>${c.crateKg} kg</td><td>${c.payCr} cr</td></tr>`).join('');
  $('hangarBody').innerHTML = `
    <h2>KESTREL HANGAR — COUNTERPOISE BOARD</h2>
    <p class="hangarSub">48 contracts · 16 strips × 5 load plans × 3 winds = 240 approaches · 720 medals.
    Every drop walks her CG aft — the sled buys it back.</p>
    <table><tr><th>#</th><th>Strip</th><th>Cargo</th><th>Load plan</th><th>Crates</th><th>Pay</th></tr>${rows}</table>
    <div class="refits">${REFITS.map(r => `<div class="refit"><b>${r.id}</b><span>${r.effect} · ${r.costCr} cr</span></div>`).join('')}</div>`;
}

export function renderDebrief(d) {
  const trace = d.cgTrace.map((t, i) =>
    `<span class="traceStep">drop ${t.drop}: ${t.kg} kg @ ${t.station.toFixed(2)} m → CG ${t.cgAfter.toFixed(2)} m</span>`).join(' ');
  $('debriefBody').innerHTML = `
    <div class="gradeBadge">${d.grade}<span>${d.score}/100 · ${d.medal}</span></div>
    <h2>TOUCHDOWN — ${d.strip}</h2>
    <div class="debriefGrid">
      <div>SINK<b>${d.sinkFpm} FPM</b></div><div>CENTRELINE<b>${d.centreM} M</b></div>
      <div>THRESHOLD<b>${d.threshKt} KT</b></div><div>CG AT TOUCH<b>${d.cgAtTouch.toFixed(2)} M</b></div>
      <div>ROLL-OUT<b>${d.rollM} M</b></div><div>GATES<b>${d.gatesHit}/${d.gatesTotal}</b></div>
      <div>CRATES LANDED<b>${d.cratesLanded}/6</b></div><div>PAY<b>${d.payCr} CR</b></div>
    </div>
    <p class="traceLine">${trace || 'No crates dropped — she landed as loaded.'}</p>
    <p class="debriefNote">${d.note}</p>`;
}
