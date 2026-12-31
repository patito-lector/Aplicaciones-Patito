'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app'), hoja = $('#hoja');
const TAM = ['Corta', 'Mediana', 'Larga'];
const JUEGOS = { sopa: 'Sopa de letras', cruzada: 'Palabras cruzadas' };
const SORPRESA = { id: 'sorpresa', nombre: 'Tema sorpresa', color: 'rosa' };
const MIOS = { id: 'mios', nombre: 'Mis libros', color: 'amarillo' };
const temaDe = id => id === 'mios' ? MIOS : TEMAS.find(t => t.id === id) || SORPRESA;
// Los textos de Lecturas los escribe la persona: se muestran siempre como texto, nunca como HTML.
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// Primero lo que haya en la app Lecturas de este teléfono; si no, la copia que se haya traído.
const misLibros = () => { const l = Mios.deLecturas(); return l.length ? l : D.libros || []; };
const palabrasDe = id => id === 'mios' ? Mios.pistas(misLibros()) : id === 'sorpresa' ? TEMAS.flatMap(Motor.leer) : Motor.leer(temaDe(id));

// Fragmentos de obras en dominio público, para cerrar cada juego.
const FRASES = [
  ['El que lee mucho y anda mucho, ve mucho y sabe mucho.', 'Miguel de Cervantes, Don Quijote de la Mancha'],
  ['Caminante, no hay camino, se hace camino al andar.', 'Antonio Machado, Proverbios y cantares'],
  ['Nada te turbe, nada te espante, todo se pasa.', 'Atribuido a Santa Teresa de Jesús'],
  ['Cultivo una rosa blanca, en julio como en enero.', 'José Martí, Versos sencillos'],
  ['Por una mirada, un mundo; por una sonrisa, un cielo.', 'Gustavo Adolfo Bécquer, Rima XXIII'],
  ['¡Qué descansada vida la del que huye del mundanal ruido!', 'Fray Luis de León, Vida retirada'],
  ['Nuestras vidas son los ríos que van a dar en la mar.', 'Jorge Manrique, Coplas por la muerte de su padre'],
  ['Vivo en conversación con los difuntos y escucho con mis ojos a los muertos.', 'Francisco de Quevedo, sobre leer libros'],
  ['Toda la vida es sueño, y los sueños, sueños son.', 'Pedro Calderón de la Barca, La vida es sueño']
];

/* ---------- Guardado (solo en este dispositivo) ---------- */
const CLAVE = 'patito-juegos-v1';
let D = { partidas: {}, cuaderno: {}, hechos: {}, tam: 0, volumen: 0.5 };
try { D = { ...D, ...JSON.parse(localStorage.getItem(CLAVE) || '{}') }; } catch {}
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(D)); } catch {} };
Ambiente.volumen = D.volumen;

const hoy = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'); };
const anotar = (p, tema) => { if (tema === 'mios') D.cuaderno['mios:' + p.w] = { ver: p.ver, pista: p.pista }; else D.cuaderno[p.w] = 1; };

/* ---------- Piezas ---------- */
const trazo = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICO = {
  atras: trazo('<path d="M15 5l-7 7 7 7"/>'), sig: trazo('<path d="M9 5l7 7-7 7"/>'),
  sonido: trazo('<path d="M4 10v4h4l5 4V6l-5 4z"/><path d="M16.5 9a4 4 0 010 6M19 6.5a8 8 0 010 11"/>'),
  ayuda: trazo('<path d="M9 18h6M10 21h4M8.500 15a6 6 0 117 0z"/>'),
  borrar: trazo('<path d="M9 6h11v12H9l-6-6zM12.500 9.500l5 5M17.500 9.500l-5 5"/>'),
  ok: trazo('<path d="M5 13l4 4 10-10"/>')
};
const barra = (titulo, extra = '') => `<header class="barra"><button class="ico" data-ir="atras" aria-label="Volver">${ICO.atras}</button>
  <h1>${titulo}</h1>${extra}<button class="ico" data-hoja="sonido" aria-label="Sonido de fondo">${ICO.sonido}</button></header>`;
let tAviso;
function aviso(titulo, texto = '', ms = 5200) {
  const nota = $('.nota'), a = nota || $('#aviso'); a.replaceChildren();
  const b = document.createElement('b'); b.textContent = titulo; a.append(b);
  if (texto) { const p = document.createElement('span'); p.textContent = texto; a.append(p); }
  if (nota) return; // en la sopa, el significado se queda a la vista sin tapar las letras
  a.className = 'ver'; clearTimeout(tAviso); tAviso = setTimeout(() => { a.className = ''; }, ms);
}
const callar = () => { clearTimeout(tAviso); $('#aviso').className = ''; };
function abrirHoja(html, clase = '') { callar(); hoja.className = clase; hoja.innerHTML = html; if (!hoja.open) hoja.showModal(); }
const cerrarHoja = () => { if (hoja.open) hoja.close(); };

/* ---------- Navegación con # para que funcione el botón atrás ---------- */
const ir = v => { if (location.hash === '#' + v) pintar(); else location.hash = v; };
const RUTAS = { inicio, hoy: verHoy, cuaderno: verCuaderno, 'elegir-sopa': () => elegir('sopa'), 'elegir-cruzada': () => elegir('cruzada'),
  'jugar-sopa': () => abrir('sopa'), 'jugar-cruzada': () => abrir('cruzada'), 'hoy-sopa': () => abrirHoy('sopa'), 'hoy-cruzada': () => abrirHoy('cruzada') };
const PADRE = { hoy: 'inicio', cuaderno: 'inicio', 'elegir-sopa': 'inicio', 'elegir-cruzada': 'inicio',
  'jugar-sopa': 'elegir-sopa', 'jugar-cruzada': 'elegir-cruzada', 'hoy-sopa': 'hoy', 'hoy-cruzada': 'hoy' };
const ruta = () => { const h = location.hash.slice(1); return RUTAS[h] ? h : 'inicio'; };
let soltarTeclas = null;
function pintar() {
  cerrarHoja(); callar(); soltarTeclas = null;
  document.body.dataset.vista = ruta().split('-')[0];
  RUTAS[ruta()](); scrollTo(0, 0);
}
addEventListener('hashchange', pintar);
document.addEventListener('keydown', e => { if (soltarTeclas && !hoja.open) soltarTeclas(e); });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ir],[data-hoja]'); if (!b) return;
  if (b.dataset.hoja === 'sonido') return hojaSonido();
  if (b.dataset.hoja === 'respirar') return respirar();
  if (b.dataset.hoja === 'cerrar') return cerrarHoja();
  ir(b.dataset.ir === 'atras' ? PADRE[ruta()] || 'inicio' : b.dataset.ir);
});
hoja.addEventListener('click', e => { if (e.target === hoja) cerrarHoja(); });

/* ---------- Inicio ---------- */
function inicio() {
  const h = new Date().getHours();
  const saludo = h >= 5 && h < 12 ? 'Buenos días' : h >= 12 && h < 20 ? 'Buenas tardes' : 'Buenas noches';
  const n = Object.keys(D.cuaderno).length;
  const gotas = Array.from({ length: 14 }, (_, i) => `<i style="left:${(i * 37) % 100}%;animation-delay:${-(i * 0.37 % 1.9).toFixed(2)}s"></i>`).join('');
  app.innerHTML = `<main class="rincon">
    <div class="pared"><div class="arriba"><div><h1>${saludo}</h1><p>Deja el día afuera. Aquí nadie te apura.</p></div>
      <button class="ico" data-hoja="sonido" aria-label="Sonido de fondo">${ICO.sonido}</button></div>
      <div class="escena"><div class="ventana" aria-hidden="true"><span class="luna"></span>${gotas}<b></b></div>
      <div class="luz" aria-hidden="true"></div>
      <img class="pato" src="img/patito.webp" width="493" height="760" alt="Patito Lector con sus lentes celestes">
      <nav class="pila" aria-label="Juegos">
        <button class="libro amarillo" data-ir="hoy"><b>La página de hoy</b></button>
        <button class="libro celeste" data-ir="elegir-sopa"><b>Sopa de letras</b></button>
        <button class="libro crema" data-ir="elegir-cruzada"><b>Palabras cruzadas</b></button>
        <button class="libro rosa" data-ir="cuaderno"><b>Mi cuaderno</b><small>${n ? n + (n === 1 ? ' palabra' : ' palabras') : 'por empezar'}</small></button>
      </nav></div></div>
    <div class="mesa"><button class="suave" data-hoja="respirar">Respirar un minuto</button></div>
  </main>`;
}

/* ---------- Elegir tema ---------- */
const lomo = (t, attrs, extra = '') => `<button class="libro ${t.color}" ${attrs}><b>${t.nombre}</b>${extra}</button>`;
function elegir(juego) {
  const p = D.partidas[juego], abierta = p && !p.lista, n0 = misLibros().length;
  app.innerHTML = barra(JUEGOS[juego]) + `<main class="hojaP">
    ${abierta ? `<button class="seguir" data-ir="jugar-${juego}"><b>Seguir donde quedaste</b><span>${temaDe(p.tema).nombre}, ${TAM[p.nivel].toLowerCase()}</span></button>` : ''}
    <div class="tam" role="group" aria-label="Tamaño">${TAM.map((t, i) => `<button data-tam="${i}" aria-pressed="${i === D.tam}">${t}</button>`).join('')}</div>
    <button class="mis" id="mis"><img src="img/patito.webp" width="52" height="80" alt=""><span><b>Mis libros</b>${n0 ? `Pistas de ${n0 === 1 ? 'tu libro leído' : `tus ${n0} libros leídos`}` : 'Pistas de los libros que ya leíste'}</span></button>
    <h2>O elige un tema</h2>
    <div class="estante">${[SORPRESA, ...TEMAS].map(t => {
      const n = D.hechos[juego + t.id] || 0;
      return lomo(t, `data-tema="${t.id}"`, n ? `<small>${n === 1 ? '1 vez' : n + ' veces'}</small>` : '');
    }).join('')}</div></main>`;
  $$('[data-tam]').forEach(b => { b.onclick = () => { D.tam = +b.dataset.tam; guardar(); $$('[data-tam]').forEach(x => x.setAttribute('aria-pressed', x === b)); }; });
  $('#mis').onclick = () => jugarMios(juego);
  $$('[data-tema]').forEach(b => { b.onclick = () => nueva(juego, b.dataset.tema, D.tam); });
}
/* ---------- Mis libros ---------- */
const MINIMO = 6;
function jugarMios(juego) {
  const aptas = palabrasDe('mios').filter(q => q.w.length <= 8).length;
  if (aptas >= MINIMO) return nueva(juego, 'mios', D.tam);
  const hay = misLibros().length;
  abrirHoja(`<img src="img/patito.webp" width="104" height="160" alt=""><h2>${hay ? 'Un par de libros más' : 'Aquí van tus lecturas'}</h2>
    <p>${hay ? 'Con unos cinco libros leídos en Lecturas ya alcanza para armar tu tablero. Las reseñas y frases que guardas también suman.' : 'Marca libros como leídos en Lecturas y aparecerán aquí solos: autores, títulos, tus frases favoritas y tus reseñas. Todo queda en tu teléfono.'}</p>
    <label class="lleno arch">Traer una copia de Lecturas<input type="file" id="copia" accept="application/json,.json"></label>
    <p class="chica">En Lecturas, entra a Ajustes y toca Exportar. Elige aquí ese archivo.</p>
    <button class="suave osc" data-hoja="cerrar">Ahora no</button>`, 'fin');
  $('#copia').onchange = async e => {
    const nota = $('.chica', hoja);
    try {
      const l = Mios.compactar(JSON.parse(await e.target.files[0].text()));
      if (!l.length) { nota.textContent = 'Esa copia no tiene libros marcados como leídos.'; return; }
      D.libros = l; guardar(); jugarMios(juego);
    } catch { nota.textContent = 'Ese archivo no es una copia de Lecturas. Busca uno que se llame patito-lector y una fecha.'; }
  };
}
function crear(juego, tema, nivel, semilla) {
  return { juego, tema, nivel, t: Motor[juego](palabrasDe(tema), nivel, semilla), ok: [], letras: {}, regalo: {}, lista: false };
}
function nueva(juego, tema, nivel) {
  D.partidas[juego] = crear(juego, tema, nivel, Date.now() + '-' + Math.random());
  guardar(); ir('jugar-' + juego);
}
function abrir(juego) { const p = D.partidas[juego]; if (!p) return elegir(juego); (juego === 'sopa' ? jugarSopa : jugarCruzada)(p); }

/* ---------- La página de hoy ---------- */
function temaHoy(juego) {
  const [a, m, d] = hoy().split('-').map(Number), dia = Math.round(Date.UTC(a, m - 1, d) / 864e5);
  return TEMAS[(dia * 3 + (juego === 'sopa' ? 0 : 5)) % TEMAS.length];
}
function abrirHoy(juego) {
  const k = 'hoy-' + juego;
  if (D.partidas[k]?.dia !== hoy()) { D.partidas[k] = { ...crear(juego, temaHoy(juego).id, 1, hoy() + juego), dia: hoy() }; guardar(); }
  (juego === 'sopa' ? jugarSopa : jugarCruzada)(D.partidas[k]);
}
function verHoy() {
  const fecha = new Date().toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' });
  app.innerHTML = barra('La página de hoy') + `<main class="hojaP"><h2>${fecha[0].toUpperCase() + fecha.slice(1)}</h2>
    <p>Dos juegos elegidos por Patito, los mismos para todos sus lectores. Mañana habrá otros, y si te saltas un día no pasa nada.</p>
    <div class="estante">${Object.keys(JUEGOS).map(j => {
      const p = D.partidas['hoy-' + j], v = p?.dia === hoy();
      return `<button class="libro alto ${j === 'sopa' ? 'celeste' : 'crema'}" data-ir="hoy-${j}"><b>${JUEGOS[j]}<span>${temaHoy(j).nombre}</span></b><small>${v ? (p.lista ? 'Terminada' : 'A medias') : ''}</small></button>`;
    }).join('')}</div></main>`;
}

/* ---------- Mi cuaderno ---------- */
function verCuaderno() {
  const propias = Object.keys(D.cuaderno).filter(k => k.startsWith('mios:')).map(k => D.cuaderno[k]);
  const partes = [[MIOS, propias], ...TEMAS.map(t => [t, Motor.leer(t).filter(p => D.cuaderno[p.w])])].filter(([, l]) => l.length);
  app.innerHTML = barra('Mi cuaderno') + `<main class="hojaP">${partes.length
    ? partes.map(([t, l]) => `<section><h2>${t.nombre}</h2><dl>${l.map(p => `<div><dt>${esc(p.ver)}</dt><dd>${esc(p.pista)}</dd></div>`).join('')}</dl></section>`).join('')
    : `<div class="vacio"><img src="img/patito.webp" width="99" height="152" alt=""><h2>Tu cuaderno está en blanco</h2><p>Cada palabra que encuentres se anota aquí con su significado.</p><button class="lleno" data-ir="elegir-sopa">Buscar mis primeras palabras</button></div>`}</main>`;
}

/* ---------- Sopa de letras ---------- */
const TINTAS = ['#f3b5d0', '#a7d7e5', '#ffd84d', '#c9b3dd', '#f7c39a'];
function jugarSopa(p) {
  const { lado, filas, palabras } = p.t;
  app.innerHTML = barra(temaDe(p.tema).nombre, `<button class="ico" id="ayuda" aria-label="Pedir una ayuda">${ICO.ayuda}</button>`) +
    `<main class="juego sopa"><div class="papel"><div class="grilla" tabindex="0" role="application" aria-label="Sopa de letras. Muévete con las flechas; Enter marca el inicio y el final de una palabra." style="--n:${lado}">
      <svg viewBox="0 0 ${lado} ${lado}" aria-hidden="true"></svg>${filas.map(f => [...f].map(c => `<span>${c}</span>`).join('')).join('')}</div></div>
      <div class="buscar"><div class="nota" role="status" aria-live="polite"><span>Desliza el dedo sobre una palabra, o toca su primera y su última letra.</span></div><p class="cuenta"></p><ul>${palabras.map((q, i) => `<li><button data-i="${i}">${esc(q.ver)}</button></li>`).join('')}</ul></div></main>`;
  const g = $('.grilla'), svg = $('svg', g), cel = $$('span', g);
  let ini = null, fin = null, toque = null, cur = null, brillo;
  const linea = (a, b, c, cl = '') => `<line class="${cl}" x1="${a.x + .5}" y1="${a.y + .5}" x2="${b.x + .5}" y2="${b.y + .5}" stroke="${c}"/>`;
  const extremo = q => ({ x: q.x + q.dx * (q.w.length - 1), y: q.y + q.dy * (q.w.length - 1) });
  function dibujar() {
    svg.innerHTML = p.ok.map(i => linea(palabras[i], extremo(palabras[i]), TINTAS[i % TINTAS.length])).join('') +
      (ini ? linea(ini, fin || ini, '#8b5a7c', 'viva') : '');
    cel.forEach((s, i) => s.classList.toggle('cursor', !!cur && i === cur.y * lado + cur.x));
    $$('.buscar button').forEach((b, i) => { const si = p.ok.includes(i); b.className = si ? 'si' : ''; b.style.background = si ? TINTAS[i % TINTAS.length] : ''; b.setAttribute('aria-label', palabras[i].ver + (si ? ', encontrada' : ', por encontrar')); });
    const f = palabras.length - p.ok.length;
    $('.cuenta').textContent = f ? (f === 1 ? 'Queda 1 palabra' : `Quedan ${f} palabras`) : 'Las encontraste todas';
  }
  const donde = e => { const r = g.getBoundingClientRect(), z = v => Math.max(0, Math.min(lado - 1, Math.floor(v * lado)));
    return { x: z((e.clientX - r.left) / r.width), y: z((e.clientY - r.top) / r.height) }; };
  // Ajusta el final a la recta o diagonal más cercana, sin salir del tablero.
  function recta(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y; if (!dx && !dy) return a;
    const ang = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4, ux = Math.round(Math.cos(ang)), uy = Math.round(Math.sin(ang));
    let m = Math.max(Math.abs(dx), Math.abs(dy));
    const dentro = v => v >= 0 && v < lado;
    while (m && !(dentro(a.x + ux * m) && dentro(a.y + uy * m))) m--;
    return { x: a.x + ux * m, y: a.y + uy * m };
  }
  function probar(a, b) {
    const m = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)), sx = Math.sign(b.x - a.x), sy = Math.sign(b.y - a.y);
    let t = ''; for (let i = 0; i <= m; i++) t += filas[a.y + sy * i][a.x + sx * i];
    const inv = [...t].reverse().join(''), i = palabras.findIndex((q, j) => !p.ok.includes(j) && (q.w === t || q.w === inv));
    if (i < 0) return;
    p.ok.push(i); anotar(palabras[i], p.tema); navigator.vibrate?.(12);
    if (p.ok.length === palabras.length) return terminar(p);
    guardar(); Ambiente.campana(); aviso(palabras[i].ver, palabras[i].pista);
  }
  g.onpointerdown = e => {
    if (p.lista || !e.isPrimary) return;
    e.preventDefault(); g.focus({ preventScroll: true }); g.setPointerCapture(e.pointerId); cur = null;
    const c = donde(e);
    if (toque) { ini = toque; fin = recta(toque, c); toque = null; g.dataset.dos = 1; }
    else { ini = c; fin = c; delete g.dataset.dos; }
    dibujar();
  };
  g.onpointermove = e => { if (ini && g.hasPointerCapture(e.pointerId)) { fin = recta(ini, donde(e)); dibujar(); } };
  g.onpointerup = () => {
    if (!ini) return;
    // Un solo toque marca el inicio; el segundo, el final.
    if (ini.x === fin.x && ini.y === fin.y) { if (!g.dataset.dos) toque = ini; else ini = null; }
    else { probar(ini, fin); ini = null; }
    if (toque) { fin = toque; }
    dibujar();
  };
  g.onpointercancel = () => { ini = toque = null; dibujar(); };
  soltarTeclas = e => {
    const f = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (document.activeElement !== g || p.lista) return;
    if (f) { e.preventDefault(); cur = cur ? { x: Math.max(0, Math.min(lado - 1, cur.x + f[0])), y: Math.max(0, Math.min(lado - 1, cur.y + f[1])) } : { x: 0, y: 0 }; if (toque) fin = recta(toque, cur); }
    else if ((e.key === 'Enter' || e.key === ' ') && cur) { e.preventDefault(); if (toque) { probar(toque, recta(toque, cur)); ini = toque = null; } else { ini = fin = toque = { ...cur }; } }
    else if (e.key === 'Escape') ini = toque = null; else return;
    dibujar();
  };
  const mostrar = i => {
    const q = palabras[i], s = cel[q.y * lado + q.x];
    if (p.ok.includes(i)) return aviso(q.ver, q.pista);
    clearTimeout(brillo); cel.forEach(c => c.classList.remove('brilla')); s.classList.add('brilla');
    brillo = setTimeout(() => s.classList.remove('brilla'), 4000);
    aviso(q.ver, 'Empieza en la letra que brilla.');
  };
  $$('.buscar button').forEach(b => { b.onclick = () => { const q = palabras[+b.dataset.i]; aviso(q.ver, q.pista); }; });
  $('#ayuda').onclick = () => { if (p.lista) return despedida(p); const i = palabras.findIndex((_, j) => !p.ok.includes(j)); mostrar(i); };
  dibujar();
}

/* ---------- Palabras cruzadas ---------- */
function jugarCruzada(p) {
  const { cols, filas, palabras } = p.t, sol = {}, num = {}, en = {};
  palabras.forEach((q, i) => { num[q.x + ',' + q.y] = q.n; q.c = [...q.w].map((c, j) => { const k = (q.x + (q.v ? 0 : j)) + ',' + (q.y + (q.v ? j : 0)); sol[k] = c; (en[k] ||= []).push(i); return k; }); });
  const casillas = palabras.map(q => q.c); palabras.forEach(q => delete q.c);
  const bien = i => casillas[i].every(k => p.letras[k] === sol[k]);
  const orden = [...palabras.keys()].sort((a, b) => palabras[a].v - palabras[b].v || palabras[a].n - palabras[b].n);
  let act = orden.find(i => !bien(i)) ?? orden[0], cel = casillas[act].find(k => !p.letras[k]) || casillas[act][0], mal = new Set();
  const lista = v => orden.filter(i => palabras[i].v === v).map(i => `<li><button data-p="${i}"><b>${palabras[i].n}</b><span>${esc(palabras[i].pista)}</span></button></li>`).join('');
  app.innerHTML = barra(temaDe(p.tema).nombre, `<button class="ico" id="ayuda" aria-label="Pedir una ayuda">${ICO.ayuda}</button>`) +
    `<main class="juego cruz"><div class="tablero"><div class="casillas" style="--c:${cols};--f:${filas}">${Object.keys(sol).map(k => { const [x, y] = k.split(',').map(Number);
      return `<button tabindex="-1" data-k="${k}" style="grid-area:${y + 1}/${x + 1}">${num[k] ? `<i>${num[k]}</i>` : ''}<b></b></button>`; }).join('')}</div></div>
    <div class="pista"><button class="ico" id="ant" aria-label="Pista anterior">${ICO.atras}</button><button id="todas" aria-live="polite"></button><button class="ico" id="sig" aria-label="Pista siguiente">${ICO.sig}</button></div>
    <div class="teclado">${['QWERTYUIOP', 'ASDFGHJKLÑ', 'ZXCVBNM'].map((f, i) => `<div>${[...f].map(c => `<button data-l="${c}">${c}</button>`).join('')}${i === 2 ? `<button data-l="" class="ancha" aria-label="Borrar">${ICO.borrar}</button>` : ''}</div>`).join('')}</div>
    <aside class="pistas"><h2>Horizontales</h2><ol>${lista(false)}</ol><h2>Verticales</h2><ol>${lista(true)}</ol></aside></main>`;
  const bot = Object.fromEntries($$('[data-k]').map(b => [b.dataset.k, b]));
  function dibujar() {
    for (const k in bot) {
      const b = bot[k], l = p.letras[k] || '';
      b.lastChild.textContent = l;
      b.className = [casillas[act].includes(k) && 'fila', k === cel && 'aqui', en[k].some(bien) && 'bien', p.regalo[k] && 'regalo', mal.has(k) && 'mal'].filter(Boolean).join(' ');
      const q = palabras[en[k][0]]; b.setAttribute('aria-label', `${l || 'Vacía'}, ${q.n} ${q.v ? 'vertical' : 'horizontal'}`);
    }
    const q = palabras[act];
    $('#todas').innerHTML = `<b>${q.n} ${q.v ? 'vertical' : 'horizontal'}, ${q.w.length} letras</b><span>${esc(q.pista)}</span>`;
    $$('[data-p]', app).forEach(b => { const i = +b.dataset.p; b.className = (i === act ? 'aqui ' : '') + (bien(i) ? 'si' : ''); });
  }
  function irA(i, k) { act = i; cel = k || casillas[i].find(c => !p.letras[c]) || casillas[i][0]; dibujar(); }
  const mover = d => irA(orden[(orden.indexOf(act) + d + orden.length) % orden.length]);
  function escribir(l) {
    if (p.lista) return;
    mal.delete(cel);
    const c = casillas[act]; let i = c.indexOf(cel);
    if (!l) {
      if (!p.letras[cel] || p.regalo[cel]) cel = c[Math.max(0, i - 1)];
      if (!p.regalo[cel]) { delete p.letras[cel]; mal.delete(cel); }
      guardar(); return dibujar();
    }
    const antes = en[cel].filter(bien);
    if (!p.regalo[cel]) p.letras[cel] = l;
    revisarPalabras(antes, () => { cel = c.slice(i + 1).find(k => !p.letras[k]) || c[Math.min(c.length - 1, i + 1)]; });
  }
  function revisarPalabras(antes, seguir) {
    const nuevas = en[cel].filter(j => bien(j) && !antes.includes(j));
    nuevas.forEach(j => anotar(palabras[j], p.tema));
    if (palabras.every((_, j) => bien(j))) { dibujar(); return terminar(p); }
    guardar();
    if (nuevas.length) { Ambiente.campana(); aviso(nuevas.map(j => palabras[j].ver).join(' y '), 'Quedó en tu cuaderno.', 2200); }
    if (bien(act)) { const o = orden.indexOf(act), s = [...orden.slice(o + 1), ...orden].find(j => !bien(j)); act = s; cel = casillas[s].find(k => !p.letras[k]) || casillas[s][0]; }
    else seguir();
    dibujar();
    if (Object.keys(sol).every(k => p.letras[k])) aviso('Ya casi', 'Alguna letra no calza. Con la ampolleta puedes ver cuál.');
  }
  $('.casillas').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k, o = en[k];
    if (k === cel && o.length > 1) act = o.find(i => i !== act); else if (!o.includes(act)) act = o.find(i => !bien(i)) ?? o[0]; cel = k; dibujar(); };
  $('.teclado').onclick = e => { const b = e.target.closest('[data-l]'); if (b) escribir(b.dataset.l); };
  $('#ant').onclick = () => mover(-1); $('#sig').onclick = () => mover(1);
  $('.pistas').onclick = e => { const b = e.target.closest('[data-p]'); if (b) irA(+b.dataset.p); };
  $('#todas').onclick = () => {
    abrirHoja(`<h2>Pistas</h2><div class="pistas">${$('.pistas').innerHTML.replace(/h2/g, 'h3')}</div><button class="suave osc" data-hoja="cerrar">Volver al tablero</button>`, 'larga');
    $('.pistas', hoja).onclick = e => { const b = e.target.closest('[data-p]'); if (b) { cerrarHoja(); irA(+b.dataset.p); } };
  };
  $('#ayuda').onclick = () => {
    if (p.lista) return despedida(p);
    abrirHoja(`<h2>¿Una mano?</h2><p>Aquí las ayudas no restan nada.</p><button class="lleno" id="una">Mostrar esta letra</button><button class="lleno" id="pal">Mostrar esta palabra</button><button class="lleno" id="rev">Ver qué letras no calzan</button><button class="suave osc" data-hoja="cerrar">Seguir sin ayuda</button>`);
    const dar = ks => { cerrarHoja(); for (const k of ks) { cel = k; const antes = en[k].filter(bien); p.letras[k] = sol[k]; p.regalo[k] = 1; mal.delete(k); en[k].filter(j => bien(j) && !antes.includes(j)).forEach(j => anotar(palabras[j], p.tema)); }
      revisarPalabras([], () => { cel = casillas[act].find(k => !p.letras[k]) || cel; }); };
    $('#una').onclick = () => dar([cel]);
    $('#pal').onclick = () => dar([...casillas[act]]);
    $('#rev').onclick = () => { cerrarHoja(); mal = new Set(Object.keys(sol).filter(k => p.letras[k] && p.letras[k] !== sol[k])); dibujar();
      aviso(mal.size ? (mal.size === 1 ? 'Hay 1 letra por cambiar' : `Hay ${mal.size} letras por cambiar`) : 'Todo calza hasta aquí', mal.size ? 'Con borde rojo en el tablero.' : 'Sigue con calma.'); };
  };
  soltarTeclas = e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const f = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (f) { e.preventDefault(); let [x, y] = cel.split(',').map(Number);
      do { x += f[0]; y += f[1]; } while (!sol[x + ',' + y] && x >= 0 && y >= 0 && x < cols && y < filas);
      const k = x + ',' + y; if (!sol[k]) return; const v = !!f[1]; act = en[k].find(i => palabras[i].v === v) ?? en[k][0]; cel = k; return dibujar(); }
    if (e.key === 'Tab' && !e.target.closest('header')) { e.preventDefault(); return mover(e.shiftKey ? -1 : 1); }
    if (e.key === 'Backspace') { e.preventDefault(); return escribir(''); }
    if (e.key.length === 1) { const l = Motor.limpiar(e.key); if (l.length === 1) escribir(l); }
  };
  dibujar();
}

/* ---------- Final de un juego ---------- */
function terminar(p) {
  p.lista = true; p.frase = Math.floor(Math.random() * FRASES.length);
  if (p.tema === 'mios') p.mia = Mios.frase(misLibros());
  const k = p.juego + p.tema; D.hechos[k] = (D.hechos[k] || 0) + 1; guardar();
  Ambiente.campana([523, 659, 784, 1047]);
  const donde = ruta(); setTimeout(() => { if (ruta() === donde) despedida(p); }, 900);
}
function despedida(p) {
  const [f, a] = p.mia ? [p.mia[0], `Una frase que guardaste de «${p.mia[1]}»`] : FRASES[p.frase || 0];
  abrirHoja(`<img src="img/patito.webp" width="104" height="160" alt=""><h2>Qué buen rato</h2>
    <blockquote>${esc(f)}<cite>${esc(a)}</cite></blockquote>
    <button class="lleno" id="otra">Jugar otra</button><button class="lleno cel" data-hoja="respirar">Respirar un minuto</button>
    <button class="suave osc" data-hoja="cerrar">Mirar el tablero</button>`, 'fin');
  $('#otra').onclick = () => p.dia ? ir('elegir-' + p.juego) : nueva(p.juego, p.tema, p.nivel);
}

/* ---------- Sonido y respiración ---------- */
function hojaSonido() {
  const op = { silencio: 'Silencio', lluvia: 'Lluvia', chimenea: 'Chimenea' };
  abrirHoja(`<h2>Sonido de fondo</h2><div class="tam" role="group" aria-label="Sonido">${Object.entries(op).map(([k, t]) => `<button data-s="${k}" aria-pressed="${k === Ambiente.actual}">${t}</button>`).join('')}</div>
    <label for="vol">Volumen</label><input type="range" id="vol" min="0" max="1" step="0.05" value="${D.volumen}"><button class="lleno" data-hoja="cerrar">Listo</button>`);
  $$('[data-s]', hoja).forEach(b => { b.onclick = () => { try { Ambiente.poner(b.dataset.s); } catch { aviso('Este navegador no permite el sonido'); } $$('[data-s]', hoja).forEach(x => x.setAttribute('aria-pressed', x === b)); }; });
  $('#vol').oninput = e => { D.volumen = Ambiente.volumen = +e.target.value; guardar(); };
}
let tResp;
function respirar() {
  abrirHoja(`<div class="aire"><i></i><img src="img/patito.webp" width="104" height="160" alt=""></div><h2 id="fase" aria-live="polite">Busca una postura cómoda</h2><p>Sigue el círculo con Patito. Seis respiraciones, un minuto.</p><button class="suave osc" data-hoja="cerrar">Terminar</button>`, 'fin');
  clearTimeout(tResp); let n = 0;
  const paso = () => {
    const c = $('.aire'), f = $('#fase'); if (!hoja.open || !c) return;
    if (n === 12) { c.className = 'aire'; f.textContent = 'Listo. Qué bien te hizo parar'; return; }
    const entra = n++ % 2 === 0; c.className = 'aire ' + (entra ? 'entra' : 'sale'); f.textContent = entra ? 'Inhala' : 'Exhala';
    tResp = setTimeout(paso, entra ? 4000 : 6000);
  };
  tResp = setTimeout(paso, 2200);
}
hoja.addEventListener('close', () => clearTimeout(tResp));

pintar();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
