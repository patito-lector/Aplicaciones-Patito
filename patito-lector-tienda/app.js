(function(){
'use strict';
var TIENDA='https://patitolector.cl';
var $=function(id){return document.getElementById(id)};
var quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
var LIBROS=window.LIBROS;

/* clave, nombre, color del lomo, color del texto, alto, frase de Patito, regla */
function de(cat){return function(l){return l.c.indexOf(cat)>-1}}
var CATS=[
['romance','Romance','#d28dae','#3b1530',.94,'Para suspirar entre páginas. Trae pañuelos, Patito.',de('Romance')],
['fantasia','Fantasía','#8fbca6','#143325',1,'Hadas, vikingos y reinos con secretos. ¡Yo llevo la corona!',de('Fantasía')],
['domingo','Tarde de domingo','#f6cf5f','#4a2c00',.88,'Mantita, algo calentito y cero apuro.',de('Tarde de domingo')],
['enemies','Enemies to Lovers','#c23a4e','#fff',.97,'Se odian… se odian… ¡ay, se besaron!',de('Enemies to Lovers')],
['drama','Drama','#e88f6c','#3d1505',.8,'Emociones intensas. Aquí se llora bonito.',de('Drama')],
['historica','Ficción Histórica','#2b5a9b','#e2f3fc',.92,'Me pongo la humita y viajamos en el tiempo.',de('Ficción Histórica')],
['misterio','Misterio','#2b747c','#e4f6fa',.98,'Traje mi lupa. Que nadie salga de la habitación.',de('Misterio')],
['sobrenatural','Sobrenatural','#3f3870','#efeaff',.96,'¿Escuchaste eso? Yo tampoco. Sigamos leyendo.',de('Sobrenatural')],
['romcom','Comedia Romántica','#f3b9d6','#4d1236',.95,'Risas, citas falsas y corazones contentos.',de('Comedia Romántica')],
['cozy','Cozy','#b99b83','#2a180a',.76,'Si me buscas, estoy donde huele a galletitas y canela.',de('Cozy')],
['lgbt','LGBTQ+','#a3cdec','#33203c',.85,'Chica x chica, chico x chico: aquí cabe todo el amor.',de('LGBTQ+')],
['feminismo','Feminismo','#8a5fae','#fff',.9,'Mujeres fuertes, historias inolvidables.',de('Feminismo')],
['gotico','Gótico','#6e2427','#fadcdc',1,'Mansiones, rosas negras y un poquito de susto.',function(l){return l.k==='gotico'}],
['dark','Dark Romance','#211c21','#f59aa3',.93,'No apto para patitos sensibles. Revisa las advertencias.',de('Dark Romance')],
['vintage','Vintage','#f1c6a4','#5e330d',.82,'Libros rescatados de una librería antigua.',function(l){return l.k==='vintage'}],
['ingles','En inglés','#cfa4da','#3c1650',.86,'Quack! Eso es «hola» en inglés, creo.',function(l){return l.k==='ingles'}],
['erotico','Erótico','#7a1233','#ffe1ea',.89,'Yo me tapo los ojitos. Tú sigue.',de('Erótico')]
].map(function(a){return{id:a[0],n:a[1],c:a[2],x:a[3],h:a[4],f:a[5],r:a[6]}});
var FORM=[
{id:'l',n:'Libros',t:'Todos los libros sorpresa',nota:'Todos incluyen accesorios de lectura de regalo.'},
{id:'e',n:'E-books',t:'E-books sorpresa',nota:'Clásicos de la literatura traducidos y maquetados por Patito Lector. Vienen en epub y pdf.',f:'Una sorpresa para tu Kindle, tablet o celular.'},
{id:'c',n:'Cajitas',t:'Cajitas literarias',nota:'Con cualquier Cajita Literaria Sorpresa, tu pedido va con envío gratis a todo Chile.',f:'¡Regalitos! Y con una cajita, tu envío es gratis.'}];
var BEB=[
['cafe-negro','Café negro','misterio'],['chocolate','Chocolate caliente','cozy'],['te','Té','historica'],
['vino','Vino tinto','gotico'],['mocktail','Mocktail tropical','domingo'],['whiskey','Whiskey','dark'],
['mojito','Mojito','fantasia'],['cafe-helado','Café helado','romance'],['batido','Batido de fresa','romcom']];
var FRASES=['¡Qué lindo verte por mi casita! ¿Qué te gustaría leer hoy?','¿Te ayudo? Dime qué estás tomando y te recomiendo algo.','El título es secreto. Ni con migas de pan te lo cuento.','Si no te decides, dale una vuelta a la manivela de más abajo.'];

var est={f:'l',c:'',q:'',d:true,o:'n'};
function cat(id){return CATS.filter(function(c){return c.id===id})[0]}
function form(id){return FORM.filter(function(c){return c.id===id})[0]}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function pesos(n){return '$'+String(n).replace(/\B(?=(\d{3})+$)/g,'.')}
function llano(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
function corto(l){return l.n.replace(/^E-book Sorpresa /,'').replace(/^Cajita Literaria (?=Patito)/,'').replace('BILOGÍA COMPLETA','bilogía completa,').replace('2 LIBROS','2 libros')}
function doble(l){return /2 libros|bilogía completa/i.test(l.n)}
function texto(l){return l._||(l._=llano([l.n,l.h.join(' '),l.f,l.o,l.c.join(' '),CATS.filter(function(c){return l.t==='l'&&c.r(l)}).map(function(c){return c.n}).join(' ')].join(' ')))}
function cuantos(n,u,p){return n+' '+(n===1?u:p)}

function filtrar(e){
  var pal=llano(e.q).split(/\s+/).filter(Boolean), c=e.c&&cat(e.c);
  var r=LIBROS.filter(function(l){return l.t===e.f&&(!e.d||l.s)&&(!c||c.r(l))&&pal.every(function(p){return texto(l).indexOf(p)>-1})});
  if(e.o!=='n')r.sort(function(a,b){return(e.o==='b'?1:-1)*(a.p-b.p)||b.i-a.i});
  else r.sort(function(a,b){return b.i-a.i});
  return r;
}
function total(id){return LIBROS.filter(function(l){return l.t==='l'&&(!est.d||l.s)&&cat(id).r(l)}).length}
function totalF(id){return LIBROS.filter(function(l){return l.t===id&&(!est.d||l.s)}).length}

/* piezas */
function libro(l){return '<div class="libro"><div class="hojas" aria-hidden="true">?</div><img class="tapa" src="img/tapas/'+l.k+'.webp" width="400" height="600" alt="" loading="lazy"></div>'}
function precio(l){return (l.d?'Desde ':'')+pesos(l.p)+(l.r?' <s><span class="oculto">Antes </span>'+pesos(l.r)+'</s>':'')}
function foto(l){return l.nuevo||'img/fotos/'+l.i+'.webp'}
function tarjeta(l){
  var esc1;
  if(l.t==='c'||l.nuevo||l.i===3620)esc1='<div class="escena"><img class="foto" src="'+esc(foto(l))+'" alt="" loading="lazy"></div>';
  else esc1='<div class="escena" style="background-image:url(img/amb/'+l.i+'.webp)">'+libro(l)+'</div>';
  var s=!l.s?'<span class="sello">Agotado</span>':l.r?'<span class="sello">Oferta</span>':'';
  var col={romantasy:'#7fae98',romance:'#bf789b',historica:'#1f4a86'}[l.k]||'#999';
  return '<li class="tarjeta'+(l.s?'':' agotado')+(doble(l)?' doble':'')+'" style="--c:'+col+'" data-i="'+l.i+'">'+esc1+s+'<div class="repisa"></div><div class="info"><h3><button type="button" data-ver="'+l.i+'">'+esc(corto(l))+'</button></h3><ul class="pistas">'+l.h.slice(0,3).map(function(h){return '<li>'+esc(h)+'</li>'}).join('')+'</ul><p class="precio">'+precio(l)+'</p></div></li>';
}
function comprar(l){
  if(!l.s)return '<a class="boton" href="'+TIENDA+'/product/'+l.u+'/" target="_blank" rel="noopener">Ver en la tienda</a>';
  if(l.t==='c')return '<a class="boton" href="'+TIENDA+'/product/'+l.u+'/" target="_blank" rel="noopener">Elegir opción en la tienda</a>';
  return '<a class="boton" href="'+TIENDA+'/cart/?add-to-cart='+l.i+'" target="_blank" rel="noopener">Agregar al carrito</a>';
}

/* estante */
function pintarEstante(){
  var h=CATS.map(function(c){var n=total(c.id);
    return n?'<button type="button" class="lomo'+(c.id==='lgbt'?' arco':'')+'" data-cat="'+c.id+'" aria-label="'+c.n+', '+cuantos(n,'libro','libros')+'" style="--c:'+c.c+';--x:'+c.x+';--h:'+c.h+';--peso:'+(1+Math.sqrt(n)/6).toFixed(2)+'"><span>'+c.n+'</span><b>'+n+'</b></button>':''});
  h.push('<button type="button" class="lomo lector" data-formato="e" aria-label="E-books, '+totalF('e')+'" style="--h:.8;--peso:1.6"><span style="white-space:nowrap">E-books</span><b>'+totalF('e')+'</b></button>');
  h.push('<button type="button" class="lomo caja" data-formato="c" aria-label="Cajitas literarias, '+totalF('c')+'" style="--h:.74;--peso:2"><span>Cajitas</span><b>'+totalF('c')+'</b></button>');
  $('estante').innerHTML=h.join('');ajustar();
}
/* si un nombre no cabe en su lomo, baja un poco la letra */
function ajustar(){document.querySelectorAll('.lomo span').forEach(function(s){s.style.fontSize='';var t=parseFloat(getComputedStyle(s).fontSize);while(t>12&&(s.scrollHeight>s.clientHeight+1||s.scrollWidth>s.clientWidth+1))s.style.fontSize=(t-=.5)+'px'})}
addEventListener('resize',ajustar);if(document.fonts)document.fonts.ready.then(ajustar);
function decir(t){var g=$('globo');if(g.textContent===t)return;g.textContent=t;var p=$('pato');p.classList.remove('salta');void p.offsetWidth;p.classList.add('salta')}
$('pato').addEventListener('animationend',function(){this.classList.remove('salta')});
var nf=0;$('pato').addEventListener('click',function(){nf=(nf+1)%FRASES.length;decir(FRASES[nf]);sonar('cuac');corazones(this)});
function corazones(b){if(quieto||!b.animate)return;for(var i=0;i<7;i++){var c=document.createElement('span');c.className='corazon';c.setAttribute('aria-hidden','true');c.style.background=['#d28dae','#ffd84d','#c23a4e'][i%3];b.appendChild(c);var x=(Math.random()-.5)*150;c.animate([{transform:'translate(-50%,0) scale(.2) rotate(-45deg)',opacity:1},{transform:'translate('+x+'px,'+(-90-Math.random()*90)+'px) scale('+(.7+Math.random()*.7)+') rotate('+(-45+x*.3)+'deg)',opacity:0}],{duration:900+Math.random()*500,easing:'cubic-bezier(.2,.7,.4,1)'}).onfinish=(function(n){return function(){n.remove()}})(c)}}

/* sonidos, apagados hasta que alguien los enciende */
var ctx=null,suena=false;
function sonar(q){
  if(!suena||!ctx)return;var t=ctx.currentTime,o=ctx.createOscillator(),v=ctx.createGain();o.connect(v);v.connect(ctx.destination);
  var d={tic:['square',1500,900,.02,.035],toc:['sine',220,120,.09,.12],plop:['sine',520,130,.2,.22],hoja:['triangle',700,1200,.05,.12],cuac:['sawtooth',480,300,.07,.16]}[q];
  o.type=d[0];o.frequency.setValueAtTime(d[1],t);o.frequency.exponentialRampToValueAtTime(d[2],t+d[4]);v.gain.setValueAtTime(d[3],t);v.gain.exponentialRampToValueAtTime(.0001,t+d[4]);o.start(t);o.stop(t+d[4]);
}
$('sonido').addEventListener('click',function(){suena=!suena;if(suena){ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();ctx.resume()}this.setAttribute('aria-pressed',suena);this.textContent=suena?'Sonido encendido':'Encender sonido';sonar('cuac')});

function pintarFiltros(){
  $('formato').innerHTML=FORM.map(function(f){return '<button type="button" data-formato="'+f.id+'" aria-pressed="'+(est.f===f.id)+'">'+f.n+' '+totalF(f.id)+'</button>'}).join('');
  $('pildoras').innerHTML='<button type="button" data-cat="" aria-pressed="'+!est.c+'" style="padding-left:14px">Todas</button>'+CATS.map(function(c){var n=total(c.id);return n?'<button type="button" data-cat="'+c.id+'" aria-pressed="'+(est.c===c.id)+'" style="--c:'+c.c+'"><i></i>'+c.n+' <small>'+n+'</small></button>':''}).join('');
  $('pildoras').hidden=est.f!=='l';
}
function marcar(){
  document.querySelectorAll('#estante .lomo').forEach(function(b){b.setAttribute('aria-pressed',est.f==='l'?!!est.c&&b.dataset.cat===est.c:b.dataset.formato===est.f)});
  document.querySelectorAll('#pildoras button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.cat===est.c)});
  document.querySelectorAll('#formato button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.formato===est.f)});
  $('pildoras').hidden=est.f!=='l';
}

/* grilla con reacomodo animado */
function pintar(){
  var g=$('grilla'), r=filtrar(est), antes={}, alto=innerHeight;
  if(!quieto)g.querySelectorAll('.tarjeta').forEach(function(t){var b=t.getBoundingClientRect();if(b.bottom>-300&&b.top<alto+300)antes[t.dataset.i]=b});
  g.innerHTML=r.map(tarjeta).join('');
  var c=est.c&&cat(est.c), f=form(est.f);
  $('titulo-cat').textContent=est.f==='l'&&c?c.n:f.t;
  $('nota-cat').textContent=f.nota;
  $('conteo').textContent=est.f==='c'?cuantos(r.length,'cajita','cajitas'):cuantos(r.length,est.f==='e'?'e-book':'libro',est.f==='e'?'e-books':'libros')+(est.q?' con «'+est.q.trim()+'»':'');
  $('vacio').hidden=r.length>0;
  marcar();
  if(!quieto&&g.animate){var n=0;[].slice.call(g.children,0,30).forEach(function(t){
    var b=t.getBoundingClientRect(),a=antes[t.dataset.i];
    if(b.top>alto+100)return;
    if(a){if(Math.abs(a.left-b.left)+Math.abs(a.top-b.top)>2)t.animate([{transform:'translate('+(a.left-b.left)+'px,'+(a.top-b.top)+'px)'},{transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.9,.3,1)'})}
    else t.animate([{transform:'translateY(26px)',opacity:0},{transform:'none',opacity:1}],{duration:360,delay:Math.min(n++*22,260),easing:'cubic-bezier(.2,.9,.3,1)',fill:'backwards'});
  })}
}
function guardar(){
  try{history.replaceState(null,'',est.f!=='l'?'#ver='+est.f:est.c?'#ver='+est.c:location.pathname+location.search)}catch(e){}
}
function elegir(f,c,ir){
  est.f=f;est.c=f==='l'?c:'';est.q='';$('buscar').value='';
  pintar();guardar();
  decir(f!=='l'?form(f).f:c?cat(c).f:FRASES[0]);
  var p=document.querySelector('#pildoras [aria-pressed=true]');
  if(p&&!p.closest('[hidden]')){var caja=$('pildoras');caja.scrollTo({left:p.offsetLeft-caja.clientWidth/2+p.offsetWidth/2,behavior:quieto?'auto':'smooth'})}
  if(ir){var y=$('libros').getBoundingClientRect().top+scrollY-(innerWidth<641?30:40);scrollTo({top:y,behavior:quieto?'auto':'smooth'});$('titulo-cat').focus({preventScroll:true})}
  else{var t=$('grilla').getBoundingClientRect().top;if(t<0)scrollTo({top:$('libros').getBoundingClientRect().top+scrollY-30,behavior:'auto'})}
}

/* ficha */
var ficha=$('ficha');
function abrir(i){
  var l=LIBROS.filter(function(x){return x.i===i})[0];if(!l)return;
  var cs=l.t==='l'?CATS.filter(function(c){return c.r(l)}):[];
  $('ficha-cuerpo').innerHTML='<button class="cerrar" type="button" data-cerrar aria-label="Cerrar">×</button><div class="ficha"><div class="ficha-foto"'+(l.t==='c'||l.nuevo||l.i===3620?'':' style="background-image:url(img/amb/'+l.i+'.webp)"')+'><img src="'+esc(foto(l))+'" alt="Foto de '+esc(l.n)+' en la tienda"></div><div class="ficha-texto"><h2 id="ficha-nombre">'+esc(l.t==='l'?corto(l):l.n)+'</h2>'
  +'<ul class="pistas">'+l.h.map(function(h){return '<li>'+esc(h)+'</li>'}).join('')+'</ul>'
  +(l.f?'<blockquote>«'+esc(l.f)+'»</blockquote>':'')
  +(l.o?'<p class="nota">'+esc(l.o)+'</p>':'')
  +(cs.length?'<div class="etiquetas" role="group" aria-label="Ver más de esta categoría">'+cs.map(function(c){return '<button type="button" class="enlace" data-cat="'+c.id+'">'+c.n+'</button>'}).join('')+'</div>':'')
  +'<p class="precio">'+precio(l)+(!l.s?'<small>Agotado</small>':l.q?'<small>'+(l.q===1?'Queda 1':'Quedan '+l.q)+'</small>':'')+'</p>'
  +'<div class="acciones">'+comprar(l)+(l.s&&l.t!=='c'?'<a href="'+TIENDA+'/product/'+l.u+'/" target="_blank" rel="noopener">Ver en la tienda</a>':'')+(window.PASILLO&&PASILLO.tiene(l.i)?'<button type="button" class="enlace" data-buscar="'+l.i+'">Encontrarlo en la librería</button>':'')+'</div></div></div>';
  if(!ficha.open)ficha.showModal();
  ficha.scrollTop=0;
}
ficha.addEventListener('click',function(e){if(e.target===ficha)ficha.close()});

/* bebidas */
function pintarBebidas(sel){
  $('carta').innerHTML=BEB.map(function(b){return '<button type="button" data-beb="'+b[0]+'" aria-pressed="'+(b[0]===sel)+'"><img src="img/b-'+b[0]+'.webp" alt="" loading="lazy">'+b[1]+'</button>'}).join('');
}
function mezclar(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.random()*(i+1)|0,t=a[i];a[i]=a[j];a[j]=t}return a}
function maridar(id){
  var b=BEB.filter(function(x){return x[0]===id})[0],c=cat(b[2]);
  document.querySelectorAll('#carta button').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.beb===id)});
  var r=mezclar(LIBROS.filter(function(l){return l.t==='l'&&l.s&&c.r(l)})).slice(0,4);
  $('maridaje').innerHTML='<p>'+b[1]+' va con '+c.n+'</p><ul class="grilla">'+r.map(tarjeta).join('')+'</ul><button type="button" class="boton" data-cat="'+c.id+'">Ver todo '+c.n+'</button>';
  if(!quieto)[].forEach.call($('maridaje').querySelectorAll('.tarjeta'),function(t,i){t.animate([{transform:'translateY(30px)',opacity:0},{transform:'none',opacity:1}],{duration:380,delay:i*70,easing:'cubic-bezier(.2,.9,.3,1)',fill:'backwards'})});
}

/* máquina */
function pintarMaquina(){$('maq-cat').innerHTML='<option value="">cualquier categoría</option>'+CATS.filter(function(c){return total(c.id)}).map(function(c){return '<option value="'+c.id+'">'+c.n+'</option>'}).join('')}
/* eventos */
document.addEventListener('click',function(e){
  var t=e.target.closest('[data-ver],[data-cat],[data-formato],[data-beb],[data-cerrar],[data-buscar]');if(!t)return;
  if(t.dataset.ver)return abrir(+t.dataset.ver);
  if(t.dataset.beb)return maridar(t.dataset.beb);
  if('cerrar' in t.dataset)return ficha.close();
  if(t.dataset.buscar){ficha.close();return PASILLO.buscar(+t.dataset.buscar)}
  if(ficha.open)ficha.close();
  var fuera=!t.closest('.catalogo'), lomo=t.classList.contains('lomo');
  if(t.dataset.formato)return elegir(t.dataset.formato,'',fuera);
  if(lomo&&est.f==='l'&&est.c===t.dataset.cat)return elegir('l','',false);
  elegir('l',t.dataset.cat,fuera);
});
$('estante').addEventListener('pointerover',function(e){var b=e.target.closest('.lomo');if(b&&e.pointerType==='mouse')decir(b.dataset.cat?cat(b.dataset.cat).f:form(b.dataset.formato).f)});
$('estante').addEventListener('focusin',function(e){var b=e.target;if(b.matches('.lomo:focus-visible'))decir(b.dataset.cat?cat(b.dataset.cat).f:form(b.dataset.formato).f)});
var esp;$('buscar').addEventListener('input',function(){clearTimeout(esp);esp=setTimeout(function(){est.q=$('buscar').value;pintar()},140)});
$('disponibles').addEventListener('change',function(){est.d=this.checked;pintarEstante();pintarFiltros();pintar()});
$('orden').addEventListener('change',function(){est.o=this.value;pintar()});
$('limpiar').addEventListener('click',function(){elegir('l','',false)});

function todo(){pintarEstante();pintarFiltros();pintar();pintarBebidas();pintarMaquina()}
function desdeEnlace(){var m=/^#ver=(\w+)$/.exec(location.hash);if(!m)return false;if(form(m[1])&&m[1]!=='l'){est.f=m[1];est.c=''}else if(cat(m[1])){est.f='l';est.c=m[1]}else return false;return true}
window.PATITO={libros:function(){return LIBROS},esDe:function(id,l){return !id||cat(id).r(l)},corto:corto,esc:esc,pesos:pesos,precio:precio,comprar:comprar,libro:libro,sonar:sonar};
var directo=desdeEnlace();todo();maridar('chocolate');
if(directo){decir(est.c?cat(est.c).f:form(est.f).f);requestAnimationFrame(function(){scrollTo(0,$('libros').getBoundingClientRect().top+scrollY-30)})}
addEventListener('hashchange',function(){if(desdeEnlace())elegir(est.f,est.c,true)});

/* Dentro de patitolector.cl: precios, stock y libros nuevos en vivo */
function limpio(s){var d=new DOMParser().parseFromString(s,'text/html');return d.body.textContent.trim()}
function tapaDe(n,c){n=llano(n);var t=[['romantasy','romantasy'],['thriller','misterio'],['gotico','gotico'],['cozy','cozy'],['dark','dark'],['comedia','romcom'],['historica','historica'],['vintage','vintage'],['ingles','ingles'],['fantasia','fantasia'],['romance','romance']].filter(function(x){return n.indexOf(x[0])>-1})[0];return t?t[1]:c.indexOf('Fantasía')>-1?'fantasia':c.indexOf('Misterio')>-1?'misterio':'romance'}
function enVivo(){
  var base=location.origin+'/wp-json/wc/store/v1/products?per_page=100&page=';
  function pag(n){return fetch(base+n).then(function(r){if(!r.ok)throw r.status;var t=+r.headers.get('X-WP-TotalPages')||1;return r.json().then(function(j){return n<t?pag(n+1).then(function(m){return j.concat(m)}):j})})}
  return pag(1).then(function(ps){
    var por={},ya={};ps.forEach(function(p){por[p.id]=p});
    LIBROS=LIBROS.filter(function(l){ya[l.i]=1;var p=por[l.i];if(!p)return false;var a=+p.prices.price,b=+p.prices.regular_price;l.p=a;l.r=b>a?b:0;l.s=p.is_in_stock?1:0;l.q=p.low_stock_remaining||0;return true});
    ps.forEach(function(p){if(ya[p.id])return;var c=p.categories.map(function(x){return limpio(x.name)});if(c.indexOf('Libro')<0)return;var n=limpio(p.name).replace(/\s*\(\d+\)$/,''),a=+p.prices.price,b=+p.prices.regular_price;
      LIBROS.push({i:p.id,t:'l',n:n,k:tapaDe(n,c),p:a,r:b>a?b:0,d:0,s:p.is_in_stock?1:0,q:p.low_stock_remaining||0,c:c,u:p.permalink.replace(/\/$/,'').split('/').pop(),h:[],f:'',o:'',nuevo:p.images[0]&&p.images[0].src||'img/logo.webp'})});
    todo();maridar('chocolate');window.MAQUINA&&MAQUINA.llenar();$('aviso').textContent='Precios y disponibilidad en línea con la tienda.';
  }).catch(function(){});
}
function pasillo(){if(document.fonts&&document.fonts.load)Promise.all([document.fonts.load('40px "Croissant One"'),document.fonts.load('700 40px "Josefin Sans"')]).then(poner,poner);else poner()}
var puesto=false;function poner(){if(puesto)return;puesto=true;if(window.PASILLO_JS)return window.PASILLO_JS();var s=document.createElement('script');s.src='pasillo.js';document.body.appendChild(s)}
if(/(^|\.)patitolector\.cl$/.test(location.hostname))enVivo().then(pasillo);else pasillo();
})();
