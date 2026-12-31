// "Mis libros": convierte los leídos de la app Lecturas en palabras con pista.
// Solo lee; nunca escribe en los datos de Lecturas ni los envía a ninguna parte.
const Mios = (() => {
  const CLAVE_LECTURAS = 'patito-lector:v1';
  const llano = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const VACIAS = new Set(('para pero como cuando donde porque aunque desde hasta entre sobre esta este esto esos esas estos estas ella ellos ellas todo toda todos todas algo nada nadie cada mismo misma otro otra otros otras '
    + 'había habia haber hace hacer hizo tiene tenía tenia tengo eran eres está estaba estoy están estamos siempre nunca también tambien muy mucho mucha muchos muchas más menos solo sólo tanto tanta quien quién quienes cual cuál '
    + 'unos unas aquel aquella después despues antes ahora luego mientras sino según contra bajo pues puede pueden podía sido será sería fuera fueron somos libro libros capítulo capitulo volumen parte edición edicion tomo '
    + 'with from that this what when have your they them there their were will would could about into than then the and').split(/\s+/).map(llano));

  // Deja solo lo necesario de cada libro leído.
  const compactar = d => (Array.isArray(d?.books) ? d.books : []).filter(b => b && b.title && b.status === 'read').map(b => ({
    t: String(b.title).trim(), a: String(b.author || '').trim(), r: +b.rating || 0, res: String(b.review || '').trim(),
    fr: (Array.isArray(b.frases) ? b.frases : []).map(f => String(typeof f === 'string' ? f : f?.t || '').trim()).filter(Boolean)
  }));
  function deLecturas() {
    try { return compactar(JSON.parse(localStorage.getItem(CLAVE_LECTURAS))); } catch { return []; }
  }
  const sirve = p => { const w = Motor.limpiar(p); return w.length >= 4 && w.length <= 12 && [...p].filter(c => /\p{L}/u.test(c)).length === w.length; };
  const corto = t => t.replace(/\s*[(\[].*$/, '').split(/\s*:\s|\s+[-–—]\s+/)[0].trim() || t;
  function apellido(a) {
    a = a.replace(/\s*\(.*?\)/g, '').split(/\s*(?:;|&|\/| y | and )\s*/)[0];
    const c = a.split(/\s*,\s*/);
    // "Rowling, J. K." trae primero el apellido; "Ana Pérez, Luis Soto" son dos personas.
    const p = c.length > 1 && !/\s/.test(c[0]) ? c[0] : c[0].split(/\s+/).filter(x => !/^(jr|sr|phd)\.?$/i.test(x)).pop() || '';
    return p;
  }
  // "Cortázar, Julio" se lee mejor como "Julio Cortázar".
  const nombre = a => { const c = a.split(/\s*,\s*/).filter(Boolean); return c.length === 2 && !/\s/.test(c[0]) ? c[1] + ' ' + c[0] : c.join(', '); };
  const palabrasDe = t => t.match(/\p{L}+/gu) || [];
  // Reemplaza todas las apariciones, para que la pista no muestre la respuesta.
  const tapar = (t, p) => { const w = Motor.limpiar(p); return t.replace(/\p{L}+/gu, x => Motor.limpiar(x) === w ? '____' : x); };
  // Recorta alrededor del espacio en blanco sin partir palabras.
  function ventana(t, max = 105) {
    if (t.length <= max) return t;
    const i = t.indexOf('____'); let a = Math.max(0, Math.min(i - max / 2, t.length - max)), b = a + max;
    a = Math.floor(a);
    if (a > 0) a = t.indexOf(' ', a) + 1;
    if (b < t.length) b = Math.max(i + 4, t.lastIndexOf(' ', b));
    return (a > 0 ? '…' : '') + t.slice(a, b).trim() + (b < t.length ? '…' : '');
  }
  const pick = (l, r) => l[Math.floor(r() * l.length)];

  // Cada llamada elige huecos distintos, así el mismo libro da pistas nuevas.
  function pistas(libros, r = Math.random) {
    const out = [], poner = (ver, pista) => {
      const w = Motor.limpiar(ver);
      if (sirve(ver) && !palabrasDe(pista).some(x => Motor.limpiar(x) === w) && !Motor.EVITAR.includes(w))
        out.push({ ver: ver[0].toUpperCase() + ver.slice(1), pista, w });
    };
    const hueco = (t, evita = []) => pick(palabrasDe(t).filter(p => sirve(p) && !VACIAS.has(llano(p)) && !evita.includes(Motor.limpiar(p))), r);
    // Una pista no debe nombrar el título que otra pide completar: con libros de sobra,
    // cada uno aporta en esta partida su título o todo lo demás. Con pocos, aporta todo.
    const reparte = libros.length >= 12, soloTitulo = new Set(reparte ? libros.filter(() => r() < 0.35) : []);
    for (const b of libros) {
      const t = corto(b.t), ap = apellido(b.a), de = b.a ? `, de ${nombre(b.a)}` : '';
      if (ap && !soloTitulo.has(b)) poner(ap, b.r >= 4.5 ? `Apellido de quien escribió «${t}», que te encantó` : `Apellido de quien escribió «${t}»`);
      const p = hueco(t);
      if (p && (!reparte || soloTitulo.has(b))) palabrasDe(t).length > 1 ? poner(p, `Completa el título: «${tapar(t, p)}»${de}`) : b.a && poner(p, `Título de una sola palabra${de}`);
      if (soloTitulo.has(b)) continue;
      for (const f of b.fr) { const q = hueco(f.replace(/\s+/g, ' ')); if (q) poner(q, `Guardaste esta frase de «${t}»: “${ventana(tapar(f.replace(/\s+/g, ' '), q))}”`); }
      const orac = b.res.split(/(?<=[.!?…])\s+|\n+/).filter(o => o.length >= 25 && o.length <= 160), o = pick(orac, r);
      if (o) { const q = hueco(o); if (q) poner(q, `Escribiste sobre «${t}»: “${ventana(tapar(o, q))}”`); }
    }
    // Personajes y lugares de libros conocidos, una vez por mundo.
    for (const m of LIBROS) {
      const re = new RegExp(m.t);
      const b = libros.find(x => !soloTitulo.has(x) && re.test(llano(x.t)) && (!x.a || llano(x.a).includes(m.a)));
      if (b) for (const l of m.lista.trim().split('\n')) { const [ver, pista] = l.split('|'); if (Motor.limpiar(ver).length >= 3) out.push({ ver, pista: `${pista} (${corto(b.t)})`, w: Motor.limpiar(ver) }); }
    }
    const vistas = new Set();
    return Motor.barajar(out, r).filter(p => !vistas.has(p.w) && vistas.add(p.w));
  }
  const frase = (libros, r = Math.random) => { const l = libros.flatMap(b => b.fr.filter(f => f.length <= 220).map(f => [f, corto(b.t)])); return l.length ? pick(l, r) : null; };
  return { deLecturas, compactar, pistas, frase };
})();
if (typeof module !== 'undefined') module.exports = Mios;
