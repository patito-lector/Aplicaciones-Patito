// La tarjeta para compartir: un regalo envuelto con la foto de la tiendita, el Patito elegido y sus logros.
// Tarjeta.dibuja({ alto, foto, nombre, fama, cifras, patito, papel, lugar }) devuelve un canvas de 1080 de ancho.
const Tarjeta = (() => {
  const ANCHO = 1080, TITULO = '"Croissant One", serif', TEXTO = '"Josefin Sans", sans-serif', guardadas = {};
  const imagen = u => guardadas[u] = guardadas[u] || new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => { delete guardadas[u]; r(null); }; i.src = u; });
  const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const redondo = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
  const sombra = (x, c, d, y) => { x.shadowColor = c; x.shadowBlur = d; x.shadowOffsetY = y; };
  const cubre = (x, i, a, b, w, h) => { const k = Math.max(w / i.width, h / i.height), sw = w / k, sh = h / k; x.drawImage(i, (i.width - sw) / 2, (i.height - sh) / 2, sw, sh, a, b, w, h); };
  // Achica la letra hasta que quepa; si aún es larga, usa dos líneas
  const titulo = (x, t, ancho, max) => {
    const mide = (s, n) => { x.font = `${n}px ${TITULO}`; return x.measureText(s).width; }; let n = max; while (n > max * .72 && mide(t, n) > ancho) n -= 2; if (mide(t, n) <= ancho) return { n, ls: [t] };
    const ps = t.split(' '); let mejor = [t], dif = 1e9; for (let i = 1; i < ps.length; i++) { const a = ps.slice(0, i).join(' '), b = ps.slice(i).join(' '), d = Math.max(mide(a, n), mide(b, n)); if (d < dif) { dif = d; mejor = [a, b]; } }
    while (n > 30 && Math.max(...mejor.map(l => mide(l, n))) > ancho) n -= 2; return { n, ls: mejor };
  };
  // El Patito recortado como sticker, con su borde blanco
  const sticker = (i, t) => { const m = 12, [c, x] = lienzo(t + m * 2, t + m * 2), [s, y] = lienzo(t, t), k = Math.min(t / i.width, t / i.height), w = i.width * k, h = i.height * k; y.drawImage(i, (t - w) / 2, (t - h) / 2, w, h); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#fff'; y.fillRect(0, 0, t, t);
    for (let a = 0; a < 28; a++) x.drawImage(s, m + Math.cos(a / 28 * 6.283) * m, m + Math.sin(a / 28 * 6.283) * m); x.imageSmoothingQuality = 'high'; x.drawImage(i, m + (t - w) / 2, m + (t - h) / 2, w, h); return c; };
  const lazo = (x, cx, cy, c, k) => { x.save(); x.translate(cx, cy); x.scale(k, k); x.fillStyle = c; sombra(x, 'rgba(60,30,40,.28)', 14, 6);
    [-1, 1].forEach(s => { x.beginPath(); x.moveTo(s * 6, 8); x.lineTo(s * 74, 104); x.lineTo(s * 84, 70); x.lineTo(s * 116, 74); x.lineTo(s * 28, 0); x.fill(); });
    [-1, 1].forEach(s => { x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(s * 40, -96, s * 158, -92, s * 142, -8); x.bezierCurveTo(s * 134, 58, s * 44, 44, 0, 0); x.fill(); });
    x.shadowColor = 'transparent'; x.fillStyle = 'rgba(40,10,25,.2)'; [-1, 1].forEach(s => { x.beginPath(); x.moveTo(s * 18, -4); x.bezierCurveTo(s * 52, -58, s * 112, -58, s * 108, -12); x.bezierCurveTo(s * 98, 24, s * 48, 18, s * 18, -4); x.fill(); });
    x.fillStyle = c; redondo(x, -27, -29, 54, 56, 18); x.fill(); x.fillStyle = 'rgba(255,255,255,.2)'; redondo(x, -18, -22, 12, 40, 6); x.fill(); x.restore(); };
  const dibuja = async o => {
    const [c, x] = lienzo(ANCHO, o.alto), hist = o.alto > 1500, [fondo, foto, pat, sello, ...ic] = await Promise.all([imagen(papelURI(o.papel)), typeof o.foto === 'string' ? imagen(o.foto) : o.foto, o.patito && imagen(o.patito), imagen(LOGO), ...o.cifras.map(f => imagen(f[2]))]);
    x.imageSmoothingQuality = 'high'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    x.fillStyle = PAPELES[o.papel].c; x.fillRect(0, 0, ANCHO, o.alto); if (fondo) for (let a = -20; a < ANCHO; a += 170) for (let b = -40; b < o.alto; b += 170) x.drawImage(fondo, a, b, 170.5, 170.5);
    // Etiqueta central. En la historia deja libres las franjas donde Instagram pone sus botones.
    const X = 80, W = ANCHO - X * 2, Y = hist ? 262 : 112, Z = hist ? 1650 : 1290, cin = CINTAS[o.cinta], fh = hist ? 690 : 560;
    x.save(); sombra(x, 'rgba(60,30,40,.25)', 12, 0); x.fillStyle = cin; x.fillRect(ANCHO / 2 - 36, -20, 72, o.alto + 40); x.restore();
    x.save(); sombra(x, 'rgba(60,30,40,.35)', 44, 16); x.fillStyle = '#fff8ea'; redondo(x, X, Y, W, Z - Y, 56); x.fill(); x.restore();
    const fx = X + 44, fy = Y + (hist ? 96 : 92), fw = W - 88;
    x.save(); redondo(x, fx, fy, fw, fh, 34); x.clip(); x.fillStyle = '#d9eff8'; x.fillRect(fx, fy, fw, fh); if (foto) cubre(x, foto, fx, fy, fw, fh); x.restore();
    lazo(x, ANCHO / 2, Y + 4, cin, hist ? 1.05 : .92);
    // Dónde está la tiendita hoy
    x.font = `700 32px ${TEXTO}`; const lw = x.measureText(o.lugar).width + 52; x.fillStyle = '#fff8ea'; x.save(); sombra(x, 'rgba(60,30,40,.22)', 14, 5); redondo(x, fx, fy + fh - 28, lw, 60, 30); x.fill(); x.restore(); x.fillStyle = '#4a3423'; x.fillText(o.lugar, fx + lw / 2, fy + fh + 13);
    if (pat) { const t = hist ? 340 : 270, s = sticker(pat, t); x.save(); x.translate(X + W - t * .47, fy + fh - t * .12); x.rotate(.09); sombra(x, 'rgba(60,30,40,.38)', 20, 9); x.drawImage(s, -s.width / 2, -s.height / 2); x.restore(); }
    // Nombre, fama y cifras
    const tx = fx + 6, libre = pat ? fw - (hist ? 330 : 262) : fw, T = titulo(x, o.nombre, libre, hist ? 84 : 72); let y = fy + fh + (hist ? 62 : 46); x.textAlign = 'left'; x.fillStyle = '#a34f78'; T.ls.forEach(l => { y += T.n * 1.04; x.font = `${T.n}px ${TITULO}`; x.fillText(l, tx, y); });
    y += hist ? 62 : 50; x.font = `600 ${hist ? 38 : 34}px ${TEXTO}`; x.fillStyle = '#7c624c'; x.fillText(o.fama, tx, y); if (o.reto) { y += hist ? 50 : 42; x.fillStyle = '#c0487a'; x.font = `700 ${hist ? 33 : 30}px ${TEXTO}`; x.fillText(o.reto, tx, y); } x.textAlign = 'center';
    const pie = hist ? 150 : 122, cy = (Math.max(y, fy + fh + (pat ? hist ? 170 : 130 : 0)) + Z - pie) / 2, cw = fw / o.cifras.length; o.cifras.forEach(([n, t], i) => { const mx = fx + cw * (i + .5); x.font = `${hist ? 66 : 54}px ${TITULO}`; const a = x.measureText(n).width, s = hist ? 56 : 46, tot = a + s + 12; if (ic[i]) x.drawImage(ic[i], mx - tot / 2, cy - s * .74, s, s); x.fillStyle = '#4a3423'; x.fillText(n, mx - tot / 2 + s + 12 + a / 2, cy + 8); x.font = `600 ${hist ? 31 : 28}px ${TEXTO}`; x.fillStyle = '#7c624c'; x.fillText(t, mx, cy + (hist ? 56 : 48)); });
    // Invitación
    x.save(); redondo(x, X, Y, W, Z - Y, 56); x.clip(); x.fillStyle = '#a34f78'; x.fillRect(X, Z - pie, W, pie); x.restore(); const d = pie + 26; if (sello) { x.save(); sombra(x, 'rgba(60,30,40,.3)', 12, 4); x.drawImage(sello, X + 26, Z - pie - 32, d, d); x.restore(); }
    x.textAlign = 'left'; x.fillStyle = '#fff8ea'; x.font = `${hist ? 45 : 41}px ${TITULO}`; x.fillText('Citas a ciegas con libros', X + d + 54, Z - pie * .54); x.font = `600 ${hist ? 37 : 34}px ${TEXTO}`; x.fillText('patitolector.cl', X + d + 54, Z - pie * .2);
    return c;
  };
  return { dibuja };
})();
