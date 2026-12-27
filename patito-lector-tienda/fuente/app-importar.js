  /* Importa desde otras apps: copia de Patito Lector, biblioteca de Bookmory (.md), Goodreads, StoryGraph u otra lista (.csv) */
  $('#importFile').addEventListener('change', async ev => {
    const f = ev.target.files[0];
    if (!f) return;
    let buf;
    try { buf = await f.arrayBuffer(); } catch (e) { ev.target.value = ''; return aviso('No pude abrir el archivo', 'Descárgalo primero a tu teléfono y vuelve a elegirlo desde ahí.'); }
    ev.target.value = '';
    const n = new Uint8Array(buf.slice(0, 4));
    if (n[0] === 0x50 && n[1] === 0x4b) return aviso('Ese archivo viene comprimido', 'Es un .zip o un Excel (.xlsx), y aquí no se puede leer. Si es un Excel, guárdalo como <b>CSV</b>. Si es un .zip, ábrelo y elige el archivo que trae dentro.');
    let t;
    try { t = new TextDecoder(n[0] === 0xff && n[1] === 0xfe ? 'utf-16le' : 'utf-8', { fatal: true }).decode(buf); }
    catch (e) { t = new TextDecoder('windows-1252').decode(buf); }
    if (t.slice(0, 3000).includes('\u0000')) return aviso('Ese archivo no se puede leer aquí', 'Parece una copia interna de otra app. Busca en esa app la opción <b>Exportar</b> y elige <b>CSV</b>.');
    importText(t);
  });
  function aviso(titulo, texto) {
    viewing = editing = null;
    $('#sheet').innerHTML = `<div class="grip"></div><div class="detail" role="alert"><h2 class="serif" style="margin:6px 0 10px">${titulo}</h2>
      <div style="font-size:16px;line-height:1.45">${texto}</div><div class="actions"><button class="btn primary" data-act="cancel">Entendido</button></div></div>`;
    $('#sheet').scrollTop = 0; $('#sheetBg').classList.add('open'); $('#sheet').classList.add('open');
  }
  const llano = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const numero = s => { const n = parseFloat(String(s ?? '').replace(',', '.')); return isFinite(n) ? n : 0; };
  function fecha(s) {
    s = String(s ?? '').trim(); let m, a, b, c;
    if ((m = s.match(/^(\d{4})[-\/.](\d{1,2})(?:[-\/.](\d{1,2}))?/))) [a, b, c] = [+m[1], +m[2], +(m[3] || 1)];
    else if ((m = s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})/))) { [c, b, a] = [+m[1], +m[2], +m[3]]; if (b > 12) [b, c] = [c, b]; }
    else return '';
    return b >= 1 && b <= 12 && c >= 1 && c <= 31 ? `${a}-${String(b).padStart(2, '0')}-${String(c).padStart(2, '0')}` : '';
  }
  function estado(s) {
    s = llano(s);
    if (/give up|abandon|did not finish|dnf/.test(s)) return 'dnf';
    if (/pause|pausa/.test(s)) return 'paused';
    if (/to read|por leer|pendiente|tbr|want|quiero|wish/.test(s)) return 'tbr';
    if (/reading|leyendo|en curso/.test(s)) return 'reading';
    if (/^(read|done|finished|completed|leido|leidos|terminado|terminados)$/.test(s)) return 'read';
    return '';
  }
  function portada(isbn, enlace) {
    const g = /books\.google\.[^?]*\?(?:.*&)?id=([\w-]+)/.exec(enlace || '');
    if (g) return `https://books.google.com/books/content?id=${g[1]}&printsec=frontcover&img=1&zoom=1`;
    isbn = String(isbn || '').replace(/[^\dXx]/g, '');
    return isbn.length === 10 || isbn.length === 13 ? `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg?default=false` : '';
  }
  /* Deja solo lo que la app usa, con valores seguros */
  function limpio(b) {
    const st = STATUS_LABEL[b.status] ? b.status : estado(b.status) || (b.finished ? 'read' : 'tbr'), c = String(b.cover || '');
    const o = Object.assign({}, b, {
      id: /^[\w:.-]{1,80}$/.test(b.id || '') ? b.id : uid(), title: String(b.title).trim(), author: String(b.author || '').trim(), status: st,
      pages: Math.round(numero(b.pages)) || '', rating: Math.max(0, Math.min(5, numero(b.rating))), review: String(b.review || ''),
      tags: (Array.isArray(b.tags) ? b.tags : []).map(String), started: fecha(b.started), finished: fecha(b.finished), added: fecha(b.added) || today(),
      priority: !!b.priority, cover: /^(https:|data:image\/)/.test(c) || (/^portadas\//.test(c) && ((window.BOOKMORY || {}).books || []).length) ? c : ''
    });
    if (!/^#[0-9a-f]{6}$/i.test(o.spine || '')) { delete o.spine; delete o.spineOf; }
    if (/^data:/.test(o.spineOf || '')) o.spineOf = coverKey(o.spineOf);
    return o;
  }
  function deBookmory(t) {
    return t.split(/\n## \d+\. /).slice(1).map((b, i) => {
      const g = k => { const m = b.match(new RegExp('^- \\*\\*' + k + ':\\*\\* (.*)$', 'm')); const v = m ? m[1].trim() : ''; return /^(No indicado|None|nan)$/.test(v) ? '' : v; };
      const ls = b.split(/\n- \*\*Lectura #\d+\*\* — /).slice(1).map(x => {
        x = x.split(/\n### /)[0]; const h = x.split('\n')[0], f = k => ((h.match(new RegExp(k + ': ([^;]*?)(?:;|\\.$|$)')) || [])[1] || '').trim();
        const c = x.split('**Comentario personal:**\n')[1];
        return { st: f('Estado'), ini: f('inicio'), fin: f('término'), r: f('valoración'), com: c ? c.split('\n').map(l => l.replace(/^ {2}/, '')).join('\n').trim() : '' };
      });
      const u = ls[ls.length - 1], st = u ? estado(u.st) || 'reading' : 'tbr', ini = u ? fecha(u.ini) : '';
      return { id: 'bm-' + String(i + 1).padStart(3, '0'), source: 'bookmory', title: b.split('\n')[0].trim(), author: g('Autor/a'), pages: g('Páginas'), cover: portada(g('ISBN'), g('Enlace')),
        tags: g('Etiquetas').split(/\s+/).filter(x => x[0] === '#').map(x => x.slice(1)).slice(0, 5), status: st, started: ini,
        finished: st === 'read' || st === 'dnf' ? (u && fecha(u.fin)) || fecha(g('Fecha de última lectura terminada')) || ini : '',
        rating: st === 'read' ? numero(u.r) || numero(g('Última valoración')) : 0, review: ls.map(l => l.com).filter(Boolean).join('\n\n'), added: ini };
    });
  }
  function filasCsv(t) {
    const una = t.split(/\r?\n/, 1)[0], sep = [',', ';', '\t'].sort((a, b) => una.split(b).length - una.split(a).length)[0], fs = [];
    let f = [], c = '', q = false;
    for (let i = 0; i < t.length; i++) {
      const x = t[i];
      if (q) { if (x === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; }
      else if (x === '"' && (!c || c === '=')) { q = true; c = ''; }
      else if (x === sep) { f.push(c); c = ''; }
      else if (x === '\n') { f.push(c.replace(/\r$/, '')); fs.push(f); f = []; c = ''; }
      else c += x;
    }
    if (c || f.length) { f.push(c); fs.push(f); }
    return fs.filter(r => r.some(x => x.trim()));
  }
  function deCsv(t) {
    const fs = filasCsv(t), cab = (fs[0] || []).map(llano);
    const col = (...ns) => { for (const n of ns) { const i = cab.indexOf(n); if (i > -1) return i; } return -1; };
    const C = { title: col('title', 'titulo', 'book title', 'libro', 'nombre', 'book'), author: col('author', 'authors', 'autor', 'autora', 'autor a', 'autores'), isbn13: col('isbn13'), isbn: col('isbn', 'isbn uid', 'isbn 10', 'isbn 13'),
      rating: col('my rating', 'star rating', 'rating', 'valoracion', 'puntuacion', 'calificacion', 'nota', 'estrellas'), pages: col('number of pages', 'pages', 'page count', 'total pages', 'paginas', 'numero de paginas'),
      finished: col('date read', 'last date read', 'date finished', 'finished', 'finish date', 'end date', 'fecha de termino', 'fecha de lectura', 'fecha de fin', 'fecha fin', 'fin', 'terminado', 'termino', 'fecha'), started: col('date started', 'started', 'start date', 'fecha de inicio', 'fecha inicio', 'inicio'),
      added: col('date added', 'fecha agregado', 'fecha'), status: col('exclusive shelf', 'read status', 'status', 'reading status', 'estado', 'shelf'), review: col('my review', 'review', 'resena', 'comentario', 'comentarios', 'opinion', 'notes', 'notas'), tags: col('bookshelves', 'tags', 'etiquetas', 'generos', 'genero', 'genre'), cover: col('cover', 'cover url', 'portada', 'image') };
    if (C.title < 0) return null;
    return fs.slice(1).map(r => {
      const g = k => C[k] < 0 ? '' : (r[C[k]] || '').trim(), fin = fecha(g('finished')), nota = numero(g('rating'));
      const st = estado(g('status')) || (fin || nota ? 'read' : 'tbr');
      return { id: uid(), title: g('title'), author: g('author'), pages: g('pages'), cover: g('cover') || portada(g('isbn13').replace(/[="]/g, '') || g('isbn').replace(/[="]/g, '')), status: st, rating: nota, started: fecha(g('started')),
        finished: st === 'read' || st === 'dnf' ? fin : '', added: fecha(g('added')), review: g('review').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ''), tags: g('tags').split(/[,;]/).map(x => x.trim()).filter(x => x && !estado(x)).slice(0, 5) };
    });
  }
  function importText(text) {
    text = String(text || '').replace(/^\uFEFF/, '').trim();
    if (!text) return aviso('No hay nada para importar', 'El archivo está vacío, o todavía no pegaste tus datos.');
    let libros = null, metas = {};
    if (/^[\[{]/.test(text)) {
      try { const d = JSON.parse(text); libros = Array.isArray(d) ? d : d.books; metas = d.goals || {}; }
      catch (e) { return aviso('Los datos llegaron cortados', 'Falta una parte del final, algo que pasa al copiar textos muy largos en el teléfono. Usa <b>Importar</b> y elige el archivo completo.'); }
    } else if (/\n## \d+\. /.test('\n' + text)) libros = deBookmory('\n' + text.replace(/\r\n/g, '\n'));
    else libros = deCsv(text);
    libros = Array.isArray(libros) ? libros.filter(b => b && typeof b === 'object' && String(b.title ?? '').trim()).map(limpio) : [];
    if (!libros.length) return aviso('No encontré libros en ese archivo', 'Puedo leer la copia de Patito Lector (.json), tu biblioteca de Bookmory (.md) y listas <b>CSV</b> de Goodreads, StoryGraph u otra app, con una columna llamada «Título» o «Title».');
    const firma = b => llano(b.title) + '|' + llano(b.author), ids = new Set(db.books.map(b => b.id)), hay = new Set(db.books.map(firma)), antes = { books: db.books.slice(), goals: db.goals };
    const nuevos = libros.filter(b => { const k = firma(b); if (hay.has(k)) return false; hay.add(k); if (ids.has(b.id)) b.id = uid(); ids.add(b.id); return true; });
    const sanas = {}; Object.keys(metas).forEach(y => { if (/^\d{4}$/.test(y) && numero(metas[y]) > 0) sanas[y] = Math.round(numero(metas[y])); });
    db.books = db.books.concat(nuevos); db.goals = Object.assign(sanas, db.goals);
    let sinFotos = false;
    try { save(); } catch (e) {
      /* sin espacio en el teléfono: se guardan los libros sin las portadas incrustadas */
      nuevos.forEach(b => { if (/^data:/.test(b.cover)) { b.cover = ''; delete b.spine; delete b.spineOf; } }); sinFotos = true;
      try { save(); } catch (e2) { db.books = antes.books; db.goals = antes.goals; render(); return aviso('No queda espacio para guardar tus libros', 'Libera espacio en el navegador y vuelve a intentarlo. No se cambió nada de lo que ya tenías.'); }
    }
    const n = s => nuevos.filter(b => b.status === s).length, rep = libros.length - nuevos.length, plural = (x, a, b) => `<b>${x}</b> ${x === 1 ? a : b}`;
    if (nuevos.length) {
      tab = n('read') ? 'read' : n('reading') ? 'read' : 'tbr'; query = ''; $('#search').value = ''; allYears = n('read') > 0; tbrFilter = 'all';
    }
    render(); window.scrollTo(0, 0);
    const partes = [[n('read'), 'leído', 'leídos'], [n('reading'), 'en lectura', 'en lectura'], [n('tbr'), 'por leer', 'por leer'], [n('paused'), 'en pausa', 'en pausa'], [n('dnf'), 'abandonado', 'abandonados']].filter(p => p[0]).map(p => plural(...p));
    aviso(nuevos.length ? `¡Listo! ${nuevos.length} libro${nuevos.length === 1 ? '' : 's'} en tu librero 🐥` : 'Esos libros ya estaban', (nuevos.length ? partes.join(' · ') + (n('read') ? '<br><br>Los leídos están en <b>Leídos → Todos los años</b>.' : '') + (n('tbr') + n('paused') + n('dnf') ? '<br>Los demás están en <b>TBR</b>.' : '') : 'No agregué ninguno repetido.')
      + (nuevos.length && rep ? `<br><br>${plural(rep, 'ya estaba y no se repitió', 'ya estaban y no se repitieron')}.` : '') + (sinFotos ? '<br><br>Tu teléfono no tenía espacio para las portadas, así que los guardé sin ellas.' : ''));
  }
