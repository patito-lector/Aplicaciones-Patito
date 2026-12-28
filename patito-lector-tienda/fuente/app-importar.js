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
  const llano = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const numero = s => { const n = parseFloat(String(s ?? '').replace(',', '.')); return isFinite(n) ? n : 0; };
  function fecha(s) {
    s = String(s ?? '').trim(); let m, a, b, c;
    if ((m = s.match(/^(\d{4})[-\/.](\d{1,2})(?:[-\/.](\d{1,2}))?/))) [a, b, c] = [+m[1], +m[2], +(m[3] || 1)];
    else if ((m = s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})/))) { [c, b, a] = [+m[1], +m[2], +m[3]]; if (b > 12) [b, c] = [c, b]; }
    else return '';
    return b >= 1 && b <= 12 && c >= 1 && c <= 31 ? `${a}-${String(b).padStart(2, '0')}-${String(c).padStart(2, '0')}` : '';
  }
  const ESTANTE = /^(to read|want to read|currently reading|read|did not finish|dnf|tbr|leid[oa]s?|leyendo|por leer|pendientes?|quiero leer|abandonad[oa]s?|en pausa)$/;
  /* Entiende cómo llama cada app a sus estados. Si no reconoce la palabra devuelve '' y se le pregunta a la persona */
  function estado(s) {
    s = llano(s);
    if (/give up|gave up|abandon|did not finish|dnf|no lo termine|no termin|dropped|stopped|\bquit\b|dejad[oa]/.test(s)) return 'dnf';
    if (/paus|on hold|en espera|detenid/.test(s)) return 'paused';
    if (/sin terminar|por terminar/.test(s)) return 'reading';
    if (/to read|to be read|read next|(por|para|sin|no) leer|leer despues|pendiente|\btbr\b|want|quier|wish|desead|deseo|no leid|unread|not read|not started|sin empezar|sin comenzar|por empezar|plan to|planead|planned/.test(s)) return 'tbr';
    if (/\b(leid[oa]s?|finaliz\w+|terminad\w+|termine|complet[ao]s?|completad\w+|completed|acabad\w+|acabe|concluid\w+|finished|done|lidos?|gelesen|letto)\b|^((ya|already|re|have) )?read( |$)/.test(s)) return 'read';
    if (/reading|leyendo|en curso|en progreso|in progress|en lectura|empezad|comenzad|\blendo\b/.test(s)) return 'reading';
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
    const st = STATUS_LABEL[b.status] ? b.status : 'tbr', c = String(b.cover || '');
    const o = Object.assign({}, b, {
      id: /^[\w:.-]{1,80}$/.test(b.id || '') ? b.id : uid(), title: String(b.title).trim(), author: String(b.author || '').trim(), status: st,
      pages: Math.round(numero(b.pages)) || '', rating: Math.max(0, Math.min(5, numero(b.rating))), review: String(b.review || ''),
      tags: (Array.isArray(b.tags) ? b.tags : []).map(String), started: fecha(b.started), finished: fecha(b.finished), added: fecha(b.added) || today(),
      priority: !!b.priority, isbn: String(b.isbn || '').replace(/[^\dXx]/g, ''), cover: /^(https:|data:image\/)/.test(c) || (/^portadas\//.test(c) && ((window.BOOKMORY || {}).books || []).length) ? c : ''
    });
    if (o.cv !== 1 && !/^\d{4}-\d\d-\d\d$/.test(o.cv || '')) delete o.cv;
    if (!o.isbn) delete o.isbn;
    o.formato = formatoDe(b.formato || ''); if (!o.formato) delete o.formato;
    o.stickers = okStk(b.stickers); if (!o.stickers.length) delete o.stickers;
    o.frases = okFr(b.frases); if (!o.frases.length) delete o.frases;
    o.gif = deGif(b.gif); if (!o.gif) delete o.gif;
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
      const u = ls[ls.length - 1], fin = (u && fecha(u.fin)) || fecha(g('Fecha de última lectura terminada')), st = u ? estado(u.st) || (fin ? 'read' : u.st ? '' : 'reading') : fin || numero(g('Última valoración')) ? 'read' : estado(g('Estado')) || (g('Estado') ? '' : 'tbr'), ini = u ? fecha(u.ini) : '';
      return { id: 'bm-' + String(i + 1).padStart(3, '0'), source: 'bookmory', title: b.split('\n')[0].trim(), author: g('Autor/a'), pages: g('Páginas'), isbn: g('ISBN'), cover: portada(g('ISBN'), g('Enlace')),
        tags: g('Etiquetas').split(/\s+/).filter(x => x[0] === '#').map(x => x.slice(1)).slice(0, 5), status: st, dice: (u && u.st) || g('Estado'), started: ini,
        finished: st === 'read' || st === 'dnf' || !st ? fin || (st ? ini : '') : '',
        rating: st === 'read' || !st ? numero(u && u.r) || numero(g('Última valoración')) : 0, review: ls.map(l => l.com).filter(Boolean).join('\n\n'), added: ini };
    });
  }
  function filasCsv(t) {
    const una = t.split(/\r?\n/, 1)[0], sep = [',', ';', '\t'].sort((a, b) => una.split(b).length - una.split(a).length)[0], fs = [];
    let f = [], c = '', q = false;
    for (let i = 0; i < t.length; i++) {
      const x = t[i];
      if (q) { if (x === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else if (i + 1 >= t.length || t[i + 1] === sep || /[\r\n]/.test(t[i + 1])) q = false; else c += x; } else c += x; }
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
      added: col('date added', 'fecha agregado', 'fecha'), status: col('exclusive shelf', 'read status', 'status', 'reading status', 'estado', 'shelf'), review: col('my review', 'review', 'resena', 'comentario', 'comentarios', 'opinion', 'notes', 'notas'), tags: col('bookshelves', 'tags', 'etiquetas', 'generos', 'genero', 'genre'), formato: col('binding', 'format', 'formato', 'encuadernacion'), cover: col('cover', 'cover url', 'portada', 'image') };
    if (C.title < 0) return null;
    if (C.status < 0) C.status = cab.findIndex(h => /estado|status|estante|situacion|\bshelf\b/.test(h));
    C.si = col('leido', 'leida', 'read', 'terminado', 'finished', 'completado', 'finalizado'); C.veces = col('read count', 'times read', 'veces leido', 'lecturas'); C.avance = cab.findIndex(h => /progres|porcentaje|percent/.test(h));
    return fs.slice(1).map(r => {
      const g = k => C[k] < 0 ? '' : (r[C[k]] || '').trim(), fin = fecha(g('finished')), nota = numero(g('rating'));
      const si = llano(g('si')), siNo = /^(si|yes|true|verdadero|x|1|✓|✔)$/.test(si) || /^[✓✔☑✅]/.test(g('si')) ? 'read' : /^(no|false|falso|0)$/.test(si) ? 'tbr' : '';
      const st = estado(g('status')) || siNo || (fin || nota || g('review') || numero(g('veces')) > 0 || numero(g('avance')) >= 100 ? 'read' : '') || estado(g('tags').split(/[,;]/).find(x => ESTANTE.test(llano(x)))) || '';
      return { id: uid(), title: g('title'), author: g('author'), pages: g('pages'), isbn: g('isbn13').replace(/[="]/g, '') || g('isbn').replace(/[="]/g, ''), cover: g('cover') || portada(g('isbn13').replace(/[="]/g, '') || g('isbn').replace(/[="]/g, '')), status: st, dice: g('status'), formato: g('formato'), rating: nota, started: fecha(g('started')),
        finished: st === 'read' || st === 'dnf' || !st ? fin : '', added: fecha(g('added')), review: g('review').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ''), tags: g('tags').split(/[,;]/).map(x => x.trim()).filter(x => x && !ESTANTE.test(llano(x))).slice(0, 5) };
    });
  }
  function importText(text) {
    text = String(text || '').replace(/^\uFEFF/, '').trim();
    if (!text) return aviso('No hay nada para importar', 'El archivo está vacío, o todavía no pegaste tus datos.');
    let libros = null, metas = {};
    if (/^[\[{]/.test(text)) {
      try { const d = JSON.parse(text); libros = Array.isArray(d) ? d : d.books; metas = d.goals || {}; sumaExtras(d); }
      catch (e) { return aviso('Los datos llegaron cortados', 'Falta una parte del final, algo que pasa al copiar textos muy largos en el teléfono. Usa <b>Importar</b> y elige el archivo completo.'); }
    } else if (/\n## \d+\. /.test('\n' + text)) libros = deBookmory('\n' + text.replace(/\r\n/g, '\n'));
    else libros = deCsv(text);
    const filas = Array.isArray(libros) ? libros.length : 0;
    libros = filas ? libros.filter(b => b && typeof b === 'object' && String(b.title ?? '').trim()) : [];
    const sinTitulo = filas - libros.length;
    if (!libros.length) return aviso('No encontré libros en ese archivo', 'Puedo leer la copia de Patito Lector (.json), tu biblioteca de Bookmory (.md) y listas <b>CSV</b> de Goodreads, StoryGraph u otra app, con una columna llamada «Título» o «Title».');
    libros.forEach(b => { if (!STATUS_LABEL[b.status]) { b.dice = b.dice || (typeof b.status === 'string' ? b.status : ''); b.status = estado(b.status) || (b.finished || numero(b.rating) || b.review ? 'read' : ''); } });
    const dudas = new Map(); libros.filter(b => !b.status).forEach(b => { const k = String(b.dice || '').trim().slice(0, 40); dudas.set(k, (dudas.get(k) || 0) + 1); });
    if (!dudas.size) return guardarImportados(libros, metas, sinTitulo);
    /* Más de 8 palabras distintas: se responde una vez por todas */
    const gs = dudas.size > 8 ? [[null, [...dudas.values()].reduce((a, b) => a + b, 0)]] : [...dudas];
    viewing = editing = null;
    $('#sheet').innerHTML = `<div class="grip"></div><h2 class="serif">¿Ya leíste estos libros?</h2><p style="font-size:16px;line-height:1.45;margin:0 0 6px">Tu archivo no lo dice de una forma que Patito entienda. Elige cómo guardarlos.</p>
      ${gs.map(([k, n], i) => `<label class="f" for="duda${i}">${k ? `Los que dicen «${esc(k)}»` : 'Sin estado'} · ${n} libro${n === 1 ? '' : 's'}</label><select class="in" id="duda${i}"><option value="">Elige una opción</option>${['read', 'tbr', 'reading', 'paused', 'dnf'].map(s => `<option value="${s}">${{ read: 'Ya los leí', tbr: 'Quiero leerlos', reading: 'Los estoy leyendo', paused: 'En pausa', dnf: 'Los abandoné' }[s]}</option>`).join('')}</select>`).join('')}
      <p class="cl-err" role="alert"></p><div class="actions"><button class="btn ghost" data-act="cancel">Cancelar</button><button class="btn primary" id="dudasOk">Importar</button></div>`;
    $('#sheet').scrollTop = 0; $('#sheetBg').classList.add('open'); $('#sheet').classList.add('open');
    $('#dudasOk').onclick = () => {
      const v = gs.map((x, i) => $('#duda' + i).value);
      if (v.includes('')) { $('#sheet .cl-err').textContent = 'Falta elegir una opción.'; return; }
      libros.forEach(b => { if (!b.status) { const k = String(b.dice || '').trim().slice(0, 40), i = gs.findIndex(g => g[0] === k); b.status = v[i < 0 ? 0 : i]; if (b.status !== 'read' && b.status !== 'dnf') b.finished = ''; } });
      guardarImportados(libros, metas, sinTitulo);
    };
  }
  function guardarImportados(libros, metas, sinTitulo) {
    libros = libros.map(b => { const o = limpio(b); delete o.dice; return o; }); let corregidos = 0;
    /* Solo se salta lo que ya estaba guardado; dentro del archivo no se descarta nada */
    const firma = b => (llano(b.title) || b.title) + '|' + (llano(b.author) || b.author), ids = new Set(db.books.map(b => b.id)), hay = new Map(), puestas = [], cambio = {}, antes = JSON.stringify(db);
    db.books.forEach(b => { const k = firma(b); hay.set(k, (hay.get(k) || []).concat(b)); });
    const nuevos = libros.filter(b => {
      const ya = (hay.get(firma(b)) || []).shift(); if (ya) cambio[b.id] = ya.id;
      if (ya) { if (ya.status === 'tbr' && b.status !== 'tbr') { ya.status = b.status; corregidos++; } ['isbn', 'author', 'pages', 'started', 'finished', 'review', 'rating', 'formato', 'frases'].forEach(k => { if (!ya[k] && b[k]) ya[k] = b[k]; }); if ((!ya.cover || adivinada(ya.cover)) && b.cover && !adivinada(b.cover)) { puestas.push(ya); ya.cover = b.cover; if (b.cv) ya.cv = b.cv; } return false; }
      if (ids.has(b.id)) { const v = b.id; b.id = uid(); cambio[v] = b.id; } ids.add(b.id); return true;
    });
    const sanas = {}; Object.keys(metas).forEach(y => { if (/^\d{4}$/.test(y) && numero(metas[y]) > 0) sanas[y] = Math.round(numero(metas[y])); });
    db.books = db.books.concat(nuevos); db.goals = Object.assign(sanas, db.goals); cierraExtras(cambio);
    let sinFotos = false;
    try { save(); } catch (e) {
      /* sin espacio en el teléfono: se guardan los libros sin las portadas incrustadas */
      nuevos.concat(puestas).forEach(b => { if (/^data:/.test(b.cover)) { b.cover = ''; delete b.spine; delete b.spineOf; } }); sinFotos = true;
      try { save(); } catch (e2) { db = Object.assign({ goals: {} }, JSON.parse(antes)); render(); return aviso('No queda espacio para guardar tus libros', 'Libera espacio en el navegador y vuelve a intentarlo. No se cambió nada de lo que ya tenías.'); }
    }
    const n = s => nuevos.filter(b => b.status === s).length, rep = libros.length - nuevos.length, plural = (x, a, b) => `<b>${x}</b> ${x === 1 ? a : b}`;
    if (nuevos.length || corregidos) {
      tab = 'all'; filtroTodos = 'all'; query = ''; $('#search').value = ''; allYears = true; tbrFilter = 'all';
    }
    render(); window.scrollTo(0, 0);
    const partes = [[n('read'), 'leído', 'leídos'], [n('reading'), 'en lectura', 'en lectura'], [n('tbr'), 'por leer', 'por leer'], [n('paused'), 'en pausa', 'en pausa'], [n('dnf'), 'abandonado', 'abandonados']].filter(p => p[0]).map(p => plural(...p));
    aviso(nuevos.length ? `¡Listo! ${nuevos.length} libro${nuevos.length === 1 ? '' : 's'} agregado${nuevos.length === 1 ? '' : 's'} 🐥` : corregidos ? '¡Listo! Corregí tus libros 🐥' : 'Esos libros ya estaban',
      (nuevos.length ? partes.join(' · ') + '<br><br>' : 'No agregué ninguno repetido.<br><br>') + (corregidos ? `${plural(corregidos, 'que estaba en «Por leer» quedó', 'que estaban en «Por leer» quedaron')} con el estado que trae tu archivo.<br><br>` : '') + `Ahora tienes <b>${db.books.length}</b> en total. Los ves todos en <b>Todos</b>.`
      + (nuevos.length && rep ? `<br><br>${plural(rep, 'ya estaba y no se repitió', 'ya estaban y no se repitieron')}.` : '')
      + (sinTitulo ? `<br><br>${plural(sinTitulo, 'fila del archivo venía sin título, así que no entró', 'filas del archivo venían sin título, así que no entraron')}.` : '')
      + (sinFotos ? '<br><br>No había espacio para las portadas que traía el archivo; las busco de nuevo en internet.' : '')
      + (db.books.some(faltaPortada) ? '<br><br>Las portadas se van agregando solas en unos minutos. Deja la app abierta.' : ''));
    completarPortadas();
  }
