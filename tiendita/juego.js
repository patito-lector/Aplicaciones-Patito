// Reglas del juego. Un día: ordenar → abrir → atender → empacar → entregar → noche.
(() => {
  const CLAVE = 'tiendita-patito-v1';
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const al = a => a[Math.floor(Math.random() * a.length)];
  const mezcla = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const cli = id => CLIENTES.find(c => c.id === id);

  let S = null;
  try { S = JSON.parse(localStorage.getItem(CLAVE)); if (S && ![1, 2].includes(S.v)) S = null; } catch (e) { S = null; }
  const guarda = () => { try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch (e) { /* sin guardado */ } };

  /* ---------- Sonido ---------- */
  let ac;
  const nota = (f, t = 0, d = .18, v = .07) => { if (S?.mudo) return; try { ac = ac || new (window.AudioContext || webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + t; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .012); g.gain.exponentialRampToValueAtTime(.0001, n + d); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + d); } catch (e) { /* sin audio */ } };
  const son = { sello: () => { nota(150, 0, .16, .16); nota(95, .02, .2, .14); nota(880, .14, .25, .04); }, toc: () => nota(520, 0, .08, .04), bien: () => { nota(659); nota(988, .09); }, mal: () => { nota(330, 0, .16, .05); nota(277, .1, .2, .05); }, puerta: () => { nota(1319, 0, .5); nota(1047, .16, .6); }, fiesta: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, i * .1, .32)) };

  /* ---------- Estado ---------- */
  const caja = () => {
    const meta = S.generos.length * (S.dia === 1 ? 2 : 3), box = [], usados = new Set(S.stock);
    while (S.stock.length + box.length < meta) {
      const cuenta = g => [...S.stock, ...box].filter(i => LIBROS[i].g === g).length;
      const ops = S.generos.map(g => [cuenta(g), LIBROS.filter(l => l.g === g && !usados.has(l.id))]).filter(o => o[1].length).sort((a, b) => a[0] - b[0]);
      if (!ops.length) break;
      const l = al(ops[0][1]); usados.add(l.id); box.push(l.id);
    }
    return mezcla(box);
  };
  const nueva = nombre => {
    S = { v: 2, nombre, fase: 'ordena', dia: 1, monedas: 20, corazones: 0, stock: [], caja: [], generos: ['romance', 'misterio', 'romantasy', 'cozy'], papeles: ['kraft', 'rosa', 'celeste'], regalos: Object.keys(REGALOS).filter(k => !REGALOS[k].pr), deco: [], lugar: 'atardecer', lugares: ['jardin', 'atardecer'], mudanza: null, clientes: {}, cola: [], actual: null, paq: null, res: null, gen: 'romance', hoy: { m: 0, c: 0, n: 0, cartas: [] }, mudo: false };
    S.caja = caja();
  };
  // Las partidas de la primera versión pasan al catálogo real sin perder el avance.
  const convierte = () => {
    const v = S, n = { scifi: 'gotico', poesia: 'historica' }, r = { stickers: 'marca', luz: 'timer', libreta: 'taza', calceta: 'vaso' };
    nueva(v.nombre);
    Object.assign(S, { dia: v.fase === 'noche' ? v.dia + 1 : v.dia, monedas: v.monedas, corazones: v.corazones, papeles: v.papeles, deco: v.deco, mudo: v.mudo });
    S.generos.push(...v.generos.filter(g => n[g]).map(g => n[g])); S.regalos.push(...v.regalos.filter(g => r[g]).map(g => r[g]));
    for (const id in v.clientes) S.clientes[id] = { ...v.clientes[id], rg: false };
    S.caja = caja(); guarda();
  };
  const conoce = id => S.clientes[id] || (S.clientes[id] = { n: 0, rg: false, pa: false, cartas: 0 });

  /* ---------- Álbum ---------- */
  const logros = () => S.logros || (S.logros = { st: [], g: {}, ex: 0, racha: 0, mejor: 0, caja: 0, enc: [], nuevo: false });
  const revisa = () => {
    const L = logros(), n = [...Object.keys(STICKERS).filter(k => { const [a, b] = STICKERS[k].va(L, S); return a >= b; }), ...S.lugares.map(l => 'l:' + l), ...(L.ev || []).map(e => 'e:' + e)].filter(k => !L.st.includes(k));
    if (!n.length) return; L.st.push(...n); L.nuevo = true; S.monedas += n.length * 10; S.hoy.st = [...(S.hoy.st || []), ...n]; const f = n.find(k => STICKERS[k]);
    setTimeout(() => { son.fiesta(); avisa(n.length > 1 ? `¡${n.length} stickers nuevos en tu álbum! Ganaste ${n.length * 10} monedas.` : `¡Sticker nuevo! ${f ? STICKERS[f].n : 'Postal: ' + postal(n[0]).n.toLowerCase()}. Ganaste 10 monedas.`); }, 900);
  };
  const postal = k => (k[0] === 'e' ? EVENTOS : SUCURSALES)[k.slice(2)];
  // ¿Qué toca mañana? Primero manda el calendario de verdad; si no hay fecha especial, a veces llega uno al azar.
  const sortea = () => {
    const h = new Date(), md = h.getMonth() * 100 + 100 + h.getDate(), hoy = h.toDateString(), L = logros(); if (S.dia < 2) return null;
    const real = Object.keys(EVENTOS).find(e => { const f = EVENTOS[e].fecha; return f && md >= f[0][0] * 100 + f[0][1] && md <= f[1][0] * 100 + f[1][1]; });
    if (real && S.fechaEv !== hoy && S.evento !== real) { S.fechaEv = hoy; return real; }
    if (S.evento || S.dia - (S.diaEv || 0) < 2 || Math.random() < .3) return null;
    const veces = S.vecesEv || {}, min = Math.min(...Object.keys(EVENTOS).map(e => veces[e] || 0)); return al(Object.keys(EVENTOS).filter(e => (veces[e] || 0) === min));
  };
  const cumple = id => { // un pedido especial, si alcanza para un libro que está en la tiendita
    const L = logros(), stock = S.stock.map(i => LIBROS[i]), hay = Object.keys(ENCARGOS).filter(k => { const e = ENCARGOS[k]; return stock.some(l => l.g === e.g && l.m.includes(e.m)) && S.regalos.some(r => REGALOS[r].f === e.f); });
    const e = al(hay.filter(k => !L.enc.includes(k)).length ? hay.filter(k => !L.enc.includes(k)) : hay); if (!e) return null;
    return { id, enc: e, g: ENCARGOS[e].g, m: ENCARGOS[e].m, rg: al(S.regalos.filter(r => REGALOS[r].f === ENCARGOS[e].f)), pa: null, lineas: ['Hola. Vengo por algo un poco distinto.', ...ENCARGOS[e].pide], claro: false };
  };

  const siguiente = () => {
    S.paq = S.res = null;
    if (!S.cola.length) { S.actual = null; S.fase = 'noche'; if (S.evento) { const L = logros(); L.ev = L.ev || []; if (!L.ev.includes(S.evento)) L.ev.push(S.evento); } S.manana = sortea(); return; }
    const id = S.cola.shift(), c = cli(id), k = conoce(id), stock = S.stock.map(i => LIBROS[i]);
    const esp = S.dia > 1 && !S.hoy.enc && (!S.cola.length || Math.random() < .4) && cumple(id);
    if (esp) { S.hoy.enc = true; S.actual = esp; S.fase = 'atiende'; S.gen = S.generos[0]; son.puerta(); return; }
    const ev = EVENTOS[S.evento], moda = ev?.g ? stock.filter(l => ev.g.includes(l.g)) : [], suyos = moda.length && Math.random() < .75 ? moda : stock.filter(l => c.g.includes(l.g)), l = al(suyos.length ? suyos : stock), m = al(l.m);
    const tiene = S.regalos.includes(c.rg) && !(k.rg && Math.random() < .25), rg = tiene ? c.rg : al(S.regalos), pa = S.papeles.includes(c.pa) ? c.pa : null;
    // El regalo se insinúa entre las demás frases, en cualquier orden.
    const lineas = mezcla([al(GENEROS[l.g].pide), al(ANIMOS[m].pide), rg === c.rg && k.rg ? 'Lo demás ya lo tienes anotado en tu libreta.' : al(FAMILIAS[REGALOS[rg].f].pide), ...(pa && !k.pa ? [PAPELES[pa].pide] : [])]);
    lineas.unshift(ev && Math.random() < .6 ? al(ev.hola) : c.hola);
    S.actual = { id, g: l.g, m, rg, pa, lineas, claro: false }; S.fase = 'atiende'; S.gen = S.generos[0]; son.puerta();
  };

  const empacar = id => {
    const l = LIBROS[id], ajenas = mezcla(LIBROS.filter(o => o.g !== l.g)).slice(0, 2).map(o => al(o.p));
    S.paq = { libro: id, papel: 'kraft', cinta: 'ciruela', pistas: [], regalos: [], sello: null, tab: 'pistas', ops: mezcla([...l.p.map(t => [t, 'ok']), ...ajenas.map(t => [t, 'ajena'])]) };
    S.fase = 'empaca';
  };

  const entregar = () => {
    const a = S.actual, p = S.paq, l = LIBROS[p.libro], c = cli(a.id), k = conoce(a.id);
    const tipos = p.pistas.map(i => p.ops[i][1]), ajenas = tipos.filter(t => t === 'ajena').length;
    const exacto = p.regalos.includes(a.rg), cerca = p.regalos.find(r => REGALOS[r].f === REGALOS[a.rg].f), rgOk = exacto || !!cerca;
    const f = [
      [l.g === a.g, 2, l.g === a.g ? `Quería ${GENEROS[a.g].n.toLowerCase()} y acertaste` : `Buscaba ${GENEROS[a.g].n.toLowerCase()}`],
      [l.m.includes(a.m), 1, l.m.includes(a.m) ? `${ANIMOS[a.m].n}, tal como quería` : `Lo quería ${ANIMOS[a.m].n.toLowerCase().replace('no se suelta', 'de los que no se sueltan')}`],
[rgOk, 1, exacto ? `${REGALOS[a.rg].n}: ¡justo lo que soñaba!` : cerca ? `${REGALOS[cerca].n}: leíste entre líneas` : 'El regalito no era lo suyo'],
      [!ajenas, 1, ajenas ? `${ajenas === 1 ? 'Una pista era' : 'Dos pistas eran'} de otra cita` : 'Las tres pistas eran las correctas']
    ];
    const cor = Math.max(1, f.reduce((s, x) => s + (x[0] ? x[1] : 0), 0)), papel = !!a.pa && p.papel === a.pa, pago = 8 + cor * 3 + (papel ? 5 : 0) + (exacto ? 3 : 0), doble = a.enc ? pago : 0, ev = EVENTOS[S.evento], extra = ev && (ev.papel ? p.papel === ev.papel : p.regalos.some(r => REGALOS[r].f === ev.f)) ? 5 : 0, L = logros();
    if (exacto) L.ex++; if (cor === 5) { L.g[l.g] = (L.g[l.g] || 0) + 1; L.racha++; L.mejor = Math.max(L.mejor, L.racha); } else L.racha = 0;
    k.n++; if (!a.enc && a.rg === c.rg && rgOk) k.rg = true; if (a.pa) k.pa = true;
    let carta = false; if (a.enc) { if (cor >= 4) { if (!L.enc.includes(a.enc)) L.enc.push(a.enc); S.hoy.cartas.push([a.id, a.enc]); carta = true; } } else if (cor === 5 && k.cartas < c.cartas.length) { S.hoy.cartas.push([a.id, k.cartas]); k.cartas++; carta = true; }
    S.stock = S.stock.filter(i => i !== p.libro); S.monedas += pago + doble + extra; S.corazones += cor; S.hoy.m += pago + doble + extra; S.hoy.c += cor; S.hoy.n++;
    S.res = { cor, f, papel, exacto, doble, extra, pago, carta, frase: cor === 5 ? al(['¡Perfecto! ¿Cómo lo supiste?', '¡Me leíste la mente!', '¡Es la mejor cita a ciegas de mi vida!']) : cor >= 3 ? al(['¡Qué linda sorpresa! Creo que nos llevaremos bien.', 'Me gusta. Tiene cara de buena compañía.']) : al(['No es lo que imaginaba, pero le daré una oportunidad.', 'Mmm, qué distinto. A veces eso es bueno.']) };
    S.fase = 'entrega'; cor >= 3 ? son.fiesta() : son.bien(); setTimeout(() => Mundo.corazones(cor), 250);
  };

  const TIENDA = () => [
    ...Object.entries(PRECIO_GENERO).map(([id, pr]) => ['generos', id, `Librero de ${GENEROS[id].n.toLowerCase()}`, pr, `Suma ${LIBROS.filter(l => l.g === id).length} citas nuevas`]),
    ...Object.entries(REGALOS).filter(r => r[1].pr).map(([id, r]) => ['regalos', id, r.n, r.pr, 'Regalo literario']),
    ...Object.entries(PAPELES).filter(r => r[1].pr).map(([id, r]) => ['papeles', id, `Papel ${r.n.toLowerCase()}`, r.pr, 'Para envolver']),
    ...Object.entries(DECO).map(([id, r]) => ['deco', id, r.n, r.pr, 'Para decorar afuera'])
  ].filter(x => !S[x[0]].includes(x[1])).sort((a, b) => a[3] - b[3]);

  /* ---------- Vistas ---------- */
  // La portada de cada cita. Al ordenar va en blanco hasta que el jugador elige un Patito.
  const tapa = (l, t = 'div', x = '') => t === 'button' ? `<button class="cita" ${x}><img class="tapa" src="portadas/${l.g}.webp" alt=""><span>${esc(l.c)}</span></button>` : `<img class="tapa" src="portadas/${l.g}.webp" alt="">`;
  const patito = g => `<img src="portadas/patito-${g}.webp" alt="">`;
  const enBlanco = g => `<div class="tapa secreta${g ? '' : ' blanca'}"${g ? ` style="background-color:${PORTADAS[g]}"` : ''}>${g ? patito(g) : ''}</div>`;
  // Los Patitos cambian de lugar con cada cita, para que no baste con recordar el orden.
  const baraja = id => [...S.generos].sort((a, b) => (a.charCodeAt(2) * 31 + a.length * 17) * (id + 7) % 101 - (b.charCodeAt(2) * 31 + b.length * 17) * (id + 7) % 101);
  const enlace = l => `<a class="enlace" href="${TIENDA_WEB}${l.u}/" target="_blank" rel="noopener">Ver esta cita en patitolector.cl</a>`;
  const gen = (g, a, on = true, x = '') => `<button class="gen${on ? '' : ' off'}" style="--c:${GENEROS[g].c}" data-a="${a}" data-v="${g}" ${x}>${GENEROS[g].n}</button>`;
  const placa = id => id ? `<div class="placa">${cli(id).n}</div>` : '<div class="placa patito">Patito</div>';
  const marco = (pl, cuerpo, pie = '') => pl + `<div class="cuerpo">${cuerpo}</div>` + (pie ? `<div class="pie">${pie}</div>` : '');

  const SEC = [['regalos', 'Regalos'], ['papeles', 'Papeles'], ['generos', 'Libreros'], ['deco', 'Decoración'], ['lugares', 'Sucursales']]; let sec = 'regalos';
  const puedeAbrir = id => !S.lugares.includes(id) && S.corazones >= SUCURSALES[id].cor;
  const lugares = () => `<div class="sucs">${Object.entries(SUCURSALES).map(([id, x]) => { const mia = S.lugares.includes(id), va = (S.mudanza || S.lugar) === id, falta = x.cor - S.corazones;
    return `<div class="suc${mia || falta <= 0 ? '' : ' falta'}"><img src="sucursales/${id}.webp" alt=""><b>${x.n}</b><small>${x.d}</small>${va ? `<p>${S.lugar === id ? 'Estás aquí' : 'Mañana abrimos aquí'}</p>` : mia ? `<button class="va" data-a="mudar" data-v="${id}" aria-label="Abrir mañana en ${x.n}">Ir mañana</button>` : falta > 0 ? `<p>Te faltan ${plural(falta, 'corazón', 'corazones')}</p>` : `<button data-a="sucursal" data-v="${id}" ${S.monedas < x.pr ? 'disabled' : ''} aria-label="Abrir ${x.n} por ${x.pr} monedas">${moneda}${x.pr}</button>`}</div>`; }).join('')}</div>`;
  const PANEL = {
    ordena() {
      if (!S.caja.length) return marco(placa(), `<div class="dice"><p>${S.dia === 1 ? '¡Quedó precioso! Cada libro en su lugar. Cuando quieras, damos vuelta el cartel.' : 'Todo ordenado y con olor a libro nuevo. ¿Abrimos?'}</p></div>`, '<button class="b" data-a="abrir">Abrir la tiendita</button>');
      const l = LIBROS[S.caja[0]];
      return marco(placa(), `<div class="dice"><p>${S.dia === 1 && !S.stock.length ? '¡Llegó nuestra primera caja! Lee las pistas y elige el Patito de cada portada.' : `¿Qué Patito va en esta portada? ${S.caja.length === 1 ? 'Es la última.' : `Quedan ${S.caja.length} en la caja.`}`}</p></div>
        <div class="libro">${enBlanco(S.elige)}<div><h3>Una cita sin portada</h3><ul class="lista">${l.p.map(p => `<li>${p}</li>`).join('')}</ul></div></div>
        <div class="patitos" style="--n:${S.generos.length > 4 ? 3 : 4}" role="group" aria-label="Portadas">${baraja(l.id).map(g => `<button class="pat" style="background-color:${PORTADAS[g]}" data-a="portada" data-v="${g}" aria-pressed="${S.elige === g}" aria-label="Patito ${PATITOS[g]}">${patito(g)}</button>`).join('')}</div>${S.stock.length >= 3 ? '<button class="enlace" data-a="ayuda">Que Patito ordene el resto</button>' : ''}`,
        `<button class="b" data-a="ordenar" ${S.elige ? '' : 'disabled'}>${S.elige ? 'Ponerle esta portada' : 'Elige una portada'}</button>`);
    },
    atiende() {
      const a = S.actual, ls = S.stock.map(i => LIBROS[i]).filter(l => l.g === S.gen);
      return marco(placa(a.id), `${a.enc ? `<div class="especial"><b>Pedido especial: ${ENCARGOS[a.enc].n}</b>Paga el doble. Lee entre líneas.</div>` : ''}<div class="dice">${a.lineas.map(t => `<p>${t}</p>`).join('')}${a.claro ? `<p><b>O sea: ${GENEROS[a.g].n.toLowerCase()}, y que sea ${a.m === 'vertigo' ? 'de los que no se sueltan' : ANIMOS[a.m].n.toLowerCase()}.</b></p><p>${FAMILIAS[REGALOS[a.rg].f].claro}</p>` : ''}</div>
        <div class="fichas" role="group" aria-label="Libreros">${S.generos.map(g => gen(g, 'genero', g === S.gen, `aria-pressed="${g === S.gen}"`)).join('')}</div>
        ${ls.length ? `<div class="libros">${ls.map(l => tapa(l, 'button', `data-a="mirar" data-v="${l.id}" aria-label="${esc(l.n)}"`)).join('')}</div>` : '<p class="nota">Este librero quedó vacío por hoy. Mañana llega otra caja.</p>'}
        ${a.claro ? '' : '<button class="enlace" data-a="claro">¿Me cuentas un poco más?</button>'}`);
    },
    empaca() {
      const a = S.actual, p = S.paq, l = LIBROS[p.libro], t = (k, n) => `<button role="tab" aria-selected="${p.tab === k}" data-a="tab" data-v="${k}">${n}</button>`;
      const cuerpo = {
        pistas: () => `<p class="nota">Escribe en la etiqueta las 3 pistas de “${esc(l.c)}”. Ojo: dos son de otras citas.</p><div class="ops">${p.ops.map((o, i) => `<button class="pista" aria-pressed="${p.pistas.includes(i)}" data-a="pista" data-v="${i}">${o[0]}</button>`).join('')}</div>`,
        papel: () => `${S.evento && EVENTOS[S.evento].papel ? `<p class="hoy"><b>${EVENTOS[S.evento].n}:</b> con el papel ${PAPELES[EVENTOS[S.evento].papel].n.toLowerCase()} ganas 5 monedas extra.</p>` : ''}<div class="rejilla">${[...S.papeles].sort((x, y) => (y === S.evento) - (x === S.evento)).map(k => `<button class="op" aria-pressed="${p.papel === k}" data-a="papel" data-v="${k}"><i style="background:url(&quot;${papelURI(k)}&quot;) 0 0/34px"></i>${PAPELES[k].n}</button>`).join('')}</div><div class="cintas"><span>Cinta</span>${Object.entries(CINTAS).map(([k, c]) => `<button style="background:${c}" aria-label="Cinta ${k}" aria-pressed="${p.cinta === k}" data-a="cinta" data-v="${k}"></button>`).join('')}</div>`,
        sello: () => `<div class="sello">${logo}<p>${p.sello ? '¡Sellado! Ya es una cita oficial de Patito Lector. Si quieres moverlo, toca otro lugar del paquete.' : 'Toca el paquete donde quieras estampar el sello de Patito. Sin sello, la cita no sale de la tiendita.'}</p></div>`,
        regalos: () => `${S.evento && EVENTOS[S.evento].f ? `<p class="hoy"><b>${EVENTOS[S.evento].n}:</b> ${EVENTOS[S.evento].regla.split('. ').pop()}</p>` : ''}<p class="nota">Elige hasta 2 regalitos. ¿Qué dejó entrever ${cli(a.id).n}?</p><div class="rejilla">${S.regalos.map(k => `<button class="op" aria-pressed="${p.regalos.includes(k)}" data-a="regalo" data-v="${k}">${icono(k)}${REGALOS[k].n}</button>`).join('')}</div>`
      }[p.tab]();
      const n = 3 - p.pistas.length, bt = n ? ['', n === 1 ? 'Falta 1 pista' : `Faltan ${n} pistas`, 'disabled'] : p.sello ? ['entregar', 'Entregar', ''] : p.tab === 'sello' ? ['sellar', 'Estampar', ''] : ['tab', 'Poner el sello', 'data-v="sello"'];
      return marco(placa(a.id), `<div class="pest" role="tablist">${t('pistas', `Pistas<i>${p.pistas.length}/3</i>`)}${t('papel', 'Papel')}${t('regalos', `Regalos<i>${p.regalos.length}/2</i>`)}${t('sello', `Sello<i>${p.sello ? 'listo' : 'falta'}</i>`)}</div>${cuerpo}<button class="enlace" data-a="releer">¿Qué me contó ${cli(a.id).n}?</button>`,
        `<button class="b claro" data-a="volver">Cambiar cita</button><button class="b" data-a="${bt[0]}" ${bt[2]}>${bt[1]}</button>`);
    },
    entrega() {
      const r = S.res, a = S.actual;
      return marco(placa(a.id), `<div class="dice"><p>${r.frase}</p></div><div class="cors" role="img" aria-label="${r.cor} de 5 corazones">${[0, 1, 2, 3, 4].map(i => corazon(i < r.cor).replace('<svg', `<svg style="animation-delay:${.15 + i * .13}s"`)).join('')}</div>
        <div class="saldo">${r.f.map(x => `<div class="${x[0] ? '' : 'no'}"><span>${x[2]}</span><b>${x[0] ? plural(x[1], 'corazón', 'corazones') : '0'}</b></div>`).join('')}${r.papel ? '<div><span>Su papel favorito</span><b>5 de propina</b></div>' : ''}${r.exacto ? '<div><span>El regalo exacto</span><b>3 de propina</b></div>' : ''}${r.doble ? `<div><span>Pedido especial</span><b>paga el doble</b></div>` : ''}${r.extra ? `<div><span>${EVENTOS[S.evento].n}</span><b>5 extra</b></div>` : ''}<div class="tot"><span>Ganaste</span><b>${plural(r.pago + (r.doble || 0) + (r.extra || 0), 'moneda', 'monedas')}</b></div></div>
        ${r.carta ? `<p class="nota">${cli(a.id).n} ${a.enc ? 'te contará cómo salió todo' : 'prometió escribirte una carta'}.</p>` : ''}${enlace(LIBROS[S.paq.libro])}`, `<button class="b" data-a="siguiente">${S.cola.length ? 'Atender al siguiente' : 'Cerrar la tiendita'}</button>`);
    },
    noche() {
      const h = S.hoy, i = FAMA.filter(f => S.corazones >= f[0]).length - 1, sig = FAMA[i + 1], t = TIENDA(), lista = Object.keys(SUCURSALES).filter(puedeAbrir), pr = Object.values(SUCURSALES).find(x => x.cor > S.corazones);
      return marco(placa(), `<div class="dice"><p>¡Qué lindo día! ${plural(h.n, 'cita a ciegas', 'citas a ciegas')}, ${plural(h.c, 'corazón', 'corazones')} y ${plural(h.m, 'moneda', 'monedas')}.</p></div>
        <p><b>${FAMA[i][1]}</b><br><span class="nota">${sig ? `Te faltan ${sig[0] - S.corazones} corazones para ser “${sig[1]}”.` : 'No hay quien no conozca tu tiendita.'}</span></p>
        <button class="b claro foto" data-a="compartir">Crear tarjeta para Instagram</button>
        ${lista.length ? `<button class="enlace" data-a="seccion" data-v="lugares">¡Ya puedes abrir la ${SUCURSALES[lista[0]].n.toLowerCase()}!</button>` : pr ? `<p class="nota">Próxima apertura: ${pr.n.toLowerCase()}, a los ${pr.cor} corazones.</p>` : ''}
        ${S.manana ? `<div class="pron"><b>El pronóstico de Patito</b>${EVENTOS[S.manana].avisa}</div>` : ''}
        ${h.cartas.map(([id, n]) => `<div class="carta"><img src="${Mundo.retrato(id)}" alt=""><div>${typeof n === 'string' ? ENCARGOS[n].luego : cli(id).cartas[n]}<b>${cli(id).n}</b></div></div>`).join('')}
        ${h.st?.length ? `<h3>Nuevo en tu álbum</h3><div class="album">${h.st.map(k => stk(k)).join('')}</div>` : ''}
        <h3>Para la tiendita</h3>${`<div class="fichas" role="group" aria-label="Catálogo">${SEC.map(([k, n]) => `<button class="gen${sec === k ? '' : ' off'}" style="--c:var(--rosa2)" data-a="seccion" data-v="${k}" aria-pressed="${sec === k}">${n}</button>`).join('')}</div>` + (sec === 'lugares' ? lugares() : t.some(x => x[0] === sec) ? '' : '<p class="nota">De esto ya lo tienes todo.</p>') + t.filter(x => x[0] === sec).map(x => `<div class="compra">${x[0] === 'regalos' ? icono(x[1]) : ''}<span>${x[2]}<small>${x[4]}</small></span><button data-a="comprar" data-v="${x[0]}:${x[1]}" ${S.monedas < x[3] ? 'disabled' : ''} aria-label="Comprar ${x[2]} por ${x[3]} monedas">${moneda}${x[3]}</button></div>`).join('')}`,
        '<button class="b" data-a="dormir">Ir a dormir</button>');
    }
  };

  const stk = k => { const e = k.startsWith('e:'), p = e || k.startsWith('l:'), id = p ? k.slice(2) : k, L = logros(), si = L.st.includes(k), x = p ? postal(k) : STICKERS[k], [a, b] = p ? [0, 0] : x.va(L, S);
    return `<div class="stk${p ? ' post' : ''}${si ? '' : ' falta'}"><img src="${p ? `${e ? 'eventos' : 'sucursales'}/${id}` : `portadas/patito-${id}`}.webp" alt=""><b>${si ? x.n : p ? x.n : 'Por descubrir'}</b><small>${p ? si ? 'Postal' : e ? 'Vive este día' : 'Abre este lugar' : x.d}</small>${!si && b > 1 ? `<span class="av" role="img" aria-label="${a} de ${b}"><i style="width:${Math.min(100, a / b * 100)}%"></i></span>` : ''}</div>`; };
  const LIB = '<svg viewBox="0 0 24 24" fill="none" stroke="#4a3423" stroke-width="2.200" stroke-linejoin="round" aria-hidden="true"><path d="M12 6Q8 3 3 4.500V19Q8 17.500 12 20.500Q16 17.500 21 19V4.500Q16 3 12 6ZM12 6V20"/></svg>';
  const SONIDO = (m, sm) => `<svg viewBox="0 0 24 24" fill="none" stroke="#4a3423" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500l4.500 4v-13l-4.500 4z"/>${m ? '<path d="M16 9.500l5 5M21 9.500l-5 5"/>' : `<path d="M15.500 9q2.500 3 0 6${sm ? '' : 'M18.500 6.500q4.500 5.500 0 11'}"/>`}</svg>`;
  const NOMBRE_HORA = { manana: 'mañana', dia: 'mediodía', tarde: 'tarde', noche: 'noche' };

  let faseAntes = '', enTitulo = true;
  const mundo = () => {
    const f = S.fase, hora = f === 'noche' ? 'noche' : f === 'ordena' ? 'manana' : S.cola.length ? 'dia' : 'tarde';
    Mundo.sync({ nombre: S.nombre, hora, lugar: S.lugar, evento: S.evento || null, abierto: f !== 'ordena' && f !== 'noche', generos: S.generos, stock: S.stock.map(i => LIBROS[i]), deco: S.deco, libro: f === 'ordena' && S.caja.length ? LIBROS[S.caja[0]] : null, portada: S.elige || null, cliente: S.actual && !enTitulo ? S.actual.id : null, feliz: !!S.res && S.res.cor >= 3, patitoFeliz: f === 'noche' || (f === 'ordena' && !S.caja.length), paquete: S.paq && !enTitulo ? { papel: S.paq.papel, cinta: S.paq.cinta, pistas: S.paq.pistas.map(i => S.paq.ops[i][0]), regalos: S.paq.regalos, sello: S.paq.sello || null } : null, sellando: !enTitulo && f === 'empaca' && S.paq.tab === 'sello', tocable: !enTitulo && f === 'atiende' });
    return hora;
  };
  const musica = hora => { if (S.mudo || S.sinMusica) Musica.calla(); else Musica.toca(S.lugar, hora, S.evento); };
  let hoja = 'clientes';
  const encuadre = () => {
    const w = innerWidth, h = innerHeight, r = $('#panel').getBoundingClientRect();
    if (enTitulo) { if (w > h * 1.15) { const f = $('#abrir').getBoundingClientRect().right; Mundo.libre({ x: f, y: 20, w: w - f, h: h - 40 }); Mundo.vista('titulo'); return; } const a = $('.cinta').getBoundingClientRect().bottom, b = $('#abrir').getBoundingClientRect().top; Mundo.libre({ x: 0, y: a, w, h: Math.max(80, b - a) }); Mundo.vista('titulo'); return; }
    const lado = r.left > w * .3; Mundo.libre(lado ? { x: 0, y: 64, w: r.left, h: h - 76 } : { x: 0, y: 62, w, h: Math.max(90, r.top - 74) });
    Mundo.vista({ ordena: S.generos.length > 4 ? 'ordenG' : 'orden', atiende: 'atiende', empaca: 'empaca', entrega: 'entrega', noche: S.generos.length > 4 ? 'nocheG' : 'noche' }[S.fase]);
  };
  const pinta = () => {
    const foco = document.activeElement?.closest?.('#panel [data-a]'), fk = foco && [foco.dataset.a, foco.dataset.v], sc = $('.cuerpo')?.scrollTop || 0;
    if (!enTitulo) revisa(); const hora = mundo(); document.body.dataset.fase = S.fase; if (!enTitulo) musica(hora);
    $('#barra').innerHTML = `<div class="dia">Día ${S.dia}<span>, ${S.evento === "terror" ? "noche" : NOMBRE_HORA[hora]}</span></div><div aria-label="${S.monedas} monedas">${moneda}${S.monedas}</div><div aria-label="${S.corazones} corazones">${corazon(true).replace('cor si', '')}${S.corazones}</div><button data-a="libreta" aria-label="Libreta y álbum">${LIB}${logros().nuevo ? '<i class="punto"></i>' : ''}</button><button data-a="mudo" aria-label="${S.mudo ? 'Activar sonido y música' : S.sinMusica ? 'Silenciar todo' : 'Apagar la música'}">${SONIDO(S.mudo, S.sinMusica)}</button>`;
    $('#panel').innerHTML = PANEL[S.fase]();
    const llave = S.fase + (S.actual?.id || '') + (S.paq?.tab || ''); if (llave === faseAntes) $('.cuerpo').scrollTop = sc; faseAntes = llave;
    if (fk) { const q = [...document.querySelectorAll('#panel [data-a]')].find(b => b.dataset.a === fk[0] && b.dataset.v === fk[1]) || $('#panel button:not(:disabled)'); q && q.focus({ preventScroll: true }); }
    encuadre(); guarda();
  };

  let ocupado = false; Mundo.alSellar = (x, y) => A.sellar('', x, y);
  let ta; const avisa = t => { const a = $('#aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(ta); ta = setTimeout(() => a.classList.remove('on'), 2600); };
  const ventana = h => { const d = $('#ventana'); d.innerHTML = `<div class="in">${h}</div>`; if (!d.open) d.showModal(); d.scrollTop = 0; };

  /* ---------- Acciones ---------- */
  const A = {
    portada(g) { S.elige = g; son.toc(); pinta(); },
    ordenar() {
      if (!S.caja.length || !S.elige) return; const l = LIBROS[S.caja[0]], g = S.elige;
      if (l.g !== g) { S.cajaMal = true; son.mal(); S.elige = null; pinta(); Mundo.sacudir(); return avisa('Mmm, ese Patito no calza con estas pistas. Prueba con otro.'); }
      Mundo.volar(l, g, () => { S.caja.shift(); if (!S.caja.length && !S.cajaMal) logros().caja = 1; S.elige = null; S.stock.push(l.id); son.bien(); pinta(); avisa(`¡Era ${GENEROS[g].n.toLowerCase()}! “${l.c}”`); });
    },
    ayuda() { S.cajaMal = true; S.elige = null; S.stock.push(...S.caja); S.caja = []; son.bien(); pinta(); },
    abrir() { S.hoy = { m: 0, c: 0, n: 0, cartas: [], st: S.hoy.st || [] }; const n = Math.min((S.dia === 1 ? 3 : S.dia < 4 ? 4 : 5) + (EVENTOS[S.evento]?.mas || 0), S.stock.length); S.cola = mezcla(CLIENTES).sort((a, b) => (S.clientes[a.id]?.n || 0) - (S.clientes[b.id]?.n || 0) + (Math.random() - .5) * 2.5).slice(0, n).map(c => c.id); const v = SUCURSALES[S.lugar].vive; if (v && !S.cola.includes(v)) S.cola[Math.floor(Math.random() * n)] = v; siguiente(); pinta(); },
    genero(g) { S.gen = g; son.toc(); pinta(); },
    claro() { S.actual.claro = true; son.toc(); pinta(); },
    mirar(i) { const l = LIBROS[i]; son.toc(); ventana(`<div class="libro">${tapa(l)}<div><h2>${esc(l.n)}</h2><span class="eti">${GENEROS[l.g].n}</span>${l.m.map(m => `<span class="eti">${ANIMOS[m].n}</span>`).join('')}</div></div><ul class="lista">${l.p.map(p => `<li>${p}</li>`).join('')}</ul><p class="nota">Recuerda sus pistas: las necesitarás para la etiqueta.</p>${enlace(l)}<div class="pie" style="padding:4px 0"><button class="b claro" data-a="cerrar">Seguir mirando</button><button class="b" autofocus data-a="elegir" data-v="${i}">Empacar esta cita</button></div>`); },
    elegir(i) { $('#ventana').close(); empacar(+i); son.bien(); pinta(); },
    volver() { if (ocupado) return; S.paq = null; S.fase = 'atiende'; pinta(); },
    tab(t) { S.paq.tab = t; son.toc(); pinta(); },
    pista(i) { const p = S.paq.pistas; i = +i; if (p.includes(i)) p.splice(p.indexOf(i), 1); else if (p.length < 3) p.push(i); else return avisa('En la etiqueta caben 3 pistas. Quita una para cambiarla.'); son.toc(); pinta(); },
    papel(k) { S.paq.papel = k; son.toc(); pinta(); },
    cinta(k) { S.paq.cinta = k; son.toc(); pinta(); },
    regalo(k) { const r = S.paq.regalos; if (r.includes(k)) r.splice(r.indexOf(k), 1); else if (r.length < 2) r.push(k); else return avisa('Caben 2 regalitos. Quita uno para cambiarlo.'); son.toc(); pinta(); },
    releer() { const a = S.actual; ventana(`<h2>${cli(a.id).n} te contó</h2><div class="dice">${a.lineas.slice(1).map(t => `<p>${t}</p>`).join('')}${a.claro ? `<p>${FAMILIAS[REGALOS[a.rg].f].claro}</p>` : ''}</div><button class="b" data-a="cerrar">Seguir empacando</button>`); },
    sellar(v, x = .17, y = .7) { if (S.fase !== 'empaca' || ocupado) return; ocupado = true; const s = { x: Math.max(-.2, Math.min(.2, x)), y: Math.max(.49, Math.min(.7, y)), r: (Math.random() - .5) * .5 }; if (S.paq.sello) { S.paq.sello = null; mundo(); }
      Mundo.sellar(s, () => { ocupado = false; if (!S.paq) return; S.paq.sello = s; son.sello(); pinta(); }); },
    entregar() { if (!S.paq.sello) return; if (!S.paq.regalos.length && !S.paq.sinRegalo) { S.paq.sinRegalo = true; S.paq.tab = 'regalos'; pinta(); return avisa('¿Le agregamos un regalito? Si no, entrégalo así.'); } entregar(); pinta(); },
    siguiente() { siguiente(); pinta(); },
    comprar(v) { const x = TIENDA().find(t => t[0] + ':' + t[1] === v); if (!x || S.monedas < x[3]) return; S.monedas -= x[3]; S[x[0]].push(x[1]); son.fiesta(); pinta(); avisa(`${x[2]}: ¡ya es de tu tiendita!`); },
    seccion(k) { sec = k; son.toc(); pinta(); },
    sucursal(id) { const x = SUCURSALES[id]; if (!puedeAbrir(id) || S.monedas < x.pr) return; S.monedas -= x.pr; S.lugares.push(id); S.mudanza = id; son.fiesta(); pinta(); avisa(`¡${x.n} es tuya! Mañana abrimos ahí.`); },
    mudar(id) { if (!S.lugares.includes(id)) return; S.mudanza = id; son.toc(); pinta(); },
    dormir() { const otra = S.mudanza && S.mudanza !== S.lugar; S.dia++; S.fase = 'ordena'; S.actual = null; S.caja = caja(); S.cajaMal = false; S.hoy.st = []; if (otra) S.lugar = S.mudanza; S.mudanza = null; S.evento = S.manana === undefined ? sortea() : S.manana; S.manana = null;
      if (S.evento) { S.diaEv = S.dia; S.vecesEv = { ...S.vecesEv, [S.evento]: (S.vecesEv?.[S.evento] || 0) + 1 }; S.evNuevo = !S.papeles.includes(S.evento); if (S.evNuevo) S.papeles.push(S.evento); }
      if (otra) { musica(mundo()); guarda(); S.presentar = true; opening(); } else { pinta(); presenta(); } },
    saltar() { Mundo.corta(); },
    libreta() {
      const ks = CLIENTES.map(c => [c, S.clientes[c.id]]);
      const L = logros(), tope = Object.keys(STICKERS).length + Object.keys(SUCURSALES).length + Object.keys(EVENTOS).length, HOJAS = [['clientes', 'Clientes'], ['pedidos', 'Pedidos'], ['album', 'Álbum']]; if (hoja === 'album' && L.nuevo) { L.nuevo = false; pinta(); }
      const cab = `<div class="top"><h2>Tu libreta</h2><button class="b claro" data-a="cerrar">Cerrar</button></div><div class="pest" role="tablist">${HOJAS.map(([k, n]) => `<button role="tab" aria-selected="${hoja === k}" data-a="hoja" data-v="${k}">${n}</button>`).join('')}</div>`;
      if (hoja === 'album') return ventana(cab + `<p class="nota">Tienes ${L.st.length} de ${tope}. Cada uno trae 10 monedas.</p><button class="b claro foto" data-a="compartir">Crear tarjeta para Instagram</button><div class="album">${[...Object.keys(STICKERS), ...Object.keys(SUCURSALES).map(l => 'l:' + l), ...Object.keys(EVENTOS).map(l => 'e:' + l)].sort((a, b) => L.st.includes(b) - L.st.includes(a)).map(k => stk(k)).join('')}</div>`);
      if (hoja === 'pedidos') return ventana(cab + `<p class="nota">${L.enc.length ? `Has cumplido ${L.enc.length} de ${Object.keys(ENCARGOS).length}.` : 'Desde el segundo día, algún cliente llegará con un encargo para otra persona. Aquí guardaré sus historias.'}</p>${L.enc.map(k => `<div class="carta"><div><b>${ENCARGOS[k].n}</b>${ENCARGOS[k].luego}</div></div>`).join('')}`);
      ventana(cab + `${ks.filter(k => k[1]?.n).map(([c, k]) => `<div class="ficha"><img src="${Mundo.retrato(c.id)}" alt=""><div><h3>${c.n}</h3><p class="nota">${plural(k.n, 'visita', 'visitas')}, ${plural(k.cartas, 'carta', 'cartas')} de ${c.cartas.length}</p><p>Regalo favorito: ${k.rg ? REGALOS[c.rg].n.toLowerCase() : 'aún no lo sabes'}</p><p>Papel favorito: ${k.pa ? PAPELES[c.pa].n.toLowerCase() : 'aún no lo sabes'}</p>${c.cartas.slice(0, k.cartas).map(t => `<q>${t}</q>`).join('')}</div></div>`).join('') || '<p>Todavía no conoces a nadie. Cuando entregues tu primera cita a ciegas, anotaré aquí los gustos de cada cliente.</p>'}${(n => n && n < CLIENTES.length ? `<p class="nota">Faltan ${CLIENTES.length - n} por conocer.</p>` : '')(ks.filter(k => k[1]?.n).length)}`);
    },
    compartir() { const f = S.evento ? `eventos/${S.evento}.webp` : `sucursales/${S.lugar}.webp`; foto = { historia: Mundo.foto(1252, 1035) || f, post: Mundo.foto(1248, 840) || f }; tarjeta(); },
    formato(v) { S.tar.f = v; tarjeta(); }, posa(v) { S.tar.pat = v; tarjeta(); }, envuelve(v) { S.tar.pap = v; tarjeta(); },
    async bajar() {
      const f = $('#tarjeta').blob, nom = 'mi-tiendita-patito.jpg'; if (!f) return;
      if (descargas) { try { await descargas.save({ filename: nom, data: f }); son.bien(); pista('¡Lista! Ya puedes subirla a Instagram.'); } catch (e) { pista('No se guardó. También puedes mantener presionada la imagen y elegir guardar.'); } return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); son.bien();
    },
    async enviar() { try { await navigator.share({ files: [new File([$('#tarjeta').blob], 'mi-tiendita-patito.jpg', { type: 'image/jpeg' })], text: texto() }); } catch (e) { if (e.name !== 'AbortError') pista('No se pudo abrir el menú. Mantén presionada la imagen para guardarla.'); } },
    async copiar() { try { await navigator.clipboard.writeText(texto()); son.toc(); pista('Texto copiado.'); } catch (e) { pista(texto()); } },
    mudo() { if (S.mudo) S.mudo = S.sinMusica = false; else if (S.sinMusica) S.mudo = true; else S.sinMusica = true; son.toc(); pinta(); avisa(S.mudo ? 'Todo en silencio' : S.sinMusica ? 'Sin música, solo efectos' : 'Con música y efectos'); },
    hoja(k) { hoja = k; son.toc(); A.libreta(); },
    cerrar() { $('#ventana').close(); },
    nueva() { ventana('<h2>¿Empezar de cero?</h2><p>Se borrarán tus monedas, corazones, cartas y decoraciones.</p><div class="pie" style="padding:4px 0"><button class="b claro" data-a="cerrar">Conservar mi tiendita</button><button class="b" data-a="borrar">Empezar de cero</button></div>'); },
    borrar() { $('#ventana').close(); nueva($('#nombre').value.trim() || 'La tiendita de Patito'); entra(); }
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b.dataset.v); else if (e.target.id === 'ventana') e.target.close(); });
  Mundo.alTocar = g => { if (enTitulo) return; if (S.fase === 'atiende') A.genero(g); };

  /* ---------- Tarjeta para compartir ---------- */
  let foto = null, vez = 0, descargas = null; const incrustada = (() => { try { return self !== top; } catch (e) { return true; } })();
  if (window.claude?.use) window.claude.use('downloads').then(d => { descargas = d; if ($('#tarjeta')) tarjeta(); }).catch(() => {});
  const comparte = (() => { try { return navigator.canShare({ files: [new File(['x'], 'x.jpg', { type: 'image/jpeg' })] }); } catch (e) { return false; } })();
  const pista = t => { const p = $('#pistaT'); if (p) p.textContent = t; };
  const texto = () => `Esta es mi tiendita de libros: ${S.nombre}. Preparo citas a ciegas con libros junto a Patito. ¿Te atreves a una? patitolector.cl`;
  const tarjeta = async () => {
    const L = logros(), mios = Object.keys(STICKERS).filter(k => L.st.includes(k)), t = S.tar = { f: 'historia', pap: S.evento || 'rosa', ...S.tar }; if (!mios.includes(t.pat)) t.pat = mios[mios.length - 1] || null; if (!S.papeles.includes(t.pap)) t.pap = 'rosa'; guarda();
    const ya = $('#tarjeta'), pos = $('#ventana').scrollTop, lados = [...document.querySelectorAll('.tira')].map(e => e.scrollLeft), foco = document.activeElement?.dataset, sel = foco?.a && `[data-a="${foco.a}"]${foco.v ? `[data-v="${foco.v}"]` : ''}`, src = ya?.src || '', puede = descargas || !incrustada;
    ventana(`<div class="top"><h2>Tu tarjeta</h2><button class="b claro" data-a="cerrar">Cerrar</button></div>
      <div class="pest" role="tablist">${[['historia', 'Historia'], ['post', 'Publicación']].map(([k, n]) => `<button role="tab" aria-selected="${t.f === k}" data-a="formato" data-v="${k}">${n}</button>`).join('')}</div>
      <img id="tarjeta" class="${t.f}" alt="Tarjeta de ${S.nombre.replace(/[&<>"]/g, '')} con la foto de la tiendita y sus logros"${src ? ` src="${src}"` : ''}>
      <div class="pie fija">${comparte ? '<button class="b" data-a="enviar">Compartir</button>' : ''}${puede ? `<button class="b${comparte ? ' claro' : ''}" data-a="bajar">Guardar</button>` : ''}<button class="b claro" data-a="copiar">Copiar texto</button></div>
      <p class="nota" id="pistaT" role="status">${puede || comparte ? '' : 'Mantén presionada la imagen, o haz clic derecho, para guardarla.'}</p>
      <h3>Tu Patito</h3>${mios.length ? `<div class="tira">${mios.map(k => `<button aria-label="${STICKERS[k].n}" aria-pressed="${t.pat === k}" data-a="posa" data-v="${k}"><img src="portadas/patito-${k}.webp" alt=""></button>`).join('')}</div>` : '<p class="nota">Cuando ganes tu primer Patito del álbum, aparecerá en la tarjeta.</p>'}
      <h3>El papel</h3><div class="tira">${S.papeles.map(k => `<button aria-label="${PAPELES[k].n}" aria-pressed="${t.pap === k}" data-a="envuelve" data-v="${k}"><i style="background:url(&quot;${papelURI(k)}&quot;) 0 0/34px"></i></button>`).join('')}</div>`);
    $('#ventana').scrollTop = ya ? pos : 0; document.querySelectorAll('.tira').forEach((e, i) => { e.scrollLeft = lados[i] || 0; }); if (ya && sel) $('#ventana').querySelector(sel)?.focus({ preventScroll: true });
    const n = ++vez, uri = s => 'data:image/svg+xml,' + encodeURIComponent(s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"')), citas = Object.values(S.clientes).reduce((a, k) => a + k.n, 0), post = Object.keys(STICKERS).length + Object.keys(SUCURSALES).length + Object.keys(EVENTOS).length;
    const c = await Tarjeta.dibuja({ alto: t.f === 'historia' ? 1920 : 1350, foto: foto[t.f], nombre: S.nombre, fama: FAMA.filter(f => S.corazones >= f[0]).pop()[1], papel: t.pap, cinta: 'ciruela', patito: t.pat && `portadas/patito-${t.pat}.webp`, lugar: S.evento ? EVENTOS[S.evento].n : SUCURSALES[S.lugar].n,
      cifras: [[String(S.corazones), S.corazones === 1 ? 'corazón' : 'corazones', uri(corazon(true))], [String(citas), citas === 1 ? 'cita a ciegas' : 'citas a ciegas', uri('<svg viewBox="0 0 24 24"><path d="M4 9h16v12H4z" fill="#f3a9c6"/><path d="M3 6h18v5H3z" fill="#e58bb0"/><path d="M10.500 6h3v15h-3z" fill="#a34f78"/><path d="M12 6C8 6 5.500 1 9 1s3 5 3 5 0-5 3-5 1 5-3 5z" fill="#a34f78"/></svg>')], [`${L.st.length}/${post}`, 'stickers', uri('<svg viewBox="0 0 24 24"><path d="M12 1l3.200 6.800 7.300 1-5.300 5.200 1.300 7.500L12 17.900l-6.500 3.600 1.300-7.500L1.500 8.800l7.300-1z" fill="#f5c518"/></svg>')]] });
    if (n !== vez) return; c.toBlob(b => { const i = $('#tarjeta'); if (n !== vez || !i) return; i.blob = b; i.src = c.toDataURL('image/jpeg', .92); i.classList.add('lista'); }, 'image/jpeg', .92);
  };
  const presenta = () => { const e = EVENTOS[S.evento]; if (!e || S.fase !== 'ordena') return; son.fiesta();
    ventana(`<div class="evento"><img src="eventos/${S.evento}.webp" alt=""><h2>${e.n}</h2><p>${e.d}</p><div class="especial"><b>Hoy</b>${e.regla}</div>${S.evNuevo && !e.papel ? `<p class="nota">Papel nuevo para ti: ${PAPELES[S.evento].n.toLowerCase()}.</p>` : ''}<button class="b" data-a="cerrar" autofocus>¡A celebrar!</button></div>`); };
  // El opening: la calle, el cartel que gira y Patito preparando los pedidos. Se ve al entrar y al cambiar de sucursal.
  const opening = () => {
    const c = $('#cine'), v = $('#velo'); $('#barra').hidden = $('#panel').hidden = true; c.hidden = false; c.classList.remove('sale'); v.style.opacity = 1; c.querySelector('button').focus({ preventScroll: true });
    Mundo.opening(() => { c.classList.add('sale'); setTimeout(() => { if (c.classList.contains('sale')) c.hidden = true; }, 750); $('#barra').hidden = $('#panel').hidden = false; pinta(); const pre = S.presentar; S.presentar = false; if (S.evento && pre) presenta(); else if (S.dia > 1 && S.fase === 'ordena') avisa(`${S.evento ? EVENTOS[S.evento].n + '. ' : ''}Hoy abrimos en: ${SUCURSALES[S.lugar].n.toLowerCase()}`); }, o => { v.style.opacity = o; }, k => son[k]());
  };
  addEventListener('keydown', e => { if (e.key === 'Escape' && Mundo.peli) Mundo.corta(); });
  const entra = () => { $('#titulo').hidden = true; musica(mundo()); enTitulo = false; opening(); };
  const hay = !!S; if (S?.v === 1) convierte(); if (S) Object.keys(REGALOS).forEach(k => { if (!REGALOS[k].pr && !S.regalos.includes(k)) S.regalos.push(k); }); if (!S) nueva('La tiendita de Patito'); if (!S.lugares) { S.lugares = ['jardin', 'atardecer']; S.lugar = 'atardecer'; }
  $('#nombre').value = S.nombre;
  $('#nombre').addEventListener('input', e => { S.nombre = e.target.value.trim() || 'La tiendita de Patito'; clearTimeout(ta); ta = setTimeout(mundo, 250); });
  const bt = $('#abrir .b'); bt.disabled = false; bt.textContent = hay ? `Continuar el día ${S.dia}` : 'Abrir mi tiendita'; $('#abrir .enlace').hidden = !hay;
  $('#abrir').addEventListener('submit', e => { e.preventDefault(); son.puerta(); entra(); });
  addEventListener('resize', encuadre);
  mundo(); encuadre();
})();
