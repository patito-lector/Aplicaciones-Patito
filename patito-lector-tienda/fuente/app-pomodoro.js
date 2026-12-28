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
$('misLibros').innerHTML = misLibros().filter((b) => b && b.status === 'reading').slice(0, 40).map((b) => '<option value="' + esc(b.title) + '"></option>').join('');
