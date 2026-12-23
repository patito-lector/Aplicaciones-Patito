{
const $ = id => document.getElementById(id);
const pesos = n => '$' + String(n).replace(/\B(?=(\d{3})+$)/g, '.'), coma = n => String(n.toFixed(2)).replace('.', ',');

/* ---------- Datos: edita aquí toboganes, precios y cosas ---------- */
const TOBOGANES = [ // nombre, descripción, estatura mínima, máxima, dibujo
  ['El Renacuajo', 'Bajito y con agua hasta la rodilla.', 80, 130, '<path d="M60 132V84M84 132V84" class="p"/><path d="M52 84h38q30 0 46 26t54 26" stroke="#2f9e44"/>'],
  ['Los Mellizos', 'Dos pistas iguales, para hacer carreras.', 110, 0, '<path d="M44 140V40M66 140V40" class="p"/><path d="M40 40h30L236 128" stroke="#f57c14"/><path d="M40 62h30L206 136" stroke="#e8315a"/>'],
  ['El Guatazo', 'Dos vueltas desde 10 metros.', 120, 0, '<path d="M44 140V20M190 118V70" class="p"/><path d="M40 20H170q44 0 44 25t-44 25H100q-36 0-36 22t36 22h70q34 0 54 20" stroke="#0a8fae"/>'],
  ['El Calladito', 'Casi vertical. Nadie alcanza a gritar.', 140, 0, '<path d="M74 140V14M98 140V14" class="p"/><path d="M68 14h30q22 0 28 34l12 58q6 26 34 26h64" stroke="#7a3fc4"/>']
];
const PRECIO = { dia: { adultos: 9000, ninos: 6000 }, noche: { adultos: 14000, ninos: 9000 } };
const EXTRAS = [ // id, nombre, precio, se cobra por noche, solo con carpa
  ['mesa', 'Mesa con parrilla reservada', 8000, 0, 0], ['quincho', 'Quincho techado para 20', 35000, 0, 0], ['flota', 'Dos flotadores grandes', 5000, 0, 0], ['carpa', 'Carpa armada para cuatro', 18000, 1, 1], ['lena', 'Saco de leña', 4500, 0, 1]
];
const COSAS = { siempre: ['Traje de baño', 'Toalla', 'Bloqueador', 'Chalas', 'Gorro', 'Agua', 'Sandía', 'Cosas para el asado', 'Carbón', 'Cartas'], noche: ['Carpa', 'Saco de dormir', 'Linterna', 'Polerón', 'Cepillo de dientes', 'Repelente'] };

let est = { modo: 'dia', adultos: 2, ninos: 2, noches: 2, extras: ['mesa'], listo: [] };

/* ---------- Estatura ---------- */
function verEstatura() {
  const c = +$('cm').value, k = 2.05, base = 425, y = v => base - v * k, h = c * k, x = 178, r = h * (c < 120 ? .125 : .1);
  $('vercm').textContent = coma(c / 100) + ' m';
  $('regla').innerHTML = `<rect x="22" y="${y(200)}" width="62" height="${200 * k}" rx="10" fill="#fff"/>${Array.from({ length: 21 }, (_, i) => `<path d="M22 ${y(i * 10)}h${i % 5 ? 16 : 30}" stroke="#04333f" stroke-width="3"/>`).join('')}${[50, 100, 150].map(v => `<text x="80" y="${y(v) - 7}" text-anchor="end" font-family="Bagel Fat One" font-size="17" fill="#04333f">${v}</text>`).join('')}
<path d="M22 ${y(c)}H${x + 50}" stroke="#e8315a" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 12"/>
<g><rect x="${x - h * .1}" y="${base - h * .34}" width="${h * .085}" height="${h * .34}" rx="${h * .04}" fill="#c98556"/><rect x="${x + h * .015}" y="${base - h * .34}" width="${h * .085}" height="${h * .34}" rx="${h * .04}" fill="#c98556"/>
<path d="M${x - h * .11} ${base - h * .7}L${x - h * .2} ${base - h * .92}M${x + h * .11} ${base - h * .7}L${x + h * .17} ${base - h * .46}" stroke="#c98556" stroke-width="${h * .065}" stroke-linecap="round"/>
<rect x="${x - h * .125}" y="${base - h * .76}" width="${h * .25}" height="${h * .5}" rx="${h * .09}" fill="#c98556"/><path d="M${x - h * .125} ${base - h * .46}h${h * .25}v${h * .2}h${-h * .11}l${-h * .015} ${-h * .06}l${-h * .015} ${h * .06}h${-h * .11}Z" fill="#e8315a"/>
<circle cx="${x}" cy="${y(c) + r}" r="${r}" fill="#c98556"/><path d="M${x - r} ${y(c) + r * .95}A${r} ${r} 0 0 1 ${x + r} ${y(c) + r * .95}Q${x} ${y(c) + r * .3} ${x - r} ${y(c) + r * .95}" fill="#3b2016"/><circle cx="${x - r * .36}" cy="${y(c) + r * 1.1}" r="${r * .1}" fill="#04333f"/><circle cx="${x + r * .36}" cy="${y(c) + r * 1.1}" r="${r * .1}" fill="#04333f"/><path d="M${x - r * .36} ${y(c) + r * 1.4}q${r * .36} ${r * .36} ${r * .72} 0" stroke="#04333f" stroke-width="${r * .12}" fill="none" stroke-linecap="round"/></g><path d="M8 ${base + 3}H292" stroke="#04333f" stroke-width="7" stroke-linecap="round"/>`;
  $('toboganes').innerHTML = TOBOGANES.map(([n, d, min, max, dib]) => {
    const si = c >= min && (!max || c <= max);
    return `<article class="${si ? '' : 'no'}"><svg viewBox="0 0 260 150" fill="none" stroke-width="17" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g>${dib.replace(/class="p"/g, 'stroke="#04333f" stroke-width="6"')}</g><path d="M150 145q14-8 28 0t28 0 28 0 22 0" stroke="#0a8fae" stroke-width="6"/></svg><h3>${n}</h3><p>${d}</p><strong>${si ? 'Te puedes tirar' : c < min ? `Te faltan ${min - c} cm` : `Es hasta ${coma(max / 100)} m`}</strong></article>`;
  }).join('');
}
$('cm').addEventListener('input', verEstatura);

/* ---------- Visita ---------- */
const FILAS = [['adultos', 'Adultos', 1, 20], ['ninos', 'Niños de 3 a 11 años', 0, 20], ['noches', 'Noches', 1, 14]];
$('contadores').innerHTML = FILAS.map(([k, n]) => `<div class="fila" id="f-${k}"><div><b>${n}</b><span id="p-${k}"></span></div><div class="paso" role="group" aria-label="${n}"><button type="button" data-k="${k}" data-d="-1" aria-label="Quitar">−</button><output id="n-${k}"></output><button type="button" data-k="${k}" data-d="1" aria-label="Agregar">+</button></div></div>`).join('');
$('extras').insertAdjacentHTML('beforeend', EXTRAS.map(([id, n, p, xn, s]) => `<label for="x-${id}"><input type="checkbox" id="x-${id}" value="${id}">${n}<span>${pesos(p)}${xn ? ' por noche' : ''}</span></label>`).join(''));
function verVisita() {
  const n = est.modo === 'noche', veces = n ? est.noches : 1, pr = PRECIO[est.modo];
  [...$('modo').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.m === est.modo));
  $('f-noches').hidden = !n; $('f-noches').style.display = n ? '' : 'none';
  FILAS.forEach(([k, , a, b]) => { $('n-' + k).textContent = est[k]; const [q, m] = $('f-' + k).querySelectorAll('button'); q.disabled = est[k] <= a; m.disabled = est[k] >= b; });
  $('p-adultos').textContent = pesos(pr.adultos) + (n ? ' por noche' : ''); $('p-ninos').textContent = pesos(pr.ninos) + (n ? ' por noche' : ''); $('p-noches').textContent = 'La piscina va incluida';
  const li = [[`${est.adultos} ${est.adultos === 1 ? 'adulto' : 'adultos'}`, est.adultos * pr.adultos * veces]];
  if (est.ninos) li.push([`${est.ninos} ${est.ninos === 1 ? 'niño' : 'niños'}`, est.ninos * pr.ninos * veces]);
  EXTRAS.forEach(([id, nom, p, xn, solo]) => { const i = $('x-' + id); i.closest('label').style.display = solo && !n ? 'none' : ''; i.checked = est.extras.includes(id); if (i.checked && (n || !solo)) li.push([nom, p * (xn ? veces : 1)]); });
  $('detalle').innerHTML = li.map(([a, b]) => `<li><span>${a}</span><span>${pesos(b)}</span></li>`).join('');
  $('total').textContent = pesos(li.reduce((a, b) => a + b[1], 0)); $('lf').textContent = n ? 'Llegada' : 'Día'; $('aviso').textContent = ''; verBolso();
}
$('modo').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { est.modo = b.dataset.m; verVisita(); } });
$('contadores').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { est[b.dataset.k] += +b.dataset.d; verVisita(); } });
$('extras').addEventListener('change', e => { est.extras = est.extras.filter(x => x !== e.target.value); if (e.target.checked) est.extras.push(e.target.value); verVisita(); });
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, dia = s => { const [a, b, c] = s.split('-').map(Number); return new Date(a, b - 1, c); };
const abierto = d => [10, 11, 0, 1, 2].includes(d.getMonth()), hoy = new Date(), min = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 1), sab = new Date(min);
while (sab.getDay() !== 6 || !abierto(sab)) sab.setDate(sab.getDate() + 1);
$('fecha').min = iso(min); $('fecha').value = iso(sab);
$('forma').addEventListener('input', e => { e.target.removeAttribute('aria-invalid'); $('aviso').textContent = ''; });
$('forma').addEventListener('submit', e => {
  e.preventDefault(); const f = $('fecha').value, n = $('nombre').value.trim(), falla = (id, t) => { $(id).setAttribute('aria-invalid', 'true'); $(id).focus(); $('aviso').textContent = t; };
  if (!f || f < iso(min)) return falla('fecha', 'Elige un día desde mañana en adelante.');
  if (!abierto(dia(f))) return falla('fecha', 'Abrimos de noviembre a marzo. Elige otra fecha.');
  if (!n) return falla('nombre', 'Escribe a nombre de quién queda.');
  $('aviso').textContent = `Reserva de muestra lista, ${n}. Te esperamos el ${dia(f).toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' })}${est.modo === 'noche' ? `, por ${est.noches} ${est.noches === 1 ? 'noche' : 'noches'}` : ''}.`;
});

/* ---------- Bolso ---------- */
function verBolso() {
  const l = est.modo === 'noche' ? [...COSAS.siempre, ...COSAS.noche] : COSAS.siempre, q = l.filter(x => !est.listo.includes(x)).length;
  if ($('cosas').children.length !== l.length) $('cosas').innerHTML = l.map(x => `<button type="button">${x}</button>`).join('');
  [...$('cosas').children].forEach(b => b.setAttribute('aria-pressed', est.listo.includes(b.textContent)));
  $('faltan').textContent = !q ? 'Bolso listo. Ya puedes salir.' : `${q === l.length ? 'Toca lo que ya guardaste.' : q === 1 ? 'Falta 1 cosa.' : `Faltan ${q} cosas.`}${est.modo === 'noche' ? ' La lista incluye lo de dormir.' : ''}`;
}
$('cosas').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const x = b.textContent; est.listo = est.listo.includes(x) ? est.listo.filter(y => y !== x) : [...est.listo, x]; verBolso(); });

/* ---------- Conserva lo elegido si la página se actualiza ---------- */
const hot = self.claude?.hot;
hot?.snapshot(() => ({ est, cm: $('cm').value, fecha: $('fecha').value, nombre: $('nombre').value }));
const partir = d => { if (d.est) est = { ...est, ...d.est }; ['cm', 'fecha', 'nombre'].forEach(k => { if (d[k]) $(k).value = d[k]; }); verEstatura(); verVisita(); };
partir({}); hot?.ready?.(d => d && Object.keys(d).length && partir(d));
}
