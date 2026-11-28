/* pit-road-card v1.1.0
 * An illustrated NASCAR dashboard card for Home Assistant (sibling to Pit Wall F1):
 * a floodlit speedway scene with Next Gen stock cars (Goodyear Eagle sidewalls)
 * racing counter-clockwise (right-to-left frontstretch view), a flashing Pace Car
 * under yellow caution, an elevated Starter Flagstand waving live track flags
 * (Green, Caution, Red, White, Checkered), scoring pylon tower, scrolling LED
 * ticker, stage tracker, Playoff Cutline standings, built-in Demo Mode controls,
 * configurable TV live delay, optional Race Lights / TV Backlight pill, and a
 * customizable Race-Week Spoiler Shield.
 *
 * Supports NASCAR Cup Series, Xfinity Series, and Craftsman Truck Series via the
 * nascar_sensor HACS integration (m3rg3d0wn/nascar-sensor), including automatic
 * multi-series header switching when multiple series are installed.
 * All artwork is original and drawn in code as SVG.
 */
const PRC_VERSION = '1.1.0';
const PRC_REVEAL_KEY = 'prc_revealed_rounds_v1';
const PRC_SHIELD_KEY = 'prc_shield_enabled_v1';
const PRC_DELAY_KEY = 'prc_shield_hours_v1';
const PRC_SCOPE_KEY = 'prc_shield_scope_v1';
const PRC_DEFAULT_SCOPE = { practice: false, quali: true, race: true, standings: true };

const SERIES_LIST = [
  { key: 'cup', short: 'Cup', tag: 'Cup Series', label: 'NASCAR Cup Series' },
  { key: 'xfinity', short: 'Xfinity', tag: 'Xfinity Series', label: 'NASCAR Xfinity Series' },
  { key: 'truck', short: 'Truck', tag: 'Truck Series', label: 'NASCAR Craftsman Truck Series' },
];
const SERIES_BY_KEY = Object.fromEntries(SERIES_LIST.map((s) => [s.key, s]));

/* ---------- helpers ---------- */
const hx = (h) => {
  h = String(h || '#888888').replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16) || 0);
};
const shade = (h, a) => {
  const t = a < 0 ? 0 : 255, p = Math.abs(a);
  return '#' + hx(h).map((v) => Math.round((t - v) * p + v).toString(16).padStart(2, '0')).join('');
};
const lum = (h) => { const [r, g, b] = hx(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
const ink = (h) => (lum(h) > 0.6 ? '#14161C' : '#FFFFFF');
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const n1 = (v) => (Math.round(v * 10) / 10).toString();
const BAD = ['unavailable', 'unknown', '', null, undefined];
const rng = (seed) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };

const shortRace = (n) => String(n || '').replace(/\s*\(Demo\)\s*/i, '').trim();

/* ---------- art: Next Gen NASCAR Stock Car (side view, facing LEFT for counter-clockwise frontstretch, ~166 wide) ---------- */
function stockCarArt(c, num, accent, opts = {}) {
  const body = c || '#007AC2';
  const dark = shade(body, -0.42);
  const lite = shade(body, 0.34);
  const stripe = accent || lite;
  const tyreRing = opts.stealth ? '#6B7082' : '#FFD400'; // Goodyear Eagle yellow sidewalls
  // Safari-safe nested <g transform><g class="whl"> outside the horizontal flip so spin rolls counter-clockwise cleanly
  const wheel = (x) => `<g transform="translate(${x} -14.5)"><g class="whl">` +
    `<circle r="14.5" fill="#131419"/>` +
    `<circle r="12.2" fill="none" stroke="#252832" stroke-width="2"/>` +
    `<circle r="10.2" fill="none" stroke="${tyreRing}" stroke-width="1.9" stroke-dasharray="9 5"/>` +
    `<circle r="7.5" fill="#232630" stroke="#3B4050" stroke-width="1"/>` +
    `<path d="M-6.5 0H6.5M0-6.5V6.5M-4.6-4.6L4.6 4.6M-4.6 4.6L4.6-4.6" stroke="#4D5366" stroke-width="1.3"/>` +
    `<circle r="2.3" fill="${opts.stealth ? '#666' : '#FFD400'}"/></g></g>`;

  return `<g class="car">
    <g transform="translate(166 0) scale(-1 1)">
      <ellipse cx="78" cy="2" rx="88" ry="4.8" fill="#000" opacity=".42"/>
      <path d="M-6 -31 L1 -44 L7 -44 L5 -31 Z" fill="#1C1E26" stroke="#52586A" stroke-width="1"/>
      <path d="M-4 -43 L6 -43" stroke="#9EA5B8" stroke-width="1.2" opacity=".7"/>
      <path d="M2 -10 L0 -26 C2 -32 10 -34 22 -35 L42 -37 C52 -47 68 -50 92 -50 C106 -50 116 -44 128 -36 L154 -31 C160 -29 164 -23 164 -15 L164 -9 C164 -7 161 -6 157 -6 L6 -6 C2 -6 2 -8 2 -10 Z" fill="${body}"/>
      <path d="M2 -9 L164 -9 L167 -6.5 L166 -5 L1 -5 Z" fill="#181A22"/>
      <path d="M46 -46 C62 -49 86 -49 102 -46 L124 -36 L154 -30 L122 -33 L98 -44 C82 -46 62 -46 46 -44 Z" fill="${lite}" opacity=".38"/>
      <path d="M4 -21 L159 -24 L161 -18 L3 -14 Z" fill="${stripe}" opacity="${opts.stealth ? '.22' : '.88'}"/>
      <path d="M4 -15 L161 -18 L161 -14 L3 -11 Z" fill="${dark}" opacity=".75"/>
      <path d="M48 -37 C56 -45 70 -47 92 -47 C104 -47 112 -42 122 -35 L50 -34 Z" fill="#12141B"/>
      <path d="M107 -44 L121 -35 L116 -34 L103 -43 Z" fill="${stripe}" opacity=".85"/>
      <path d="M68 -45 H94 M68 -41 H96 M68 -37 H97 M74 -46 V-35 M82 -46 V-35 M90 -46 V-35" stroke="#2D313E" stroke-width="1"/>
      <rect x="76" y="-52" width="12" height="2.4" rx="1" fill="#1C1E26"/>
      <path d="M153 -28 L162 -25 L163 -20 L152 -22 Z" fill="#E9EEF7" opacity=".88"/>
      <path d="M159 -16 L164 -16 L164 -9 L159 -9 Z" fill="#101218"/>
      <rect x="46" y="-9.5" width="12" height="3.2" rx="1" fill="#9DA3B5"/>
      <path d="M14 -6 A17 17 0 0 1 48 -6 Z" fill="#101218"/>
      <path d="M113 -6 A17 17 0 0 1 147 -6 Z" fill="#101218"/>
    </g>
    <text x="80" y="-17.5" font-size="16" font-weight="900" font-style="italic" fill="${opts.stealth ? '#C9CDD8' : ink(body)}" stroke="${opts.stealth ? 'none' : 'rgba(0,0,0,.45)'}" stroke-width=".8" text-anchor="middle" font-family="inherit">${esc(num)}</text>
    ${wheel(36)}${wheel(135)}
  </g>`;
}

/* ---------- art: NASCAR Pace Car (facing LEFT, flashing amber/white strobes) ---------- */
function paceCarArt() {
  const wheel = (x) => `<g transform="translate(${x} -14)"><g class="whl"><circle r="14" fill="#14151A"/><circle r="10" fill="none" stroke="#E2E5EC" stroke-width="1.6" stroke-dasharray="10 5"/><circle r="6.5" fill="#2A2E3A"/><path d="M-5.5 0H5.5M0-5.5V5.5" stroke="#6D7385" stroke-width="1.5"/></g></g>`;
  return `<g class="car">
    <g transform="translate(166 0) scale(-1 1)">
      <ellipse cx="78" cy="2" rx="84" ry="4.5" fill="#000" opacity=".4"/>
      <path d="M4 -10 L2 -26 C4 -32 12 -34 24 -35 L44 -37 C54 -47 70 -50 94 -50 C108 -50 118 -44 130 -36 L154 -30 C160 -28 163 -22 163 -14 L163 -8 H4 Z" fill="#F2F4F8"/>
      <path d="M4 -20 H163 V-14 H4 Z" fill="#E10600"/>
      <path d="M4 -14 H163 V-10 H4 Z" fill="#007AC2"/>
      <path d="M50 -37 C58 -45 72 -47 94 -47 C106 -47 114 -42 124 -35 L52 -34 Z" fill="#1E222D"/>
      <rect x="70" y="-56" width="28" height="6" rx="2.5" fill="#222530"/>
      <rect class="flash" x="71" y="-56.5" width="12" height="5.5" rx="2" fill="#FFD400"/>
      <rect class="flash2" x="85" y="-56.5" width="12" height="5.5" rx="2" fill="#FFFFFF"/>
    </g>
    <text x="82" y="-22" font-size="8.5" font-weight="900" fill="#14161C" text-anchor="middle" letter-spacing=".5">PACE CAR</text>
    ${wheel(36)}${wheel(134)}
  </g>`;
}

/* ---------- art: Elevated Starter Flagstand + Flagman (left side at Start/Finish) ---------- */
function flagstandArt(flag, waving) {
  const pole = '<path d="M22 -52 V-96" stroke="#9C7A52" stroke-width="3" stroke-linecap="round"/>';
  const cloth = (fill, extra = '') => `<g class="flag"><path d="M23 -96 C36 -101 48 -91 62 -96 L62 -69 C48 -64 36 -74 23 -69 Z" fill="${fill}" ${extra}/></g>`;
  let f = '';
  if (flag === 'CHECKERED') f = pole + cloth('url(#prchk)', 'stroke="#111" stroke-width="1"');
  else if (flag === 'WHITE') f = pole + cloth('#F7F8FA', 'stroke="#9DA3B5" stroke-width="1"');
  else if (flag === 'YELLOW') f = pole + cloth('#FFD400');
  else if (flag === 'RED') f = pole + cloth('#E10600');
  else if (flag === 'GREEN') f = pole + cloth('#1FB35A');

  return `<g transform="translate(112 338)">
    <rect x="-4" y="0" width="8" height="145" fill="#464B58"/>
    <rect x="-28" y="-34" width="56" height="36" rx="4" fill="#232631" stroke="#5A6072" stroke-width="2.5"/>
    <rect x="-24" y="-12" width="48" height="10" fill="#FFD400"/>
    <text x="0" y="-4.5" font-size="7.5" font-weight="900" fill="#14161C" text-anchor="middle">STARTER</text>
    <g class="flagman ${waving ? 'waving' : ''}" transform="translate(0 -12)">
      <rect x="-12" y="-36" width="24" height="24" rx="8" fill="#1E60D5"/>
      <g class="arm"><path d="M11 -30 C19 -36 22 -44 22 -52" stroke="#1E60D5" stroke-width="6.5" fill="none" stroke-linecap="round"/>${f}</g>
      <circle cx="0" cy="-46" r="12" fill="#F2C9A0"/>
      <path d="M-13 -49 C-12 -60 12 -60 13 -49 Z" fill="#E10600"/>
      <circle cx="-4" cy="-45" r="2" fill="#231D1A"/><circle cx="4.5" cy="-45" r="2" fill="#231D1A"/>
      ${flag === 'RED' ? '<ellipse cx="0.2" cy="-39" rx="3" ry="2.4" fill="#5A2A22"/>' : '<path d="M-3.5 -40 q4 4 8 0" stroke="#5A2A22" stroke-width="2" fill="none" stroke-linecap="round"/>'}
    </g>
  </g>`;
}

function driverTag(tla, col, x, y) {
  const w = 48;
  return `<g transform="translate(${x - w / 2} ${y - 24})"><rect width="${w}" height="19" rx="6" fill="${col}" stroke="rgba(0,0,0,.35)"/><text x="${w / 2}" y="13.8" font-size="11.5" font-weight="800" text-anchor="middle" fill="${ink(col)}">${esc(tla || '')}</text><path d="M${w / 2 - 5} 19 l5 5 l5 -5z" fill="${col}"/></g>`;
}

/* ---------- Speedway Scene SVG ---------- */
const VB_W = 1000, VB_H = 560;
function sceneSVG(m) {
  const R = rng(44);
  const night = m.phase === 'night', dusk = m.phase === 'dusk';
  const lit = night || dusk;
  const sky = night ? ['#0A102B', '#1B224C', '#343060'] : dusk ? ['#2E3570', '#9C5C7E', '#F29B6B'] : ['#4DA8E4', '#8AC9F0', '#CFEBF9'];
  const caution = m.flag === 'YELLOW';
  const red = m.flag === 'RED';

  let s = `<defs>
    <linearGradient id="prsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset=".6" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[2]}"/></linearGradient>
    <linearGradient id="prasph" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${night ? '#262932' : '#3C404A'}"/><stop offset="1" stop-color="${night ? '#31343F' : '#4B4F5A'}"/></linearGradient>
    <linearGradient id="prbeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF6D8" stop-opacity=".28"/><stop offset="1" stop-color="#FFF6D8" stop-opacity="0"/></linearGradient>
    <radialGradient id="prpool" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFF6D8" stop-opacity=".2"/><stop offset="1" stop-color="#FFF6D8" stop-opacity="0"/></radialGradient>
    <pattern id="prchk" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#F4F4F4"/><rect width="6" height="6" fill="#16171B"/><rect x="6" y="6" width="6" height="6" fill="#16171B"/></pattern>
    <clipPath id="prtick"><rect x="112" y="286" width="736" height="24" rx="3"/></clipPath>
    <clipPath id="prpylon"><rect x="406" y="56" width="188" height="100" rx="5"/></clipPath>
  </defs>`;
  s += `<rect width="${VB_W}" height="${VB_H}" fill="url(#prsky)"/>`;

  if (night || dusk) {
    for (let i = 0; i < 44; i++) {
      s += `<circle class="star" style="animation-delay:${n1(R() * 4)}s" cx="${n1(R() * VB_W)}" cy="${n1(R() * 145)}" r="${n1(R() * 1.4 + 0.5)}" fill="#fff" opacity="${night ? 0.78 : 0.35}"/>`;
    }
    s += night
      ? `<circle cx="885" cy="54" r="19" fill="#F4EEDC"/><circle cx="894" cy="48" r="17" fill="${sky[0]}"/>`
      : `<circle cx="868" cy="148" r="32" fill="#FFC27A" opacity=".85"/>`;
  } else {
    s += `<circle cx="870" cy="60" r="30" fill="#FFE38A"/><circle cx="870" cy="60" r="46" fill="#FFE38A" opacity=".25"/>`;
  }

  // Tall Speedway stadium floodlights
  [[58, 108], [942, 108]].forEach(([x, top]) => {
    s += `<path d="M${x} 330 L${x} ${top + 20}" stroke="#565B66" stroke-width="5.5"/><rect x="${x - 26}" y="${top}" width="52" height="20" rx="3" fill="#3A3E48"/>`;
    for (let k = 0; k < 5; k++) s += `<circle cx="${x - 18 + k * 9}" cy="${top + 10}" r="3.4" fill="${lit ? '#FFF8DC' : '#8C929E'}"/>`;
    if (lit) s += `<path d="M${x - 24} ${top + 20} L${x < 500 ? 440 : 560} 480 L${x < 500 ? 110 : 890} 480 Z" fill="url(#prbeam)" opacity=".52"/>`;
  });

  // Scoring Pylon Tower
  s += `<rect x="444" y="152" width="8" height="32" fill="#4A4E58"/><rect x="548" y="152" width="8" height="32" fill="#4A4E58"/>
    <rect x="402" y="52" width="196" height="108" rx="7" fill="#161820" stroke="#4D5262" stroke-width="3"/>
    <g clip-path="url(#prpylon)">${m.pylon}</g>`;

  // Grandstand + tri-color NASCAR fascia (Yellow / Red / Blue)
  s += `<path d="M100 174 L860 174 L840 158 L120 158 Z" fill="${night ? '#2E3240' : '#D9DDE3'}"/>
    <rect x="100" y="172" width="253" height="5" fill="#FFD400"/><rect x="353" y="172" width="254" height="5" fill="#E10600"/><rect x="607" y="172" width="253" height="5" fill="#007AC2"/>
    <rect x="110" y="177" width="740" height="106" fill="${night ? '#252833' : '#8D96A3'}"/>`;
  const crowdCols = ['#FFD400', '#E10600', '#007AC2', '#F4F4F4', '#F47600', '#229971', '#A855F7'];
  for (let row = 0; row < 5; row++) {
    const y = 191 + row * 17;
    s += `<rect x="114" y="${y + 5}" width="732" height="5" fill="${night ? '#1B1E28' : '#7A838F'}"/>`;
    s += `<g class="crowd r${row % 3}">`;
    for (let x = 122 + (row % 2) * 5; x < 842; x += 11) {
      if (R() < 0.14) continue;
      const cc = crowdCols[Math.floor(R() * crowdCols.length)];
      s += `<circle cx="${n1(x)}" cy="${y}" r="3.6" fill="${night ? shade(cc, -0.22) : cc}"/>`;
    }
    s += '</g>';
  }
  if (lit) s += `<rect x="110" y="177" width="740" height="106" fill="url(#prpool)"/>`;

  // Scrolling LED Fascia Ticker
  const tick = esc(m.ticker);
  const dur = Math.max(16, Math.round(m.ticker.length * 0.3));
  s += `<rect x="108" y="282" width="744" height="32" rx="4" fill="#0E0F13"/><rect x="112" y="286" width="736" height="24" rx="3" fill="#15120A"/>
    <g clip-path="url(#prtick)"><g class="ticker" style="animation-duration:${dur}s"><text x="122" y="304" font-size="14.5" font-weight="700" fill="${m.tickerColor}" letter-spacing="1.4" font-family="'Courier New',monospace">${tick}&#160;&#160;&#160;&#9670;&#160;&#160;&#160;${tick}&#160;&#160;&#160;&#9670;&#160;&#160;&#160;</text></g></g>`;

  // SAFER Barrier wall + caution / red warning beacons
  s += `<rect x="0" y="314" width="1000" height="22" fill="${night ? '#CDD2DC' : '#E5E8EE'}"/><rect x="0" y="328" width="1000" height="5" fill="#FFD400"/>`;
  const beaconCol = red ? '#FF2A1F' : caution ? '#FFD400' : '#3C404A';
  const beaconCls = (red || caution) ? 'flash' : '';
  for (let x = 80; x < 920; x += 140) {
    s += `<circle cx="${x}" cy="319" r="4.2" fill="${beaconCol}" class="${beaconCls}"/>`;
  }

  // High-banked Speedway Asphalt + Double-Yellow Apron Line + Checkered Start/Finish (left side for right-to-left racing)
  s += `<rect x="0" y="336" width="1000" height="156" fill="url(#prasph)"/>
    <rect x="0" y="405" width="1000" height="4" fill="#000" opacity=".14"/>
    <rect x="0" y="472" width="1000" height="3.5" fill="#FFD400"/><rect x="0" y="479" width="1000" height="3.5" fill="#FFD400"/>
    <polygon points="206,338 232,338 220,472 194,472" fill="url(#prchk)" opacity=".95"/>`;
  if (lit) s += `<ellipse cx="300" cy="422" rx="260" ry="58" fill="url(#prpool)"/><ellipse cx="700" cy="422" rx="260" ry="58" fill="url(#prpool)"/>`;

  // Cars (Next Gen stock cars + optional Pace Car)
  s += m.cars;

  // Infield Grass & Tri-Oval Apron
  s += `<rect x="0" y="492" width="1000" height="68" fill="${night ? '#1E4430' : dusk ? '#3E6F48' : '#4E9A55'}"/>`;
  for (let i = 0; i < 36; i++) s += `<path d="M${n1(R() * 1000)} ${n1(502 + R() * 52)} l3 -7 l3 7" stroke="${night ? '#2A5A3F' : '#63B06A'}" stroke-width="2" fill="none"/>`;

  // Pit Signboard (right)
  s += `<g transform="translate(932 548)"><path d="M0 0 V-118" stroke="#8B6A44" stroke-width="5"/>
    <rect x="-46" y="-176" width="92" height="86" rx="5" fill="#14161C" stroke="#FFD400" stroke-width="3"/>
    ${m.board.map((t, i) => `<text x="0" y="${-150 + i * 25}" font-size="${i === 1 ? 21 : 15}" font-weight="900" fill="${i === 1 ? '#FFD400' : '#F4F4F4'}" text-anchor="middle" font-family="'Courier New',monospace">${esc(t)}</text>`).join('')}</g>`;

  // Elevated Starter Flagstand
  s += flagstandArt(m.flag, m.waving);

  // Checkered Flag Victory Confetti
  if (m.confetti) {
    s += '<g class="confetti">';
    for (let i = 0; i < 46; i++) {
      const x = 440 + R() * 360, y = 240 + R() * 170;
      s += `<rect x="${n1(x)}" y="${n1(y)}" width="6" height="3" fill="${crowdCols[i % crowdCols.length]}" transform="rotate(${Math.round(R() * 180)} ${n1(x)} ${n1(y)})" style="animation-delay:-${n1(R() * 3)}s"/>`;
    }
    s += '</g>';
  }

  return `<svg viewBox="0 0 ${VB_W} ${VB_H}" class="scene ${m.live ? 'live' : ''} ${caution ? 'caution' : ''}" role="img" aria-label="NASCAR speedway scene">${s}</svg>`;
}

/* ---------- styles ---------- */
const CSS = `
:host{display:block;container-type:inline-size;-webkit-tap-highlight-color:transparent}
.card{position:relative;border-radius:24px;overflow:hidden;padding:16px 18px;
background:radial-gradient(ellipse 80% 70% at 30% 15%,#2A2D3A 0%,#1D1F29 55%,#15161D 100%);
font-family:Poppins,Nunito,'Segoe UI',Roboto,system-ui,sans-serif;color:#F2F3F7;user-select:none}
.card::before{content:'';position:absolute;left:0;right:0;top:0;height:4px;
background:linear-gradient(90deg,#FFD400 0 13%,#E10600 13% 26%,#007AC2 26% 39%,transparent 39%)}
.muted{color:#9EA3B5}
.grid{display:grid;grid-template-columns:1fr;gap:12px}
.hdr{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.title{font-size:30px;font-weight:900;letter-spacing:-.5px;line-height:1;font-style:italic;
text-shadow:0 1px 0 #B8BCCB,0 2px 0 #9DA2B3,0 3px 0 #82889B,0 6px 10px rgba(0,0,0,.45)}
.title i{color:#FFD400;font-style:italic}
.series-tag{font-size:10.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;padding:3px 9px;border-radius:7px;
background:rgba(255,212,0,.15);color:#FFD866;box-shadow:inset 0 0 0 1px rgba(255,212,0,.35)}
.series-sw{display:inline-flex;background:rgba(0,0,0,.28);border-radius:999px;padding:2px;gap:2px}
.series-sw button{font:inherit;font-size:11px;font-weight:800;border:0;background:none;color:#9EA3B5;padding:3px 9px;border-radius:999px;cursor:pointer}
.series-sw button.sel{background:#FFD400;color:#14161C}
.hdr .sub{font-size:13px}
.hdr .sp{flex:1}
.pill{font:inherit;display:inline-flex;align-items:center;gap:6px;border:0;border-radius:999px;padding:7px 12px;font-size:12.5px;font-weight:700;color:#F2F3F7;background:rgba(255,255,255,.09);cursor:pointer}
.pill:hover{background:rgba(255,255,255,.15)}
.pill svg{width:15px;height:15px}
.pill.red{background:#E10600;color:#fff}
.pill.demo{background:rgba(0,122,194,.28);color:#9FD8FF;box-shadow:inset 0 0 0 1px rgba(0,122,194,.6)}
.pill.warn{background:rgba(255,196,0,.16);color:#FFD866;box-shadow:inset 0 0 0 1px rgba(255,212,0,.4)}
.scenewrap{position:relative;margin:2px -4px 0;border-radius:18px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.35);background:#0F1016}
.scene{width:100%;height:auto;display:block;aspect-ratio:${VB_W}/${VB_H}}
.panel{background:rgba(255,255,255,.055);border-radius:18px;padding:12px 14px;position:relative}
.panel h3{margin:0 0 8px;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#9EA3B5;font-weight:700;display:flex;align-items:center;gap:8px}
.panel h3 .sp{flex:1}
.k{font-size:11px;letter-spacing:.12em;text-transform:uppercase;font-weight:700;color:#9EA3B5}
.status .gp{display:flex;align-items:center;gap:10px;margin-top:4px}
.status .gp b{font-size:20px;line-height:1.12;font-weight:800}
.cd{display:flex;gap:8px;margin-top:10px;align-items:flex-end;flex-wrap:wrap}
.cd .u{background:#0F1016;border-radius:10px;padding:6px 9px 4px;text-align:center;min-width:46px;box-shadow:inset 0 -2px 0 rgba(255,212,0,.75)}
.cd .u b{display:block;font-size:24px;font-weight:800;line-height:1;font-variant-numeric:tabular-nums;font-family:'Courier New',monospace}
.cd .u small{font-size:9.5px;letter-spacing:.1em;color:#9EA3B5;text-transform:uppercase}
.cd .lbl{font-size:13px;line-height:1.25;margin-left:2px;padding-bottom:4px}
.cd .lbl b{display:block;font-size:15px}
.line{font-size:12.5px;margin-top:8px;display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.warnrow{margin-top:8px;font-size:12px;padding:6px 10px;border-radius:10px;background:rgba(255,196,0,.12);color:#FFD866;display:flex;gap:6px;align-items:center;cursor:pointer}
.warnrow svg{width:16px;height:16px;flex:none}
.livehead{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.dot{width:10px;height:10px;border-radius:50%;background:#E10600;box-shadow:0 0 0 0 rgba(225,6,0,.7);animation:pulse 1.4s infinite}
.flagchip{font-size:11.5px;font-weight:800;padding:3px 10px;border-radius:8px;background:#1FB35A;color:#fff}
.flagchip.YELLOW{background:#FFD400;color:#14161C}
.flagchip.RED{background:#E10600;color:#fff}
.flagchip.WHITE{background:#F4F5F8;color:#14161C;box-shadow:0 0 10px rgba(255,255,255,.45)}
.flagchip.CHECKERED{background:#F4F4F4;color:#14161C}
.stages{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:9px}
.stg{border-radius:9px;padding:5px 7px;background:rgba(255,255,255,.05);font-size:10.5px;font-weight:700;display:flex;align-items:center;justify-content:space-between;color:#9EA3B5}
.stg.done{background:rgba(31,179,90,.14);color:#8CEBB0}
.stg.cur{background:rgba(255,212,0,.18);color:#FFE282;box-shadow:inset 0 0 0 1px rgba(255,212,0,.45)}
.bar{height:8px;border-radius:4px;background:rgba(255,255,255,.12);margin-top:8px;overflow:hidden}
.bar i{display:block;height:100%;border-radius:4px;background:linear-gradient(90deg,#FFD400,#E10600)}
.meta-row{display:flex;gap:10px;flex-wrap:wrap;margin-top:7px;font-size:11.5px;color:#B9BCCC}
.meta-row b{color:#F2F3F7}
.tower{display:grid;gap:6px;margin-top:10px}
.tower .r{display:grid;grid-template-columns:20px 30px 1fr auto;align-items:center;gap:8px;font-size:13.5px;font-weight:700}
.numbadge{font-size:11px;font-weight:900;font-style:italic;padding:2px 0;text-align:center;border-radius:6px}
.mfr{font-size:9.5px;font-weight:800;padding:1px 5px;border-radius:4px;background:rgba(255,255,255,.09);color:#C5C9D6;margin-left:5px;vertical-align:middle}
.tower .r small{font-weight:600;color:#9EA3B5;font-size:11.5px;font-variant-numeric:tabular-nums}
.rc{font-size:12px;margin-top:8px;color:#C9CCD8;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.wk{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:6px}
.wk .s{border-radius:12px;padding:7px 4px 6px;text-align:center;background:rgba(255,255,255,.05);font-size:11px;line-height:1.25}
.wk .s b{display:block;font-size:13.5px;font-weight:800}
.wk .s.done{opacity:.42}.wk .s.done b{text-decoration:line-through}
.wk .s.next{background:rgba(255,212,0,.15);box-shadow:inset 0 0 0 1px rgba(255,212,0,.45)}
.wk .s.live{background:#E10600;color:#fff}
.wk .s.race b{color:#FFD400}.wk .s.live.race b{color:#fff}
.tabs{display:inline-flex;background:rgba(0,0,0,.25);border-radius:999px;padding:2px}
.tabs button{font:inherit;font-size:11px;font-weight:700;border:0;background:none;color:#9EA3B5;padding:3px 10px;border-radius:999px;cursor:pointer}
.tabs button.sel{background:#FFD400;color:#14161C}
.st{display:grid;gap:5px}
.st .r{display:grid;grid-template-columns:18px 28px minmax(0,1fr) 52px;align-items:center;gap:8px;font-size:13px;cursor:pointer}
.st .r .p{font-weight:800;color:#9EA3B5;text-align:right;font-variant-numeric:tabular-nums}
.st .r .nm{display:flex;flex-direction:column;min-width:0}
.st .r .nm b{font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.15}
.st .r .tr{height:4px;border-radius:2px;background:rgba(255,255,255,.08);margin-top:3px;overflow:hidden}
.st .r .tr i{display:block;height:100%;border-radius:2px}
.st .r .pt{text-align:right;font-weight:800;font-variant-numeric:tabular-nums;line-height:1.1}
.st .r .pt small{display:block;font-weight:500;font-size:10px;color:#9EA3B5}
.cutline{display:flex;align-items:center;gap:6px;margin:2px 0;font-size:9.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#FFD400}
.cutline::before,.cutline::after{content:'';flex:1;height:1px;border-top:1px dashed rgba(255,212,0,.45)}
.duo{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.pod{display:flex;align-items:flex-end;justify-content:center;gap:8px;height:96px;margin-top:2px}
.pod .c{flex:1;max-width:92px;display:flex;flex-direction:column;align-items:center;gap:4px}
.pod .t{font-size:11.5px;font-weight:800;padding:2px 8px;border-radius:7px;white-space:nowrap}
.pod .b{width:100%;border-radius:8px 8px 3px 3px;background:linear-gradient(180deg,#3A3E4C,#2A2D38);display:flex;align-items:flex-start;justify-content:center;font-size:20px;font-weight:900;color:#D9DCE6;padding-top:4px}
.pod .b.p1{height:50px;background:linear-gradient(180deg,#B8902A,#7E621B);color:#FFF3C9}
.pod .b.p2{height:36px}.pod .b.p3{height:26px}
.pod .tm{font-size:10px;color:#9EA3B5;font-variant-numeric:tabular-nums}
.facts{display:grid;grid-template-columns:auto 1fr;gap:4px 10px;font-size:12.5px}
.facts dt{color:#9EA3B5}.facts dd{margin:0;font-weight:600}
.sea{display:grid;grid-template-columns:repeat(auto-fill,minmax(26px,1fr));gap:5px 3px;align-items:start}
.sea .rd{display:flex;flex-direction:column;align-items:center;gap:2px;font-size:9px;cursor:default}
.sea .rd .o{width:20px;height:20px;border-radius:50%;background:#2A2D38;border:2px solid #3A3E4C;display:flex;align-items:center;justify-content:center;font-size:8.5px;font-weight:800;color:#9EA3B5}
.sea .rd.done .o{border-color:#2EE66B;background:rgba(46,230,107,.16);color:#8CEBB0}
.sea .rd.shielded .o{border-color:#FFD400;background:#2A2618;color:#FFD866}
.sea .rd.next .o{border-color:#FFD400;background:#14161C;color:#fff;animation:pulse 1.6s infinite}
.shieldbox{border-radius:14px;padding:12px 12px 11px;background:rgba(255,196,0,.07);box-shadow:inset 0 0 0 1px rgba(255,212,0,.28);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:6px;min-height:92px}
.shieldbox.tall{min-height:140px;padding:16px 14px}
.shieldbox .sh-ic{width:28px;height:28px;border-radius:9px;background:rgba(255,212,0,.16);color:#FFD866;display:flex;align-items:center;justify-content:center}
.shieldbox .sh-ic svg{width:17px;height:17px}
.shieldbox .sh-t{font-size:13px;font-weight:800;color:#F6EDE0;line-height:1.2}
.shieldbox .sh-s{font-size:11.5px;color:#B9BCCC;line-height:1.35}
.shieldbox .sh-btn{margin-top:2px;font:inherit;font-size:11.5px;font-weight:700;border:0;border-radius:999px;padding:5px 12px;cursor:pointer;background:rgba(255,212,0,.18);color:#FFE28A;box-shadow:inset 0 0 0 1px rgba(255,212,0,.38);display:inline-flex;align-items:center;gap:5px}
.shieldbox .sh-btn:hover{background:rgba(255,212,0,.28)}
.shieldbox .sh-btn svg{width:14px;height:14px}
.foot{font-size:10.5px;margin-top:8px;opacity:.48;display:flex;gap:10px;justify-content:flex-end}
.right,.col{display:flex;flex-direction:column;gap:12px;min-width:0}
.right{container-type:inline-size}
@container (min-width: 900px){
  .grid{grid-template-columns:minmax(0,1.6fr) minmax(330px,1fr);grid-template-rows:auto minmax(0,1fr);column-gap:16px;row-gap:12px}
  .hdr{grid-column:1 / -1}
  .left{grid-column:1;grid-row:2;display:flex;flex-direction:column;gap:12px;min-width:0;min-height:0}
  .right{grid-column:2;grid-row:2;min-height:0}
  .scenewrap{display:flex;justify-content:center;align-items:center}
  .scene{max-width:100%}
  @media (min-height: 560px){
    .card{box-sizing:border-box;height:calc(100vh - var(--pr-offset, 56px));height:calc(100dvh - var(--pr-offset, 56px));display:flex;flex-direction:column}
    .grid{flex:1 1 auto;min-height:0}
    .scenewrap{flex:1 1 0;min-height:180px}
    .scene{height:100%;width:auto}
    .duo{flex:none}
    .right{overflow-y:auto;scrollbar-width:thin}
  }
}
@container (max-width: 899px){.left{display:contents}.hdr{order:0}.scenewrap{order:1}.right{order:2}.duo{order:3}}
@container (max-width: 520px){.card{padding:12px}.title{font-size:25px}.duo{grid-template-columns:1fr}.scenewrap{margin:2px -6px 0}.wk .s{padding:6px 2px}.wk .s b{font-size:12.5px}.cd .u b{font-size:21px}.cd .u{min-width:40px}}
/* sheet */
.sheet{position:fixed;inset:0;background:rgba(8,9,12,.65);display:none;align-items:center;justify-content:center;z-index:5;padding:14px}
.sheet.show{display:flex}
.box{background:#22242F;border-radius:22px;padding:16px 18px;box-shadow:0 18px 40px rgba(0,0,0,.5);width:min(560px,100%);max-height:100%;overflow:auto}
.box .bh{display:flex;align-items:center;gap:10px;margin-bottom:10px}
.box .bh b{font-size:19px;flex:1}
.box .x{font:inherit;border:0;background:rgba(255,255,255,.08);color:#F2F3F7;border-radius:50%;width:34px;height:34px;cursor:pointer;font-size:18px}
.sec{background:rgba(255,255,255,.05);border-radius:16px;padding:12px 14px;margin-top:10px}
.sec h4{margin:0 0 8px;font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:#9EA3B5;display:flex;gap:8px;align-items:center}
.sec h4 .sp{flex:1}
.sec p{margin:6px 0 0;font-size:12px;color:#9EA3B5;line-height:1.4}
.btns{display:flex;gap:6px;flex-wrap:wrap}
.b{font:inherit;font-size:13px;font-weight:700;border:0;border-radius:12px;padding:9px 12px;cursor:pointer;color:#F2F3F7;background:rgba(255,255,255,.09);display:inline-flex;align-items:center;gap:6px}
.b svg{width:17px;height:17px}
.b:active{transform:scale(.97)}
.b.pri{background:#FFD400;color:#14161C}.b.on{background:rgba(31,179,90,.25);box-shadow:inset 0 0 0 1px rgba(31,179,90,.6)}
.b.sel{background:#FFD400;color:#14161C}
.b[disabled]{opacity:.4;pointer-events:none}
.num{display:flex;align-items:center;gap:8px}
.num b{font-size:28px;font-weight:800;font-variant-numeric:tabular-nums;min-width:74px;text-align:center}
.toast{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);background:#0F1016;color:#fff;border-radius:12px;padding:8px 14px;font-size:13px;opacity:0;transition:opacity .25s;pointer-events:none;z-index:6}
.toast.show{opacity:1}
/* animations */
@keyframes pulse{0%{box-shadow:0 0 0 0 rgba(225,6,0,.6)}70%{box-shadow:0 0 0 8px rgba(225,6,0,0)}100%{box-shadow:0 0 0 0 rgba(225,6,0,0)}}
@keyframes tick{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@keyframes twinkle{0%,100%{opacity:.85}50%{opacity:.2}}
@keyframes cheer{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.5px)}}
@keyframes wave{0%,100%{transform:skewY(0)}50%{transform:skewY(-7deg) scaleX(.93)}}
@keyframes armwave{0%,100%{transform:rotate(0)}50%{transform:rotate(-16deg)}}
@keyframes drive{from{transform:translateX(1260px)}to{transform:translateX(-260px)}}
@keyframes spin{to{transform:rotate(-360deg)}}
@keyframes idle{0%,100%{transform:translateY(0)}50%{transform:translateY(-.8px)}}
@keyframes flash{0%,49%{opacity:1}50%,100%{opacity:.15}}
@keyframes fall{from{transform:translateY(-40px) rotate(0)}to{transform:translateY(140px) rotate(320deg)}}
.scene .ticker{transform-box:fill-box;animation:tick 22s linear infinite}
.scene .star{animation:twinkle 3.5s ease-in-out infinite}
.scene .crowd.r1{animation-delay:.25s}.scene .crowd.r2{animation-delay:.5s}
.scene.live .crowd{animation:cheer .95s ease-in-out infinite}
.scene .flagman.waving .arm{transform-box:fill-box;transform-origin:0% 100%;animation:armwave .95s ease-in-out infinite}
.scene .flagman .flag{transform-box:fill-box;transform-origin:0 50%;animation:wave .65s ease-in-out infinite}
.scene .racer{animation:drive var(--t,5s) linear infinite;animation-delay:var(--d,0s)}
.scene .racer .whl{transform-origin:0 0;animation:spin .22s linear infinite}
.scene.caution .racer .whl{animation-duration:.55s}
.scene .grid .car{animation:idle 1.6s ease-in-out infinite}
.scene .flash{animation:flash .55s steps(1) infinite}
.scene .flash2{animation:flash .55s steps(1) infinite .27s}
.scene .confetti rect{transform-box:fill-box;animation:fall 2.6s linear infinite}
@media (prefers-reduced-motion: reduce){.scene *{animation:none!important}}
`;

const ICON = {
  tune: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 17v2h6v-2H3M3 5v2h10V5H3m10 16v-2h8v-2h-8v-2h-2v6h2M7 9v2H3v2h4v2h2V9H7m14 4v-2H11v2h10m-6-4h2V7h4V5h-4V3h-2v6Z"/></svg>',
  warn: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M13 14h-2V9h2m0 9h-2v-2h2M1 21h22L12 2 1 21Z"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M8 5.14v14l11-7-11-7Z"/></svg>',
  shield: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4Zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8Z"/></svg>',
  eye: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5ZM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5Zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3Z"/></svg>',
};

/* ---------- card ---------- */
class PitRoadCard extends HTMLElement {
  setConfig(config) {
    const raw = Object.assign({}, config || {});
    const series = SERIES_BY_KEY[String(raw.series || 'cup').toLowerCase()] ? String(raw.series || 'cup').toLowerCase() : 'cup';
    this._baseConfig = raw;
    this._activeSeries = series;
    this._c = this._resolveConfig(series, raw);
    this._revealed = this._loadRevealed();
    this._shieldOn = this._loadShieldOn();
    this._shieldHours = this._loadShieldHours();
    this._shieldScope = this._loadShieldScope();
    this._tab = this._tab || 'drivers';
    if (this._c.height_offset != null) this.style.setProperty('--pr-offset', `${Number(this._c.height_offset) || 0}px`);
    this._built = false;
    if (this.shadowRoot) this.shadowRoot.innerHTML = '';
  }

  _resolveConfig(series, raw) {
    const p = `nascar_${series}`;
    const d = {
      title: 'Pit Road',
      series,
      series_switcher: 'auto', // 'auto' | true | false
      sun_entity: 'sun.sun',
      flag_status: `sensor.${p}_flag_status`,
      session_status: `sensor.${p}_session_status`,
      lap_count: `sensor.${p}_lap_count`,
      top_three: [`sensor.${p}_top_three_p1`, `sensor.${p}_top_three_p2`, `sensor.${p}_top_three_p3`],
      next_race: `sensor.${p}_next_race`,
      last_race: `sensor.${p}_last_race_results`,
      driver_standings: `sensor.${p}_driver_standings`,
      season_schedule: `sensor.${p}_season_schedule`,
      demo_mode: `switch.${p}_demo_mode`,
      demo_flag: `select.${p}_demo_flag`,
      no_spoiler: `switch.${p}_no_spoiler_mode`,
      live_delay: `number.${p}_live_delay`,
      lights: {},
      spoiler_shield: true,
      spoiler_delay_hours: 48,
      race_duration_hours: 3.5,
      spoiler_scope: {},
    };
    const merged = Object.assign({}, d, raw || {});
    // When switching series dynamically, re-bind default entity IDs unless user explicitly pinned overrides
    if (series !== (raw && raw.series ? String(raw.series).toLowerCase() : 'cup')) {
      ['flag_status', 'session_status', 'lap_count', 'top_three', 'next_race', 'last_race',
        'driver_standings', 'season_schedule', 'demo_mode', 'demo_flag', 'no_spoiler', 'live_delay'].forEach((k) => {
        if (!raw || raw[k] == null) merged[k] = d[k];
      });
    }
    merged.series = series;
    merged.lights = Object.assign({
      entity: merged.leds || '',
      active: merged.leds_active || '',
      toggle: '',
      label: 'TV Backlight',
    }, (raw || {}).lights || {});
    return merged;
  }

  getCardSize() { return 12; }
  static getStubConfig() { return { series: 'cup' }; }

  connectedCallback() {
    if (!this._timer) this._timer = setInterval(() => { if (this._hass) this._render(true); }, 1000);
  }
  disconnectedCallback() { clearInterval(this._timer); this._timer = null; }

  set hass(h) {
    this._hass = h;
    if (!this._built) this._build();
    const ids = this._watchIds();
    const sig = this._activeSeries + '|' + ids.map((e) => { const s = h.states[e]; return s ? s.state + '|' + s.last_updated : '-'; }).join(';');
    if (sig !== this._sig) { this._sig = sig; this._render(); }
  }

  _availableSeries() {
    if (!this._hass || !this._hass.states) return [this._activeSeries];
    const found = SERIES_LIST.map((s) => s.key).filter((k) => !!this._hass.states[`sensor.nascar_${k}_session_status`]);
    return found.length ? found : [this._activeSeries];
  }

  _watchIds() {
    const c = this._c;
    const extra = SERIES_LIST.map((s) => `sensor.nascar_${s.key}_session_status`);
    return [
      c.sun_entity, c.flag_status, c.session_status, c.lap_count, ...c.top_three,
      c.next_race, c.last_race, c.driver_standings, c.season_schedule,
      c.demo_mode, c.demo_flag, c.no_spoiler, c.live_delay,
      c.lights.entity, c.lights.active, c.lights.toggle, ...extra,
    ].filter(Boolean);
  }

  _build() {
    const root = this.shadowRoot || this.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${CSS}</style><div class="card"><div class="grid" id="main"></div><div class="sheet" id="sheet"></div><div class="toast" id="toast"></div></div>`;
    this._main = root.getElementById('main');
    this._slots = null;
    this._sheet = root.getElementById('sheet');
    this._toast = root.getElementById('toast');
    root.querySelector('.card').addEventListener('click', (e) => this._onClick(e));
    this._built = true;
  }

  /* ---------- state helpers ---------- */
  _st(e) { return e && this._hass && this._hass.states[e]; }
  _v(e) { const s = this._st(e); return s ? s.state : undefined; }
  _a(e, k) { const s = this._st(e); return s && s.attributes ? s.attributes[k] : undefined; }
  _ok(e) { return !BAD.includes(this._v(e)); }
  _tz() { return (this._hass && this._hass.config && this._hass.config.time_zone) || undefined; }
  _fmt(d, o) { try { return new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: this._tz() }, o)).format(d); } catch (_) { return new Intl.DateTimeFormat('en-US', o).format(d); } }
  _when(d) { return `${this._fmt(d, { weekday: 'short' })} ${this._fmt(d, { hour: 'numeric', minute: '2-digit' })}`; }

  _mode() {
    const st = String(this._v(this._c.session_status) || '').toLowerCase();
    if (['live', 'pre', 'finished'].includes(st)) return st;
    return 'idle';
  }

  _top3() {
    return this._c.top_three.map((e) => {
      if (!this._ok(e)) return null;
      const a = this._st(e).attributes || {};
      const tla = a.tla || this._v(e);
      return {
        tla,
        num: a.vehicle_number || '',
        name: a.full_name || tla,
        mfr: a.manufacturer || '',
        color: a.color || '#007AC2',
        accent: a.accent || '#FFFFFF',
        speed: a.last_lap_speed ? `${a.last_lap_speed} mph` : '',
        delta: a.delta || '',
      };
    }).filter(Boolean);
  }

  _weekend(now) {
    const raw = this._a(this._c.next_race, 'schedule') || [];
    const out = raw.map((ev) => {
      const start = ev.start_utc ? new Date(ev.start_utc) : null;
      if (!start || isNaN(start)) return null;
      const end = new Date(start.getTime() + 2 * 3600e3);
      const state = ev.state || (now >= end ? 'done' : now >= start ? 'live' : 'up');
      const isRace = /race/i.test(ev.short || ev.name || '');
      return { name: ev.name || ev.short || 'Session', short: ev.short || 'Session', start, end, state, isRace };
    }).filter(Boolean);
    out.sort((a, b) => a.start - b.start);
    const nx = out.find((s) => s.state !== 'done');
    if (nx && nx.state === 'up') nx.state = 'next';
    return out;
  }

  /* ---------- spoiler shield persistence & logic ---------- */
  _loadRevealed() {
    try { const raw = typeof localStorage !== 'undefined' && localStorage.getItem(PRC_REVEAL_KEY); if (raw) { const o = JSON.parse(raw); if (o && typeof o === 'object') return o; } } catch (_) {}
    return {};
  }
  _saveRevealed() { try { if (typeof localStorage !== 'undefined') localStorage.setItem(PRC_REVEAL_KEY, JSON.stringify(this._revealed || {})); } catch (_) {} }
  _loadShieldOn() {
    const defOn = this._c.spoiler_shield !== false && Number(this._c.spoiler_delay_hours) > 0;
    try { const raw = typeof localStorage !== 'undefined' && localStorage.getItem(PRC_SHIELD_KEY); if (raw === '0' || raw === 'false') return false; if (raw === '1' || raw === 'true') return true; } catch (_) {}
    return defOn;
  }
  _saveShieldOn() { try { if (typeof localStorage !== 'undefined') localStorage.setItem(PRC_SHIELD_KEY, this._shieldOn ? '1' : '0'); } catch (_) {} }
  _loadShieldHours() {
    const defH = Math.max(1, Math.min(168, Number(this._c.spoiler_delay_hours) || 48));
    try { const raw = typeof localStorage !== 'undefined' && localStorage.getItem(PRC_DELAY_KEY); const n = Number(raw); if (raw != null && isFinite(n) && n >= 1 && n <= 168) return Math.round(n); } catch (_) {}
    return defH;
  }
  _saveShieldHours() { try { if (typeof localStorage !== 'undefined') localStorage.setItem(PRC_DELAY_KEY, String(this._shieldHours)); } catch (_) {} }
  _loadShieldScope() {
    const base = Object.assign({}, PRC_DEFAULT_SCOPE, this._c.spoiler_scope || {});
    try {
      const raw = typeof localStorage !== 'undefined' && localStorage.getItem(PRC_SCOPE_KEY);
      if (raw) { const o = JSON.parse(raw); if (o && typeof o === 'object') Object.keys(PRC_DEFAULT_SCOPE).forEach((k) => { if (typeof o[k] === 'boolean') base[k] = o[k]; }); }
    } catch (_) {}
    return base;
  }
  _saveShieldScope() { try { if (typeof localStorage !== 'undefined') localStorage.setItem(PRC_SCOPE_KEY, JSON.stringify(this._shieldScope || PRC_DEFAULT_SCOPE)); } catch (_) {} }

  _sessShielded(runType, sc) {
    const s = String(runType || '').trim();
    if (!s) return !!sc.race;
    if (/practice/i.test(s)) return !!sc.practice;
    if (/qualif|quali/i.test(s)) return !!sc.quali;
    if (/race/i.test(s)) return !!sc.race;
    return !!sc.race;
  }
  _scopeSummary(sc) {
    const labels = [['practice', 'Practice'], ['quali', 'Quali'], ['race', 'Race'], ['standings', 'Standings']];
    const on = labels.filter(([k]) => sc[k]).map(([, l]) => l);
    return on.length ? on.join(', ') : 'nothing selected';
  }
  _delayLabel(h) { return h === 168 ? '7d' : `${h}h`; }
  _fmtShieldLeft(ms) {
    const m = Math.max(1, Math.ceil(ms / 60000));
    const h = Math.floor(m / 60), rm = m % 60;
    if (h >= 72) return `${Math.floor(h / 24)}d ${h % 24}h`;
    return h >= 1 ? `${h}h ${String(rm).padStart(2, '0')}m` : `${rm}m`;
  }
  _mysteryCars() {
    return [
      { tla: '?', color: '#3A3E4C', accent: '#6B7082', num: '?', stealth: true },
      { tla: '?', color: '#2F3340', accent: '#6B7082', num: '?', stealth: true },
      { tla: '?', color: '#3A3E4C', accent: '#6B7082', num: '?', stealth: true },
    ];
  }

  _spoilerInfo(now, mode) {
    const c = this._c;
    const none = { inWindow: false, active: false, revealed: false, hideSession: false, hidePodium: false, hideStandings: false, hideSeasonRound: null };
    const delayH = Number(this._shieldHours) || 0;
    const sc = this._shieldScope || PRC_DEFAULT_SCOPE;
    const anyScope = !!(sc.practice || sc.quali || sc.race || sc.standings);
    if (!this._shieldOn || !(delayH > 0) || !anyScope) return none;
    // Never auto-shield Demo Mode unless user explicitly keeps Demo Mode off (so Demo Mode is always testable!)
    if (this._a(c.session_status, 'demo_mode') === true && !this._c.shield_demo) return none;

    const durMs = (Number(c.race_duration_hours) || 3.5) * 3600e3;
    const delayMs = delayH * 3600e3;
    const nowMs = now.getTime();
    const runType = this._a(c.session_status, 'run_type') || 'Race';
    const isShieldedSess = mode !== 'idle' && this._sessShielded(runType, sc);
    const prefix = `${this._activeSeries}-${now.getFullYear()}`;

    // 1. Check completed last race within delay window
    const lastIso = this._a(c.last_race, 'race_date_utc');
    const lastStart = lastIso ? Date.parse(lastIso) : NaN;
    if (isFinite(lastStart)) {
      const revealAt = lastStart + durMs + delayMs;
      if (nowMs >= lastStart && nowMs < revealAt) {
        const round = String(this._a(c.last_race, 'round') || '');
        const raceName = shortRace(this._a(c.last_race, 'race_name') || 'Latest race');
        const key = `${prefix}-R${round || lastStart}`;
        const revealed = !!(this._revealed && this._revealed[key]);
        const hideSession = !revealed && isShieldedSess;
        const hidePodium = !revealed && !!sc.race;
        const hideStandings = !revealed && !!sc.standings;
        const hideSeasonRound = !revealed && !!sc.race && round ? round : null;
        if (hideSession || hidePodium || hideStandings || hideSeasonRound || revealed) {
          return {
            inWindow: true, active: !revealed && (hideSession || hidePodium || hideStandings || !!hideSeasonRound),
            revealed, key, round, raceName, revealAt, remainingMs: revealAt - nowMs,
            hideSession, hidePodium, hideStandings, hideSeasonRound,
          };
        }
      }
    }

    // 2. Check active race weekend window
    const nextIso = this._a(c.next_race, 'race_date_utc');
    const nextStart = nextIso ? Date.parse(nextIso) : NaN;
    if (isFinite(nextStart)) {
      const revealAt = nextStart + durMs + delayMs;
      const sched = this._a(c.next_race, 'schedule') || [];
      const watchedStarts = sched.filter((ev) => this._sessShielded(ev.short || ev.name, sc))
        .map((ev) => Date.parse(ev.start_utc)).filter((t) => isFinite(t));
      const firstWatched = watchedStarts.length ? Math.min(...watchedStarts) : nextStart;
      if ((isShieldedSess || nowMs >= firstWatched) && nowMs < revealAt) {
        const round = String(this._a(c.next_race, 'round') || '');
        const raceName = shortRace(this._a(c.next_race, 'race_name') || 'Race weekend');
        const key = `${prefix}-R${round || nextStart}`;
        const revealed = !!(this._revealed && this._revealed[key]);
        const afterRaceStart = nowMs >= nextStart || (mode !== 'idle' && /race/i.test(runType));
        const lastRound = String(this._a(c.last_race, 'round') || '');
        const hideSession = !revealed && isShieldedSess;
        const hidePodium = !revealed && !!sc.race && (afterRaceStart || (round && lastRound === round));
        const hideStandings = !revealed && !!sc.standings && (afterRaceStart || (round && lastRound === round));
        const hideSeasonRound = !revealed && !!sc.race && (afterRaceStart || (round && lastRound === round)) && round ? round : null;
        return {
          inWindow: true, active: !revealed && (hideSession || hidePodium || hideStandings || !!hideSeasonRound),
          revealed, key, round, raceName, revealAt, remainingMs: revealAt - nowMs,
          hideSession, hidePodium, hideStandings, hideSeasonRound,
        };
      }
    }
    return none;
  }

  _shieldBox(sp, title, tall) {
    const left = this._fmtShieldLeft(sp.remainingMs);
    return `<div class="shieldbox${tall ? ' tall' : ''}">
      <div class="sh-ic">${ICON.shield}</div>
      <div class="sh-t">${esc(title)}</div>
      <div class="sh-s">${esc(sp.raceName)} · reveals in <b>${esc(left)}</b></div>
      <button class="sh-btn" data-reveal="${esc(sp.key)}">${ICON.eye} Reveal now</button>
    </div>`;
  }

  /* ---------- render ---------- */
  _render(tickOnly) {
    if (!this._hass || !this._main) return;
    const now = new Date();
    const c = this._c;
    const mode = this._mode();
    const live = mode !== 'idle';
    const sp = this._spoilerInfo(now, mode);
    const hideSess = sp.hideSession;
    const wk = this._weekend(now);
    const nextS = wk.find((s) => s.state === 'next' || s.state === 'live');
    const raceDateIso = this._a(c.next_race, 'race_date_utc');
    const fallbackNext = !nextS && raceDateIso && !isNaN(Date.parse(raceDateIso)) && Date.parse(raceDateIso) > now.getTime()
      ? { name: 'Green Flag', short: 'Race', start: new Date(raceDateIso), isRace: true } : null;
    const cdTarget = nextS || fallbackNext;

    if (tickOnly) {
      const cd = this.shadowRoot.getElementById('cd');
      if (cd && cdTarget && !live) cd.innerHTML = this._cdHTML(cdTarget, now);
      if (now.getSeconds() !== 0) return;
    }

    const meta = SERIES_BY_KEY[this._activeSeries] || SERIES_LIST[0];
    const raceName = shortRace(this._a(c.flag_status, 'race_name') || this._a(c.next_race, 'race_name') || meta.label);
    const trackName = this._a(c.flag_status, 'track_name') || this._a(c.next_race, 'track_name') || '';
    const round = this._a(c.next_race, 'round');
    const total = this._a(c.next_race, 'total_races') || (this._a(c.season_schedule, 'races') || []).length;
    const isDemo = this._a(c.session_status, 'demo_mode') === true || this._v(c.demo_mode) === 'on';
    const rawFlag = String(this._v(c.flag_status) || 'INACTIVE').toUpperCase();

    // Sky lighting from sun.sun or local clock
    const sunSt = this._v(c.sun_entity);
    const hr = now.getHours();
    const phase = sunSt === 'below_horizon' ? 'night'
      : sunSt === 'above_horizon' ? (hr >= 18 || hr < 7 ? 'dusk' : 'day')
      : (hr >= 7 && hr < 17 ? 'day' : (hr >= 17 && hr < 19) || (hr >= 5 && hr < 7) ? 'dusk' : 'night');

    const top = this._top3();
    const lap = Number(this._v(c.lap_count)) || 0;
    const totalLaps = Number(this._a(c.lap_count, 'laps_in_race')) || Number(this._a(c.next_race, 'scheduled_laps')) || 0;
    const stageNum = Number(this._a(c.lap_count, 'stage_number')) || 0;

    const parkedCars = (list) => {
      const slots = [[260, 462, 1.12], [440, 398, 1.0], [620, 462, 1.12]];
      return '<g class="grid">' + [1, 0, 2].filter((i) => list[i]).map((i) => {
        const d = list[i], [x, y, k] = slots[i];
        return `<g transform="translate(${x} ${y}) scale(${k})">${stockCarArt(d.color, d.num, d.accent, d)}${driverTag(d.tla, d.color, 82, -60)}</g>`;
      }).join('') + '</g>';
    };

    let cars = '', flag = null, waving = false, confetti = false, board = ['NASCAR', '--', `R${round || '?'}`], ticker = '', tickerColor = '#FFB000', pylon = '';

    if (live) {
      if (hideSess) {
        cars = parkedCars(this._mysteryCars());
        flag = mode === 'finished' ? 'CHECKERED' : null;
        board = [raceName.slice(0, 7).toUpperCase(), 'HIDDEN', `R${sp.round || round || '?'}`];
        ticker = `SPOILER SHIELD ACTIVE · ${raceName.toUpperCase()} RESULTS HIDDEN · REVEALS IN ${this._fmtShieldLeft(sp.remainingMs).toUpperCase()}`;
        tickerColor = '#FFD400';
        pylon = `<text x="500" y="92" font-size="11.5" font-weight="800" fill="#FFD400" text-anchor="middle" letter-spacing="1.2">SPOILER SHIELD</text>
          <text x="500" y="116" font-size="15" font-weight="900" fill="#F4F4F4" text-anchor="middle" font-style="italic">RESULTS HIDDEN</text>
          <text x="500" y="138" font-size="12" font-weight="700" fill="#9EA3B5" text-anchor="middle">${esc(this._fmtShieldLeft(sp.remainingMs).toUpperCase())} LEFT</text>`;
      } else {
        flag = mode === 'finished' ? 'CHECKERED' : (['GREEN', 'YELLOW', 'RED', 'WHITE', 'CHECKERED'].includes(rawFlag) ? rawFlag : 'GREEN');
        waving = flag !== 'INACTIVE';
        const caution = flag === 'YELLOW';
        const red = flag === 'RED';
        const white = flag === 'WHITE';
        const chk = flag === 'CHECKERED';
        confetti = chk;

        if (red || mode === 'pre' || chk) {
          cars = parkedCars(top.length ? top : this._champTop());
        } else {
          const T = caution ? 10.5 : white ? 3.8 : 4.6;
          const lanes = [[462, 1.12, 0.48], [398, 1.0, 0.34], [462, 1.12, 0.16]];
          const drawn = [1, 0, 2].filter((i) => top[i]).map((i) => {
            const d = top[i], [y, k, frac] = lanes[i];
            const delay = -(T * frac);
            const lines = caution ? '' : '<path d="M180 -28 h48 M174 -16 h62 M186 -6 h40" stroke="#fff" stroke-width="2.2" opacity=".45"/>';
            return `<g class="racer" style="--t:${T}s;--d:${n1(delay)}s"><g transform="translate(0 ${y}) scale(${k})">${lines}${stockCarArt(d.color, d.num, d.accent)}${driverTag(d.tla, d.color, 82, -60)}</g></g>`;
          });
          cars = drawn.join('');
          if (caution) {
            cars += `<g class="racer" style="--t:${T}s;--d:${n1(-(T * 0.65))}s"><g transform="translate(0 462) scale(1.08)">${paceCarArt()}</g></g>`;
          }
        }

        board = [
          stageNum ? `STAGE ${stageNum}` : meta.short.toUpperCase(),
          lap ? `L${lap}` : (chk ? 'FINAL' : 'LIVE'),
          top[0] ? `P1 #${top[0].num || top[0].tla}` : `R${round || '?'}`,
        ];
        const rc = this._a(c.flag_status, 'race_control');
        ticker = !BAD.includes(rc) ? String(rc).toUpperCase() : `${flag} FLAG · ${raceName.toUpperCase()} · LAP ${lap}/${totalLaps}`;
        tickerColor = red ? '#FF4A3D' : caution ? '#FFD400' : white ? '#FFFFFF' : '#FFB000';

        const hdrCol = red ? '#FF4A3D' : caution ? '#FFD400' : white ? '#FFFFFF' : chk ? '#FFD400' : '#2EE66B';
        const hdrLbl = caution ? 'CAUTION · PACE' : red ? 'RED FLAG' : white ? 'FINAL LAP · WHITE' : chk ? 'CHECKERED · FINAL' : (stageNum ? `GREEN · STAGE ${stageNum}` : 'GREEN FLAG');
        pylon = `<text x="414" y="75" font-size="10.5" font-weight="800" fill="${hdrCol}" letter-spacing=".8">${esc(hdrLbl)}</text>` +
          (lap ? `<text x="586" y="75" font-size="10.5" font-weight="800" fill="#9EA3B5" text-anchor="end">L${lap}${totalLaps ? '/' + totalLaps : ''}</text>` : '');
        top.slice(0, 3).forEach((d, i) => {
          const y = 84 + i * 22;
          const lastNm = String(d.name || d.tla).split(' ').slice(-1)[0].toUpperCase().slice(0, 10);
          pylon += `<rect x="414" y="${y}" width="24" height="16" rx="4" fill="${d.color}"/>` +
            `<text x="426" y="${y + 12}" font-size="10.5" font-weight="900" fill="${ink(d.color)}" text-anchor="middle">${esc(d.num || i + 1)}</text>` +
            `<text x="444" y="${y + 12}" font-size="12" font-weight="800" fill="#F4F4F4">${esc(lastNm)}</text>` +
            `<text x="586" y="${y + 12}" font-size="10.5" fill="#A8ADBC" text-anchor="end">${esc(d.delta || '')}</text>`;
        });
      }
    } else {
      cars = parkedCars(sp.hideStandings ? this._mysteryCars() : this._champTop());
      board = [
        meta.short.toUpperCase().slice(0, 7),
        cdTarget ? this._boardLeft(cdTarget.start - now) : '--',
        `R${round || '?'}`,
      ];
      const parts = [`NEXT: ${raceName.toUpperCase()}`];
      if (trackName) parts.push(trackName.toUpperCase());
      if (cdTarget) parts.push(`GREEN FLAG ${this._when(cdTarget.start).toUpperCase()}`);
      if (!sp.hidePodium && this._ok(c.last_race)) {
        parts.push(`LAST WINNER: ${String(this._v(c.last_race)).toUpperCase()}`);
      }
      if (sp.active) parts.push(`SPOILER SHIELD ACTIVE · REVEALS IN ${this._fmtShieldLeft(sp.remainingMs).toUpperCase()}`);
      ticker = parts.join('  ·  ');

      if (sp.active) {
        pylon = `<text x="500" y="92" font-size="11.5" font-weight="800" fill="#FFD400" text-anchor="middle" letter-spacing="1.2">SPOILER SHIELD</text>
          <text x="500" y="116" font-size="15" font-weight="900" fill="#F4F4F4" text-anchor="middle" font-style="italic">RESULTS HIDDEN</text>
          <text x="500" y="138" font-size="12" font-weight="700" fill="#9EA3B5" text-anchor="middle">${esc(this._fmtShieldLeft(sp.remainingMs).toUpperCase())} LEFT</text>`;
      } else {
        pylon = `<text x="414" y="78" font-size="10.5" font-weight="800" fill="#FFD400" letter-spacing="1">${esc(meta.tag.toUpperCase())}${round ? ' · R' + round : ''}</text>`;
        const words = raceName.toUpperCase().split(' ').slice(0, 3);
        words.forEach((w, i) => {
          pylon += `<text x="414" y="${100 + i * 19}" font-size="15" font-weight="900" fill="#F4F4F4" font-style="italic">${esc(w.slice(0, 15))}</text>`;
        });
      }
    }

    const m = { phase, cars, flag, waving, confetti, board, ticker, tickerColor, pylon, live: live && mode !== 'finished' && !hideSess };

    /* ---------- header ---------- */
    const avail = this._availableSeries();
    const showSwitcher = c.series_switcher === true || (c.series_switcher === 'auto' && avail.length > 1);
    const seriesUi = showSwitcher
      ? `<span class="series-sw">${avail.map((k) => `<button data-series="${k}" class="${k === this._activeSeries ? 'sel' : ''}">${esc(SERIES_BY_KEY[k].short)}</button>`).join('')}</span>`
      : `<span class="series-tag">${esc(meta.tag)}</span>`;

    const shieldPill = sp.active
      ? `<button class="pill warn" data-act="sheet">${ICON.shield} Shield · ${esc(this._fmtShieldLeft(sp.remainingMs))}</button>`
      : (sp.inWindow && sp.revealed ? `<button class="pill" data-rehide="${esc(sp.key)}">${ICON.shield} Re-hide R${esc(sp.round)}</button>` : '');
    const demoPill = isDemo ? `<button class="pill demo" data-act="sheet">${ICON.play} Demo: ${esc(this._v(c.demo_flag) || 'Live')}</button>` : '';

    const hdr = `<div class="title">PIT <i>ROAD</i></div>
      ${seriesUi}
      <div class="sub muted">${round ? `Race ${esc(round)}${total ? ' of ' + esc(total) : ''}` : ''}${trackName ? `${round ? ' · ' : ''}${esc(trackName)}` : ''}</div>
      <div class="sp"></div>${demoPill}${shieldPill}${this._ledsPill()}
      <button class="pill" data-act="sheet">${ICON.tune} Shield &amp; delay</button>`;

    const statusP = live ? this._liveStatus(mode, top, sp, rawFlag, lap, totalLaps, stageNum) : this._nextStatus(now, raceName, cdTarget);
    const wkP = wk.length ? `<div class="panel" data-act="more" data-e="${esc(c.next_race)}"><h3>Race Weekend<span class="sp"></span><span style="text-transform:none;letter-spacing:0;font-weight:500">${esc(this._a(c.next_race, 'track_location') || this._a(c.next_race, 'tv_broadcaster') || '')}</span></h3>
      <div class="wk" style="--n:${wk.length}">${wk.map((s) => `<div class="s ${s.state} ${s.isRace ? 'race' : ''}"><span class="muted" style="${s.state === 'live' ? 'color:#fff' : ''}">${this._fmt(s.start, { weekday: 'short' })}</span><b>${esc(s.short)}</b>${s.state === 'live' ? 'LIVE' : this._fmt(s.start, { hour: 'numeric', minute: '2-digit' }).replace(':00', '').replace(' ', '').toLowerCase()}</div>`).join('')}</div></div>` : '';
    const standP = this._standings(sp);
    const podP = this._podium(sp);
    const factsP = this._facts();
    const seasonP = this._seasonStrip(sp);

    if (!this._slots) {
      this._main.innerHTML = `<div id="s-hdr" class="hdr"></div>
        <div class="left"><div class="scenewrap" id="s-scene"></div><div class="duo" id="s-duo"></div></div>
        <div class="right"><div class="col" id="s-right"></div><div id="s-season"></div></div>`;
      this._slots = {};
      ['hdr', 'scene', 'duo', 'right', 'season'].forEach((k) => { this._slots[k] = { el: this.shadowRoot.getElementById('s-' + k), html: null }; });
    }
    const patch = (k, html) => { const sl = this._slots[k]; if (sl.html !== html) { sl.html = html; sl.el.innerHTML = html; } };
    patch('hdr', hdr);
    patch('scene', sceneSVG(m));
    patch('duo', podP + factsP);
    patch('right', statusP + wkP + standP);
    patch('season', seasonP);
    if (this._sheetOpen) this._renderSheet();
  }

  _champTop() {
    const ds = this._a(this._c.driver_standings, 'driver_standings') || [];
    if (ds.length) {
      return ds.slice(0, 3).map((r) => ({
        tla: r.tla || '---', num: r.vehicle_number || '', color: r.color || '#007AC2', accent: '#FFFFFF',
      }));
    }
    return [
      { tla: 'LAR', num: '5', color: '#007AC2', accent: '#E10600' },
      { tla: 'LOG', num: '22', color: '#FFD400', accent: '#E10600' },
      { tla: 'HAM', num: '11', color: '#E10600', accent: '#FFFFFF' },
    ];
  }

  _boardLeft(ms) {
    if (ms <= 0) return 'NOW';
    const m = Math.floor(ms / 60000), h = Math.floor(m / 60), d = Math.floor(h / 24);
    return d >= 1 ? `-${d}D${h % 24 ? h % 24 + 'H' : ''}` : h >= 1 ? `-${h}H${String(m % 60).padStart(2, '0')}` : `-${m}MIN`;
  }

  _cdHTML(s, now) {
    let ms = Math.max(0, s.start - now);
    const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, mi = Math.floor(ms / 6e4) % 60, se = Math.floor(ms / 1e3) % 60;
    const u = (v, l) => `<div class="u"><b>${String(v).padStart(2, '0')}</b><small>${l}</small></div>`;
    return (d ? u(d, 'days') : '') + u(h, 'hrs') + u(mi, 'min') + (d ? '' : u(se, 'sec')) +
      `<div class="lbl"><span class="muted">until</span><b>${esc(s.name)}</b><span class="muted">${esc(this._when(s.start))}</span></div>`;
  }

  _nextStatus(now, raceName, cdTarget) {
    const c = this._c;
    const tv = this._a(c.next_race, 'tv_broadcaster');
    const radio = this._a(c.next_race, 'radio_broadcaster');
    const laps = this._a(c.next_race, 'scheduled_laps');
    const dist = this._a(c.next_race, 'scheduled_distance');
    let warn = '';
    if (this._v(c.no_spoiler) === 'on') {
      warn += `<div class="warnrow" data-act="sheet">${ICON.warn}<span>Live no-spoiler mode is on — live timing &amp; flag triggers are paused.</span></div>`;
    }
    const metaBits = [
      laps ? `${laps} laps` : '',
      dist ? `${dist} mi` : '',
      tv ? `TV: ${tv}` : '',
      radio ? `Radio: ${radio}` : '',
    ].filter(Boolean).join(' · ');

    return `<div class="panel status" data-act="more" data-e="${esc(c.next_race)}"><div class="k">Next Race</div>
      <div class="gp"><b>${esc(raceName)}</b></div>
      ${cdTarget ? `<div class="cd" id="cd">${this._cdHTML(cdTarget, now)}</div>` : '<div class="line muted">Offseason or schedule pending — try Demo Mode in Shield &amp; delay!</div>'}
      ${metaBits ? `<div class="line muted">${esc(metaBits)}</div>` : ''}${warn}</div>`;
  }

  _liveStatus(mode, top, sp, rawFlag, lap, totalLaps, stageNum) {
    const c = this._c;
    const raceName = shortRace(this._a(c.flag_status, 'race_name') || this._a(c.next_race, 'race_name') || 'Live Race');
    if (sp && sp.hideSession) {
      const badge = mode === 'finished'
        ? `<span class="flagchip CHECKERED">🏁 Checkered</span>`
        : `<span class="dot"></span><b style="color:#FFD866">LIVE</b>`;
      return `<div class="panel status"><div class="livehead">${badge}<b style="font-size:17px">${esc(raceName)}</b></div><div style="margin-top:8px">${this._shieldBox(sp, 'Race results hidden', false)}</div></div>`;
    }

    const lapsToGo = Number(this._a(c.lap_count, 'laps_to_go'));
    const cautions = Number(this._a(c.flag_status, 'cautions')) || 0;
    const leadChanges = Number(this._a(c.flag_status, 'lead_changes')) || 0;
    const s1 = this._a(c.lap_count, 'stage_1_winner') || '';
    const s2 = this._a(c.lap_count, 'stage_2_winner') || '';
    const rc = this._a(c.flag_status, 'race_control');
    const flagLbl = { GREEN: 'Green', YELLOW: 'Caution', RED: 'Red Flag', WHITE: 'White Flag', CHECKERED: '🏁 Checkered', WARMUP: 'Warmup', PIT: 'Pit Road' }[rawFlag] || rawFlag;
    const pct = totalLaps > 0 ? Math.min(100, (lap / totalLaps) * 100) : 0;

    const stgCls = (n) => (mode === 'finished' || stageNum > n ? 'done' : stageNum === n ? 'cur' : '');
    const stageHtml = stageNum > 0 ? `<div class="stages">
      <div class="stg ${stgCls(1)}"><span>Stage 1</span><span>${s1 ? '✓ ' + esc(s1.split(' ')[0]) : (stageNum > 1 ? '✓' : '')}</span></div>
      <div class="stg ${stgCls(2)}"><span>Stage 2</span><span>${s2 ? '✓ ' + esc(s2.split(' ')[0]) : (stageNum > 2 ? '✓' : '')}</span></div>
      <div class="stg ${stgCls(3)}"><span>Final</span><span>${mode === 'finished' ? '✓' : (isFinite(lapsToGo) ? lapsToGo + ' L' : '')}</span></div>
    </div>` : '';

    return `<div class="panel status">
      <div class="livehead">
        ${mode === 'finished' ? '' : '<span class="dot"></span><b style="color:#FF5A4F">LIVE</b>'}
        <b style="font-size:17px">${esc(raceName)}</b>
        <span style="flex:1"></span>
        <span class="flagchip ${esc(rawFlag)}">${esc(flagLbl)}</span>
      </div>
      <div class="meta-row">
        ${lap ? `<span><b>Lap ${lap}${totalLaps ? ' / ' + totalLaps : ''}</b>${isFinite(lapsToGo) && totalLaps ? ` (${lapsToGo} to go)` : ''}</span>` : ''}
        <span>Cautions: <b>${cautions}</b></span>
        <span>Lead Changes: <b>${leadChanges}</b></span>
      </div>
      ${stageHtml}
      ${pct ? `<div class="bar"><i style="width:${n1(pct)}%"></i></div>` : ''}
      ${top.length ? `<div class="tower">${top.map((d, i) => `<div class="r"><span>${i + 1}</span><span class="numbadge" style="background:${d.color};color:${ink(d.color)}">${esc(d.num || i + 1)}</span><span>${esc(d.name)}${d.mfr ? `<span class="mfr">${esc(d.mfr)}</span>` : ''}</span><small>${esc(i === 0 ? (d.speed || 'LEAD') : (d.delta || d.speed || ''))}</small></div>`).join('')}</div>` : '<div class="line muted">Waiting for live telemetry…</div>'}
      ${!BAD.includes(rc) ? `<div class="rc">📻 ${esc(rc)}</div>` : ''}
    </div>`;
  }

  _standings(sp) {
    const c = this._c;
    const meta = SERIES_BY_KEY[this._activeSeries] || SERIES_LIST[0];
    if (sp && sp.hideStandings) {
      return `<div class="panel"><h3>${esc(meta.short)} Standings<span class="sp"></span><span style="text-transform:none;letter-spacing:0;font-weight:600;color:#FFD866">${esc(this._delayLabel(this._shieldHours))} shield</span></h3>${this._shieldBox(sp, 'Standings hidden', true)}</div>`;
    }
    let rows = '';
    if (this._tab === 'drivers') {
      const ds = this._a(c.driver_standings, 'driver_standings') || [];
      const cut = Number(this._a(c.driver_standings, 'playoff_spots')) || 16;
      const lead = Number(ds[0] && ds[0].points) || 1;
      // Show Top 4 plus the Playoff Bubble (cutline + first out) when available
      const topPart = ds.slice(0, 4);
      const bubble = ds.filter((r) => Number(r.position) === cut || Number(r.position) === cut + 1);
      const renderRow = (r) => {
        const col = r.color || '#007AC2';
        const pts = Number(r.points) || 0;
        const sub = Number(r.position) === 1 ? `${r.wins || 0} wins` : (r.delta > 0 ? `+${r.delta}` : `${r.delta}`);
        return `<div class="r" data-act="more" data-e="${esc(c.driver_standings)}"><span class="p">${esc(r.position)}</span><span class="numbadge" style="background:${col};color:${ink(col)}">${esc(r.vehicle_number || '-')}</span>
          <span class="nm"><b>${esc(r.full_name)}</b><span class="tr"><i style="width:${n1((pts / lead) * 100)}%;background:${col}"></i></span></span>
          <span class="pt">${esc(pts)}<small>${esc(sub)}</small></span></div>`;
      };
      rows = topPart.map(renderRow).join('');
      if (bubble.length) {
        rows += `<div class="cutline">Playoff Cutline (Top ${cut})</div>` + bubble.map(renderRow).join('');
      }
    } else {
      const ms = this._a(c.driver_standings, 'manufacturer_standings') || [];
      const lead = Number(ms[0] && ms[0].points) || 1;
      rows = ms.map((r) => {
        const col = r.color || '#FFD400';
        const pts = Number(r.points) || 0;
        return `<div class="r" data-act="more" data-e="${esc(c.driver_standings)}"><span class="p">${esc(r.position)}</span><span class="numbadge" style="background:${col};color:${ink(col)}">${esc(r.short || '')}</span>
          <span class="nm"><b>${esc(r.manufacturer)}</b><span class="tr"><i style="width:${n1((pts / lead) * 100)}%;background:${col}"></i></span></span>
          <span class="pt">${esc(pts)}<small>${esc(r.wins || 0)} wins</small></span></div>`;
      }).join('');
    }
    return `<div class="panel"><h3>${esc(meta.short)} Standings<span class="sp"></span>
      <span class="tabs"><button data-tab="drivers" class="${this._tab === 'drivers' ? 'sel' : ''}">Drivers</button><button data-tab="mfr" class="${this._tab === 'mfr' ? 'sel' : ''}">Makes</button></span></h3>
      <div class="st">${rows || '<span class="muted">No standings yet</span>'}</div></div>`;
  }

  _podium(sp) {
    const c = this._c;
    if (sp && sp.hidePodium) {
      return `<div class="panel"><h3>Last Time Out<span class="sp"></span><span style="text-transform:none;letter-spacing:0;font-weight:500">${esc(sp.raceName)}</span></h3>${this._shieldBox(sp, 'Race results hidden', false)}</div>`;
    }
    const res = this._a(c.last_race, 'results') || [];
    const rName = shortRace(this._a(c.last_race, 'race_name') || '');
    if (!res.length) return `<div class="panel"><h3>Last Time Out</h3><span class="muted">No results yet</span></div>`;
    const P = (i) => {
      const r = res[i]; if (!r) return '<div class="c"></div>';
      const col = r.color || '#007AC2';
      return `<div class="c"><span class="t" style="background:${col};color:${ink(col)}">#${esc(r.vehicle_number || '')} ${esc(r.tla || '')}</span><span class="tm">${esc(i === 0 ? 'Winner' : (r.delta || ''))}</span><div class="b p${i + 1}">${i + 1}</div></div>`;
    };
    return `<div class="panel" data-act="more" data-e="${esc(c.last_race)}"><h3>Last Time Out<span class="sp"></span><span style="text-transform:none;letter-spacing:0;font-weight:500">${esc(rName)}</span></h3><div class="pod">${P(1)}${P(0)}${P(2)}</div></div>`;
  }

  _facts() {
    const nr = this._c.next_race;
    const rows = [];
    const trk = this._a(nr, 'track_name');
    if (trk) rows.push(['Track', trk]);
    const loc = this._a(nr, 'track_location');
    if (loc) rows.push(['Location', loc]);
    const len = this._a(nr, 'track_length');
    if (len) rows.push(['Length', `${len} mi`]);
    const laps = this._a(nr, 'scheduled_laps');
    const dist = this._a(nr, 'scheduled_distance');
    if (laps || dist) rows.push(['Distance', `${dist ? dist + ' mi' : ''}${dist && laps ? ' · ' : ''}${laps ? laps + ' laps' : ''}`]);
    const tv = this._a(nr, 'tv_broadcaster');
    const radio = this._a(nr, 'radio_broadcaster');
    if (tv || radio) rows.push(['Broadcast', [tv, radio].filter(Boolean).join(' / ')]);
    return `<div class="panel" data-act="more" data-e="${esc(nr)}"><h3>Speedway</h3><dl class="facts">${rows.length ? rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('') : '<dt>Status</dt><dd>Schedule synced via cf.nascar.com</dd>'}</dl></div>`;
  }

  _seasonStrip(sp) {
    const races = this._a(this._c.season_schedule, 'races') || [];
    if (!races.length) return '';
    const shieldRound = sp && sp.hideSeasonRound ? String(sp.hideSeasonRound) : null;
    const nextRound = String(this._a(this._c.next_race, 'round') || '');
    const doneCount = races.filter((r) => r.winner_id && String(r.round) !== shieldRound).length;
    return `<div class="panel"><h3>Season<span class="sp"></span><span style="text-transform:none;letter-spacing:0;font-weight:500">${doneCount} of ${races.length} ${shieldRound ? 'shown · <span style="color:#FFD866">R' + esc(shieldRound) + ' hidden</span>' : 'done'}</span></h3>
      <div class="sea">${races.map((r) => {
        const rd = String(r.round);
        const hidden = shieldRound && rd === shieldRound;
        const done = !hidden && !!r.winner_id;
        const cls = hidden ? 'shielded' : done ? 'done' : rd === nextRound ? 'next' : '';
        return `<div class="rd ${cls}" title="R${esc(rd)} · ${esc(r.race_name)}${hidden ? ' (Shielded)' : ''}"><span class="o">${esc(hidden ? '?' : rd)}</span></div>`;
      }).join('')}</div></div>`;
  }

  _ledsPill() {
    const l = this._c.lights || {};
    if (!l.entity) return '';
    const actEnt = l.active || l.toggle;
    if (actEnt && this._v(actEnt) !== 'on') return '';
    if (!actEnt && this._v(l.entity) !== 'on') return '';
    const rgb = this._a(l.entity, 'rgb_color');
    const col = rgb ? `rgb(${rgb.join(',')})` : '#FFD400';
    return `<button class="pill" data-act="more" data-e="${esc(l.entity)}"><span style="width:11px;height:11px;border-radius:50%;background:${col};box-shadow:0 0 8px ${col}"></span>${esc(l.label || 'TV Backlight')}</button>`;
  }

  /* ---------- settings sheet (Demo Mode, Live Delay, Spoiler Shield, Lights) ---------- */
  _renderSheet() {
    const c = this._c;
    const demoOn = this._v(c.demo_mode) === 'on';
    const demoFlag = this._v(c.demo_flag) || 'Auto Cycle';
    const demoOpts = this._a(c.demo_flag, 'options') || ['Auto Cycle', 'Green', 'Caution', 'Red', 'White', 'Checkered'];
    const delay = this._v(c.live_delay);
    const ns = this._v(c.no_spoiler) === 'on';
    const sp = this._spoilerInfo(new Date(), this._mode());
    const delayH = Number(this._shieldHours) || 48;
    const delayLbl = this._delayLabel(delayH);
    const meta = SERIES_BY_KEY[this._activeSeries] || SERIES_LIST[0];

    const html = `<div class="box">
      <div class="bh"><b>Pit Road — ${esc(meta.tag)}</b><button class="x" data-act="close">✕</button></div>
      ${this._st(c.demo_mode) ? `<div class="sec"><h4>Demo Mode (Test Flags &amp; Lights)<span class="sp"></span><button class="b ${demoOn ? 'on' : ''}" data-toggle="${esc(c.demo_mode)}">${demoOn ? 'On' : 'Off'}</button></h4>
        <div class="btns" style="margin-top:4px">${demoOpts.map((opt) => `<button class="b ${demoOn && opt === demoFlag ? 'sel' : ''}" data-demo-flag="${esc(opt)}" ${!demoOn ? 'disabled' : ''}>${esc(opt)}</button>`).join('')}</div>
        <p>Simulate live NASCAR flags, Pace Car cautions, and TV Backlight triggers anytime during the offseason.</p>
      </div>` : ''}
      ${this._st(c.live_delay) ? `<div class="sec"><h4>Live TV Broadcast Delay</h4>
        <div class="num"><button class="b" data-delay="-5">−5</button><button class="b" data-delay="-1">−1</button><b>${BAD.includes(delay) ? '--' : esc(Math.round(Number(delay)))}s</b><button class="b" data-delay="1">+1</button><button class="b" data-delay="5">+5</button></div>
        <p>Match your TV stream or DVR delay so caution flags and TV backlights never fire ahead of your screen.</p>
      </div>` : ''}
      <div class="sec"><h4>Race-week Spoiler Shield (${esc(delayLbl)})<span class="sp"></span><button class="b ${this._shieldOn ? 'on' : ''}" data-shield-toggle="1">${this._shieldOn ? 'On' : 'Off'}</button></h4>
        ${this._shieldOn ? `<div class="btns" style="margin-bottom:8px"><button class="b" data-shield-step="-6">−6h</button>${[12, 24, 48, 72, 168].map((h) => `<button class="b ${delayH === h ? 'sel' : ''}" data-shield-hrs="${h}">${h === 168 ? '7d' : h + 'h'}</button>`).join('')}<button class="b" data-shield-step="6">+6h</button></div>
        <div class="btns" style="margin-bottom:8px">${[['practice', 'Practice'], ['quali', 'Quali'], ['race', 'Race'], ['standings', 'Standings']].map(([k, lbl]) => `<button class="b ${this._shieldScope[k] ? 'on' : ''}" data-shield-scope="${k}">${esc(lbl)}</button>`).join('')}</div>` : ''}
        ${this._shieldOn && sp.inWindow ? `<div class="btns" style="margin-bottom:6px">${!sp.revealed ? `<button class="b pri" data-reveal="${esc(sp.key)}">${ICON.eye} Reveal ${esc(sp.raceName)}</button>` : `<button class="b" data-rehide="${esc(sp.key)}">${ICON.shield} Re-hide ${esc(sp.raceName)}</button>`}</div>` : ''}
        <p>${!this._shieldOn ? 'Shield mode is off — all sessions, results, and standings show normally.' : (sp.inWindow && !sp.revealed ? `Shielding ${esc(this._scopeSummary(this._shieldScope))} for ${esc(sp.raceName)} — reveals in ${esc(this._fmtShieldLeft(sp.remainingMs))}.` : (sp.inWindow && sp.revealed ? `${esc(sp.raceName)} manually revealed (${esc(this._fmtShieldLeft(sp.remainingMs))} left). Next race week auto-shields again.` : `Armed for ${esc(this._scopeSummary(this._shieldScope))} — stays hidden until ${esc(delayLbl)} after the checkered flag.`))}</p>
      </div>
      ${this._st(c.lights && c.lights.toggle) ? `<div class="sec"><h4>${esc((c.lights && c.lights.label) || 'TV Backlight')}<span class="sp"></span><button class="b ${this._v(c.lights.toggle) === 'on' ? 'on' : ''}" data-toggle="${esc(c.lights.toggle)}">${this._v(c.lights.toggle) === 'on' ? 'On' : 'Off'}</button></h4><p>Sync your TV backlight or RGB lights with live cautions, red flags, white flags, and lead changes.</p></div>` : ''}
      ${this._st(c.no_spoiler) ? `<div class="sec"><h4>Live No-Spoiler Mode<span class="sp"></span><button class="b ${ns ? 'on' : ''}" data-toggle="${esc(c.no_spoiler)}">${ns ? 'On' : 'Off'}</button></h4><p>Pause live cf.nascar.com polling during sessions so neither this card nor your TV lights spoil a DVR recording.</p></div>` : ''}
    </div>`;

    // Preserve scroll position when live telemetry ticks while drawer is open
    if (html !== this._sheetHtml) {
      const prevBox = this._sheet.querySelector('.box');
      const prevTop = prevBox ? prevBox.scrollTop : 0;
      this._sheetHtml = html;
      this._sheet.innerHTML = html;
      const nextBox = this._sheet.querySelector('.box');
      if (nextBox && prevTop) nextBox.scrollTop = prevTop;
    }
    this._sheet.classList.add('show');
  }

  _say(t) { this._toast.textContent = t; this._toast.classList.add('show'); clearTimeout(this._tt); this._tt = setTimeout(() => this._toast.classList.remove('show'), 1800); }
  _more(e) { const ev = new Event('hass-more-info', { bubbles: true, composed: true }); ev.detail = { entityId: e }; this.dispatchEvent(ev); }
  _call(dom, svc, data) { return this._hass.callService(dom, svc, data).catch((err) => this._say('Failed: ' + (err && err.message ? err.message : 'error'))); }

  _onClick(e) {
    const t = (sel) => e.target.closest(sel);
    let el;
    if ((el = t('[data-series]'))) {
      e.stopPropagation();
      const s = el.dataset.series;
      if (SERIES_BY_KEY[s] && s !== this._activeSeries) {
        this._activeSeries = s;
        this._c = this._resolveConfig(s, this._baseConfig);
        this._sig = null;
        this._sheetHtml = null;
        this._render();
        this._say(`Switched to ${SERIES_BY_KEY[s].tag}`);
      }
      return;
    }
    if ((el = t('[data-tab]'))) { e.stopPropagation(); this._tab = el.dataset.tab; this._render(); return; }
    if ((el = t('[data-reveal]'))) {
      e.stopPropagation();
      const k = el.dataset.reveal;
      if (k) { this._revealed = Object.assign({}, this._revealed, { [k]: true }); this._saveRevealed(); this._render(); this._say('Results revealed'); }
      return;
    }
    if ((el = t('[data-rehide]'))) {
      e.stopPropagation();
      const k = el.dataset.rehide;
      if (k && this._revealed) { delete this._revealed[k]; this._saveRevealed(); this._render(); this._say('Results shielded'); }
      return;
    }
    if ((el = t('[data-shield-toggle]'))) {
      e.stopPropagation();
      this._shieldOn = !this._shieldOn;
      this._saveShieldOn();
      this._render();
      this._say(this._shieldOn ? 'Spoiler shield on' : 'Spoiler shield off');
      return;
    }
    if ((el = t('[data-shield-hrs]'))) {
      e.stopPropagation();
      const h = Math.max(1, Math.min(168, Number(el.dataset.shieldHrs) || 48));
      this._shieldHours = h;
      this._saveShieldHours();
      this._render();
      this._say(`Shield delay: ${this._delayLabel(h)}`);
      return;
    }
    if ((el = t('[data-shield-step]'))) {
      e.stopPropagation();
      const cur = Number(this._shieldHours) || 48;
      const h = Math.max(6, Math.min(168, cur + Number(el.dataset.shieldStep)));
      this._shieldHours = h;
      this._saveShieldHours();
      this._render();
      this._say(`Shield delay: ${this._delayLabel(h)}`);
      return;
    }
    if ((el = t('[data-shield-scope]'))) {
      e.stopPropagation();
      const k = el.dataset.shieldScope;
      if (k && Object.prototype.hasOwnProperty.call(PRC_DEFAULT_SCOPE, k)) {
        this._shieldScope = Object.assign({}, this._shieldScope, { [k]: !this._shieldScope[k] });
        this._saveShieldScope();
        this._render();
        this._say(`${k.charAt(0).toUpperCase() + k.slice(1)} shield ${this._shieldScope[k] ? 'on' : 'off'}`);
      }
      return;
    }
    if ((el = t('[data-demo-flag]'))) {
      e.stopPropagation();
      this._call('select', 'select_option', { entity_id: this._c.demo_flag, option: el.dataset.demoFlag });
      this._say(`Demo flag: ${el.dataset.demoFlag}`);
      return;
    }
    if ((el = t('[data-delay]'))) {
      const e2 = this._c.live_delay, cur = Number(this._v(e2)) || 0;
      const mn = Number(this._a(e2, 'min') ?? 0), mx = Number(this._a(e2, 'max') ?? 300);
      const v = Math.max(mn, Math.min(mx, cur + Number(el.dataset.delay)));
      this._call('number', 'set_value', { entity_id: e2, value: v });
      return;
    }
    if ((el = t('[data-toggle]'))) {
      const eid = el.dataset.toggle;
      this._call(eid.split('.')[0] || 'switch', 'toggle', { entity_id: eid });
      return;
    }
    if ((el = t('[data-act]'))) {
      const a = el.dataset.act;
      if (a === 'sheet') { this._sheetOpen = true; this._renderSheet(); }
      else if (a === 'close') { this._sheetOpen = false; this._sheet.classList.remove('show'); }
      else if (a === 'more' && el.dataset.e) this._more(el.dataset.e);
      return;
    }
    if (e.target === this._sheet) { this._sheetOpen = false; this._sheet.classList.remove('show'); }
  }
}

if (!customElements.get('pit-road-card')) customElements.define('pit-road-card', PitRoadCard);
window.customCards = window.customCards || [];
if (!window.customCards.find((c) => c.type === 'pit-road-card')) {
  window.customCards.push({
    type: 'pit-road-card',
    name: 'Pit Road (NASCAR)',
    description: 'Illustrated NASCAR Cup, Xfinity & Truck Series race weekend card',
    preview: false,
  });
}
console.info(`%c PIT-ROAD-CARD %c v${PRC_VERSION} `, 'background:#FFD400;color:#14161C;font-weight:800', 'background:#15161D;color:#fff');
