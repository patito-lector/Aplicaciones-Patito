// Revisión del banco y de los generadores:  node juegos/pruebas.js
const assert = require('assert'), M = require('./motor.js'), { TEMAS } = require('./palabras.js');
for (const t of TEMAS) {
  const l = M.leer(t);
  assert.equal(new Set(l.map(p => p.w)).size, l.length, t.id + ': palabra repetida');
  for (const p of l) {
    assert(p.pista && p.w.length >= 3 && p.w.length <= 12, `${t.id}: ${p.ver}`);
    assert(!M.limpiar(p.pista).includes(p.w), `La pista contiene la respuesta: ${p.ver}`);
  }
}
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
console.log('Todo bien. Mínimo de palabras cruzadas por tamaño:', min, 'Tablero más lento (ms):', lento);
