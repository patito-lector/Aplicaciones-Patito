  /* ---------- Juegos: bingo del mes, ruleta de pendientes, medallas y tarjetas de frases ----------
     db.bingo = { '2026-12': { base: { r: [retos], m: { casilla: libro } } } }; db.medallas = { id: día en que se ganó } */
  const semilla = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const baraja = (l, r) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const pal = t => llano(t).split(' ').filter(Boolean), conTag = r => b => (b.tags || []).some(t => r.test(llano(t))), duro = b => b.started && b.finished && b.finished >= b.started ? Math.round((new Date(b.finished) - new Date(b.started)) / 864e5) + 1 : 0;
  const otrosDe = b => db.books.filter(x => x.id !== b.id && x.status === 'read' && b.author && llano(x.author) === llano(b.author) && (x.finished || '') <= (b.finished || '')).length;
  /* [dibujo, texto, cómo reconocerlo]. Sin la tercera parte, decide quien lee */
  const RETOS = {
    corto: ['🤏', 'Menos de 200 páginas', b => +b.pages > 0 && b.pages < 200], largo: ['🧱', 'Más de 400 páginas', b => b.pages > 400], pila: ['🕸️', 'Llevaba meses en tu lista', b => b.added && b.finished && (new Date(b.finished) - new Date(b.added)) / 864e5 > 90],
    nuevo: ['🌱', 'Autor o autora que no conocías', b => !!b.author && !otrosDe(b)], repite: ['💞', 'Autor o autora que ya leíste', b => otrosDe(b) > 0], saga: ['🔗', 'Es parte de una saga', b => /#\s?\d|\b(saga|trilog|tomo|vol|libro \d)/i.test(b.title)],
    cinco: ['⭐', 'Le diste 5 estrellas', b => +b.rating === 5], ebook: ['📱', 'Leído en pantalla', b => b.formato === 'ebook'], papel: ['📖', 'Leído en papel', b => ['dura', 'blanda', 'especial'].includes(b.formato)], una: ['☝️', 'Título de una palabra', b => pal(b.title.split(/[:(]/)[0]).length === 1],
    titulo: ['📏', 'Título de 5 palabras o más', b => pal(b.title.split(/[:(]/)[0]).length >= 5], color: ['🎨', 'Un color en el título', b => /\b(roj[oa]s?|azul(es)?|verdes?|negr[oa]s?|blanc[oa]s?|amarill[oa]s?|rosad?[oa]?s?|gris(es)?|dorad[oa]s?|violetas?|morad[oa]s?|escarlata|carmesi)\b/.test(llano(b.title))],
    rapido: ['⚡', 'Terminado en 3 días o menos', b => duro(b) > 0 && duro(b) < 4], frase: ['💬', 'Guardaste una frase suya', b => okFr(b.frases).length > 0], resena: ['✍️', 'Le escribiste una reseña', b => (b.review || '').length > 20], finde: ['🛋️', 'Terminado un fin de semana', b => b.finished && [0, 6].includes(new Date(b.finished + 'T12:00:00').getDay())],
    ruleta: ['🎡', 'Lo eligió la ruleta', b => !!b.rul],
    romance: ['💘', 'Una historia de amor', conTag(/romance|romantic|romantasy/)], fanta: ['🐉', 'Con magia o fantasía', conTag(/fantas|romantasy|magia/)], miedo: ['🔍', 'Misterio, thriller o terror', conTag(/thriller|misterio|mystery|crimen|suspenso|terror|horror/)], clasico: ['🏛️', 'Un clásico', conTag(/clasic|classic/)],
    animal: ['🦊', 'Un animal en la portada'], rosada: ['🌸', 'Portada rosada o celeste'], latina: ['🌎', 'De autor o autora de Latinoamérica'], amigo: ['🤝', 'Te lo recomendaron'], club: ['🐥', 'Lo viste en el Club'], patito: ['📦', 'Llegó desde Patito Lector'], portada: ['😍', 'Lo elegiste por la portada'], peli: ['🎬', 'Tiene película o serie'],
    noche: ['🌙', 'Te hizo trasnochar'], regalo: ['🎁', 'Regalado o prestado'], lejos: ['✈️', 'Pasa en otro país'], llanto: ['😭', 'Te hizo llorar'], risa: ['😂', 'Te hizo reír'], inicial: ['🔤', 'Empieza con tu inicial'],
    enemigos: ['⚔️', 'De enemigos a amantes'], amigos: ['🫶', 'De amigos a amantes'], falso: ['💍', 'Una relación fingida'], cama: ['🛏️', 'Solo había una cama'], prohibido: ['🚫', 'Un amor prohibido'], segunda: ['🔁', 'Una segunda oportunidad'], beso: ['💋', 'Un beso que esperaste mucho'], celos: ['😤', 'Una escena de celos'], pueblo: ['🏡', 'Amor en un pueblo chico'], final: ['🥹', 'Un final feliz'],
    dragon: ['🐲', 'Aparece un dragón'], mapa: ['🗺️', 'Trae un mapa'], corona: ['👑', 'Alguien pelea por un trono'], profecia: ['🔮', 'Hay una profecía'], poder: ['✨', 'Descubre que tiene un poder'], escuela: ['🏰', 'Una escuela o academia'], espada: ['🗡️', 'Una pelea con espadas'], bosque: ['🌲', 'Un bosque peligroso'], hadas: ['🧚', 'Hadas, elfos o brujas'], viaje: ['🎒', 'Un viaje muy largo'],
    culpable: ['🕵️', 'Adivinaste al culpable'], giro: ['🌀', 'Un giro que no esperabas'], casa: ['🏚️', 'Una casa inquietante'], miente: ['🤥', 'Quien narra miente'], cuarto: ['🔒', 'Un secreto familiar'], detective: ['🔎', 'Alguien investiga'], luz: ['💡', 'Leíste con la luz prendida'], desaparece: ['👣', 'Alguien desaparece'], carta: ['✉️', 'Una carta o un diario'], una_noche: ['🌑', 'No podías soltarlo']
  };
  /* Retos del día a día: se marcan con un toque, sin libro (se guardan como '*') */
  const HABITOS = {
    micro: ['🚌', 'Leer en la locomoción'], cafe: ['☕', 'Ir a leer a una cafetería'], aire: ['🌳', 'Leer al aire libre'], dormir: ['🌙', 'Leer antes de dormir'], despertar: ['🌞', 'Leer al despertar'], tecito: ['🫖', 'Leer con un tecito'], sincel: ['📵', 'Leer 20 minutos sin mirar el celular'], foto: ['📸', 'Sacarle una foto a tu lectura'],
    librerias: ['🏬', 'Visitar una librería o biblioteca'], recomendar: ['💌', 'Recomendarle un libro a alguien'], rincon: ['🪑', 'Leer en tu rincón favorito'], musica: ['🎧', 'Leer con música de fondo'], ordenar: ['🧹', 'Ordenar tus libros'], marcador: ['🔖', 'Usar un marcapáginas lindo'], voz: ['🗣️', 'Leer una página en voz alta'], rico: ['🍪', 'Leer comiendo algo rico'],
    diez: ['🔟', 'Leer 10 páginas en un día'], domingo: ['🌤️', 'Leer un domingo'], espera: ['⏳', 'Leer mientras esperas algo'], charla: ['🫂', 'Conversar sobre un libro'], anotar: ['📝', 'Anotar un libro que quieres leer'], pijama: ['🥱', 'Leer en pijama'], lugar: ['📍', 'Leer en un lugar nuevo'], empezar: ['🚀', 'Empezar un libro nuevo'], manta: ['🧦', 'Leer con calcetines o mantita']
  };
  Object.assign(RETOS, HABITOS); const esHabito = k => Object.hasOwn(HABITOS, k);
  const CARTONES = { base: ['🎲', 'Del mes'], amor: ['💘', 'Romántico', 'enemigos amigos falso cama prohibido segunda beso celos pueblo final'], magia: ['🐉', 'Fantasía', 'dragon mapa corona profecia poder escuela espada bosque hadas viaje'], misterio: ['🔍', 'Misterio', 'culpable giro casa miente cuarto detective luz desaparece carta una_noche'] };
  const LINEAS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  let mesBingo = '', cartonB = 'base';
  function retosDe(m, c) {
    const r = semilla('patito' + m + c); const dia = baraja(Object.keys(HABITOS), r); if (c !== 'base') return baraja([...baraja(CARTONES[c][2].split(' '), r).slice(0, 4), ...dia.slice(0, 4)], r);
    const solos = Object.keys(RETOS), k = solos.indexOf('romance'), i = solos.indexOf('enemigos'), gen = solos.slice(k, k + 4), sabe = solos.slice(0, k), elige = solos.slice(k + 4, i);
    return baraja([...dia.slice(0, 6), ...baraja(sabe, r).slice(0, 1), ...baraja([...gen, ...elige], r).slice(0, 1)], r);
  }
  /* El cartón: 8 retos alrededor de Patito. Una marca vale mientras el libro siga en Leídos */
  function carton(m, c) {
    const g = ((db.bingo || {})[m] || {})[c] || {}, r = Array.isArray(g.r) && g.r.length === 8 && g.r.every(x => Object.hasOwn(RETOS, x)) ? g.r : retosDe(m, c), libro = i => db.books.find(b => b.id === (g.m || {})[i] && b.status === 'read');
    const cas = Array.from({ length: 9 }, (_, i) => i === 4 ? { patito: true, ok: true } : ((k, b) => ({ k, b, ok: !!b || (esHabito(k) && (g.m || {})[i] === '*') }))(r[i < 4 ? i : i - 1], libro(i)));
    return { r, cas, lineas: LINEAS.filter(l => l.every(i => cas[i].ok)), lleno: cas.every(x => x.ok), van: cas.filter(x => x.ok && !x.patito).length };
  }
  const leidosEn = m => db.books.filter(b => b.status === 'read' && (b.finished || '').startsWith(m)).sort((a, b) => b.finished.localeCompare(a.finished));
  const premioDe = m => Object.keys(STK_P)[+m.slice(5) - 1];
  const cartonesGuardados = () => Object.keys(db.bingo || {}).filter(mesOk).flatMap(m => Object.keys(db.bingo[m] || {}).filter(c => Object.hasOwn(CARTONES, c)).map(c => [m, c, carton(m, c)]));
  const stkGanados = () => [...new Set(cartonesGuardados().filter(c => c[1] === 'base' && c[2].lleno).map(c => premioDe(c[0])))];
  const hayTemas = () => premium() || !!tienda.premium;
  function hojaBingo() {
    const hoy = today().slice(0, 7); if (!mesBingo) mesBingo = hoy; if (!premium() && !((db.bingo || {})[mesBingo] || {})[cartonB]) cartonB = 'base';
    const c = carton(mesBingo, cartonB), en = new Set(c.lineas.flat()), usados = new Set(c.cas.filter(x => x.b).map(x => x.b.id)), libres = leidosEn(mesBingo).filter(b => !usados.has(b.id)), gano = c.lineas.length > 0, y = $('#sheet').scrollTop, seguia = !!$('.bi');
    hoja(`<h2 class="serif">Bingo lector</h2><div class="plan-m"><button data-ju="mes" data-k="-1" aria-label="Mes anterior">‹</button><h2 class="serif">${MONTH_NAMES[+mesBingo.slice(5) - 1]} ${mesBingo.slice(0, 4)}</h2><button data-ju="mes" data-k="1" aria-label="Mes siguiente" ${mesBingo >= hoy ? 'disabled' : ''}>›</button></div>
      ${hayTemas() ? `<div class="chips">${Object.keys(CARTONES).map(k => `<button class="chip ${k === cartonB ? 'on' : ''}" data-ju="carton" data-k="${k}" aria-pressed="${k === cartonB}">${CARTONES[k][0]} ${CARTONES[k][1]}${k !== 'base' && !premium() ? ' 🔒' : ''}</button>`).join('')}</div>` : ''}
      <div class="bi">${c.cas.map((x, i) => x.patito ? `<div class="bi-c pa${en.has(i) ? ' li' : ''}"><img src="../icons/icon-512.png" alt="Logo de Patito Lector: casilla de regalo"></div>` : `<button class="bi-c${esHabito(x.k) ? ' ha' : ''}${x.ok ? ' ok' : ''}${en.has(i) ? ' li' : ''}" data-ju="casilla" data-k="${i}" aria-label="${esc(RETOS[x.k][1])}${x.b ? ', cumplido con ' + esc(x.b.title) : x.ok ? ', cumplido' : esHabito(x.k) ? '' : '. Se cumple con un libro'}"${esHabito(x.k) ? ` aria-pressed="${x.ok}"` : ''}>${x.b ? `<span class="bi-p">${coverHtml(x.b)}</span><em>✓</em>` : `<i aria-hidden="true">${RETOS[x.k][0]}</i>${x.ok ? '<em>✓</em>' : esHabito(x.k) ? '' : '<s aria-hidden="true">📖</s>'}${RETOS[x.k][2] && libres.some(b => RETOS[x.k][2](b)) ? '<u aria-hidden="true">✨</u>' : ''}`}<small>${RETOS[x.k][1]}</small></button>`).join('')}</div>
      <p class="hint" style="font-size:15px">${c.lleno ? '¡Cartón lleno! 🎉 Eres leyenda.' : gano ? `¡Bingo! Llevas ${c.lineas.length} línea${c.lineas.length === 1 ? '' : 's'}. ¿Vas por el cartón lleno?` : `Toca una casilla cuando la cumplas. En las que tienen 📖 eliges un libro que terminaste este mes. Con tres seguidas haces bingo.${c.cas.some(x => x.k && !x.ok) && libres.length ? ' Si ves ✨, ya tienes un libro que sirve.' : ''}`}</p>
      ${cartonB === 'base' ? `<div class="bi-r${c.lleno ? ' si' : ''}">${c.lleno ? imgStk(premioDe(mesBingo)) : '<span class="rega" aria-hidden="true">🎁<i>?</i></span>'}<span><b>${c.lleno ? '¡Sticker ganado!' : 'Sticker sorpresa del mes'}</b><small>${c.lleno ? 'Ya lo puedes usar en tus reseñas.' : `Completa las 8 casillas para descubrir cuál es. ${c.van ? `Llevas ${c.van} de 8.` : 'Solo se consigue en el bingo.'}`}</small></span></div>` : ''}
      <div class="actions"><button class="btn ghost" data-act="cancel">Cerrar</button></div>`);
    if (seguia) $('#sheet').scrollTop = y;
  }
  /* Cartón lleno: el regalo se abre y recién ahí se ve el sticker */
  function hojaPremio(m) {
    const k = premioDe(m); hoja(`<div class="pre"><h2 class="serif">¡Cartón lleno!</h2><p>Ganaste el sticker sorpresa de ${nombreMes(m)}</p><button class="pre-r" data-ju="abrir" data-k="${m}" aria-label="Abrir el regalo">🎁</button><p class="hint">Toca el regalo para abrirlo</p></div>`);
    new Image().src = `stickers/${k}.webp`;
    document.querySelectorAll('.toast.show').forEach(e => e.classList.remove('show'));
  }
  function abrePremio(m) {
    const k = premioDe(m); if (!carton(m, 'base').lleno) return hojaBingo(); fiesta();
    $('.pre').innerHTML = `<h2 class="serif">¡Es tuyo!</h2><div class="pre-s" role="status">${imgStk(k)}</div><p><b>${STK[k]}</b></p><p class="hint">Ya lo puedes usar en tus reseñas.</p><div class="actions"><button class="btn primary" data-ju="bingo">Volver al cartón</button></div>`;
  }
  function hojaCasilla(i) {
    const c = carton(mesBingo, cartonB), x = c.cas[i], [d, t, f] = RETOS[x.k], usados = new Set(c.cas.filter(q => q.b && q !== x).map(q => q.b.id)), l = leidosEn(mesBingo).filter(b => !usados.has(b.id) && b !== x.b).map(b => [b, !!f && f(b)]).sort((a, b) => b[1] - a[1]);
    hoja(`<div class="bi-h"><i aria-hidden="true">${d}</i><h2 class="serif">${t}</h2></div>${x.b ? `<p style="font-size:16px">La cumpliste con <b>${esc(x.b.title)}</b>.</p><button class="btn ghost ancho" data-ju="desmarca" data-k="${i}">Quitar la marca</button>` : ''}
      ${l.length ? `<label class="f">${x.b ? 'O cámbialo por otro' : '¿Qué libro la cumple?'}</label><div class="cl-li">${l.map(([b, si]) => `<button class="hit" data-ju="marca" data-k="${i}" data-b="${esc(b.id)}"><span class="hit-c">${b.cover ? `<img src="${esc(b.cover)}" alt="" loading="lazy" onerror="this.remove()">` : ''}<i>${esc(b.title.slice(0, 1))}</i></span><span class="hit-t"><b>${esc(b.title)}</b><small>${si ? '✨ Patito cree que sirve' : esc(b.author)}</small></span></button>`).join('')}</div>` : x.b ? '' : `<p style="font-size:16px;line-height:1.45">${leidosEn(mesBingo).length ? 'Ya usaste todos los libros de este mes en otras casillas.' : `Aún no tienes libros terminados en ${nombreMes(mesBingo)}.`} Cuando termines uno, vuelve a marcarla.</p>`}
      <div class="actions"><button class="btn ghost" data-ju="bingo">‹ Volver al cartón</button></div>`);
  }
  function ponCasilla(i, id) {
    const antes = carton(mesBingo, cartonB), b0 = JSON.stringify(db.bingo || {}), g = JSON.parse(b0), m = g[mesBingo] = g[mesBingo] || {}, k = m[cartonB] = { r: antes.r, m: Object.assign({}, (m[cartonB] || {}).m) };
    if (id) k.m[i] = id; else delete k.m[i]; const alto = id === '*' || esHabito(antes.cas[i].k) ? $('#sheet').scrollTop : 0;
    db.bingo = g; try { save(); } catch (e) { db.bingo = JSON.parse(b0); return toast('No queda espacio en tu teléfono'); }
    const ya = carton(mesBingo, cartonB); render(); hojaBingo(); $('#sheet').scrollTop = alto;
    if (ya.lleno && !antes.lleno) { if (cartonB === 'base') hojaPremio(mesBingo); else { fiesta(); toast('¡Cartón lleno! 🎉'); } } else if (ya.lineas.length > antes.lineas.length) { fiesta(); toast(antes.lineas.length ? '¡Otra línea! 🐥' : '¡Bingo! 🐥'); } else if (id) toast('Casilla marcada ✓');
  }
  const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function fiesta() {
    if (quieto()) return; const f = document.createElement('div'); f.className = 'fiesta'; f.setAttribute('aria-hidden', 'true');
    f.innerHTML = Array.from({ length: 36 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${['#f5c518', '#d28dae', '#a8d5e8', '#a8577f'][i % 4]};animation-delay:${(Math.random() * .5).toFixed(2)}s;--g:${Math.round(Math.random() * 720 - 360)}deg"></i>`).join('');
    document.body.append(f); setTimeout(() => f.remove(), 3200);
  }

  /* ---- Ruleta de pendientes ---- */
  const ru = { tag: '', largo: '', pri: false, gira: 0, id: '' };
  const LARGOS = { '': 'Cualquier largo', c: 'Corto (menos de 250)', m: 'Mediano (250 a 450)', l: 'Largo (más de 450)' };
  const paraRuleta = () => db.books.filter(b => b.status === 'tbr' && (!ru.pri || b.priority) && (!ru.tag || (b.tags || []).includes(ru.tag)) && (!ru.largo || (+b.pages > 0 && (ru.largo === 'c' ? b.pages < 250 : ru.largo === 'l' ? b.pages > 450 : b.pages >= 250 && b.pages <= 450))));
  const RC = [['#d28dae', '#fff'], ['#fdf3d0', '#5a4630'], ['#a8d5e8', '#1f4d5e'], ['#fff', '#8f4468']];
  function rueda(l) {
    const n = l.length, p = a => [150 + 146 * Math.sin(a), 150 - 146 * Math.cos(a)].map(v => v.toFixed(1)).join(' ');
    return `<svg class="ru-r" viewBox="0 0 300 300" aria-hidden="true">${l.map((b, i) => { const a = i / n * 2 * Math.PI, z = (i + 1) / n * 2 * Math.PI, m = (a + z) / 2 * 180 / Math.PI, [f, t] = RC[n % 4 === 1 && i === n - 1 ? 1 : i % 4], s = b.title.split(/[:(]/)[0].trim(); return `<path d="M150 150L${p(a)}A146 146 0 ${n < 2 ? 1 : 0} 1 ${p(z)}Z" fill="${f}" stroke="#fff" stroke-width="2"/><text transform="rotate(${m.toFixed(1)} 150 150) translate(150 16) rotate(90)" fill="${t}" font-size="${n > 6 ? 12 : 13}" dominant-baseline="middle">${esc(s.length > 15 ? s.slice(0, 14).trim() + '…' : s)}</text>`; }).join('')}<circle cx="150" cy="150" r="146" fill="none" stroke="#a8577f" stroke-width="6"/></svg>`;
  }
  function hojaRuleta() {
    const todos = db.books.filter(b => b.status === 'tbr');
    if (!todos.length) return aviso('Tu lista de pendientes está vacía', 'Agrega libros con el botón <b>+</b> y márcalos como <b>Por leer</b>. Después Patito elige uno por ti.');
    const tags = cuenta(todos, b => b.tags || []).map(x => x[0]); if (ru.tag && !tags.includes(ru.tag)) ru.tag = '';
    hoja(`<h2 class="serif">¿Qué leo ahora?</h2><div class="two">${tags.length ? `<select class="in" id="ruT" aria-label="Género o etiqueta"><option value="">Cualquier género</option>${tags.map(t => `<option value="${esc(t)}" ${t === ru.tag ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>` : ''}<select class="in" id="ruL" aria-label="Cantidad de páginas">${Object.keys(LARGOS).map(k => `<option value="${k}" ${k === ru.largo ? 'selected' : ''}>${LARGOS[k]}</option>`).join('')}</select></div>
      ${todos.some(b => b.priority) ? `<label class="cl-o" style="border:0"><span>⭐ Solo los que son prioridad</span><input type="checkbox" id="ruP" ${ru.pri ? 'checked' : ''}></label>` : ''}<div id="ruC"></div><div class="actions" id="ruA"></div>`); pintaRuleta();
  }
  function pintaRuleta() {
    const l = paraRuleta(), c = $('#ruC'); if (!c) return; ru.l = baraja(l, Math.random).slice(0, 8); ru.va = false; ru.id = '';
    c.innerHTML = !l.length ? '<div class="empty"><p>Ningún pendiente calza con eso. Prueba con otro filtro.</p></div>' : `<div class="ru"><span class="ru-f" aria-hidden="true"></span>${rueda(ru.l)}<img src="patito/feliz.webp" alt=""></div><p class="hint" style="text-align:center">${l.length === 1 ? 'Solo hay un libro que calza.' : `Patito elige entre ${l.length} libros.`}</p>`;
    $('#ruA').innerHTML = `<button class="btn ghost" data-act="cancel">Cerrar</button>${l.length ? '<button class="btn primary" data-ju="girar">🎡 ¡Girar!</button>' : ''}`;
  }
  function girar() {
    const l = paraRuleta(); if (ru.va || !l.length) return; if (ru.id) pintaRuleta();
    /* gana cualquiera de los que calzan, no solo los 8 que caben dibujados */
    const w = l[Math.floor(Math.random() * l.length)]; let i = ru.l.indexOf(w); if (i < 0) { i = Math.floor(Math.random() * ru.l.length); ru.l[i] = w; $('.ru-r').outerHTML = rueda(ru.l); }
    const r = $('.ru-r'), paso = 360 / ru.l.length, fin = 360 * 6 - (i + .5) * paso + (Math.random() - .5) * paso * .6, ms = quieto() ? 0 : 3600; ru.va = true; const bt = $('[data-ju=girar]'); if (bt) bt.disabled = true;
    r.getBoundingClientRect(); r.style.transition = ms ? `transform ${ms}ms cubic-bezier(.12,.72,.1,1)` : 'none'; r.style.transform = `rotate(${fin}deg)`;
    setTimeout(() => {
      ru.va = false; if (!r.isConnected) return; ru.id = w.id; fiesta();
      $('#ruC').innerHTML = `<div class="ru-g" role="status"><p class="hint">Patito eligió…</p>${coverHtml(w)}<h3 class="serif">${esc(w.title)}</h3><p class="author">${esc(w.author)}${w.pages ? ` · ${mil(+w.pages)} páginas` : ''}</p></div>`;
      $('#ruA').innerHTML = '<button class="btn ghost" data-ju="girar">Otra vez</button><button class="btn primary" data-ju="leerYa">¡Lo leo ahora!</button>'; $('#sheet').scrollTop = 0;
    }, ms + 250);
  }

  /* ---- Medallas ---- */
  const saga = t => { const m = /\(([^()#]+?),? (?:#|n\.?º? ?|libro |vol\.? |tomo )\d/i.exec(t); return m ? llano(m[1]) : ''; }, mayor = l => l.length ? l[0][1] : 0;
  /* [dibujo, nombre, qué hacer, meta, de dónde sale el número] */
  const MEDALLAS = {
    libro1: ['🐣', 'Rompiste el cascarón', 'Termina tu primer libro', 1, x => x.le.length], libro10: ['📚', 'Ya es una torre', 'Termina 10 libros', 10, x => x.le.length], libro50: ['🗼', 'Torre inclinada', 'Termina 50 libros', 50, x => x.le.length], libro100: ['💯', 'Cien libros', 'Termina 100 libros', 100, x => x.le.length],
    pag1: ['🥉', 'Mil páginas', 'Lee 1.000 páginas', 1000, x => x.pag], pag10: ['🥈', 'Diez mil páginas', 'Lee 10.000 páginas', 10000, x => x.pag], pag50: ['🥇', 'Cincuenta mil páginas', 'Lee 50.000 páginas', 50000, x => x.pag],
    ladrillo: ['🧱', 'Ladrillo superado', 'Termina un libro de 600 páginas o más', 1, x => x.le.filter(b => b.pages >= 600).length], expres: ['⚡', 'De una sentada', 'Termina en 2 días un libro de 150 páginas o más', 1, x => x.le.filter(b => b.pages >= 150 && duro(b) > 0 && duro(b) < 3).length],
    mes5: ['🔥', 'Mes de fuego', 'Termina 5 libros en un mes', 5, x => mayor(cuenta(x.le, b => (b.finished || '').slice(0, 7)))], reto: ['🎯', 'Reto cumplido', 'Cumple tu reto anual', 1, x => Object.keys(db.goals || {}).filter(y => +db.goals[y] > 0 && x.le.filter(b => (b.finished || '').startsWith(y)).length >= db.goals[y]).length],
    racha3: ['🕯️', 'Tres días seguidos', 'Lee 3 días seguidos', 3, x => x.racha], racha7: ['📆', 'Semana perfecta', 'Lee 7 días seguidos', 7, x => x.racha], racha30: ['🌟', 'Mes imparable', 'Lee 30 días seguidos', 30, x => x.racha],
    noche: ['🦉', 'Trasnochaste', 'Usa el Pomodoro después de medianoche', 1, x => x.se.filter(s => new Date(s.date).getHours() < 5).length], alba: ['🌅', 'Antes que el gallo', 'Usa el Pomodoro entre las 5 y las 8', 1, x => x.se.filter(s => { const h = new Date(s.date).getHours(); return h >= 5 && h < 8; }).length], maraton: ['🏃', 'Maratón', 'Suma 2 horas de Pomodoro en un día', 120, x => mayor([...x.se.reduce((m, s) => m.set(diaDe(s.date), (m.get(diaDe(s.date)) || 0) + s.minutes), new Map())].sort((a, b) => b[1] - a[1]))],
    genero5: ['🧭', 'Alma exploradora', 'Lee 5 géneros o etiquetas distintas', 5, x => cuenta(x.le, b => b.tags || []).length], autor3: ['💌', 'Fan número uno', 'Lee 3 libros del mismo autor o autora', 3, x => mayor(cuenta(x.le, b => b.author))], autor20: ['🌍', 'Muchas voces', 'Lee a 20 autores distintos', 20, x => cuenta(x.le, b => b.author).length], saga3: ['🔗', 'Vicio de saga', 'Lee 3 libros de una misma saga', 3, x => mayor(cuenta(x.le, b => saga(b.title)))],
    resena5: ['✍️', 'Pluma con opinión', 'Escribe 5 reseñas', 5, x => x.le.filter(b => (b.review || '').length > 20).length], frase10: ['💬', 'Cazafrases', 'Guarda 10 frases', 10, x => db.books.reduce((a, b) => a + okFr(b.frases).length, 0)], estrellas: ['💛', 'Corazón fácil', 'Dale 5 estrellas a 5 libros', 5, x => x.le.filter(b => +b.rating === 5).length], club: ['🐥', 'Voz del Club', 'Recomienda un libro en el Club', 1, () => yo.reglas ? 1 : 0],
    ruleta: ['🎡', 'Que decida Patito', 'Termina un libro que eligió la ruleta', 1, x => x.le.filter(b => b.rul).length], bingo: ['🎲', '¡Bingo!', 'Haz una línea en el bingo del mes', 1, x => x.bi.filter(c => c[2].lineas.length).length], lleno: ['🏆', 'Cartón lleno', 'Completa un cartón de bingo', 1, x => x.bi.filter(c => c[2].lleno).length]
  };
  const datosM = () => { const le = db.books.filter(b => b.status === 'read'); return { le, pag: le.reduce((a, b) => a + (+b.pages || 0), 0), se: sesiones(), racha: racha(porDia())[1], bi: cartonesGuardados() }; };
  const okMed = o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, d]) => Object.hasOwn(MEDALLAS, k) && /^\d{4}-\d\d-\d\d$/.test(d)));
  let relojMed = 0;
  /* Se revisa después de cada cambio. Una medalla ganada no se pierde */
  function revisaMedallas() {
    if (!db.books.length) return; const x = datosM(), ya = okMed(db.medallas), nuevas = Object.keys(MEDALLAS).filter(k => !ya[k] && MEDALLAS[k][4](x) >= MEDALLAS[k][3]); if (!nuevas.length) return;
    const antes = db.medallas; db.medallas = Object.assign(ya, Object.fromEntries(nuevas.map(k => [k, today()]))); try { save(); } catch (e) { db.medallas = antes; return; }
    const v = document.querySelector('.me-n'); if (v) v.remove(); const n = document.createElement('button'), uno = MEDALLAS[nuevas[0]]; n.className = 'me-n'; n.dataset.ju = 'medallas'; n.setAttribute('role', 'status');
    n.innerHTML = nuevas.length === 1 ? `<i>${uno[0]}</i><span><small>¡Medalla nueva!</small><b>${uno[1]}</b></span>` : `<i>🏅</i><span><small>Por tus lecturas</small><b>¡Ganaste ${nuevas.length} medallas!</b></span>`;
    document.body.append(n); setTimeout(() => n.remove(), 7000); pintaJuegos();
  }
  function hojaMedallas() {
    const v = document.querySelector('.me-n'); if (v) v.remove(); const x = datosM(), ya = okMed(db.medallas), ks = Object.keys(MEDALLAS), st = stkGanados();
    const una = k => { const [d, n, q, m, f] = MEDALLAS[k], si = ya[k], va = si ? m : Math.min(m, f(x)); return `<div class="me${si ? ' si' : ''}"><i aria-hidden="true">${d}</i><b>${n}</b><small>${si ? fmtDate(ya[k]) : q}</small>${si || m === 1 ? '' : `<div class="bar"><div style="width:${va / m * 100}%"></div></div><small>${mil(va)} de ${mil(m)}</small>`}</div>`; };
    const g = ks.filter(k => ya[k]).sort((a, b) => ya[b].localeCompare(ya[a])), f = ks.filter(k => !ya[k]).sort((a, b) => MEDALLAS[b][4](x) / MEDALLAS[b][3] - MEDALLAS[a][4](x) / MEDALLAS[a][3]);
    hoja(`<h2 class="serif">Mis medallas</h2><p class="hint" style="font-size:16px">Tienes <b>${g.length}</b> de ${ks.length}.</p>${g.length ? `<div class="me-g">${g.map(una).join('')}</div>` : ''}<h3 class="section-t">Stickers del bingo · ${st.length} de 12</h3><div class="stks">${st.map(imgStk).join('')}${st.length < 12 ? `<span class="rega gr" role="img" aria-label="Te faltan ${12 - st.length} stickers sorpresa">🎁<i>+${12 - st.length}</i></span>` : ''}</div>${f.length ? `<h3 class="section-t">Por ganar</h3><div class="me-g">${f.map(una).join('')}</div>` : ''}<div class="actions"><button class="btn ghost" data-act="cancel">Cerrar</button></div>`);
  }

  /* ---- Tarjetas de frases para compartir ---- */
  /* nombre, degradado, tinta suave, tinta de la frase */
  const FONDOS = { rosa: ['Rosa', '#fbe9f0', '#eec1d5', '#8d4a6b', '#4a2740'], cielo: ['Celeste', '#eef8fb', '#b9dfeb', '#1f6680', '#173f50'], crema: ['Crema', '#fffaf0', '#f5e6c4', '#7d5638', '#4a3324'], noche: ['Noche', '#43303a', '#221d20', '#f0b8d2', '#fdf3e3'] };
  const PATOS = { saluda: '🐥 Saludando', tecito: '☕ Con tecito' };
  const ta = { fondo: 'rosa', alto: 1920, pato: 'saluda', tinta: 'clara', tapaOn: 1, mueve: 50, foto: null, n: 0, url: '', blob: null };
  const todasFr = () => db.books.flatMap(b => okFr(b.frases).map((f, i) => ({ b, f, i })));
  function hojaFrases() {
    const l = todasFr(); if (!l.length) return aviso('Aún no guardas frases', 'Abre un libro y toca <b>💬 Agregar una frase</b>. Después puedes convertirla en una imagen linda para compartir.');
    hoja(`<h2 class="serif">Mis frases</h2><p class="hint" style="font-size:15px">Toca una para crear su tarjeta.</p>${l.map(x => `<button class="fr-l" data-ju="tarjeta" data-b="${esc(x.b.id)}" data-n="${x.i}"><span class="serif">«${esc(x.f.t)}»</span><small>${esc(x.b.title)}${x.f.p ? ` · pág. ${x.f.p}` : ''}</small></button>`).join('')}<div class="actions"><button class="btn ghost" data-act="cancel">Cerrar</button></div>`);
  }
  function hojaTarjeta(b, n) {
    const f = okFr(b.frases)[n]; if (!f) return; ta.b = b; ta.f = f; ta.tapa = undefined; ta.blob = null;
    const o = (g, k, on, t, x) => `<button class="chip ${on ? 'on' : ''}" data-ju="${g}" data-k="${k}" aria-pressed="${on}">${x || ''}${t}</button>`, fila = (id, c) => `<div class="cl-gs ta-o" id="${id}">${c}</div>`;
    hoja(`<h2 class="serif">Tarjeta de frase</h2><div class="ta-v" id="taV"><span class="girar">🐥</span></div>
      <p class="ta-t">Fondo</p>${fila('taF', o('fondo', 'foto', ta.fondo === 'foto', ta.foto ? 'Cambiar foto' : 'Mi galería', '🖼️ ') + Object.keys(FONDOS).map(k => o('fondo', k, k === ta.fondo, FONDOS[k][0], `<s style="background:linear-gradient(160deg,${FONDOS[k][1]},${FONDOS[k][2]})"></s>`)).join(''))}<input type="file" id="taI" accept="image/*" hidden>
      <div id="taP"${ta.fondo === 'foto' ? '' : ' hidden'}>${fila('taL', o('tinta', 'clara', ta.tinta === 'clara', 'Letra clara') + o('tinta', 'oscura', ta.tinta === 'oscura', 'Letra oscura'))}<label class="ta-m">Mover la foto <input type="range" id="taM" min="0" max="100" value="${ta.mueve}"></label></div>
      <p class="ta-t">Patito</p>${fila('taD', Object.keys(PATOS).map(k => o('pato', k, k === ta.pato, PATOS[k])).join(''))}
      <p class="ta-t">Formato</p>${fila('taO', o('alto', 1920, ta.alto === 1920, 'Historia') + o('alto', 1350, ta.alto === 1350, 'Publicación') + (b.cover ? o('tapaOn', 1, !!ta.tapaOn, 'Con portada') : ''))}<p class="cl-err" role="alert"></p>
      <div class="actions"><button class="btn ghost" data-ju="bajar" disabled>💾 Guardar</button><button class="btn primary" data-ju="mandar" disabled>📤 Compartir</button></div>`);
    $('#taI').addEventListener('change', e => { const q = e.target.files[0]; e.target.value = ''; if (q) ponFoto(q); });
    let r = 0; $('#taM').addEventListener('input', e => { ta.mueve = +e.target.value; clearTimeout(r); r = setTimeout(dibujaTarjeta, 90); }); dibujaTarjeta();
  }
  /* La foto se queda en el teléfono: solo se usa para dibujar la tarjeta y se olvida al cerrar la app */
  async function ponFoto(q) {
    const e = $('#sheet .cl-err'), u = URL.createObjectURL(q); e.textContent = '';
    try {
      const i = await imagen(u), k = Math.min(1, Math.max(1080 / i.naturalWidth, 1920 / i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(i.naturalWidth * k)); c.height = Math.max(1, Math.round(i.naturalHeight * k)); if (c.width * c.height > 16e6) throw 0; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
      ta.foto = c; ta.fondo = 'foto'; ta.mueve = 50; if (!$('#taF')) return; $('#taM').value = 50; eligeEn($('#taF'), 'foto'); $('#taF [data-k=foto]').textContent = '🖼️ Cambiar foto'; $('#taP').hidden = false; dibujaTarjeta();
    } catch (x) { e.textContent = 'No pude abrir esa imagen. Prueba con otra foto o con una captura de pantalla.'; } finally { URL.revokeObjectURL(u); }
  }
  const eligeEn = (f, k) => f.querySelectorAll('.chip').forEach(q => { if (q.dataset.ju === 'tapaOn') return; const s = q.dataset.k === String(k); q.classList.toggle('on', s); q.setAttribute('aria-pressed', s); });
  const imagen = u => new Promise((si, no) => { const i = new Image(); i.onload = () => si(i); i.onerror = no; i.src = u; });
  /* Las portadas de Google y Open Library pasan por el sitio: solo así el navegador deja usarlas dentro de la tarjeta */
  async function tapaDe(b) {
    const c = b.cover || ''; if (!c) return null;
    try { return await imagen(/^data:/.test(c) || c.startsWith(location.origin) || !/^https?:/.test(c) ? c : location.origin + '/?' + new URLSearchParams({ rest_route: '/patito-lector/v1/tapa', u: c })); } catch (e) { return null; }
  }
  function renglones(x, t, w) { const l = []; t.split('\n').forEach(p => { let r = ''; p.split(/\s+/).filter(Boolean).forEach(q => { while (x.measureText(q).width > w) { let k = q.length - 1; while (k > 1 && x.measureText(q.slice(0, k) + '-').width > w) k--; if (r) { l.push(r); r = ''; } l.push(q.slice(0, k) + '-'); q = q.slice(k); } const s = r ? r + ' ' + q : q; if (x.measureText(s).width > w && r) { l.push(r); r = q; } else r = s; }); if (r) l.push(r); }); return l; }
  async function dibujaTarjeta() {
    const n = ++ta.n, { b, f } = ta, W = 1080, H = ta.alto, hist = H > 1500, foto = ta.fondo === 'foto' && ta.foto, clara = foto ? ta.tinta === 'clara' : ta.fondo === 'noche', [, c1, c2, suave, tinta] = foto ? (clara ? [0, 0, 0, '#fdeef4', '#ffffff'] : [0, 0, 0, '#7a3f5c', '#3a1f32']) : FONDOS[ta.fondo] || FONDOS.rosa, serif = '"Croissant One", Georgia, serif', sans = '"Josefin Sans", sans-serif'; ta.blob = null; document.querySelectorAll('[data-ju=bajar],[data-ju=mandar]').forEach(q => { q.disabled = true; });
    try { await Promise.all([document.fonts.load('60px "Croissant One"'), document.fonts.load('600 40px "Josefin Sans"')]); } catch (e) {}
    if (ta.tapa === undefined) { const t = await tapaDe(b); if (ta.b !== b) return; ta.tapa = t && t.naturalWidth === 128 && t.naturalHeight === 184 ? null : t; }
    const pato = await imagen(`patito/${ta.pato}.webp`).catch(() => null); if (n !== ta.n || !$('#taV')) return;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
    if (foto) {
      const k = Math.max(W / foto.width, H / foto.height), w = foto.width * k, h = foto.height * k, m = ta.mueve / 100; x.drawImage(foto, (W - w) * m, (H - h) * m, w, h);
      const v = x.createLinearGradient(0, 0, 0, H), c = clara ? '38,22,33' : '255,250,246', z = clara ? [.3, .5, .62] : [.45, .66, .78]; z.forEach((o, i) => v.addColorStop(i / 2, `rgba(${c},${o})`)); x.fillStyle = v; x.fillRect(0, 0, W, H);
    } else {
      const g = x.createLinearGradient(0, 0, W * .4, H); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.fillRect(0, 0, W, H);
      /* pocos destellos y solo en los bordes, siempre los mismos para la misma frase */
      const az = semilla(f.t); x.fillStyle = clara ? 'rgba(240,184,210,.4)' : 'rgba(255,255,255,.9)'; for (let i = 0; i < 10; i++) { const a = i % 2 ? 40 + az() * 90 : W - 40 - az() * 90, y = H * (.05 + .09 * i) + az() * 60, r = 9 + az() * 13; x.beginPath(); x.moveTo(a, y - r); [[a + r, y], [a, y + r], [a - r, y], [a, y - r]].forEach(q => x.quadraticCurveTo(a, y, ...q)); x.fill(); }
    }
    const redondo = (a, y, w, h, r) => { x.beginPath(); x.moveTo(a + r, y); x.arcTo(a + w, y, a + w, y + h, r); x.arcTo(a + w, y + h, a, y + h, r); x.arcTo(a, y + h, a, y, r); x.arcTo(a, y, a + w, y, r); x.closePath(); };
    const arriba = hist ? 260 : 90, firma = H - (hist ? 300 : 108), alP = hist ? 250 : 200, tope = firma - 44 - alP - 50, tapa = ta.tapaOn && ta.tapa, hT = tapa ? 190 : 0, wT = tapa ? Math.min(150, hT * tapa.naturalWidth / tapa.naturalHeight) : 0;
    /* datos del libro: chiquitos, bajo la frase */
    x.font = `34px ${serif}`; const tl = renglones(x, b.title.split(/[:(]/)[0].trim() || b.title, 640).slice(0, 2); x.font = `600 27px ${sans}`; const au = [(b.author || '').split(',')[0], f.p ? 'pág. ' + f.p : ''].filter(Boolean).join(' · '), al = au ? renglones(x, au, 640).slice(0, 2) : [];
    const pieH = (hT ? hT + 34 : 0) + tl.length * 44 + al.length * 38;
    let z = f.t.length < 60 ? 49 : f.t.length < 160 ? 44 : 39, l; do { z -= 1; x.font = `${z}px ${serif}`; l = renglones(x, f.t, z > 34 ? 740 : 820); } while (l.length * z * 1.5 > tope - arriba - pieH - 190 && z > 20);
    const total = 80 + l.length * z * 1.5 + 72 + pieH; let y = arriba + Math.max(0, (tope - arriba - total) / 2);
    x.textAlign = 'center'; x.textBaseline = 'middle'; const sombra = () => { if (foto) { x.shadowColor = clara ? 'rgba(20,10,18,.55)' : 'rgba(255,255,255,.8)'; x.shadowBlur = 16; } };
    x.save(); sombra(); x.fillStyle = suave; x.font = `110px ${serif}`; x.fillText('“', W / 2, y + 62); y += 80; x.fillStyle = tinta; x.font = `${z}px ${serif}`; l.forEach((r, i) => x.fillText(r, W / 2, y + (i + .5) * z * 1.5)); y += l.length * z * 1.5 + 36; x.fillStyle = suave; x.globalAlpha = .6; x.fillRect(W / 2 - 34, y, 68, 2); x.restore(); y += 36;
    if (tapa) { x.save(); x.shadowColor = 'rgba(40,20,32,.35)'; x.shadowBlur = 22; x.shadowOffsetY = 8; x.fillStyle = '#fff'; redondo(W / 2 - wT / 2, y, wT, hT, 9); x.fill(); x.restore(); x.save(); redondo(W / 2 - wT / 2, y, wT, hT, 9); x.clip(); x.drawImage(tapa, W / 2 - wT / 2, y, wT, hT); x.restore(); y += hT + 34; }
    x.save(); sombra(); x.fillStyle = tinta; x.font = `34px ${serif}`; tl.forEach(r => { x.fillText(r, W / 2, y + 20); y += 44; }); x.fillStyle = suave; x.font = `600 27px ${sans}`; al.forEach(r => { x.fillText(r, W / 2, y + 20); y += 38; });
    x.font = `600 29px ${sans}`; x.fillText('App de lecturas Patito Lector', W / 2, firma); x.font = `600 27px ${sans}`; x.fillText('www.patitolector.cl', W / 2, firma + 42); x.restore();
    if (pato) { const w = alP * pato.naturalWidth / pato.naturalHeight; x.save(); x.shadowColor = clara ? 'rgba(20,10,18,.35)' : 'rgba(255,255,255,.95)'; x.shadowBlur = 26; x.drawImage(pato, (W - w) / 2, firma - 44 - alP, w, alP); x.restore(); }
    cv.toBlob(bl => { if (n !== ta.n || !$('#taV')) return; if (!bl) { $('#sheet .cl-err').textContent = 'No pude crear la imagen.'; return; } if (ta.url) URL.revokeObjectURL(ta.url); ta.blob = bl; ta.url = URL.createObjectURL(bl); $('#taV').innerHTML = `<img src="${ta.url}" alt="Tarjeta con la frase de ${esc(b.title)}" class="${hist ? 'h' : ''}">`; document.querySelectorAll('[data-ju=bajar],[data-ju=mandar]').forEach(q => { q.disabled = false; }); }, 'image/jpeg', .93);
  }
  const archivoT = () => new File([ta.blob], 'frase-' + (llano(ta.b.title.split(/[:(]/)[0]).replace(/ /g, '-').slice(0, 40) || 'patito') + '.jpg', { type: 'image/jpeg' });
  const bajaT = () => { const a = document.createElement('a'); a.href = ta.url; a.download = archivoT().name; document.body.append(a); a.click(); a.remove(); toast('Tarjeta guardada 💾'); };

  /* ---- Accesos y eventos ---- */
  const filaJuegos = () => { const c = carton(today().slice(0, 7), 'base'), m = Object.keys(okMed(db.medallas)).length; return `<div class="ju"><button data-ju="bingo"><i>🎲</i><b>Bingo</b><small>${c.van} de 8</small></button><button data-ju="ruleta"><i>🎡</i><b>Ruleta</b><small>¿Qué leo?</small></button><button data-ju="medallas"><i>🏅</i><b>Medallas</b><small>${m} de ${Object.keys(MEDALLAS).length}</small></button><button data-ju="frases"><i>💬</i><b>Frases</b><small>Tarjetas</small></button></div>`; };
  function pintaJuegos() { const f = main.querySelector('.ju'); if (f) f.outerHTML = filaJuegos(); }
  function juegos() {
    if (!query && ((tab === 'read' && !allYears && year === thisYear) || (tab === 'stats' && year === thisYear && (!premium() || vistaAno === 'resumen')))) main.querySelector('.goal')?.insertAdjacentHTML('afterend', filaJuegos());
    if (!query && tab === 'tbr' && db.books.some(b => b.status === 'tbr')) main.querySelector('.sub')?.insertAdjacentHTML('afterend', '<button class="btn ghost ancho" data-ju="ruleta">🎡 ¿Qué leo ahora? Gira la ruleta</button>');
    clearTimeout(relojMed); relojMed = setTimeout(revisaMedallas, 700);
  }
  document.addEventListener('click', async ev => {
    const e = ev.target.closest('[data-ju]'); if (!e || e.disabled) return; const a = e.dataset.ju, k = e.dataset.k;
    if (a === 'bingo') { if (!$('.bi-h') && !$('.pre')) { mesBingo = today().slice(0, 7); cartonB = 'base'; } hojaBingo(); }
    else if (a === 'mes') { const m = mesMas(mesBingo, +k); if (m <= today().slice(0, 7)) { mesBingo = m; hojaBingo(); } }
    else if (a === 'carton') { if (k !== 'base' && !premium()) return toast('Los cartones temáticos son de Patito Premium ✨'); cartonB = k; hojaBingo(); }
    else if (a === 'casilla') { const x = carton(mesBingo, cartonB).cas[+k]; if (esHabito(x.k)) ponCasilla(+k, x.ok ? '' : '*'); else hojaCasilla(+k); }
    else if (a === 'marca') ponCasilla(+k, e.dataset.b);
    else if (a === 'abrir') abrePremio(k);
    else if (a === 'desmarca') ponCasilla(+k, '');
    else if (a === 'ruleta') hojaRuleta();
    else if (a === 'girar') girar();
    else if (a === 'leerYa') { const b = db.books.find(x => x.id === ru.id); if (!b) return; const antes = JSON.stringify(b); b.status = 'reading'; b.started = today(); b.rul = 1; try { save(); } catch (err) { Object.assign(b, JSON.parse(antes)); return toast('No queda espacio en tu teléfono'); } closeForm(); tab = 'read'; render(); window.scrollTo(0, 0); toast('¡A leer! 📖'); }
    else if (a === 'medallas') hojaMedallas();
    else if (a === 'frases') hojaFrases();
    else if (a === 'tarjeta') { const b = db.books.find(x => x.id === e.dataset.b); if (b) hojaTarjeta(b, +e.dataset.n); }
    else if (a === 'fondo' && k === 'foto' && (!ta.foto || ta.fondo === 'foto')) $('#taI').click();
    else if (a === 'tapaOn') { ta.tapaOn = +!ta.tapaOn; e.classList.toggle('on', !!ta.tapaOn); e.setAttribute('aria-pressed', !!ta.tapaOn); dibujaTarjeta(); }
    else if (a === 'alto' || a === 'fondo' || a === 'pato' || a === 'tinta') { ta[a] = a === 'alto' ? +k : k; eligeEn(e.parentNode, k); if (a === 'fondo') $('#taP').hidden = k !== 'foto'; dibujaTarjeta(); }
    else if (a === 'bajar' && ta.blob) bajaT();
    else if (a === 'mandar' && ta.blob) {
      const f = archivoT(); if (!navigator.canShare || !navigator.canShare({ files: [f] })) return bajaT();
      try { await navigator.share({ files: [f] }); } catch (err) { if (err.name !== 'AbortError') bajaT(); }
    }
  });
  document.addEventListener('change', ev => { const t = ev.target; if (!['ruT', 'ruL', 'ruP'].includes(t.id) || ru.va) return; if (t.id === 'ruT') ru.tag = t.value; else if (t.id === 'ruL') ru.largo = t.value; else ru.pri = t.checked; pintaRuleta(); });
