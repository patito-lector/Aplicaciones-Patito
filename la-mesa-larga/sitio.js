{
const $ = id => document.getElementById(id);
const pesos = n => '$' + String(n).replace(/\B(?=(\d{3})+$)/g, '.');

/* ---------- Datos: edite aquí platos, precios y lugares ---------- */
const RECORRIDO = [
  ['Cazuela de vacuno', 'Con choclo, zapallo y papa entera. Se cuece desde las ocho de la mañana.', 9800],
  ['Pastel de choclo', 'Choclo molido con albahaca sobre pino, pollo y huevo. Llega a la mesa recién salido del horno de barro.', 10500],
  ['Empanadas de pino', 'Masa hecha a mano, carne picada a cuchillo, aceituna y huevo duro.', 3200],
  ['Porotos con riendas', 'Porotos con tallarines, zapallo y longaniza del pueblo.', 7900],
  ['Mote con huesillo', 'Bien helado, con duraznos secados al sol en el techo de la casa.', 3500]
];
const SEMANA = [ // de domingo a sábado
  ['Domingo', 'Asado al horno de barro', 'Costillar de cerdo con papas doradas y ensalada chilena.', 13900, ['carne', 'papa', 'verde']],
  ['Lunes', 'Hoy se descansa', 'Los lunes la cocina cierra. Volvemos el martes con charquicán.', 0, []],
  ['Martes', 'Charquicán', 'Papa, zapallo y carne molidos a tenedor, con un huevo frito encima.', 7900, ['pure', 'huevo', 'verde']],
  ['Miércoles', 'Carbonada', 'Carne en cubos, arroz, porotos verdes y verduras de la huerta.', 8200, ['caldo', 'carne', 'verde', 'papa']],
  ['Jueves', 'Guatitas a la jardinera', 'De cocción lenta, con arvejas, zanahoria y papas.', 8500, ['salsa', 'papa', 'verde']],
  ['Viernes', 'Pescado frito con puré', 'Merluza apanada, puré con mantequilla y limón.', 9200, ['pure', 'pescado', 'verde']],
  ['Sábado', 'Plateada con papas mayo', 'Seis horas a fuego bajo, hasta que se corta sola.', 12900, ['carne', 'salsa', 'papa', 'verde']]
];
const CARTA = { // nombre, detalle, precio, sin carne
  'Para empezar': [['Pan amasado con pebre', 'Tres panes tibios y pebre con cilantro.', 2900, 1], ['Empanada de pino', 'De horno, con aceituna y huevo.', 3200, 0], ['Empanada de queso', 'Frita en el momento.', 2800, 1], ['Causeo de patas', 'Frío, con cebolla morada y ají.', 5900, 0], ['Sopaipillas pasadas', 'Con chancaca y cáscara de naranja.', 3400, 1], ['Humitas', 'Dos, con tomate y albahaca.', 5600, 1]],
  'De fondo': [['Cazuela de vacuno', 'Con choclo, zapallo y papa.', 9800, 0], ['Pastel de choclo', 'En paila de greda.', 10500, 0], ['Porotos con riendas', 'Con longaniza.', 7900, 0], ['Porotos granados', 'Con mazamorra de choclo y albahaca.', 7600, 1], ['Costillar al horno de barro', 'Con papas doradas.', 13900, 0], ['Tortilla de acelga', 'Con arroz y ensalada de la huerta.', 6900, 1]],
  'Para la once': [['Once completa', 'Té, pan amasado, palta, queso fresco, mermelada y kuchen.', 8900, 1], ['Kuchen de nuez', 'Un trozo grande.', 3800, 1], ['Churrasco en pan amasado', 'Con palta y tomate.', 7400, 0], ['Leche con plátano', 'Batida al momento.', 2900, 1]],
  'De postre': [['Leche asada', 'De la receta de la casa.', 3200, 1], ['Mote con huesillo', 'Bien helado.', 3500, 1], ['Arroz con leche', 'Con canela y cáscara de limón.', 2900, 1], ['Torta de mil hojas', 'Con manjar y nueces.', 4200, 1]],
  'Para tomar': [['Vino de la casa', 'Jarro de medio litro.', 6500, 1], ['Borgoña', 'Tinto con frutillas, un litro.', 9800, 1], ['Jugo de la estación', 'Pregunte cuál hay hoy.', 3200, 1], ['Agüita de hierbas', 'Menta, cedrón o boldo.', 1800, 1]]
};
const LUGARES = [
  ['La iglesia', 'Tiene muros de adobe y una torre a la que se puede subir. Está al otro lado de la plaza.', 'A 1 minuto. Abre a las 10:00.'],
  ['La feria de la plaza', 'Tejidos, miel, quesos y mermeladas de quienes viven en el pueblo.', 'A 1 minuto. Sábados y domingos, de 10:00 a 19:00.'],
  ['La Mesa Larga', 'Almuerce sin apuro y deje el auto aquí. Le guardamos las compras mientras pasea.', 'De 12:30 a 22:30.'],
  ['El taller de greda', 'De aquí salen nuestras pailas. Puede sentarse al torno y llevarse lo que haga.', 'A 6 minutos. Talleres a las 16:00.'],
  ['El mirador', 'La subida es corta y desde arriba se ve el valle completo. Lleve agua.', 'A 25 minutos. Mejor al atardecer.']
];

/* ---------- Recorrido y plato del día ---------- */
$('platos').innerHTML = RECORRIDO.map(([n, d, p]) => `<article><h2>${n}</h2><p>${d}</p><strong>${pesos(p)}</strong></article>`).join('');
let z = 5; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647;
const mancha = (cx, cy, r, c, n = 11, v = .16) => { const p = Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, q = r * (1 - v + rnd() * v * 2); return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; }); let d = ''; p.forEach((a, i) => { const b = p[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; d += (i ? 'Q' + a : 'M' + [(p[n - 1][0] + a[0]) / 2, (p[n - 1][1] + a[1]) / 2] + 'Q' + a) + ' ' + m; }); return `<path d="${d}Z" fill="${c}"/>`; };
function plato(cosas, i) {
  z = 31 + i * 77;
  const f = { caldo: () => mancha(200, 200, 118, '#e8962f', 16, .03) + mancha(170, 175, 40, '#f3b04e') + Array.from({ length: 30 }, () => mancha(200 + (rnd() - .5) * 180, 200 + (rnd() - .5) * 180, 5, '#fff0c4', 6)).join(''),
    salsa: () => mancha(190, 215, 108, '#b8431f', 13, .1) + mancha(165, 190, 50, '#cf5f2b'),
    pure: () => mancha(185, 215, 104, '#f2ae3d', 14, .08) + Array.from({ length: 6 }, (_, k) => `<path d="M${105 + k * 5} ${165 + k * 20}q70 ${-22 + k * 4} 155 4" stroke="#dc8f24" stroke-width="6" fill="none" stroke-linecap="round"/>`).join(''),
    carne: () => mancha(170, 175, 58, '#6b2a17') + mancha(163, 166, 42, '#8f3d20') + mancha(235, 215, 44, '#6b2a17') + mancha(229, 208, 30, '#97452a') + `<path d="M140 160q28-14 56-4M212 205q18-8 36 0" stroke="#c97a4b" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    papa: () => [[140, 255], [185, 282], [250, 272]].map(([x, y]) => mancha(x, y, 27, '#d99a2e', 9) + mancha(x - 4, y - 5, 19, '#f8cf6a', 9)).join(''),
    huevo: () => mancha(200, 190, 68, '#fffaf0', 10, .16) + `<circle cx="196" cy="186" r="27" fill="#f5a01d"/><ellipse cx="187" cy="177" rx="9" ry="6" fill="#ffd67c"/>`,
    pescado: () => `<path d="M88 170C120 108 230 100 292 150L330 122 322 186 334 214 290 192C230 226 130 226 88 170Z" fill="#c67a22"/><path d="M104 168C136 122 226 118 280 154 226 200 146 208 104 168Z" fill="#eba83f"/>` + Array.from({ length: 34 }, () => `<circle cx="${118 + rnd() * 160}" cy="${142 + rnd() * 48}" r="3.4" fill="${rnd() < .5 ? '#ffd587' : '#b9691a'}"/>`).join('') + `<path d="M262 262a40 40 0 0 1 60-44Z" fill="#f7e04c" stroke="#d9b91f" stroke-width="6"/>`,
    verde: () => Array.from({ length: 11 }, () => { const a = -.7 + rnd() * 1.1, r = 78 + rnd() * 34; return mancha(200 + Math.cos(a) * r, 200 + Math.sin(a) * r, 17, ['#5c8a2f', '#7fae3f', '#d13a25', '#4d7429'][Math.floor(rnd() * 4)], 7, .28); }).join('') };
  return `<svg class="gira" viewBox="0 0 400 400" aria-hidden="true"><circle cx="200" cy="200" r="188" fill="#5a2412"/><circle cx="200" cy="200" r="176" fill="#a34a27"/><circle cx="200" cy="200" r="146" fill="#7d3319"/>${cosas.length ? cosas.map(c => f[c]()).join('') : '<path d="M120 200h160M200 120v160" stroke="#a34a27" stroke-width="10" stroke-linecap="round" transform="rotate(45 200 200)"/>'}<path d="M52 128A166 166 0 0 1 160 40" stroke="#d98a5c" stroke-width="9" fill="none" stroke-linecap="round"/></svg>`;
}
const hoyDia = new Date().getDay(), orden = [1, 2, 3, 4, 5, 6, 0];
$('dias').innerHTML = orden.map(i => `<button type="button" data-i="${i}">${i === hoyDia ? 'Hoy' : SEMANA[i][0]}</button>`).join('');
function verDia(i) {
  const [d, n, t, p, c] = SEMANA[i];
  [...$('dias').children].forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === i));
  $('hoy').innerHTML = `<div><h3>${n}</h3><p>${t}</p>${p ? `<strong>${pesos(p)}</strong>` : ''}</div>${plato(c, i)}`;
}
$('dias').addEventListener('click', e => { const b = e.target.closest('button'); if (b) verDia(+b.dataset.i); });

/* ---------- Carta ---------- */
let tipo = 'De fondo';
$('tipos').innerHTML = Object.keys(CARTA).map(t => `<button type="button">${t}</button>`).join('');
function verCarta() {
  [...$('tipos').children].forEach(b => b.setAttribute('aria-pressed', b.textContent === tipo));
  $('lista').innerHTML = CARTA[tipo].filter(x => !$('sincarne').checked || x[3]).map(([n, d, p, v]) => `<article><h3>${n}</h3><b>${pesos(p)}</b><p>${d}${v && tipo !== 'Para tomar' ? ' <em>Sin carne</em>' : ''}</p></article>`).join('');
}
$('tipos').addEventListener('click', e => { if (e.target.closest('button')) { tipo = e.target.textContent; verCarta(); } });
$('sincarne').addEventListener('change', verCarta);

/* ---------- Plano y reserva ---------- */
const MESAS = [];
const mesa = (zona, x, y, w, h, cap, redonda) => MESAS.push({ id: MESAS.length + 1, zona, x, y, w, h, cap, redonda });
for (let i = 0; i < 9; i++) if (i !== 4) mesa('corredor', 100 + i * 100, 598, 40, 40, 2, 1);
for (const y of [105, 215, 325, 435]) for (const x of [345, 655]) mesa('patio', x, y, 56, 56, 4);
mesa('patio', 500, 270, 62, 360, 22);
for (const y of [90, 208, 326, 444]) for (const x of [82, 188]) mesa('comedor', x, y, 50, 74, 6);
for (const y of [118, 270, 422]) mesa('salón', 860, y, 66, 104, 12);
function sillas(m) {
  let s = ''; const c = (x, y) => s += `<circle class="s" cx="${x}" cy="${y}" r="9"/>`;
  if (m.cap === 2) { c(m.x - 30, m.y); c(m.x + 30, m.y); }
  else if (m.cap === 4) { c(m.x - 38, m.y); c(m.x + 38, m.y); c(m.x, m.y - 38); c(m.x, m.y + 38); }
  else { const n = m.cap / 2; for (let i = 0; i < n; i++) { const y = m.y - m.h / 2 + m.h * (i + .5) / n; c(m.x - m.w / 2 - 10, y); c(m.x + m.w / 2 + 10, y); } }
  return s;
}
$('plano').innerHTML = `<svg viewBox="0 0 1000 660" role="group" aria-label="Plano del restaurante"><rect x="4" y="4" width="992" height="652" rx="22" fill="#6f2c18"/>
<rect x="18" y="18" width="236" height="514" rx="8" fill="#fff0d2"/><rect x="266" y="18" width="468" height="514" rx="8" fill="#ffd98c"/><rect x="746" y="18" width="236" height="514" rx="8" fill="#fff0d2"/><rect x="18" y="544" width="964" height="98" rx="8" fill="#ffe2ab"/>
<path d="M266 80H734M266 160H734M266 240H734M266 320H734M266 400H734M266 480H734" stroke="#7ea044" stroke-width="7" stroke-dasharray="2 17" stroke-linecap="round" opacity=".75"/>
<path d="M254 250v60M746 250v60M455 532h90" stroke="#ffd98c" stroke-width="16"/>
<text x="32" y="46">Comedor</text><text x="280" y="46">Patio con parrón</text><text x="760" y="46">Salón</text><text x="500" y="605" text-anchor="middle">Corredor</text>
${MESAS.map(m => `<g class="mesa" role="button" tabindex="0" data-id="${m.id}">${sillas(m)}${m.redonda ? `<circle class="m" cx="${m.x}" cy="${m.y}" r="${m.w / 2}"/>` : `<rect class="m" x="${m.x - m.w / 2}" y="${m.y - m.h / 2}" width="${m.w}" height="${m.h}" rx="8"/>`}<text class="n" x="${m.x}" y="${m.y + 7}">${m.cap}</text></g>`).join('')}</svg>`;
$('hora').innerHTML = ['12:30', '13:30', '14:30', '15:30', '17:00', '18:30', '20:00', '21:30'].map(h => `<option ${h === '13:30' ? 'selected' : ''}>${h}</option>`).join('');
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dia = s => { const [a, b, c] = s.split('-').map(Number); return new Date(a, b - 1, c); };
const ahora = new Date(), min = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + 1), sab = new Date(min); while (sab.getDay() !== 6) sab.setDate(sab.getDate() + 1);
$('fecha').min = iso(min); $('fecha').value = iso(sab);
let gente = 4, elegida = 0;
const ocupada = m => { let h = 7; for (const c of $('fecha').value + $('hora').value + 'm' + m.id * 13) h = (h * 31 + c.charCodeAt(0)) % 9973; return h % 100 < 30; }; // disponibilidad de muestra
const sirve = m => m.cap >= gente && !ocupada(m) && (m.cap <= Math.max(4, gente * 2 + 1));
const nombreMesa = m => m.cap === 22 ? 'La mesa larga del patio' : `Mesa ${m.id}, ${m.zona === 'patio' ? 'en el patio' : m.zona === 'corredor' ? 'en el corredor' : m.zona === 'salón' ? 'en el salón' : 'en el comedor'}`;
function verPlano() {
  $('gente').textContent = gente; $('menos').disabled = gente < 2; $('mas').disabled = gente > 21;
  if (elegida && !sirve(MESAS[elegida - 1])) elegida = 0;
  document.querySelectorAll('.mesa').forEach(g => { const m = MESAS[g.dataset.id - 1], s = sirve(m); g.setAttribute('aria-disabled', !s); g.setAttribute('aria-pressed', m.id === elegida); g.setAttribute('aria-label', `${nombreMesa(m)}, para ${m.cap}${s ? '' : ocupada(m) ? ', ocupada' : ', no calza con su grupo'}`); });
  const n = MESAS.filter(sirve).length;
  $('elegida').textContent = elegida ? `${nombreMesa(MESAS[elegida - 1])}, para ${MESAS[elegida - 1].cap}.` : n ? `${n === 1 ? 'Hay 1 mesa' : `Hay ${n} mesas`} para ustedes. Toque una en el plano.` : 'No queda mesa a esa hora. Pruebe con otra hora o día.';
  $('aviso').textContent = '';
}
const tocar = e => { const g = e.target.closest('.mesa'); if (!g || g.getAttribute('aria-disabled') === 'true') return false; elegida = +g.dataset.id; verPlano(); return true; };
$('plano').addEventListener('click', tocar);
$('plano').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.mesa')) { e.preventDefault(); tocar(e); } });
$('menos').addEventListener('click', () => { gente = Math.max(1, gente - 1); verPlano(); });
$('mas').addEventListener('click', () => { gente = Math.min(22, gente + 1); verPlano(); });
$('forma').addEventListener('input', e => { e.target.removeAttribute('aria-invalid'); if (e.target.id !== 'nombre') verPlano(); });
$('forma').addEventListener('submit', e => {
  e.preventDefault();
  const falla = (id, t) => { $(id).setAttribute('aria-invalid', 'true'); $(id).focus(); $('aviso').textContent = t; }, f = $('fecha').value, n = $('nombre').value.trim();
  if (!f || f < iso(min)) return falla('fecha', 'Elija un día desde mañana en adelante.');
  if (dia(f).getDay() === 1) return falla('fecha', 'Los lunes cerramos. Elija otro día.');
  if (!elegida) { $('aviso').textContent = 'Falta elegir la mesa. Toque una amarilla en el plano.'; return; }
  if (!n) return falla('nombre', 'Escriba a nombre de quién queda.');
  $('aviso').textContent = `Mesa reservada (de muestra) para ${n}: ${dia(f).toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' })} a las ${$('hora').value}, ${gente} ${gente === 1 ? 'persona' : 'personas'}.`;
});

/* ---------- El pueblo ---------- */
const teja = (x, y, w, h, c = '#c2502c') => `<path d="M${x - 14} ${y}L${x + 16} ${y - h}H${x + w - 16}L${x + w + 14} ${y}Z" fill="${c}"/>` + Array.from({ length: Math.floor(w / 15) }, (_, i) => `<path d="M${x + 4 + i * 15} ${y}l3 ${-h + 4}" stroke="#96371b" stroke-width="3"/>`).join('');
const arbol = (x, y, r) => `<path d="M${x} ${y}v${-r * 1.4}" stroke="#4a1f10" stroke-width="9"/><circle cx="${x}" cy="${y - r * 1.9}" r="${r}" fill="#5d7f33"/><circle cx="${x - r * .6}" cy="${y - r * 1.4}" r="${r * .7}" fill="#4d7029"/><circle cx="${x + r * .3}" cy="${y - r * 2.2}" r="${r * .5}" fill="#7c9d43"/>`;
const FIG = [
  `<rect x="130" y="250" width="120" height="130" fill="#ffe9c4"/><rect x="60" y="150" width="78" height="230" fill="#fff3dc"/><path d="M52 150 99 82 146 150Z" fill="#c2502c"/><path d="M99 82V46M86 58h26" stroke="#ffe9c4" stroke-width="6"/><path d="M82 220v-26a17 17 0 0 1 34 0v26Z" fill="#6f2c18"/><path d="M80 380v-60a19 19 0 0 1 38 0v60Z" fill="#8a3f22"/>${teja(138, 252, 114, 44)}<rect x="176" y="296" width="30" height="40" rx="15" fill="#8a3f22"/>`,
  [0, 1, 2].map(i => { const x = 330 + i * 92, c = ['#c2331f', '#ee8424', '#4d7429'][i]; return `<path d="M${x} 290v90M${x + 78} 290v90" stroke="#4a1f10" stroke-width="6"/><rect x="${x}" y="338" width="78" height="42" fill="#9a5a2e"/>${[0, 1, 2, 3].map(k => `<path d="M${x - 6 + k * 22.5} 262h22.5v34a11 11 0 0 1-22.5 0Z" fill="${k % 2 ? '#fff0d2' : c}"/>`).join('')}${[0, 1, 2, 3].map(k => `<circle cx="${x + 13 + k * 17}" cy="332" r="8" fill="${['#f9c846', '#c2331f', '#7ea044', '#ee8424'][(k + i) % 4]}"/>`).join('')}`; }).join(''),
  `<rect x="670" y="262" width="300" height="118" fill="#c2331f"/><rect x="670" y="352" width="300" height="28" fill="#7a1f12"/>${teja(664, 264, 312, 62)}${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${672 + i * 57.6}" y="262" width="9" height="118" fill="#5a2412"/>`).join('')}<path d="M794 380v-74h52v74Z" fill="#4a1f10"/><path d="M820 306v74" stroke="#8a3f22" stroke-width="3"/>${[704, 748, 872, 922].map(x => `<rect x="${x}" y="296" width="26" height="42" fill="#fff0d2"/>`).join('')}<path d="M700 200v-30M700 170c-12-16 14-22 0-40" stroke="#fff0d2" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="690" y="196" width="22" height="26" fill="#8a3f22"/>`,
  `<path d="M1060 380v-60a62 62 0 0 1 124 0v60Z" fill="#a8552f"/><path d="M1102 380v-32a20 20 0 0 1 40 0v32Z" fill="#2c0d06"/><path d="M1108 380v-22a14 14 0 0 1 28 0v22Z" fill="#f08a24"/><rect x="1112" y="226" width="22" height="42" fill="#8a3f22"/>${[[1218, 26], [1262, 19], [1296, 23]].map(([x, r]) => `<path d="M${x - r * .5} ${378 - r * 2.3}h${r}l-${r * .12} ${r * .4}q${r * .9} ${r * .8} ${-r * .1} ${r * 1.9}h${-r * .56}q${-r} ${-r * 1.1} ${-r * .1} ${-r * 1.9}Z" fill="#9b4424"/>`).join('')}`,
  `<path d="M1360 380Q1450 130 1590 380Z" fill="#a4662c"/><path d="M1412 380Q1490 180 1560 380Z" fill="#c07f38"/><path d="M1430 376q34-26 14-50t26-48 10-44" stroke="#ffe0a0" stroke-width="5" stroke-dasharray="3 12" stroke-linecap="round" fill="none"/><path d="M1458 230h50M1464 230v-40M1502 230v-40" stroke="#4a1f10" stroke-width="6"/><path d="M1450 192 1483 166 1516 192Z" fill="#c2331f"/>`
];
const CAJA = [[40, 40, 225], [318, 240, 285], [650, 110, 340], [1050, 210, 280], [1356, 150, 240]];
$('calle').innerHTML = `<svg viewBox="0 0 1600 440" role="group" aria-label="El pueblo"><rect width="1600" height="440" fill="#f3a03a"/><circle cx="1290" cy="120" r="62" fill="#ffe08a"/><path d="M0 250Q180 150 380 230T800 190T1200 215T1600 150V440H0Z" fill="#e07f2f"/><path d="M0 310Q260 240 520 290T1050 270T1600 280V440H0Z" fill="#cf6526"/><rect y="376" width="1600" height="64" fill="#8a3f22"/><path d="M0 408H1600" stroke="#f9c846" stroke-width="5" stroke-dasharray="2 20" stroke-linecap="round"/>${arbol(292, 380, 34)}${arbol(632, 380, 42)}${arbol(1010, 380, 36)}${arbol(1338, 380, 30)}
${LUGARES.map((l, i) => `<g class="lugar" role="button" tabindex="0" data-i="${i}" aria-label="${l[0]}"><rect class="base" x="${CAJA[i][0]}" y="${CAJA[i][1]}" width="${CAJA[i][2]}" height="${384 - CAJA[i][1]}" rx="14" fill="transparent"/><g class="fig">${FIG[i]}</g></g>`).join('')}</svg>`;
let lugar = 2;
function verLugar(i) { lugar = i; document.querySelectorAll('.lugar').forEach((g, j) => g.setAttribute('aria-pressed', i === j)); const [n, t, d] = LUGARES[i]; $('parada').innerHTML = `<h3>${n}</h3><div><p>${t}</p><strong>${d}</strong></div>`; }
const irLugar = e => { const g = e.target.closest('.lugar'); if (g) verLugar(+g.dataset.i); return !!g; };
$('calle').addEventListener('click', irLugar);
$('calle').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && irLugar(e)) e.preventDefault(); });

/* ---------- Conserva lo elegido si la página se actualiza ---------- */
const hot = self.claude?.hot;
hot?.snapshot(() => ({ tipo, sc: $('sincarne').checked, gente, elegida, fecha: $('fecha').value, hora: $('hora').value, nombre: $('nombre').value, lugar }));
const partir = d => {
  if (CARTA[d.tipo]) tipo = d.tipo; if (d.sc) $('sincarne').checked = true; if (d.gente) gente = d.gente; if (MESAS[d.elegida - 1]) elegida = d.elegida;
  if (d.fecha) $('fecha').value = d.fecha; if (d.hora) $('hora').value = d.hora; if (d.nombre) $('nombre').value = d.nombre;
  verDia(hoyDia); verCarta(); verPlano(); verLugar(d.lugar ?? 2);
};
partir({}); hot?.ready?.(d => d && Object.keys(d).length && partir(d));
}
