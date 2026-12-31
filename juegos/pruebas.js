// Revisión completa:  node juegos/pruebas.js      Por partes:  node juegos/pruebas.js banco | mios
const assert = require('assert'), M = require('./motor.js'), { TEMAS } = require('./palabras.js');
for (const t of TEMAS) {
  const l = M.leer(t);
  assert.equal(new Set(l.map(p => p.w)).size, l.length, t.id + ': palabra repetida');
  for (const p of l) {
    assert(p.pista && p.w.length >= 3 && p.w.length <= 12, `${t.id}: ${p.ver}`);
    assert(!M.limpiar(p.pista).includes(p.w), `La pista contiene la respuesta: ${p.ver}`);
  }
}
const parte = process.argv[2];
if (parte !== 'mios') {
const mezcla = TEMAS.flatMap(M.leer);
const min = [99, 99, 99]; let lento = 0;
for (const [id, lista] of [...TEMAS.map(t => [t.id, M.leer(t)]), ['sorpresa', mezcla]])
  for (let nivel = 0; nivel < 3; nivel++) for (let s = 0; s < 25; s++) {
    let t0 = Date.now();
    const a = M.sopa(lista, nivel, id + s);
    assert.equal(a.palabras.length, M.SOPA[nivel].n);
    for (const p of a.palabras) {
      assert.equal([...p.w].map((_, i) => a.filas[p.y + p.dy * i][p.x + p.dx * i]).join(''), p.w);
      assert.equal(M.cuantas(a.filas, p.w), 1);
    }
    assert.deepEqual(a, M.sopa(lista, nivel, id + s), 'misma semilla, distinto tablero');
    lento = Math.max(lento, Date.now() - t0); t0 = Date.now();
    const c = M.cruzada(lista, nivel, id + s);
    lento = Math.max(lento, Date.now() - t0);
    min[nivel] = Math.min(min[nivel], c.palabras.length);
    assert(c.cols <= M.CRUZ[nivel].lado && c.filas <= M.CRUZ[nivel].lado);
    const g = {};
    for (const p of c.palabras) [...p.w].forEach((l, i) => {
      const k = (p.x + (p.v ? 0 : i)) + ',' + (p.y + (p.v ? i : 0));
      assert(!g[k] || g[k] === l); g[k] = l;
    });
    // Toda secuencia de 2 o más letras del tablero debe ser una palabra con pista.
    const sec = [];
    for (const v of [0, 1]) for (let i = 0; i < 13; i++) {
      let t = '';
      for (let j = 0; j <= 13; j++) { const l = g[v ? i + ',' + j : j + ',' + i]; if (l) t += l; else { if (t.length > 1) sec.push(t); t = ''; } }
    }
    assert.deepEqual(sec.sort(), c.palabras.map(p => p.w).sort());
  }
console.log('Banco bien. Mínimo de palabras cruzadas por tamaño:', min, 'Tablero más lento (ms):', lento);
}
if (parte !== 'banco') {
// Mis libros: biblioteca inventada con casos difíciles.
global.Motor = M; global.LIBROS = require('./libros.js').LIBROS;
const Mios = require('./mios.js');
for (const m of LIBROS) { new RegExp(m.t); for (const l of m.lista.trim().split('\n')) {
  const [ver, pista] = l.split('|'); assert(pista && l.split('|').length === 2, l);
  assert(!M.limpiar(pista).includes(M.limpiar(ver)), 'La pista contiene la respuesta: ' + ver);
} }
const L = (title, author, x = {}) => ({ title, author, status: 'read', ...x });
const libros = Mios.compactar({ books: [
  L('Harry Potter y la piedra filosofal', 'J. K. Rowling', { rating: 5 }), L('Rayuela', 'Cortázar, Julio'),
  L('Frida (edición especial)', 'Hayden Herrera'), L('El principito', 'Antoine de Saint-Exupéry', { frases: [{ t: 'Lo esencial es invisible a los ojos.' }, 'Era un amanecer. '.repeat(20)] }),
  L('東京', '村上'), L('It', 'Stephen King', { review: 'Me dio un miedo tremendo & <b>hermoso</b>.\nNo podía dormir pensando en las alcantarillas.' }),
  L('Cien años de soledad', 'Gabriel García Márquez'), L('Sin autor', ''), { title: 'Pendiente secreto', author: 'Nadie', status: 'tbr' }, null] });
assert.equal(libros.length, 8);
for (let s = 0; s < 300; s++) {
  const ps = Mios.pistas(libros, M.azar(s));
  assert(!ps.some(p => /pendiente|nadie/i.test(p.ver)), 'solo leídos');
  for (const p of ps) { assert(p.w && p.pista.length < 210, p.pista); const q = p.pista.match(/\p{L}+/gu).map(M.limpiar); assert(!q.includes(p.w), p.ver + ' / ' + p.pista); }
  M.sopa(ps, s % 3, s); M.cruzada(ps, s % 3, s);
}
for (const n of [1, 2, 3, 4]) { const ps = Mios.pistas(libros.slice(0, n), M.azar(n)); M.sopa(ps, 0, n); M.cruzada(ps, 0, n); }
// Con una biblioteca grande, ninguna pista nombra un título que otra pide completar.
const veinte = Mios.compactar({ books: Array.from({ length: 20 }, (_, i) => L('Relato ' + 'abcdefghijklmnopqrst'[i].repeat(5), 'Ana Apellid' + 'abcdefghijklmnopqrst'[i])) });
for (let s = 0; s < 100; s++) {
  const ps = Mios.pistas(veinte, M.azar(s)), tit = ps.filter(p => p.pista.startsWith('Completa'));
  for (const p of tit) assert(!ps.some(q => q !== p && !/^Relato$/i.test(p.ver) && q.pista.toUpperCase().includes(p.w)));
}
console.log('Mis libros bien.');
}
