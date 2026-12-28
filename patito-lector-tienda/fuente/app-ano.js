  /* ---------- Premium: Días, Cifras y Plan, dentro de Mi año ---------- */
  const VISTAS = { resumen: 'Resumen', dias: 'Días', cifras: 'Cifras', plan: 'Plan' }, PAGINAS = KEY + ':paginas';
  let vistaAno = 'resumen', diasVer = 30, siempre = false, mesPlan = today().slice(0, 7);
  const mil = n => Math.round(n).toLocaleString('es'), horas = m => m < 60 ? `${mil(m)} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`;
  const nLib = n => `${mil(n)} libro${n === 1 ? '' : 's'}`, mover = (dia, n) => { const d = new Date(dia + 'T12:00:00'); d.setDate(d.getDate() + n); return diaDe(d); };

  /* Lo que deja el Pomodoro (páginas anotadas y libros que se empezaron) espera en su propia lista hasta que se abre Lecturas */
  const EMPEZADOS = KEY + ':empezados';
  function absorbe() {
    const l = lee(PAGINAS, []), em = lee(EMPEZADOS, []), hayP = Array.isArray(l) && l.length, hayE = Array.isArray(em) && em.length; if (!hayP && !hayE) return false;
    const antes = JSON.stringify(db), nuevos = [];
    if (hayP) { const r = (db.registro || []).slice(), ya = new Set(r.map(x => x.id)); l.filter(registroOk).forEach(x => { if (!ya.has(x.id)) { ya.add(x.id); r.push({ id: x.id, d: x.d, b: String(x.b || '').slice(0, 80), pag: tope(x.pag, 5000), min: 0, t: numero(x.t) }); } }); db.registro = r; }
    if (hayE) em.forEach(x => { const b = x && db.books.find(y => y.id === x.id); if (b && (b.status === 'tbr' || b.status === 'paused') && /^\d{4}-\d\d-\d\d$/.test(x.d || '')) { b.status = 'reading'; if (!b.started) b.started = x.d; nuevos.push(b.title); } });
    try { save(); } catch (e) { db = Object.assign({ goals: {} }, JSON.parse(antes)); return false; }
    localStorage.removeItem(PAGINAS); localStorage.removeItem(EMPEZADOS);
    if (nuevos.length) setTimeout(() => toast(nuevos.length === 1 ? `«${nuevos[0].slice(0, 40)}» pasó a Leyendo 📖` : `${nuevos.length} libros pasaron a Leyendo 📖`), 400);
    return true;
  }
  const tiempos = pre => { const T = new Map(); porDia().forEach((x, d) => { if (d.startsWith(pre)) x.lib.forEach((o, k) => { if (o.min) { const v = T.get(k) || [o.b ? o.b.title : o.nombre, 0]; v[1] += o.min; T.set(k, v); } }); }); return T; };

  /* ---- Qué pasó cada día: lo anotado, el Pomodoro y los libros que empiezan o terminan ---- */
  function porDia() {
    const D = new Map(), ids = new Map(db.books.map(b => [b.id, b])), tit = new Map();
    db.books.slice().sort((a, b) => (a.status === 'reading') - (b.status === 'reading')).forEach(b => tit.set(llano(b.title), b));
    const dia = d => { if (!D.has(d)) D.set(d, { lib: new Map(), hitos: [], pag: 0, min: 0 }); return D.get(d); };
    const suma = (d, b, nombre, pag, min) => { const x = dia(d), k = b ? b.id : 'p:' + llano(nombre), o = x.lib.get(k) || { b, nombre, pag: 0, min: 0 }; o.pag += pag; o.min += min; x.lib.set(k, o); x.pag += pag; x.min += min; };
    (db.registro || []).filter(registroOk).forEach(x => suma(x.d, ids.get(x.b), 'Otra lectura', x.pag || 0, x.min || 0));
    sesiones().forEach(s => { const n = String(s.book || ''), libre = !n || n === 'Sin título'; suma(diaDe(s.date), libre ? null : tit.get(llano(n)), libre ? 'Otra lectura' : n, 0, s.minutes); });
    const f = /^\d{4}-\d\d-\d\d$/;
    db.books.forEach(b => {
      if (f.test(b.started || '') && b.status !== 'tbr') dia(b.started).hitos.push(['🌱', 'Empezaste', b, '']);
      if (f.test(b.finished || '') && b.status === 'read') dia(b.finished).hitos.push(['🏁', 'Terminaste', b, b.rating ? ` · ${fmtRating(b.rating)} ★` : '']);
      if (f.test(b.finished || '') && b.status === 'dnf') dia(b.finished).hitos.push(['🕊️', 'Dejaste', b, '']);
    });
    return D;
  }
  const cuanto = (p, m) => [p ? `${mil(p)} pág.` : '', m ? horas(m) : ''].filter(Boolean).join(' · ');
  const nombreDia = d => d === today() ? 'Hoy' : d === mover(today(), -1) ? 'Ayer' : new Date(d + 'T12:00:00').toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, c => c.toUpperCase());
  const elLibro = b => `<button class="dia-b" data-pr="libro" data-k="${esc(b.id)}">${esc(b.title)}</button>`;
  function viewDias() {
    const D = porDia(), l = [...D.keys()].filter(d => d.startsWith(String(year)) && d <= today()).sort().reverse(), boton = '<button class="btn ghost ancho" data-pr="anotar">📖 Anotar lo que leí</button>';
    if (!l.length) return boton + empty('📅', `Aquí verás cada día de lectura de ${year}: páginas, minutos y los libros que empiezas y terminas.`);
    return boton + `<div class="card dias">${l.slice(0, diasVer).map(d => { const x = D.get(d); return `<section class="dia"><h4>${nombreDia(d)}${x.pag || x.min ? `<small>${cuanto(x.pag, x.min)}</small>` : ''}</h4>${x.hitos.map(([i, v, b, n]) => `<p><span aria-hidden="true">${i}</span><span>${v} ${elLibro(b)}${n}</span></p>`).join('')}${[...x.lib.values()].map(o => `<p><span aria-hidden="true">📖</span><span>${o.b ? elLibro(o.b) : `<b>${esc(o.nombre)}</b>`} · ${cuanto(o.pag, o.min)}</span></p>`).join('')}</section>`; }).join('')}</div>${l.length > diasVer ? '<button class="btn ghost ancho" data-pr="masDias">Ver más días</button>' : ''}`;
  }

  /* ---- Cifras ---- */
  function racha(D) {
    const l = [...D.keys()].filter(d => d <= today() && (D.get(d).lib.size || D.get(d).hitos.some(h => h[0] !== '🕊️'))).sort(), hay = new Set(l);
    let mejor = 0, va = 0, ant = ''; l.forEach(d => { va = ant && mover(ant, 1) === d ? va + 1 : 1; mejor = Math.max(mejor, va); ant = d; });
    let hoy = 0, d = hay.has(today()) ? today() : mover(today(), -1); while (hay.has(d)) { hoy++; d = mover(d, -1); }
    return [hoy, mejor];
  }
  const corto = v => !v ? '' : v < 1000 ? mil(v) : (v / 1000).toFixed(v < 9950 ? 1 : 0).replace('.', ',').replace(',0', '') + 'k';
  const columnas = (v, n, largos, u) => { const m = Math.max(1, ...v); return `<div class="gr" style="--n:${v.length}">${v.map((x, i) => `<div role="img" aria-label="${largos[i]}: ${mil(x)} ${u}" title="${largos[i]}: ${mil(x)} ${u}"><span>${corto(x)}</span><i style="height:${x / m * 100}%"></i><small>${n[i]}</small></div>`).join('')}</div>`; };
  const filas = (l, f) => { const m = Math.max(1, ...l.map(x => x[1])); return l.map(([n, v]) => `<div class="fi"><span>${esc(n)}</span><b>${f(v)}</b><div class="bar"><div style="width:${v / m * 100}%"></div></div></div>`).join(''); };
  const cuenta = (l, f) => { const c = new Map(); l.forEach(b => [].concat(f(b)).filter(Boolean).forEach(k => { const q = llano(k) || k, o = c.get(q) || [k, 0]; o[1]++; c.set(q, o); })); return [...c.values()].sort((a, b) => b[1] - a[1]); };
  function viewCifras() {
    const D = porDia(), [ra, mejor] = racha(D), pre = siempre ? '' : String(year), l = siempre ? db.books.filter(b => b.status === 'read') : readIn(year), dias = [...D].filter(([d, x]) => d.startsWith(pre) && d <= today() && x.lib.size);
    const min = dias.reduce((a, [, x]) => a + x.min, 0), pagD = dias.reduce((a, [, x]) => a + x.pag, 0), conMin = dias.filter(([, x]) => x.min).length, conPag = dias.filter(([, x]) => x.pag).length, S2 = sesiones().filter(s => diaDe(s.date).startsWith(pre));
    const caja = (t, h, n) => `<div class="card"><h3>${t}</h3>${h}${n ? `<p class="hint">${n}</p>` : ''}</div>`, dato = (n, t) => `<div class="stat"><div class="n${String(n).length > 6 ? ' larga' : ''}">${n}</div><div class="l">${t}</div></div>`;
    let h = `<div class="seg fino" role="group" aria-label="Período"><button class="${siempre ? '' : 'on'}" data-pr="periodo" data-k="ano" aria-pressed="${!siempre}">${year}</button><button class="${siempre ? 'on' : ''}" data-pr="periodo" data-k="todo" aria-pressed="${siempre}">Desde siempre</button></div>`;
    if (!l.length && !dias.length) return h + empty('📊', 'Cuando leas o termines un libro, aquí verás tus cifras.');
    h += `<div class="stats-grid">${dato(ra, ra === 1 ? 'día de racha' : 'días de racha 🔥')}${dato(mejor, 'tu mejor racha, en días')}${dato(dias.length, dias.length === 1 ? 'día con lectura anotada' : 'días con lectura anotada')}${dato(horas(min), 'leyendo, según lo anotado')}${conMin ? dato(horas(Math.round(min / conMin)), 'por día que lees') : ''}${conPag ? dato(mil(pagD / conPag), 'páginas por día anotado') : ''}</div>`;
    if (!siempre && year === thisYear) {
      const corte = today().slice(4), a = readIn(year - 1); if (a.length) { const antes = a.filter(b => b.finished.slice(4) <= corte).length, n = l.filter(b => b.finished <= today()).length, x = n - antes; h += caja('Comparado con ' + (year - 1), `<p style="margin:0;font-size:16px">A esta fecha llevabas ${nLib(antes)}. Ahora llevas <b>${nLib(n)}</b>${x > 0 ? `: ${mil(x)} más 🎉` : x < 0 ? `: ${mil(-x)} menos.` : ': vas igual.'}</p>`); }
    }
    if (siempre) { const y = cuenta(l, b => (b.finished || '').slice(0, 4)).sort((a, b) => b[0].localeCompare(a[0])); if (y.length) h += caja('Libros por año', filas(y, mil)); }
    else { const p = Array(12).fill(0); l.forEach(b => p[+b.finished.slice(5, 7) - 1] += +b.pages || 0); if (p.some(Boolean)) h += caja('Páginas por mes', columnas(p, MONTHS, MONTH_NAMES, 'páginas'), 'Cuenta las páginas de los libros que terminaste cada mes.'); }
    if (min) { const w = Array(7).fill(0); dias.forEach(([d, x]) => w[(new Date(d + 'T12:00:00').getDay() + 6) % 7] += x.min); h += caja('Minutos por día de la semana', columnas(w, ['L', 'M', 'M', 'J', 'V', 'S', 'D'], ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'], 'minutos')); }
    if (S2.length) { const f = [['Mañana · 6 a 12 h', 0], ['Tarde · 12 a 20 h', 0], ['Noche · 20 a 24 h', 0], ['Madrugada · 0 a 6 h', 0]]; S2.forEach(s => { const x = new Date(s.date).getHours(); f[x < 6 ? 3 : x < 12 ? 0 : x < 20 ? 1 : 2][1] += s.minutes; }); h += caja('A qué hora lees', filas(f, horas), 'Según la hora en que terminas cada Pomodoro.'); }
    const ti = [...tiempos(pre).values()].sort((a, b) => b[1] - a[1]).slice(0, 10); if (ti.length) h += caja('Tiempo por libro', filas(ti, horas), 'Suma el Pomodoro y los minutos que anotas.');
    const au = cuenta(l, b => b.author), ge = cuenta(l, b => b.tags || []), fo = cuenta(l, b => FORMATOS[b.formato] ? FORMATOS[b.formato][1] : ''), pg = l.filter(b => +b.pages > 0).sort((a, b) => a.pages - b.pages);
    if (au.length) h += caja('Autores', filas(au.slice(0, 10), nLib), au.length > 1 ? `Leíste a ${mil(au.length)} autores distintos.` : '');
    if (ge.length) h += caja('Etiquetas y géneros', filas(ge.slice(0, 10), nLib));
    if (fo.length) h += caja('Formatos', filas(fo, nLib), 'Solo los libros en los que elegiste formato.');
    if (pg.length) { h += caja('Largo de tus libros', filas([['Menos de 200 páginas', pg.filter(b => b.pages < 200).length], ['200 a 399', pg.filter(b => b.pages >= 200 && b.pages < 400).length], ['400 o más', pg.filter(b => b.pages >= 400).length]], nLib) + (pg.length > 1 ? `<p style="margin:12px 0 0">El más corto: <b>${esc(pg[0].title)}</b> (${mil(pg[0].pages)} pág.)<br>El más largo: <b>${esc(pg[pg.length - 1].title)}</b> (${mil(pg[pg.length - 1].pages)} pág.)</p>` : '')); }
    const du = l.filter(b => b.started && b.finished && b.finished >= b.started).map(b => [b, Math.round((new Date(b.finished) - new Date(b.started)) / 864e5) + 1]).sort((a, b) => a[1] - b[1]), nd = n => `${mil(n)} día${n === 1 ? '' : 's'}`;
    if (du.length) h += caja('Cuánto te dura un libro', `<p style="margin:0;font-size:16px">En promedio, <b>${nd(Math.max(1, Math.round(du.reduce((a, x) => a + x[1], 0) / du.length)))}</b>.${du.length > 1 ? `<br>El más rápido: <b>${esc(du[0][0].title)}</b> (${nd(du[0][1])})<br>El más lento: <b>${esc(du[du.length - 1][0].title)}</b> (${nd(du[du.length - 1][1])})` : ''}</p>`, 'Solo los libros con fecha de inicio y de término.');
    return h;
  }

  /* ---- Plan de lectura del mes ---- */
  const mesOk = m => /^\d{4}-(0[1-9]|1[0-2])$/.test(m), mesMas = (m, n) => { const d = new Date(+m.slice(0, 4), +m.slice(5) - 1 + n, 1, 12); return diaDe(d).slice(0, 7); };
  const nombreMes = m => MONTH_NAMES[+m.slice(5) - 1].toLowerCase(), delPlan = m => { const p = (db.plan || {})[m]; return (Array.isArray(p) ? p : []).map(id => db.books.find(b => b.id === id)).filter(Boolean); };
  const ponPlan = (m, ids) => { db.plan = Object.assign({}, db.plan); if (ids.length) db.plan[m] = [...new Set(ids)]; else delete db.plan[m]; save(); };
  const faltanDe = b => Math.max(0, (+b.pages || 0) - (db.registro || []).filter(x => x.b === b.id).reduce((a, x) => a + (x.pag || 0), 0));
  function ritmo(m) {
    const hoy = today(), l = delPlan(m).filter(b => b.status !== 'read' && b.status !== 'dnf'), con = l.filter(b => +b.pages > 0), pag = con.reduce((a, b) => a + faltanDe(b), 0), fin = new Date(+m.slice(0, 4), +m.slice(5), 0).getDate();
    if (m < hoy.slice(0, 7) || !pag) return null;
    const dias = m === hoy.slice(0, 7) ? fin - +hoy.slice(8) + 1 : fin; return { n: Math.ceil(pag / dias), pag, dias, sin: l.length - con.length };
  }
  const pendientes = m => { const ya = new Set(delPlan(m).map(b => b.id)); return delPlan(mesMas(m, -1)).filter(b => !ya.has(b.id) && b.status !== 'read' && b.status !== 'dnf'); };
  function viewPlan() {
    const m = mesPlan, l = delPlan(m), ok = l.filter(b => b.status === 'read').length, r = ritmo(m), hoy = today().slice(0, 7), pe = m >= hoy ? pendientes(m) : [], T = tiempos(''), Tm = tiempos(m), tm = l.reduce((a, b) => a + (Tm.get(b.id) || [0, 0])[1], 0);
    return `<div class="plan-m"><button data-pr="mes" data-k="-1" aria-label="Mes anterior">‹</button><h2 class="serif">${MONTH_NAMES[+m.slice(5) - 1]} ${m.slice(0, 4)}</h2><button data-pr="mes" data-k="1" aria-label="Mes siguiente">›</button></div>`
      + (l.length ? `<div class="card"><p style="margin:0 0 6px;font-size:16px"><b>${ok} de ${nLib(l.length)}</b>${ok === l.length ? ' · ¡Plan cumplido! 🎉' : ''}</p><div class="bar"><div style="width:${ok / l.length * 100}%"></div></div>${tm ? `<p style="margin:12px 0 0;font-size:16px">⏱️ Llevas <b>${horas(tm)}</b> con estos libros en ${nombreMes(m)}.</p>` : ''}${r ? `<p style="margin:12px 0 0;font-size:16px;line-height:1.4">Para completarlo, lee unas <b>${mil(r.n)} páginas al día</b>. Quedan ${mil(r.pag)} páginas y ${mil(r.dias)} día${r.dias === 1 ? '' : 's'}.${r.sin ? ` <small class="hint">${r.sin === 1 ? 'Un libro no tiene' : `${r.sin} libros no tienen`} páginas anotadas, así que no ${r.sin === 1 ? 'está contado' : 'están contados'}.</small>` : ''}</p>${m === hoy ? `<button class="link plan-o" data-pr="usarRitmo">Usarlo como objetivo diario</button>` : ''}` : ''}</div>
        <div class="card plan">${l.map(b => `<div class="plan-l${b.status === 'read' ? ' ok' : ''}"><div class="plan-c"><button class="plan-b" data-pr="libro" data-k="${esc(b.id)}">${coverHtml(b)}<span><b>${esc(b.title)}</b><small>${b.status === 'read' ? '✓ Leído' : STATUS_LABEL[b.status]}${b.pages ? ` · ${mil(+b.pages)} pág.` : ''}${T.has(b.id) ? ` · <i class="nb">⏱️ ${horas(T.get(b.id)[1])}</i>` : ''}</small></span></button>${b.status === 'read' || b.status === 'dnf' ? '' : `<a class="plan-t" href="../pomodoro/index.html#libro=${encodeURIComponent(b.id)}">🍅 Leer con Pomodoro</a>`}</div><button class="plan-x" data-pr="sacar" data-k="${esc(b.id)}" aria-label="Sacar ${esc(b.title)} del plan">✕</button></div>`).join('')}</div>`
        : empty('🗓️', `Elige qué libros quieres leer en ${nombreMes(m)} y Patito te dice cuántas páginas leer al día.`))
      + (pe.length ? `<button class="btn ghost ancho" data-pr="traer">Traer ${pe.length === 1 ? 'el libro pendiente' : `los ${pe.length} pendientes`} de ${nombreMes(mesMas(m, -1))}</button>` : '')
      + `<button class="btn primary ancho" data-pr="elegir">${l.length ? 'Agregar o quitar libros' : 'Elegir libros'}</button>`;
  }
  function hojaElegir() {
    const ya = new Set(delPlan(mesPlan).map(b => b.id)), or = { reading: 0, paused: 1, tbr: 2 }, l = db.books.filter(b => ya.has(b.id) || b.status in or).sort((a, b) => ya.has(b.id) - ya.has(a.id) || (or[a.status] ?? 3) - (or[b.status] ?? 3) || a.title.localeCompare(b.title));
    if (!l.length) return aviso('Aún no tienes libros por leer', 'Agrega un libro con el botón + y márcalo como «Por leer». Después lo eliges aquí.');
    hoja(`<h2 class="serif">Plan de ${nombreMes(mesPlan)}</h2><input class="in" id="plQ" type="search" placeholder="Buscar en tus libros" autocomplete="off" aria-label="Buscar en tus libros"><div class="plan-e">${l.map(b => `<label data-q="${esc(llano(b.title + ' ' + (b.author || '')))}"><input type="checkbox" value="${esc(b.id)}" ${ya.has(b.id) ? 'checked' : ''}><span><b>${esc(b.title)}</b><small>${esc([b.author, STATUS_LABEL[b.status], b.pages ? mil(+b.pages) + ' pág.' : ''].filter(Boolean).join(' · '))}</small></span></label>`).join('')}</div><div class="actions fijo"><button class="btn ghost" data-act="cancel">Cancelar</button><button class="btn primary" data-pr="guardarPlan">Guardar plan</button></div>`);
    $('#plQ').oninput = ev => { const q = llano(ev.target.value); document.querySelectorAll('.plan-e label').forEach(x => { x.hidden = !!q && !x.dataset.q.includes(q); }); };
  }
  /* Lo que venía en una copia y depende de los libros: se completa cuando los libros ya entraron */
  let porTraer = null;
  function cierraExtras(cambio) {
    const x = porTraer; porTraer = null; if (!x) return; const id = i => cambio[i] || i, hay = new Set(db.books.map(b => b.id));
    (db.registro || []).forEach(r => { if (x.reg.has(r.id)) r.b = id(r.b); });
    Object.keys(x.plan).filter(mesOk).slice(0, 600).forEach(m => { const l = (Array.isArray(x.plan[m]) ? x.plan[m] : []).map(i => id(String(i))).filter(i => hay.has(i)); if (l.length) db.plan = Object.assign({}, db.plan, { [m]: [...new Set(((db.plan || {})[m] || []).concat(l))] }); });
    Object.keys(x.bingo).filter(mesOk).slice(0, 600).forEach(m => Object.keys(CARTONES).forEach(c => {
      const g = (x.bingo[m] || {})[c]; if (!g || !g.m || typeof g.m !== 'object' || !Array.isArray(g.r) || g.r.length !== 8 || !g.r.every(r => typeof r === 'string' && Object.hasOwn(RETOS, r)) || ((db.bingo || {})[m] || {})[c]) return;
      const v = {}, ya = new Set(); Object.keys(g.m).forEach(i => { if (g.m[i] === '*') { if (/^[0-35-8]$/.test(i) && esHabito(g.r[i < 4 ? +i : i - 1])) v[i] = '*'; return; } const b = id(String(g.m[i])); if (/^[0-35-8]$/.test(i) && hay.has(b) && !ya.has(b)) { ya.add(b); v[i] = b; } }); if (Object.keys(v).length) db.bingo = Object.assign({}, db.bingo, { [m]: Object.assign({}, (db.bingo || {})[m], { [c]: { r: g.r, m: v } }) });
    }));
  }

  const pintaAno = () => {
    if (vistaAno !== 'resumen') main.innerHTML = { dias: viewDias, cifras: viewCifras, plan: viewPlan }[vistaAno]();
    if (vistaAno === 'plan' || (vistaAno === 'cifras' && siempre)) $('#yearPick').style.visibility = 'hidden';
    if (vistaAno === 'plan') $('#fab').style.display = 'none';
    main.insertAdjacentHTML('afterbegin', `<div class="seg ano" role="group" aria-label="Qué ver">${Object.keys(VISTAS).map(v => `<button class="${v === vistaAno ? 'on' : ''}" data-pr="ver" data-k="${v}" aria-pressed="${v === vistaAno}">${VISTAS[v]}</button>`).join('')}</div>`);
  };
  const atajos = () => `<div class="atajos"><button data-pr="ver" data-k="dias">📅 Días</button><button data-pr="ver" data-k="cifras">📊 Cifras</button><button data-pr="ver" data-k="plan">🗓️ Plan</button></div>`;
  document.addEventListener('click', ev => {
    const e = ev.target.closest('[data-pr]'); if (!e) return; const a = e.dataset.pr, k = e.dataset.k;
    if (a === 'ver') { vistaAno = k; diasVer = 30; if (k === 'plan') mesPlan = today().slice(0, 7); tab = 'stats'; query = ''; $('#search').value = ''; closeForm(); render(); window.scrollTo(0, 0); }
    else if (a === 'libro') { const b = db.books.find(x => x.id === k); if (b) openDetail(b); }
    else if (a === 'masDias') { diasVer += 60; render(); }
    else if (a === 'periodo') { siempre = k === 'todo'; render(); }
    else if (a === 'mes') { mesPlan = mesMas(mesPlan, +k); render(); }
    else if (a === 'elegir') hojaElegir();
    else if (a === 'guardarPlan') { const ids = [...document.querySelectorAll('.plan-e input:checked')].map(x => x.value), antes = delPlan(mesPlan).map(b => b.id); ponPlan(mesPlan, antes.filter(i => ids.includes(i)).concat(ids)); closeForm(); render(); toast('Plan guardado 🗓️'); }
    else if (a === 'sacar') { ponPlan(mesPlan, delPlan(mesPlan).map(b => b.id).filter(i => i !== k)); render(); }
    else if (a === 'traer') { ponPlan(mesPlan, delPlan(mesPlan).concat(pendientes(mesPlan)).map(b => b.id)); render(); }
    else if (a === 'usarRitmo') { const r = ritmo(mesPlan); if (!r) return; const l = (db.objetivos || []).filter(objetivoOk), ya = l.find(x => x.per === 'dia' && x.que === 'pag'); if (ya) ya.n = r.n; else l.push({ per: 'dia', que: 'pag', n: r.n }); db.objetivos = l; save(); toast(`Objetivo: ${mil(r.n)} páginas al día 🎯`); }
  });
