"""Arma el plugin de la app (patitolector.cl/app) desde la rama donde vive, sin la biblioteca personal
y con «Sitio web» llevando a la tienda real: python3 fuente/app.py carpeta_de_salida 1.0.1 [rama]"""
import io,os,re,shutil,subprocess,sys,tarfile,zipfile
S,V=sys.argv[1],sys.argv[2];R=sys.argv[3] if len(sys.argv)>3 else 'origin/claude/upbeat-mendel-0978e7'
G=lambda *a:subprocess.run(['git',*a],capture_output=True,check=True,cwd=subprocess.run(['git','rev-parse','--show-toplevel'],capture_output=True,text=True,check=True).stdout.strip()).stdout
P=os.path.join(S,'patito-lector-app');A=os.path.join(P,'app')
if os.path.exists(P):shutil.rmtree(P)
os.makedirs(A)
with tarfile.open(fileobj=io.BytesIO(G('archive',R,'index.html','manifest.json','sw.js','fonts','icons','inicio','pomodoro','lecturas/index.html'))) as t:t.extractall(A,filter='data')
def ed(f,*rs):
    f=os.path.join(A,f);t=open(f).read()
    for a,b in rs:
        assert t.count(a)==1,(f,a);t=t.replace(a,b)
    open(f,'w').write(t)
open(os.path.join(A,'lecturas/bookmory.js'),'w').write('window.BOOKMORY = { books: [] };\n')
ed('index.html',('href="sitio/index.html"','href="https://patitolector.cl/"'))
ed('sw.js',("url.origin !== location.origin) return;","url.origin !== location.origin || url.searchParams.has('rest_route')) return;"),(",\n  'sitio/', 'sitio/index.html'",''),("patito-lector-v","patito-lector-web-"+V+"-v"))
# importar desde otras apps y mostrar los leídos sin fecha
t=open(os.path.join(A,'lecturas/index.html')).read()
i=t.index("  $('#importFile').addEventListener('change'");j=t.index('  let tt;\n',i)
open(os.path.join(A,'lecturas/index.html'),'w').write(t[:i]+open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'app-importar.js')).read()+'\n'+open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'app-portadas.js')).read()+'\n'+open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'app-club.js')).read()+'\n'+open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'app-extra.js')).read()+'\n'+open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'app-fotos.js')).read()+'\n'+open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'app-mover.js')).read()+'\n'+t[j:])
ed('lecturas/index.html',("Personajes, frases favoritas, sensaciones…","Personajes, momentos, sensaciones…"))
ed('lecturas/index.html',("reading.length && year === thisYear && !allYears","reading.length && (allYears || year === thisYear)"),
('<button data-tab="stats">','<button data-tab="club"><span class="ic">💬</span>Club</button>\n  <button data-tab="all"><span class="ic">📖</span>Todos</button>\n  <button data-tab="stats">'),
("tbr: 'Por leer', stats:","tbr: 'Por leer', all: 'Todos', club: 'Club', stats:"),
("(tab === 'read' || tab === 'tbr') ? '' : 'none'","(tab === 'read' || tab === 'tbr' || tab === 'all' || (tab === 'club' && club.vista === 'muro')) ? '' : 'none';\n    $('#search').placeholder = tab === 'club' ? 'Buscar libro, autor o apodo…' : 'Buscar título, autor o etiqueta…'"),
("$('#fab').style.display = tab === 'more'","$('#fab').style.display = tab === 'more' || tab === 'club'"),
("tbr: viewTbr, stats","tbr: viewTbr, all: viewAll, club: viewClub, stats"),
('<div class="sheet-bg" id="sheetBg">','<div id="portadas" role="status" hidden></div>\n<div class="sheet-bg" id="sheetBg">'),
('<div class="actions"><button class="btn ghost" data-act="cancel">Cerrar</button>',"${b.status === 'read' ? '<button class=\"btn ghost\" style=\"width:100%;margin-top:14px\" data-cl=\"recomendar1\">💬 Recomendar en el Club</button>' : ''}\n        <div class=\"actions\"><button class=\"btn ghost\" data-act=\"cancel\">Cerrar</button>"),
("tab = b.dataset.tab; query = '';","tab = b.dataset.tab; club.vista = 'muro'; club.libro = null; query = '';"),
("  nav.tabs {",open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'app-club.css')).read()+open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'app-premium.css')).read()+open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'app-juegos.css')).read()+"  #portadas { position: fixed; left: 50%; transform: translateX(-50%); bottom: calc(78px + var(--safe-bottom)); z-index: 5; background: #1f7790; color: #fff8ea; border-radius: 99px; padding: 8px 16px; font-size: 14px; white-space: nowrap; box-shadow: 0 4px 14px rgba(0,0,0,.18); }\n  #portadas[hidden] { display: none; }\n  nav.tabs {"),
("    render();\n    toast(msg);\n","    render();\n    toast(msg);\n    completarPortadas();\n"),("[fromGoogle, fromOpenLibrary]","[fromPatito, fromGoogle, fromOpenLibrary]"),("blocked === 2 ?","blocked === 3 ?"),
("    list.sort((a, b) => (b.lang === 'es') - (a.lang === 'es'));\n","    if (!list[0].isbn) list.sort((a, b) => (b.lang === 'es') - (a.lang === 'es'));\n"),
("    e.cover = b.cover || e.cover;\n","    e.cover = b.cover || ''; e.isbn = b.isbn || ''; delete e.cv; delete e.auto; e.elegido = true;\n"),("    toast('Datos completados ✨');\n","    elegido(e);\n    toast('Datos completados ✨');\n"),
("    if (b.cover) {\n      try { const d = await toDataURL","    if (b.isbn || !b.cover) { portadaForm(e); return; }\n    if (b.cover) {\n      try { const d = await toDataURL"),
("    if (e.id) {\n      const i = db.books.findIndex","    if (e.cv !== 1) delete e.cv;\n    delete e.auto; delete e.busca; delete e.elegido; if (!e.isbn) delete e.isbn;\n    if (e.id) {\n      const i = db.books.findIndex"),
("(list[0].cover ? '' :","(list[0].cover || list[0].isbn !== undefined ? '' :"),
("  .find-row { display: flex;","  .girar { display: inline-block; animation: girar 1s ease-in-out infinite alternate; }\n  @keyframes girar { to { transform: rotate(25deg) scale(1.15); } }\n  @media (prefers-reduced-motion: reduce) { .girar { animation: none; } }\n  .find-row { display: flex;"),
(' accept="application/json,.json"',''),
("esperando en tu pila</div>`;","esperando en tu pila${all.length ? ' · <button class=\"link\" data-mover>¿Ya leíste algunos?</button>' : ''}</div>`;"),
("editing.cover = d; drawForm(); toast('Portada lista 📷');","editing.cover = d; delete editing.pc; preguntaFoto(editing); drawForm(); toast('Portada lista 📷');"),
("          </details>\n        </div>\n      </div>\n      <div class=\"actions\">","          </details>\n        </div>\n      </div>\n      ${esFoto(e) ? cajaFoto('fCompartir', e.pf) : ''}\n      ${s === 'read' || s === 'dnf' ? cajaClub(e) : ''}\n      <div class=\"actions\">"),
("      <label class=\"f\">Portada</label>\n","      ${s === 'tbr' ? '' : cajaFr(e) + cajaFormato(e)}\n      <label class=\"f\">Portada</label>\n"),
("$('#fTitle').focus(); return; }\n","$('#fTitle').focus(); return; }\n    if (sumaFr(e)) $('#frC').outerHTML = cajaFr(e); if (!okFr(e.frases).length) delete e.frases; delete e.gris;\n    let tapaAntes = null; const paraClub = revisaClub(e); if (paraClub === false) return;\n    if (!e.formato) delete e.formato; if (!okStk(e.stickers).length) delete e.stickers;\n"),
("    if (b.pages) facts.push(`${b.pages} páginas`);\n","    if (b.pages) facts.push(`${b.pages} páginas`);\n    if (FORMATOS[b.formato]) facts.push(FORMATOS[b.formato].join(' '));\n"),
("${esc(b.review)}</div>` : ''}\n","${esc(b.review)}</div>` : ''}${okFr(b.frases).length ? `<h4 class=\"fr-h\">Frases que me gustaron</h4>${verFr(b.frases, false, b.id)}` : ''}${verStk(b.stickers)}${verGif(b.gif)}${b.status === 'tbr' || okFr(b.frases).length >= MAX_FR ? '' : '<button class=\"btn ghost\" style=\"width:100%;margin-top:14px\" data-fr=\"abrir\">💬 Agregar una frase</button>'}\n"),
("  function viewMore() {\n    const total = db.books.length;\n    main.innerHTML = `\n","  function viewMore() {\n    setTimeout(pintaTema);\n    const total = db.books.length;\n    main.innerHTML = `\n      <div class=\"card\"><h3>🌗 Apariencia</h3><div class=\"seg\" role=\"group\" aria-label=\"Apariencia\"><button data-tema=\"light\">☀️ Día</button><button data-tema=\"dark\">🌙 Noche</button><button data-tema=\"auto\">Automático</button></div><p class=\"hint\">Automático usa el mismo modo que tu teléfono.</p></div>\n"),
("    if ($('#fPriority')) e.priority","    leerFr(e);\n    if ($('#fCompartir')) e.pf = $('#fCompartir').checked;\n    if ($('#fPriority')) e.priority"),
("    if (e.id) {\n      const i = db.books.findIndex(b => b.id === e.id);\n","    if (e.id) {\n      const i = db.books.findIndex(b => b.id === e.id), era = db.books[i]; tapaAntes = era.cover || '';\n      if (era.pc && (!e.pf || !esFoto(e) || e.title !== era.title || e.author !== era.author)) { dejarDeCompartir(era); delete e.pc; }\n"),
("    toast(msg);\n    completarPortadas();\n","    toast(msg);\n    completarPortadas(); (async () => { if (paraClub) await publicarGuardado(paraClub, e.id); if (tapaAntes !== null && e.cover && e.cover !== tapaAntes) await tapaNueva(e); subirFotos(); })();\n"),
("b.status === 'read' && b.finished) : readIn(year)","b.status === 'read') : readIn(year)"),
("list.sort((a, b) => b.finished.localeCompare(a.finished))","list.sort((a, b) => (b.finished || '').localeCompare(a.finished || ''))"),
("const k = b.finished.slice(0, 7);","const k = (b.finished || '').slice(0, 7);"),
("${MONTH_NAMES[+g.k.slice(5, 7) - 1]}${allYears ? ' ' + g.k.slice(0, 4) : ''}","${g.k ? MONTH_NAMES[+g.k.slice(5, 7) - 1] + (allYears ? ' ' + g.k.slice(0, 4) : '') : 'Sin fecha de término'}"),
('<span class="label">Librero ${year}</span>',"<span class=\"label\">Librero${allYears ? '' : ' ' + year}</span>"),
('<details class="fold paste">','<p class="hint" style="margin:12px 0 0">Importar acepta la copia de Patito Lector, tu biblioteca de Bookmory (.md) y listas CSV de Goodreads, StoryGraph u otras apps. ¿Te faltan libros? Importa el mismo archivo otra vez: entran los que faltan y no se repite ninguno.</p>\n        <details class="fold paste">'))
# Premium: lo que se agrega a cada vista, y «hoy» según la hora de la persona y no la de Londres
ed('lecturas/index.html',("new Blob([JSON.stringify(db, null, 2)]","new Blob([JSON.stringify(paraCopia(), null, 2)]"),("    toast('Copia exportada');","    copiaHecha(); toast('Copia guardada en tu teléfono 💾');"),("const txt = JSON.stringify(db); const box","const txt = JSON.stringify(paraCopia()); const box"),
("  let tt;\n",open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'app-premium.js')).read().replace('/*ANO*/\n',open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'app-ano.js')).read()+open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'app-juegos.js')).read())+"\n  let tt;\n"),("stats: viewStats, more: viewMore })[tab]();","stats: viewStats, more: viewMore })[tab]();\n    extras();"),
("const today = () => new Date().toISOString().slice(0, 10);","const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };"))
# Librero nuevo: reemplaza por completo el código y el estilo del anterior
LB=lambda n:open(os.path.join(os.path.dirname(os.path.abspath(__file__)),n)).read()
def corta(t,a,b,x):
    i=t.index(a);j=t.index(b,i);assert t.count(a)==1,a
    return t[:i]+x+t[j:]
def librero(t):
    t=corta(t,'  // Librero: cada libro es un lomo;','  function viewTbr() {',LB('app-librero.js'))
    t=corta(t,'  .bookcase {\n','  .finder {',LB('app-librero.css'))
    t=corta(t,'  .spine.light {','  .shelf-caption {','')
    return t.replace(' [data-theme=dark] .bookcase .label { background: #8d4a6b; }','')
p=os.path.join(A,'lecturas/index.html');t=librero(open(p).read());assert 'bookcase' not in t;open(p,'w').write(t)
# stickers y tema claro/oscuro en las tres pantallas
AQ=os.path.dirname(os.path.abspath(__file__));shutil.copytree(os.path.join(AQ,'stickers'),os.path.join(A,'lecturas/stickers'));shutil.copytree(os.path.join(AQ,'patito'),os.path.join(A,'lecturas/patito'));shutil.copytree(os.path.join(AQ,'adornos'),os.path.join(A,'lecturas/adornos'))
ed('sw.js',("'lecturas/bookmory.js',","'lecturas/bookmory.js', 'lecturas/patito/feliz.webp', 'lecturas/patito/saluda.webp', 'lecturas/patito/tecito.webp', "+', '.join("'lecturas/adornos/"+f+"'" for f in sorted(os.listdir(os.path.join(AQ,'adornos'))))+', '+', '.join("'lecturas/stickers/"+f+"'" for f in sorted(os.listdir(os.path.join(AQ,'stickers'))))+','))
TE=open(os.path.join(AQ,'app-tema.html')).read()
def oscuro(f):
    t=open(os.path.join(A,f)).read()
    t,n=re.subn(r'  @media \(prefers-color-scheme: dark\) \{\n    (:root|\.bookcase) (\{.*?\})\n  \}\n',lambda m:'  '+(':root[data-theme=dark]' if m[1]==':root' else '[data-theme=dark] '+m[1])+' '+m[2]+'\n',t,flags=re.S)
    assert n and 'prefers-color-scheme: dark)' not in t,f
    open(os.path.join(A,f),'w').write(t)
oscuro('index.html');oscuro('lecturas/index.html')
SC='<style>:root{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}</style>\n'
ed('index.html',('</head>',SC+TE+'<style>.tema{position:absolute;z-index:3;top:calc(14px + var(--safe-top));right:16px;width:46px;height:46px;border-radius:50%;border:1px solid var(--line);background:var(--paper);font-size:20px;line-height:1;display:grid;place-items:center;cursor:pointer;padding:0}</style>\n</head>'),('<div class="glow"','<button class="tema" data-tema-boton aria-label="Cambiar a modo noche">🌙</button>\n<div class="glow"'))
ed('lecturas/index.html',('</head>',SC+TE+'</head>'))
ed('pomodoro/index.html',('</head>',TE+'</head>'),
('<input id="book" ','<input id="book" list="misLibros" '),
('<div class="toast" id="toast"','''<div class="veil" id="vPag"><div class="sheet ask" role="dialog" aria-label="¿Cuántas páginas leíste?">
  <div class="handle"></div>
  <h2 class="t">¿Cuántas páginas leíste?</h2>
  <p id="pagText"></p>
  <input id="pagN" type="number" inputmode="numeric" min="1" max="5000" placeholder="0" aria-label="Páginas" style="width:130px;text-align:center;font-size:24px">
  <p id="pagE" role="alert" style="color:var(--rosaD);min-height:22px;margin-top:6px"></p>
  <div class="ctrls"><button class="btn2 t" data-close="vPag">Ahora no</button><button class="btn t" id="pagOk">Guardar</button></div>
</div></div>
<div class="veil" id="vLib"><div class="sheet" role="dialog" aria-label="Elegir de mis libros">
  <div class="handle"></div>
  <h2 class="t">¿Qué vas a leer?</h2>
  <input id="libQ" type="search" placeholder="Buscar en mis libros" autocomplete="off" aria-label="Buscar en mis libros">
  <div id="libL"></div>
  <div class="ctrls"><button class="btn2 t" data-close="vLib">Cerrar</button></div>
</div></div>
<datalist id="misLibros"></datalist>

<div class="toast" id="toast"'''),
("    addSession(S.focus, ended);\n","    addSession(S.focus, ended); empezo(ended); anotaPag(ended);\n"),
('Toma un descanso.\');\n    }','Toma un descanso.\'); preguntaPag(1600);\n    }'),
("const close = (id) => $(id).classList.remove('on');","const close = (id) => { const era = $(id).classList.contains('on'); $(id).classList.remove('on'); if (era && id === 'vPrize') preguntaPag(4500); if (era && id === 'vPag') porAnotar = null; };"),
("  close('vAsk'); persist(); render(); toast('¡Guardado!', 'Buen trabajo leyendo 💛');","  if (S.sessions.length && S.sessions[0].minutes) empezo(Date.now()); anotaPag(Date.now()); close('vAsk'); persist(); render(); toast('¡Guardado!', 'Buen trabajo leyendo 💛'); preguntaPag(900);"),
("['vCfg', 'vHist', 'vAsk', 'vPrize']","['vCfg', 'vHist', 'vAsk', 'vPrize', 'vPag', 'vLib']"),
("if (S.min) { $('panel')",open(os.path.join(AQ,'app-pomodoro.js')).read()+"\nif (S.min) { $('panel')"),
("sizeDuck(); render(); renderApples();\n}","hayLibros(); sizeDuck(); render(); renderApples(); desdePlan();\n}"),
("  $('book').disabled = S.running;\n","  $('book').disabled = $('btnLib').disabled = S.running;\n"),
('  <div class="clockrow">','  <button class="btnlib" id="btnLib" hidden>🔖 Elegir de mis libros</button>\n  <div class="clockrow">'),
('</head>','<style>.btnlib{display:block;color:var(--azulD);font:800 15px Nunito,sans-serif;padding:11px 6px 7px;min-height:42px}.btnlib[hidden],#libQ[hidden]{display:none}.btnlib:disabled{opacity:.45}:root[data-theme=dark] .btnlib{color:var(--azul)}#vLib .sheet{display:flex;flex-direction:column}#libL{overflow:auto;-webkit-overflow-scrolling:touch;min-height:120px;margin-top:4px}#libQ{flex:none;width:100%}#libL h3{margin:14px 0 6px}.lib{width:100%;text-align:left;font:inherit;color:inherit;min-height:54px}.lib.on span{color:var(--azulD);font-weight:800}:root[data-theme=dark] .lib.on span{color:var(--azul)}#vLib .ctrls{flex:none}</style></head>'))
LE=lambda f:open(os.path.join(AQ,f)).read()
shutil.copytree(os.path.join(AQ,'rincon'),os.path.join(A,'pomodoro/rincon'))
os.makedirs(os.path.join(A,'pomodoro/sonidos'))
for f in ('lluvia.mp3','cafe.mp3','LICENCIAS.txt'): shutil.copy(os.path.join(AQ,'sonidos',f),os.path.join(A,'pomodoro/sonidos',f))
ROPA=sorted(f for f in os.listdir(os.path.join(AQ,'ropa')) if f.endswith('.webp')); os.makedirs(os.path.join(A,'pomodoro/ropa'))
for f in ROPA: shutil.copy(os.path.join(AQ,'ropa',f),os.path.join(A,'pomodoro/ropa',f))
shutil.copytree(os.path.join(AQ,'ropa/mini'),os.path.join(A,'pomodoro/ropa/mini')); ROPA+=['mini/'+f for f in sorted(os.listdir(os.path.join(AQ,'ropa/mini')))]
ed('sw.js',("'pomodoro/patito.webp',","'pomodoro/patito.webp', "+', '.join("'pomodoro/rincon/"+f+"'" for f in sorted([f for f in os.listdir(os.path.join(AQ,'rincon')) if f.endswith('.webp') and not os.path.exists(os.path.join(AQ,'rincon/mini',f))]+['mini/'+f for f in os.listdir(os.path.join(AQ,'rincon/mini'))]))+', '+', '.join("'pomodoro/ropa/"+f+"'" for f in ROPA)+','))
ed('pomodoro/index.html',('</head>','<style>'+LE('app-rincon.css')+'</style></head>'),
('<img class="eye h" src="stand_happy.webp" alt="" aria-hidden="true">\n','<img class="eye h" src="stand_happy.webp" alt="" aria-hidden="true">\n        <div class="ropa" id="ropaP" aria-hidden="true"></div>\n'),
('<img class="eye h" src="read_happy.webp" alt="">\n      </div>','<img class="eye h" src="read_happy.webp" alt="">\n      </div>\n      <div class="ropa" id="ropaL" aria-hidden="true"></div>'),
('<main id="stage" aria-label="Patito Lector">\n','<main id="stage" aria-label="Patito Lector">\n  <div class="rincon" id="rincon" aria-hidden="true"></div>\n'),
('<div class="toast" id="toast"',LE('app-rincon.html')+'<div class="toast" id="toast"'),
("\nif (S.min) { $('panel')",LE('app-rincon.js').replace('/*CALCE*/{}',open(os.path.join(AQ,'ropa/pos.json')).read()).replace('/*PROPIOS*/',' '.join(f[:-5] for f in sorted(os.listdir(os.path.join(AQ,'rincon'))) if f.endswith('.webp')))+"\nif (S.min) { $('panel')"),
('  <button class="btnlib" id="btnLib" hidden>🔖 Elegir de mis libros</button>\n','  <div class="atajo"><button class="btnlib" id="btnLib" hidden>🔖 Elegir de mis libros</button><button class="btnson" id="btnSon">🎧 Sonidos</button></div>\n  <div class="modos" role="group" aria-label="Cuánto rato vas a leer"></div>\n'),
('  <h3 class="t">Empezar con</h3>','  <h3 class="t">Cuánto rato</h3>\n  <div class="modos" role="group" aria-label="Cuánto rato vas a leer"></div>\n  <h3 class="t">Empezar con</h3>'),
('  <button class="btn t full" data-close="vCfg">','  <label class="luz" id="luzL"><span>Pantalla encendida<small>No se apaga mientras corre el reloj, así la alarma suena con la app abierta.</small></span><input type="checkbox" id="luzC"></label>\n  <button class="btn t full" data-close="vCfg">'),
("200); S.min = true; });","200); S.min = true; solo(); });"),("S.apples--; S.fed++; persist(); renderApples(true);","S.apples--; S.fed++; persist(); comio(); renderApples(true);"),
("toast('¡Ñam, ñam!', 'Patito se comió la manzana. Ya van ' + S.fed + (S.fed === 1 ? ' manzana' : ' manzanas') + ' 💛');","agradece();"),
("if (!porAnotar) return; $('pagText')","if (!porAnotar) return; if (eating || $('vReg').classList.contains('on')) { preguntaPag(1500); return; } $('pagText')"),
("150); S.min = false; });","150); S.min = false; solo(); });"),
('aria-label="Darle una manzana a Patito"','aria-label="El rincón de Patito y tus manzanas"'),
('  <p id="askText"></p>','  <p id="askText"></p>\n  <input id="askN" type="number" inputmode="numeric" min="1" max="600" aria-label="Minutos" hidden>'),
('<h2 class="t">¡Ganaste una manzana!</h2>\n  <p>Completaste 25 minutos de lectura. ¿Se la das a Patito ahora o la guardas para después?</p>','<h2 class="t" id="prizeT">¡Ganaste una manzana!</h2>\n  <p id="prizeP"></p>'),
('>Guardarla</button>','>Guardar</button>'),('id="prizeGive">Dársela a Patito<','id="prizeGive">Darle una<'),
('const cfg = load(KEYS.c, {});','const LIBRE = 600; // «Sin reloj» cuenta hacia arriba, hasta 10 horas\nconst cfg = load(KEYS.c, {});'),
('  focus: cfg.focusMin || 25,','  libre: !!cfg.libre, apagable: !!cfg.apagable, focus: cfg.focusMin || 25,'),
("clk.remaining : (S.mode === 'lectura' ? S.focus : S.brk) * 60;","clk.remaining : (S.mode === 'lectura' ? (S.libre ? LIBRE : S.focus) : S.brk) * 60;"),
('book: S.book });\n','book: S.book, libre: S.libre, apagable: S.apagable });\n'),
("const total = () => (S.mode === 'lectura' ? S.focus : S.brk) * 60;","const total = () => (S.mode === 'lectura' ? (S.libre ? LIBRE : S.focus) : S.brk) * 60;"),
("Math.max(120, Math.min(r.height * 0.8, (r.width * 0.75) / 0.648))","Math.max(110, Math.min(r.height * (decorado() ? 0.64 : conGorro() ? 0.7 : 0.8), (r.width * (decorado() ? 0.6 : 0.75)) / 0.648))"),
("    if (S.focus >= 25) {\n      // premio: una manzana por cada pomodoro de 25 minutos (o más)\n      S.apples++;\n      setTimeout(() => { renderApples(true); open('vPrize'); }, 1100);\n","    if (S.focus >= 25) {\n      premia(S.focus);\n"),
("const finish = () => {","// premio: una manzana por cada 25 minutos leídos\nconst premia = (min) => {\n  const n = Math.floor(min / 25); if (n < 1) return false; S.apples += n;\n  $('prizeT').textContent = n === 1 ? '¡Ganaste una manzana!' : '¡Ganaste ' + n + ' manzanas!';\n  $('prizeP').textContent = 'Leíste ' + fmtMin(min) + '. ' + (n === 1 ? '¿Se la das a Patito o la guardas' : '¿Le das una a Patito o las guardas') + ' para decorar su rincón?' + (!pega().length ? '' : leFaltan() === 1 ? ' ¡Con esta manzana te hará un regalo! 🎁' : ' Cada ' + CADA + ' que come, te hace un regalo 🎁');\n  $('prizeGive').textContent = n === 1 ? 'Dársela' : 'Darle una';\n  setTimeout(() => { renderApples(true); open('vPrize'); }, 1100); return true;\n};\nconst finish = () => {"),
("    S.mode = 'lectura'; S.remaining = S.focus * 60;\n","    S.mode = 'lectura'; S.remaining = total();\n"),
("$('clock').textContent = $('miniClock').textContent = fmt(sec);","const cuenta = lect && S.libre;\n  $('clock').textContent = $('miniClock').textContent = fmt(cuenta ? Math.floor(elapsed) : sec);"),
("Math.max(0, (1 - sec / tot) * 100)) + '%';","Math.max(0, (cuenta ? elapsed % 1500 / 1500 : 1 - sec / tot) * 100)) + '%'; // sin reloj, la barra llega hasta la próxima manzana"),
("  setDuckMode();\n};\n","  setDuckMode(); pintaModos(); sonar(); luz();\n};\n"),
("{ S.focus = Math.min(120, Math.max(5, S.focus + d2)); if","{ S.libre = false; S.focus = Math.min(120, Math.max(5, S.focus + d2)); if"),
("const open = (id) => $(id).classList.add('on');","const open = (id) => $(id).classList.add('on'), cierra = { vSon: () => sonar(), vRin: () => { mira = ''; } };"),
("if (era && id === 'vPag') porAnotar = null; };","if (era && id === 'vPag') porAnotar = null; if (era && cierra[id]) cierra[id](); };"),
("$('btnApple').addEventListener('click', (e) => feed(e.currentTarget));\n",""),
("toast('Manzana guardada', 'Toca 🍎 arriba cuando quieras dársela a Patito.')","toast('¡Guardado!', 'Toca 🍎 arriba para decorar el rincón de Patito.')"),
("    $('askText').textContent = '¿Guardar ' + Math.floor((total() - left()) / 60) + ' min de lectura de \"' + bookName() + '\"?';\n","    const mins = Math.floor((total() - left()) / 60), libre = S.libre && S.mode === 'lectura';\n    $('askText').textContent = libre ? '¿Cuántos minutos leíste de \"' + bookName() + '\"? Corrígelo si dejaste el reloj corriendo.' : '¿Guardar ' + mins + ' min de lectura de \"' + bookName() + '\"?';\n    $('askN').hidden = !libre; $('askN').value = mins; $('askN').max = mins;\n"),
("  addSession(Math.floor((total() - left()) / 60));\n","  let mins = Math.floor((total() - left()) / 60); if (!$('askN').hidden) mins = Math.min(mins, Math.round(Number($('askN').value)) || 0);\n  if (mins < 1) { $('askN').focus(); return; }\n  addSession(mins); const gana = premia(mins);\n"),
("toast('¡Guardado!', 'Buen trabajo leyendo 💛'); preguntaPag(900);","if (!gana) { toast('¡Guardado!', 'Buen trabajo leyendo 💛'); preguntaPag(900); }"),
("'vPag', 'vLib']","'vPag', 'vLib', 'vRin', 'vSon', 'vReg']"),
("if (S.running && S.endAt && Date.now() >= S.endAt) finish();","if (S.running && S.endAt && Date.now() >= S.endAt) { if (S.libre && S.mode === 'lectura') pause(); else finish(); }"),
("hayLibros(); sizeDuck(); render();","hayLibros(); pintaRin(); render();"))
# botón «Descargar la app»: portada y Ajustes
IC='<style>'+LE('app-instalar.css')+'</style>';shutil.copy(os.path.join(AQ,'app-instalar.js'),os.path.join(A,'instalar.js'))
ed('sw.js',("'./', 'index.html', 'manifest.json',","'./', 'index.html', 'manifest.json', 'instalar.js',"))
ed('index.html',('</head>',IC+"""<style>.hay-app .ins-boton{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;min-height:52px;margin:0 0 10px;padding:4px 18px;border:0;border-radius:26px;background:#a8577f;color:#fff;font:700 18px/1 'Josefin Sans',sans-serif;cursor:pointer;opacity:0;animation:rise .55s .7s ease forwards}.ins-boton svg{width:23px;height:23px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}.hay-app .stage{height:clamp(130px,calc(100dvh - 502px),400px)}@media(max-height:700px){.hay-app .stage{height:clamp(96px,calc(100dvh - 452px),400px)}.hay-app .ins-boton{min-height:46px}.hay-app .hello{margin-bottom:10px}}</style>
<script src="instalar.js"></script>
</head>"""),
('  <nav aria-label="Secciones">','  <button class="ins-boton" data-instalar><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14"/></svg>Descargar la app</button>\n\n  <nav aria-label="Secciones">'))
t=open(os.path.join(A,'lecturas/index.html')).read();i=t.index('      <div class="card"><h3>📲 Instalar en el móvil</h3>');j=t.index('      </div>\n',i)+len('      </div>\n')
open(os.path.join(A,'lecturas/index.html'),'w').write(t[:i]+"""      <div class="card"><h3>📲 La app en tu celular</h3>
        <div class="solo-web"><p style="margin:0 0 12px;font-size:15px">Descárgala gratis y ábrela desde su propio ícono, como cualquier aplicación.</p><button class="btn primary" style="width:100%" data-instalar>Descargar la app</button></div>
        <p class="solo-app" style="margin:0;font-size:15px">Ya la tienes descargada 🎉 Se actualiza sola cuando la abres con internet.</p>
        <p class="hint">Funciona sin conexión. Tus datos se guardan solo en este dispositivo.</p>
      </div>
"""+t[j:])
ed('lecturas/index.html',('</head>',IC+'\n<script src="../instalar.js"></script>\n</head>'))
for r,_,fs in os.walk(A):
    for f in fs:
        if f.endswith('.html'):
            p=os.path.join(r,f);t=open(p).read();open(p,'w').write(re.sub(r'<meta name="claude:search"[^>]*>\n?','',t))
php=re.search(r"r'''(<\?php.*?)'''",G('show',R+':tools/wordpress-plugin.py').decode(),re.S)[1]
for a,b in(('Version: 1.0.0','Version: '+V),("plugins_url('app/', __FILE__)","plugins_url('app/index.html', __FILE__)"),
# patitolector.cl/app/descargar abre la app con los pasos a la vista: sirve para compartirlo
("    if ($path === 'app') {","    if ($path === 'app' || $path === 'app/descargar') {"),("plugins_url('app/index.html', __FILE__), 302","plugins_url('app/index.html', __FILE__) . ($path === 'app' ? '' : '?descargar'), 302")):
    assert php.count(a)==1,a;php=php.replace(a,b)
open(os.path.join(P,'patito-lector-app.php'),'w').write(php.rstrip()+'\n'+open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'app-portadas.php')).read()+open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'app-club.php')).read()+open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'app-fotos.php')).read()+open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'app-premium.php')).read())
Z=os.path.join(S,'patito-lector-app.zip')
with zipfile.ZipFile(Z,'w',zipfile.ZIP_DEFLATED) as z:
    for r,_,fs in os.walk(P):
        for f in sorted(fs):a=os.path.join(r,f);z.write(a,os.path.relpath(a,S))
print(Z,round(os.path.getsize(Z)/1e6,1),'MB')
