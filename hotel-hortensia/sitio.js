{
const $ = id => document.getElementById(id);
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const lerp = (a, b, t) => a + (b - a) * t;
const tramo = (p, a, b) => { const t = Math.min(1, Math.max(0, (p - a) / (b - a))); return t * t * (3 - 2 * t); };
const pesos = n => '$' + String(n).replace(/\B(?=(\d{3})+$)/g, '.');

/* ---------- Datos ---------- */
const CUARTOS = [
  { nombre: 'La Rosa', precio: 148000, fondo: '#efc9c3', petalo: '#b23f5a', texto: 'La primera habitación de la casa. Lámpara de cristal, cortinas de caída larga y una cama vestida de rosa empolvado.', trae: ['Cama king, 34 m²', 'Ventana al jardín', 'Tina con patas'] },
  { nombre: 'La Azul', precio: 136000, fondo: '#bfd2e4', petalo: '#2f6795', texto: 'La más silenciosa, al fondo del pasillo. Un velador amplio, un buen cuadro y la luz justa para leer hasta tarde.', trae: ['Cama queen, 26 m²', 'Vista al patio interior', 'Ducha de lluvia'] },
  { nombre: 'La Lila', precio: 162000, fondo: '#d3c8e8', petalo: '#6a4da0', texto: 'Tiene su propio rincón de estar, con sillón tapizado y dos cómodas. Pensada para quedarse más de una noche.', trae: ['Cama king, 40 m²', 'Sala de estar', 'Bandeja de té'] },
  { nombre: 'La Blanca', precio: 124000, fondo: '#f1e9e4', petalo: '#8a5a3c', texto: 'Ropa de cama blanca y cortinas rosadas. La luz de la mañana entra primero aquí.', trae: ['Cama queen, 24 m²', 'Orientación oriente', 'Escritorio'] }
];
const TIMBRES = [
  ['Desayuno', 'Llega en bandeja, con pan tibio, fruta y café. También se sirve en el comedor.', 'De 7:00 a 11:00'],
  ['Té', 'Tres variedades, leche aparte y algo dulce del día.', 'De 16:00 a 19:00'],
  ['Planchado', 'Deje la prenda en el perchero. Vuelve lista en una hora.', 'De 8:00 a 22:00'],
  ['Flores', 'Cambiamos el agua cada mañana. Si quiere otro color, toque y lo traemos.', 'A toda hora'],
  ['Almohadas', 'Pluma, látex o trigo. Pruebe las tres y quédese con la suya.', 'A toda hora'],
  ['Silencio', 'Nadie llama a su puerta hasta que vuelva a tocar.', 'Hasta que usted diga']
];
const MOMENTOS = [
  { h: 8, t: 'La bandeja espera', p: 'A las ocho se abren las cortinas y el pasillo huele a pan. El desayuno puede llegar a la cama o esperar abajo.', f: '#f7ebe0', c: '#4b1424', luz: 1, noche: 0 },
  { h: 13, t: 'El jardín es suyo', p: 'Las hortensias se riegan a mediodía. Hay sombra, reposeras y limonada en la mesa larga.', f: '#efc9c3', c: '#4b1424', luz: .55, noche: 0 },
  { h: 19, t: 'Se encienden las lámparas', p: 'A las siete recorremos la casa encendiendo una por una. En la sala se sirve la primera copa.', f: '#8d3448', c: '#fff2ec', luz: 0, noche: .6 },
  { h: 23, t: 'La cama está abierta', p: 'Encontrará las sábanas dobladas, agua fresca y el velador prendido. El timbre sigue atento toda la noche.', f: '#2b0d1b', c: '#f8dcd6', luz: 0, noche: 1 }
];

/* ---------- Sonido: un timbre de dos notas, solo al tocar ---------- */
let audio;
function ding(notas = [659, 523]) {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    notas.forEach((f, i) => [1, 2.76].forEach((m, j) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .38;
      o.frequency.value = f * m;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(j ? .04 : .16, t + .01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 1.6);
    }));
  } catch { /* sin audio, el sitio sigue igual */ }
}

/* ---------- Entrada ---------- */
const FOTO = { w: 1376, h: 768, vano: 535, ancho: 570 }; // vano de la puerta dentro de habitacion.webp
const HOJA = { w: 555, h: 970 };
const angosta = matchMedia('(max-width:899px),(max-aspect-ratio:7/5)');
let m = {};
function medir() {
  const vw = document.documentElement.clientWidth, vh = $('escena').clientHeight;
  const s = Math.max(vw / FOTO.w, vh / FOTO.h);
  const foco = vw < vh ? 900 : 820;
  const izq = Math.min(0, Math.max(vw - FOTO.w * s, vw / 2 - foco * s));
  const k0 = angosta.matches ? Math.min(vw / 620, vh * .74 / HOJA.h) : vh / HOJA.h;
  m = { vw, vh, k0, k1: FOTO.ancho * s / HOJA.w, x0: vw / 2 - HOJA.w * k0 / 2, x1: izq + FOTO.vano * s };
  // En pantallas muy anchas la puerta final debe cubrir también el alto
  m.k1 = Math.max(m.k1, vh / HOJA.h);
  Object.assign($('cuarto').style, { width: FOTO.w * s + 'px', left: izq + 'px', top: (vh - FOTO.h * s) / 2 + 'px' });
}
const avance = el => { const r = el.getBoundingClientRect(); return Math.min(1, Math.max(0, -r.top / (r.height - m.vh))); };

function entrada() {
  const p = avance($('entrada'));
  const cam = tramo(p, .2, .72), abre = tramo(p, .1, .62), sale = tramo(p, .02, .22), pared = 1 - tramo(p, .64, .8), hola = tramo(p, .76, .88);
  const k = lerp(m.k0, m.k1, cam), x = lerp(m.x0, m.x1, cam), y = m.vh - HOJA.h * k;
  $('pared').style.transform = `translate(${x}px,${y}px) scale(${k})`;
  $('pared').style.opacity = pared;
  $('pared').style.visibility = pared ? 'visible' : 'hidden';
  const r = k / m.k0, yo = m.vh - HOJA.h * m.k0;
  $('copia').style.transform = `translate(${x - m.x0 * r}px,${y - yo * r}px) scale(${r})`;
  const co = 1 - (angosta.matches ? tramo(p, .06, .2) : tramo(p, .3, .5));
  $('copia').style.opacity = co;
  $('copia').style.visibility = co ? 'visible' : 'hidden';
  if (quieto) $('hoja').style.opacity = 1 - abre;
  else $('hoja').style.transform = `rotateY(${abre * 86}deg)`;
  $('sombra').style.opacity = abre * .8;
  $('mano').style.transform = `translate(${-170 * sale}px,${640 * sale}px)`;
  $('timbre').style.visibility = p < .1 ? 'visible' : 'hidden';
  $('cuarto').style.filter = p < .62 ? `brightness(${lerp(.72, 1, abre)})` : '';
  $('pase').style.opacity = hola;
  $('pase').style.visibility = hola ? 'visible' : 'hidden';
  $('pase').style.transform = angosta.matches ? `translateY(${(1 - hola) * 100}%)` : '';
  $('barra').classList.toggle('fija', p > .3);
}

let viaje = 0;
const parar = () => { cancelAnimationFrame(viaje); viaje = 0; };
['wheel', 'touchstart', 'keydown'].forEach(e => addEventListener(e, parar, { passive: true }));
function abrir() {
  ding();
  $('pulso').innerHTML = '<i></i><i></i>';
  $('escena').classList.remove('toca'); void $('escena').offsetWidth; $('escena').classList.add('toca');
  const desde = scrollY, e = $('entrada'), hasta = e.offsetTop + (e.offsetHeight - m.vh) * .93;
  if (quieto) return scrollTo(0, hasta);
  parar();
  let t0;
  const paso = t => {
    t0 ??= t + 550;
    const q = Math.min(1, Math.max(0, (t - t0) / 4200)), s = q < .5 ? 2 * q * q : 1 - 2 * (1 - q) * (1 - q);
    scrollTo(0, lerp(desde, hasta, s));
    viaje = q < 1 ? requestAnimationFrame(paso) : 0;
  };
  viaje = requestAnimationFrame(paso);
}
$('timbre').addEventListener('click', abrir);
$('tocar').addEventListener('click', abrir);

/* ---------- Habitaciones ---------- */
$('pasillo').innerHTML = CUARTOS.map((c, i) => `<button class="puerta" type="button" data-i="${i}" aria-pressed="false">
  <span class="hueco" style="background-image:url(img/hab-${i + 1}.webp)"><span class="hoja"><img src="img/puerta.webp" alt="" loading="lazy"><span class="n">${i + 1}</span></span></span>
  <span class="bajo"><b>${c.nombre}</b>${pesos(c.precio)} la noche</span></button>`).join('');
$('habitacion').innerHTML = CUARTOS.map((c, i) => `<option value="${i}">${i + 1}. ${c.nombre}, ${pesos(c.precio)} la noche</option>`).join('');
const puertas = [...document.querySelectorAll('.puerta')];
let elegida = 0;
function elegir(i) {
  elegida = i;
  const c = CUARTOS[i];
  puertas.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
  document.documentElement.style.setProperty('--flor', c.fondo);
  document.documentElement.style.setProperty('--petalo', c.petalo);
  $('ficha').innerHTML = `<div><h3>${c.nombre}</h3><p>${c.texto}</p></div><ul>${c.trae.map(t => `<li>${t}</li>`).join('')}</ul>
    <div><span class="precio">${pesos(c.precio)} <small>la noche</small></span><a class="boton" href="#reserva">Reservar ${c.nombre}</a></div>`;
  $('habitacion').value = i;
  resumen();
}
$('pasillo').addEventListener('click', e => {
  const b = e.target.closest('.puerta'); if (!b) return;
  elegir(+b.dataset.i);
  if (m.vw < 900) b.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
});
function pasillo() {
  const r = $('pasillo').getBoundingClientRect(), p = (m.vh - r.top) / (m.vh * .9);
  // Las puertas se entreabren una tras otra a medida que se avanza
  puertas.forEach((b, i) => b.style.setProperty('--g', (quieto ? 0 : tramo(p, .25 + i * .15, .7 + i * .15) * 20) + 'deg'));
}

/* ---------- Servicio ---------- */
$('tablero').innerHTML = TIMBRES.map((t, i) => `<button type="button" data-i="${i}" aria-pressed="false"><img src="img/timbre.webp" alt="" loading="lazy" width="306" height="567" style="height:auto"><span>${t[0]}</span></button>`).join('');
function servir(i) {
  const [t, p, h] = TIMBRES[i];
  [...$('tablero').children].forEach((b, j) => b.setAttribute('aria-pressed', i === j));
  $('tarjeta').innerHTML = `<h3>${t}</h3><p>${p}</p><strong>${h}</strong>`;
}
let envio = null;
$('tablero').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const i = +b.dataset.i;
  ding([523 + i * 66]);
  b.classList.remove('suena'); void b.offsetWidth; b.classList.add('suena');
  servir(i);
  $('tarjeta').classList.remove('nueva'); void $('tarjeta').offsetWidth; $('tarjeta').classList.add('nueva');
  envio?.cancel();
  if (!quieto) envio = $('brazo').animate([{ translate: '-100% 0' }, { translate: '0 0' }], { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)' });
});
function servicio() {
  const r = $('bandeja').getBoundingClientRect(), t = quieto ? 1 : tramo((m.vh - r.top) / r.height, .1, .8);
  $('brazo').style.transform = `translateX(${(t - 1) * 100}%)`;
  $('tarjeta').style.opacity = tramo(t, .75, 1);
}

/* ---------- Un día ---------- */
$('marcas').innerHTML = Array.from({ length: 12 }, (_, i) => `<line x1="100" y1="${i % 3 ? 14 : 10}" x2="100" y2="22" transform="rotate(${i * 30} 100 100)"/>`).join('');
$('momentos').innerHTML = MOMENTOS.map(o => `<article><h2>${o.t}</h2><p>${o.p}</p></article>`).join('');
let ahora = -1;
function dia() {
  const p = avance($('dia')), n = MOMENTOS.length - 1;
  // Cada hora descansa un momento antes de pasar a la siguiente
  const q = Math.min(n - .0001, p * n), i = Math.floor(q), t = tramo(q - i, .3, .75), a = MOMENTOS[i], b = MOMENTOS[i + 1];
  const h = lerp(a.h, b.h, t), v = c => lerp(a[c], b[c], t);
  $('hora').setAttribute('transform', `rotate(${h * 30} 100 100)`);
  $('minuto').setAttribute('transform', `rotate(${h * 360 % 360} 100 100)`);
  $('luz').style.opacity = v('luz') * .55;
  $('noche').style.opacity = v('noche');
  if (!quieto) $('vista').style.transform = `translateY(${-p * 12}%)`;
  const j = t < .5 ? i : i + 1;
  if (j !== ahora) {
    ahora = j;
    [...$('momentos').children].forEach((x, y) => x.classList.toggle('ya', y === j));
    $('jornada').style.setProperty('--fondo', MOMENTOS[j].f);
    $('jornada').style.setProperty('--tinta', MOMENTOS[j].c);
    $('reloj').setAttribute('aria-label', `Reloj: ${MOMENTOS[j].h}:00`);
  }
}

/* ---------- Reserva ---------- */
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const mas = (s, n) => { const [a, b, c] = s.split('-').map(Number); return iso(new Date(a, b - 1, c + n)); };
const hoy = iso(new Date());
$('llegada').min = hoy; $('llegada').value = mas(hoy, 7);
$('salida').min = mas(hoy, 8); $('salida').value = mas(hoy, 9);
const corta = s => { const [a, b, c] = s.split('-').map(Number); return new Date(a, b - 1, c).toLocaleDateString('es-CL', { day: 'numeric', month: 'long' }); };
function noches() {
  const a = $('llegada').value, b = $('salida').value;
  return a && b ? Math.round((Date.parse(b) - Date.parse(a)) / 864e5) : 0;
}
function resumen() {
  const c = CUARTOS[elegida], n = noches();
  $('pnum').textContent = elegida + 1;
  $('pnom').textContent = c.nombre;
  $('pfechas').textContent = n > 0 ? `${corta($('llegada').value)} al ${corta($('salida').value)}` : 'Elija sus fechas';
  $('ptotal').textContent = n > 0 ? pesos(n * c.precio) : '';
  $('pestado').textContent = n > 0 ? `${n} ${n === 1 ? 'noche' : 'noches'}, desayuno incluido` : '';
  $('aviso').textContent = '';
}
function mecer() { $('placa').classList.remove('mece'); void $('placa').offsetWidth; $('placa').classList.add('mece'); }
$('habitacion').addEventListener('change', e => { elegir(+e.target.value); mecer(); });
$('llegada').addEventListener('change', e => {
  const v = e.target.value;
  if (v) { $('salida').min = mas(v, 1); if ($('salida').value <= v) $('salida').value = mas(v, 1); }
  resumen();
});
$('salida').addEventListener('change', resumen);
$('forma').addEventListener('input', e => e.target.removeAttribute('aria-invalid'));
$('forma').addEventListener('submit', e => {
  e.preventDefault();
  const falla = (id, t) => { $(id).setAttribute('aria-invalid', 'true'); $(id).focus(); $('aviso').textContent = t; };
  if (!$('llegada').value || $('llegada').value < hoy) return falla('llegada', 'Elija una llegada desde hoy en adelante.');
  if (noches() < 1) return falla('salida', 'La salida debe ser al menos un día después de la llegada.');
  const nombre = $('nombre').value.trim();
  if (!nombre) return falla('nombre', 'Escriba el nombre de quien reserva.');
  resumen();
  $('pestado').textContent = `Reservada para ${nombre} (demostración)`;
  ding(); mecer();
});

/* ---------- Un solo ciclo de scroll ---------- */
let pedido = 0;
function pintar() { pedido = 0; entrada(); pasillo(); servicio(); dia(); }
const pedir = () => { pedido ||= requestAnimationFrame(pintar); };
addEventListener('scroll', pedir, { passive: true });
addEventListener('resize', () => { medir(); pedir(); });
medir(); elegir(0); servir(0); pintar();
}
