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
        // si el libro ya tiene portada para todos, la foto no sale del teléfono
        if (!await buscarPortada({ title: b.title, author: b.author, cover: '', isbn: b.isbn })) await pideClub('portadas/subir', { titulo: b.title, autora: b.author || '', foto });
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
  const cajaFoto = (id, si) => `<label class="cl-o cl-foto"><span>📷 Compartir esta foto con otros lectores<small>Si el libro no tiene portada, Patito la revisa y se la pone a todos. Solo se envían la foto, el título y el autor.</small></span><input type="checkbox" id="${id}" ${si ? 'checked' : ''}></label>`;
  /* La primera vez que alguien sube una foto se le pregunta; después se recuerda su respuesta */
  function preguntaFoto(e) {
    if (yo.fotos === undefined) { yo.fotos = confirm('¿Quieres compartir esta portada con otros lectores?\n\nSi el libro no tiene imagen, Patito la revisa y aparece para todos. Solo se envían la foto, el título y el autor.'); guardaYo(); }
    e.pf = yo.fotos;
  }
  $('#sheet').addEventListener('change', ev => {
    if (ev.target.id === 'fCompartir' || ev.target.id === 'clFoto') { yo.fotos = ev.target.checked; guardaYo(); }
  });
  setTimeout(() => { traerFotos(); subirFotos(); }, 1500);

