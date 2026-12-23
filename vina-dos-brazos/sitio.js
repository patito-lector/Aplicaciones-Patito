{
const $ = id => document.getElementById(id);
const pesos = n => '$' + String(n).replace(/\B(?=(\d{3})+$)/g, '.');
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- Datos: edite aquí vinos, suelos y visitas ---------- */
const VINOS = [
  { id: 'limo', nombre: 'Limo', cepa: 'Carménère', hondo: 'De 0 a 90 cm', suelo: 'Tierra fina y fresca que el río dejó en cada crecida. Guarda agua y deja madurar sin apuro.', nota: 'Pimentón asado, ciruela y un final suave.', mesa: 'Pastel de choclo', dulce: 'De leche, con avellana', copa: '#6d1238', guarda: '5 años', precio: 11900, color: '#9a6b3f', vidrio: '#2b3a1f' },
  { id: 'arena', nombre: 'Arena', cepa: 'Sauvignon Blanc', hondo: 'De 90 a 160 cm', suelo: 'Aguas lentas dejaron una franja clara y suelta. Drena rápido y las raíces la cruzan sin detenerse.', nota: 'Pomelo, pasto recién cortado y un final salino.', mesa: 'Ceviche de reineta', dulce: 'Blanco, con limón', copa: '#ead98a', guarda: '3 años', precio: 10900, color: '#d3a55a', vidrio: '#8c9a55' },
  { id: 'ripio', nombre: 'Ripio', cepa: 'Syrah', hondo: 'De 160 a 250 cm', suelo: 'Piedra chica y apretada. La parra se esfuerza, da menos uva y la concentra.', nota: 'Mora, pimienta negra y algo de humo.', mesa: 'Cordero al palo', dulce: 'Amargo, con sal de mar', copa: '#560f35', guarda: '9 años', precio: 17900, color: '#8f8a7e', vidrio: '#24301f' },
  { id: 'bolon', nombre: 'Bolón', cepa: 'Cabernet Sauvignon', hondo: 'De 250 a 360 cm', suelo: 'Piedras redondas del antiguo lecho, bajadas de la cordillera. Aquí llegan solo las raíces viejas.', nota: 'Cassis, grafito y tanino firme.', mesa: 'Asado de tira', dulce: 'Amargo, 80% cacao', copa: '#480b26', guarda: '15 años', precio: 26900, color: '#5e6f77', vidrio: '#1b2620' }
];
const PLANES = [
  { nombre: 'Caminata y cata', que: 'Una vuelta por los cuatro cuarteles y una copa de cada vino. Dura 90 minutos.', precio: 18000 },
  { nombre: 'Bajar a la calicata', que: 'Se entra a la zanja de tres metros para tocar las capas y probar los vinos ahí mismo. Dura 2 horas.', precio: 29000 },
  { nombre: 'Cabalgata al atardecer', que: 'Al paso entre las hileras, con caballos mansos, hasta ver caer el sol con una copa en la mano. Dura 2 horas.', precio: 42000 },
  { nombre: 'Vino y chocolate', que: 'En el túnel de barricas, cada vino con el chocolate que mejor le queda. Dura 75 minutos.', precio: 24000 },
  { nombre: 'Almuerzo bajo el parrón', que: 'Tres platos de campo a la sombra, con los cuatro vinos en la mesa. Dura 3 horas.', precio: 46000 }
];
const AGUA = { nombre: 'Agua', hondo: 'Desde los 360 cm', suelo: 'El Maipo sigue corriendo aquí abajo, entre las piedras.' };

/* ---------- Dibujo de la botella ---------- */
let azar = 7;
const rnd = () => (azar = (azar * 16807) % 2147483647) / 2147483647;
const dibujo = VINOS.map((v, i) => {
  azar = 41 + i * 97;
  // La etiqueta es un corte del suelo: más hondo, piedras más grandes
  let s = '';
  if (i === 0) for (let y = 0; y < 6; y++) s += `<path d="M0 ${y * 9 + 6}q22 ${rnd() * 8 - 4} 45 0t45 0" stroke="#5b3a1d" stroke-width="${1 + rnd() * 2.4}" fill="none"/>`;
  else { const r = [0, 1.3, 4, 10][i], n = [0, 170, 62, 14][i]; for (let k = 0; k < n; k++) s += `<ellipse cx="${(rnd() * 90).toFixed(1)}" cy="${(rnd() * 54).toFixed(1)}" rx="${(r * (.8 + rnd() * .6)).toFixed(1)}" ry="${(r * (.6 + rnd() * .3)).toFixed(1)}" fill="${['#e8dfc8', '#4b4a42', '#b9ad92', '#7c4a35', '#cfc6b0'][Math.floor(rnd() * 5)]}"/>`; }
  return s;
});
let nid = 0;
function botella(i) {
  const v = VINOS[i], u = 'b' + nid++;
  return `<svg viewBox="0 0 110 400" aria-hidden="true"><defs><linearGradient id="${u}"><stop offset="0" stop-color="#fff" stop-opacity=".05"/><stop offset=".16" stop-color="#fff" stop-opacity=".42"/><stop offset=".25" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient><clipPath id="${u}c"><rect x="10" y="226" width="90" height="54"/></clipPath></defs>
  <path id="${u}p" d="M41 6h28v96c0 26 35 30 35 66v218q0 10-10 10H16q-10 0-10-10V168c0-36 35-40 35-66Z" fill="${v.vidrio}"/>
  <path d="M39 4h32v76H39Z" fill="${v.color}"/><path d="M38 4h34v9H38Z" fill="#000" opacity=".22"/>
  <rect x="6" y="190" width="98" height="146" fill="#f1ede0"/>
  <g transform="translate(10 226)" ><rect width="90" height="54" fill="${v.color}"/></g><g clip-path="url(#${u}c)"><g transform="translate(10 226)">${dibujo[i]}</g></g>
  <text x="55" y="216" text-anchor="middle" font-family="Young Serif,serif" font-size="23" fill="#1d211c">${v.nombre}</text>
  <text x="55" y="299" text-anchor="middle" font-family="Instrument Sans,sans-serif" font-weight="600" font-size="9.5" fill="#1d211c">${v.cepa}</text>
  <path d="M35 317c9-8 31-8 40 0M35 317c9 8 31 8 40 0" fill="none" stroke="#7b1c47" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M41 6h28v96c0 26 35 30 35 66v218q0 10-10 10H16q-10 0-10-10V168c0-36 35-40 35-66Z" fill="url(#${u})"/></svg>`;
}

function copa(i) {
  const u = 'g' + nid++, c = VINOS[i].copa;
  return `<svg class="copa" viewBox="0 0 110 230" aria-hidden="true"><defs><clipPath id="${u}"><path d="M17 46C6 92 16 132 55 136C94 132 104 92 93 46Z"/></clipPath></defs>
  <g clip-path="url(#${u})"><g class="sube"><rect x="0" y="88" width="110" height="60" fill="${c}"/><ellipse cx="55" cy="88" rx="47" ry="6" fill="${c}"/><ellipse cx="55" cy="88" rx="45" ry="5" fill="#fff" opacity=".25"/></g></g>
  <path class="hilo" d="M55 0V128" stroke="${c}" stroke-width="6" stroke-linecap="round"/>
  <path d="M21 26C0 88 14 132 55 136C96 132 110 88 89 26" fill="rgba(255,255,255,.1)" stroke="#dcebe8" stroke-width="2.4"/><ellipse cx="55" cy="26" rx="34" ry="4.5" fill="none" stroke="#dcebe8" stroke-width="2"/>
  <path d="M55 136V212" stroke="#dcebe8" stroke-width="5"/><ellipse cx="55" cy="216" rx="35" ry="7" fill="rgba(255,255,255,.14)" stroke="#dcebe8" stroke-width="2.4"/><path d="M22 58C17 86 20 104 29 118" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".55"/></svg>`;
}

/* ---------- Capas del recorrido ---------- */
$('capas').innerHTML = [...VINOS, AGUA].map(v => `<article><h2>${v.nombre}</h2><p>${v.suelo}</p><strong>${v.hondo}${v.cepa ? `. De aquí sale el ${v.cepa}.` : ''}</strong></article>`).join('');

/* ---------- Mapa del predio ---------- */
const ISLA = 'M60 300C150 150 330 82 520 88C720 94 850 170 940 292C850 420 690 508 490 512C300 516 140 440 60 300Z';
const CUARTELES = [ // de limo (centro de la isla) a bolón (orilla de aguas arriba)
  { d: 'M205 236C270 176 350 146 440 140L432 292L178 296Z', x: 320, y: 236, g: 8 },
  { d: 'M178 312L432 308L426 462C330 452 236 400 178 312Z', x: 326, y: 378, g: -14 },
  { d: 'M458 308L650 304L668 420C600 452 530 466 452 466Z', x: 560, y: 392, g: 84 },
  { d: 'M462 139C620 134 760 190 836 292L668 300L648 288L458 292Z', x: 622, y: 232, g: 62 }
];
$('mapa').innerHTML = `<svg viewBox="0 0 1000 600" role="group" aria-label="Mapa de la viña entre los dos brazos del río">
<defs>${CUARTELES.map((c, i) => `<pattern id="h${i}" width="15" height="15" patternUnits="userSpaceOnUse" patternTransform="rotate(${c.g})"><rect width="15" height="15" fill="${VINOS[i].color}"/><path d="M0 7.5h15" stroke="#5f7a2c" stroke-width="7"/><path d="M0 5.5h15" stroke="#8fa544" stroke-width="2.5" stroke-dasharray="5 3"/></pattern>`).join('')}</defs>
<path d="M1090 292H1000C880 292 880 40 520 40S150 210 0 300H-90M0 300C150 390 200 560 500 560S880 292 1000 292" fill="none" stroke="#3f8f92" stroke-width="58" stroke-linejoin="round"/>
<path class="corriente" d="M1010 284C880 270 860 32 520 32S150 200 -10 292"/><path class="corriente" style="animation-delay:-3s" d="M1010 300C880 310 860 568 500 568S150 400 -10 308"/>
<path d="${ISLA}" fill="#c9b98a"/><path d="${ISLA}" fill="none" stroke="#e8dfc0" stroke-width="7" stroke-dasharray="1 13" stroke-linecap="round"/>
<path d="M445 40V560" stroke="#efe6cc" stroke-width="11"/><path d="M160 304H860" stroke="#efe6cc" stroke-width="9"/>
${CUARTELES.map((c, i) => `<g class="cuartel" role="button" tabindex="0" data-i="${i}" aria-label="${VINOS[i].nombre}, ${VINOS[i].cepa}"><path class="t" d="${c.d}" fill="url(#h${i})" stroke-linejoin="round"/><text x="${c.x}" y="${c.y}">${VINOS[i].nombre}</text></g>`).join('')}
<g transform="translate(706 330)"><path d="M0 26 34 4 68 26V58H0Z" fill="#f5efdd"/><path d="M-6 28 34 0 74 28" fill="none" stroke="#a8442a" stroke-width="11" stroke-linejoin="round"/><rect x="26" y="34" width="16" height="24" fill="#3a2318"/></g>
${[[800, 330], [820, 342], [838, 326], [130, 290], [146, 306], [128, 316]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="19" fill="#3f6130"/>`).join('')}
<text class="rotulo" x="6" y="170">Al mar</text><text class="rotulo" x="994" y="170" text-anchor="end">Cordillera</text></svg>`;
let actual = 3;
function mostrar(i, enfoca) {
  actual = i;
  const v = VINOS[i];
  document.querySelectorAll('.cuartel').forEach((g, j) => g.setAttribute('aria-pressed', i === j));
  $('vino').innerHTML = `<div class="servido"><div class="entra">${botella(i)}</div>${copa(i)}</div><div><h3>${v.nombre}</h3><p class="cepa">${v.cepa}</p><p>${v.nota}</p>
  <dl><dt>En la mesa</dt><dd>${v.mesa}</dd><dt>Chocolate</dt><dd>${v.dulce}</dd><dt>Guarda</dt><dd>Hasta ${v.guarda}</dd><dt>Suelo</dt><dd>${v.hondo}</dd></dl>
  <span class="precio">${pesos(v.precio)}</span><button class="boton" type="button" id="sumar">Agregar a su caja</button></div>`;
}
const enMapa = e => { const g = e.target.closest('.cuartel'); if (g) { mostrar(+g.dataset.i); return true; } };
$('mapa').addEventListener('click', enMapa);
$('mapa').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && enMapa(e)) e.preventDefault(); });
$('vino').addEventListener('click', e => {
  if (e.target.id !== 'sumar') return;
  e.target.textContent = agregar(actual) ? `Agregada, van ${caja.length} de 6` : 'La caja ya está llena';
});

/* ---------- Caja de seis ---------- */
let caja = [];
$('estante').innerHTML = VINOS.map((v, i) => `<button type="button" data-i="${i}" aria-label="Agregar ${v.nombre}">${botella(i)}<span><b>${v.nombre}</b>${pesos(v.precio)}</span></button>`).join('');
function pintarCaja(nueva = -1) {
  $('huecos').innerHTML = Array.from({ length: 6 }, (_, k) => k < caja.length
    ? `<button type="button" data-k="${k}" class="${k === nueva ? 'cae' : ''}" aria-label="Sacar ${VINOS[caja[k]].nombre}">${botella(caja[k])}</button>` : '<i></i>').join('');
  const n = caja.length, f = 6 - n;
  $('cuenta').textContent = n;
  $('total').textContent = pesos(caja.reduce((s, i) => s + VINOS[i].precio, 0));
  $('falta').textContent = !n ? 'Su caja está vacía. Toque una botella para empezar.' : f ? `${f === 1 ? 'Falta 1 botella' : `Faltan ${f} botellas`} para cerrarla.` : 'Caja completa.';
  $('pedir').disabled = f > 0;
}
function agregar(i) { if (caja.length > 5) return false; caja.push(i); pintarCaja(caja.length - 1); return true; }
$('estante').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !agregar(+b.dataset.i)) $('falta').textContent = 'La caja está llena. Saque una botella para cambiarla.'; });
$('huecos').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { caja.splice(+b.dataset.k, 1); pintarCaja(); } });
$('pedir').addEventListener('click', () => { $('falta').textContent = 'Pedido de muestra listo. Como la viña es ficticia, no se cobra ni se envía.'; });

/* ---------- Visitas ---------- */
$('planes').insertAdjacentHTML('beforeend', PLANES.map((p, i) => `<label for="plan${i}"><input type="radio" name="plan" id="plan${i}" value="${i}" ${i === 1 ? 'checked' : ''}><b>${p.nombre}</b><span>${p.que}</span><em>${pesos(p.precio)} por persona</em></label>`).join(''));
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dia = s => { const [a, b, c] = s.split('-').map(Number); return new Date(a, b - 1, c); };
const hoy = new Date(), manana = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 1), prox = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 7);
while (prox.getDay() !== 6) prox.setDate(prox.getDate() + 1);
$('fecha').min = iso(manana); $('fecha').value = iso(prox);
let gente = 2;
const plan = () => +document.querySelector('[name=plan]:checked').value;
function visita() {
  $('personas').textContent = gente; $('menos').disabled = gente < 2; $('masp').disabled = gente > 11;
  $('tvisita').textContent = pesos(PLANES[plan()].precio * gente); $('aviso').textContent = '';
}
$('menos').addEventListener('click', () => { gente = Math.max(1, gente - 1); visita(); });
$('masp').addEventListener('click', () => { gente = Math.min(12, gente + 1); visita(); });
$('forma').addEventListener('input', e => { e.target.removeAttribute('aria-invalid'); visita(); });
$('forma').addEventListener('submit', e => {
  e.preventDefault();
  const falla = (id, t) => { $(id).setAttribute('aria-invalid', 'true'); $(id).focus(); $('aviso').textContent = t; };
  const f = $('fecha').value, n = $('nombre').value.trim();
  if (!f || f < iso(manana)) return falla('fecha', 'Elija una fecha desde mañana en adelante.');
  if (dia(f).getDay() === 1) return falla('fecha', 'Los lunes la viña cierra. Elija otro día.');
  if (!n) return falla('nombre', 'Escriba el nombre de quien reserva.');
  $('aviso').textContent = `Visita de muestra reservada: ${PLANES[plan()].nombre}, ${dia(f).toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' })}, ${gente} ${gente === 1 ? 'persona' : 'personas'}, a nombre de ${n}.`;
});

/* ---------- Hojas que caen con el scroll ---------- */
const HOJA = 'M50 96C48 86 49 78 50 70C40 82 24 84 14 76C20 70 20 64 16 58C8 54 4 44 6 34C16 36 24 36 28 30C28 18 38 8 50 2C62 8 72 18 72 30C76 36 84 36 94 34C96 44 92 54 84 58C80 64 80 70 86 76C76 84 60 82 50 70';
const HOJAS = [[78, 4, 210, '#b8391f', .5, 14], [90, 34, 150, '#7b1c47', .9, -40], [66, 1, 100, '#d9692a', 1.3, 70], [95, 66, 230, '#cf5a22', .7, 200], [58, 86, 110, '#a32d2a', 1.1, 120]];
$('hojas').innerHTML = HOJAS.map(h => `<svg viewBox="0 0 100 100" style="--x:${h[0]}%;--y:${h[1]}%;--w:${h[2]}px"><path d="${HOJA}Z" fill="${h[3]}"/><path d="M50 98V12M50 70L16 40M50 70L84 40M50 70L22 74M50 70L78 74" stroke="#e8a92e" stroke-width="1.6" fill="none"/></svg>`).join('');
function scroll() {
  const r = $('visitas').getBoundingClientRect(), t = (innerHeight - r.top) / (innerHeight + r.height);
  if (t > 0 && t < 1) [...$('hojas').children].forEach((s, i) => { const h = HOJAS[i], q = quieto ? .5 : t; s.style.transform = `translate(${Math.sin(q * 7 + i) * 40}px,${(q - .55) * 620 * h[4]}px) rotate(${h[5] + q * 150 * h[4]}deg)`; });
}
addEventListener('scroll', scroll, { passive: true });

/* ---------- Conserva lo elegido si la página se actualiza ---------- */
const hot = self.claude?.hot;
hot?.snapshot(() => ({ caja, actual, gente, plan: plan(), fecha: $('fecha').value, nombre: $('nombre').value }));
const partir = d => {
  caja = (d.caja || []).filter(i => VINOS[i]).slice(0, 6);
  if (d.gente) gente = d.gente;
  if (PLANES[d.plan]) $('plan' + d.plan).checked = true;
  if (d.fecha) $('fecha').value = d.fecha;
  if (d.nombre) $('nombre').value = d.nombre;
  mostrar(d.actual ?? 3); pintarCaja(); visita(); scroll();
};
partir({}); hot?.ready?.(d => d && Object.keys(d).length && partir(d));
}
