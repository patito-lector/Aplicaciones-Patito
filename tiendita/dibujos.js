// Dibujos en SVG para los paneles: regalos, corazones, monedas y papeles.
const svg = (vb, s, k = '') => `<svg viewBox="${vb}" class="${k}" aria-hidden="true">${s}</svg>`;
const el = (x, y, rx, ry, f, o = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${o}/>`;
const pa = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`;
const li = (d, c, w = 4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const NEGRO = '#3a2430';

const ICONO = {
  te: pa('M8 18h26v12q0 11 -13 11t-13 -11z', '#a8d5e8') + li('M34 22q8 -1 8 5t-9 6', '#a8d5e8', 4) + li('M16 12q-3 -4 0 -8M25 12q-3 -4 0 -8', '#c9b3a4', 2.5) + pa('M12 18h18v4h-18z', '#b0601f'),
  vela: pa('M12 20h24v20q0 3 -3 3h-18q-3 0 -3 -3z', '#fdf3e3', 'stroke="#c99b6b" stroke-width="2"') + pa('M12 27h24v9h-24z', '#d1304f') + li('M24 20v-4', NEGRO, 2) + pa('M24 3q7 8 0 13q-7 -5 0 -13z', '#f5a623'),
  stickers: pa('M6 8h26v26h-26z', '#fff', 'stroke="#d9c6ce" stroke-width="2"') + pa('M19 13l3 6l6 1l-4 4l1 6l-6 -3l-6 3l1 -6l-4 -4l6 -1z', '#f5c518') + el(34, 33, 10, 10, '#a8d5e8', 'stroke="#fff" stroke-width="2.500"') + pa('M34 38q-7 -5 -4 -8q3 -2 4 1q1 -3 4 -1q3 3 -4 8z', '#c2557f'),
  esquina: `<path fill-rule="evenodd" d="M40 42H12Q3 42 4 33Q6 25 16 25Q15 8 28 7Q40 7 42 18V40Q42 42 40 42ZM36 36V20L20 36Z" fill="#e2a3c1"/>`,
  clip: li('M17 41H34Q44 40 42 28Q40 22 33 24Q30 25 28 22Q32 17 29 11Q24 4 16 9Q12 12 13 17L7 19L13 22Q14 25 17 27Q8 30 9 36Q11 41 17 41M17 35Q27 38 34 32', '#f0bd1c', 3.5),
  tarjeta: `<g transform="rotate(-6 24 24)">${pa('M11 4h26v40h-26z', '#fffdf4', 'stroke="#cddcb0" stroke-width="2"')}${li('M16 10h16M19 14h10', '#8fb35f', 3)}${li('M15 26h18M15 32h18M15 38h18', '#cddcb0', 2)}${el(24, 20, 3.5, 3.5, '#8fc3d6')}${el(24, 29, 3.5, 3.5, '#b4cf7a')}${el(24, 38, 3.5, 3.5, '#6bb38a')}</g>`,
  destacador: `<g transform="rotate(40 24 24)">${pa('M18 14h12v28q0 3 -3 3h-6q-3 0 -3 -3z', '#c4b0e6')}${pa('M18 14h12v5h-12z', '#a48bd1')}${pa('M20 14l1 -6h6l1 6z', '#efe9fb')}${pa('M21 8l1 -5l5 2v3z', '#b48cf0')}</g>`,
  frutillita: `<g transform="rotate(-12 24 24)">${pa('M4 14l3 2.500l3 -2.500v20l-3 -2.500l-3 2.500zM44 14l-3 2.500l-3 -2.500v20l3 -2.500l3 2.500z', '#b92534')}${pa('M8 13h32v22h-32z', '#e0394a')}${pa('M24 33Q14 25 18 20Q24 17 30 20Q34 25 24 33Z', '#ff8d96')}${pa('M18 20l6 -4l6 4l-6 2z', '#6b8f47')}</g>`,
  choco: `<g transform="rotate(-12 24 24)">${pa('M4 14l3 2.500l3 -2.500v20l-3 -2.500l-3 2.500zM44 14l-3 2.500l-3 -2.500v20l3 -2.500l3 2.500z', '#2b6fb8')}${pa('M8 13h32v22h-32z', '#3b86d6')}${el(24, 24, 10, 7, '#6b3f26')}${li('M18 23q6 -4 12 0', '#94603f', 2.5)}</g>`
};
const icono = k => REGALOS[k].img ? `<img src="img/${k}.webp" alt="">` : svg('0 0 48 48', ICONO[k]);
const CORAZON = 'M12 21C2 13 1 9 3 5.500C5.500 2 10 3 12 7C14 3 18.500 2 21 5.500C23 9 22 13 12 21Z';
const corazon = on => svg('0 0 24 24', pa(CORAZON, on ? '#d23f73' : 'none', on ? '' : 'stroke="#b98a9d" stroke-width="2"'), 'cor' + (on ? ' si' : ''));
const moneda = svg('0 0 24 24', el(12, 12, 11, 11, '#e0a81c') + el(12, 12, 8, 8, '#f9d857') + pa('M12 6l1.700 4.300l4.300 1.700l-4.300 1.700l-1.700 4.300l-1.700 -4.300l-4.300 -1.700l4.300 -1.700z', '#b67f0a'), 'mon');

const MOTIVO = {
  raya: d => li('M0 12h48M0 36h48', d, 1.5),
  corazon: d => `<g transform="translate(4 4) scale(.7)">${pa(CORAZON, d)}</g><g transform="translate(28 28) scale(.7)">${pa(CORAZON, d)}</g>`,
  destello: d => [[12, 12, 9], [36, 36, 9], [36, 10, 4], [12, 36, 4]].map(([x, y, r]) => pa(`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`, d)).join(''),
  pata: d => [[12, 12], [36, 36]].map(([x, y]) => li(`M${x} ${y + 7}V${y - 3}M${x} ${y + 5}L${x - 7} ${y - 4}M${x} ${y + 5}L${x + 7} ${y - 4}`, d, 3)).join(''),
  frutilla: d => [[13, 15], [37, 38]].map(([x, y]) => pa(`M${x} ${y + 9}Q${x - 10} ${y} ${x - 6} ${y - 5}Q${x} ${y - 8} ${x + 6} ${y - 5}Q${x + 10} ${y} ${x} ${y + 9}Z`, d) + pa(`M${x - 6} ${y - 5}l6 -4l6 4l-6 2z`, '#6b8f47')).join('') + [[37, 13], [12, 38]].map(([x, y]) => [0, 1, 2, 3, 4].map(i => el(x + Math.cos(i * 1.257) * 4.5, y + Math.sin(i * 1.257) * 4.5, 3, 3, '#fff')).join('') + el(x, y, 2.6, 2.6, '#f5c518')).join(''),
  hoja: d => pa('M4 20Q4 4 20 4Q20 20 4 20Z', d) + pa('M28 44Q28 28 44 28Q44 44 28 44Z', d),
  luna: d => pa('M16 4A9 9 0 1 0 21 17A8 8 0 0 1 16 4Z', d) + pa('M40 28A9 9 0 1 0 45 41A8 8 0 0 1 40 28Z', d)
};
const papelURI = k => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><rect width="48" height="48" fill="${PAPELES[k].c}"/>${MOTIVO[PAPELES[k].m](PAPELES[k].d)}</svg>`).replace(/'/g, '%27');

const logo = `<img src="${LOGO}" alt="" class="logo">`;
