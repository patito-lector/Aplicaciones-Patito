// Generadores de tableros. No tocan la pantalla: reciben palabras y devuelven datos.
const Motor = (() => {
  // Quita tildes y diéresis, pero conserva la Ñ.
  const limpiar = s => s.toUpperCase().replace(/Ñ/g, '\u0001').normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'Ñ').replace(/[^A-ZÑ]/g, '');

  // Azar con semilla: la misma semilla da el mismo tablero en todos los teléfonos.
  function azar(semilla) {
    let h = 2166136261;
    for (const c of String(semilla)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return () => {
      h = (h + 0x6D2B79F5) | 0;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const barajar = (lista, r) => {
    const a = [...lista];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const leer = tema => tema.lista.trim().split('\n').map(l => {
    const [ver, pista] = l.split('|');
    return { ver, pista, w: limpiar(ver) };
  });
  // Sin repetidas ni palabras metidas dentro de otra.
  const compatibles = lista => lista.reduce((ok, p) =>
    ok.some(o => o.w.includes(p.w) || p.w.includes(o.w)) ? ok : [...ok, p], []);

  const SOPA = [
    { lado: 8, n: 6, dirs: [[1, 0], [0, 1]] },
    { lado: 10, n: 9, dirs: [[1, 0], [0, 1], [1, 1], [1, -1]] },
    { lado: 12, n: 12, dirs: [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]] }
  ];
  const CRUZ = [{ lado: 9, n: 6 }, { lado: 11, n: 9 }, { lado: 13, n: 13 }];
  const TODAS = SOPA[2].dirs;
  const LETRAS = 'AAAAAEEEEEIIIOOOOUUBCCDDFGHJLLMMNNÑPQRRRSSSTTVYZ';
  // Letras al azar que no deben formarse por accidente.
  const EVITAR = ['PUTA', 'PUTO', 'CACA', 'CULO', 'PENE', 'TETA', 'MIERDA', 'WEON', 'PICO', 'COÑO', 'SEXO', 'ZORRA', 'NAZI', 'POTO', 'PEDO', 'RAJA'];

  const cuantas = (g, w) => {
    const L = g.length; let n = 0;
    for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) for (const [dx, dy] of TODAS) {
      let i = 0;
      while (i < w.length && g[y + dy * i]?.[x + dx * i] === w[i]) i++;
      if (i === w.length) n++;
    }
    return n;
  };

  function sopa(palabras, nivel, semilla) {
    const { lado, dirs } = SOPA[nivel], r = azar(semilla);
    const aptas = palabras.filter(p => p.w.length >= 4 && p.w.length <= lado);
    // Con pocas palabras (una biblioteca recién empezada) el tablero lleva menos.
    const n = Math.min(SOPA[nivel].n, compatibles([...aptas].sort((a, b) => a.w.length - b.w.length)).length);
    for (let intento = 0; intento < 400; intento++) {
      const elegidas = compatibles(barajar(aptas, r)).slice(0, n).sort((a, b) => b.w.length - a.w.length);
      const g = Array.from({ length: lado }, () => Array(lado).fill(''));
      const puestas = elegidas.every(p => {
        for (let k = 0; k < 150; k++) {
          const [dx, dy] = dirs[Math.floor(r() * dirs.length)], m = p.w.length - 1;
          const x = Math.floor(r() * lado), y = Math.floor(r() * lado);
          const fx = x + dx * m, fy = y + dy * m;
          if (fx < 0 || fy < 0 || fx >= lado || fy >= lado) continue;
          if (![...p.w].every((c, i) => { const a = g[y + dy * i][x + dx * i]; return !a || a === c; })) continue;
          [...p.w].forEach((c, i) => { g[y + dy * i][x + dx * i] = c; });
          p = Object.assign(p, { x, y, dx, dy });
          return true;
        }
        return false;
      });
      if (!puestas || elegidas.length < n) continue;
      for (let k = 0; k < 20; k++) {
        const lleno = g.map(f => f.map(c => c || LETRAS[Math.floor(r() * LETRAS.length)]));
        if (EVITAR.some(m => cuantas(lleno, m)) || elegidas.some(p => cuantas(lleno, p.w) !== 1)) continue;
        return { lado, filas: lleno.map(f => f.join('')),
          palabras: barajar(elegidas, r).map(({ ver, pista, w, x, y, dx, dy }) => ({ ver, pista, w, x, y, dx, dy })) };
      }
    }
    throw new Error('No se pudo armar la sopa');
  }

  function cruzada(palabras, nivel, semilla) {
    const { lado, n } = CRUZ[nivel], r = azar(semilla);
    const aptas = palabras.filter(p => p.w.length >= 3 && p.w.length <= lado);
    let mejor = null;
    for (let intento = 0; intento < 60; intento++) {
      const g = new Map(), puestas = [], k = (x, y) => x + ',' + y;
      let x0 = 0, y0 = 0, x1 = 0, y1 = 0, cruces = 0;
      const poner = (p, x, y, v) => {
        [...p.w].forEach((c, i) => g.set(k(x + (v ? 0 : i), y + (v ? i : 0)), c));
        const fx = x + (v ? 0 : p.w.length - 1), fy = y + (v ? p.w.length - 1 : 0);
        if (!puestas.length) { x0 = x; y0 = y; x1 = fx; y1 = fy; }
        x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, fx); y1 = Math.max(y1, fy);
        puestas.push({ ver: p.ver, pista: p.pista, w: p.w, x, y, v });
      };
      // Cruces de una palabra en esa posición, o 0 si no cabe.
      const cabe = (p, x, y, v) => {
        const m = p.w.length, dx = v ? 0 : 1, dy = v ? 1 : 0;
        if (g.has(k(x - dx, y - dy)) || g.has(k(x + dx * m, y + dy * m))) return 0;
        if (Math.max(x1, x + dx * (m - 1)) - Math.min(x0, x) >= lado) return 0;
        if (Math.max(y1, y + dy * (m - 1)) - Math.min(y0, y) >= lado) return 0;
        let c = 0;
        for (let i = 0; i < m; i++) {
          const a = x + dx * i, b = y + dy * i, hay = g.get(k(a, b));
          if (hay) { if (hay !== p.w[i]) return 0; c++; }
          else if (g.has(k(a + dy, b + dx)) || g.has(k(a - dy, b - dx))) return 0;
        }
        return c;
      };
      const cola = compatibles(barajar(aptas, r));
      const largas = cola.filter(p => p.w.length >= Math.min(7, lado - 2));
      const primera = largas[0] || cola[0];
      poner(primera, 0, 0, false);
      let resto = cola.filter(p => p !== primera);
      for (let vuelta = 0; vuelta < 3 && puestas.length < n; vuelta++) {
        resto = resto.filter(p => {
          if (puestas.length >= n) return true;
          let op = null;
          for (const [pos, c] of g) for (let i = 0; i < p.w.length; i++) if (p.w[i] === c) {
            const [a, b] = pos.split(',').map(Number);
            for (const v of [false, true]) {
              const x = a - (v ? 0 : i), y = b - (v ? i : 0), cr = cabe(p, x, y, v);
              if (cr) { const s = cr * 10 + r() * 4; if (!op || s > op.s) op = { x, y, v, s, cr }; }
            }
          }
          if (!op) return true;
          poner(p, op.x, op.y, op.v); cruces += op.cr;
          return false;
        });
      }
      const s = puestas.length * 10 + cruces * 3 - Math.max(x1 - x0, y1 - y0);
      if (!mejor || s > mejor.s) mejor = { s, puestas, x0, y0, cols: x1 - x0 + 1, filas: y1 - y0 + 1 };
    }
    const ps = mejor.puestas.map(p => ({ ...p, x: p.x - mejor.x0, y: p.y - mejor.y0 }))
      .sort((a, b) => a.y - b.y || a.x - b.x || a.v - b.v);
    let num = 0, previo = '';
    for (const p of ps) { const c = p.x + ',' + p.y; if (c !== previo) num++; previo = c; p.n = num; }
    return { cols: mejor.cols, filas: mejor.filas, palabras: ps };
  }
  return { limpiar, azar, barajar, leer, sopa, cruzada, SOPA, CRUZ, EVITAR, cuantas };
})();
if (typeof module !== 'undefined') module.exports = Motor;
