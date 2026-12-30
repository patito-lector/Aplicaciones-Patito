// La cafetería: elegir en la barra, los minijuegos, servir, los toques, el dibujo y el recetario secreto.
const Cafe = (() => {
  const Y0 = 168, ALTO = 118, $ = s => document.querySelector(s), mezcla = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const color = m => { const b = m.b ? TAZA.bebida[m.b].c : '#ffffff', l = m.leche && TAZA.leche[m.leche].c, c = l ? mezcla(b, l, .5) : b; return m.toque === 'frutilla' ? mezcla(c, '#f3a0be', .45) : c; };
  const nubes = y => `<path d="M58 ${y + 4}q4-20 22-16 6-18 22-14 16-4 20 14 18-2 20 16z" fill="#fffaf0"/>`;
  const encima = { crema: nubes, malva: y => [[64, 2, -12], [92, -3, 10], [118, 2, -8], [80, 7, 20], [106, 7, 5]].map(([x, d, r]) => `<rect x="${x}" y="${y - 8 + d}" width="17" height="13" rx="4" fill="${x % 4 ? '#fbd3df' : '#fff'}" transform="rotate(${r} ${x + 8} ${y})"/>`).join(''), canela: y => Array.from({ length: 16 }, (_, i) => `<circle cx="${62 + i * 47 % 78}" cy="${y - 2 + i * 5 % 7}" r="1.9" fill="#a5521f"/>`).join(''), limon: y => `<g transform="translate(140 ${Math.min(y, 62)})"><circle r="17" fill="#f5d327"/><circle r="13.5" fill="#fff6b8"/>${[0, 60, 120].map(a => `<path d="M-13 0H13" stroke="#f5d327" stroke-width="2.5" transform="rotate(${a})"/>`).join('')}</g>`, menta: y => `<g fill="#5fa652" transform="translate(98 ${y})"><path d="M0 2C-22 4-28-10-26-18-10-18 0-10 0 2z"/><path d="M2 2C22 6 30-6 29-14 14-16 4-8 2 2z"/><path d="M1 0C-6-14 0-24 4-26 12-16 8-4 1 0z" fill="#76bd68"/></g>`,
    frutilla: y => nubes(y) + `<path d="M98 ${y - 10}q-14-12-9-20 11-6 20 0 5 9-11 20z" fill="#d9304a"/><path d="M89 ${y - 30}l10-6 10 6-10 4z" fill="#6b8f47"/>`, miel: y => `<path d="M70 ${y}q8-6 14 0t14 0 14 0 14 0" fill="none" stroke="#f2a922" stroke-width="6" stroke-linecap="round"/><path d="M138 44v${26}q0 6-5 6t-5-6V44" fill="#f2a922"/>`, lavanda: y => [80, 98, 116].map((x, i) => `<path d="M${x} ${y + 2}l${(i - 1) * 6}-26" stroke="#6b8f47" stroke-width="2.5"/>${[8, 15, 22, 28].map(d => `<circle cx="${x + (i - 1) * 6 * d / 26}" cy="${y - d}" r="4.6" fill="#a98bdc"/>`).join('')}`).join(''), galleta: y => `<g transform="translate(134 ${Math.min(y, 58) - 8})"><circle r="21" fill="#dca460"/>${[[-8, -7], [6, -9], [9, 5], [-4, 7]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3.4" fill="#6b3f26"/>`).join('')}</g>`, caramelo: y => nubes(y) + `<path d="M68 ${y - 3}l12-9 8 9 12-14 10 14 10-10 8 10" fill="none" stroke="#c9771f" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`, nada: () => '' };
  const taza = (m, humo) => { const y = Y0 - m.v * ALTO, id = 'copa' + (taza.n = (taza.n || 0) + 1); return `<svg viewBox="0 0 210 196" role="img" aria-label="Taza${m.b ? `: ${TAZA.bebida[m.b].n.toLowerCase()}` : ', vacía'}"><defs><clipPath id="${id}"><path d="M44 42H156L146 158Q145 168 134 168H66Q55 168 54 158z"/></clipPath></defs>
      <ellipse cx="100" cy="182" rx="76" ry="9" fill="#e9c9a6"/><path d="M152 72q38-4 36 30t-44 34" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/><path d="M40 38H160L149 160Q148 174 134 174H66Q52 174 51 160z" fill="#fff"/><path d="M44 42H156L146 158Q145 168 134 168H66Q55 168 54 158z" fill="#eaf4f8"/>
      <g clip-path="url(${document.querySelector('base') ? location.href.split('#')[0] : ''}#${id})"><rect x="40" y="${y}" width="120" height="${ALTO + 20}" fill="${color(m)}"/></g>${m.v && m.toque ? encima[m.toque](y) : ''}${humo ? '<path class="humo" d="M80 26q-8-10 0-18M104 24q-8-10 0-18M128 26q-8-10 0-18" fill="none" stroke="#cdb9a6" stroke-width="5" stroke-linecap="round"/>' : ''}</svg>`; };
  const nivelDe = v => Object.keys(TAZA.nivel).find(k => Math.abs(TAZA.nivel[k].v - v) <= .095);
  const deReceta = r => ({ b: r.b, v: .8, leche: r.l || (r.b === 'blanca' ? 'vaca' : 'sola'), dulce: 0, toque: r.t });

  /* ---------- Los pasos ---------- */
  const PREP = { cafe: ['muele', 'calienta'], te: ['calienta', 'infusiona'], choco: ['calienta', 'bate'], blanca: ['calienta', 'bate'] };
  const pasos = c => ['elige', ...(PREP[c.mia.b] || ['calienta', 'bate']), 'sirve', 'arma', 'arte'];
  const paso = c => c.paso ? pasos(c)[c.paso - 1] : null;
  const MANO = {
    muele: { t: 'Muele el grano', d: 'Dibuja círculos con el dedo sobre la tienda.', b: 'Mantener para moler', ok: '¡Qué aroma! Molido parejito.' },
    calienta: { t: 'Calienta a fuego lento', d: 'Mantén apretado para subir el fuego y suelta en lo verde.', b: 'Mantener para calentar', ok: 'Calentito, sin quemar la lengua.' },
    bate: { t: 'Bate en círculos', d: 'Despacito, para quedarte en lo verde. La espuma sale sola.', b: 'Mantener para batir', ok: 'Espuma suave como nube.' },
    infusiona: { t: 'Sube y baja la bolsita', d: 'Desliza el dedo hacia arriba y hacia abajo.', b: 'Mantener para infusionar', ok: 'El color justo. Huele a sobremesa.' }
  };
  const VERDE = { bate: [.27, .68], calienta: [.55, .8] };
  const vacia = () => ({ b: null, v: 0, leche: null, dulce: 0, toque: null, q: {}, dib: null });
  const receta = m => Object.keys(RECETAS).find(k => { const r = RECETAS[k]; return r.b === m.b && r.t === m.toque && (!r.l || r.l === m.leche); });

  /* ---------- El dibujo en la espuma ---------- */
  const lz = document.createElement('canvas'); lz.width = lz.height = 512; const lx = lz.getContext('2d'); let trazos = [];
  const FIG = { patito: 'M256 150a122 122 0 1 0 .1 0zM250 150q-26-46 14-68M266 148q12-36 44-34M160 262a42 42 0 1 0 84 0a42 42 0 1 0-84 0M268 262a42 42 0 1 0 84 0a42 42 0 1 0-84 0M218 326q38-22 76 0q-38 30-76 0zM206 266v8M306 266v8', corazon: 'M256 400C120 300 92 230 122 174c32-54 108-46 134 18 26-64 102-72 134-18 30 56 2 126-134 226z', hoja: 'M256 424V120M256 130c70 60 70 90 0 130M256 130c-70 60-70 90 0 130M256 220c100 40 110 80 0 130M256 220c-100 40-110 80 0 130M256 310c90 30 90 60 0 90M256 310c-90 30-90 60 0 90', libro: 'M256 180C210 144 150 144 100 166V356C150 334 210 334 256 370C302 334 362 334 412 356V166C362 144 302 144 256 180zM256 180V370M140 214q40-12 80 8M140 262q40-12 80 8M292 222q40-20 80-8M292 270q40-20 80-8' };
  const enGalleta = m => m.b === 'te';
  const lienzo = (m, guia) => {
    const blanca = ['crema', 'frutilla', 'caramelo'].includes(m.toque) || m.b === 'blanca', g = enGalleta(m), base = g ? '#dfae6c' : blanca ? '#fff4e2' : mezcla(color(m), '#d9a066', .45), tinta = g ? '#fffaf2' : blanca ? '#8a4f2b' : '#fff3de';
    lx.setTransform(1, 0, 0, 1, 0, 0); lx.setLineDash([]); lx.fillStyle = base; lx.fillRect(0, 0, 512, 512); const gr = lx.createRadialGradient(256, 256, 150, 256, 256, 256); gr.addColorStop(0, '#0000'); gr.addColorStop(1, g ? '#9a642c88' : blanca ? '#d9b48a66' : '#5b341c88'); lx.fillStyle = gr; lx.fillRect(0, 0, 512, 512);
    if (g) { lx.fillStyle = '#b97f3f'; for (let i = 0; i < 26; i++) { lx.beginPath(); lx.arc(256 + Math.cos(i * 2.4) * (90 + i * 5.4), 256 + Math.sin(i * 2.4) * (90 + i * 5.4), 3 + i % 3, 0, 7); lx.fill(); } }
    lx.lineCap = lx.lineJoin = 'round'; lx.strokeStyle = tinta;
    if (guia && FIG[m.dib] && !m.auto) { lx.save(); lx.globalAlpha = .75; lx.lineWidth = 6; lx.setLineDash([1, 15]); lx.stroke(new Path2D(FIG[m.dib])); lx.restore(); }
    lx.lineWidth = 19; if (m.auto) lx.stroke(new Path2D(FIG[m.auto]));
    trazos.forEach(t => { lx.beginPath(); t.forEach(([x, y], i) => i ? lx.lineTo(x * 512, y * 512) : lx.moveTo(x * 512, y * 512)); if (t.length === 1) lx.lineTo(t[0][0] * 512 + .1, t[0][1] * 512); lx.stroke(); });
    Mundo.arte();
  };
  const hayDibujo = m => !!m.auto || trazos.length > 0;
  const mini = m => { lienzo(m, false); const c = document.createElement('canvas'); c.width = c.height = 120; const x = c.getContext('2d'); x.beginPath(); x.arc(60, 60, 60, 0, 7); x.clip(); x.drawImage(lz, 0, 0, 120, 120); return c.toDataURL('image/webp', .75); };

  /* ---------- Las manos: círculos, mantener apretado y deslizar ---------- */
  let motor = 0, giro = 0;
  const para = () => { cancelAnimationFrame(motor); motor = 0; };
  // Mantener con el dedo, el mouse o el teclado. Un clic sin puntero (lector de pantalla) prende y apaga.
  const mantiene = (el, E) => {
    if (!el) return; const on = v => { if (E.fin || E.on === v) return; E.on = v; el.classList.toggle('on', v); if (!v && E.suelta) E.suelta(); };
    el.onpointerdown = e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* puntero simulado */ } on(true); }; el.onpointerup = el.onpointercancel = () => on(false); el.oncontextmenu = e => e.preventDefault();
    el.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) on(true); } }; el.onkeyup = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); on(false); } }; el.onblur = () => on(false);
    el.onclick = e => { if (e.detail === 0) on(!E.on); };
  };
  const monta = ({ S, activo, nota, son, avisa, pinta, A }) => {
    para(); const g = $('#gesto'), c = S.cafe, p = activo && c && !c.res && paso(c); g.hidden = !p; ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'].forEach(k => g['on' + k] = null); g.style.cursor = ''; if (!p) return;
    const m = c.mia, bt = $('[data-mano]');
    if (p === 'elige' || p === 'arma') { g.onpointerup = e => { const q = Mundo.toca(e.clientX, e.clientY); if (!q) return; const [a, v] = q.split(':'); if (a === 'azucar' && m.dulce > 2) { avisa('Tres es lo más dulce que hay.'); return; } A[a](v); }; g.style.cursor = 'pointer'; return; }
    if (p === 'arte') {
      const sup = Mundo.tres ? g : $('.lienzo'); if (!Mundo.tres && sup) sup.append(lz); const punto = e => { if (Mundo.tres) return Mundo.punto(e.clientX, e.clientY); const r = lz.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
      lienzo(m, true); g.style.cursor = 'crosshair'; let t = null;
      sup.onpointerdown = e => { const q = punto(e); if (!q) return; e.preventDefault(); try { sup.setPointerCapture(e.pointerId); } catch (x) { /* puntero simulado */ } if (m.auto) { m.auto = null; } t = [q]; trazos.push(t); lienzo(m, true); nota(780, 0, .06, .02); $('[data-a=limpia]').disabled = false; };
      sup.onpointermove = e => { if (!t) return; const q = punto(e), u = t[t.length - 1]; if (!q) { t = null; return; } if (Math.hypot(q[0] - u[0], q[1] - u[1]) > .008) { t.push(q); lienzo(m, true); } }; sup.onpointerup = sup.onpointercancel = () => { t = null; }; return;
    }
    if (m.q[p] !== undefined && p !== 'sirve') { g.hidden = true; return; }
    const E = { on: false, g: 0, p: 0, x: 0, mal: 0, tic: 0, fin: false }, barra = $('.avance i'), aguja = $('.medidor i'), listo = q => { E.fin = true; para(); m.q[p] = q; son.bien(); pinta(); };
    mantiene(bt, E);
    if (p === 'muele' || p === 'bate') { let a = null, u = null; // suma cuánto dobla el dedo: sirve en cualquier parte de la pantalla
      g.onpointerdown = e => { e.preventDefault(); g.setPointerCapture(e.pointerId); a = [e.clientX, e.clientY]; u = null; };
      g.onpointermove = e => { if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; if (Math.hypot(dx, dy) < 7) return; const n = Math.atan2(dy, dx); if (u !== null) { let d = Math.abs(n - u); if (d > Math.PI) d = 2 * Math.PI - d; if (d < 1.5) E.g += d; } u = n; a = [e.clientX, e.clientY]; };
      g.onpointerup = g.onpointercancel = () => { a = u = null; }; }
    else if (p === 'infusiona') { let y = null; g.onpointerdown = e => { e.preventDefault(); g.setPointerCapture(e.pointerId); y = e.clientY; }; g.onpointermove = e => { if (y === null) return; E.g += Math.abs(e.clientY - y); E.y = Math.max(-1, Math.min(1, (E.y || 0) + (y - e.clientY) / 60)); y = e.clientY; }; g.onpointerup = g.onpointercancel = () => { y = null; }; }
    else { mantiene(g, E); g.onblur = null; }
    if (p === 'sirve') E.suelta = () => { if (m.v) { son.toc(); pinta(); } };
    let t0 = performance.now();
    const cuadro = t => {
      if (!$('#panel').contains(bt)) { para(); return; } const dt = Math.min(.12, (t - t0) / 1000); t0 = t; motor = requestAnimationFrame(cuadro);
      if (p === 'muele') { const d = E.g + (E.on ? 7 * dt : 0); E.g = 0; E.p += d / 26; giro += d; if ((E.tic += d) > 1.1) { E.tic = 0; nota(150 + Math.random() * 50, 0, .05, .035); } Mundo.vivo({ giro }); }
      if (p === 'infusiona') { const d = E.g / 850 + (E.on ? dt / 3 : 0); E.g = 0; E.p += d; if (E.on) E.y = Math.sin(t / 260); if ((E.tic += d) > .17) { E.tic = 0; nota(620 + E.p * 200, 0, .12, .03); } Mundo.vivo({ infu: E.p, alto: E.y || 0 }); }
      if (p === 'bate') { const v = E.on ? E.x * 15 + 9 * dt : E.g ? E.x * 15 + (Math.min(16, E.g / Math.max(dt, .008)) - E.x * 15) * Math.min(1, dt * 5) : E.x * 15 - E.x * 15 * dt * 1.6; E.g = 0; E.x = Math.max(0, Math.min(1, v / 15)); giro += E.x * 15 * dt; const [a, b] = VERDE.bate; if (E.x >= a && E.x <= b) { E.p += dt / 3; if ((E.tic += dt) > .3) { E.tic = 0; nota(420 + E.p * 260, 0, .07, .025); } } else if (E.x > b) E.mal += dt; Mundo.vivo({ giro, espuma: E.p }); }
      if (p === 'calienta') { E.x = Math.max(0, Math.min(1, E.x + (E.on ? .34 : -.11) * dt)); const [a, b] = VERDE.calienta; if (E.x >= a && E.x <= b) { E.p += dt / 1.5; } else if (E.x > b) E.mal += dt; if ((E.tic += dt) > .24 && E.x > .3) { E.tic = 0; nota(200 + Math.random() * 160, 0, .04, .02); } Mundo.vivo({ calor: E.x, fuego: E.on }); }
      if (p === 'sirve') { if (E.on) { m.v += dt / 3.6; if ((E.tic += dt) > .13) { E.tic = 0; nota(300 + m.v * 420, 0, .09, .025); } if (m.v > 1.04) { m.v = 0; E.fin = true; para(); son.mal(); Mundo.vivo({ v: 0, echa: false }); avisa('¡Se rebalsó! Patito pasa un pañito y lo intentas de nuevo.'); pinta(); return; } } Mundo.vivo({ v: m.v, echa: E.on }); const l = $('.lleno i'); if (l) l.style.width = Math.min(100, m.v * 100) + '%'; return; }
      if (barra) barra.style.width = Math.min(100, E.p * 100) + '%'; if (aguja) aguja.style.left = E.x * 100 + '%';
      if (E.p >= 1) listo(E.mal > .9 ? .7 : 1);
    };
    motor = requestAnimationFrame(cuadro);
  };

  /* ---------- Paneles ---------- */
  const rec = (k, S) => { const r = RECETAS[k], si = (S.recetas || []).includes(k); return `<div class="receta${si ? '' : ' x'}">${si ? taza(deReceta(r)) : '<span>?</span>'}<b>${si ? r.n : 'Por descubrir'}</b><small>${si ? `${TAZA.bebida[r.b].n}${r.l && r.l !== 'sola' ? `, ${TAZA.leche[r.l].n.toLowerCase()}` : ''} y ${TAZA.toque[r.t].n.toLowerCase()}` : `Sería ${r.pista}`}</small></div>`; };
  return {
    pasos, paso, receta, vacia, monta, taza, limpia(m) { trazos = []; m.auto = null; }, hayDibujo, mini, lienzo: lz,
    recetario: S => { const n = (S.recetas || []).length, T = Object.keys(RECETAS); return `<p class="nota">Has descubierto ${n} de ${T.length}. Prueba mezclas cuando un cliente te diga “sorpréndeme”, o inventa una taza cada noche.</p><div class="recetas">${T.sort((a, b) => (S.recetas || []).includes(b) - (S.recetas || []).includes(a)).map(k => rec(k, S)).join('')}</div>${S.artes?.length ? `<h3>Tus últimos dibujos</h3><div class="artes">${S.artes.map(a => `<img src="${a.d}" alt="Dibujo del día ${a.dia}">`).join('')}</div>` : ''}`; },
    revisa(c) { const m = c.mia, T = TAZA, niv = Math.abs(m.v - T.nivel[c.nivel].v) <= .095; if (c.libre) return []; return [
      [m.b === c.b, `Pidió ${T.bebida[c.b].n.toLowerCase()}`], [niv, `Taza: ${T.nivel[c.nivel].n.toLowerCase()}`], [m.leche === c.leche, T.leche[c.leche].n], [m.dulce === c.dulce, c.dulce ? `${c.dulce} de azúcar` : 'Sin azúcar'], [m.toque === c.toque, c.toque === 'nada' ? 'Sin nada encima' : `Encima: ${T.toque[c.toque].n.toLowerCase()}`]]; },
    // Lo que se ve en la barra de la tienda
    escena: c => { const p = paso(c); if (!p || (c.res && !c.lab)) return null; const m = c.mia; return { p: c.res ? 'fin' : p, b: m.b, v: m.v, color: color(m), leche: m.leche, dulce: m.dulce, toque: m.toque, galleta: enGalleta(m), lienzo: lz, hecho: m.q[p] !== undefined, foto: p === 'arte' || !!c.res }; },
    vista: c => { const p = paso(c); return !p || (c.res && !c.lab) ? 'cafe' : c.res ? 'barra' : p === 'arte' ? 'arte' : p === 'bate' ? 'barraA' : 'barra'; },
    panel({ S, marco, placa, cli, plural }) {
      const c = S.cafe, m = c.mia, T = TAZA, lab = c.lab, pl = lab ? placa() : placa(c.id), nombre = lab ? 'Patito' : cli(c.id).n, dentro = h => `<div class="cafe" style="display:grid;gap:12px">${h}</div>`;
      const op = (o, a, sel, ks) => `<div class="fichas">${(ks || Object.keys(o)).map(k => `<button class="gen${sel === k ? '' : ' off'}" style="--c:var(--rosa2)" aria-pressed="${sel === k}" data-a="${a}" data-v="${k}">${o[k].n}</button>`).join('')}</div>`;
      if (c.res) { const r = c.res; return marco(pl, dentro(`<div class="dice"><p>${r.frase}</p></div>${r.rec ? `<div class="hallazgo"><small>${r.nueva ? '¡Descubriste una bebida!' : 'Del recetario secreto'}</small><b>${RECETAS[r.rec].n}</b>${taza({ ...m, v: Math.max(.7, m.v) }, true)}<p>${RECETAS[r.rec].d}</p></div>` : `<div class="barista">${taza(m, true)}</div>`}${r.arte ? `<div class="miarte"><img src="${r.arte}" alt="Tu dibujo"><span>Tu dibujo quedó guardado en el recetario.</span></div>` : ''}${lab && !r.nueva ? '' : `<div class="saldo">${r.f.map(x => `<div class="${x[0] ? '' : 'no'}"><span>${x[1]}</span><b>${x[2] || (x[0] ? 'Sí' : 'No')}</b></div>`).join('')}<div class="tot"><span>${lab ? 'Premio' : 'Propina'}</span><b>${plural(r.mon, 'moneda', 'monedas')}${r.cor ? ` y ${plural(r.cor, 'corazón', 'corazones')}` : ''}</b></div></div>`}`), `<button class="b" data-a="alee">${lab ? 'Volver a la noche' : S.cola.length ? 'Que disfrute su libro' : 'Dejar que lea tranquilamente'}</button>`); }
      if (!c.paso) return marco(pl, `<div class="dice">${c.lineas.map(t => `<p>${t}</p>`).join('')}</div><p class="nota">${c.libre ? 'No hay respuestas malas. Mezcla lo que quieras: quizás descubras una bebida secreta.' : 'Fíjate bien en lo que pide. Si lo olvidas, puedes volver a preguntar.'}</p><button class="enlace" data-a="sincafe">Hoy no alcanzo, que lea tranquilamente</button>`, '<button class="b" data-a="prepara">Ir a la barra</button>');
      const p = paso(c), n = pasos(c).length, puntos = `<div class="puntos" role="img" aria-label="Paso ${c.paso} de ${n}">${Array.from({ length: n }, (_, i) => `<i class="${i + 1 < c.paso ? 'si' : i + 1 === c.paso ? 'ya' : ''}"></i>`).join('')}</div>`, pregunta = lab ? '<button class="enlace" data-a="recetario">Mirar mi recetario</button><button class="enlace" data-a="dejalab">Dejarlo para otra noche</button>' : `<button class="enlace" data-a="quepidio">¿Qué me pidió ${nombre}?</button>`, sigue = (ok, t = 'Seguir') => `<button class="b" data-a="pasocafe" ${ok ? '' : 'disabled'}>${t}</button>`;
      if (p === 'elige') return marco(pl, dentro(`${puntos}<h3>¿Qué le preparas?</h3><p class="nota">Toca un tarro de la barra o elige aquí.</p>${op(T.bebida, 'bebe', m.b)}${pregunta}`), sigue(m.b));
      if (MANO[p]) { const M = MANO[p], hecho = m.q[p] !== undefined, z = VERDE[p]; return marco(pl, dentro(`${puntos}<h3>${M.t}</h3><p class="${hecho ? '' : 'nota'}">${hecho ? M.ok : M.d}</p>${z && !hecho ? `<div class="medidor" style="--a:${z[0] * 100}%;--b:${z[1] * 100}%" aria-hidden="true"><i></i></div>` : ''}<div class="avance" aria-hidden="true"><i style="width:${hecho ? 100 : 0}%"></i></div>${hecho ? '' : '<button class="enlace" data-a="ayudacafe">Que lo haga Patito</button>'}`), hecho ? sigue(true) : `<button class="b mano" data-mano>${M.b}</button>`); }
      if (p === 'sirve') { const niv = m.v && nivelDe(m.v); return marco(pl, dentro(`${puntos}<h3>${m.v ? niv ? T.nivel[niv].n : 'Entre dos líneas' : 'Mantén apretada la tetera'}</h3><p class="nota">${m.v ? 'Puedes servir otro poquito o seguir.' : 'Suelta cuando llegue hasta donde pidió.'}</p><div class="lleno" aria-hidden="true"><i style="width:${m.v * 100}%"></i>${Object.values(T.nivel).map((x, i) => `<b style="left:${x.v * 100}%"><small>${['Mitad', 'Casi', 'Llena'][i]}</small></b>`).join('')}</div>${m.v ? '<button class="enlace" data-a="vacia">Vaciar y servir de nuevo</button>' : pregunta}`), `<button class="b mano${m.v ? ' claro' : ''}" data-mano>${m.v ? 'Otro poco' : 'Mantener para servir'}</button>${m.v ? sigue(true) : ''}`); }
      if (p === 'arma') { const L = Object.keys(T.leche).filter(k => m.b !== 'blanca' || k !== 'sola'); return marco(pl, dentro(`${puntos}<h3>${m.b === 'blanca' ? '¿Qué leche?' : '¿Con leche?'}</h3>${op(T.leche, 'leche', m.leche, L)}<h3>Azúcar</h3><div class="azucar"><button data-a="azucar" data-v="-1" aria-label="Quitar un terrón" ${m.dulce ? '' : 'disabled'}>−</button><b role="status">${m.dulce ? plural(m.dulce, 'terrón', 'terrones') : 'Sin azúcar'}</b><button data-a="azucar" data-v="1" aria-label="Agregar un terrón" ${m.dulce > 2 ? 'disabled' : ''}>+</button></div><h3>El toque final</h3>${op(T.toque, 'toque', m.toque)}${pregunta}`), sigue(m.leche && m.toque, m.leche ? m.toque ? 'Seguir' : 'Falta el toque final' : m.b === 'blanca' ? 'Elige qué leche' : 'Elige con o sin leche')); }
      return marco(pl, dentro(`${puntos}<h3>${enGalleta(m) ? 'Decora su galletita' : 'Arte en la espuma'}</h3><p class="nota">${lab ? 'Dibuja con el dedo lo que quieras.' : c.pideDib.replace('NN', nombre)} Sigue los puntitos o inventa. Todos valen.</p>${Mundo.tres ? '' : '<div class="lienzo"></div>'}${op({ ...DIBUJOS, libre: { n: 'Libre' } }, 'figura', m.dib || 'libre')}<div class="dos"><button class="enlace" data-a="limpia" ${hayDibujo(m) ? '' : 'disabled'}>Borrar</button><button class="enlace" data-a="dibujapatito">Que dibuje Patito</button></div>`), `<button class="b" data-a="sirve">${lab ? 'Probarla' : 'Llevarle su taza'}</button>`);
    }
  };
})();

// La ventana de música y calma: estaciones, sonidos de ambiente, volúmenes y una pausa para respirar.
const Calma = (() => {
  const EST = { lugar: ['Música del lugar', 'Cambia con cada sucursal y con cada evento'], calma: ['Calma', 'Notas largas y lentas, para soltar los hombros'], foco: ['Concentración', 'Un ritmo suave y parejo, para leer o estudiar'], piano: ['Piano de tarde', 'Un piano blandito y sin apuro'], silencio: ['Sin música', 'Solo los sonidos que elijas abajo'] };
  const AMB = { lluvia: 'Lluvia', fuego: 'Chimenea', olas: 'Olas', pajaros: 'Pajaritos', viento: 'Viento', grillos: 'Grillos' };
  let turno = 0;
  const pon = son => Musica.volumen(son.m * 1.25, son.a * 1.25);
  return {
    abre({ S, ventana }) {
      const d = document.querySelector('#ventana'), y = d.open && d.querySelector('.estaciones') ? d.scrollTop : 0, s = S.son, foco = document.activeElement?.dataset, sel = foco?.a && `[data-a="${foco.a}"]${foco.v ? `[data-v="${foco.v}"]` : ''}`; turno++;
      ventana(`<div class="top"><h2>Música y calma</h2><button class="b claro" data-a="cerrar">Cerrar</button></div>
        <div class="estaciones" role="group" aria-label="Música">${Object.entries(EST).map(([k, [n, t]]) => `<button data-a="estacion" data-v="${k}" aria-pressed="${!S.mudo && s.est === k}"><b>${n}</b><small>${t}</small></button>`).join('')}</div>
        <h3>Súmale un ambiente</h3><div class="fichas" role="group" aria-label="Ambiente">${Object.entries(AMB).map(([k, n]) => `<button class="gen${s.amb.includes(k) ? '' : ' off'}" style="--c:var(--rosa2)" data-a="ambiente" data-v="${k}" aria-pressed="${s.amb.includes(k)}">${n}</button>`).join('')}</div>
        <h3>Volumen</h3><div class="mezcla">${[['m', 'Música'], ['a', 'Ambiente'], ['e', 'Efectos']].map(([k, n]) => `<label for="vol-${k}">${n}</label><input id="vol-${k}" type="range" min="0" max="1" step=".05" value="${s[k]}">`).join('')}</div>
        <div class="pie fija"><button class="b claro" data-a="mudo">${S.mudo ? 'Activar el sonido' : 'Silenciar todo'}</button><button class="b" data-a="respira">Respirar con Patito</button></div>
        <p class="nota">¿No escuchas nada? Revisa que tu teléfono no esté en modo silencio.</p>`);
      d.scrollTop = y; if (y || sel) d.querySelector(sel || 'x-x')?.focus({ preventScroll: true });
      'mae'.split('').forEach(k => { d.querySelector('#vol-' + k).oninput = e => { s[k] = +e.target.value; pon(s); }; });
    },
    // Un minuto: inhala en 4 segundos, exhala en 6. Seis vueltas.
    respira({ S, ventana }) {
      const yo = ++turno, d = document.querySelector('#ventana'); ventana('<div class="top"><h2>Un minuto para ti</h2><button class="b claro" data-a="sonidos">Volver</button></div><div class="respira"><div><img src="portadas/patito-cozy.webp" alt=""></div><p role="status">Suelta los hombros</p></div>');
      const c = d.querySelector('.respira'), dice = t => { c.querySelector('p').textContent = t; }, vivo = () => yo === turno && d.open && c.isConnected; let n = 0;
      const vuelta = () => { if (!vivo()) return; if (n++ === 6) { dice('Qué bien. Aquí seguimos, sin apuro.'); return; } dice('Inhala…'); c.style.setProperty('--t', '4s'); c.style.setProperty('--r', '1'); setTimeout(() => { if (!vivo()) return; dice('Exhala…'); c.style.setProperty('--t', '6s'); c.style.setProperty('--r', '.55'); setTimeout(vuelta, 6000); }, 4000); };
      setTimeout(vuelta, 1800);
    }
  };
})();
