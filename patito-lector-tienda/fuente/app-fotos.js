  /* ---------- Portadas compartidas ----------
     b.pf: quiere compartir su foto; b.pc: huella de la foto ya compartida */
  const deAqui = u => /^\/[\w\/.-]*\/patito-portadas\/[a-f0-9]{32}\.jpg$/.test(u || '') ? location.origin + u : '';
  const esFoto = b => /^data:image\//.test(b.cover || '');
  let subiendoFotos = false;
  async function subirFotos() {
    if (subiendoFotos || !navigator.onLine) return;
    subiendoFotos = true;
    try {
      for (const id of db.books.filter(b => b.pf && esFoto(b) && b.pc !== coverKey(b.cover)).map(b => b.id)) {
        const b = db.books.find(x => x.id === id); if (!b || !b.pf || !esFoto(b)) continue;
        const foto = b.cover;
        // si el libro ya tiene portada para todos, la foto no sale del teléfono, salvo que tenga una reseña suya en el Club
        if (yo.reglas && !club.miasOk) await cargarMias();
        if (miaEn(b.title) || !await buscarPortada({ title: b.title, author: b.author, cover: '', isbn: b.isbn })) await pideClub('portadas/subir', { titulo: b.title, autora: b.author || '', foto });
        const x = db.books.find(y => y.id === id); if (x) { x.pc = coverKey(foto); save(); }
      }
    } catch (e) { /* queda anotada y se intenta otra vez al abrir la app */ }
    subiendoFotos = false;
  }
  function dejarDeCompartir(b) { pideClub('portadas/quitar', { titulo: b.title, autora: b.author || '' }).catch(() => toast('No pude quitar la foto compartida. Revisa tu internet.')); }
  /* Libros sin imagen: pregunta si ya hay una aprobada */
  async function traerFotos() {
    const l = db.books.filter(b => b.title && (!b.cover || /\/patito-portadas\//.test(b.cover))).slice(0, 400).map(b => [b.id, b.title, b.author || '', b.cover || '']);
    if (!l.length || !navigator.onLine) return;
    try {
      const { urls } = await pideClub('portadas/nuevas', { llave: '', libros: l.map(x => [x[1], x[2]]) }); let n = 0;
      if (!urls || typeof urls !== 'object') return;
      l.forEach(([id, , , antes], i) => {
        const b = db.books.find(x => x.id === id), u = deAqui(urls[i]);
        if (!b || (b.cover || '') !== antes || u === antes) return;
        b.cover = u; if (u) { b.cv = 1; n++; } else delete b.cv;
        delete b.spine; delete b.spineOf; pintarPortada(b);
      });
      save(); if (n && readView === 'shelf' && tab === 'read') render();
    } catch (e) {}
  }
  /* ---------- Portadas que en realidad son el dibujo gris de Google ----------
     Las de verdad miden 300 de ancho; el dibujo siempre 128 x 184 */
  const esGris = i => /^https:\/\/books\.google\.com\/books\/content\?.*fife=w300/.test(i.src) && i.naturalWidth === 128 && i.naturalHeight === 184;
  let relojGris = 0;
  document.addEventListener('load', ev => {
    const i = ev.target; if (!i || i.tagName !== 'IMG' || !esGris(i)) return;
    const u = i.getAttribute('src'), op = i.closest('[data-cl="tapaElige"]');
    if (op) return op.remove();
    /* en el librero se vacía una sola vez y se busca de nuevo */
    const l = db.books.filter(b => b.cover === u && !b.gris);
    if (l.length) { l.forEach(b => { b.cover = ''; b.gris = 1; delete b.cv; delete b.spine; delete b.spineOf; pintarPortada(b); }); try { save(); } catch (e) {} clearTimeout(relojGris); relojGris = setTimeout(completarPortadas, 1200); }
    if (i.isConnected && i.onerror) i.onerror();
  }, true);

  /* ---------- Cambiar la portada de una reseña del Club ---------- */
  let tapa = null;
  function hojaTapa(x) {
    tapa = { x, n: 0 }; const b = db.books.find(y => llano(y.title) === llano(x.titulo)), otra = b && b.cover && okPortada(b.cover) !== okPortada(x.portada) && (esFoto(b) || okPortada(b.cover));
    hoja(`<h2 class="serif">Cambiar portada</h2><div class="cl" style="box-shadow:none"><div class="cl-f"><span class="cl-p chica">${portadaClub(x)}</span><div class="cl-c"><p class="cl-t serif">${esc(x.titulo)}</p><p class="author">${esc(x.autora)}</p></div></div></div>
      ${otra ? `<button class="tapa-m" data-tapa="mia"><img src="${esc(b.cover)}" alt=""><span><b>Usar la de mi librero</b><small>La portada que ya tienes guardada</small></span></button>` : ''}
      <label class="btn ghost file-btn" style="display:flex;justify-content:center;margin-bottom:10px">📷 Subir una foto<input type="file" id="tapaF" accept="image/*"></label>
      <p class="hint">Patito revisa las fotos antes de mostrarlas. Solo se envían la foto, el título y el autor.</p>
      <label class="f" for="tapaQ">O elige una de internet</label><div class="find-row"><input class="in" id="tapaQ" type="search" value="${esc(x.titulo.split(':')[0] + ' ' + x.autora.split(',')[0])}" enterkeyhint="search"><button class="btn primary" data-cl="tapaBusca" aria-label="Buscar">🔎</button></div>
      <div id="tapaR" class="cl-tapas" aria-live="polite" style="margin-top:12px"></div><p class="cl-err" role="alert"></p><div class="actions"><button class="btn ghost" data-act="cancel">Cancelar</button></div>`);
    buscaTapas();
  }
  async function buscaTapas() {
    const t = tapa, r = $('#tapaR'), q = $('#tapaQ') && $('#tapaQ').value.trim(); if (!t || !r || !q) return;
    const n = ++t.n, dice = m => { r.innerHTML = `<p class="hint" style="grid-column:1/-1">${m}</p>`; }; dice('Buscando portadas…');
    try {
      const l = [...new Set((await fromPatito(q)).map(b => b.cover).filter(Boolean))]; if (t !== tapa || n !== t.n || !$('#tapaR')) return;
      l.length ? r.innerHTML = l.map(u => `<button data-cl="tapaElige" data-u="${esc(u)}" aria-label="Usar esta portada"><img class="cover" src="${esc(u)}" alt="" onerror="this.parentNode.remove()"></button>`).join('') : dice('No encontré portadas. Prueba con otras palabras o sube una foto.');
    } catch (e) { if (t === tapa && n === t.n) dice('No pude buscar. Revisa tu internet e inténtalo de nuevo.'); }
  }
  async function mandaTapa(x, datos) {
    const d = await pideClub('club/portada', Object.assign({ id: x.id }, datos));
    if (d.portada) busca0(x.id).forEach(y => { y.portada = d.portada; }); club.cuando = 0; club.miasOk = false; await cargarMias(); return d;
  }
  async function eligeTapa(datos, bt) {
    const t = tapa, er = $('#sheet .cl-err'); if (!t || t.va) return; t.va = true; er.textContent = ''; if (bt) bt.classList.add('va');
    try {
      const d = await mandaTapa(t.x, datos); if (tapa === t) { tapa = null; closeForm(); }
      if (tab === 'club') render();
      d.espera ? aviso('¡Foto recibida! 🐥', 'Patito la revisará y después aparecerá en el Club. Tu reseña se sigue viendo igual mientras tanto.') : toast('Portada cambiada ✨');
    } catch (e) { t.va = false; if (bt) bt.classList.remove('va'); if (tapa === t && er.isConnected) { er.textContent = e.message; er.scrollIntoView({ block: 'nearest' }); } }
  }
  /* de otro sitio web: se copia como foto, si ese sitio lo permite */
  const comoDatos = async c => okPortada(c) && !deAqui(c.replace(location.origin, '')) ? { portada: c } : { foto: /^data:/.test(c) ? c : await toDataURL(c, 400) };
  $('#sheet').addEventListener('click', async ev => {
    if (!ev.target.closest('[data-tapa]') || !tapa) return;
    const b = db.books.find(y => llano(y.title) === llano(tapa.x.titulo)); if (!b) return;
    try { eligeTapa(await comoDatos(b.cover)); } catch (e) { toast('Esa portada no se puede copiar. Sube una foto.'); }
  });
  $('#sheet').addEventListener('keydown', ev => { if (ev.target.id === 'tapaQ' && ev.key === 'Enter') { ev.preventDefault(); buscaTapas(); } });
  $('#sheet').addEventListener('change', async ev => {
    if (ev.target.id !== 'tapaF' || !ev.target.files[0]) return; const f = ev.target.files[0]; ev.target.value = '';
    let foto; try { foto = await toDataURL(f, 400); } catch (e) { return toast('No pude leer esa imagen'); }
    eligeTapa({ foto });
  });
  /* Cambió la portada en su librero y tiene una reseña de ese libro en el Club: se ofrece cambiarla ahí también */
  async function tapaNueva(b) {
    if (!yo.reglas || !b.cover) return;
    if (!club.miasOk) await cargarMias();
    const m = miaEn(b.title); if (!m || okPortada(m.portada) === b.cover) return;
    if (!confirm('Tienes una reseña de este libro en el Club. ¿Cambiar también ahí la portada?' + (okPortada(b.cover) ? '' : '\n\nPatito revisa las fotos antes de mostrarlas.'))) return;
    let d; try { d = await comoDatos(b.cover); } catch (e) { return toast('Esa portada no se puede copiar al Club. Sube una foto.'); }
    try {
      const r = await mandaTapa(m, d); if (d.foto && b.pf) { b.pc = coverKey(b.cover); try { save(); } catch (e) {} }
      if (tab === 'club') render(); toast(r.espera ? 'Portada enviada. Patito la revisará 🐥' : 'Portada cambiada en el Club ✨');
    } catch (e) { toast(e.message); }
  }
  const cajaFoto = (id, si) => `<label class="cl-o cl-foto"><span>📷 Compartir esta foto con otros lectores<small>Si el libro no tiene portada, Patito la revisa y se la pone a todos. Solo se envían la foto, el título y el autor.</small></span><input type="checkbox" id="${id}" ${si ? 'checked' : ''}></label>`;
  /* La primera vez que alguien sube una foto se le pregunta; después se recuerda su respuesta */
  function preguntaFoto(e) {
    if (yo.fotos === undefined) { yo.fotos = confirm('¿Quieres compartir esta portada con otros lectores?\n\nSi el libro no tiene imagen, Patito la revisa y aparece para todos. Solo se envían la foto, el título y el autor.'); guardaYo(); }
    e.pf = yo.fotos;
  }
  $('#sheet').addEventListener('change', ev => {
    if (ev.target.id === 'fCompartir' || ev.target.id === 'clFoto') { yo.fotos = ev.target.checked; guardaYo(); }
  });
  /* Hasta la 1.14 el dibujo gris de Google contaba como portada y estas fotos no se enviaban: se revisan una vez más */
  if (!localStorage.getItem(KEY + ':fotos15')) { localStorage.setItem(KEY + ':fotos15', '1'); if (db.books.some(b => b.pf && b.pc)) { db.books.forEach(b => { if (b.pf) delete b.pc; }); try { save(); } catch (e) {} } }
  setTimeout(() => { traerFotos(); subirFotos(); }, 1500);

