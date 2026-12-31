// Reglas del juego. Un día: ordenar → abrir → atender → empacar → entregar → noche.
(() => {
  const CLAVE = 'tiendita-patito-v1';
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  // La tienda siempre es “La tiendita de” y quien juega elige su nombre
  const limpio = t => t.replace(/^\s*(la\s+)?tiendita\s+de\s+/i, '').trim().slice(0, 18).trim() || 'Patito';
  const quien = () => limpio(S.nombre);
  const al = a => a[Math.floor(Math.random() * a.length)];
  const mezcla = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const cli = id => CLIENTES.find(c => c.id === id);

  let S = null;
  try { S = JSON.parse(localStorage.getItem(CLAVE)); if (S && ![1, 2].includes(S.v)) S = null; } catch (e) { S = null; }
  const guarda = () => { S.ultFecha = new Date().toDateString(); try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch (e) { /* sin guardado */ } };

  /* ---------- Sonido ---------- */
  let ac;
  const nota = (f, t = 0, d = .18, v = .07) => { v *= S?.son ? S.son.e : 1; if (S?.mudo || !v) return; try { ac = ac || new (window.AudioContext || webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + t; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .012); g.gain.exponentialRampToValueAtTime(.0001, n + d); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + d); } catch (e) { /* sin audio */ } };
  const son = { cinta: () => [880, 988, 1175, 1397].forEach((f, i) => nota(f, i * .045, .12, .045)), rasga: () => { for (let i = 0; i < 9; i++) nota(180 + Math.random() * 520, i * .028, .05, .05); }, sello: () => { nota(150, 0, .16, .16); nota(95, .02, .2, .14); nota(880, .14, .25, .04); }, toc: () => nota(520, 0, .08, .04), bien: () => { nota(659); nota(988, .09); }, mal: () => { nota(330, 0, .16, .05); nota(277, .1, .2, .05); }, puerta: () => { nota(1319, 0, .5); nota(1047, .16, .6); }, fiesta: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, i * .1, .32)) };

  /* ---------- Estado ---------- */
  // Elige una frase evitando las que salieron hace poco
  const di = (k, a) => { const D = S.di = S.di || {}, r = D[k] = D[k] || [], ix = a.map((_, i) => i), libres = ix.filter(i => !r.includes(i)), i = al(libres.length ? libres : ix); r.push(i); while (r.length > Math.floor(a.length * .7)) r.shift(); return a[i]; };
  // Las pistas con que llegó esta copia del libro
  const pis = l => (S.pis?.[l.id] || [0, 0, 0]).map((i, k) => l.v[k][i] || l.v[k][0]);
  const caja = (box = []) => {
    const meta = S.generos.length * (S.dia === 1 ? 2 : 3), hay = Tienda.lista(), usados = new Set([...S.stock, ...box]), V = S.visto = S.visto || {}, P = S.pis = S.pis || {};
    while (S.stock.length + box.length < meta) {
      const cuenta = g => [...S.stock, ...box].filter(i => LIBROS[i].g === g).length;
      const ops = S.generos.map(g => [cuenta(g), hay.filter(l => l.g === g && !usados.has(l.id))]).filter(o => o[1].length).sort((a, b) => a[0] - b[0]);
      if (!ops.length) break;
      // Vuelven primero las citas que hace más tiempo no se ven, y con otras pistas
      const f = ops[0][1], nuevas = f.filter(l => !(l.id in V)), l = al(nuevas.length ? nuevas : f.sort((a, b) => V[a.id] - V[b.id]).slice(0, 2)), antes = P[l.id];
      P[l.id] = l.v.map((v, k) => al(v.map((_, i) => i).filter(i => !antes || i !== antes[k]))); V[l.id] = S.dia; usados.add(l.id); box.push(l.id);
    }
    return mezcla(box);
  };
  const nueva = nombre => {
    S = { son: S?.son || { est: 'lugar', amb: [], m: .8, a: .8, e: .8 }, v: 2, nombre, fase: 'ordena', dia: 1, monedas: 20, corazones: 0, stock: [], caja: [], generos: ['romance', 'misterio', 'romantasy', 'cozy'], papeles: ['kraft', 'rosa', 'celeste'], regalos: Object.keys(REGALOS).filter(k => !REGALOS[k].pr), deco: [], cintas: ['crema', 'ciruela', 'sol', 'mar'], monos: ['clasico'], sitios: {}, lugar: 'atardecer', lugares: ['jardin', 'atardecer'], mudanza: null, clientes: {}, cola: [], actual: null, paq: null, res: null, gen: 'romance', hoy: { m: 0, c: 0, n: 0, cartas: [] }, mudo: false };
    S.caja = caja(); S.guia = true;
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
  // Completa lo que falta en partidas de versiones anteriores
  const repara = () => {
    // Si se borró la copia del stock, se sueltan las citas que ya no se reconocen
    const sirve = i => !!LIBROS[i]; S.stock = S.stock.filter(sirve); S.caja = S.caja.filter(sirve); Object.values(S.clientes).forEach(k => { if (k.li) k.li = k.li.filter(x => sirve(x[0])); }); if (S.club && !S.club.ops.every(sirve)) S.club = null; if (S.reto?.libro != null && !sirve(S.reto.libro)) S.reto = null; if (S.paq && !sirve(S.paq.libro)) { S.paq = S.res = S.queda = null; if (['empaca', 'entrega'].includes(S.fase)) S.fase = 'atiende'; }
    if (S.mia?.paso === 3) { if (sirve(S.mia.l)) S.mia.abre = null; else S.mia = null; }
    S.son = S.son || { est: S.sinMusica ? 'silencio' : 'lugar', amb: [], m: .8, a: .8, e: .8 }; S.sinMusica = false; Musica.volumen(S.son.m * 1.25, S.son.a * 1.25);
    S.recetas = S.recetas || []; S.artes = S.artes || []; if (S.cafe && !S.cafe.n2) Object.assign(S.cafe, { n2: 1, paso: 0, mia: Cafe.vacia(), dib: 'corazon', pideDib: DIBUJOS.corazon.pide[0] }), S.cafe.res = null;
    S.cintas = S.cintas || ['crema', 'ciruela', 'sol', 'mar']; S.monos = S.monos || ['clasico'];
    Object.keys(PAPELES).forEach(k => { const p = PAPELES[k]; if (p.suc && S.lugares?.includes(p.suc) && !S.papeles.includes(k)) S.papeles.push(k); });
    S.hist = S.hist || {}; S.sitios = S.sitios || { farol: 'f', gato: 'a', mesita: 'b', estanque: 'e' };
    S.deco.forEach(k => { if (DECO[k].sitio && !(k in S.sitios)) S.sitios[k] = null; }); for (const k in S.sitios) if (!S.deco.includes(k)) delete S.sitios[k];
    // Algunas citas cambiaron de librero: si aún no lo tienes, se cambian por otra parecida.
    const usados = new Set([...S.stock, ...S.caja]), cambia = i => { const l = LIBROS[i]; if (S.generos.includes(l.g)) return i; const hay = Tienda.lista(), o = hay.find(x => ['romance', 'romantasy'].includes(x.g) && !usados.has(x.id) && x.m.some(m => l.m.includes(m))) || hay.find(x => x.g === 'romance' && !usados.has(x.id)); if (!o) return i; usados.add(o.id); return o.id; };
    S.stock = S.stock.map(cambia); S.caja = S.caja.map(cambia); if (S.paq && !S.stock.includes(S.paq.libro)) { S.paq.libro = cambia(S.paq.libro); if (S.fase === 'empaca') { S.fase = 'atiende'; S.paq = null; } }
  };
  // Al empezar el día, lo que se agotó en la tienda deja su lugar a otra cita
  const repone = () => { if (S.fase !== 'ordena') return; const hay = new Set(Tienda.lista().map(l => l.id)), va = i => hay.has(i), n = S.stock.length + S.caja.length; S.stock = S.stock.filter(va); const c = S.caja.filter(va); if (S.stock.length + c.length < n) { if (S.caja[0] !== c[0]) S.elige = null; const x = caja([...c]); S.caja = [...c, ...x.filter(i => !c.includes(i))]; } };
  // Los e-books tienen su propia vitrina: los demás libreros definen el encuadre
  const estantes = () => S.generos.filter(g => g !== 'ebook').length, por = l => l.e || l.g;
  const conoce = id => S.clientes[id] || (S.clientes[id] = { n: 0, rg: false, pa: false, cartas: 0 });

  /* ---------- Cariño, mañanas y tu cita ---------- */
  const am = k => k.am ?? k.n * 4, nivel = k => CARINO.filter(c => am(k) >= c[0]).length - 1;
  // Suma cariño. Al pasar de nivel, el cliente te lo dice: amigos trae un recuerdo; grandes amigos, un secreto.
  const quiere = (id, n) => { const k = conoce(id), a = nivel(k); k.am = am(k) + n; if (nivel(k) > a) { S.lazo = [id, nivel(k)]; S.monedas += nivel(k) * 10; } };
  const diaMes = () => (S.dia - 1) % 30 + 1, diaDe = id => (diaCumple(CLIENTES.findIndex(c => c.id === id)) - 1) % 30 + 1;
  const festejado = () => CLIENTES.find(c => (c.desde || 0) <= S.dia && diaDe(c.id) === diaMes())?.id;
  const trae = () => { const f = TIENDA().filter(x => ['papeles', 'monos', 'cintas'].includes(x[0]) && !x.falta).slice(0, 8), x = al(f); if (!x) { S.monedas += 25; return '25 monedas'; } S[x[0]].push(x[1]); return x[2][0].toLowerCase() + x[2].slice(1); };
  const gana = p => { if (p === 'cosa') return trae(); S.monedas += p; return p + ' monedas'; };
  // La sorpresa de cada mañana: nunca del mismo tipo que ayer, y la que hace más tiempo no sale
  const sorprende = () => {
    const U = S.mans = S.mans || [], q0 = MANANAS[U[U.length - 1]]?.q, libres = MANANAS.map((_, i) => i).filter(i => MANANAS[i].q !== q0 && !U.includes(i)), i = al(libres.length ? libres : MANANAS.map((_, i) => i).filter(i => MANANAS[i].q !== q0)); U.push(i); if (U.length > 14) U.shift();
    const con = Object.keys(S.clientes).filter(id => S.clientes[id].n), adorno = { papel: al(S.papeles), cinta: al(S.cintas), mono: al(S.monos) }; S.manana1 = { i, de: con.length ? al(con) : 'bruno', abre: 0, listo: false, da: null, resp: null, ...adorno };
  };
  // Tu cita: un libro del catálogo que calce con tus respuestas y que no te haya tocado
  const eligeMia = (r, pantalla) => { const ya = S.mias = S.mias || [], val = l => (por(l) === r.g ? 3 : 0) + (l.m.includes(r.m) ? 2 : 0), del = Tienda.lista().filter(l => (l.g === 'ebook') === !!pantalla && l.hay !== false), hay = del.length ? del : Tienda.lista(), lib = hay.filter(l => !ya.includes(l.id)), base = lib.length ? lib : hay, max = Math.max(...base.map(val)), l = al(base.filter(x => val(x) === max)); ya.push(l.id); if (ya.length > 40) ya.shift(); return l; };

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
    const U = S.ultEnc = S.ultEnc || [], falta = hay.filter(k => !L.enc.includes(k)), e = al(falta.length ? falta : hay.filter(k => !U.includes(k))); if (!e) return null; U.push(e); if (U.length > 8) U.shift();
    return { id, enc: e, g: ENCARGOS[e].g, m: ENCARGOS[e].m, rg: al(S.regalos.filter(r => REGALOS[r].f === ENCARGOS[e].f)), pa: null, lineas: [di('enc', LLEGA_ENCARGO), ...ENCARGOS[e].pide], claro: false };
  };

  const recuerdo = k => { const [l, c] = al(k.li), t = c >= 5 ? 'bien' : c >= 3 ? 'medio' : 'mal'; return di('mem' + t, MEMORIA[t]).replace('%', LIBROS[l].c); };
  const siguiente = () => {
    S.paq = S.res = null; if (S.queda) { S.cafe = pedido(S.queda, S.lleva); S.queda = null; S.actual = null; S.lector = null; S.fase = 'cafe'; return; }
    if (S.lector) S.lector.di = di('lee', RINCON.lee);
    if (!S.cola.length) { S.actual = null; S.fase = 'noche'; if (S.lector) S.hoy.lector = S.lector.id; S.lector = null; if (S.evento) { const L = logros(); L.ev = L.ev || []; if (!L.ev.includes(S.evento)) L.ev.push(S.evento); } S.manana = sortea(); S.guia = false; S.visita = tocan(); return; }
    const id = S.cola.shift(), c = cli(id), k = conoce(id), stock = S.stock.map(i => LIBROS[i]);
    const fiesta = S.dia > 1 && !!k.n && festejado() === id;
    const esp = !fiesta && S.dia > 1 && !S.hoy.enc && (!S.cola.length || Math.random() < .4) && cumple(id);
    if (esp) { S.hoy.enc = true; S.actual = esp; S.fase = 'atiende'; S.gen = S.generos[0]; son.puerta(); return; }
    const ev = EVENTOS[S.evento], moda = ev?.g ? stock.filter(l => ev.g.includes(l.g)) : [], suyos = moda.length && Math.random() < .75 ? moda : stock.filter(l => c.g.includes(l.g)), l = al(suyos.length ? suyos : stock), m = al(l.m);
    const tiene = S.regalos.includes(c.rg) && !(k.rg && Math.random() < .25), rg = tiene ? c.rg : al(S.regalos), otro = k.pa && Math.random() < .35, pa = otro ? al(S.papeles) : S.papeles.includes(c.pa) ? c.pa : null;
    // El regalo se insinúa entre las demás frases, en cualquier orden.
    const lineas = mezcla([di('g' + l.g, GENEROS[l.g].pide), di('m' + m, ANIMOS[m].pide), rg === c.rg && k.rg && Math.random() < .3 ? di('ya', YA_SABES) : di('f' + REGALOS[rg].f, FAMILIAS[REGALOS[rg].f].pide), ...(pa && (!k.pa || otro) ? [di('p' + pa, PAPELES[pa].pides)] : [])]);
    lineas.unshift(ev && Math.random() < .6 ? di('ev' + S.evento, ev.hola) : k.li?.length && Math.random() < .45 ? recuerdo(k) : k.ult && Math.random() < .2 ? di('vuelve', VUELVE).replace('%', k.ult) : k.n && nivel(k) && Math.random() < .35 ? di('nom', SALUDOS).replace('%', () => esc(quien())) : k.n ? di('h' + id, c.holas) : c.hola);
    S.actual = { id, g: l.g, m, rg, pa, lineas, claro: !!S.guia && !S.hoy.n, fiesta };
    if (fiesta) lineas[0] = di('fiesta', ['¡Hoy es mi cumpleaños! No pienso pasarlo sin un libro.', 'Hoy cumplo años. ¿Cuántos? Los suficientes para dos tortas.', 'Me quise regalar una cita a ciegas. ¡Es mi cumpleaños!', 'Pedí un deseo y mis patas me trajeron hasta aquí. ¡Cumplo años!']);
    else if (nivel(k) >= 2 && !S.hoy.trae && Math.random() < .3) { S.hoy.trae = id; const m = 6 + Math.floor(Math.random() * 7); S.monedas += m; S.actual.trae = [di('regalito', REGALITO), m]; }
    S.fase = 'atiende'; S.gen = S.generos[0]; son.puerta();
  };

  /* ---------- El rincón de lectura ---------- */
  const pedido = (id, libro) => {
    const R = Object.keys(RECETAS), se = S.recetas || [], az = Math.random(), dibujo = al(Object.keys(DIBUJOS)), base = { id, libro, paso: 0, n2: 1, mia: Cafe.vacia(), res: null, dib: dibujo, pideDib: di('dib' + dibujo, DIBUJOS[dibujo].pide) };
    if (az < .3 || !S.hoy.tazas && S.dia % 3 === 2) { const faltan = R.filter(r => !se.includes(r)), r = faltan.length && Math.random() < .7 ? al(faltan) : null; return { ...base, libre: true, antojo: r, nivel: 'casi', lineas: [di('q', RINCON.queda), r ? di('anp', ANTOJO.pista).replace('PISTA', RECETAS[r].pista) : di('anl', ANTOJO.libre)] }; }
    if (az < .5 && se.length) { const r = al(se), q = RECETAS[r], T = TAZA, nivel = al(Object.keys(T.nivel)), dulce = Math.floor(Math.random() * 4), leche = q.l || al(Object.keys(T.leche).filter(l => q.b !== 'blanca' || l !== 'sola')); return { ...base, pideRec: r, b: q.b, nivel, leche, dulce, toque: q.t, lineas: [di('q', RINCON.queda), di('anr', ANTOJO.receta).replace('NOMBRE', q.n), di('n' + nivel, T.nivel[nivel].pide), ...(q.l ? [] : [di('l' + leche, T.leche[leche].pide)]), di('d' + dulce, T.dulce[dulce])] }; }
    const k = conoce(id), T = TAZA, b = Math.random() < .75 ? SU_TAZA[id] : al(Object.keys(T.bebida)), toque = al(VAN[b]), leche = b === 'te' && ['limon', 'menta'].includes(toque) ? 'sola' : al(Object.keys(T.leche).filter(l => b !== 'blanca' || l !== 'sola')), nivel = al(Object.keys(T.nivel)), dulce = Math.floor(Math.random() * 4), siempre = k.taza && b === SU_TAZA[id] && Math.random() < .5;
    return { ...base, b, nivel, leche, dulce, toque, lineas: [di('q', RINCON.queda), siempre ? di('s', RINCON.siempre) : di('b' + b, T.bebida[b].pide), di('n' + nivel, T.nivel[nivel].pide), di('l' + leche, T.leche[leche].pide), di('d' + dulce, T.dulce[dulce]), di('t' + toque, T.toque[toque].pide)] };
  };

  /* ---------- Historias, club de lectura y cita del día ---------- */
  const esClub = () => S.dia % 7 === 4;
  const tocan = () => { // qué pareja viene esta noche, si hay un capítulo listo
    if (esClub()) return null; const L = Object.keys(HISTORIAS).filter(k => { const h = HISTORIAS[k], i = S.hist[k]?.c || 0; return i < h.caps.length && h.quien.every(id => (S.clientes[id]?.n || 0) >= CAPITULO_VISITAS[i]); });
    if (!L.length) return null; const min = Math.min(...L.map(k => S.hist[k]?.c || 0)), vistos = L.filter(k => S.hist[k]?.c), k = al(vistos.length && Math.random() < .5 ? vistos : L.filter(k => (S.hist[k]?.c || 0) === min)); return k;
  };
  const club = () => { // un solo libro cumple con las tres peticiones
    const mios = Tienda.lista().filter(l => S.generos.includes(l.g)), l = al(mios.filter(l => l.m.length > 1)), [a, b] = mezcla(l.m), no = al(S.generos.filter(g => g !== l.g)), sirve = x => x.m.includes(a) && x.m.includes(b) && x.g !== no;
    const malos = mezcla(mios.filter(x => !sirve(x))), casi = [malos.find(x => x.g === no && x.m.includes(a) && x.m.includes(b)) || malos.find(x => x.g === no), malos.find(x => x.m.includes(a) && !x.m.includes(b)), malos.find(x => x.m.includes(b) && !x.m.includes(a))].filter(Boolean), ops = [...new Set([l, ...casi, ...malos])].slice(0, 6);
    const con = Object.keys(S.clientes).filter(id => S.clientes[id].n), quien = mezcla(con.length > 2 ? con : CLIENTES.slice(0, 10).map(c => c.id)).slice(0, 3);
    return { dia: S.dia, quien, a, b, no, ops: mezcla(ops).map(x => x.id), pide: [al(ANIMOS[a].pide), al(ANIMOS[b].pide), NO_QUIERE[no]], sel: null, res: null };
  };
  const fecha = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const ayer = () => { const d = new Date(); d.setDate(d.getDate() - 1); return fecha(d); };
  const enPalabras = () => new Date().toLocaleDateString('es-CL', { day: 'numeric', month: 'long' });
  // La misma fecha produce la misma cita para todo el mundo.
  // Se elige por sorteo entre las citas con stock: si entra o se agota otra, la elegida casi nunca cambia.
  const retoDe = f => {
    const ids = S.reto?.f === f && S.reto.cat, C = (ids || Tienda.lista().map(l => l.id)).map(i => LIBROS[i]).filter(Boolean), sorteo = (a, k) => { const h = l => { let s = 7; for (const c of k + l.sku + f) s = Math.imul(s ^ c.charCodeAt(0), 16777619) >>> 0; s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d); s = Math.imul(s ^ s >>> 12, 0x297a2d39); return (s ^ s >>> 15) >>> 0; }; return [...a].sort((x, y) => h(x) - h(y)); };
    let s = 7; for (const c of 'patito' + f) s = Math.imul(s ^ c.charCodeAt(0), 16777619) >>> 0; const az = () => { s = s + 0x6D2B79F5 >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const a1 = a => a[Math.floor(az() * a.length)], mz = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(az() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const l = sorteo(C, 'a')[0], m = a1(l.m), fam = a1(Object.keys(FAMILIAS)), hermano = sorteo(C.filter(x => x.g === l.g && !x.m.includes(m)), 'b')[0], primo = sorteo(C.filter(x => x.g !== l.g && x.m.includes(m)), 'c')[0], lejos = sorteo(C.filter(x => x.g !== l.g && !x.m.includes(m) && x !== primo), 'd'), libros = mz([l, hermano, primo, ...lejos].filter(Boolean).slice(0, 4)).map(x => x.id);
    const reg = k => a1(Object.keys(REGALOS).filter(r => REGALOS[r].f === k)), regalos = mz([reg(fam), ...mz(Object.keys(FAMILIAS).filter(k => k !== fam)).slice(0, 3).map(reg)]), ajena = a1(sorteo(C.filter(x => x.g !== l.g && por(x) !== por(l)), 'e')[0].v.flat());
    return { l, m, fam, libros, regalos, ajena, pistas: l2 => mz([...LIBROS[l2].v.map(v => a1(v)), ajena]), lineas: [a1(GENEROS[l.g].pide), a1(ANIMOS[m].pide), a1(FAMILIAS[fam].pide)] };
  };
  const reto = () => { if (S.reto?.f !== fecha() || (!S.reto.cat && S.reto.cor === null)) S.reto = { f: fecha(), cat: Tienda.lista().map(l => l.id), racha: S.reto?.racha || 0, mejor: S.reto?.mejor || 0, ult: S.reto?.ult || '', paso: 0, libro: null, regalo: null, pista: null, cor: null }; return S.reto; };
  const retoHecho = () => S.reto?.f === fecha() && S.reto.cor !== null;

  const empacar = id => {
    const l = LIBROS[id], suyas = l.v.flat(), ajenas = mezcla(LIBROS.filter(o => o.g !== l.g && por(o) !== por(l))).slice(0, 2).map(o => al(o.v.flat().filter(t => !suyas.includes(t))));
    S.paq = { libro: id, papel: 'kraft', cinta: S.ultCinta || 'ciruela', mono: S.ultMono || 'clasico', pistas: [], regalos: [], sello: null, tab: 'pistas', ops: mezcla([...pis(l).map(t => [t, 'ok']), ...ajenas.map(t => [t, 'ajena'])]) };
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
    if (k.am === undefined) k.am = k.n * 4; k.n++; k.ult = l.c; k.li = [...(k.li || []), [l.id, cor]].slice(-6); quiere(a.id, cor + (a.fiesta ? 5 : 0)); if (a.fiesta) S.monedas += 10; if (!a.enc && a.rg === c.rg && rgOk) k.rg = true; if (a.pa && a.pa === c.pa) k.pa = true;
    let carta = false; if (a.enc) { if (cor >= 4) { if (!L.enc.includes(a.enc)) L.enc.push(a.enc); S.hoy.cartas.push([a.id, a.enc]); carta = true; } } else if (cor === 5 && k.cartas < c.cartas.length) { S.hoy.cartas.push([a.id, k.cartas]); k.cartas++; carta = true; }
    S.stock = S.stock.filter(i => i !== p.libro); S.monedas += pago + doble + extra; S.corazones += cor; S.hoy.m += pago + doble + extra; S.hoy.c += cor; S.hoy.n++; if (l.g === 'ebook' && cor >= 3) S.hoy.eb = [l.id, a.id];
    S.res = { abre: null, cor, f, papel, exacto, doble, extra, pago, carta, frase: cor === 5 ? Math.random() < .45 ? di('c' + c.id, c.bien) : di('bien', FRASES.bien) : cor >= 3 ? di('medio', FRASES.medio) : di('mal', FRASES.mal) };
    // Algunos se quedan a leer aquí mismo: uno o dos al día
    S.queda = null; if (S.dia > 1 && cor >= 3 && (S.hoy.cafes || 0) < 2 && (Math.random() < .35 || (!S.hoy.cafes && !S.cola.length))) { S.queda = a.id; S.lleva = l.id; S.hoy.cafes = (S.hoy.cafes || 0) + 1; }
    S.fase = 'entrega'; son.bien(); setTimeout(() => Mundo.corazones(cor), 500);
  };

  const TIENDA = () => [
    ...Object.entries(PRECIO_GENERO).map(([id, pr]) => ['generos', id, `Librero de ${GENEROS[id].n.toLowerCase()}`, pr, `Suma ${Tienda.lista().filter(l => l.g === id).length} citas nuevas`]),
    ...Object.entries(REGALOS).filter(r => r[1].pr).map(([id, r]) => ['regalos', id, r.n, r.pr, 'Regalo literario']),
    ...Object.entries(PAPELES).filter(r => r[1].pr).map(([id, r]) => ['papeles', id, `Papel ${r.n[0].toLowerCase() + r.n.slice(1)}`, r.pr, 'Para envolver', r.cor]),
    ...Object.entries(MONOS).filter(r => r[1].pr).map(([id, r]) => ['monos', id, `Moño ${r.n.toLowerCase()}`, r.pr, 'Queda para siempre', r.cor]),
    ...Object.entries(CINTA_NUEVA).map(([id, r]) => ['cintas', id, `Cinta ${r.n.toLowerCase()}`, r.pr, 'Color para tus moños', r.cor]),
    ...Object.entries(DECO).map(([id, r]) => ['deco', id, r.n, r.pr, 'Para decorar afuera', r.cor])
  ].filter(x => !S[x[0]].includes(x[1])).map(x => { x.falta = Math.max(0, (x[5] || 0) - S.corazones); return x; }).sort((a, b) => a.falta - b.falta || a[3] - b[3]);

  /* ---------- Vistas ---------- */
  // La portada de cada cita. Al ordenar va en blanco hasta que el jugador elige un Patito.
  const tapa = (l, t = 'div', x = '') => t === 'button' ? `<button class="cita" ${x}><img class="tapa" src="portadas/${l.g}.webp" alt=""><span>${esc(l.c)}</span></button>` : `<img class="tapa" src="portadas/${l.g}.webp" alt="">`;
  const CORTO = { historica: 'Histórica' };
  const patito = g => `<img src="portadas/patito-${g}.webp" alt="">`;
  const enBlanco = g => `<div class="tapa secreta${g ? '' : ' blanca'}"${g ? ` style="background-color:${PORTADAS[g]}"` : ''}>${g ? patito(g) : ''}</div>`;
  // Los Patitos cambian de lugar con cada cita, para que no baste con recordar el orden.
  const baraja = id => [...S.generos].sort((a, b) => (a.charCodeAt(2) * 31 + a.length * 17) * (id + 7) % 101 - (b.charCodeAt(2) * 31 + b.length * 17) * (id + 7) % 101);
  const enlace = (l, t = 'Ver esta cita y armar mi carrito', k = 'enlace') => { const x = l.hay === false ? Tienda.parecida(l) : l; if (window.APP && (x || l).g === 'ebook') return ''; /* Google Play no permite llevar a comprar libros digitales fuera de su tienda */ return `<a class="${k}" href="https://patitolector.cl/${x ? '#cita=' + x.sku : ''}" target="_blank" rel="noopener">${x === l ? t : x ? 'Esta ya encontró casa. Ver una parecida' : 'Visitar patitolector.cl'}</a>`; };
  // Una revelación por día, y el título solo lo ve quien la abre
  const puedeVer = () => S.fase === 'entrega' && S.hoy.rev === undefined && typeof S.res.abre !== 'number' && S.res.cor >= 3;
  const invita = l => window.APP && l.g === 'ebook' ? '' : `<div class="revela"><img src="logo.png" alt=""><div><b>Patito</b><p>${S.res.inv}</p></div>${enlace(l, 'Vivir mi revelación', 'b')}${l.hay === false ? '' : '<small>Esta misma cita existe de verdad. Al abrirla en la tienda, Patito te sugiere con qué acompañarla y armas tu carrito.</small>'}</div>`;
  const gen = (g, a, on = true, x = '') => `<button class="gen${on ? '' : ' off'}" style="--c:${GENEROS[g].c}" data-a="${a}" data-v="${g}" ${x}>${GENEROS[g].n}</button>`;
  const placa = id => id ? `<div class="placa">${cli(id).n}</div>` : '<div class="placa patito">Patito</div>';
  const marco = (pl, cuerpo, pie = '') => pl + `<div class="cuerpo">${cuerpo}</div>` + (pie ? `<div class="pie">${pie}</div>` : '');

  const SEC = [['regalos', 'Regalos'], ['papeles', 'Papeles'], ['monos', 'Moños'], ['generos', 'Libreros'], ['deco', 'Decoración'], ['lugares', 'Sucursales']]; let sec = 'regalos';
  const enSec = x => (x[0] === 'cintas' ? 'monos' : x[0]) === sec;
  const muestra = ([t, k]) => t === 'regalos' ? icono(k) : t === 'papeles' ? `<i class="muestra" style="background:url(&quot;${papelURI(k)}&quot;) 0 0/30px"></i>` : t === 'monos' ? mono(k, CINTAS[S.ultCinta || 'ciruela']) : t === 'cintas' ? mono('clasico', CINTAS[k]) : '';
  const puedeAbrir = id => !S.lugares.includes(id) && S.corazones >= SUCURSALES[id].cor;
  const lugares = () => `<div class="sucs">${Object.entries(SUCURSALES).map(([id, x]) => { const mia = S.lugares.includes(id), va = (S.mudanza || S.lugar) === id, falta = x.cor - S.corazones;
    return `<div class="suc${mia || falta <= 0 ? '' : ' falta'}"><img src="sucursales/${id}.webp" alt=""><b>${x.n}</b><small>${x.d}</small>${va ? `<p>${S.lugar === id ? 'Estás aquí' : 'Mañana abrimos aquí'}</p>` : mia ? `<button class="va" data-a="mudar" data-v="${id}" aria-label="Abrir mañana en ${x.n}">Ir mañana</button>` : falta > 0 ? `<p>Te faltan ${plural(falta, 'corazón', 'corazones')}</p>` : `<button data-a="sucursal" data-v="${id}" ${S.monedas < x.pr ? 'disabled' : ''} aria-label="Abrir ${x.n} por ${x.pr} monedas">${moneda}${x.pr}</button>`}</div>`; }).join('')}</div>`;
  // Desenvolver: tres tirones, los mismos para los clientes, tu cita y el paquete de la mañana
  const di0 = (k, n) => ABRE[k][n % ABRE[k].length];
  const PASO = [['Tirar de la cinta', 'Primero, la cinta'], ['Rasgar el papel', 'Ahora, el papel'], ['Sacar el libro', 'Falta poquito']];
  const desenvuelve = (n, t) => `<div class="dice"><p>${t}</p></div><div class="tirones" role="img" aria-label="Paso ${n + 1} de 3">${PASO.map((p, i) => `<i class="${i < n ? 'ya' : i === n ? 'va' : ''}"></i>`).join('')}</div><p class="nota centro">${PASO[n][1]}. También puedes tocar el paquete.</p>`;
  const tiron = (n, u) => `<button class="b claro" data-a="deuna">Abrir de una vez</button><button class="b" data-a="tirar">${n === 2 && u ? u : PASO[n][0]}</button>`;
  const saludo = () => { const s = S.manana1, f = S.dia > 1 && festejado(), hay = f && S.clientes[f]?.n; return `${S.llegaEb ? `<div class="especial"><b>¡Llegó la vitrina de e-books!</b>Algunos vecinos leen en e-reader. Si una pista habla de pantallas, ponle el Patito ${PATITOS.ebook}.</div>` : ''}${s && !s.listo ? `<button class="visita ${{ carta: 'club', paquete: 'taza', visita: 'reto' }[MANANAS[s.i].q]}" data-a="manana"><span><b>${{ carta: 'Llegó una carta', paquete: 'Un paquete misterioso', visita: 'Una visita muy rara' }[MANANAS[s.i].q]}</b>${{ carta: 'Tiene una huellita en vez de estampilla.', paquete: 'Estaba en la puerta cuando abrimos.', visita: 'No dice su nombre. Dice que es temprano para nombres.' }[MANANAS[s.i].q]}</span></button>` : ''}${hay ? `<p class="nota">Hoy ${cli(f).n} está de cumpleaños. Seguro pasa por aquí.</p>` : ''}`; };
  const tarjetaMia = () => S.mia?.paso === 3 ? '<button class="visita mia" data-a="mia"><span><b>Tu cita a ciegas</b>Sigue sobre el mesón, con tu nombre.</span></button>' : '<button class="visita mia" data-a="mia"><span><b>Hoy la cita es para ti</b>Patito te hace tres preguntas y te envuelve un libro.</span></button>';
  const PANEL = {
    ordena() { const man = saludo();
      if (!S.caja.length) return marco(placa(), `<div class="dice"><p>${S.dia === 1 ? '¡Quedó precioso! Cada libro en su lugar. Cuando quieras, damos vuelta el cartel.' : PATITO_DICE.listo[S.dia % PATITO_DICE.listo.length]}</p></div>`, '<button class="b" data-a="abrir">Abrir la tiendita</button>').replace('</div></div>', `</div>${man}${S.dia > 1 ? tarjetaReto() + '<button class="enlace" data-a="decorar">Decorar mi tiendita</button>' : ''}</div>`);
      const l = LIBROS[S.caja[0]];
      return marco(placa(), `<div class="dice"><p>${S.rota && S.elige == null ? `Cambié ${plural(S.rota, 'cita', 'citas')} de los libreros, para tener novedades. ¿Me ayudas a vestir ${S.caja.length === 1 ? 'esta' : `estas ${S.caja.length}`}?` : S.dia === 1 && !S.stock.length ? '¡Llegó nuestra primera caja! Lee las pistas de cada libro y guárdalo en su estante.' : `${PATITO_DICE.otra[(S.dia * 3 + S.caja.length) % PATITO_DICE.otra.length]} ${S.caja.length === 1 ? 'Es la última.' : `Quedan ${S.caja.length} en la caja.`}`}</p></div>${man}
        <div class="libro">${enBlanco(S.elige)}<div><h3>¿De qué género es?</h3><ul class="lista">${pis(l).map(p => `<li>${p}</li>`).join('')}</ul></div></div>
        <div class="patitos${S.generos.length > 6 ? ' chicos' : ''}" style="--n:${S.generos.length === 4 ? 4 : 3}" role="group" aria-label="Estantes">${baraja(l.id).map(g => `<button class="pat" style="background-color:${PORTADAS[g]}" data-a="portada" data-v="${g}" aria-pressed="${S.elige === g}" aria-label="Estante de ${GENEROS[g].n}, Patito ${PATITOS[g]}">${patito(g)}<b>${CORTO[g] || GENEROS[g].n}</b></button>`).join('')}</div>${S.stock.length >= 3 ? '<button class="enlace" data-a="ayuda">Que Patito ordene el resto</button>' : ''}${como}`,
        `<button class="b" data-a="ordenar" ${S.elige ? '' : 'disabled'}>${S.elige ? `Guardar en ${GENEROS[S.elige].n}` : 'Elige un estante'}</button>`);
    },
    atiende() {
      const a = S.actual, ls = S.stock.map(i => LIBROS[i]).filter(l => l.g === S.gen);
      if (a.busca) return marco(placa(a.id), `${a.claro ? `<p class="hoy"><b>${cli(a.id).n} busca:</b> ${GENEROS[a.g].n.toLowerCase()}, ${a.m === 'vertigo' ? 'de los que no se sueltan' : ANIMOS[a.m].n.toLowerCase()}.</p>` : ''}<h3>1. Elige un estante</h3>
        <div class="fichas" role="group" aria-label="Estantes">${S.generos.map(g => gen(g, 'genero', g === S.gen, `aria-pressed="${g === S.gen}"`)).join('')}</div>
        <h3>2. Toca un libro</h3>
        ${ls.length ? `<div class="libros">${ls.map(l => tapa(l, 'button', `data-a="mirar" data-v="${l.id}" aria-label="${esc(l.n)}"`)).join('')}</div>` : '<p class="nota">Este estante quedó vacío por hoy. Mañana llega otra caja.</p>'}`, `<button class="b claro" data-a="escuchar">¿Qué me contó ${cli(a.id).n}?</button>`);
      return marco(placa(a.id), `${!conoce(a.id).n && !a.enc ? `<p class="nota">${MOTIVOS[CLIENTES.findIndex(c => c.id === a.id) % MOTIVOS.length]}</p>` : ''}${a.enc ? `<div class="especial"><b>Pedido especial: ${ENCARGOS[a.enc].n}</b>Paga el doble. Lee entre líneas.</div>` : ''}${a.fiesta ? `<div class="especial"><b>¡Hoy ${cli(a.id).n} está de cumpleaños!</b>Que su cita sea inolvidable.</div>` : ''}${a.trae ? `<div class="especial"><b>Te trajo un regalito</b>Un sobrecito con ${a.trae[1]} monedas.</div>` : ''}<div class="dice">${a.trae ? `<p>${a.trae[0]}</p>` : ''}${a.lineas.map(t => `<p>${t}</p>`).join('')}${a.claro ? `<p><b>O sea: ${GENEROS[a.g].n.toLowerCase()}, y que sea ${a.m === 'vertigo' ? 'de los que no se sueltan' : ANIMOS[a.m].n.toLowerCase()}.</b></p><p>${FAMILIAS[REGALOS[a.rg].f].claro}</p>` : ''}</div>
        ${S.lector ? `<p class="lee"><b>${cli(S.lector.id).n}, desde el rincón:</b> ${S.lector.di || RINCON.lee[0]}</p>` : ''}
        ${a.claro ? '' : '<button class="enlace" data-a="claro">¿Me cuentas un poco más?</button>'}${como}`, '<button class="b" data-a="buscar">Buscar su libro</button>');
    },
    empaca() {
      const a = S.actual, p = S.paq, l = LIBROS[p.libro], t = (k, n) => `<button role="tab" aria-selected="${p.tab === k}" data-a="tab" data-v="${k}">${n}</button>`;
      const cuerpo = {
        pistas: () => `<p>Marca las <b>3 pistas del libro que elegiste</b>. Es lo único que ${cli(a.id).n} sabrá de su cita. Ojo: aquí se colaron dos de otros libros.</p><div class="ops">${p.ops.map((o, i) => `<button class="pista" aria-pressed="${p.pistas.includes(i)}" data-a="pista" data-v="${i}">${o[0]}</button>`).join('')}</div><button class="enlace" data-a="verpistas">No me acuerdo, ver las pistas del libro</button>`,
        papel: () => `${S.evento && EVENTOS[S.evento].papel ? `<p class="hoy"><b>${EVENTOS[S.evento].n}:</b> con el papel ${PAPELES[EVENTOS[S.evento].papel].n.toLowerCase()} ganas 5 monedas extra.</p>` : ''}<div class="rejilla">${[...S.papeles].sort((x, y) => (y === S.evento) - (x === S.evento)).map(k => `<button class="op" aria-pressed="${p.papel === k}" data-a="papel" data-v="${k}"><i style="background:url(&quot;${papelURI(k)}&quot;) 0 0/34px"></i>${PAPELES[k].n}</button>`).join('')}</div><div class="cintas"><span>Cinta</span>${S.cintas.map(k => `<button style="background:${CINTAS[k]}" aria-label="Cinta ${CINTA_NUEVA[k]?.n.toLowerCase() || k}" aria-pressed="${p.cinta === k}" data-a="cinta" data-v="${k}"></button>`).join('')}</div><h3>Moño</h3><div class="rejilla">${S.monos.map(k => `<button class="op" aria-pressed="${(p.mono || 'clasico') === k}" data-a="mono" data-v="${k}">${mono(k, CINTAS[p.cinta])}${MONOS[k].n}</button>`).join('')}</div>${S.monos.length < 2 ? '<p class="nota">De noche puedes comprar más moños y colores de cinta.</p>' : ''}`,
        sello: () => `<div class="sello">${logo}<p>${p.sello ? '¡Sellado! Ya es una cita oficial de Patito Lector. Si quieres moverlo, toca otro lugar del paquete.' : 'Toca el paquete donde quieras estampar el sello de Patito. Sin sello, la cita no sale de la tiendita.'}</p></div>`,
        regalos: () => `${S.evento && EVENTOS[S.evento].f ? `<p class="hoy"><b>${EVENTOS[S.evento].n}:</b> ${EVENTOS[S.evento].regla.split('. ').pop()}</p>` : ''}<p class="nota">Elige hasta 2 regalitos. ¿Qué dejó entrever ${cli(a.id).n}?</p><div class="rejilla">${S.regalos.map(k => `<button class="op" aria-pressed="${p.regalos.includes(k)}" data-a="regalo" data-v="${k}">${icono(k)}${REGALOS[k].n}</button>`).join('')}</div>`
      }[p.tab]();
      const n = 3 - p.pistas.length, falta = n === 1 ? 'Falta 1 pista' : `Faltan ${n} pistas`, sg = { pistas: ['papel', 'Elegir el papel'], papel: ['regalos', 'Elegir regalitos'], regalos: ['sello', 'Poner el sello'] }[p.tab], bt = n ? p.tab === 'pistas' ? ['', falta, 'disabled'] : ['tab', falta, 'data-v="pistas"'] : sg && !(p.sello && p.tab === 'regalos') ? ['tab', sg[1], `data-v="${sg[0]}"`] : p.sello ? ['entregar', 'Entregar', ''] : p.tab === 'sello' ? ['sellar', 'Estampar', ''] : ['tab', 'Poner el sello', 'data-v="sello"'];
      return marco(placa(a.id), `<div class="pest" role="tablist">${t('pistas', `Pistas<i>${p.pistas.length}/3</i>`)}${t('papel', 'Papel')}${t('regalos', `Regalos<i>${p.regalos.length}/2</i>`)}${t('sello', `Sello<i>${p.sello ? 'listo' : 'falta'}</i>`)}</div>${cuerpo}<button class="enlace" data-a="releer">¿Qué me contó ${cli(a.id).n}?</button>`,
        `<button class="b claro" data-a="volver">Cambiar cita</button><button class="b" data-a="${bt[0]}" ${bt[2]}>${bt[1]}</button>`);
    },
    entrega() {
      const r = S.res, a = S.actual, n = r.abre ?? 3, vio = r.abre === 3 && r.ve, ped = puedeVer(); if (n < 3) return marco(placa(a.id), desenvuelve(n, n === 0 ? di0('antes', S.hoy.n) : n === 1 ? di0('medio', S.hoy.n + S.dia) : '¡Se asoma el título! No mires, ¿ya? Es sorpresa.'), tiron(n, 'Dejar que lo vea'));
      return marco(placa(a.id), vio ? `<div class="dice"><p>${r.ve}</p></div>${invita(LIBROS[S.paq.libro])}${S.queda ? `<p class="hoy"><b>${cli(a.id).n} se quiere quedar a leer aquí.</b> ¿Le preparas algo calentito?</p>` : ''}` : `<div class="dice"><p>${r.frase}</p></div>${corazones5(r.cor)}${ped ? `<button class="visita mia" data-a="revela"><span><b>¿Que lo abra aquí?</b>${cli(a.id).n} se muere de ganas. Solo una persona al día puede hacer su revelación en la tiendita.</span></button>` : ''}
        <div class="saldo">${r.f.map(x => `<div class="${x[0] ? '' : 'no'}"><span>${x[2]}</span><b>${x[0] ? plural(x[1], 'corazón', 'corazones') : '0'}</b></div>`).join('')}${r.papel ? '<div><span>El papel que quería</span><b>5 de propina</b></div>' : ''}${r.exacto ? '<div><span>El regalo exacto</span><b>3 de propina</b></div>' : ''}${r.doble ? `<div><span>Pedido especial</span><b>paga el doble</b></div>` : ''}${r.extra ? `<div><span>${EVENTOS[S.evento].n}</span><b>5 extra</b></div>` : ''}${a.fiesta ? '<div><span>Torta de cumpleaños compartida</span><b>10 extra</b></div>' : ''}<div class="tot"><span>Ganaste</span><b>${plural(r.pago + (r.doble || 0) + (r.extra || 0) + (a.fiesta ? 10 : 0), 'moneda', 'monedas')}</b></div></div>
        ${S.queda ? `<p class="hoy"><b>${cli(a.id).n} se quiere quedar a leer aquí.</b> ¿Le preparas algo calentito?</p>` : ''}${r.carta ? `<p class="nota">${cli(a.id).n} ${a.enc ? 'te contará cómo salió todo' : 'prometió escribirte una carta'}.</p>` : ''}`, `<button class="b" data-a="siguiente">${S.queda ? 'Tomar su pedido' : S.cola.length ? 'Atender al siguiente' : 'Cerrar la tiendita'}</button>`);
    },
    cafe() { return Cafe.panel({ S, marco, placa, cli, plural, corazon }); },
    noche() {
      const h = S.hoy, i = FAMA.filter(f => S.corazones >= f[0]).length - 1, sig = FAMA[i + 1], t = TIENDA(), lista = Object.keys(SUCURSALES).filter(puedeAbrir), pr = Object.values(SUCURSALES).find(x => x.cor > S.corazones);
      return marco(placa(), `<div class="dice"><p>${PATITO_DICE.noche[S.dia % PATITO_DICE.noche.length]} ${plural(h.n, 'cita a ciegas', 'citas a ciegas')}, ${plural(h.c, 'corazón', 'corazones')} y ${plural(h.m, 'moneda', 'monedas')}.${h.lector ? ` ${cli(h.lector).n} leyó en el rinconcito hasta que apagamos la luz.` : ''}</p></div>
        <p><b>${FAMA[i][1]}</b><br><span class="nota">${sig ? `Te faltan ${sig[0] - S.corazones} corazones para ser “${sig[1]}”.` : 'No hay quien no conozca tu tiendita.'}</span></p>
        ${S.visita ? `<button class="visita" data-a="historia"><span class="caras">${HISTORIAS[S.visita].quien.map(id => `<img src="${Mundo.retrato(id)}" alt="">`).join('')}</span><span><b>Alguien toca la puerta</b>${HISTORIAS[S.visita].quien.map(id => cli(id).n).join(' y ')} quieren contarte algo.</span></button>` : ''}
        ${esClub() && S.club?.hecho !== S.dia ? '<button class="visita club" data-a="club"><span><b>Hoy hay club de lectura</b>Llegaron tres lectores y no se ponen de acuerdo.</span></button>' : ''}
        ${tarjetaMia()}
        ${!window.APP && h.eb && LIBROS[h.eb[0]] ? `<div class="revela"><img src="portadas/patito-ebook.webp" alt=""><div><b>¿Tú también lees en pantalla?</b><p>${cli(h.eb[1]).n} se fue feliz con su e-book. Existe de verdad, y también puede ser tu cita a ciegas.</p></div>${enlace(LIBROS[h.eb[0]], 'Quiero este e-book', 'b')}</div>` : ''}
        ${tarjetaReto()}
        ${S.dia > 1 && S.lab !== S.dia && (S.recetas || []).length < Object.keys(RECETAS).length ? '<button class="visita taza" data-a="inventa"><span><b>Inventar una bebida</b>La barra está libre. Una mezcla por noche, y quizás nace una secreta.</span></button>' : ''}
        <button class="b claro foto" data-a="compartir">Crear tarjeta para Instagram</button>
        ${lista.length ? `<button class="enlace" data-a="seccion" data-v="lugares">¡Ya puedes abrir la ${SUCURSALES[lista[0]].n.toLowerCase()}!</button>` : pr ? `<p class="nota">Próxima apertura: ${pr.n.toLowerCase()}, a los ${pr.cor} corazones.</p>` : ''}
        ${S.manana ? `<div class="pron"><b>El pronóstico de Patito</b>${EVENTOS[S.manana].avisa}</div>` : ''}
        ${h.cartas.map(([id, n]) => `<div class="carta"><img src="${Mundo.retrato(id)}" alt=""><div>${typeof n === 'string' ? ENCARGOS[n].luego : cli(id).cartas[n]}<b>${cli(id).n}</b></div></div>`).join('')}
        ${h.st?.length ? `<h3>Nuevo en tu álbum</h3><div class="album">${h.st.map(k => stk(k)).join('')}</div>` : ''}
        <h3>Para la tiendita</h3>${`<div class="fichas" role="group" aria-label="Catálogo">${SEC.map(([k, n]) => `<button class="gen${sec === k ? '' : ' off'}" style="--c:var(--rosa2)" data-a="seccion" data-v="${k}" aria-pressed="${sec === k}">${n}</button>`).join('')}</div>` + (sec === 'deco' ? '<button class="b claro foto" data-a="decorar">Decorar mi tiendita</button>' : '') + (sec === 'lugares' ? lugares() : t.some(x => enSec(x)) ? '' : '<p class="nota">De esto ya lo tienes todo.</p>') + (sec === 'papeles' ? '<p class="nota">Cada sucursal nueva también trae su propio papel de regalo.</p>' : '') + (v => v.filter((x, i) => !x.falta || v.filter(y => y.falta).indexOf(x) < 3).map(x => `<div class="compra${x.falta ? ' cerrada' : ''}">${muestra(x)}<span>${x[2]}<small>${x.falta ? `Te faltan ${plural(x.falta, 'corazón', 'corazones')}` : x[4]}</small></span><button data-a="comprar" data-v="${x[0]}:${x[1]}" ${x.falta || S.monedas < x[3] ? 'disabled' : ''} aria-label="Comprar ${x[2]} por ${x[3]} monedas">${moneda}${x[3]}</button></div>`).join('') + (v.filter(y => y.falta).length > 3 ? '<p class="nota">Y hay más sorpresas esperando corazones.</p>' : ''))(t.filter(enSec))}`,
        '<button class="b" data-a="dormir">Ir a dormir</button>');
    }
  };

  const tarjetaReto = () => retoHecho() ? '' : `<button class="visita reto" data-a="cita"><span><b>La cita del día</b>${enPalabras()}. Un cliente misterioso, un solo intento.${S.reto?.racha && [ayer(), fecha()].includes(S.reto.ult) ? ` Llevas ${plural(S.reto.racha, 'día', 'días')} de racha.` : ''}</span></button>`;
  const corazones5 = n => `<div class="cors" role="img" aria-label="${n} de 5 corazones">${[0, 1, 2, 3, 4].map(i => corazon(i < n).replace('<svg', `<svg style="animation-delay:${.15 + i * .13}s"`)).join('')}</div>`;
  const tomo = (i, a, sel) => { const l = LIBROS[i]; return `<button class="tomo" data-a="${a}" data-v="${i}" aria-pressed="${sel === i}"><img src="portadas/${l.g}.webp" alt=""><span><b>${esc(l.c)}</b><small>${GENEROS[l.g].n}, ${l.m.map(m => ANIMOS[m].n.toLowerCase()).join(', ')}</small></span></button>`; };
  // Pantallas que se abren encima del día, sin mover la partida
  let modo = null, linea = 0, mueble = null, hojaD = 'cosas';
  // La explicación del juego: sale la primera vez y queda siempre a mano en “¿Cómo se juega?”
  let hojaI = 0;
  const INTRO = [
    () => ['Citas a ciegas con libros', `<p>¡Hola${quien() === 'Patito' ? '' : `, ${esc(quien())}`}! Soy Patito. En nuestra tiendita los libros son <b>citas a ciegas</b>: se eligen <b>sin ver la portada ni el título</b>.</p><p>Solo se conocen tres pistas. El libro es una sorpresa hasta que se abre el paquete.</p>`],
    () => ['Por eso los tapé con mis fotos', `<p>Para que nadie vea la portada, le puse a cada libro <b>una fotito mía</b>. Mi disfraz te dice de qué género es:</p><div class="patitos" style="--n:4">${S.generos.slice(0, 4).map(g => `<div class="pat" style="background-color:${PORTADAS[g]}">${patito(g)}<b>${CORTO[g] || GENEROS[g].n}</b></div>`).join('')}</div>`],
    () => ['Los vecinos nos necesitan', '<p>Hace tiempo que un libro no les acelera el corazón. Vienen por una cita a ciegas para <b>volver a sentir emoción por la lectura</b>.</p><p>Te cuentan qué tienen ganas de sentir, y nosotros les encontramos su libro.</p>'],
    () => ['Tu trabajo aquí', '<ol class="tareas"><li><b>Ordena.</b> Lee las pistas del libro y guárdalo en el estante de su género.</li><li><b>Escucha y elige.</b> ¿Qué libro emocionará a ese vecino?</li><li><b>Apréndete sus 3 pistas.</b> Las vas a necesitar.</li><li><b>Envuélvelo.</b> Marca esas 3 pistas en la etiqueta y suma un regalito.</li></ol>']
  ];
  const como = '<button class="enlace" data-a="intro" data-v="0">¿Cómo se juega?</button>';
  const MODOS = {
    intro() { const [t, c] = INTRO[hojaI](), fin = hojaI === INTRO.length - 1; return marco(placa(), `<div class="tirones" role="img" aria-label="Página ${hojaI + 1} de ${INTRO.length}">${INTRO.map((_, i) => `<i class="${i < hojaI ? 'ya' : i === hojaI ? 'va' : ''}"></i>`).join('')}</div><h2>${t}</h2><div class="dice intro">${c}</div>`, `${hojaI ? `<button class="b claro" data-a="intro" data-v="${hojaI - 1}">Volver</button>` : '<button class="b claro" data-a="yase">Ya sé jugar</button>'}<button class="b" data-a="${fin ? 'yase' : 'intro'}" data-v="${hojaI + 1}">${fin ? '¡Vamos!' : 'Seguir'}</button>`); },
    manana() {
      const s = S.manana1, m = MANANAS[s.i], premio = s.da ? `<div class="especial"><b>Es para ti</b>${s.da[0].toUpperCase() + s.da.slice(1)}.</div>` : '', fin = '<button class="b" data-a="salir">Guardar y empezar el día</button>';
      if (m.q === 'carta') return marco(placa(), `<div class="misiva"><p>${m.d}</p><p class="firma"><img src="${Mundo.retrato(s.de)}" alt="">${cli(s.de).n}</p></div>${premio}`, fin);
      if (m.q === 'paquete') return s.abre < 3 ? marco(placa(), desenvuelve(s.abre, s.abre ? di0('medio', S.dia) : m.d), tiron(s.abre, 'Mirar qué hay')) : marco(placa(), `<div class="dice"><p>${m.a}</p></div>${premio}`, fin);
      const pl = '<div class="placa misterio">¿Quién será?</div>'; return s.resp === null ? marco(pl, `<div class="dice"><p>${m.d}</p></div><div class="ops">${m.o.map((o, i) => `<button class="pista" data-a="responde" data-v="${i}">${o[0]}</button>`).join('')}</div>`) : marco(pl, `<div class="dice"><p>${m.o[s.resp][1]}</p></div>${premio}`, fin);
    },
    mia() {
      const c = S.mia; if (c.paso < 3) { const q = PREGUNTAS[c.paso]; return marco(placa(), `<p class="nota">Tu cita a ciegas, pregunta ${c.paso + 1} de 3</p><div class="dice"><p>${q.t}</p></div><div class="ops">${Object.entries(q.o).map(([k, t]) => `<button class="pista" data-a="mirespuesta" data-v="${k}">${t}</button>`).join('')}</div>`, '<button class="b claro" data-a="salir">En otro momento</button>'); }
      const l = LIBROS[c.l], pie = `<button class="b claro" data-a="salir">Volver</button><button class="b" data-a="mitarjeta">Compartirla</button>`;
      return marco(placa(), `<div class="dice"><p>${PATITO_CITA[c.l % PATITO_CITA.length]}</p></div><div class="etiqueta"><b>Una cita para ti</b><ul class="lista">${l.p.map(p => `<li>${p}</li>`).join('')}</ul></div><p>Y te recomendamos leerlo con ${LEER_CON[REGALOS[c.reg].f]}.</p><div class="revela"><img src="${l.g === 'ebook' ? 'portadas/patito-ebook.webp' : 'logo.png'}" alt=""><div><b>¿Qué ${l.g === 'ebook' ? 'e-book' : 'libro'} será?</b><p>Aquí no lo abrimos: esa parte te toca a ti. Si quieres vivir la revelación, tu cita existe de verdad.${l.g === 'ebook' ? ' Es un libro digital, para leer en pantalla.' : ''}</p></div>${enlace(l, 'Vivir mi revelación', 'b')}<small>En la tienda, Patito te sugiere con qué acompañarla y armas tu carrito.</small></div>${!window.APP && Tienda.lista().some(x => x.g === 'ebook') ? `<button class="visita pantalla" data-a="miapantalla">${patito(l.g === 'ebook' ? 'cozy' : 'ebook')}<span>${l.g === 'ebook' ? '<b>Prefiero un libro en papel</b>Patito busca otro que calce contigo.' : '<b>¿Lees en e-reader?</b>Patito te busca un e-book con las mismas respuestas.'}</span></button>` : ''}<button class="enlace" data-a="miotra">Pedir otra cita para mí</button>`, pie);
    },
    lab() { return PANEL.cafe(); },
    historia() {
      const h = HISTORIAS[S.visita], i = S.hist[S.visita]?.c || 0, c = h.caps[i], fin = linea >= c.l.length, quien = n => n === 2 ? null : h.quien[n];
      if (!fin) { const [w, t] = c.l[linea]; return marco(placa(quien(w)), `${linea ? '' : `<p class="nota">${h.n}, capítulo ${i + 1} de ${h.caps.length}</p><h2>${c.t}</h2>`}<div class="dice"><p>${t}</p></div>`, `<button class="b" data-a="sigue">${linea === c.l.length - 1 && !c.q ? 'Terminar' : 'Seguir'}</button>`); }
      if (c.q && S.dijo == null) return marco(placa(), `<div class="dice"><p>${c.q.p}</p></div><div class="ops">${c.q.o.map((o, k) => `<button class="pista" data-a="decir" data-v="${k}">${o[0]}</button>`).join('')}</div>`);
      const o = c.q.o[S.dijo]; return marco(placa(quien(o[1])), `<div class="dice"><p>${o[2]}</p></div>`, '<button class="b" data-a="sigue">Terminar</button>');
    },
    club() {
      const c = S.club; if (c.res) return marco(placa(), `<div class="dice"><p>${c.res.every(Boolean) ? `¡Los tres felices! Leyeron “${esc(LIBROS[c.sel].c)}” hasta que se acabó el té.` : `Leyeron “${esc(LIBROS[c.sel].c)}”. Hubo debate, que también es parte del club.`}</p></div>${c.quien.map((id, i) => `<div class="carta"><img src="${Mundo.retrato(id)}" alt=""><div>${c.res[i] ? ['¡Justo lo que pedí!', 'Me lo leería dos veces.', 'Perfecto, y sin sorpresas.'][i] : ['No era lo que buscaba, pero la torta estaba rica.', 'Le faltó algo. Igual vuelvo.', 'Te dije que de eso no. Pero me reí.'][i]}<b>${cli(id).n}</b></div></div>`).join('')}<div class="saldo"><div class="tot"><span>Ganaste</span><b>${c.gana[0]} monedas y ${plural(c.gana[1], 'corazón', 'corazones')}</b></div></div>`, '<button class="b" data-a="salir">Buenas noches</button>');
      return marco(placa(), `<div class="dice"><p>Hoy leeremos juntos, y tiene que gustarles a los tres. ¿Qué libro ponemos sobre la mesa?</p></div>${c.quien.map((id, i) => `<div class="dijo"><img src="${Mundo.retrato(id)}" alt="${cli(id).n}"><p>${c.pide[i]}</p></div>`).join('')}<div class="tomos">${c.ops.map(i => tomo(i, 'mesa', c.sel)).join('')}</div>`, `<button class="b claro" data-a="salir">Volver</button><button class="b" data-a="leer" ${c.sel === null ? 'disabled' : ''}>Leer este</button>`);
    },
    cita() {
      const r = reto(), q = retoDe(r.f), cab = `<p class="nota">La cita del día, ${enPalabras()}</p>`, voz = `<div class="dice">${q.lineas.map(t => `<p>${t}</p>`).join('')}</div>`, pl = '<div class="placa misterio">Cliente misterioso</div>';
      if (r.cor !== null) { const l = LIBROS[r.libro]; return marco(pl, `<div class="dice"><p>${r.cor === 5 ? '¡No puede ser! ¿Me conoces?' : r.cor >= 3 ? 'Casi, casi. Mañana vuelvo con otro disfraz.' : 'Sigo siendo un misterio. Hasta mañana.'}</p></div>${corazones5(r.cor)}
        <div class="saldo"><div><span>Quería ${GENEROS[q.l.g].n.toLowerCase()}, ${ANIMOS[q.m].n.toLowerCase()}</span><b>${esc(q.l.c)}</b></div><div class="${REGALOS[r.regalo].f === q.fam ? '' : 'no'}"><span>${REGALOS[r.regalo].n}</span><b>${REGALOS[r.regalo].f === q.fam ? '1 corazón' : '0'}</b></div><div class="${r.pista === q.ajena ? '' : 'no'}"><span>La pista intrusa</span><b>${r.pista === q.ajena ? '1 corazón' : '0'}</b></div><div class="tot"><span>Racha</span><b>${plural(r.racha, 'día', 'días')}</b></div></div>
        <p class="nota">Ganaste ${r.gano} monedas. A todos les tocó la misma cita: ¿cómo les fue a tus amigas?</p>${enlace(l)}<div class="pie"><button class="b claro" data-a="copiarcita">Copiar resultado</button><button class="b claro" data-a="compartir">Crear tarjeta</button></div>`, '<button class="b" data-a="salir">Volver a mi tiendita</button>'); }
      if (r.paso === 0) return marco(pl, `${cab}${voz}<h3>1. Elige su libro</h3><div class="tomos">${q.libros.map(i => tomo(i, 'citalibro', r.libro)).join('')}</div>`, `<button class="b claro" data-a="salir">Volver</button><button class="b" data-a="citasigue" ${r.libro === null ? 'disabled' : ''}>Seguir</button>`);
      if (r.paso === 1) return marco(pl, `${cab}${voz}<h3>2. Elige su regalo</h3><div class="rejilla">${q.regalos.map(k => `<button class="op" aria-pressed="${r.regalo === k}" data-a="citaregalo" data-v="${k}">${icono(k)}${REGALOS[k].n}</button>`).join('')}</div>`, `<button class="b" data-a="citasigue" ${r.regalo === null ? 'disabled' : ''}>Seguir</button>`);
      return marco(pl, `${cab}<h3>3. Encuentra la pista intrusa</h3><p>Una de estas pistas no es de “${esc(LIBROS[r.libro].c)}”. ¿Cuál quitas?</p><div class="ops">${q.pistas(r.libro).map(t => `<button class="pista" aria-pressed="${r.pista === t}" data-a="citapista" data-v="${esc(t)}">${t}</button>`).join('')}</div>`, `<button class="b" data-a="citasigue" ${r.pista === null ? 'disabled' : ''}>Entregar la cita</button>`);
    },
    decora() {
      const cosas = S.deco.filter(k => DECO[k].sitio), otros = S.deco.filter(k => !DECO[k].sitio), P = ['navidad', 'terror', 'libro', 'amor', 'lluvia'], mios = [...P.filter(e => (logros().ev || []).includes(e)), ...(S.gorros || [])], col = (t, a) => `<div class="colores" role="group">${[['', 'El original'], ...Object.keys(PINTURAS).map(k => [k, k])].map(([k, n]) => `<button aria-label="${n}" aria-pressed="${(S[t] || '') === k}" data-a="${a}" data-v="${k}" style="background:${k ? PINTURAS[k] : 'conic-gradient(#e79ab9,#f5c93e,#8fcbab,#7dc3df,#b79adf,#e79ab9)'}"></button>`).join('')}</div>`;
      const cuerpo = { cosas: () => cosas.length || otros.length ? `${cosas.length ? `<p class="nota">Elige un adorno y después dónde lo quieres.</p><div class="fichas">${cosas.map(k => `<button class="gen${mueble === k ? '' : ' off'}" style="--c:var(--rosa2)" data-a="mueble" data-v="${k}" aria-pressed="${mueble === k}">${DECO[k].n}</button>`).join('')}</div>` : ''}${mueble && cosas.includes(mueble) ? `<div class="sitios">${Object.entries(SITIOS).map(([s, n]) => { const q = cosas.find(k => S.sitios[k] === s); return `<button data-a="sitio" data-v="${s}" aria-pressed="${S.sitios[mueble] === s}">${n}<small>${q ? DECO[q].n : 'Libre'}</small></button>`; }).join('')}<button class="guardar" data-a="sitio" data-v="" aria-pressed="${!S.sitios[mueble]}">Guardar en la bodega</button></div>` : ''}${otros.map(k => `<div class="compra"><span>${DECO[k].n}</span><button data-a="cuelga" data-v="${k}">${(S.sin || []).includes(k) ? 'Poner' : 'Quitar'}</button></div>`).join('')}` : '<p>Todavía no tienes adornos. Puedes comprarlos de noche, en Decoración.</p>',
        colores: () => `<h3>${S.lugar === 'jardin' ? 'Techo' : 'Toldo'}</h3>${col('toldo', 'toldo')}<h3>${S.lugar === 'jardin' ? 'Paredes' : 'Marco de la tiendita'}</h3>${col('muro', 'muro')}`,
        gorros: () => `${mios.length ? `<div class="fichas"><button class="gen${S.gorro ? ' off' : ''}" style="--c:var(--rosa2)" data-a="gorro" data-v="" aria-pressed="${!S.gorro}">Sin gorro</button>${mios.map(k => `<button class="gen${S.gorro === k ? '' : ' off'}" style="--c:var(--rosa2)" data-a="gorro" data-v="${k}" aria-pressed="${S.gorro === k}">${GORROS[k]}</button>`).join('')}</div>` : ''}<p class="nota">${S.evento ? 'Hoy Patito usa el gorrito del evento. El tuyo vuelve mañana.' : `Tienes ${mios.length} de ${Object.keys(GORROS).length}. Los gorritos llegan con los eventos y al terminar las historias de tus clientes.`}</p>` }[hojaD]();
      return marco(placa(), `<div class="pest" role="tablist">${[['cosas', 'Adornos'], ['colores', 'Colores'], ['gorros', 'Patito']].map(([k, n]) => `<button role="tab" aria-selected="${hojaD === k}" data-a="hojad" data-v="${k}">${n}</button>`).join('')}</div>${cuerpo}`, '<button class="b" data-a="salir">Quedó lindo</button>');
    }
  };
  // La guía del primer día: una frase por paso, junto a lo que hay que tocar.
  const guia = () => {
    if (!S.guia || modo || (S.fase === 'entrega' && typeof S.res.abre === 'number')) return ''; const p = S.paq, t = { ordena: () => !S.caja.length ? '¡Cada libro en su estante! Da vuelta el cartel para recibir al primer vecino.' : S.elige ? '¿Va ahí? Guárdalo. Si no es, pruebas con otro.' : S.stock.length ? '¡Bien! Sigue con el próximo: lee sus pistas y toca su estante.' : 'Este libro es sorpresa: no tiene título ni portada. Lee sus 3 pistas y toca el estante donde va.',
      atiende: () => S.actual.busca ? '' : S.hoy.n ? 'Escucha qué quiere sentir. Fíjate en el género y en el ánimo.' : 'Nadie pide un título: te cuentan qué quieren sentir. Léelo y busca su libro.',
      empaca: () => ({ pistas: p.pistas.length < 3 ? '' : '¡Etiqueta lista! Ahora elijamos el papel.', papel: 'El papel lo eliges tú. Si aciertas a su favorito, deja propina.', regalos: p.regalos.length ? 'Buen ojo. Ahora falta el sello.' : 'Vuelve a leer lo que te contó: entre líneas dice qué regalito le gustaría.', sello: p.sello ? '¡Precioso! Ahora entrégalo.' : 'Toca el paquete para estampar el sello de Patito.' })[p.tab],
      entrega: () => 'Cada acierto es un corazón. Con corazones abres sucursales, y con monedas compras cosas para tu tiendita.' }[S.fase]; if (!t) return '';
    const x = t(); return !x ? '' : `<div class="guia">${patito('ingles')}<p>${x}</p><button data-a="singuia">Saltar guía</button></div>`;
  };
  const stk = k => { const e = k.startsWith('e:'), p = e || k.startsWith('l:'), id = p ? k.slice(2) : k, L = logros(), si = L.st.includes(k), x = p ? postal(k) : STICKERS[k], [a, b] = p ? [0, 0] : x.va(L, S);
    return `<div class="stk${p ? ' post' : ''}${si ? '' : ' falta'}"><img src="${p ? `${e ? 'eventos' : 'sucursales'}/${id}` : `portadas/patito-${id}`}.webp" alt=""><b>${si ? x.n : p ? x.n : 'Por descubrir'}</b><small>${p ? si ? 'Postal' : e ? 'Vive este día' : 'Abre este lugar' : x.d}</small>${!si && b > 1 ? `<span class="av" role="img" aria-label="${a} de ${b}"><i style="width:${Math.min(100, a / b * 100)}%"></i></span>` : ''}</div>`; };
  const LIB = '<svg viewBox="0 0 24 24" fill="none" stroke="#4a3423" stroke-width="2.200" stroke-linejoin="round" aria-hidden="true"><path d="M12 6Q8 3 3 4.500V19Q8 17.500 12 20.500Q16 17.500 21 19V4.500Q16 3 12 6ZM12 6V20"/></svg>';
  const SONIDO = (m, sm) => `<svg viewBox="0 0 24 24" fill="none" stroke="#4a3423" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500l4.500 4v-13l-4.500 4z"/>${m ? '<path d="M16 9.500l5 5M21 9.500l-5 5"/>' : `<path d="M15.500 9q2.500 3 0 6${sm ? '' : 'M18.500 6.500q4.500 5.500 0 11'}"/>`}</svg>`;
  const NOMBRE_HORA = { manana: 'mañana', dia: 'mediodía', tarde: 'tarde', noche: 'noche' };

  let faseAntes = '', enTitulo = true;
  const deAbrir = () => { const o = modo === 'mia' ? S.mia : modo === 'manana' && MANANAS[S.manana1.i].q === 'paquete' ? S.manana1 : !modo && S.fase === 'entrega' ? S.res : null; return o && typeof o.abre === 'number' && o.abre < 3 && !(modo === 'mia' && o.paso < 3) ? o : null; };
  const paqueteM = () => {
    if (modo === 'intro') return hojaI ? null : { papel: 'rosa', cinta: 'ciruela', mono: 'clasico', pistas: ['Tres pistas', 'Ningún título', '¡Pura sorpresa!'], regalos: [], sello: { x: .17, y: .72, r: .1 }, abre: 0 };
    if (modo === 'mia' && S.mia.paso === 3) { const c = S.mia, l = LIBROS[c.l]; return { papel: c.papel, cinta: c.cinta, mono: c.mono, pistas: l.p, regalos: [c.reg], sello: { x: .17, y: .72, r: .1 }, abre: 0 }; }
    const s = modo === 'manana' && S.manana1; return s && MANANAS[s.i].q === 'paquete' ? { papel: s.papel, cinta: s.cinta, mono: s.mono, pistas: ['Para la tiendita', 'Frágil: es sorpresa', 'Abrir sonriendo'], regalos: [], sello: null, abre: s.abre } : null;
  };
  const mundo = () => {
    const f = S.fase, hora = modo === 'decora' ? 'dia' : f === 'noche' ? 'noche' : f === 'ordena' ? 'manana' : S.cola.length ? 'dia' : 'tarde';
    Mundo.sync({ nombre: S.nombre, hora, lugar: S.lugar, evento: S.evento || null, abierto: f !== 'ordena' && f !== 'noche', generos: S.generos, stock: S.stock.map(i => LIBROS[i]), deco: S.deco.filter(k => DECO[k].sitio ? S.sitios[k] : !(S.sin || []).includes(k)), sitios: S.sitios, toldo: PINTURAS[S.toldo], muro: PINTURAS[S.muro], gorro: S.gorro || null, grupo: enTitulo ? null : modo === 'intro' ? (hojaI === 2 ? ['bruno', 'lila'] : null) : modo === 'historia' ? HISTORIAS[S.visita].quien : modo === 'club' ? S.club.quien : modo === 'cita' || (modo === 'manana' && MANANAS[S.manana1.i].q === 'visita') ? ['misterio'] : null, grupoFeliz: modo === 'manana' ? S.manana1.resp !== null : modo === 'club' ? !!S.club.res && S.club.res.every(Boolean) : modo === 'cita' ? S.reto.cor >= 3 : false, libro: f === 'ordena' && S.caja.length && !paqueteM() ? LIBROS[S.caja[0]] : null, portada: S.elige || null, cliente: S.actual && !enTitulo && !modo ? S.actual.id : null, barra: !enTitulo && S.cafe && (modo === 'lab' || (!modo && f === 'cafe')) ? Cafe.escena(S.cafe) : null, rincon: enTitulo || modo ? null : f === 'cafe' ? { id: S.cafe.id, taza: !!S.cafe.res, feliz: !!S.cafe.res && S.cafe.res.ok >= 3 } : S.lector ? { id: S.lector.id, taza: true, feliz: true } : null, feliz: !!S.res && S.res.cor >= 3 && (S.res.abre ?? 3) > 2, viendo: f === 'entrega' && !modo && S.res.abre === 3, cumple: !!S.actual?.fiesta, abrible: !enTitulo && !!deAbrir(), patitoFeliz: f === 'noche' || (f === 'ordena' && !S.caja.length), paquete: enTitulo ? null : modo ? paqueteM() : S.paq ? { abre: f === 'entrega' ? S.res.abre ?? 0 : 0, g: f === 'entrega' ? LIBROS[S.paq.libro].g : null, papel: S.paq.papel, cinta: S.paq.cinta, mono: S.paq.mono, pistas: S.paq.pistas.map(i => S.paq.ops[i][0]), regalos: S.paq.regalos, sello: S.paq.sello || null } : null, sellando: !enTitulo && !modo && f === 'empaca' && S.paq.tab === 'sello', tocable: !enTitulo && !modo && f === 'atiende' });
    return hora;
  };
  const musica = hora => { if (S.mudo) Musica.calla(); else Musica.toca(S.lugar, hora, S.evento, { est: S.son.est === 'lugar' ? null : S.son.est, amb: S.son.amb }); };
  let hoja = 'clientes';
  const encuadre = () => {
    const w = innerWidth, h = innerHeight, r = $('#panel').getBoundingClientRect();
    if (enTitulo) { if (w > h * 1.15) { const f = $('#abrir').getBoundingClientRect().right; Mundo.libre({ x: f, y: 20, w: w - f, h: h - 40 }); Mundo.vista('titulo'); return; } const a = $('.cinta').getBoundingClientRect().bottom, b = $('#abrir').getBoundingClientRect().top; Mundo.libre({ x: 0, y: a, w, h: Math.max(80, b - a) }); Mundo.vista('titulo'); return; }
    const lado = r.left > w * .3; Mundo.libre(lado ? { x: 0, y: 64, w: r.left, h: h - 76 } : { x: 0, y: 62, w, h: Math.max(90, r.top - 74) });
    if (S.cafe && (modo === 'lab' || (!modo && S.fase === 'cafe'))) return Mundo.vista(Cafe.vista(S.cafe));
    if (!modo && S.fase === 'entrega' && S.res.abre === 3) return Mundo.vista('revela');
    if (modo === 'intro' && hojaI % 2) return Mundo.vista(estantes() > 6 ? 'ordenX' : estantes() > 4 ? 'ordenG' : 'orden');
    if (modo) return Mundo.vista(modo === 'decora' ? 'decora' : paqueteM() ? 'regalo' : 'grupo');
    Mundo.vista({ ordena: estantes() > 6 ? 'ordenX' : estantes() > 4 ? 'ordenG' : 'orden', atiende: 'atiende', empaca: 'empaca', entrega: 'entrega', cafe: 'cafe', noche: estantes() > 6 ? 'ordenX' : estantes() > 4 ? 'nocheG' : 'noche' }[S.fase]);
  };
  const pinta = () => {
    const foco = document.activeElement?.closest?.('#panel [data-a]'), fk = foco && [foco.dataset.a, foco.dataset.v], sc = $('.cuerpo')?.scrollTop || 0;
    if (!enTitulo && modo !== 'intro' && !(S.guia && !S.hoy.n && S.fase !== 'entrega')) revisa(); const hora = mundo(); document.body.dataset.fase = S.fase; document.body.classList.toggle('alto', modo === 'intro' || (!modo && (S.fase === 'atiende' || S.fase === 'empaca' || (S.fase === 'ordena' && S.caja.length)))); if (!enTitulo) musica(hora);
    $('#barra').innerHTML = `<div class="dia">Día ${S.dia}<span>, ${S.evento === "terror" ? "noche" : NOMBRE_HORA[hora]}</span></div><div aria-label="${S.monedas} monedas">${moneda}${S.monedas}</div><div aria-label="${S.corazones} corazones">${corazon(true).replace('cor si', '')}${S.corazones}</div><button data-a="libreta" aria-label="Libreta y álbum">${LIB}${logros().nuevo ? '<i class="punto"></i>' : ''}</button><button data-a="sonidos" aria-label="Música y calma">${SONIDO(S.mudo, S.son.est === 'silencio')}</button>`;
    $('#panel').innerHTML = (modo ? MODOS[modo] : PANEL[S.fase])(); const gu = guia(); if (gu) $('.cuerpo').insertAdjacentHTML('afterbegin', gu);
    const llave = (modo || '') + (modo === 'intro' ? hojaI : '') + (S.actual?.busca ? 'b' : '') + (modo === 'historia' ? linea : '') + (modo === 'cita' ? S.reto.paso + '/' + S.reto.cor : '') + (modo === 'club' ? !!S.club.res : '') + (modo === 'mia' ? S.mia.paso + '.' + S.mia.abre : '') + (modo === 'manana' ? S.manana1.abre + '.' + S.manana1.resp : '') + (S.res ? S.res.abre : '') + S.fase + (S.cafe ? S.cafe.paso + !!S.cafe.res : '') + (S.actual?.id || '') + (S.paq?.tab || ''); if (llave === faseAntes) $('.cuerpo').scrollTop = sc; faseAntes = llave;
    if (fk) { const q = [...document.querySelectorAll('#panel [data-a]')].find(b => b.dataset.a === fk[0] && b.dataset.v === fk[1]) || $('#panel button:not(:disabled)'); q && q.focus({ preventScroll: true }); }
    encuadre(); Cafe.monta({ S, activo: !enTitulo && (modo === 'lab' || (!modo && S.fase === 'cafe')), nota, son, avisa, pinta, A }); guarda();
  };

  let ocupado = false; Mundo.alSellar = (x, y) => A.sellar('', x, y);
  let ta; const avisa = t => { const a = $('#aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(ta); ta = setTimeout(() => a.classList.remove('on'), 2600); };
  const ventana = h => { const d = $('#ventana'); d.innerHTML = `<div class="in">${h}</div>`; if (!d.open) d.showModal(); d.scrollTop = 0; };

  /* ---------- Acciones ---------- */
  const A = {
    portada(g) { S.elige = g; son.toc(); pinta(); },
    ordenar() {
      if (!S.caja.length || !S.elige) return; const l = LIBROS[S.caja[0]], g = S.elige;
      if (l.g !== g) { S.cajaMal = true; son.mal(); S.elige = null; pinta(); Mundo.sacudir(); return avisa('Mmm, ese estante no calza con estas pistas. Prueba con otro.'); }
      Mundo.volar(l, g, () => { S.caja.shift(); if (!S.caja.length && !S.cajaMal) logros().caja = 1; S.elige = null; S.stock.push(l.id); son.bien(); pinta(); avisa(`¡Era ${GENEROS[g].n.toLowerCase()}! “${l.c}”`); });
    },
    ayuda() { S.cajaMal = true; S.elige = null; S.stock.push(...S.caja); S.caja = []; son.bien(); pinta(); },
    abrir() { S.hoy = { m: 0, c: 0, n: 0, cartas: [], st: S.hoy.st || [] }; const n = Math.min((S.dia === 1 ? 3 : S.dia < 4 ? 4 : 5) + (EVENTOS[S.evento]?.mas || 0), S.stock.length); S.cola = mezcla(CLIENTES.filter(c => (c.desde || 0) <= S.dia)).sort((a, b) => (S.clientes[a.id]?.n || 0) - (S.clientes[b.id]?.n || 0) + (Math.random() - .5) * 2.5).slice(0, n).map(c => c.id); { const f = S.dia > 1 && festejado(); if (f && S.cola.length && S.clientes[f]?.n && !S.cola.includes(f)) S.cola[Math.floor(Math.random() * S.cola.length)] = f; } const v = SUCURSALES[S.lugar].vive; if (v && !S.cola.includes(v)) { const f = festejado(), hs = S.cola.map((_, i) => i).filter(i => S.cola[i] !== f); if (hs.length) S.cola[al(hs)] = v; } siguiente(); pinta(); },
    genero(g) { S.gen = g; son.toc(); pinta(); },
    claro() { S.actual.claro = true; son.toc(); pinta(); },
    buscar() { S.actual.busca = true; son.toc(); pinta(); },
    escuchar() { S.actual.busca = false; son.toc(); pinta(); },
    mirar(i) { const l = LIBROS[i]; son.toc(); ventana(`<div class="libro">${tapa(l)}<div><h2>${esc(l.n)}</h2><span class="eti">${GENEROS[l.g].n}</span>${l.m.map(m => `<span class="eti">${ANIMOS[m].n}</span>`).join('')}</div></div><div class="especial aprende"><b>Apréndete sus 3 pistas</b><ol>${pis(l).map(p => `<li>${p}</li>`).join('')}</ol><span>En el siguiente paso las escribirás en la etiqueta del regalo.</span></div>${S.guia ? '' : enlace(l)}<div class="pie" style="padding:4px 0"><button class="b claro" data-a="cerrar">Ver otro libro</button><button class="b" autofocus data-a="elegir" data-v="${i}">¡Ya me las sé!</button></div>`); },
    elegir(i) { $('#ventana').close(); empacar(+i); son.bien(); pinta(); },
    volver() { if (ocupado) return; S.paq = null; S.fase = 'atiende'; pinta(); },
    tab(t) { S.paq.tab = t; son.toc(); pinta(); },
    pista(i) { const p = S.paq.pistas; i = +i; if (p.includes(i)) p.splice(p.indexOf(i), 1); else if (p.length < 3) p.push(i); else return avisa('En la etiqueta caben 3 pistas. Quita una para cambiarla.'); son.toc(); pinta(); },
    papel(k) { S.paq.papel = k; son.toc(); pinta(); },
    mono(k) { S.paq.mono = S.ultMono = k; son.toc(); pinta(); },
    cinta(k) { S.paq.cinta = S.ultCinta = k; son.toc(); pinta(); },
    regalo(k) { const r = S.paq.regalos; if (r.includes(k)) r.splice(r.indexOf(k), 1); else if (r.length < 2) r.push(k); else return avisa('Caben 2 regalitos. Quita uno para cambiarlo.'); son.toc(); pinta(); },
    verpistas() { const l = LIBROS[S.paq.libro]; son.toc(); ventana(`<div class="libro">${tapa(l)}<div><h2>${esc(l.n)}</h2></div></div><div class="especial aprende"><b>Sus 3 pistas</b><ol>${pis(l).map(p => `<li>${p}</li>`).join('')}</ol></div><button class="b" data-a="cerrar" autofocus>Ya me las sé</button>`); },
    releer() { const a = S.actual; ventana(`<h2>${cli(a.id).n} te contó</h2><div class="dice">${a.lineas.slice(1).map(t => `<p>${t}</p>`).join('')}${a.claro ? `<p>${FAMILIAS[REGALOS[a.rg].f].claro}</p>` : ''}</div><button class="b" data-a="cerrar">Seguir empacando</button>`); },
    sellar(v, x = .17, y = .7) { if (S.fase !== 'empaca' || ocupado) return; ocupado = true; const s = { x: Math.max(-.2, Math.min(.2, x)), y: Math.max(.49, Math.min(.7, y)), r: (Math.random() - .5) * .5 }; if (S.paq.sello) { S.paq.sello = null; mundo(); }
      Mundo.sellar(s, () => { ocupado = false; if (!S.paq) return; S.paq.sello = s; son.sello(); pinta(); }); },
    entregar() { if (!S.paq.sello) return; if (!S.paq.regalos.length && !S.paq.sinRegalo) { S.paq.sinRegalo = true; S.paq.tab = 'regalos'; pinta(); return avisa('¿Le agregamos un regalito? Si no, entrégalo así.'); } entregar(); pinta(); },
    siguiente() { if (S.fase !== 'entrega' || (S.res.abre ?? 3) < 3) return; const z = S.lazo; S.lazo = null; siguiente(); pinta(); if (z) lazo(...z); },
    revela() { if (!puedeVer()) return; S.hoy.rev = S.actual.id; S.res.abre = 0; S.res.ve = di('ve', ABRE.ve); S.res.inv = di('inv', ABRE.invita); son.toc(); pinta(); },
    tirar() { const o = deAbrir(); if (!o) return; o.abre++; [son.cinta, son.rasga, son.fiesta][o.abre - 1](); if (o.abre === 3) descubre(o); pinta(); },
    deuna() { const o = deAbrir(); if (!o) return; o.abre = 3; son.fiesta(); descubre(o); pinta(); },
    manana() { const s = S.manana1; if (!s || s.listo) return; modo = 'manana'; son.puerta(); if (MANANAS[s.i].q === 'carta' && !s.da) { s.da = gana(MANANAS[s.i].p); s.listo = true; quiere(s.de, 1); } pinta(); },
    responde(i) { const s = S.manana1; if (s.resp !== null) return; s.resp = +i; s.da = gana(MANANAS[s.i].o[i][2]); s.listo = true; son.fiesta(); pinta(); },
    mia() { if (!S.mia) S.mia = { paso: 0, r: {} }; modo = 'mia'; $('#ventana').close(); son.puerta(); pinta(); },
    miotra() { S.mia = { paso: 0, r: {} }; son.toc(); pinta(); },
    mirespuesta(v) { const c = S.mia, q = PREGUNTAS[c.paso]; if (!q) return; c.r[q.k] = v; c.paso++; son.toc();
      if (c.paso === 3) { const l = eligeMia(c.r), rg = Object.keys(REGALOS).filter(k => REGALOS[k].f === c.r.f); Object.assign(c, { l: l.id, reg: al(rg), papel: al(S.papeles), cinta: al(S.cintas), mono: al(S.monos), abre: null }); son.fiesta(); } pinta(); },
    miapantalla() { const c = S.mia; if (c?.paso !== 3) return; Object.assign(c, { l: eligeMia(c.r, LIBROS[c.l].g !== 'ebook').id, abre: null }); son.fiesta(); pinta(); const p = $('.cuerpo'); if (p) p.scrollTop = 0; },
    mitarjeta() { tarjetaCita(); },
    miformato(v) { S.mia.f = v; tarjetaCita(); },
    comprar(v) { const x = TIENDA().find(t => t[0] + ':' + t[1] === v); if (!x || x.falta || S.monedas < x[3]) return; S.monedas -= x[3]; S[x[0]].push(x[1]); if (x[0] === 'deco' && DECO[x[1]].sitio) S.sitios[x[1]] = Object.keys(SITIOS).find(s => !Object.values(S.sitios).includes(s)) || null; son.fiesta(); pinta(); avisa(`${x[2]}: ${x[0] === 'deco' && DECO[x[1]].sitio && !S.sitios[x[1]] ? 'está en la bodega. Toca “Decorar mi tiendita” para ponerlo.' : '¡ya es de tu tiendita!'}`); },
    seccion(k) { sec = k; son.toc(); pinta(); },
    sucursal(id) { const x = SUCURSALES[id]; if (!puedeAbrir(id) || S.monedas < x.pr) return; S.monedas -= x.pr; S.lugares.push(id); S.mudanza = id; const pn = Object.keys(PAPELES).find(k => PAPELES[k].suc === id); if (pn && !S.papeles.includes(pn)) S.papeles.push(pn); son.fiesta(); pinta(); avisa(`¡${x.n} es tuya! Mañana abrimos ahí.${pn ? ` Te trajo un papel nuevo: ${PAPELES[pn].n.toLowerCase()}.` : ''}`); },
    mudar(id) { if (!S.lugares.includes(id)) return; S.mudanza = id; son.toc(); pinta(); },
    dormir() { S.visita = null; S.lector = S.queda = S.cafe = null; { const viejas = S.stock.filter(i => Tienda.lista().filter(l => l.g === LIBROS[i].g).length > 4 && S.dia - (S.visto?.[i] ?? S.dia - 3) >= 3).slice(0, 3); S.stock = S.stock.filter(i => !viejas.includes(i)); S.rota = viejas.length; } S.llegaEb = false; if (S.dia >= 2 && !S.generos.includes('ebook') && Tienda.lista().some(l => l.g === 'ebook')) { S.generos.push('ebook'); S.llegaEb = true; } const otra = S.mudanza && S.mudanza !== S.lugar; S.dia++; sorprende(); if (S.mia?.paso !== 3) S.mia = null; S.fase = 'ordena'; S.actual = null; S.stock = S.stock.filter(i => LIBROS[i].hay !== false); S.caja = caja(); Tienda.actualiza().then(alDia); S.cajaMal = false; S.hoy.st = []; if (otra) S.lugar = S.mudanza; S.mudanza = null; S.evento = S.manana === undefined ? sortea() : S.manana; S.manana = null;
      if (S.evento) { S.diaEv = S.dia; S.vecesEv = { ...S.vecesEv, [S.evento]: (S.vecesEv?.[S.evento] || 0) + 1 }; S.evNuevo = !S.papeles.includes(S.evento); if (S.evNuevo) S.papeles.push(S.evento); }
      if (otra) { musica(mundo()); guarda(); S.presentar = true; $('#credito').hidden = true; opening(); } else { pinta(); presenta(); } },
    saltar() { Mundo.corta(); },
    libreta() {
      const ks = CLIENTES.map(c => [c, S.clientes[c.id]]);
      const L = logros(), tope = Object.keys(STICKERS).length + Object.keys(SUCURSALES).length + Object.keys(EVENTOS).length, HOJAS = [['clientes', 'Clientes'], ['pedidos', 'Historias'], ['album', 'Álbum'], ['recetas', 'Recetas']]; if (hoja === 'album' && L.nuevo) { L.nuevo = false; pinta(); }
      const cab = `<div class="top"><h2>Tu libreta</h2><button class="b claro" data-a="cerrar">Cerrar</button></div>${como}<div class="pest" role="tablist">${HOJAS.map(([k, n]) => `<button role="tab" aria-selected="${hoja === k}" data-a="hoja" data-v="${k}">${n}</button>`).join('')}</div>`;
      if (hoja === 'recetas') return ventana(cab + Cafe.recetario(S));
      if (hoja === 'album') return ventana(cab + `<p class="nota">Tienes ${L.st.length} de ${tope}. Cada uno trae 10 monedas.</p><button class="b claro foto" data-a="compartir">Crear tarjeta para Instagram</button><div class="album">${[...Object.keys(STICKERS), ...Object.keys(SUCURSALES).map(l => 'l:' + l), ...Object.keys(EVENTOS).map(l => 'e:' + l)].sort((a, b) => L.st.includes(b) - L.st.includes(a)).map(k => stk(k)).join('')}</div>`);
      if (hoja === 'pedidos') return ventana(cab + Object.entries(HISTORIAS).map(([k, h]) => { const c = S.hist[k]?.c || 0; return `<div class="arco${c ? '' : ' x'}"><span class="caras">${h.quien.map(id => `<img src="${Mundo.retrato(id)}" alt="">`).join('')}</span><div><b>${c ? h.n : 'Una historia por descubrir'}</b><small>${c ? h.caps.slice(0, c).map(x => x.t).join(', ') : `${h.quien.map(id => cli(id).n).join(' y ')} aún no se conocen.`}</small><span class="av" role="img" aria-label="${c} de ${h.caps.length} capítulos"><i style="width:${c / h.caps.length * 100}%"></i></span></div>${c ? `<button class="b claro" data-a="recuerda" data-v="${k}">Leer</button>` : ''}</div>`; }).join('') + `<h3>Pedidos especiales</h3><p class="nota">${L.enc.length ? `Has cumplido ${L.enc.length} de ${Object.keys(ENCARGOS).length}.` : 'Desde el segundo día, algún cliente llegará con un encargo para otra persona. Aquí guardaré sus historias.'}</p>${L.enc.map(k => `<div class="carta"><div><b>${ENCARGOS[k].n}</b>${ENCARGOS[k].luego}</div></div>`).join('')}`);
      ventana(cab + `${ks.filter(k => k[1]?.n).sort((a, b) => am(b[1]) - am(a[1])).map(([c, k]) => `<div class="ficha"><img src="${Mundo.retrato(c.id)}" alt=""><div><h3>${c.n}</h3><p class="carino"><b>${CARINO[nivel(k)][1]}</b><span class="av" role="img" aria-label="Cariño: ${nivel(k)} de 4"><i style="width:${CARINO[nivel(k) + 1] ? Math.max(4, (am(k) - CARINO[nivel(k)][0]) / (CARINO[nivel(k) + 1][0] - CARINO[nivel(k)][0]) * 100) : 100}%"></i></span></p><p class="nota">${plural(k.n, 'visita', 'visitas')}, ${plural(k.cartas, 'carta', 'cartas')} de ${c.cartas.length}. Cumple años el día ${diaDe(c.id)}${diaDe(c.id) > diaMes() ? `, en ${plural(diaDe(c.id) - diaMes(), 'día', 'días')}` : diaDe(c.id) === diaMes() ? ', ¡hoy!' : ' de cada mes'}.</p>${k.li?.length ? `<p>Le diste: ${k.li.slice(-3).map(x => `“${esc(LIBROS[x[0]].c)}”`).join(', ')}</p>` : ''}<p>Regalo favorito: ${k.rg ? REGALOS[c.rg].n.toLowerCase() : 'aún no lo sabes'}</p><p>Papel favorito: ${k.pa ? PAPELES[c.pa].n.toLowerCase() : 'aún no lo sabes'}</p><p>Bebida favorita: ${k.taza ? TAZA.bebida[SU_TAZA[c.id]].n.toLowerCase() : 'aún no lo sabes'}</p>${c.cartas.slice(0, k.cartas).map(t => `<q>${t}</q>`).join('')}${nivel(k) >= 2 ? `<div class="especial"><b>${LAZOS[c.id].r[0]}</b>${LAZOS[c.id].r[1]}</div>` : ''}${nivel(k) >= 3 ? `<div class="especial secreto"><b>Su secreto</b>${LAZOS[c.id].s.join(' ')}</div>` : ''}</div></div>`).join('') || '<p>Todavía no conoces a nadie. Cuando entregues tu primera cita a ciegas, anotaré aquí los gustos de cada cliente.</p>'}${(n => n && n < CLIENTES.length ? `<p class="nota">Faltan ${CLIENTES.length - n} por conocer.</p>` : '')(ks.filter(k => k[1]?.n).length)}<button class="enlace" data-a="comojugar">¿Cómo se juega?</button>`);
    },
    historia() { if (!S.visita) return; modo = 'historia'; linea = 0; S.dijo = null; son.puerta(); pinta(); },
    sigue() {
      const h = HISTORIAS[S.visita], a = S.hist[S.visita] = S.hist[S.visita] || { c: 0, e: [] }, c = h.caps[a.c]; son.toc(); linea++;
      if (linea < c.l.length || (c.q && S.dijo == null)) return pinta();
      a.e.push(S.dijo); a.c++; const fin = a.c === h.caps.length; modo = null; S.visita = null; S.dijo = null; S.monedas += fin ? 40 : 10; S.corazones += 2; if (fin) { S.gorros = [...(S.gorros || []), h.gorro]; if (!S.gorro) S.gorro = h.gorro; }
      son.fiesta(); pinta(); avisa(fin ? `Terminaste “${h.n}”. Ganaste 40 monedas y un regalo: ${GORROS[h.gorro].toLowerCase()}.` : 'Continuará… Ganaste 10 monedas y 2 corazones.');
    },
    decir(k) { S.dijo = +k; son.bien(); pinta(); },
    club() { if (S.club?.dia !== S.dia) S.club = club(); modo = 'club'; son.puerta(); pinta(); },
    mesa(i) { S.club.sel = +i; son.toc(); pinta(); },
    leer() { const c = S.club, l = LIBROS[c.sel]; if (c.res) return; c.res = [l.m.includes(c.a), l.m.includes(c.b), l.g !== c.no]; const n = c.res.filter(Boolean).length; c.gana = [n * 8 + (n === 3 ? 16 : 0), n + (n === 3 ? 2 : 0)]; S.monedas += c.gana[0]; S.corazones += c.gana[1]; c.hecho = S.dia; n === 3 ? son.fiesta() : son.bien(); pinta(); },
    salir() { const z = S.lazo; S.lazo = null; modo = null; mueble = null; son.toc(); pinta(); if (z) lazo(...z); },
    cita() { reto(); modo = 'cita'; son.puerta(); pinta(); },
    citalibro(i) { S.reto.libro = +i; son.toc(); pinta(); }, citaregalo(k) { S.reto.regalo = k; son.toc(); pinta(); }, citapista(t) { S.reto.pista = t; son.toc(); pinta(); },
    citasigue() {
      const r = S.reto; if (r.cor !== null) return; if (r.f !== fecha()) { reto(); avisa('Empezó un nuevo día: hay otra cita.'); return pinta(); } if (r.paso < 2) { r.paso++; son.toc(); return pinta(); }
      const q = retoDe(r.f), l = LIBROS[r.libro]; r.cor = (l === q.l ? 3 : l.g === q.l.g ? 2 : l.m.includes(q.m) ? 1 : 0) + (REGALOS[r.regalo].f === q.fam) + (r.pista === q.ajena);
      r.racha = r.ult === ayer() ? r.racha + 1 : 1; r.mejor = Math.max(r.mejor, r.racha); r.ult = r.f; r.gano = 10 + r.cor * 4 + Math.min(r.racha - 1, 6) * 5; S.monedas += r.gano; S.corazones += r.cor; r.cor >= 3 ? son.fiesta() : son.bien(); pinta();
    },
    async copiarcita() { const r = S.reto, t = `La cita del día de Patito Lector, ${enPalabras()}\n${'💛'.repeat(r.cor)}${'🤍'.repeat(5 - r.cor)} ${r.cor} de 5\nRacha: ${plural(r.racha, 'día', 'días')}\npatitolector.cl`; try { await navigator.clipboard.writeText(t); avisa('Resultado copiado. ¡Compártelo!'); } catch (e) { ventana(`<h2>Tu resultado</h2><p style="white-space:pre-line;user-select:text">${t}</p><button class="b" data-a="cerrar">Listo</button>`); } },
    decorar() { modo = 'decora'; mueble = S.deco.find(k => DECO[k].sitio) || null; son.toc(); pinta(); },
    hojad(k) { hojaD = k; son.toc(); pinta(); }, mueble(k) { mueble = k; son.toc(); pinta(); },
    sitio(s) { const era = S.sitios[mueble], q = Object.keys(S.sitios).find(k => S.sitios[k] === s && k !== mueble); if (s && q) S.sitios[q] = era || null; S.sitios[mueble] = s || null; son.bien(); pinta(); },
    cuelga(k) { const n = S.sin = S.sin || []; n.includes(k) ? n.splice(n.indexOf(k), 1) : n.push(k); son.toc(); pinta(); },
    toldo(k) { S.toldo = k; son.toc(); pinta(); }, muro(k) { S.muro = k; son.toc(); pinta(); }, gorro(k) { S.gorro = k; son.toc(); pinta(); },
    intro(v) { hojaI = Math.max(0, Math.min(INTRO.length - 1, +v || 0)); modo = 'intro'; $('#ventana').close(); son.toc(); pinta(); },
    yase() { S.intro = true; modo = null; son.bien(); pinta(); },
    singuia() { S.guia = false; son.toc(); pinta(); },
    comojugar() { ventana(`<div class="top"><h2>Cómo se juega</h2><button class="b claro" data-a="cerrar">Cerrar</button></div><ul class="lista">${['En la mañana, lee las pistas de cada libro y ponle la portada del Patito que calza.', 'Tus clientes no piden títulos: cuentan qué les gusta. Escucha el género, el ánimo y el regalito.', 'Marca las tres pistas correctas en la etiqueta, elige papel y regalos, y estampa el sello.', 'Cada acierto es un corazón. Los corazones abren sucursales y las monedas compran cosas.', 'De noche llegan cartas, historias y, cada siete días, el club de lectura.', 'A veces un cliente se queda a leer y te pide algo calentito. Recuerda bien su pedido.', 'La cita del día cambia cada mañana y es la misma para todos.', 'Una vez al día, puedes pedirle a un cliente que abra su cita ahí mismo. El título es secreto: solo lo ve quien la abre.', 'Las citas son las que hay hoy en patitolector.cl.', 'Con el botón del parlante eliges música para calmarte o concentrarte.'].map(t => `<li>${t}</li>`).join('')}</ul>`); },
    compartir() { const f = S.evento ? `eventos/${S.evento}.webp` : `sucursales/${S.lugar}.webp`; foto = { historia: Mundo.foto(1252, 1035) || f, post: Mundo.foto(1248, 840) || f }; tarjeta(); },
    amarra(v) { S.tar.cin = v; tarjeta(); }, formato(v) { S.tar.f = v; tarjeta(); }, posa(v) { S.tar.pat = v; tarjeta(); }, envuelve(v) { S.tar.pap = v; tarjeta(); },
    async bajar() {
      const f = $('#tarjeta').blob, nom = $('#tarjeta').dataset.cita ? 'mi-cita-a-ciegas-patito.jpg' : 'mi-tiendita-patito.jpg'; if (!f) return;
      if (descargas) { try { await descargas.save({ filename: nom, data: f }); son.bien(); pista('¡Lista! Ya puedes subirla a Instagram.'); } catch (e) { pista('No se guardó. También puedes mantener presionada la imagen y elegir guardar.'); } return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); son.bien();
    },
    async enviar() { try { await navigator.share({ files: [new File([$('#tarjeta').blob], 'mi-tiendita-patito.jpg', { type: 'image/jpeg' })], text: texto() }); } catch (e) { if (e.name !== 'AbortError') pista('No se pudo abrir el menú. Mantén presionada la imagen para guardarla.'); } },
    async copiar() { try { await navigator.clipboard.writeText(texto()); son.toc(); pista('Texto copiado.'); } catch (e) { pista(texto()); } },
    sonidos() { Calma.abre({ S, ventana, avisa, alCambiar: () => pinta() }); },
    mudo() { S.mudo = !S.mudo; son.toc(); pinta(); A.sonidos(); },
    estacion(k) { S.mudo = false; S.son.est = k; pinta(); A.sonidos(); },
    ambiente(k) { const a = S.son.amb; S.mudo = false; a.includes(k) ? a.splice(a.indexOf(k), 1) : a.push(k); pinta(); A.sonidos(); },
    respira() { Calma.respira({ S, ventana }); },
    // La cafetería
    prepara() { S.cafe.paso = 1; Cafe.limpia(S.cafe.mia); son.toc(); pinta(); },
    bebe(k) { const m = S.cafe.mia; if (m.b !== k) { m.q = {}; if (k === 'blanca' && m.leche === 'sola') m.leche = null; } m.b = k; son.toc(); pinta(); },
    ayudacafe() { const c = S.cafe; c.mia.q[Cafe.paso(c)] = .6; son.bien(); pinta(); },
    figura(k) { const m = S.cafe.mia; m.dib = k === 'libre' ? null : k; if (m.auto) m.auto = null; son.toc(); pinta(); },
    limpia() { Cafe.limpia(S.cafe.mia); son.toc(); pinta(); },
    dibujapatito() { const m = S.cafe.mia; Cafe.limpia(m); m.auto = m.dib || S.cafe.dib || 'corazon'; m.dib = m.auto; son.bien(); pinta(); },
    recetario() { ventana(`<div class="top"><h2>Recetario secreto</h2><button class="b claro" data-a="cerrar">Cerrar</button></div>${Cafe.recetario(S)}`); },
    dejalab() { S.cafe = null; modo = null; son.toc(); pinta(); },
    inventa() { if (S.lab === S.dia) return; S.cafe = { lab: true, libre: true, n2: 1, paso: 1, nivel: 'casi', mia: Cafe.vacia(), res: null }; Cafe.limpia(S.cafe.mia); modo = 'lab'; son.toc(); pinta(); },
    vacia() { S.cafe.mia.v = 0; son.toc(); pinta(); },
    leche(k) { S.cafe.mia.leche = k; son.toc(); pinta(); },
    azucar(k) { const m = S.cafe.mia; m.dulce = Math.max(0, Math.min(3, m.dulce + +k)); nota(700 + m.dulce * 90, 0, .1, .05); pinta(); },
    toque(k) { S.cafe.mia.toque = k; son.toc(); pinta(); },
    pasocafe() { const c = S.cafe; c.paso++; if (Cafe.paso(c) === 'arte' && !c.mia.dib) c.mia.dib = c.dib || 'patito'; son.toc(); pinta(); },
    quepidio() { ventana(`<h2>${cli(S.cafe.id).n} te pidió</h2><div class="dice">${S.cafe.lineas.slice(1).map(t => `<p>${t}</p>`).join('')}</div><button class="b" data-a="cerrar">Seguir preparando</button>`); },
    sirve() {
      const c = S.cafe, m = c.mia; if (c.res) return; let f = Cafe.revisa(c); const ok = c.libre ? 5 : f.filter(x => x[0]).length, rec = Cafe.receta(m), nueva = rec && !S.recetas.includes(rec), qs = Object.values(m.q), mano = qs.length && qs.every(q => q === 1), dib = Cafe.hayDibujo(m);
      let cor = ok === 5 ? 2 : ok === 4 ? 1 : 0, mon = c.libre ? 10 : 4 + ok * 2 + (ok === 5 ? 4 : 0); if (c.lab) mon = cor = 0;
      if (c.antojo && rec === c.antojo) { f.push([1, '¡Era justo su antojo!', '+5']); mon += 5; } if (mano && !c.lab) { f.push([1, 'Mano de barista', '+2']); mon += 2; } if (dib && !c.lab) { f.push([1, c.dib === m.dib ? 'El dibujo que quería' : 'Tu dibujo', '+2']); mon += 2; } if (nueva) { f.push([1, 'Bebida descubierta', '+15']); mon += 15; S.recetas.push(rec); }
      const arte = dib ? Cafe.mini(m) : null; if (arte) S.artes = [{ d: arte, dia: S.dia }, ...S.artes].slice(0, 6);
      c.res = { f, ok, cor, mon, rec, nueva, arte, frase: c.lab ? nueva ? '¡Cuac! Esto merece un nombre y una página en el recetario.' : rec ? 'Esta ya la conocemos, y sigue rica.' : al(['Mmm. No está mal, pero no es una bebida secreta. Mañana probamos otra.', 'Interesante. Muy interesante. ¿Y si cambiamos el toque final?', 'Me hizo cosquillas en el pico. Sigamos buscando.']) : c.antojo && rec !== c.antojo ? 'No era lo que soñé, ¡pero me encanta igual!' : di('cr' + (ok === 5 ? 'b' : ok >= 3 ? 'm' : 'x'), ok === 5 ? RINCON.bien : ok >= 3 ? RINCON.medio : RINCON.mal) }; if (!c.lab && c.b === SU_TAZA[c.id]) conoce(c.id).taza = true;
      S.monedas += mon; S.corazones += cor; S.hoy.m += mon; S.hoy.c += cor; if (c.lab) S.lab = S.dia; else S.hoy.tazas = (S.hoy.tazas || 0) + 1; ok >= 3 ? son.fiesta() : son.bien(); pinta();
    },
    alee() { if (S.cafe.lab) { S.cafe = null; modo = null; son.toc(); pinta(); return; } S.lector = { id: S.cafe.id }; quiere(S.cafe.id, 2); const z = S.lazo; S.lazo = null; S.cafe = null; siguiente(); pinta(); if (z) lazo(...z); },
    sincafe() { S.lector = { id: S.cafe.id }; S.cafe = null; siguiente(); pinta(); avisa('Se quedó leyendo de todas formas. Otro día le sirves algo.'); },
    hoja(k) { hoja = k; son.toc(); A.libreta(); },
    recuerda(k) { const h = HISTORIAS[k], a = S.hist[k], n = w => w === 2 ? 'Patito' : cli(h.quien[w]).n; ventana(`<div class="top"><h2>${h.n}</h2><button class="b claro" data-a="hoja" data-v="pedidos">Volver</button></div>${h.caps.slice(0, a.c).map((c, i) => `<h3>${i + 1}. ${c.t}</h3><div class="guion">${c.l.map(([w, t]) => `<p><b>${n(w)}:</b> ${t}</p>`).join('')}${c.q && c.q.o[a.e[i]] ? `<p><i>${c.q.o[a.e[i]][0]}</i></p><p><b>${n(c.q.o[a.e[i]][1])}:</b> ${c.q.o[a.e[i]][2]}</p>` : ''}</div>`).join('')}`); },
    cerrar() { $('#ventana').close(); },
    nueva() { ventana('<h2>¿Empezar de cero?</h2><p>Se borrarán tus monedas, corazones, cartas y decoraciones.</p><div class="pie" style="padding:4px 0"><button class="b claro" data-a="cerrar">Conservar mi tiendita</button><button class="b" data-a="borrar">Empezar de cero</button></div>'); },
    borrar() { $('#ventana').close(); nueva($('#nombre').value.trim() || 'La tiendita de Patito'); entra(); }
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b.dataset.v); else if (e.target.id === 'ventana') e.target.close(); });
  Mundo.alAbrir = () => { if (!$('#ventana').open) A.tirar(); };
  Mundo.alTocar = g => { if (enTitulo || modo) return; if (S.fase === 'atiende') A.genero(g); };

  /* ---------- Tarjeta para compartir ---------- */
  let ausente = 0, foto = null, vez = 0, descargas = null; const incrustada = (() => { try { return self !== top; } catch (e) { return true; } })();
  if (window.claude?.use) window.claude.use('downloads').then(d => { descargas = d; if ($('#tarjeta')) $('#tarjeta').dataset.cita ? tarjetaCita() : tarjeta(); }).catch(() => {});
  const comparte = (() => { try { return navigator.canShare({ files: [new File(['x'], 'x.jpg', { type: 'image/jpeg' })] }); } catch (e) { return false; } })();
  const pista = t => { const p = $('#pistaT'); if (p) p.textContent = t; };
  const texto = () => $('#tarjeta')?.dataset.cita ? `Patito Lector me preparó una cita a ciegas con un libro: ${LIBROS[S.mia.l].p.join(', ').toLowerCase()}. ¿Qué te tocaría a ti? patitolector.cl` : `Esta es mi tiendita de libros: ${S.nombre}. Preparo citas a ciegas con libros junto a Patito. ¿Te atreves a una? patitolector.cl`;
  const tarjetaCita = async () => {
    const c = S.mia, l = LIBROS[c.l], f = c.f = c.f || 'historia', ya = $('#tarjeta')?.src || '', puede = descargas || !incrustada, n = ++vez; guarda();
    ventana(`<div class="top"><h2>Tu cita a ciegas</h2><button class="b claro" data-a="cerrar">Cerrar</button></div>
      <div class="pest" role="tablist">${[['historia', 'Historia'], ['post', 'Publicación']].map(([k, t]) => `<button role="tab" aria-selected="${f === k}" data-a="miformato" data-v="${k}">${t}</button>`).join('')}</div>
      <img id="tarjeta" data-cita="1" class="${f}" alt="Tarjeta con tu cita a ciegas envuelta y sus tres pistas"${ya ? ` src="${ya}"` : ''}>
      <div class="pie fija">${comparte ? '<button class="b" data-a="enviar">Compartir</button>' : ''}${puede ? `<button class="b${comparte ? ' claro' : ''}" data-a="bajar">Guardar</button>` : ''}<button class="b claro" data-a="copiar">Copiar texto</button></div>
      <p class="nota" id="pistaT" role="status">${puede || comparte ? '' : 'Mantén presionada la imagen, o haz clic derecho, para guardarla.'}</p>`);
    const z = await Tarjeta.cita({ alto: f === 'historia' ? 1920 : 1350, papel: c.papel, cinta: c.cinta, pistas: l.p, patito: null });
    if (n !== vez) return; z.toBlob(b => { const i = $('#tarjeta'); if (n !== vez || !i) return; i.blob = b; i.src = z.toDataURL('image/jpeg', .92); i.classList.add('lista'); }, 'image/jpeg', .92);
  };
  const tarjeta = async () => {
    const L = logros(), mios = Object.keys(STICKERS).filter(k => L.st.includes(k)), t = S.tar = { f: 'historia', pap: S.evento || 'rosa', ...S.tar }; if (!mios.includes(t.pat)) t.pat = mios[mios.length - 1] || null; if (!S.papeles.includes(t.pap)) t.pap = 'rosa'; guarda();
    const ya = $('#tarjeta'), pos = $('#ventana').scrollTop, lados = [...document.querySelectorAll('.tira')].map(e => e.scrollLeft), foco = document.activeElement?.dataset, sel = foco?.a && `[data-a="${foco.a}"]${foco.v ? `[data-v="${foco.v}"]` : ''}`, src = ya?.src || '', puede = descargas || !incrustada;
    ventana(`<div class="top"><h2>Tu tarjeta</h2><button class="b claro" data-a="cerrar">Cerrar</button></div>
      <div class="pest" role="tablist">${[['historia', 'Historia'], ['post', 'Publicación']].map(([k, n]) => `<button role="tab" aria-selected="${t.f === k}" data-a="formato" data-v="${k}">${n}</button>`).join('')}</div>
      <img id="tarjeta" class="${t.f}" alt="Tarjeta de ${S.nombre.replace(/[&<>"]/g, '')} con la foto de la tiendita y sus logros"${src ? ` src="${src}"` : ''}>
      <div class="pie fija">${comparte ? '<button class="b" data-a="enviar">Compartir</button>' : ''}${puede ? `<button class="b${comparte ? ' claro' : ''}" data-a="bajar">Guardar</button>` : ''}<button class="b claro" data-a="copiar">Copiar texto</button></div>
      <p class="nota" id="pistaT" role="status">${puede || comparte ? '' : 'Mantén presionada la imagen, o haz clic derecho, para guardarla.'}</p>
      <h3>Tu Patito</h3>${mios.length ? `<div class="tira">${mios.map(k => `<button aria-label="${STICKERS[k].n}" aria-pressed="${t.pat === k}" data-a="posa" data-v="${k}"><img src="portadas/patito-${k}.webp" alt=""></button>`).join('')}</div>` : '<p class="nota">Cuando ganes tu primer Patito del álbum, aparecerá en la tarjeta.</p>'}
      <h3>El papel</h3><div class="tira">${S.papeles.map(k => `<button aria-label="${PAPELES[k].n}" aria-pressed="${t.pap === k}" data-a="envuelve" data-v="${k}"><i style="background:url(&quot;${papelURI(k)}&quot;) 0 0/34px"></i></button>`).join('')}</div>
      <h3>La cinta</h3><div class="cintas">${S.cintas.map(k => `<button style="background:${CINTAS[k]}" aria-label="Cinta ${CINTA_NUEVA[k]?.n.toLowerCase() || k}" aria-pressed="${(t.cin || 'ciruela') === k}" data-a="amarra" data-v="${k}"></button>`).join('')}</div>`);
    $('#ventana').scrollTop = ya ? pos : 0; document.querySelectorAll('.tira').forEach((e, i) => { e.scrollLeft = lados[i] || 0; }); if (ya && sel) $('#ventana').querySelector(sel)?.focus({ preventScroll: true });
    const n = ++vez, uri = s => 'data:image/svg+xml,' + encodeURIComponent(s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"')), citas = Object.values(S.clientes).reduce((a, k) => a + k.n, 0), post = Object.keys(STICKERS).length + Object.keys(SUCURSALES).length + Object.keys(EVENTOS).length;
    const c = await Tarjeta.dibuja({ alto: t.f === 'historia' ? 1920 : 1350, foto: foto[t.f], nombre: S.nombre, reto: retoHecho() ? `Cita del día: ${S.reto.cor} de 5${S.reto.racha > 1 ? `, racha de ${S.reto.racha} días` : ''}` : '', fama: FAMA.filter(f => S.corazones >= f[0]).pop()[1], papel: t.pap, cinta: t.cin || 'ciruela', patito: t.pat && `portadas/patito-${t.pat}.webp`, lugar: S.evento ? EVENTOS[S.evento].n : SUCURSALES[S.lugar].n,
      cifras: [[String(S.corazones), S.corazones === 1 ? 'corazón' : 'corazones', uri(corazon(true))], [String(citas), citas === 1 ? 'cita a ciegas' : 'citas a ciegas', uri('<svg viewBox="0 0 24 24"><path d="M4 9h16v12H4z" fill="#f3a9c6"/><path d="M3 6h18v5H3z" fill="#e58bb0"/><path d="M10.500 6h3v15h-3z" fill="#bd4470"/><path d="M12 6C8 6 5.500 1 9 1s3 5 3 5 0-5 3-5 1 5-3 5z" fill="#bd4470"/></svg>')], [`${L.st.length}/${post}`, 'stickers', uri('<svg viewBox="0 0 24 24"><path d="M12 1l3.200 6.800 7.300 1-5.300 5.200 1.300 7.500L12 17.900l-6.500 3.600 1.300-7.500L1.500 8.800l7.300-1z" fill="#f5c518"/></svg>')]] });
    if (n !== vez) return; c.toBlob(b => { const i = $('#tarjeta'); if (n !== vez || !i) return; i.blob = b; i.src = c.toDataURL('image/jpeg', .92); i.classList.add('lista'); }, 'image/jpeg', .92);
  };
  const alDia = cambio => { if (!cambio) return; repone(); if (enTitulo) mundo(); else if (!modo && !ocupado && !Mundo.peli && S.fase === 'ordena') pinta(); };
  // Lo que pasa al ver el libro
  const descubre = o => { if (o === S.res) { setTimeout(() => Mundo.corazones(5), 500); return; } if (o === S.manana1 && !o.listo) { o.da = gana(MANANAS[o.i].p); o.listo = true; } };
  const lazo = (id, n) => { const c = cli(id), z = LAZOS[id], t = { 1: ['Ya se conocen de verdad', `<p>Ahora ${c.n} se sabe tu nombre: “¡Hola, ${esc(quien())}!”. Lo estuvo practicando todo el camino.</p>`], 2: ['¡Ahora son amigos!', `<div class="especial"><b>${z.r[0]}</b>Queda guardado en tu libreta.</div><p>“${z.r[1]}”</p>`], 3: [`${c.n} te cuenta un secreto`, z.s.map(s => `<p>“${s}”</p>`).join('')], 4: ['Como de la familia', `<p>“${di('familia', FAMILIA)}”</p>`] }[n];
    son.fiesta(); ventana(`<div class="evento lazo"><img src="${Mundo.retrato(id)}" alt="${c.n}"><h2>${t[0]}</h2>${t[1]}<p class="nota">Te dejó ${n * 10} monedas con mucho cariño.</p><button class="b" data-a="cerrar" autofocus>${n === 3 ? 'Guardar su secreto' : 'Darle un abrazo'}</button></div>`); };
  const extrana = dias => { const q = Object.keys(S.clientes).filter(id => S.clientes[id].n).sort((a, b) => am(S.clientes[b]) - am(S.clientes[a])).slice(0, 3), m = Math.min(40, 10 + dias * 3); S.monedas += m; pinta(); son.fiesta();
    ventana(`<div class="evento lazo"><span class="caras">${q.map(id => `<img src="${Mundo.retrato(id)}" alt="${cli(id).n}">`).join('')}</span><h2>¡Te extrañamos!</h2><p>${al(EXTRANO)}</p><div class="especial"><b>Una vaquita de bienvenida</b>Entre todos juntaron ${m} monedas para ti.</div><button class="b" data-a="cerrar" autofocus>¡Qué bueno volver!</button></div>`); };
  const presenta = () => { const e = EVENTOS[S.evento]; if (!e || S.fase !== 'ordena') return; son.fiesta();
    ventana(`<div class="evento"><img src="eventos/${S.evento}.webp" alt=""><h2>${e.n}</h2><p>${e.d}</p><div class="especial"><b>Hoy</b>${e.regla}</div>${S.evNuevo && !e.papel ? `<p class="nota">Papel nuevo para ti: ${PAPELES[S.evento].n.toLowerCase()}.</p>` : ''}<button class="b" data-a="cerrar" autofocus>¡A celebrar!</button></div>`); };
  // El opening: la calle, el cartel que gira y Patito preparando los pedidos. Se ve al entrar y al cambiar de sucursal.
  const opening = () => {
    const c = $('#cine'), v = $('#velo'); $('#barra').hidden = $('#panel').hidden = true; c.hidden = false; c.classList.remove('sale'); v.style.opacity = 1; c.querySelector('button').focus({ preventScroll: true });
    Mundo.opening(() => { c.classList.add('sale'); setTimeout(() => { if (c.classList.contains('sale')) c.hidden = true; }, 750); $('#barra').hidden = $('#panel').hidden = false; if (!S.intro && S.dia < 4 && !modo) { modo = 'intro'; hojaI = 0; } pinta(); const pre = S.presentar; S.presentar = false; if (ausente) { const d = ausente; ausente = 0; extrana(d); } else if (S.evento && pre) presenta(); else if (S.dia > 1 && S.fase === 'ordena') avisa(`${S.evento ? EVENTOS[S.evento].n + '. ' : ''}Hoy abrimos en: ${SUCURSALES[S.lugar].n.toLowerCase()}`); }, o => { v.style.opacity = o; }, k => son[k]());
  };
  addEventListener('keydown', e => { if (e.key === 'Escape' && Mundo.peli) Mundo.corta(); });
  const entra = () => { $('#titulo').hidden = true; musica(mundo()); enTitulo = false; $('#credito').hidden = false; opening(); };
  if (S?.ultFecha && S.dia > 1) { const d = Math.round((new Date(new Date().toDateString()) - new Date(S.ultFecha)) / 864e5); if (d >= 3) ausente = d; }
  const hay = !!S; if (S?.v === 1) convierte(); if (S) Object.keys(REGALOS).forEach(k => { if (!REGALOS[k].pr && !S.regalos.includes(k)) S.regalos.push(k); }); if (!S) nueva('La tiendita de Patito'); repara(); if (!S.lugares) { S.lugares = ['jardin', 'atardecer']; S.lugar = 'atardecer'; }
  $('#nombre').value = quien();
  $('#nombre').addEventListener('input', e => { S.nombre = 'La tiendita de ' + limpio(e.target.value); clearTimeout(ta); ta = setTimeout(mundo, 250); });
  $('#nombre').addEventListener('change', e => { e.target.value = limpio(e.target.value); });
  // El stock se consulta al entrar y al volver a la pestaña
  repone(); Tienda.actualiza().then(alDia); document.addEventListener('visibilitychange', () => { if (!document.hidden) Tienda.actualiza().then(alDia); });
  const bt = $('#abrir .b'); bt.disabled = false; bt.textContent = hay ? `Continuar el día ${S.dia}` : 'Abrir mi tiendita'; $('#abrir .enlace').hidden = !hay;
  $('#abrir').addEventListener('submit', e => { e.preventDefault(); son.puerta(); entra(); });
  addEventListener('resize', encuadre);
  mundo(); encuadre();
})();
