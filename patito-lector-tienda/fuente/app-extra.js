  /* ---------- Formato en que se leyó ---------- */
  const FORMATOS = { ebook: ['📱', 'Ebook'], dura: ['📕', 'Tapa dura'], blanda: ['📖', 'Tapa blanda'], especial: ['✨', 'Edición especial'] };
  const cajaFormato = e => `<label class="f">Formato</label><div class="cl-gs" id="fFormato" role="group" aria-label="Formato">${Object.keys(FORMATOS).map(k => `<button type="button" class="chip ${e.formato === k ? 'on' : ''}" data-formato="${k}" aria-pressed="${e.formato === k}">${FORMATOS[k].join(' ')}</button>`).join('')}</div>`;
  /* Lo que dicen Goodreads (Binding) y StoryGraph (Format) */
  function formatoDe(s) {
    if (FORMATOS[s]) return s; s = llano(s);
    if (/especial|special|collector|coleccionista|deluxe|limited|limitada/.test(s)) return 'especial';
    if (/kindle|ebook|e book|digital|epub|electronic/.test(s) && !/audio/.test(s)) return 'ebook';
    if (/hardcover|hardback|tapa dura|library binding/.test(s)) return 'dura';
    if (/paperback|softcover|tapa blanda|bolsillo|rustica/.test(s)) return 'blanda';
    return '';
  }
  $('#sheet').addEventListener('click', ev => {
    const b = ev.target.closest('[data-formato]'); if (!b || !editing) return;
    editing.formato = editing.formato === b.dataset.formato ? '' : b.dataset.formato;
    document.querySelectorAll('#fFormato button').forEach(x => { const si = x.dataset.formato === editing.formato; x.classList.toggle('on', si); x.setAttribute('aria-pressed', si); });
  });

  /* ---------- Stickers de Patito y GIF ---------- */
  const STK_G = {
    'Mi veredicto': { estrellas: '¡5 estrellas!', devorado: 'Devorado en un día', porchisme: 'Solo por el chisme', nadita: 'No entendí nada', mail: 'Pudo ser un mail', decepcion: 'Decepción total' },
    'Spicy y tropes': { calor: '¡Qué calor!', trama: 'Leo por la trama', chiles: '¡5 chiles!', cama: '¡Solo había una cama!', marcadas: 'Páginas marcadas', sonroje: '¡Me sonrojé!', fake: 'Fake dating', contodos: 'Con todos y con ella' },
    'Reacciones': { eshoy: '¡Es hoy, es hoy!', khe: '¿Khe?!', dinero: '¡Toma mi dinero!', sospechoso: 'Sospechoso…', cine: '¡Es cine!', texto: 'Mucho texto', ansiedad: 'Me dio ansiedad', fino: 'Fino señores', sedijo: 'Se tenía que decir y se dijo', sisoy: '¡Sí soy!', chisme: 'Cuenta el chisme', retiro: 'Procedo a retirarme', quede: 'Quedé…', bendicion: '¡Qué bendición!', nopuede: '¡No puede ser!', efe: 'F en el chat', todobien: 'Todo bien', estudioso: 'Modo estudioso' },
    'Lo que me hizo sentir': { leanlo: '¡Léanlo ya!', destruyo: 'Me destruyó', enamore: 'Me enamoré', favorito: 'Mi favorito', final: '¡Ese final!', tension: '¡Qué tensión!', trasnocho: 'Me trasnochó', saga: 'Quiero la saga', confort: 'Reconfortante', rabia: '¡Qué rabia!', spoiler: 'Sin spoilers', magia: '¡Pura magia!', nopresto: 'No lo presto', frase: '¡Esta frase!', aventura: '¡De aventura!' },
    'Leyendo': { leyendo: 'Modo lectura', feliz: 'Feliz leyendo', momento: 'Mi momento', unomas: 'Uno más y ya', proximas: 'Próximas lecturas', notas: 'Tomando notas', resena: 'Mi reseña', pistas: 'Buscando pistas', detalle: 'Cada detalle', playlist: 'Con playlist', sillon: 'No estoy para nadie', lluvia: 'Día de lluvia', invierno: 'Lectura de invierno', dormir: 'Leer y dormir', cinco: 'Cinco minutos más' }
  };
  /* Premios del bingo, uno por mes de enero a diciembre: no se muestran hasta ganarlos */
  const STK_P = { grumpy: 'Grumpy x sunshine', cae: 'Él cae primero', joyita: '¡Joyita!', cambio: 'Me cambió la vida', proximidad: 'Proximidad forzada', slow: 'Slow burn', mariposas: 'Mariposas en la panza', bueno: '¡Se puso bueno!', enemies: 'Enemies to lovers', gris: 'Mi moralmente gris', traicion: '¡La traición!', familia: 'Familia encontrada' };
  const STK = Object.assign({}, ...Object.values(STK_G), STK_P);
  const MAX_STK = 3, MAX_GIF = 3 * 1024 * 1024;
  const okStk = l => [...new Set(Array.isArray(l) ? l : [])].filter(k => typeof k === 'string' && Object.hasOwn(STK, k)).slice(0, MAX_STK);
  const deGif = u => { u = String(u || ''); if (u.startsWith(location.origin)) u = u.slice(location.origin.length); return /^\/[\w\/.-]*\/patito-gifs\/[a-f0-9]{32}\.gif$/.test(u) ? location.origin + u : ''; };
  const imgStk = k => `<img class="stk stk-${k}" src="stickers/${k}.webp" alt="${STK[k]}" width="260" height="260" loading="lazy">`;
  const verStk = l => { l = okStk(l); return l.length ? `<div class="stks">${l.map(imgStk).join('')}</div>` : ''; };
  const verGif = u => { u = deGif(u); return u ? `<img class="cl-gif" src="${esc(u)}" alt="GIF de la reseña" loading="lazy" onerror="this.remove()">` : ''; };
  const gruposStk = l => { const g = Object.keys(STK_P).filter(k => l.includes(k) || stkGanados().includes(k)); return (g.length ? [['🎁 Ganados en el bingo', Object.fromEntries(g.map(k => [k, 1]))]] : []).concat(Object.entries(STK_G)); };
  const cajaStk = (l, abierta) => { l = okStk(l); return `<details class="fold stk-c" id="clStk" ${abierta ? 'open' : ''}><summary>🐥 Agregar stickers${l.length ? ` · ${l.length} de ${MAX_STK}` : ''}</summary><div class="stk-g">${gruposStk(l).map(([g, d]) => `<p>${g}</p>`+Object.keys(d).map(k => `<button type="button" class="${l.includes(k) ? 'on' : ''}" data-cl="stk" data-k="${k}" aria-pressed="${l.includes(k)}">${imgStk(k)}</button>`).join('')).join('')}<p class="hint" style="font-weight:400">🎁 Hay un sticker sorpresa cada mes en el <b>Bingo lector</b>.</p></div></details>${verStk(l)}`; };
  /* d.gif: un GIF nuevo (data:), '' si se quitó, o nada si no cambió; d.gifVer: el que ya estaba en el Club */
  const cajaGif = d => { const u = d.gif !== undefined ? d.gif : deGif(d.gifVer); return `<div id="clGif">${u ? `<img class="cl-gif" src="${esc(u)}" alt="Tu GIF"><button type="button" class="link" data-cl="sinGif">Quitar GIF</button>` : '<label class="btn ghost file-btn gif-b">🎞️ Agregar un GIF<input type="file" id="clGifF" accept="image/gif"></label>'}</div>`; };
  const pintaStk = d => { const c = $('#clStkC'); if (c) c.innerHTML = cajaStk(d.stickers, $('#clStk') && $('#clStk').open); };

  /* ---------- Frases que me gustaron ----------
     b.frases = [{ t: texto, p: página }]; en el Club se muestran las 3 primeras */
  const MAX_FR = 40, FR_CLUB = 3, FR_LARGO = 400;
  const okFr = l => (Array.isArray(l) ? l : []).map(f => { f = typeof f === 'string' ? { t: f } : f || {}; const t = String(f.t || '').trim().slice(0, FR_LARGO), p = Math.round(numero(f.p)); return t ? (p > 0 && p < 1e5 ? { t, p } : { t }) : null; }).filter(Boolean).slice(0, MAX_FR);
  const sinComillas = t => t.trim().replace(/^[«“"']+|[»”"']+$/g, '').trim();
  const verFr = (l, quitar, id) => okFr(l).map((f, i) => `<blockquote class="fr serif"><span>«${esc(f.t)}»${f.p ? `<small>pág. ${f.p}</small>` : ''}</span>${quitar ? `<button type="button" data-fr="quitar" data-n="${i}" aria-label="Quitar esta frase">✕</button>` : id ? `<button type="button" data-ju="tarjeta" data-b="${esc(id)}" data-n="${i}" aria-label="Crear una tarjeta con esta frase">📤</button>` : ''}</blockquote>`).join('');
  const escribeFr = d => `<textarea class="in serif" id="frT" maxlength="${FR_LARGO}" placeholder="Escribe aquí una frase del libro" aria-label="Frase del libro">${esc(d.frT || '')}</textarea><div class="fr-m"><input class="in" id="frP" type="number" inputmode="numeric" min="1" max="99999" placeholder="Página" aria-label="Página, si quieres" value="${esc(d.frP || '')}"><button type="button" class="btn ghost" data-fr="mas">＋ Agregar frase</button></div>`;
  const cajaFr = d => `<div id="frC"><label class="f" for="frT">💬 Frases que me gustaron</label>${verFr(d.frases, true)}${okFr(d.frases).length < MAX_FR ? escribeFr(d) : ''}</div>`;
  const deFr = () => viewing || ($('#clRes') ? borrador : editing);
  function leerFr(d) { if (d && $('#frT')) { d.frT = $('#frT').value; d.frP = $('#frP').value; } }
  /* Suma la frase escrita, aunque no hayan tocado «Agregar» */
  function sumaFr(d) {
    leerFr(d); const t = sinComillas(d.frT || ''), p = d.frP; delete d.frT; delete d.frP;
    if (t && !okFr(d.frases).some(f => f.t === t)) d.frases = okFr(okFr(d.frases).concat({ t, p }));
    return !!t;
  }
  $('#sheet').addEventListener('click', ev => {
    const e = ev.target.closest('[data-fr]'), d = e && deFr(); if (!d) return;
    const pinta = () => { const c = $('#frC'); if (c) c.outerHTML = cajaFr(d); };
    if (e.dataset.fr === 'quitar') { leerFr(d); d.frases = okFr(d.frases).filter((f, i) => i !== +e.dataset.n); return pinta(); }
    if (e.dataset.fr === 'abrir') { e.outerHTML = `<div id="frC">${escribeFr({})}</div>`; return $('#frT').focus(); }
    if (!sinComillas($('#frT').value)) { $('#frT').focus(); return toast('Escribe primero la frase'); }
    if (viewing !== d) { sumaFr(d); return pinta(); }
    const antes = d.frases; sumaFr(d);
    try { save(); } catch (err) { d.frases = antes; if (!antes) delete d.frases; return toast('No queda espacio en tu teléfono'); }
    const y = $('#sheet').scrollTop; openDetail(d); $('#sheet').scrollTop = y; toast('Frase guardada 💬');
  });

  /* ---------- Publicar en el Club al guardar el libro ---------- */
  let formClub = { de: null };
  const enForm = () => !!$('#clForm');
  const delClub = () => enForm() ? formClub : borrador;
  const miaEn = t => club.mias.find(x => llano(x.titulo) === llano(t));
  function camposClub(d, breve) {
    const quien = `<label class="f" for="clApodo">Tu apodo</label><div class="cl-ap"><span class="cl-a" style="background:${CC[yo.dibujo]}">${CA[yo.dibujo]}</span><input class="in" id="clApodo" maxlength="20" value="${esc(yo.apodo)}" placeholder="Ej. LunaLectora" autocomplete="off"></div>
      <div class="cl-ds">${CA.map((a, i) => `<button type="button" class="cl-a ${i === yo.dibujo ? 'on' : ''}" style="background:${CC[i]}" data-cl="dibujo" data-n="${i}" aria-label="Dibujo ${i + 1}" aria-pressed="${i === yo.dibujo}">${a}</button>`).join('')}</div>`;
    return `${cajaGif(d)}<label class="f">Género <span style="font-weight:400">(hasta 3)</span></label><div class="cl-gs">${Object.keys(CG).map(g => `<button type="button" class="chip ${d.generos.includes(g) ? 'on' : ''}" data-cl="gen" data-g="${g}" aria-pressed="${d.generos.includes(g)}">${CG[g]}</button>`).join('')}</div>
      ${breve && yo.reglas && yo.apodo.length > 1 ? `<details class="fold" id="clQuien" style="margin-top:12px" ${d.quien ? 'open' : ''}><summary>Firmas como ${CA[yo.dibujo]} ${esc(yo.apodo)} · cambiar</summary>${quien}</details>` : quien}
      ${d.cajaFoto || ''}${(n => `<label class="cl-o"><span>💬 Mostrar mis frases<small>${n > FR_CLUB ? `Se ven las ${FR_CLUB} primeras.` : 'Las que agregues a este libro.'}</small></span><input type="checkbox" id="clFr" ${d.conFr === false ? '' : 'checked'}></label>`)(okFr((enForm() && editing ? editing : d).frases).length)}<label class="cl-o"><span>🙈 Tiene spoilers</span><input type="checkbox" id="clSp" ${d.spoiler ? 'checked' : ''}></label><label class="cl-o"><span>🌶️ Es para mayores de 18</span><input type="checkbox" id="cl18" ${d.adulto ? 'checked' : ''}></label>
      ${yo.reglas ? '' : `<details class="fold" style="margin-top:12px"><summary>Reglas del Club</summary>${LAS_REGLAS}</details><label class="cl-o"><span>Tengo ${EDAD_CLUB} años o más y acepto las reglas</span><input type="checkbox" id="clReg" ${d.reglas ? 'checked' : ''}></label>`}
      <p class="hint">Solo se comparte este libro. El resto de tu librero sigue siendo privado. Patito revisa cada reseña antes de mostrarla.</p>`;
  }
  function leerCampos(d) {
    if ($('#clApodo')) yo.apodo = $('#clApodo').value.trim();
    if ($('#clSp')) d.spoiler = $('#clSp').checked; if ($('#cl18')) d.adulto = $('#cl18').checked;
    if ($('#clReg')) d.reglas = $('#clReg').checked; if ($('#clQuien')) d.quien = $('#clQuien').open; if ($('#clFr')) d.conFr = $('#clFr').checked;
  }
  function faltaClub(d) {
    const r = d.resena.trim();
    return !d.estrellas ? 'Elige cuántas estrellas le das.' : r.length < 10 ? 'Cuéntanos un poquito más en tu reseña.' : r.length > 1500 ? `En el Club la reseña puede tener hasta 1500 letras y la tuya tiene ${r.length}. Acórtala un poco.` : yo.apodo.length < 2 ? 'Escribe un apodo.' : !yo.reglas && !d.reglas ? 'Para participar, acepta las reglas del Club.' : '';
  }
  function dentroClub() {
    const f = formClub, m = miaEn(editing.title);
    return `<label class="cl-o" style="border:0"><span><b>💬 ${m ? 'Actualizar también en el Club' : 'Publicar también en el Club'}</b><small>Tu reseña y tus estrellas, para otros lectores.</small></span><input type="checkbox" id="fClub" ${f.si ? 'checked' : ''}></label>${f.si ? camposClub(f, true) : ''}<p class="cl-err" role="alert"></p>`;
  }
  function cajaClub(e) {
    if (formClub.de !== e) formClub = { de: e, si: false, generos: [], spoiler: false, adulto: false };
    return `<div id="clStkC">${cajaStk(e.stickers)}</div>${e.status === 'read' ? `<div class="cl cl-form" id="clForm">${dentroClub()}</div>` : ''}`;
  }
  const pintaClub = () => { if (enForm() && editing) $('#clForm').innerHTML = dentroClub(); };
  async function abreClub(si) {
    const f = formClub, e = editing; collectForm(); leerCampos(f); f.si = si;
    const llena = () => { const d = borradorDe(e); Object.assign(f, { lleno: e.title, generos: d.generos, spoiler: d.spoiler, adulto: d.adulto, gifVer: d.gifVer, conFr: d.conFr }); };
    if (si && f.lleno !== e.title) llena();
    pintaClub();
    /* si ya participa, trae lo que tenía puesto en el Club para este libro */
    if (si && yo.reglas && !club.miasOk) { await cargarMias(); if (editing === e && formClub === f && f.si && miaEn(e.title) && !f.tocado) { leerCampos(f); llena(); pintaClub(); } }
  }
  /* Al guardar: false si falta algo, null si no se publica, o los datos listos para enviar */
  function revisaClub(e) {
    const f = formClub; if (!enForm() || f.de !== e || !f.si || e.status !== 'read') return null;
    leerCampos(f);
    const d = Object.assign(borradorDe(e), { estrellas: e.rating || 0, resena: e.review || '', generos: f.generos, spoiler: f.spoiler, adulto: f.adulto, reglas: f.reglas, stickers: okStk(e.stickers), gif: f.gif, foto: !!e.pf, frases: okFr(e.frases), conFr: f.conFr });
    const falta = faltaClub(d); if (!falta) return d;
    const er = $('#clForm .cl-err'); er.textContent = falta + ' O desmarca «Publicar también en el Club» para guardarlo solo en tu librero.'; er.scrollIntoView({ block: 'center' }); return false;
  }
  async function mandarAlClub(d) {
    const nueva = !yo.reglas;
    const r = await pideClub('club/enviar', { titulo: d.titulo, autora: d.autora, portada: d.portada, estrellas: d.estrellas, resena: d.resena.trim(), generos: d.generos, apodo: yo.apodo, dibujo: yo.dibujo, spoiler: d.spoiler, adulto: d.adulto, stickers: okStk(d.stickers), gif: d.gif, frases: d.conFr === false ? [] : okFr(d.frases).slice(0, FR_CLUB), reglas: true });
    yo.reglas = true; const ok = guardaYo(), suyo = db.books.find(b => b.id === d.b);
    if (suyo) {
      if (esFoto(suyo) && !!suyo.pf !== !!d.foto) { suyo.pf = !!d.foto; if (!d.foto && suyo.pc) { delete suyo.pc; dejarDeCompartir(suyo); } }
      /* lo escrito en el Club también queda en su librero, sin pisar lo que ya tenía */
      if (!suyo.review) suyo.review = d.resena.trim(); if (!suyo.rating) suyo.rating = d.estrellas;
      suyo.stickers = okStk(d.stickers); suyo.gif = deGif(r.gif); if (!suyo.gif) delete suyo.gif;
      suyo.frases = okFr(d.frases); if (!suyo.frases.length) delete suyo.frases;
      try { save(); } catch (e) {}
    }
    subirFotos(); club.cuando = 0; cargarMias(); if (tab === 'club' || suyo) render();
    return { nueva, ok };
  }
  async function publicarGuardado(d, id) {
    d.b = id;
    try {
      const { nueva } = await mandarAlClub(d);
      if (nueva && !$('#sheet').classList.contains('open')) aviso('¡Gracias por recomendar! 🐥', 'Tu libro quedó guardado. Patito revisará tu reseña y después aparecerá en el <b>Club</b>.'); else toast('Reseña enviada al Club 🐥');
    } catch (e) {
      if ($('#sheet').classList.contains('open')) return toast('Tu reseña no llegó al Club: ' + e.message);
      borrador = d; hojaRecomendar('Tu libro quedó guardado, pero la reseña no llegó al Club. ' + e.message);
    }
  }
  $('#sheet').addEventListener('change', async ev => {
    if (ev.target.id === 'fClub') return abreClub(ev.target.checked);
    if (['clSp', 'cl18', 'clFr'].includes(ev.target.id) && enForm()) formClub.tocado = true;
    if (ev.target.id !== 'clGifF' || !ev.target.files[0]) return;
    const f = ev.target.files[0], d = delClub(); ev.target.value = '';
    const n = new Uint8Array(await f.slice(0, 4).arrayBuffer());
    if (String.fromCharCode(...n) !== 'GIF8') return toast('Ese archivo no es un GIF');
    if (f.size > MAX_GIF) return toast('Ese GIF es muy pesado. Máximo 3 MB');
    const r = new FileReader(); r.onload = () => { d.gif = r.result.replace(/^data:[^;,]*/, 'data:image/gif'); if ($('#clGif') && delClub() === d) $('#clGif').outerHTML = cajaGif(d); }; r.onerror = () => toast('No pude leer ese GIF'); r.readAsDataURL(f);
  });

