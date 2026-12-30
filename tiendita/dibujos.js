// Dibujos en SVG para los paneles: regalos, corazones, monedas y papeles.
const svg = (vb, s, k = '') => `<svg viewBox="${vb}" class="${k}" aria-hidden="true">${s}</svg>`;
const el = (x, y, rx, ry, f, o = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${o}/>`;
const pa = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`;
const li = (d, c, w = 4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const NEGRO = '#3a2430';

const ICONO = {
  marca: pa('M15 4h18v38l-9 -8l-9 8z', '#d28dae') + el(24, 18, 6, 6, '#f5c518') + pa('M28 17l6 2l-6 2z', '#f29d38') + li('M24 4v-3', '#a8577f', 2),
  te: pa('M8 18h26v12q0 11 -13 11t-13 -11z', '#a8d5e8') + li('M34 22q8 -1 8 5t-9 6', '#a8d5e8', 4) + li('M16 12q-3 -4 0 -8M25 12q-3 -4 0 -8', '#c9b3a4', 2.5) + pa('M12 18h18v4h-18z', '#b0601f'),
  vela: pa('M12 20h24v20q0 3 -3 3h-18q-3 0 -3 -3z', '#fdf3e3', 'stroke="#c99b6b" stroke-width="2"') + pa('M16 27h16v9h-16z', '#d28dae') + li('M24 20v-4', NEGRO, 2) + pa('M24 3q7 8 0 13q-7 -5 0 -13z', '#f5a623'),
  galletas: el(19, 27, 14, 14, '#d79a55') + el(32, 20, 12, 12, '#e3ac69') + [[14, 23], [21, 31], [15, 33], [31, 16], [36, 23], [29, 24]].map(p => el(p[0], p[1], 2.2, 2.2, '#6b3f26')).join(''),
  lapiz: `<g transform="rotate(42 24 24)">${pa('M19 6h10v28h-10z', '#f5c518') + pa('M19 34h10l-5 9z', '#f3d9b5') + pa('M22.500 39.500h3l-1.500 3.500z', NEGRO) + pa('M19 2h10v5h-10z', '#d28dae')}</g>`,
  stickers: pa('M6 8h26v26h-26z', '#fff', 'stroke="#d9c6ce" stroke-width="2"') + pa('M19 13l3 6l6 1l-4 4l1 6l-6 -3l-6 3l1 -6l-4 -4l6 -1z', '#f5c518') + el(34, 33, 10, 10, '#a8d5e8', 'stroke="#fff" stroke-width="2.500"') + pa('M34 38q-7 -5 -4 -8q3 -2 4 1q1 -3 4 -1q3 3 -4 8z', '#c2557f'),
  luz: pa('M10 36h18v6h-18z', '#7a5a9e') + li('M18 36Q14 14 30 12', '#7a5a9e', 4) + pa('M26 6l12 8l-7 9z', '#7a5a9e') + pa('M37 17l7 14l-14 -6z', '#f9e08a'),
  libreta: pa('M10 6h28v36h-28z', '#7fae8f') + pa('M16 13h16v9h-16z', '#fdf3e3') + li('M10 12h-4M10 20h-4M10 28h-4M10 36h-4', '#8a857d', 2.5) + pa('M31 28h4v14l-2 -3l-2 3z', '#c2557f'),
  calceta: pa('M16 5h15v19q10 5 10 11q0 7 -8 7q-17 0 -17 -12z', '#c2557f') + pa('M15 4h17v7h-17z', '#fdf3e3') + li('M17 17h13M17 23h13', '#f5c518', 3)
};
const icono = k => svg('0 0 48 48', ICONO[k]);
const CORAZON = 'M12 21C2 13 1 9 3 5.500C5.500 2 10 3 12 7C14 3 18.500 2 21 5.500C23 9 22 13 12 21Z';
const corazon = on => svg('0 0 24 24', pa(CORAZON, on ? '#d23f73' : 'none', on ? '' : 'stroke="#b98a9d" stroke-width="2"'), 'cor' + (on ? ' si' : ''));
const moneda = svg('0 0 24 24', el(12, 12, 11, 11, '#e0a81c') + el(12, 12, 8, 8, '#f9d857') + pa('M12 6l1.700 4.300l4.300 1.700l-4.300 1.700l-1.700 4.300l-1.700 -4.300l-4.300 -1.700l4.300 -1.700z', '#b67f0a'), 'mon');

const MOTIVO = {
  raya: d => li('M0 12h48M0 36h48', d, 1.5),
  corazon: d => `<g transform="translate(4 4) scale(.7)">${pa(CORAZON, d)}</g><g transform="translate(28 28) scale(.7)">${pa(CORAZON, d)}</g>`,
  destello: d => [[12, 12, 9], [36, 36, 9], [36, 10, 4], [12, 36, 4]].map(([x, y, r]) => pa(`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`, d)).join(''),
  pata: d => [[12, 12], [36, 36]].map(([x, y]) => li(`M${x} ${y + 7}V${y - 3}M${x} ${y + 5}L${x - 7} ${y - 4}M${x} ${y + 5}L${x + 7} ${y - 4}`, d, 3)).join(''),
  hoja: d => pa('M4 20Q4 4 20 4Q20 20 4 20Z', d) + pa('M28 44Q28 28 44 28Q44 44 28 44Z', d),
  luna: d => pa('M16 4A9 9 0 1 0 21 17A8 8 0 0 1 16 4Z', d) + pa('M40 28A9 9 0 1 0 45 41A8 8 0 0 1 40 28Z', d)
};
const papelURI = k => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><rect width="48" height="48" fill="${PAPELES[k].c}"/>${MOTIVO[PAPELES[k].m](PAPELES[k].d)}</svg>`).replace(/'/g, '%27');

