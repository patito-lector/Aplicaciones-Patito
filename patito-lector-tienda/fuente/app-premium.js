  /* ---------- Patito Premium, aviso semanal de copia y anuncios de la tienda ---------- */
  const PASE = KEY + ':premium', TIENDA = KEY + ':tienda', SESIONES = '@lectura_sesiones_v1', SEMANA = 6048e5;
  const lee = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const pon = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const pase = Object.assign({ aparato: '', codigo: '', vence: 0, activo: false, aviso: true, visto: 0 }, lee(PASE, {}));
  if (!/^[a-f0-9]{48}$/.test(pase.aparato)) { pase.aparato = [...crypto.getRandomValues(new Uint8Array(24))].map(x => x.toString(16).padStart(2, '0')).join(''); pon(PASE, pase); }
  let tienda = lee(TIENDA, { cuando: 0, premium: null, anuncios: [], fuera: {} });
  const premium = () => !!pase.codigo && pase.activo && pase.vence * 1000 > Date.now();
  async function pidePase(ruta, datos) {
    let r, d = null;
    try { r = await fetch(location.origin + '/?rest_route=/patito-lector/v1/premium/' + ruta, { method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ codigo: pase.codigo, aparato: pase.aparato }, datos)) }); }
    catch (e) { throw new Error('No hay conexión. Revisa tu internet e inténtalo de nuevo.'); }
    try { d = await r.json(); } catch (e) {}
    if (r.ok && d) return d;
    if (d && d.fuera) { pase.activo = false; pase.codigo = ''; pon(PASE, pase); }
    throw new Error(d && typeof d.error === 'string' ? d.error : 'Patito Premium no responde en este momento. Inténtalo en un rato.');
  }
  function ponPase(d) { pase.codigo = d.codigo; pase.vence = d.vence; pase.activo = d.activo; pase.anulado = d.anulado; pase.visto = Date.now(); pon(PASE, pase); }

  /* ---- Objetivos ---- */
  const PER = { dia: ['Hoy', 'al día'], mes: ['Este mes', 'al mes'], ano: ['Este año', 'al año'] }, QUE = { pag: ['páginas', 'página'], min: ['minutos', 'minuto'], lib: ['libros', 'libro'] };
  const tope = (n, m) => Math.max(0, Math.min(m, Math.round(numero(n))));
  const objetivoOk = o => o && Object.hasOwn(PER, o.per) && Object.hasOwn(QUE, o.que) && !(o.per === 'dia' && o.que === 'lib') && tope(o.n, 1e6) > 0;
  const registroOk = x => x && /^[\w-]{1,40}$/.test(x.id || '') && /^\d{4}-\d\d-\d\d$/.test(x.d || '') && (tope(x.pag, 5000) || tope(x.min, 1440));
  const sesiones = () => { const l = lee(SESIONES, []); return (Array.isArray(l) ? l : []).filter(s => s && isFinite(s.date) && s.minutes > 0); };
  const diaDe = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  function avance(o) {
    const pre = today().slice(0, { dia: 10, mes: 7, ano: 4 }[o.per]), reg = (db.registro || []).filter(x => x.d.startsWith(pre)), suma = k => reg.reduce((a, x) => a + (x[k] || 0), 0);
    if (o.que === 'min') return suma('min') + sesiones().filter(s => diaDe(s.date).startsWith(pre)).reduce((a, s) => a + s.minutes, 0);
    const fin = db.books.filter(b => b.status === 'read' && (b.finished || '').startsWith(pre));
    if (o.que === 'lib') return fin.length;
    /* Por mes y por año, un libro terminado cuenta con todas sus páginas; se descuenta lo que ya se anotó para no sumarlo dos veces */
    return suma('pag') + (o.per === 'dia' ? 0 : fin.reduce((a, b) => a + Math.max(0, (+b.pages || 0) - (db.registro || []).filter(x => x.b === b.id).reduce((c, x) => c + (x.pag || 0), 0)), 0));
  }
  function cajaObjetivos() {
    const l = (db.objetivos || []).filter(objetivoOk);
    if (!l.length) return `<div class="card ob"><h3>🎯 Tus objetivos</h3><p class="hint" style="font-size:15px;margin:0 0 12px">Ponte metas de páginas, minutos o libros, por día, mes o año.</p><button class="btn primary" data-pr="objetivos">Elegir mis objetivos</button>${atajos()}</div>`;
    return `<div class="card ob"><div class="ob-t"><h3>🎯 Tus objetivos</h3><button class="link" data-pr="objetivos">Editar</button></div>${Object.keys(PER).map(p => { const x = l.filter(o => o.per === p); return x.length ? `<h4>${PER[p][0]}</h4>` + x.map(o => { const v = avance(o), ok = v >= o.n; return `<div class="ob-f${ok ? ' ok' : ''}"><span>${v.toLocaleString('es')} de ${o.n.toLocaleString('es')} ${QUE[o.que][o.n === 1 ? 1 : 0]}${ok ? ' · ¡Lo lograste! 🐥' : ''}</span><div class="bar"><div style="width:${Math.min(100, v / o.n * 100)}%"></div></div></div>`; }).join('') : ''; }).join('')}<button class="btn ghost" data-pr="anotar">📖 Anotar lo que leí</button>${atajos()}</div>`;
  }
  function hojaObjetivos() {
    const l = (db.objetivos || []).filter(objetivoOk);
    hoja(`<h2 class="serif">Tus objetivos</h2><p class="hint" style="font-size:15px">Hasta 3 por día, 3 por mes y 3 por año.</p>
      ${Object.keys(PER).map(p => l.filter(o => o.per === p).map(o => `<div class="ob-l"><span><b>${o.n.toLocaleString('es')}</b> ${QUE[o.que][o.n === 1 ? 1 : 0]} ${PER[p][1]}</span><button class="link" data-pr="quitarObj" data-k="${p}-${o.que}">Quitar</button></div>`).join('')).join('')}
      <label class="f" for="obN">Agregar o cambiar uno</label><div class="ob-n"><input class="in" id="obN" type="number" inputmode="numeric" min="1" max="1000000" placeholder="20"><select class="in" id="obQ" aria-label="Qué contar">${Object.keys(QUE).map(q => `<option value="${q}">${QUE[q][0]}</option>`).join('')}</select><select class="in" id="obP" aria-label="Cada cuánto">${Object.keys(PER).map(p => `<option value="${p}">${PER[p][1]}</option>`).join('')}</select></div>
      <p class="cl-err" id="obE" role="alert"></p>
      <p class="hint">Los minutos del Pomodoro se suman solos. Las páginas del día son las que anotas; por mes y por año también cuentan las de los libros que terminas.</p>
      <div class="actions"><button class="btn ghost" data-act="cancel">Cerrar</button><button class="btn primary" data-pr="ponerObj">Agregar</button></div>`);
  }
  function hojaAnotar() {
    const l = db.books.filter(b => b.status === 'reading').concat(db.books.filter(b => b.status === 'read' && b.finished).sort((a, b) => b.finished.localeCompare(a.finished)).slice(0, 5));
    const u = (db.registro || []).slice().sort((a, b) => b.d.localeCompare(a.d) || (b.t || 0) - (a.t || 0)).slice(0, 6), nom = x => (db.books.find(b => b.id === x.b) || {}).title || 'Otra lectura';
    hoja(`<h2 class="serif">¿Cuánto leíste?</h2><label class="f" for="anB">Libro</label><select class="in" id="anB">${l.map(b => `<option value="${esc(b.id)}">${esc(b.title)}</option>`).join('')}<option value="">Otra lectura</option></select>
      <div class="ob-n dos"><div><label class="f" for="anP">Páginas</label><input class="in" id="anP" type="number" inputmode="numeric" min="0" max="5000" placeholder="0"></div><div><label class="f" for="anM">Minutos</label><input class="in" id="anM" type="number" inputmode="numeric" min="0" max="1440" placeholder="0"></div></div>
      <label class="f" for="anD">Día</label><input class="in" id="anD" type="date" max="${today()}" value="${today()}"><p class="hint">Si usaste el Pomodoro, esos minutos ya están contados.</p><p class="cl-err" id="anE" role="alert"></p>
      <div class="actions"><button class="btn ghost" data-act="cancel">Cerrar</button><button class="btn primary" data-pr="guardarAnota">Guardar</button></div>
      ${u.length ? `<h3 class="section-t" style="margin-top:22px">Lo último que anotaste</h3>${u.map(x => `<div class="ob-l"><span><b>${esc(nom(x))}</b><br><small>${fmtDate(x.d)} · ${[x.pag ? x.pag + ' pág.' : '', x.min ? x.min + ' min' : ''].filter(Boolean).join(' · ')}</small></span><button class="link" data-pr="borrarAnota" data-k="${esc(x.id)}">Borrar</button></div>`).join('')}` : ''}`);
  }

  /* ---- Copia de seguridad: la guarda la persona; la app anota cuándo y avisa cada semana ---- */
  const COPIA = KEY + ':copia', diaLargo = t => new Date(t).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });
  const RINCON = '@patito_rincon_v1', MANZANAS = '@patito_manzanas_v1', okIds = l => (Array.isArray(l) ? l : []).filter(i => typeof i === 'string' && /^[a-z_]{2,20}$/.test(i)).slice(0, 200);
  const rinconCopia = () => { const r = lee(RINCON, null), m = lee(MANZANAS, null) || {}; return r || m.apples || m.fed ? { rincon: { tiene: okIds(r && r.tiene), puestos: okIds(r && r.puestos), manzanas: +m.apples || 0, comidas: +m.fed || 0 } } : {}; };
  const traeRincon = c => {
    if (!c || typeof c !== 'object') return; const r = lee(RINCON, null), m = lee(MANZANAS, null) || {}, mio = okIds(r && r.tiene), suyo = okIds(c.tiene);
    if (suyo.length) pon(RINCON, { tiene: [...new Set(mio.concat(suyo))], puestos: mio.length > 1 ? okIds(r.puestos) : okIds(c.puestos) });
    // las manzanas solo vuelven a un teléfono nuevo: así no se suman dos veces
    if (!m.apples && !m.fed && mio.length < 2) pon(MANZANAS, { apples: tope(c.manzanas, 1e5), fed: tope(c.comidas, 1e5) });
  };
  const paraCopia = () => Object.assign({}, db, sesiones().length ? { pomodoro: sesiones() } : {}, rinconCopia());
  const copiaHecha = () => { pon(COPIA, { cuando: Date.now(), libros: db.books.length }); if (tab !== 'club') render(); };
  const textoCopia = () => { const c = lee(COPIA, null); return c ? `Tu última copia es del ${diaLargo(c.cuando)}, con ${c.libros} libro${c.libros === 1 ? '' : 's'}.` : 'Todavía no has guardado ninguna copia desde este teléfono.'; };
  const tocaCopia = () => premium() && pase.aviso && db.books.length > 0 && pase.luego !== today() && Date.now() - (lee(COPIA, {}).cuando || 0) >= SEMANA;
  const cajaAviso = () => `<div class="card av" role="status"><b>💾 ${lee(COPIA, null) ? 'Toca renovar tu copia' : 'Guarda tu primera copia'}</b><p>${textoCopia()} Si cambias de teléfono o se borra el navegador, con ella recuperas todo.</p><div class="settings-row"><button class="btn primary" data-pr="copiar">Guardar copia</button><button class="btn ghost" data-pr="luego">Mañana</button></div></div>`;
  /* Objetivos, lecturas anotadas y Pomodoro que vienen en una copia: se suman sin repetir ni borrar lo que ya hay */
  function sumaExtras(d) {
    porTraer = null; if (!d || Array.isArray(d)) return;
    porTraer = { plan: d.plan && typeof d.plan === 'object' ? d.plan : {}, reg: new Set(), bingo: d.bingo && typeof d.bingo === 'object' ? d.bingo : {} };
    const me = Object.assign(okMed(d.medallas), okMed(db.medallas)); if (Object.keys(me).length) db.medallas = me;
    const l = (db.objetivos || []).slice(); (Array.isArray(d.objetivos) ? d.objetivos : []).filter(objetivoOk).forEach(o => { if (!l.some(x => x.per === o.per && x.que === o.que)) l.push({ per: o.per, que: o.que, n: tope(o.n, 1e6) }); }); if (l.length) db.objetivos = l;
    const r = (db.registro || []).slice(), ya = new Set(r.map(x => x.id)); (Array.isArray(d.registro) ? d.registro : []).filter(registroOk).forEach(x => { if (!ya.has(x.id)) { ya.add(x.id); porTraer.reg.add(x.id); r.push({ id: x.id, d: x.d, b: String(x.b || '').slice(0, 80), pag: tope(x.pag, 5000), min: tope(x.min, 1440), t: numero(x.t) }); } }); if (r.length) db.registro = r;
    const s = sesiones(), hay = new Set(s.map(x => String(x.id))), mas = (Array.isArray(d.pomodoro) ? d.pomodoro : []).filter(x => x && x.id && isFinite(x.date) && x.minutes > 0 && !hay.has(String(x.id))).map(x => ({ id: String(x.id).slice(0, 40), date: +x.date, minutes: tope(x.minutes, 600), book: String(x.book || '').slice(0, 200) }));
    traeRincon(d.rincon); if (mas.length) pon(SESIONES, s.concat(mas).sort((a, b) => b.date - a.date));
  }

  /* ---- Tarjeta en Ajustes ---- */
  const VENTAJAS = [['🎯', 'Hasta 3 objetivos por día, 3 por mes y 3 por año'], ['📅', 'Tu línea de tiempo, día por día'], ['📊', 'Estadísticas completas: rachas, horarios, autores y más'], ['🗓️', 'Plan de lectura para cada mes'], ['🍅', 'El Pomodoro unido a tu plan: mide el tiempo de cada libro'], ['🛋️', 'Más sonidos para leer y adornos especiales para el rincón de Patito'], ['💾', 'Un aviso cada semana para renovar tu copia de seguridad'], ['🎲', 'Cartones de bingo temáticos cada mes'], ['🧘', 'La app sin anuncios']];
  const APOYA = '<p class="pr-a serif">¿Te gustaría apoyar a Patito Lector? 💘</p>';
  function cajaPremium() {
    const v = tienda.premium, lista = `<ul class="pr-v">${VENTAJAS.map(([i, t]) => `<li><span aria-hidden="true">${i}</span>${t}</li>`).join('')}</ul>`, code = t => `<button class="link" data-pr="codigo">${t}</button>`;
    if (premium()) return `<div class="card pr"><h3>✨ Patito Premium</h3><p>Activo hasta el <b>${diaLargo(pase.vence * 1000)}</b>.</p>
      <label class="cl-o"><span>Avisarme cada semana para renovar mi copia<small>${textoCopia()}</small></span><input type="checkbox" id="prCopia" ${pase.aviso ? 'checked' : ''}></label>
      <button class="btn ghost" data-pr="copiar">Guardar una copia ahora</button><p style="margin:14px 0 0">${code('Sumar otro código')}</p></div>`;
    if (pase.codigo) return `<div class="card pr">${v ? APOYA : ''}<h3>✨ Patito Premium</h3><p>${pase.anulado ? 'Tu código fue anulado.' : `Tu pase terminó el ${diaLargo(pase.vence * 1000)}. Tus libros, objetivos y registros siguen guardados.`}</p>${v ? `<a class="btn primary" href="${esc(conOrigen(v.url, 'premium'))}" target="_blank" rel="noopener">Renovar · ${esc(v.precio)} por un año</a>` : ''}<p style="margin:14px 0 0">${code('Escribir un código nuevo')}</p></div>`;
    if (!v) return `<div class="card pr chico">${code('¿Tienes un código de Patito Premium?')}</div>`;
    return `<div class="card pr">${APOYA}<h3>✨ Patito Premium</h3>${lista}${v.frase ? `<p class="pr-f">${esc(v.frase)}</p>` : ''}<a class="btn primary" href="${esc(conOrigen(v.url, 'premium'))}" target="_blank" rel="noopener">Lo quiero · ${esc(v.precio)} por un año</a><p class="hint">Es un solo pago y no se renueva solo.</p><p style="margin:12px 0 0">${code('Ya tengo un código')}</p></div>`;
  }
  const hojaCodigo = () => { hoja(`<h2 class="serif">Tu código Premium</h2><p style="font-size:16px;line-height:1.45;margin:0 0 6px">Está en el correo de tu compra. ${premium() ? 'Si es uno nuevo, se suma un año al que ya tienes.' : ''}</p><label class="f" for="prC">Código</label><input class="in" id="prC" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="PATITO-XXXX-XXXX-XXXX"><p class="cl-err" id="prE" role="alert"></p><div class="actions"><button class="btn ghost" data-act="cancel">Cerrar</button><button class="btn primary" data-pr="activar">Activar</button></div>`); };
  const hojaLista = () => hoja(`<h2 class="serif">¡Premium activado! 🐥</h2><p style="font-size:16px;line-height:1.5">Ya puedes elegir tus objetivos en <b>Leídos</b>. En <b>Mi año</b> están tus días, tus cifras y tu plan del mes, y la app queda sin anuncios.</p><p style="font-size:16px;line-height:1.5">Cada semana te avisaré para que renueves la copia de tu librero. Se guarda como un archivo en tu teléfono, y solo tú la tienes.</p><div class="actions"><button class="btn ghost" data-act="cancel">Listo</button><button class="btn primary" data-pr="objetivos">Elegir objetivos</button></div>`);

  /* ---- Anuncios de la tienda ---- */
  const segura = u => { try { const x = new URL(u); return x.origin === location.origin || (x.protocol === 'https:' && /(^|\.)patitolector\.cl$/.test(x.hostname)); } catch (e) { return false; } };
  const conOrigen = (u, m) => { if (!segura(u)) return 'https://patitolector.cl/'; const x = new URL(u); x.searchParams.set('utm_source', 'app'); x.searchParams.set('utm_medium', m); x.searchParams.set('utm_campaign', 'app-lecturas'); return x.href; };
  const vuelta = Math.floor(Math.random() * 997);
  function anuncio(sitio, n) {
    const l = (tienda.anuncios || []).filter(x => x && segura(x.url) && /^https?:/.test(x.foto)); if (!l.length || (tienda.fuera || {})[sitio] === today()) return '';
    const x = l[(vuelta + n) % l.length];
    return `<aside class="an" aria-label="Anuncio de la tienda"><a href="${esc(conOrigen(x.url, 'anuncio'))}" target="_blank" rel="noopener"><img src="${esc(x.foto)}" alt="" width="84" height="84" loading="lazy" onerror="this.closest('.an').remove()"><span><small>Anuncio · Tienda de Patito</small><b>${esc(x.nombre)}</b><i>${esc(x.precio)}</i></span></a><button data-pr="cerrarAn" data-k="${sitio}" aria-label="Ocultar este anuncio por hoy">✕</button></aside>`;
  }
  function extras() {
    if (tab === 'more') { const c = main.querySelector('.card'); if (c) c.insertAdjacentHTML('afterend', cajaPremium()); }
    if (tab === 'stats' && premium()) pintaAno();
    juegos();
    if (query) return;
    if (['read', 'tbr', 'all', 'stats'].includes(tab) && tocaCopia()) main.insertAdjacentHTML('afterbegin', cajaAviso());
    if (tab === 'read' && !allYears && year === thisYear && premium()) { const g = main.querySelector('.goal'); if (g) g.insertAdjacentHTML('afterend', cajaObjetivos()); }
    if (premium()) return;
    if (tab === 'read') main.querySelector('.viewtoggle')?.insertAdjacentHTML('beforebegin', anuncio('leidos', 0));
    if (tab === 'tbr' && db.books.some(b => b.status === 'tbr')) main.insertAdjacentHTML('beforeend', anuncio('porleer', 1));
    if (tab === 'stats') main.insertAdjacentHTML('beforeend', anuncio('ano', 2));
    if (tab === 'club' && club.vista === 'muro') main.querySelectorAll('article.cl').forEach((e, i) => { if (i % 6 === 2) e.insertAdjacentHTML('afterend', anuncio('club', 3 + (i - 2) / 6)); });
  }
  async function traerTienda() {
    if (Date.now() - tienda.cuando < 36e5 || navigator.onLine === false) return;
    try { const r = await fetch(location.origin + '/?rest_route=/patito-lector/v1/tienda', { credentials: 'omit' }), d = await r.json(); if (!r.ok || !Array.isArray(d.anuncios)) return; tienda = { cuando: Date.now(), premium: d.premium, anuncios: d.anuncios, fuera: tienda.fuera || {} }; pon(TIENDA, tienda); if (!premium() && !$('#sheet').classList.contains('open') && (tab !== 'club' || club.items.length) && document.activeElement !== $('#pasteBox')) render(); } catch (e) {}
  }
  async function revisarPase() {
    if (!pase.codigo || navigator.onLine === false) return;
    if (Date.now() - pase.visto > 864e5) { const era = premium(); try { ponPase(await pidePase('estado')); } catch (e) {} if (era !== premium() || tab === 'more') render(); }
    else if (tocaCopia() && !main.querySelector('.av') && !$('#sheet').classList.contains('open') && tab !== 'club') render();
  }
  document.addEventListener('change', ev => {
    if (ev.target.id !== 'prCopia') return;
    pase.aviso = ev.target.checked; pon(PASE, pase); toast(pase.aviso ? 'Te avisaré cada semana 💾' : 'Aviso semanal apagado');
  });
  document.addEventListener('click', async ev => {
    const e = ev.target.closest('[data-pr]'); if (!e) return; const a = e.dataset.pr, k = e.dataset.k;
    if (a === 'objetivos') hojaObjetivos();
    else if (a === 'anotar') hojaAnotar();
    else if (a === 'codigo') { hojaCodigo(); $('#prC').focus(); }
    else if (a === 'ponerObj') {
      const o = { n: tope($('#obN').value, 1e6), que: $('#obQ').value, per: $('#obP').value }, l = (db.objetivos || []).filter(objetivoOk);
      if (!o.n) { $('#obE').textContent = 'Escribe un número.'; return; }
      if (o.per === 'dia' && o.que === 'lib') { $('#obE').textContent = 'Los libros se cuentan por mes o por año.'; return; }
      const ya = l.find(x => x.per === o.per && x.que === o.que); if (ya) ya.n = o.n; else l.push(o);
      db.objetivos = l; save(); render(); hojaObjetivos(); toast(ya ? 'Objetivo cambiado 🎯' : 'Objetivo agregado 🎯');
    }
    else if (a === 'quitarObj') { db.objetivos = (db.objetivos || []).filter(x => x.per + '-' + x.que !== k); save(); render(); hojaObjetivos(); }
    else if (a === 'guardarAnota') {
      const x = { id: uid(), d: $('#anD').value, b: $('#anB').value, pag: tope($('#anP').value, 5000), min: tope($('#anM').value, 1440), t: Date.now() };
      if (!x.pag && !x.min) { $('#anE').textContent = 'Escribe cuántas páginas o minutos leíste.'; return; }
      if (!registroOk(x) || x.d > today()) { $('#anE').textContent = 'Revisa el día.'; return; }
      const antes = (db.objetivos || []).filter(o => objetivoOk(o) && avance(o) < o.n); db.registro = (db.registro || []).concat(x);
      try { save(); } catch (err) { db.registro.pop(); $('#anE').textContent = 'No queda espacio en el navegador para guardarlo.'; return; }
      closeForm(); render(); toast(antes.some(o => avance(o) >= o.n) ? '¡Cumpliste un objetivo! 🎉' : 'Lectura anotada 📖');
    }
    else if (a === 'borrarAnota') { db.registro = (db.registro || []).filter(x => x.id !== k); save(); render(); hojaAnotar(); }
    else if (a === 'activar') {
      const c = $('#prC').value.trim(); if (!c) { $('#prE').textContent = 'Escribe tu código.'; return; }
      e.disabled = true; $('#prE').textContent = '';
      try { const sumo = premium(); ponPase(await pidePase('activar', { codigo: c, anterior: pase.codigo || undefined })); if (!premium()) { closeForm(); render(); aviso('Ese código ya terminó', 'Tus libros, objetivos y registros siguen guardados en tu teléfono.'); return; } render(); if (sumo) { closeForm(); toast('Listo, tu Premium se actualizó ✨'); } else hojaLista(); }
      catch (err) { const m = $('#prE'); if (m) { m.textContent = err.message; e.disabled = false; } }
    }
    else if (a === 'copiar') exportData();
    else if (a === 'luego') { pase.luego = today(); pon(PASE, pase); render(); }
    else if (a === 'cerrarAn') { tienda.fuera = Object.assign({}, tienda.fuera, { [k]: today() }); pon(TIENDA, tienda); document.querySelectorAll(`.an button[data-k="${k}"]`).forEach(b => b.closest('.an').remove()); }
  });
  setTimeout(() => { traerTienda(); revisarPase(); }, 1500);
/*ANO*/
  /* Al volver del Pomodoro, los objetivos muestran altiro los minutos nuevos */
  absorbe(); let vistas = localStorage.getItem(SESIONES);
  const alVolver = () => { const s = localStorage.getItem(SESIONES); const ab = absorbe(); if (!ab && s === vistas) return; vistas = s; if ((ab || premium()) && ['read', 'stats', 'tbr', 'all'].includes(tab) && !$('#sheet').classList.contains('open')) render(); };
  addEventListener('pageshow', alVolver); addEventListener('storage', ev => { if (ev.key === SESIONES || ev.key === PAGINAS || ev.key === EMPEZADOS) alVolver(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { alVolver(); traerTienda(); revisarPase(); } });
