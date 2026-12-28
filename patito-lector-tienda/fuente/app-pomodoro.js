// ---- Patito Premium: al terminar un bloque pregunta las páginas y las deja listas para Lecturas ----
const LEC = 'patito-lector:v1', llanoP = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const esPremium = () => { const p = load(LEC + ':premium', {}); return !!(p && p.codigo && p.activo && p.vence * 1000 > Date.now()); };
const misLibros = () => { const d = load(LEC, {}); return d && Array.isArray(d.books) ? d.books : []; };
let porAnotar = null, pagTimer = 0;
const preguntaPag = (ms) => { clearTimeout(pagTimer); if (porAnotar) pagTimer = setTimeout(() => { if (!porAnotar) return; $('pagText').textContent = porAnotar.libro === 'Sin título' ? 'Se suman a tus objetivos de páginas.' : 'De "' + porAnotar.libro + '". Se suman a tus objetivos.'; $('pagN').value = ''; $('pagE').textContent = ''; open('vPag'); }, ms); };
const anotaPag = (ts) => { porAnotar = esPremium() ? { ts: ts, libro: bookName() } : null; };
$('pagOk').addEventListener('click', () => {
  const n = Math.round(Number($('pagN').value)); if (!(n > 0 && n <= 5000)) { $('pagE').textContent = 'Escribe un número de páginas.'; return; }
  const d = new Date(porAnotar.ts), two = (x) => String(x).padStart(2, '0'), q = llanoP(porAnotar.libro), l = misLibros().filter((b) => b && llanoP(b.title) === q), b = l.find((x) => x.status === 'reading') || l[0];
  const cola = load(LEC + ':paginas', []);
  try { localStorage.setItem(LEC + ':paginas', JSON.stringify((Array.isArray(cola) ? cola : []).concat({ id: 'pom' + Date.now().toString(36), d: d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()), b: b ? b.id : '', pag: n, min: 0, t: Date.now() }))); }
  catch (e) { $('pagE').textContent = 'No queda espacio en el navegador para guardarlo.'; return; }
  porAnotar = null; close('vPag'); toast('¡Anotado!', 'Sumaste ' + n + (n === 1 ? ' página' : ' páginas') + ' a tus lecturas 📖');
});
$('pagN').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('pagOk').click(); });
// ---- Elegir de mis libros: el plan del mes (Premium), lo que se está leyendo y lo que está por leer ----
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const hoyP = (ts) => { const d = new Date(ts || Date.now()), two = (x) => String(x).padStart(2, '0'); return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()); };
const elegibles = () => {
  const l = misLibros().filter((b) => b && b.title), usados = new Set(), toma = (a) => a.filter((b) => b && !usados.has(b.id) && usados.add(b.id)), d = load(LEC, {}), mes = hoyP().slice(0, 7);
  const plan = esPremium() && d.plan && Array.isArray(d.plan[mes]) ? d.plan[mes].map((i) => l.find((b) => b.id === i)).filter((b) => b && b.status !== 'read' && b.status !== 'dnf') : [];
  return [['Mi plan de ' + MESES[+mes.slice(5) - 1], toma(plan)], ['Leyendo', toma(l.filter((b) => b.status === 'reading'))], ['En pausa', toma(l.filter((b) => b.status === 'paused'))], ['Por leer', toma(l.filter((b) => b.status === 'tbr').sort((a, b) => (b.priority ? 1 : 0) - (a.priority ? 1 : 0)))]].filter((g) => g[1].length);
};
const pintaLib = () => {
  const q = llanoP($('libQ').value), t = S.sessions.reduce((a, s) => { const k = llanoP(s.book); a[k] = (a[k] || 0) + s.minutes; return a; }, {});
  const h = elegibles().map(([n, l]) => { const v = l.filter((b) => !q || llanoP(b.title + ' ' + (b.author || '')).includes(q)); return v.length ? '<h3 class="t">' + n + '</h3><div class="list">' + v.slice(0, 60).map((b) => { const m = t[llanoP(b.title)]; return '<button class="li lib' + (llanoP(b.title) === llanoP(S.book) ? ' on' : '') + '" data-lib="' + esc(b.id) + '"><span>' + esc(b.title) + '<em>' + esc(b.author || '') + '</em></span>' + (m ? '<b class="t">' + fmtMin(m) + '</b>' : '') + '</button>'; }).join('') + '</div>' + (v.length > 60 ? '<p class="empty">Hay ' + (v.length - 60) + ' más. Búscalos por título.</p>' : '') : ''; }).join('');
  $('libL').innerHTML = h || '<p class="empty">No encontré ese libro en tu lista.</p>';
};
const ponLibro = (b) => { S.book = b.title; $('book').value = b.title; persist(); render(); };
const hayLibros = () => { $('btnLib').hidden = !elegibles().length; $('btnLib').disabled = S.running; $('misLibros').innerHTML = misLibros().filter((b) => b && b.status === 'reading').slice(0, 40).map((b) => '<option value="' + esc(b.title) + '"></option>').join(''); };
$('btnLib').addEventListener('click', () => { if (S.running) return; $('libQ').value = ''; $('libQ').hidden = elegibles().reduce((a, g) => a + g[1].length, 0) < 9; pintaLib(); open('vLib'); $('libL').scrollTop = 0; });
$('libQ').addEventListener('input', pintaLib);
$('libL').addEventListener('click', (e) => { const x = e.target.closest('[data-lib]'), b = x && misLibros().find((y) => y.id === x.dataset.lib); if (b) { ponLibro(b); close('vLib'); } });
// Un libro por leer pasa a Leyendo cuando termina su primer bloque; Lecturas lo recibe al abrirse
const empezo = (ts) => {
  const q = llanoP(bookName()), l = misLibros().filter((b) => b && llanoP(b.title) === q); if (!l.length || l.some((b) => b.status === 'reading')) return;
  const b = l.find((x) => x.status === 'tbr') || l.find((x) => x.status === 'paused'); if (!b) return;
  const c = load(LEC + ':empezados', []), v = Array.isArray(c) ? c : []; if (!v.some((x) => x.id === b.id)) save(LEC + ':empezados', v.concat({ id: b.id, d: hoyP(ts) }));
};
// Al llegar desde el plan, el libro ya viene elegido
const desdePlan = () => {
  const m = location.hash.match(/^#libro=(.+)$/); if (!m) return; let id = ''; try { id = decodeURIComponent(m[1]); } catch (e) {} history.replaceState(null, '', location.pathname + location.search);
  const b = misLibros().find((x) => x && x.id === id); if (!b || llanoP(b.title) === llanoP(S.book) && S.mode === 'lectura') return;
  if (S.running && S.mode === 'lectura' || S.mode === 'lectura' && total() - S.remaining >= 60) { setTimeout(() => toast('Tienes un bloque a medias', 'Es de "' + bookName() + '". Termínalo o reinícialo para cambiar de libro.'), 600); return; }
  S.running = false; S.endAt = null; S.mode = 'lectura'; S.remaining = total(); ponLibro(b);
};
addEventListener('hashchange', desdePlan); addEventListener('pageshow', hayLibros); addEventListener('storage', (e) => { if (e.key === LEC || e.key === LEC + ':premium') hayLibros(); });
