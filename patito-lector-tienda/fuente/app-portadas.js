  /* ---------- Portadas automáticas ----------
     b.cv = 1: portada ya resuelta; b.cv = fecha: no se encontró ese día (se reintenta a la semana) */
  const adivinada = c => /^https:\/\/(covers\.openlibrary\.org\/b\/isbn\/|books\.google\.com\/books\/content\?id=[\w-]+&printsec=frontcover&img=1&zoom=1$)/.test(c || '');
  const faltaPortada = b => b.cv !== 1 && (!b.cover || adivinada(b.cover)) && !(b.cv && Date.now() - new Date(b.cv) < 6048e5);
  let buscando = false, hechas = 0, porHacer = 0;
  async function buscarPortada(b) {
    const g = (/^https:\/\/books\.google\.com\/.*[?&]id=([\w-]+)/.exec(b.cover) || [])[1] || '', i = b.isbn || (/\/isbn\/([\dXx]+)/.exec(b.cover) || [])[1] || '';
    const q = new URLSearchParams({ rest_route: '/patito-lector/v1/portada', t: b.title, a: b.author || '', i, g });
    const r = await fetch(location.origin + '/?' + q, { credentials: 'omit' });
    if (!r.ok) throw new Error('http ' + r.status);
    const u = (await r.json()).url;
    if (typeof u !== 'string') throw new Error('respuesta');
    return deAqui(u) || (/^https:\/\/(books\.google\.com|covers\.openlibrary\.org)\//.test(u) ? u : '');
  }
  function pintarPortada(b) {
    document.querySelectorAll('main [data-id]').forEach(x => {
      if (x.dataset.id !== b.id || x.classList.contains('spine')) return;
      const c = x.querySelector('.cover'); if (!c) return;
      const t = document.createElement('template'); t.innerHTML = coverHtml(b); c.replaceWith(t.content.firstElementChild);
    });
  }
  function avancePortadas() {
    const e = $('#portadas'); e.hidden = !buscando;
    e.textContent = `🐥 Buscando portadas… ${hechas} de ${porHacer}`;
  }
  async function completarPortadas() {
    if (buscando || !navigator.onLine) return;
    const vistos = new Set(); let fallas = 0, sinGuardar = 0;
    const sigue = () => db.books.find(b => !vistos.has(b.id) && faltaPortada(b));
    if (!sigue()) return;
    buscando = true; hechas = 0;
    const guardar = () => { sinGuardar = 0; try { save(); } catch (e) { fallas = 9; } };
    await Promise.all([0, 1, 2].map(async () => {
      let b;
      while (fallas < 6 && (b = sigue())) {
        vistos.add(b.id);
        porHacer = hechas + db.books.filter(x => !vistos.has(x.id) && faltaPortada(x)).length + 1; avancePortadas();
        const antes = b.cover, id = b.id;
        try {
          const u = await buscarPortada(b), x = db.books.find(y => y.id === id);
          fallas = 0;
          if (x && x.cover === antes) { x.cover = u; x.cv = u ? 1 : today(); delete x.spine; delete x.spineOf; pintarPortada(x); if (++sinGuardar >= 8) guardar(); }
        } catch (e) { fallas++; await new Promise(s => setTimeout(s, 1500)); }
        hechas++;
      }
    }));
    buscando = false; if (sinGuardar) guardar(); avancePortadas();
    if (readView === 'shelf' && tab === 'read') render();
  }
  window.addEventListener('online', completarPortadas);
  setTimeout(completarPortadas, 800);

  /* ---------- Buscar al agregar ---------- */
  async function fromPatito(q) {
    const d = await getJSON(location.origin + '/?' + new URLSearchParams({ rest_route: '/patito-lector/v1/buscar', q }));
    return (Array.isArray(d.books) ? d.books : []).filter(b => b && b.title).map(b => ({ title: String(b.title), author: String(b.author || ''), pages: numero(b.pages) || '', year: String(b.year || ''), lang: String(b.lang || ''),
      tags: [], isbn: String(b.isbn || '').replace(/[^\dXx]/g, ''), cover: /^https:\/\/(books\.google\.com|covers\.openlibrary\.org)\//.test(b.cover) ? b.cover : '' }));
  }
  function elegido(e) {
    const o = $('#fFound'); if (!o || !e.elegido) return;
    o.innerHTML = `<div class="hit" style="cursor:default"><span class="hit-c" style="width:64px;height:96px">${e.cover ? `<img src="${esc(e.cover)}" alt="Portada" onerror="this.remove()">` : ''}<i>${esc(e.title.slice(0, 1))}</i></span>
      <span class="hit-t"><small>Elegiste</small><b>${esc(e.title)}</b><small>${esc(e.author)}</small></span></div>`;
  }
  /* Muestra la portada en el formulario, y la cambia por una comprobada si la elegida no servía */
  async function portadaForm(e) {
    const p = () => { const c = $('#fCoverPrev'), u = $('#fCover'); if (c) c.innerHTML = coverThumb(e); if (u) u.value = /^data:/.test(e.cover) ? '' : e.cover; elegido(e); };
    if (!e.title || /^data:/.test(e.cover)) return;
    const antes = e.cover, n = e.busca = (e.busca || 0) + 1, clave = e.title + '|' + e.author;
    if (!antes && $('#fCoverPrev')) $('#fCoverPrev').innerHTML = '<span class="girar">🔎</span>';
    let u = '';
    try { u = await buscarPortada(e); } catch (err) { if (editing === e && e.busca === n) p(); return; }
    if (editing !== e || e.busca !== n || e.cover !== antes || clave !== e.title + '|' + e.author) return;
    if (u) { e.cover = u; e.cv = 1; }
    p();
  }
  $('#sheet').addEventListener('change', ev => {
    if (!editing || (ev.target.id !== 'fTitle' && ev.target.id !== 'fAuthor')) return;
    const e = editing, auto = !e.cover || e.auto; collectForm();
    if (!auto || e.id && e.cover) return;
    e.auto = true; e.cover = ''; delete e.cv; delete e.isbn; const u = $('#fCover'); if (u) u.value = '';
    portadaForm(e);
  });

  /* Aviso único al actualizar, para quienes ya tenían libros */
  if (!localStorage.getItem(KEY + ':aviso13')) {
    localStorage.setItem(KEY + ':aviso13', '1');
    if (db.books.length) setTimeout(() => { if (!editing && !viewing) aviso('Tu librero mejoró 🐥', 'En la nueva pestaña <b>Todos</b> ves tu biblioteca completa, y las portadas se agregan solas.<br><br><b>¿Te faltaban libros al importar?</b> Vuelve a importar el mismo archivo en <b>Ajustes → Importar</b>. Entran los que faltaban y no se repite ninguno.'); }, 600);
  }

  /* ---------- Todos mis libros ---------- */
  let filtroTodos = 'all';
  function viewAll() {
    const base = db.books.filter(matches), n = s => base.filter(b => b.status === s).length;
    if (filtroTodos !== 'all' && !n(filtroTodos)) filtroTodos = 'all';
    const list = base.filter(b => filtroTodos === 'all' || b.status === filtroTodos).sort((a, b) => a.title.localeCompare(b.title, 'es'));
    main.innerHTML = `<div class="sub" style="color:var(--muted);margin-bottom:10px">${query ? list.length + ' de ' : ''}${db.books.length} libro${db.books.length === 1 ? '' : 's'} en total, de la A a la Z</div>
      <div class="chips"><button class="chip ${filtroTodos === 'all' ? 'on' : ''}" data-fa="all">Todos ${base.length}</button>${['read', 'reading', 'tbr', 'paused', 'dnf'].filter(n).map(s => `<button class="chip ${filtroTodos === s ? 'on' : ''}" data-fa="${s}">${STATUS_LABEL[s]} ${n(s)}</button>`).join('')}</div>`
      + (list.length ? `<div class="grid">${list.map(tileHtml).join('')}</div>` : empty('📖', query ? 'Ningún libro coincide con la búsqueda.' : 'Aún no tienes libros.<br>Toca <b>+</b> para añadir uno, o tráelos desde <b>Ajustes → Importar</b>.'));
  }
  main.addEventListener('click', ev => { const f = ev.target.closest('[data-fa]'); if (f) { filtroTodos = f.dataset.fa; render(); } });

