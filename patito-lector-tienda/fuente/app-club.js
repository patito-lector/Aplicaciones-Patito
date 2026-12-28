  /* ---------- El Club de Patito ---------- */
  const CLUB = KEY + ':club', EDAD_CLUB = 14;
  const CG = { romance: 'Romance', fantasia: 'Fantasía', dark: 'Dark romance', juvenil: 'Juvenil', thriller: 'Thriller', terror: 'Terror', ficcion: 'Ciencia ficción', clasicos: 'Clásicos', historia: 'Histórica', crecimiento: 'Crecimiento personal', comic: 'Manga y cómic', otros: 'Otros' };
  const CA = ['🐥', '🌙', '🦊', '🌵', '📚', '🐈', '🦋', '🍓', '🧙', '👻', '🌸', '☕'], CC = ['#fdf0b8', '#e8d6f0', '#fbe0cd', '#dcefdc', '#e4f3f8', '#f1e6d8', '#dfe6fb', '#fbdbe2', '#e2dcf4', '#e6eaec', '#fbe3ee', '#efe0d3'];
  const yo = Object.assign({ llave: '', apodo: '', dibujo: 0, reglas: false, adulto: false, gestos: {} }, (() => { try { return JSON.parse(localStorage.getItem(CLUB)) || {}; } catch (e) { return {}; } })());
  const guardaYo = () => { try { localStorage.setItem(CLUB, JSON.stringify(yo)); return true; } catch (e) { return false; } };
  if (!/^[a-f0-9]{48}$/.test(yo.llave)) { yo.llave = [...crypto.getRandomValues(new Uint8Array(24))].map(x => x.toString(16).padStart(2, '0')).join(''); guardaYo(); }
  const club = { vista: 'muro', g: '', items: [], generos: [], mas: false, p: 0, estado: '', cuando: 0, q: '', libro: null, mias: [], turno: 0 };
  const abiertos = new Set();
  async function pideClub(ruta, datos) {
    const get = !datos || datos.get; let r;
    const q = new URLSearchParams(Object.assign({ rest_route: '/patito-lector/v1/' + ruta }, get ? (datos || {}).get : {}));
    try { r = await fetch(location.origin + '/?' + q, get ? { credentials: 'omit', cache: 'no-store' } : { method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ llave: yo.llave }, datos)) }); }
    catch (e) { throw new Error('No hay conexión. Revisa tu internet e inténtalo de nuevo.'); }
    let d = null; try { d = await r.json(); } catch (e) {}
    if (!r.ok || !d) throw new Error(d && typeof d.error === 'string' ? d.error : 'El Club no responde en este momento. Inténtalo en un rato.');
    return d;
  }
  async function cargarClub(mas) {
    const n = ++club.turno; club.p = mas ? club.p + 1 : 0; club.estado = mas ? 'mas' : 'carga'; club.q = query; club.cuando = Date.now(); const modo = yo.modo === 'libros' ? 'libros' : '';
    if (!mas) club.items = []; if (tab === 'club') render();
    try {
      const d = await pideClub('club', { get: { g: club.g, q: club.q, p: club.p, modo } });
      if (n !== club.turno) return;
      const ya = new Set(club.items.map(x => x.id));
      club.items = club.items.concat(d.items.filter(x => !ya.has(x.id))); club.mas = d.mas; if (!club.p && !club.q) club.generos = d.generos; club.estado = '';
    } catch (e) { if (n !== club.turno) return; club.estado = e.message; if (mas) club.p--; }
    if (tab === 'club') render();
  }
  async function cargarMias() { try { club.mias = (await pideClub('club/mias', {})).items; club.miasOk = true; if (tab === 'club') render(); } catch (e) {} }
  const cuandoFue = s => { const d = Math.floor((Date.now() / 1000 - s) / 86400); return d < 1 ? 'hoy' : d === 1 ? 'ayer' : d < 30 ? `hace ${d} días` : fmtDate(new Date(s * 1000).toISOString().slice(0, 10)); };
  const okPortada = u => deAqui(u) || (/^https:\/\/(books\.google\.com|covers\.openlibrary\.org)\//.test(u) || (String(u || '').startsWith(location.origin) && deAqui(u.slice(location.origin.length))) ? u : '');
  const portadaClub = x => coverHtml({ title: x.titulo, author: x.autora, cover: okPortada(x.portada) });
  const deQuien = (x, t) => `<div class="cl-q"><span class="cl-a" style="background:${CC[x.dibujo] || CC[0]}">${CA[x.dibujo] || CA[0]}</span><span><b>${esc(x.apodo)}</b> ${t}</span></div>`;
  const enTbr = x => db.books.some(b => llano(b.title) === llano(x.titulo) && (!x.autora || !b.author || llano(b.author) === llano(x.autora)));
  /* Reseñas largas: se cortan y se abren ahí mismo con «Ver más» */
  const largas = new Set();
  const textoLargo = (x, corto) => `<div class="cl-tx${corto && !largas.has(x.id) ? ' corto' : ''}"><p class="cl-x">${esc(x.resena)}</p>${verFr(x.frases)}</div>${corto ? `<button class="cl-mas" data-cl="leermas" data-id0="${x.id}" aria-expanded="${largas.has(x.id)}" ${largas.has(x.id) ? '' : 'hidden'}>${largas.has(x.id) ? 'Ver menos ▴' : 'Ver más ▾'}</button>` : ''}`;
  function medirClub() {
    document.querySelectorAll('.cl-tx.corto').forEach(c => { const p = c.firstElementChild, b = c.nextElementSibling; if (b && b.classList.contains('cl-mas')) b.hidden = !(p.scrollHeight > p.clientHeight + 3 || c.querySelectorAll('.fr').length > 1); });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(medirClub);
  window.addEventListener('resize', medirClub);
  function textoClub(x, corto) {
    if (x.adulto && !yo.adulto) return `<button class="cl-tapa" data-cl="adulto">🌶️ Reseña para mayores de 18<br><b>Tengo 18 o más, mostrar</b></button>`;
    if (x.spoiler && !abiertos.has(x.id)) return `<button class="cl-tapa" data-cl="spoiler" data-id0="${x.id}">🙈 Tiene spoilers<br><b>Toca para leerla</b></button>`;
    return textoLargo(x, corto) + verStk(x.stickers) + verGif(x.gif);
  }
  const botonLeer = x => { const ya = enTbr(x), n = (x.gestos || {}).leer || 0; return `<button class="cl-b leer" data-cl="leer" data-id0="${x.id}" ${ya ? 'disabled' : ''}>${ya ? '✓ En tu librero' : '🔖 Lo quiero leer'}${n ? ' · ' + n : ''}</button>`; };
  const botones = (x, leer) => `<div class="cl-r">${leer ? botonLeer(x) : ''}${[['amor', '💖', 'Me encantó'], ['llanto', '😭', 'Lloré']].map(([k, e, t]) => { const si = (yo.gestos[x.id] || []).includes(k); return `<button class="cl-b ${si ? 'on' : ''}" data-cl="gesto" data-g="${k}" data-id0="${x.id}" aria-pressed="${si}" aria-label="${t}">${e} ${(x.gestos || {})[k] || 0}</button>`; }).join('')}</div>`;
  const chipsG = x => x.generos.filter(g => CG[g]).map(g => `<span class="cl-g">${CG[g]}</span>`).join('');
  const miaDe = x => club.mias.some(m => m.id === x.id);
  function tarjetaClub(x) {
    return `<article class="cl">${deQuien(x, 'recomienda')}<div class="cl-f"><button class="cl-p" data-cl="libro" data-id0="${x.id}" aria-label="Ver ${esc(x.titulo)}">${portadaClub(x)}</button><div class="cl-c">
      <button class="cl-t serif" data-cl="libro" data-id0="${x.id}">${esc(x.titulo)}</button><p class="author">${esc(x.autora)}</p>${starsHtml(x.estrellas)}<div>${chipsG(x)}</div></div></div>${textoClub(x, true)}${botones(x, true)}${miaDe(x) ? `<div class="cl-r"><button class="cl-b" data-cl="tapa" data-id0="${x.id}">🖼 Cambiar portada</button><button class="cl-b" data-cl="editar" data-id0="${x.id}">✏️ Editar</button></div>` : ''}</article>`;
  }
  function viewClub() {
    if (club.vista === 'libro') return viewLibro();
    if (club.vista === 'mias') return viewMias();
    if (club.estado !== 'carga' && (club.q !== query || Date.now() - club.cuando > 12e4)) { clearTimeout(club.reloj); club.reloj = setTimeout(cargarClub, club.cuando ? 350 : 0); if (!club.cuando) cargarMias(); }
    const err = club.estado && !['carga', 'mas'].includes(club.estado) ? club.estado : '';
    const esperan = club.mias.filter(x => x.estado !== 'visible').length;
    main.innerHTML = `<div class="cl-n"><img src="../icons/icon-192.png" alt=""><div><b class="serif">El Club de Patito</b><span>Lecturas recomendadas por lectores como tú.</span></div></div>
      <div class="cl-acc"><button class="btn primary" data-cl="elegir">✨ Recomendar un libro</button>${club.mias.length ? `<button class="btn ghost" data-cl="mias">Mis reseñas${esperan ? ` · ${esperan} en revisión` : ''}</button>` : ''}</div>
      ${club.generos.length || club.g ? `<div class="chips"><button class="chip ${club.g ? '' : 'on'}" data-cl="genero" data-g="">Todo</button>${Object.keys(CG).filter(g => club.generos.includes(g) || g === club.g).map(g => `<button class="chip ${club.g === g ? 'on' : ''}" data-cl="genero" data-g="${g}">${CG[g]}</button>`).join('')}</div>` : ''}`
      + `<div class="seg cl-modo" role="group" aria-label="Cómo ver el Club"><button data-cl="modo" data-m="" class="${yo.modo === 'libros' ? '' : 'on'}" aria-pressed="${yo.modo !== 'libros'}">💬 Reseñas</button><button data-cl="modo" data-m="libros" class="${yo.modo === 'libros' ? 'on' : ''}" aria-pressed="${yo.modo === 'libros'}">🖼 Portadas</button></div>`
      + (yo.modo === 'libros' ? (club.items.length ? `<div class="cl-tapas">${club.items.map(x => `<button data-cl="libro" data-id0="${x.id}" aria-label="${esc(x.titulo)}, de ${esc(x.autora)}">${portadaClub(x)}</button>`).join('')}</div>` : '') : club.items.map(tarjetaClub).join(''))
      + (err ? `<div class="empty"><p>${esc(err)}</p><button class="btn ghost" data-cl="otra">Reintentar</button></div>`
        : club.estado || !club.cuando ? '<div class="empty"><p>Cargando recomendaciones…</p></div>'
        : !club.items.length ? empty('💬', club.q || club.g ? 'No hay recomendaciones con esa búsqueda.' : 'El Club recién comienza.<br>¡Sé la primera persona en recomendar un libro!')
        : club.mas ? '<button class="btn ghost" style="width:100%" data-cl="mas">Ver más reseñas</button>' : '')
      + '<p class="hint" style="text-align:center;margin-top:18px"><button class="link" data-cl="reglas">Reglas del Club</button></p>'; medirClub();
  }
  const volverClub = '<button class="link cl-v" data-cl="volver">‹ Volver al Club</button>';
  function viewLibro() {
    const L = club.libro, d = L.datos, x = L.x, tot = d ? Math.max(1, ...d.barras) : 1;
    main.innerHTML = volverClub + `<article class="cl"><div class="cl-f grande"><span class="cl-p">${portadaClub(x)}</span><div class="cl-c"><h2 class="cl-t serif">${esc(x.titulo)}</h2><p class="author">${esc(x.autora)}</p><div>${chipsG(x)}</div><div class="cl-r">${botonLeer(Object.assign({}, x, { gestos: {} }))}</div></div></div></article>`
      + (L.error ? `<div class="empty"><p>${esc(L.error)}</p></div>` : !d ? '<div class="empty"><p>Cargando reseñas…</p></div>' : !d.n ? '<div class="empty"><p>Este libro ya no tiene reseñas.</p></div>' : `<div class="cl cl-m"><div class="cl-pr"><b class="serif">${fmtRating(d.promedio)}</b><span class="stars">${starsText(Math.round(d.promedio * 2) / 2)}</span><small>${d.n} ${d.n === 1 ? 'lector' : 'lectores'}</small></div><div style="flex:1">${[5, 4, 3, 2, 1].map(s => `<div class="dist-row"><span class="s">${s} ★</span><div class="t"><div style="width:${d.barras[s - 1] / tot * 100}%"></div></div><span class="c">${d.barras[s - 1]}</span></div>`).join('')}</div></div>
      <h3 class="section-t">Lo que dicen los lectores</h3>${d.items.map(y => `<article class="cl">${deQuien(y, '· ' + cuandoFue(y.fecha))}${starsHtml(y.estrellas)}${textoClub(y)}<div class="cl-pie">${botones(y)}${miaDe(y) ? '' : `<button class="link" data-cl="reportar" data-id0="${y.id}">⚑ Reportar</button>`}</div></article>`).join('')}`);
  }
  function viewMias() {
    main.innerHTML = volverClub + '<h3 class="section-t">Mis reseñas en el Club</h3>' + (club.mias.map(x => `<article class="cl"><div class="cl-f"><span class="cl-p">${portadaClub(x)}</span><div class="cl-c"><p class="cl-t serif">${esc(x.titulo)}</p><p class="author">${esc(x.autora)}</p>${starsHtml(x.estrellas)}<div><span class="cl-g ${x.estado === 'visible' ? '' : 'esp'}">${x.estado === 'visible' ? '✓ Se ve en el Club' : '⏳ En revisión'}</span>${x.fotoEspera ? '<span class="cl-g esp">🖼 Portada nueva en revisión</span>' : ''}</div></div></div>${textoLargo(x, true)}${verStk(x.stickers)}${verGif(x.gif)}
      <div class="cl-r"><button class="cl-b" data-cl="editar" data-id0="${x.id}">✏️ Editar</button><button class="cl-b" data-cl="tapa" data-id0="${x.id}">🖼 Cambiar portada</button><button class="cl-b" data-cl="borrar" data-id0="${x.id}">🗑 Borrar del Club</button></div></article>`).join('') || '<div class="empty"><p>Aún no has recomendado libros.</p></div>')
      + '<p class="hint">Puedes editarlas o borrarlas solo desde este teléfono y navegador. Borrarlas del Club no toca tu librero.</p>'; medirClub();
  }
  const busca0 = id => [...club.items, ...((club.libro && club.libro.datos) || { items: [] }).items, ...club.mias].filter(x => x.id === id);
  function hoja(h) { viewing = editing = null; $('#sheet').innerHTML = '<div class="grip"></div>' + h; $('#sheet').scrollTop = 0; $('#sheetBg').classList.add('open'); $('#sheet').classList.add('open'); }
  const LAS_REGLAS = `<ul class="cl-l"><li>El Club es para personas de ${EDAD_CLUB} años o más.</li><li>Habla del libro con respeto. Puede no gustarte, sin atacar a nadie.</li><li>Avisa si cuentas partes importantes o si es para mayores de 18.</li><li>No pongas tu nombre completo, dirección, teléfono ni enlaces.</li><li>Escribe con tus palabras: no copies reseñas ajenas.</li></ul>
    <p class="hint">Patito revisa cada reseña antes de mostrarla. Se guardan en patitolector.cl tu reseña, tus estrellas, tu apodo y los datos del libro. El resto de tu librero no se comparte con nadie. Puedes borrar tu reseña cuando quieras.</p>`;
  const verReglas = () => hoja(`<h2 class="serif">Reglas del Club</h2>${LAS_REGLAS}<div class="actions"><button class="btn primary" data-act="cancel">Entendido</button></div>`);
  function elegirLibro() {
    const l = db.books.filter(b => b.status === 'read').sort((a, b) => !!b.review - !!a.review || (b.finished || '').localeCompare(a.finished || ''));
    if (!l.length) return aviso('Primero agrega un libro leído', 'Toca <b>+</b> en Leídos para agregarlo. Después podrás recomendarlo aquí.');
    hoja(`<h2 class="serif">¿Cuál recomiendas?</h2><input class="in" id="clBusca" type="search" placeholder="Buscar en tus leídos" autocomplete="off"><div class="cl-li">${l.map(b => `<button class="hit" data-cl="recomendar" data-b="${esc(b.id)}" data-t="${esc(llano(b.title + ' ' + b.author))}"><span class="hit-c">${b.cover ? `<img src="${esc(b.cover)}" alt="" loading="lazy" onerror="this.remove()">` : ''}<i>${esc(b.title.slice(0, 1))}</i></span><span class="hit-t"><b>${esc(b.title)}</b><small>${esc(b.author)}${b.review ? ' · con reseña' : ''}</small></span></button>`).join('')}</div>`);
  }
  let borrador = null;
  const TAGS = [['dark', /dark/], ['romance', /romance|romantic|spicy|smut/], ['fantasia', /fantas|romantasy|magia/], ['juvenil', /juvenil|young adult|ya\b/], ['thriller', /thriller|misterio|mystery|crimen|suspenso/], ['terror', /terror|horror|gotic|gothic|vampir/], ['ficcion', /ciencia ficcion|science fiction|sci ?fi|distop/], ['clasicos', /clasic|classic/], ['historia', /histor/], ['crecimiento', /autoayuda|self ?help|negocio|crecimiento/], ['comic', /manga|comic|grafic|graphic/]];
  function borradorDe(b) {
    const tg = (b.tags || []).map(t => llano(String(t).replace(/([a-z])([A-Z])/g, '$1 $2'))).join(' | ');
    const m = miaEn(b.title);
    const d = m ? { titulo: m.titulo, autora: m.autora, portada: m.portada, estrellas: m.estrellas, resena: m.resena, generos: m.generos.slice(), spoiler: m.spoiler, adulto: m.adulto, stickers: okStk(m.stickers), gifVer: m.gif, ya: true }
      : { titulo: b.title, autora: b.author || '', portada: okPortada(b.cover) , estrellas: b.rating || 0, resena: b.review || '', generos: TAGS.filter(t => t[1].test(tg)).map(t => t[0]).slice(0, 3), spoiler: false, adulto: false, stickers: okStk(b.stickers), gifVer: b.gif };
    const s = db.books.find(x => b.id ? x.id === b.id : llano(x.title) === llano(b.title)); d.frases = okFr(b.frases && b.frases.length ? b.frases : s && s.frases || m && m.frases); d.conFr = !m || !!okFr(m.frases).length || !d.frases.length;
    d.ver = b.cover; d.b = b.id || (s && s.id); d.foto = !!b.pf || (esFoto(b) && !!b.id && !!yo.fotos); return d;
  }
  function recomendar(b) { borrador = borradorDe(b); hojaRecomendar(); }
  function leerHoja() { const v = id => $(id) ? $(id).value : ''; if (!borrador || !$('#clRes')) return; borrador.resena = v('#clRes'); leerFr(borrador); leerCampos(borrador); borrador.stkAbierto = !!($('#clStk') && $('#clStk').open); if ($('#clFoto')) borrador.foto = $('#clFoto').checked; }
  function hojaRecomendar(err) {
    const d = borrador, y = $('#sheet').scrollTop;
    hoja(`<h2 class="serif">${d.ya ? 'Editar mi reseña' : 'Recomendar a otros lectores'}</h2>
      <div class="cl" style="box-shadow:none"><div class="cl-f"><span class="cl-p chica">${coverHtml({ title: d.titulo, author: d.autora, cover: d.ver || okPortada(d.portada) })}</span><div class="cl-c"><p class="cl-t serif">${esc(d.titulo)}</p><p class="author">${esc(d.autora)}</p><div class="cl-e" role="group" aria-label="Estrellas">${[1, 2, 3, 4, 5].map(i => `<button data-cl="estrella" data-n="${i}" aria-label="${i} de 5" class="${d.estrellas >= i ? 'on' : d.estrellas > i - 1 ? 'media' : ''}">★</button>`).join('')}</div></div></div></div>
      <label class="f" for="clRes">Tu reseña</label><textarea class="in serif" id="clRes" style="min-height:110px" placeholder="¿Por qué lo recomiendas?">${esc(d.resena)}</textarea>
      ${cajaFr(d)}<div id="clStkC">${cajaStk(d.stickers, d.stkAbierto)}</div>${camposClub(Object.assign(d, { cajaFoto: /^data:/.test(d.ver || '') && d.b ? cajaFoto('clFoto', d.foto) : '' }))}
      <p class="cl-err" role="alert">${err ? esc(err) : ''}</p>
      <div class="actions"><button class="btn ghost" data-act="cancel">Cancelar</button><button class="btn primary" data-cl="enviar">Enviar al Club</button></div>`);
    $('#sheet').scrollTop = err ? 1e6 : y;
  }
  async function enviarClub(bt) {
    leerHoja(); if (sumaFr(borrador)) $('#frC').outerHTML = cajaFr(borrador); const d = borrador, falta = t => { const e = $('.cl-err'); e.textContent = t; e.scrollIntoView({ block: 'nearest' }); };
    const que = faltaClub(d); if (que) return falta(que);
    bt.disabled = true; bt.textContent = 'Enviando…';
    try {
      const { ok } = await mandarAlClub(d); if (borrador === d) borrador = null;
      club.vista = 'muro'; if (tab === 'club') render();
      aviso('¡Gracias por recomendar! 🐥', 'Patito revisará tu reseña y después aparecerá en el Club. Puedes ver cómo va en <b>Mis reseñas</b>.' + (ok ? '' : '<br><br>Tu teléfono no tiene espacio, así que podrías no poder editarla después.'));
    } catch (e) { if (borrador === d && $('#clRes')) hojaRecomendar(e.message); else toast(e.message); }
  }
  async function gestoClub(id, k, si) {
    const xs = busca0(id), l = new Set(yo.gestos[id] || []), pon = (s, n) => { s ? l.add(k) : l.delete(k); if (l.size) yo.gestos[id] = [...l]; else delete yo.gestos[id]; guardaYo(); xs.forEach(x => { if (Array.isArray(x.gestos) || !x.gestos) x.gestos = {}; x.gestos[k] = Math.max(0, n(x.gestos[k] || 0)); }); if (tab === 'club') render(); };
    if (l.has(k) === si) return;
    pon(si, v => v + (si ? 1 : -1));
    try { const d = await pideClub('club/gesto', { id, tipo: k, si }); pon(si, () => d.n); } catch (e) { pon(!si, v => v + (si ? -1 : 1)); toast(e.message); }
  }
  document.addEventListener('input', ev => { if (ev.target.id === 'clBusca') { const q = llano(ev.target.value); document.querySelectorAll('.cl-li .hit').forEach(h => { h.style.display = h.dataset.t.includes(q) ? '' : 'none'; }); } });
  document.addEventListener('click', async ev => {
    const e = ev.target.closest('[data-cl]'); if (!e || e.disabled) return;
    const a = e.dataset.cl, id = +e.dataset.id0, x = id ? busca0(id)[0] : null, arriba = () => { render(); window.scrollTo(0, 0); };
    if (a === 'elegir') elegirLibro();
    else if (a === 'recomendar') { const b = db.books.find(y => y.id === e.dataset.b); if (b) recomendar(b); }
    else if (a === 'recomendar1' && viewing) recomendar(viewing);
    else if (a === 'reglas') verReglas();
    else if (a === 'otra') cargarClub(); else if (a === 'mas') cargarClub(true);
    else if (a === 'genero') { club.g = e.dataset.g; cargarClub(); }
    else if (a === 'mias') { club.vista = 'mias'; arriba(); cargarMias(); }
    else if (a === 'volver') { club.vista = 'muro'; club.libro = null; render(); window.scrollTo(0, club.y || 0); }
    else if (a === 'libro' && x) {
      club.y = window.scrollY; const L = club.libro = { x, datos: null }; club.vista = 'libro'; arriba();
      try { L.datos = await pideClub('club/libro', { get: { k: x.clave } }); } catch (err) { L.error = err.message; }
      if (tab === 'club' && club.libro === L) render();
    }
    else if (a === 'leermas') {
      const si = !largas.has(id), t = e.previousElementSibling; si ? largas.add(id) : largas.delete(id);
      t.classList.toggle('corto', !si); e.textContent = si ? 'Ver menos ▴' : 'Ver más ▾'; e.setAttribute('aria-expanded', si);
      if (!si) { const c = e.closest('.cl'); if (c.getBoundingClientRect().top < 0) c.scrollIntoView({ block: 'start' }); }
    }
    else if (a === 'tapa' && x) hojaTapa(x);
    else if (a === 'tapaBusca') buscaTapas();
    else if (a === 'tapaElige') eligeTapa({ portada: e.dataset.u }, e);
    else if (a === 'spoiler') { abiertos.add(id); render(); }
    else if (a === 'adulto') { yo.adulto = true; guardaYo(); render(); }
    else if (a === 'gesto') gestoClub(id, e.dataset.g, !(yo.gestos[id] || []).includes(e.dataset.g));
    else if (a === 'leer' && x) {
      if (enTbr(x)) return;
      db.books.push({ id: uid(), title: x.titulo, author: x.autora, pages: '', cover: okPortada(x.portada), cv: okPortada(x.portada) ? 1 : undefined, tags: x.generos.filter(g => CG[g] && g !== 'otros').map(g => CG[g].toLowerCase()), status: 'tbr', rating: 0, review: '', started: '', finished: '', priority: false, added: today() });
      try { save(); } catch (err) { db.books.pop(); return toast('No queda espacio en tu teléfono'); }
      toast('Añadido a tu TBR 🔖'); render(); gestoClub(id, 'leer', true);
    }
    else if (a === 'reportar') {
      if (!confirm('¿Reportar esta reseña? Patito la revisará.')) return;
      try { await pideClub('club/gesto', { id, tipo: 'reporte', si: true }); toast('Gracias, la revisaremos 🐥'); e.remove(); } catch (err) { toast(err.message); }
    }
    else if (a === 'editar' && x) recomendar({ title: x.titulo, author: x.autora, cover: x.portada });
    else if (a === 'borrar') {
      if (!confirm('¿Borrar esta reseña del Club? Tu librero no cambia.')) return;
      try { await pideClub('club/borrar', { id }); club.mias = club.mias.filter(y => y.id !== id); club.items = club.items.filter(y => y.id !== id); delete yo.gestos[id]; guardaYo(); render(); toast('Reseña borrada del Club'); } catch (err) { toast(err.message); }
    }
    else if (a === 'estrella') { leerHoja(); const n = +e.dataset.n; borrador.estrellas = borrador.estrellas === n ? n - .5 : n; hojaRecomendar(); }
    else if (a === 'gen') { const d = delClub(); if (enForm()) { leerCampos(d); d.tocado = true; } else leerHoja(); const g = e.dataset.g, l = d.generos; d.generos = l.includes(g) ? l.filter(y => y !== g) : l.length < 3 ? l.concat(g) : l; enForm() ? pintaClub() : hojaRecomendar(); }
    else if (a === 'dibujo') { if (enForm()) leerCampos(formClub); else leerHoja(); yo.dibujo = +e.dataset.n; guardaYo(); enForm() ? pintaClub() : hojaRecomendar(); }
    else if (a === 'stk') {
      const d = $('#clRes') ? borrador : editing, l = okStk(d.stickers), k = e.dataset.k;
      if (!l.includes(k) && l.length >= MAX_STK) return toast(`Puedes poner hasta ${MAX_STK} stickers`);
      d.stickers = l.includes(k) ? l.filter(y => y !== k) : l.concat(k); const alto = $('.stk-g')?.scrollTop || 0; pintaStk(d); const g = $('.stk-g'); if (g) g.scrollTop = alto;
    }
    else if (a === 'sinGif') { const d = delClub(); d.gif = ''; $('#clGif').outerHTML = cajaGif(d); }
    else if (a === 'modo') { yo.modo = e.dataset.m; guardaYo(); cargarClub(); }
    else if (a === 'enviar') enviarClub(e);
  });

