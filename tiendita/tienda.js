// El stock de patitolector.cl, en vivo. El juego solo ofrece citas que se puedan comprar hoy,
// y las citas nuevas de la tienda entran solas: su género y sus pistas salen del nombre y las categorías.
// La última copia queda guardada, para jugar sin internet. Si la tienda no responde, se usa el catálogo de datos.js.
const Tienda = (() => {
  const CLAVE = 'tiendita-stock-v1', MIN = 12;
  // Categorías que no entran al juego por ser para adultos, y productos que no son una cita con un libro
  const FUERA = ['bdsm', 'erotico', 'adornos-librero'], NO = /pack|cajita|holocausto/i, EBOOK = /e-?book/i;
  const POR_NOMBRE = [['romantasy', /romantasy/i], ['misterio', /thriller|crimen|misterio/i], ['cozy', /cozy|acogedor|cottagecore/i], ['gotico', /g[oó]tic|terror/i], ['historica', /ficci[oó]n hist|vintage/i], ['romcom', /comedia/i], ['romance', /romance/i], ['fantasia', /fantas[ií]a|ciencia ficci/i]];
  const genero = (n, k) => {
    const x = POR_NOMBRE.map(([g, r]) => [g, n.search(r)]).filter(a => a[1] >= 0).sort((a, b) => a[1] - b[1])[0]; if (x) return x[0];
    const t = c => k.includes(c); return t('cozy') ? 'cozy' : t('fantasia') && t('romance') ? 'romantasy' : t('misterio') ? (t('sobrenatural') ? 'gotico' : 'misterio') : t('comedia-romantica') ? 'romcom' : t('ficcion-historica') ? 'historica' : t('romance') ? 'romance' : t('fantasia') ? 'fantasia' : t('tarde-de-domingo') ? 'cozy' : null;
  };
  const ANIMO = { drama: 'llorar', 'comedia-romantica': 'reir', cozy: 'calma', 'tarde-de-domingo': 'calma', 'enemies-to-lovers': 'vertigo', misterio: 'vertigo', fantasia: 'viaje', 'ficcion-historica': 'viaje', feminismo: 'pensar', sobrenatural: 'pensar' }, BASE = { romance: 'calma', misterio: 'vertigo', romantasy: 'vertigo', cozy: 'calma', gotico: 'pensar', historica: 'viaje', romcom: 'reir', fantasia: 'viaje' };
  // Pistas para las citas nuevas. Primero lo que dice el nombre; después, sus categorías.
  const PALABRAS = [[/navid/i, 'Huele a pino y a galletas', 'Pasa en Navidad'], [/gat[oui]/i, 'Hay gatos, y mandan ellos', 'Con bigotes y ronroneos'], [/perr/i, 'Con un perrito inolvidable', 'Ternura con cuatro patas'], [/vampir/i, 'Hay colmillos', 'Alguien duerme de día'], [/bruj|hechi/i, 'Hay brujas y hechizos', 'Con caldero incluido'], [/hada|fae|elf/i, 'Hay hadas, y no siempre son buenas', 'Seres del bosque'], [/drag/i, 'Hay dragones', 'Con escamas y fuego'], [/ital/i, 'Se pasea por Italia', 'Sabe a verano italiano'], [/par[ií]s|franc/i, 'Con acento francés', 'Pasa por Francia'], [/libre|bibliotec/i, 'Hay libros dentro del libro', 'Pasa entre estantes'], [/mitolog|dios/i, 'Hay dioses de por medio', 'Con aires de mitología'], [/retelling|cuento/i, 'Un cuento conocido, vuelto a contar', 'Érase otra vez'], [/academia|escuela/i, 'Pasa entre pasillos y salas de clase', 'Con uniforme y secretos'], [/otoñ/i, 'Con hojas secas y bufanda', 'Pasa en otoño'], [/verano|playa/i, 'Pasa en verano', 'Con sol y arena'], [/ingl[eé]s/i, 'Se lee en inglés', 'Para practicar el inglés'], [/2 libros|dos libros|bilog/i, 'Vienen 2 libros', 'Una cita doble']];
  const POR_CAT = { 'enemies-to-lovers': ['De enemigos a enamorados', 'Primero se detestan'], lgbtq: ['Romance LGBTQ+', 'Amor con orgullo'], drama: ['Trae pañuelos', 'Con harto drama'], cozy: ['Acogedor, como una mantita', 'Un abrazo hecho libro'], 'comedia-romantica': ['Para reírse y suspirar', 'Risa y mariposas'], feminismo: ['Mujeres que no piden permiso', 'Con protagonistas valientes'], sobrenatural: ['Con un toque sobrenatural', 'Algo ahí no es de este mundo'], misterio: ['Hay un misterio que resolver', 'Nadie dice toda la verdad'], fantasia: ['Hay magia', 'En un mundo inventado'], 'ficcion-historica': ['Un viaje a otra época', 'Pasa en tiempos pasados'], 'tarde-de-domingo': ['Para una tarde de domingo', 'Se lee sin apuro'], romance: ['Alguien se enamora', 'Con mariposas en la guata'] };
  const RELLENO = [['Llega envuelto y en secreto', 'No se aceptan adivinanzas'], ['Recién llegado a la tiendita', 'Nuevo en el librero'], ['Perfecta para regalar', 'Un autoregalo con todas sus letras']];
  const limpia = t => { const e = document.createElement('textarea'); e.innerHTML = String(t); return e.value.replace(/<[^>]*>|[<>&"]/g, '').replace(/\s+/g, ' ').trim(); };
  // Un e-book nuevo: la primera pista siempre cuenta que se lee en pantalla
  const DIGITAL = ['Se lee en pantalla', 'Va directo al e-reader', 'Es digital y no pesa nada'];
  const armaEbook = p => {
    const c = p.n.replace(/^.*?e-?books?\s*(sorpresa)?\s*(de\s+)?/i, '').trim() || 'Sorpresa digital', e = genero(c, p.k) || 'cozy', v = [DIGITAL, [c]]; PALABRAS.forEach(([r, ...t]) => { if (v.length < 3 && r.test(c)) v.push(t); }); if (v.length < 3) v.push(RELLENO[2]);
    return { sku: p.id, n: p.n, c: c[0].toUpperCase() + c.slice(1), g: 'ebook', e, m: [BASE[e]], p: v.map(x => x[0]), v, u: p.u };
  };
  const arma = p => {
    if (EBOOK.test(p.n)) return armaEbook(p);
    const n = p.n, g = genero(n, p.k); if (!g) return null;
    let c = n.replace(/\(\d+\)/g, '').replace(/[,–-]?\s*(2|dos) libros/i, '').trim(); const corto = c.replace(/^(romantasy|romance|thriller|cozy|g[oó]tico|ficci[oó]n hist[oó]rica|libro|comedia rom[aá]ntica|fantas[ií]a|en ingl[eé]s,?)\s+(de\s+|en\s+|con\s+|y\s+)?/i, '').trim(); if (corto.length > 3) c = corto[0].toUpperCase() + corto.slice(1);
    const m = [...new Set(p.k.map(k => ANIMO[k]).filter(Boolean))].slice(0, 2); if (!m.length) m.push(BASE[g]);
    const v = [[c]]; PALABRAS.forEach(([r, ...t]) => { if (v.length < 3 && r.test(n)) v.push(t); }); Object.keys(POR_CAT).forEach(k => { if (v.length < 3 && p.k.includes(k)) v.push(POR_CAT[k]); }); RELLENO.forEach(t => { if (v.length < 3) v.push(t); });
    return { sku: p.id, n, c, g, m, p: v.map(x => x[0]), v, u: p.u };
  };

  const propias = LIBROS.slice(), porSku = new Map(propias.map(l => [l.sku, l])); let foto = null, pidiendo = null;
  try { foto = JSON.parse(localStorage.getItem(CLAVE)); if (!Array.isArray(foto?.cat)) foto = null; } catch (e) { foto = null; }
  // Las citas nuevas se guardan en LIBROS bajo su número de producto, así las partidas las reconocen siempre.
  const aplica = f => {
    const id = new Map(f.cat.map(p => [p.id, p])); LIBROS.forEach(l => { l.hay = !f.eb && l.g === 'ebook'; }); // una copia guardada antes de los e-books no dice nada de ellos
    propias.forEach(l => { const p = id.get(l.sku); if (p) { l.hay = p.h; l.u = p.u; } });
    (f.nuevas = f.nuevas || []).forEach(l => { if (!LIBROS[l.sku]) LIBROS[l.sku] = { ...l, id: l.sku, hay: false }; });
    f.cat.forEach(p => { if (porSku.has(p.id) || p.k.some(k => FUERA.includes(k)) || NO.test(p.n)) return; let l = LIBROS[p.id]; if (!l) { const x = arma(p); if (!x) return; f.nuevas.push(x); l = LIBROS[p.id] = { ...x, id: p.id }; } l.hay = p.h; l.u = p.u; });
  };
  if (foto) aplica(foto);
  const lista = () => { const h = LIBROS.filter(l => l.hay !== false); return h.length >= MIN ? h : LIBROS.filter(() => true); };

  // Pregunta a la tienda, a lo más cada diez minutos
  const actualiza = () => {
    if (!/(^|\.)patitolector\.cl$|^localhost$|^appassets\.androidplatform\.net$/.test(location.hostname) || (foto?.eb && Date.now() - foto.t < 6e5)) return Promise.resolve(false);
    return pidiendo = pidiendo || (async () => {
      const cat = []; for (let pag = 1, de = 1; pag <= de && pag <= 6; pag++) {
        const r = await fetch(`/wp-json/wc/store/v1/products?category=212,291&per_page=100&page=${pag}&_fields=id,name,slug,is_in_stock,categories`, { cache: 'no-cache', credentials: 'omit' }); if (!r.ok) throw Error(r.status);
        de = +r.headers.get('X-WP-TotalPages') || 1; (await r.json()).forEach(p => { const k = p.categories.map(c => c.slug); if (k.includes('libro') || EBOOK.test(p.name)) cat.push({ id: p.id, n: limpia(p.name), u: p.slug, h: !!p.is_in_stock, k }); }); // 212: libros, 291: e-reader (de ahí solo los e-books, no las fundas)
      }
      if (cat.length < MIN) return false; const antes = JSON.stringify(foto?.cat); foto = { t: Date.now(), eb: true, cat, nuevas: foto?.nuevas || [] }; aplica(foto); try { localStorage.setItem(CLAVE, JSON.stringify(foto)); } catch (e) { /* sin guardado */ } return JSON.stringify(cat) !== antes;
    })().catch(() => false).finally(() => { pidiendo = null; });
  };
  // Si una cita se agotó, otra del mismo género que sí esté
  const parecida = l => { const c = lista().filter(x => x.g === l.g && x.hay !== false); return c.find(x => x.m.some(m => l.m.includes(m))) || c[0] || null; };
  return { lista, actualiza, parecida, genero };
})();
