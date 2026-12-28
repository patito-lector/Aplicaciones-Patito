  /* ---------- Librero: lomos y portadas de frente en estantes decorados ----------
     El lomo se arma con la portada: su color, su tono de letra (b.lomo) y una franja de la imagen */
  function hashOf(str) { let h = 0; for (const c of str) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); }
  const SPINE_COLORS = ['#b5577f', '#8a3d5e', '#33809f', '#1f6787', '#c98a1c', '#8a5a2f', '#6f4f8a', '#3f7a70', '#c25f48', '#3d5a86', '#7d3350', '#5b7d43'];
  const ESTANTES = { rosa: '🌸 Rosa', cielo: '☁️ Celeste', madera: '🪵 Madera', noche: '🌙 Noche', navidad: '🎄 Navidad' }, ADORNOS = ['dragon', 'vela', 'planta', 'farol', 'taza', 'bola', 'gato', 'nieve', 'luna', 'rosas', 'reloj'];
  const estante = () => { const e = lee('patito-lector:v1:estante', ''); return Object.hasOwn(ESTANTES, e) ? e : today().slice(5, 7) === '12' ? 'navidad' : 'rosa'; };
  // Clave corta de una portada, para no guardar la imagen dos veces
  function coverKey(c) { return /^data:/.test(c || '') ? 'k' + c.length + ':' + c.slice(-32) : (c || ''); }
  function spineOk(b) { return !!(b.cover && /^#[0-9a-f]{6}$/i.test(b.spine || '') && (b.spineOf === b.cover || b.spineOf === coverKey(b.cover))); }
  const luz = hex => { const n = parseInt(hex.slice(1), 16), f = v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(n >> 16) + .7152 * f((n >> 8) & 255) + .0722 * f(n & 255); };
  const contraste = (a, b) => { const x = luz(a), y = luz(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const letra = c => contraste(c, '#fffaf0') >= 3.6 ? '#fffaf0' : '#2a1820';
  function coloresDe(img) {
    const c = document.createElement('canvas'); c.width = 24; c.height = 36; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, 24, 36);
    const d = x.getImageData(0, 0, 24, 36).data, bins = {};
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], g = d[i + 1], bl = d[i + 2], mx = Math.max(r, g, bl), mn = Math.min(r, g, bl), l = (mx + mn) / 510, sat = mx === mn ? 0 : (mx - mn) / (255 - Math.abs(mx + mn - 255)), k = (r >> 5) + ',' + (g >> 5) + ',' + (bl >> 5);
      const e = bins[k] || (bins[k] = { w: 0, r: 0, g: 0, b: 0, n: 0 }); e.w += (l > .92 || l < .04) ? .25 : .5 + sat; e.r += r; e.g += g; e.b += bl; e.n++;
    }
    const l = Object.values(bins).sort((a, b) => b.w - a.w).map(e => ['#' + [e.r, e.g, e.b].map(v => Math.round(v / e.n).toString(16).padStart(2, '0')).join(''), e.n]), base = l[0][0];
    /* la letra usa otro color de la misma portada si se lee bien; si no, crema o tinta */
    return [base, (l.find(e => e[1] >= 5 && contraste(e[0], base) >= 5) || [letra(base)])[0]];
  }
  const spineTried = new Set(); let colaLomos = [], lomosVan = 0, relojLomos = 0;
  function learnSpines(list) {
    list.forEach(b => { const k = b.id + coverKey(b.cover); if (b.cover && !spineOk(b) && !spineTried.has(k) && (navigator.onLine || /^data:/.test(b.cover))) { spineTried.add(k); colaLomos.push(b.id); } });
    while (lomosVan < 3 && colaLomos.length) sigueLomo();
  }
  async function sigueLomo() {
    const id = colaLomos.shift(), b = db.books.find(x => x.id === id); if (!b) return; lomosVan++;
    try { const antes = b.cover, img = await tapaDe(b), x = db.books.find(y => y.id === id); if (img && x && x.cover === antes) { [x.spine, x.lomo] = coloresDe(img); x.spineOf = coverKey(x.cover); clearTimeout(relojLomos); relojLomos = setTimeout(repintaLomos, 500); } } catch (e) { /* queda el color de siempre */ }
    lomosVan--; if (colaLomos.length) sigueLomo();
  }
  function repintaLomos() { try { save(); } catch (e) { /* sin espacio: solo se ve ahora */ } document.querySelectorAll('.lb .spine:not(.cara)').forEach(e => { const b = db.books.find(x => x.id === e.dataset.id); if (b && spineOk(b)) e.style.cssText = e.style.cssText.replace(/--c:[^;]*;?|--l:[^;]*;?/g, '') + ';' + tinte(b); }); }

  const anchoL = b => { const p = +b.pages || 0; return p ? Math.max(19, Math.min(38, Math.round(14 + p / 30))) : 22 + hashOf(b.id) % 8; };
  const tinte = b => { const c = spineOk(b) ? b.spine : SPINE_COLORS[hashOf(b.title + b.author) % SPINE_COLORS.length]; return `--c:${c};--l:${spineOk(b) && /^#[0-9a-f]{6}$/i.test(b.lomo || '') ? b.lomo : letra(c)}`; };
  const cssUrl = u => "url('" + String(u).replace(/[\\'"()\s<>]/g, c => encodeURIComponent(c).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29')) + "')";
  const etiqueta = b => esc(`${b.title}${b.author ? ' · ' + b.author : ''}${b.rating ? ' · ' + fmtRating(b.rating) + '★' : ''}`);
  const tituloL = b => b.title.split(/[:(]/)[0].trim() || b.title;
  function lomo(b, echado) {
    const h = hashOf(b.id + b.title), w = echado ? Math.min(26, Math.max(20, anchoL(b) * .85)) : anchoL(b), alto = echado ? 116 + h % 18 : 112 + h % 30, f = h % 4, t = tituloL(b), au = w >= 21 ? (b.author || '').split(',')[0].split(' ').slice(-1)[0].slice(0, 12) : '';
    const libre = alto - 27 - (au ? au.length * 6.1 + 6 : 0), ap = [.6, .72, .58, .6][f], una = libre / (t.length * ap), dos = w >= 21 && una < 10.5 && t.includes(' '), fs = Math.max(8.5, Math.min(w * (dos ? .38 : .56), 16, dos ? una * 1.6 : una)).toFixed(1);
    return `<button class="spine f${f}${echado ? ' ech' : ''}${dos ? ' dos' : ''}" data-id="${esc(b.id)}" title="${etiqueta(b)}" aria-label="${etiqueta(b)}" style="${echado ? `width:${alto}px;height:${Math.round(w)}px` : `--w:${w}px;height:${alto}px`};${tinte(b)}">${b.cover ? `<i style="background-image:${esc(cssUrl(b.cover))}"></i>` : ''}<span class="t" style="font-size:${fs}px"><b>${esc(t)}</b></span>${au ? `<small>${esc(au)}</small>` : ''}${+b.rating === 5 ? '<em>★</em>' : ''}</button>`;
  }
  const cara = b => `<button class="spine cara" data-id="${esc(b.id)}" title="${etiqueta(b)}" aria-label="${etiqueta(b)}">${coverHtml(b)}</button>`;
  const adorno = (n, c) => `<img class="ad${c ? ' ' + c : ''}" src="${n === 'patito' ? 'patito/feliz.webp' : `adornos/${n}.webp`}" alt="" loading="lazy">`;
  const CARA = 94;
  /* Cuáles van de frente: las mejor puntuadas de ese estante, sin quedar pegadas */
  function deFrente(l, n) {
    const si = []; l.map((b, i) => [i, b]).filter(x => x[1].cover).sort((a, b) => (+b[1].rating || 0) - (+a[1].rating || 0) || hashOf(a[1].id) - hashOf(b[1].id)).forEach(([i]) => { if (si.length < n && si.every(j => Math.abs(i - j) > 2)) si.push(i); }); return si;
  }
  function arma(list, W, nav) {
    const q = list.slice(), filas = [], ad = nav ? ['arbol', ...ADORNOS] : ADORNOS; let a = 0; const otro = () => { const x = a++ % (ad.length + 1); return x === 2 ? 'patito' : ad[x > 2 ? x - 1 : x]; };
    while (q.length) {
      const k = filas.length, pila = k % 3 === 1 && q.length > 6 ? q.splice(0, 4) : [], anchoP = pila.length ? 142 : 0, junto = !pila.length && k % 3 !== 2, sala = W - anchoP - (junto ? 50 : 0), caras = Math.max(1, Math.round(sala / 230)); let n = 1, si = [], mejor = 0;
      /* cuántos libros caben y cuáles van de frente: gana la mezcla que llena más el estante */
      const mide = (l, s) => l.reduce((x, b, i) => x + (s.includes(i) ? CARA + 4 : anchoL(b) + 2), 0);
      for (let c = 1; c <= caras; c++) for (let m = 1; m <= Math.min(q.length, 60); m++) { const l = q.slice(0, m), s = deFrente(l, c), u = mide(l, s); if (u <= sala && u + s.length * 14 > mejor) { mejor = u + s.length * 14; n = m; si = s; } }
      const l = q.splice(0, n), lleno = q.length > 0, usa = mide(l, si);
      const libros = l.map((b, i) => si.includes(i) ? cara(b) : lomo(b)).join(''), torre = pila.length ? `<div class="pila">${adorno(otro(), 'ar')}${pila.map(b => lomo(b, true)).join('')}</div>` : '';
      let fin = junto ? adorno(otro(), 'ju') : ''; if (!lleno && sala - usa > 90) fin += adorno(otro(), 'ju');
      filas.push(`<div class="fila${lleno ? ' llena' : ''}">${k % 2 ? libros + torre + fin : torre + libros + fin}</div>`);
    }
    while (filas.length < 3) filas.push(`<div class="fila sola">${filas.length === 0 ? `<p>${query ? 'Ningún libro coincide con la búsqueda.' : `Tu librero de ${year} está esperando su primer libro.<br>Toca <b>+</b> para añadirlo.`}</p>` : adorno(otro()) + adorno(otro()) + (W > 300 ? adorno(otro()) : '')}</div>`);
    return filas.join('');
  }
  let anchoLb = 0;
  function shelfHtml(list) {
    learnSpines(list); anchoLb = main.clientWidth; const e = estante(), s = getComputedStyle(main), W = anchoLb - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) - 28, pages = list.reduce((x, b) => x + (+b.pages || 0), 0);
    return `<div class="chips" role="group" aria-label="Estilo del librero">${Object.keys(ESTANTES).map(k => `<button class="chip ${k === e ? 'on' : ''}" data-estante="${k}" aria-pressed="${k === e}">${ESTANTES[k]}</button>`).join('')}</div>
      <div class="lb" data-e="${e}"><div class="corona"><span>Librero${allYears ? '' : ' ' + year}</span></div>${arma(list, W, e === 'navidad')}</div>
      ${list.length ? `<p class="shelf-caption">${list.length} libro${list.length === 1 ? '' : 's'}${pages ? ` · ${pages.toLocaleString('es')} páginas` : ''} · toca un libro para ver tu reseña</p>` : ''}`;
  }
  document.addEventListener('click', ev => { const e = ev.target.closest('[data-estante]'); if (!e) return; pon('patito-lector:v1:estante', e.dataset.estante); const x = e.parentNode.scrollLeft, y = window.scrollY; render(); const c = main.querySelector('[data-estante]'); if (c) c.parentNode.scrollLeft = x; window.scrollTo(0, y); });
  addEventListener('resize', () => { if (tab === 'read' && readView === 'shelf' && anchoLb && Math.abs(main.clientWidth - anchoLb) > 8) render(); });

