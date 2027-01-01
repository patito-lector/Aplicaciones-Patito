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
{id:'l',n:'Libros',t:'Todos los libros sorpresa',nota:'Todos incluyen accesorios de lectura de regalo. Las imágenes son ilustrativas: cada cita es diferente.'},
{id:'e',n:'E-books',t:'E-books sorpresa',nota:'Clásicos de la literatura traducidos y maquetados por Patito Lector. Vienen en epub y pdf.',f:'Una sorpresa para tu Kindle, tablet o celular.'},
{id:'a',n:'Accesorios',t:'Accesorios de lectura',nota:'Fundas, vasos, tote bags y regalitos para acompañar tu lectura.',f:'¡Mis favoritos! Se llevan muy bien con un libro sorpresa.'},
{id:'c',n:'Cajitas',t:'Cajitas literarias',nota:'Con cualquier Cajita Literaria Sorpresa, tu pedido va con envío gratis a todo Chile.',f:'¡Regalitos! Y con una Cajita Sorpresa, tu envío es gratis.'}];

/* color del círculo de cada patito en los filtros */
var REGALO={romance:'#d5a0bc',romantasy:'#a3cbb8',fantasia:'#6fa68c',misterio:'#2b747c',historica:'#2b5a9b',cozy:'#c6ab95',romcom:'#f3b9d6',gotico:'#6e2a2c',dark:'#231c22',vintage:'#f1c6a4',ingles:'#d2a9dc'};
var ICONO={corazon:'M12 21C5 15 2 11.500 2 7.800 2 4.800 4.300 3 6.800 3 9 3 11 4.200 12 6.200 13 4.200 15 3 17.200 3 19.700 3 22 4.800 22 7.800 22 11.500 19 15 12 21z',sol:'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM11 1h2v4h-2zM11 19h2v4h-2zM1 11h4v2H1zM19 11h4v2h-4zM4 5.400 5.400 4l2.800 2.800-1.400 1.400zM15.800 17.200l1.400-1.400L20 18.600 18.600 20zM18.600 4 20 5.400l-2.800 2.800-1.400-1.400zM6.800 15.800l1.400 1.400L5.400 20 4 18.600z',espadas:'M2 2l13 13-1.500 1.500L2 4.500zM22 2 9 15l1.500 1.500L22 4.500zM14 18l4.500-4.500L20 15l-1.300 1.300L22 19.600 19.600 22l-3.300-3.300L15.500 19.500zM10 18l-4.500-4.500L4 15l1.300 1.300L2 19.600 4.400 22l3.300-3.300.8.800z',gota:'M12 1.500C8 8 5 11.500 5 15a7 7 0 0 0 14 0c0-3.500-3-7-7-13.500z',luna:'M15 2a10 10 0 1 0 7 14A9 9 0 0 1 15 2z',venus:'M12 1a7 7 0 0 0-1.500 13.800V17H7v3h3.500v3h3v-3H17v-3h-3.500v-2.200A7 7 0 0 0 12 1zm0 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8z',fuego:'M12 1c1 5 7 7 7 14a7 7 0 0 1-14 0c0-3 1.500-5 3.500-7 .3 2 1 3 2 3.500C11 8 11 4 12 1z'};
var ICONO_DE={domingo:'sol',enemies:'espadas',drama:'gota',sobrenatural:'luna',lgbt:'corazon',feminismo:'venus',erotico:'fuego'};
function patito(k){return '<img src="img/patitos/'+k+'.webp" width="150" height="150" alt="" loading="lazy">'}

function icono(c){return ICONO_DE[c.id]?'<svg viewBox="0 0 24 24" style="fill:'+c.x+'" aria-hidden="true"><path fill-rule="evenodd" d="'+ICONO[ICONO_DE[c.id]]+'"/></svg>':patito(c.id)}

var est={f:'l',c:'',q:'',d:true,o:'v'};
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
  if(e.o==='b'||e.o==='a')r.sort(function(a,b){return(e.o==='b'?1:-1)*(a.p-b.p)||b.i-a.i});
  else r.sort(function(a,b){return b.i-a.i});
  return e.o==='v'&&e.f==='l'?variar(r):r;
}
/* del más nuevo al más antiguo, sin repetir paquete ni género entre vecinos cuando se puede */
function variar(r){
  var q=r.slice(),s=[];
  while(q.length){var j=0,mejor=-1;for(var x=0;x<q.length;x++){var p=0;for(var m=1;m<=5&&m<=s.length;m++){var v=s[s.length-m];if(v.paq===q[x].paq||v.k===q[x].k&&m<4){break}p=m}if(p>mejor){mejor=p;j=x}if(p>=Math.min(5,s.length))break}s.push(q.splice(j,1)[0])}
  return s;
}
function total(id){return LIBROS.filter(function(l){return l.t==='l'&&(!est.d||l.s)&&cat(id).r(l)}).length}
function totalF(id){return LIBROS.filter(function(l){return l.t===id&&(!est.d||l.s)}).length}

/* piezas */
function libro(l){return '<div class="libro"><div class="hojas" aria-hidden="true">?</div><img class="tapa" src="img/tapas/'+l.k+'.webp" width="400" height="600" alt="" loading="lazy"></div>'}
function precio(l){return (l.d?'Desde ':'')+pesos(l.p)+(l.r?' <s><span class="oculto">Antes </span>'+pesos(l.r)+'</s>':'')}
function foto(l){return l.nuevo||'img/fotos/'+l.i+'.webp'}
function tarjeta(l){
  if(l.t==='l')return regalo(l);
  var esc1;
  if(l.t==='a')esc1='<div class="escena suelta"><img class="foto" src="img/acc/'+l.k[0]+'.webp" alt="" loading="lazy"></div>';else
  if(l.t==='c'||l.nuevo)esc1='<div class="escena"><img class="foto" src="'+esc(foto(l))+'" alt="" loading="lazy"></div>';
  else if(l.t==='e')esc1='<div class="escena real"><img class="foto" data-foto="'+l.i+'" src="'+esc(foto(l))+'" alt="" loading="lazy"></div>';
  else esc1='<div class="escena">'+libro(l)+'</div>';
  var s=!l.s?'<span class="sello">Agotado</span>':l.r?'<span class="sello">Oferta</span>':'';
  var col={romantasy:'#7fae98',romance:'#bf789b',historica:'#1f4a86'}[l.k]||'#999';
  return '<li class="tarjeta'+(l.s?'':' agotado')+(doble(l)?' doble':'')+'" style="--c:'+col+'" data-i="'+l.i+'">'+esc1+s+'<div class="repisa"></div><div class="info"><h3><button type="button" data-ver="'+l.i+'">'+esc(corto(l))+'</button></h3><ul class="pistas">'+l.h.slice(0,3).map(function(h){return '<li>'+esc(h)+'</li>'}).join('')+'</ul><p class="precio">'+precio(l)+'</p></div></li>';
}
/* paquetes ilustrados de Patito Lector: cada libro muestra uno de los que van con su género */
var PAQUETES={romance:['rosa','celeste','coral'],romantasy:['verde','celeste','rosa'],fantasia:['verde','celeste'],misterio:['gris','kraft','verde'],historica:['coral','kraft','celeste'],cozy:['kraft','coral'],romcom:['celeste','rosa'],gotico:['gris'],dark:['gris'],vintage:['kraft','coral'],ingles:['celeste','rosa']};
var MEDIDA={kraft:[728,900],rosa:[725,900],coral:[690,900],celeste:[689,900],gris:[732,900],verde:[715,900]};
var turno={};
LIBROS.forEach(function(l){var c=PAQUETES[l.k];if(l.t!=='l'||!c)return;if(/navid/i.test(l.n+l.h.join(' '))){l.paq='verde';l.paq2=c[0];return}var n=turno[l.k]=(turno[l.k]||0)+1;l.paq=c[(n-1)%c.length];l.paq2=c[n%c.length]});
function paquete(k,x){return '<img class="paquete'+(x||'')+'" src="img/paquetes/'+k+'.webp" width="'+MEDIDA[k][0]+'" height="'+MEDIDA[k][1]+'" alt="" loading="lazy" draggable="false">'}
function deFoto(l){return l.nuevo||l.i===3620||!l.paq}
function imagen(l){return deFoto(l)?'<img class="real" data-foto="'+l.i+'" src="'+esc(foto(l))+'" alt="" loading="lazy" draggable="false">':(doble(l)?paquete(l.paq2,' atras'):'')+paquete(l.paq)}
function regalo(l){
  var f=l.f&&l.f.replace(/^["«“]|["»”]$/g,'');
  return '<li class="tarjeta regalo'+(l.s?'':' agotado')+(doble(l)?' doble':'')+'" data-i="'+l.i+'"><div class="paq">'+imagen(l)
    +(!l.s?'<span class="sello">Agotado</span>':l.r?'<span class="sello">Oferta</span>':'')+'</div>'
    +'<div class="carta"><h3><button type="button" data-ver="'+l.i+'">'+esc(corto(l))+'</button></h3><ul class="pistas">'+l.h.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>'
    +(f?'<blockquote>«'+esc(f)+'»</blockquote>':'')+(l.o?'<p class="aviso">'+esc(l.o)+'</p>':'')+'<div class="pie"><p class="precio">'+precio(l)+'</p>'+comprar(l)+'</div></div></li>';
}
function comprar(l){return window.CARRITO?CARRITO.boton(l):''}
/* miniatura para el carrito */
function mini(l){return l.t==='l'?imagen(l):l.t==='a'?'<img src="img/acc/'+l.k[0]+'.webp" alt="">':l.t==='e'?'<img src="img/tapas/'+l.k+'.webp" alt="">':'<img src="'+esc(foto(l))+'" alt="">'}

/* carrusel de la portada */
function dato(id){
  if(id==='e'||id==='c'){var f=form(id),n=totalF(id);return{id:id,n:id==='c'?'Cajitas literarias':'E-books',f:f.f,b:'Ver '+(id==='c'?cuantos(n,'cajita','cajitas'):cuantos(n,'e-book','e-books')),v:n,img:id==='c'?'img/acc/j_3538.webp':'img/tapas/ebook.webp'}}
  var c=cat(id),t=total(id);return{id:id,n:c.n,f:c.f,b:'Ver '+cuantos(t,'libro sorpresa','libros sorpresa'),v:t,img:'img/tapas/'+id+'.webp'};
}
function datosPortada(){return CATS.map(function(c){return c.id}).concat('e','c').filter(CARRUSEL.tiene).map(dato).filter(function(d){return d.v})}
function pintarPortada(){
  if(portada)CARRUSEL.poner(datosPortada());
}
var portada=null;
function centrar(d){portada=d;$('cl-nombre').textContent=d.n;$('cl-frase').textContent=d.f;$('cl-ver').textContent=d.b}
function verPortada(d){d=d&&d.id?d:portada;if(d.id==='e'||d.id==='c')elegir(d.id,'',true);else elegir('l',d.id,true)}
$('cl-ver').addEventListener('click',function(){verPortada()});

/* sonidos, apagados hasta que alguien los enciende */
var ctx=null,suena=false;
function sonar(q){
  if(!suena||!ctx)return;var t=ctx.currentTime,o=ctx.createOscillator(),v=ctx.createGain();o.connect(v);v.connect(ctx.destination);
  var d={tic:['square',1500,900,.02,.035],toc:['sine',220,120,.09,.12],plop:['sine',520,130,.2,.22],hoja:['triangle',700,1200,.05,.12],cuac:['sawtooth',480,300,.07,.16]}[q];
  o.type=d[0];o.frequency.setValueAtTime(d[1],t);o.frequency.exponentialRampToValueAtTime(d[2],t+d[4]);v.gain.setValueAtTime(d[3],t);v.gain.exponentialRampToValueAtTime(.0001,t+d[4]);o.start(t);o.stop(t+d[4]);
}
$('sonido').addEventListener('click',function(){suena=!suena;if(suena){ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();ctx.resume()}this.setAttribute('aria-pressed',suena);this.textContent=suena?'Sonido encendido':'Encender sonido';sonar('cuac')});

/* de entrada, seis categorías; el resto se despliega */
var abiertas=false;
function pintarFiltros(){
  $('pildoras').classList.toggle('abiertas',abiertas);
  $('pildoras').innerHTML='<button type="button" data-cat="" aria-pressed="'+!est.c+'" class="todas">Todas</button>'+CATS.map(function(c,i){var n=total(c.id);return n?'<button type="button"'+(i<6?'':' class="extra"')+' data-cat="'+c.id+'" aria-pressed="'+(est.c===c.id)+'" style="--c:'+(REGALO[c.id]||c.c)+'"><i>'+icono(c)+'</i>'+c.n+' <small>'+n+'</small></button>':''}).join('')+'<button type="button" class="todas" id="mas-cats" aria-expanded="'+abiertas+'">'+(abiertas?'Menos categorías':'Más categorías')+'</button>';
}
function marcar(){
  document.querySelectorAll('#pildoras [data-cat]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.cat===est.c)});
}

/* grilla con reacomodo animado */
var PAGINA=8,tope=PAGINA;
function pintar(mas){
  var g=$('grilla'), r=filtrar(est), antes={}, alto=innerHeight;
  if(!quieto)g.querySelectorAll('.tarjeta').forEach(function(t){var b=t.getBoundingClientRect();if(b.bottom>-300&&b.top<alto+300)antes[t.dataset.i]=b});
  if(!mas)tope=PAGINA;var ver=est.f==='l'?r.slice(0,tope):r;
  g.innerHTML=ver.map(tarjeta).join('');$('mas').hidden=ver.length>=r.length;$('mas').textContent='Ver '+cuantos(Math.min(PAGINA,r.length-ver.length),'libro más','libros más');g.classList.toggle('regalos',est.f==='l');
  var c=est.c&&cat(est.c), f=form(est.f);
  $('titulo-cat').textContent=est.f==='l'&&c?c.n:f.t;
  $('nota-cat').textContent=f.nota;
  $('conteo').textContent=(ver.length<r.length?'Mostrando '+ver.length+' de ':'')+(est.f==='c'?cuantos(r.length,'cajita','cajitas'):est.f==='a'?cuantos(r.length,'accesorio','accesorios'):cuantos(r.length,est.f==='e'?'e-book':'libro',est.f==='e'?'e-books':'libros'))+(est.q?' con «'+est.q.trim()+'»':'');
  $('vacio').hidden=r.length>0;
  marcar();
  if(!quieto&&g.animate){var n=0;[].slice.call(g.children,0,30).forEach(function(t){
    var b=t.getBoundingClientRect(),a=antes[t.dataset.i];
    if(b.top>alto+100)return;
    if(a){if(Math.abs(a.left-b.left)+Math.abs(a.top-b.top)>2)t.animate([{transform:'translate('+(a.left-b.left)+'px,'+(a.top-b.top)+'px)'},{transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.9,.3,1)'})}
    else t.animate([{transform:'translateY(26px)',opacity:0},{transform:'none',opacity:1}],{duration:360,delay:Math.min(n++*22,260),easing:'cubic-bezier(.2,.9,.3,1)',fill:'backwards'});
  })}
}
/* f: l libros, e e-books, a accesorios, c cajitas. ir: viene desde otra vista */
function elegir(f,c,ir){
  if(f!=='l')return VISTAS.ver({e:'ebooks',a:'accesorios',c:'cajitas'}[f]);
  est.c=c;est.q='';$('buscar').value='';pintar();
  var hash=c?'#ver='+c:'#libros';
  if(ir)VISTAS.ver('libros',hash);else{VISTAS.anotar(hash,true);if($('grilla').getBoundingClientRect().top<0)scrollTo({top:0,behavior:'instant'})}
  centrarPildora();
}
function centrarPildora(){
  var p=document.querySelector('#pildoras [aria-pressed=true]'),caja=$('pildoras');
  if(p&&caja.clientWidth)caja.scrollTo({left:p.offsetLeft-caja.clientWidth/2+p.offsetWidth/2,behavior:quieto?'auto':'smooth'});
}
/* para las vistas: deja puesta una categoría sin moverse; falso si no existe */
function filtrarPor(c){if(c&&!cat(c))return false;if(c===est.c)return true;est.c=c;est.q='';$('buscar').value='';pintar();requestAnimationFrame(centrarPildora);return true}

/* ficha */
var ficha=$('ficha');
function abrir(i){
  var l=LIBROS.filter(function(x){return x.i===i})[0];if(!l)return;
  var cs=l.t==='l'?CATS.filter(function(c){return c.r(l)}):[];
  $('ficha-cuerpo').innerHTML='<button class="cerrar" type="button" data-cerrar aria-label="Cerrar">×</button><div class="ficha"><div class="ficha-foto"'+(l.t==='c'||l.t==='a'||l.nuevo||l.i===3620?'':' style="background-image:url(img/amb/'+l.i+'.webp)"')+'><img src="'+esc(foto(l))+'" alt="Foto de '+esc(l.n)+' en la tienda"></div><div class="ficha-texto"><h2 id="ficha-nombre">'+esc(l.t==='l'?corto(l):l.n)+'</h2>'
  +'<ul class="pistas">'+l.h.map(function(h){return '<li>'+esc(h)+'</li>'}).join('')+'</ul>'
  +(l.f?'<blockquote>«'+esc(l.f)+'»</blockquote>':'')
  +(l.o?'<p class="nota">'+esc(l.o)+'</p>':'')
  +(cs.length?'<div class="etiquetas" role="group" aria-label="Ver más de esta categoría">'+cs.map(function(c){return '<button type="button" class="enlace" data-cat="'+c.id+'">'+c.n+'</button>'}).join('')+'</div>':'')
  +'<p class="precio">'+precio(l)+(!l.s?'<small>Agotado</small>':l.q?'<small>'+(l.q===1?'Queda 1':'Quedan '+l.q)+'</small>':'')+'</p>'
  +'<div class="acciones">'+CARRITO.enFicha(l)+(l.s?'<a href="'+TIENDA+'/product/'+l.u+'/" target="_blank" rel="noopener">Ver en la tienda</a>':'')+'</div>'+((l.t==='l'||l.t==='e')&&l.s?COMBINA.enFicha(l):'')+'</div></div>';
  CARRITO.marcar();if(!ficha.open)ficha.showModal();
  ficha.scrollTop=0;
}
ficha.addEventListener('click',function(e){if(e.target===ficha)ficha.close()});

/* máquina */
function pintarMaquina(){$('maq-cat').innerHTML='<option value="">cualquier categoría</option>'+CATS.filter(function(c){return total(c.id)}).map(function(c){return '<option value="'+c.id+'">'+c.n+'</option>'}).join('')}
/* eventos */
document.addEventListener('click',function(e){
  var t=e.target.closest('[data-ver],[data-cat],[data-formato],[data-cerrar]');if(!t)return;
  if(t.dataset.ver)return abrir(+t.dataset.ver);
  if('cerrar' in t.dataset)return ficha.close();
  if(ficha.open)ficha.close();
  var fuera=!t.closest('.catalogo');
  if(t.dataset.formato)return elegir(t.dataset.formato,'',fuera);
  elegir('l',t.dataset.cat,fuera);
});
var esp;$('buscar').addEventListener('input',function(){clearTimeout(esp);esp=setTimeout(function(){est.q=$('buscar').value;pintar()},140)});
$('disponibles').addEventListener('change',function(){est.d=this.checked;pintarPortada();pintarFiltros();pintar()});
$('orden').addEventListener('change',function(){est.o=this.value;pintar()});
$('mas').addEventListener('click',function(){var n=tope;tope+=PAGINA;pintar(true);var b=$('grilla').children[n];if(b)b.querySelector('button').focus({preventScroll:true})});
$('pildoras').addEventListener('click',function(e){if(!e.target.closest('#mas-cats'))return;abiertas=!abiertas;pintarFiltros();$('mas-cats').focus({preventScroll:true})});
$('ver-filtros').addEventListener('click',function(){var v=$('mas-filtros').hidden;$('mas-filtros').hidden=!v;this.setAttribute('aria-expanded',v)});
$('limpiar').addEventListener('click',function(){elegir('l','',false)});

function todo(){pintarPortada();pintarFiltros();pintar();pintarMaquina()}
window.PATITO={filtrar:filtrarPor,icono:function(id){var c=cat(id);return '<u style="--c:'+(REGALO[id]||c.c)+'">'+icono(c)+'</u>'},libros:function(){return LIBROS},esDe:function(id,l){return !id||cat(id).r(l)},corto:corto,esc:esc,pesos:pesos,precio:precio,comprar:comprar,mini:mini,foto:foto,recorte:function(l){var f=l.t==='c'?'img/acc/j_'+l.i+'.webp':'img/acc/'+l.k[0]+'.webp';return window.IMG&&IMG[f]||f},renovar:function(){pintar(true);window.MATCH&&MATCH.renovar()},libro:libro,sonar:sonar,paquete:imagen,variar:variar};
if(window.VIVO)try{alDia(VIVO.ps,VIVO.vs)}catch(e){}
todo();CARRUSEL.iniciar({datos:datosPortada(),centrar:centrar,tocar:verPortada});

/* Dentro de patitolector.cl: precios, stock y libros nuevos en vivo */
function limpio(s){var d=new DOMParser().parseFromString(s,'text/html');return d.body.textContent.trim()}
function tapaDe(n,c){n=llano(n);var t=[['romantasy','romantasy'],['thriller','misterio'],['gotico','gotico'],['cozy','cozy'],['dark','dark'],['comedia','romcom'],['historica','historica'],['vintage','vintage'],['ingles','ingles'],['fantasia','fantasia'],['romance','romance']].filter(function(x){return n.indexOf(x[0])>-1})[0];return t?t[1]:c.indexOf('Fantasía')>-1?'fantasia':c.indexOf('Misterio')>-1?'misterio':'romance'}
/* «Tamaño: Mediana, Color: Rosa» → «Mediana · Rosa» */
function opcionDe(s){return limpio(s).split(/, (?=[^,:]+: )/).map(function(x){return x.slice(x.indexOf(':')+1).replace(/[^\p{L}\p{N}_\s+,&()\/.-]/gu,'').replace(/\s+/g,' ').trim()}).join(' · ')}
function alDia(ps,vs){
    var cabe=function(p){return p.is_in_stock&&p.is_purchasable?Math.min(p.add_to_cart.maximum,10):0};
    ps.forEach(function(p){STOCK[p.id]=cabe(p)});
    /* opciones tal como están hoy en la tienda: nuevas, cambiadas o borradas */
    if(vs.length){var nom={},ops={};Object.keys(OPCIONES).forEach(function(i){OPCIONES[i].forEach(function(o){nom[o.i]=o.n});delete OPCIONES[i]});
      vs.forEach(function(v){(ops[v.parent]=ops[v.parent]||[]).push({i:v.id,n:v.variation?opcionDe(v.variation):nom[v.id]||'Otra opción',p:+v.prices.price,m:cabe(v)})});
      Object.keys(ops).forEach(function(i){OPCIONES[i]=ops[i].sort(function(a,b){return a.p-b.p})})}
    var por={},ya={};ps.forEach(function(p){por[p.id]=p});
    LIBROS=LIBROS.filter(function(l){ya[l.i]=1;var p=por[l.i];if(!p)return false;var a=+p.prices.price,b=+p.prices.regular_price;l.p=a;l.r=b>a?b:0;l.s=p.is_in_stock?1:0;l.q=p.low_stock_remaining||0;var v=OPCIONES[l.i]||[];l.d=v.some(function(o){return o.p!==v[0].p})?1:0;return true});
    ps.forEach(function(p){if(ya[p.id])return;var c=p.categories.map(function(x){return limpio(x.name)});if(c.indexOf('Libro')<0)return;var n=limpio(p.name).replace(/\s*\(\d+\)$/,''),a=+p.prices.price,b=+p.prices.regular_price;
      LIBROS.push({i:p.id,t:'l',n:n,k:tapaDe(n,c),p:a,r:b>a?b:0,d:0,s:p.is_in_stock?1:0,q:p.low_stock_remaining||0,c:c,u:p.permalink.replace(/\/$/,'').split('/').pop(),h:[],f:'',o:'',nuevo:p.images[0]&&p.images[0].src||'img/logo.webp'})});
    $('aviso').textContent='Precios y disponibilidad en línea con la tienda.';
}
function pedir(u){return fetch(location.origin+u).then(function(r){if(!r.ok)throw r.status;return r})}
/* directo a la tienda, por si el plugin no puede responder */
function deLaTienda(){
  var base='/wp-json/wc/store/v1/products?per_page=100&page=';
  function pag(n){return pedir(base+n).then(function(r){var t=+r.headers.get('X-WP-TotalPages')||1;return r.json().then(function(j){return n<t?pag(n+1).then(function(m){return j.concat(m)}):j})})}
  return Promise.all([pag(1),pedir('/wp-json/wc/store/v1/products?type=variation&per_page=100').then(function(r){return r.json()})]).then(function(t){return{ps:t[0],vs:t[1]}});
}
function enVivo(){
  /* lo que ya vino en la página basta si está al día */
  var v=window.VIVO;if(v&&v.fresco&&Math.abs(Date.now()/1000-v.t)<900)return;
  pedir('/citas/datos').then(function(r){return r.json()}).then(function(d){if(!d.ps||!d.ps.length)throw 0;return d}).catch(deLaTienda).then(function(d){
    if(v&&JSON.stringify([v.ps,v.vs])===JSON.stringify([d.ps,d.vs]))return;
    alDia(d.ps,d.vs);todo();window.MAQUINA&&MAQUINA.llenar();window.MATCH&&MATCH.renovar();window.STAND&&STAND.renovar();window.CARRITO&&CARRITO.renovar();window.EBOOKS&&EBOOKS.renovar();window.GUIA&&GUIA.renovar();
  }).catch(function(){});
}
if(/(^|\.)patitolector\.cl$/.test(location.hostname))enVivo();
})();

/* así llega tu cita: fotos reales para deslizar */
(function(){
  var $=function(id){return document.getElementById(id)},p=$('reales'),n=p.children.length,t=0;
  function cual(){var m=p.scrollLeft+p.clientWidth/2,j=0,d=1e9;for(var i=0;i<n;i++){var x=Math.abs(p.children[i].offsetLeft+p.children[i].offsetWidth/2-m);if(x<d){d=x;j=i}}return j}
  function marcar(){t=0;var c=cual();for(var i=0;i<n;i++)p.children[i].classList.toggle('centro',i===c);$('reales-n').textContent=(c+1)+' de '+n}
  function ir(i){var e=p.children[(i+n)%n];p.scrollTo({left:e.offsetLeft+e.offsetWidth/2-p.clientWidth/2,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
  p.addEventListener('scroll',function(){if(!t)t=requestAnimationFrame(marcar)},{passive:true});
  p.addEventListener('click',function(e){var l=e.target.closest('li');if(l)ir([].indexOf.call(p.children,l))});
  $('real-antes').addEventListener('click',function(){ir(cual()-1)});$('real-sigue').addEventListener('click',function(){ir(cual()+1)});
  /* parte en la tercera, la primera vez que se ve */
  var lista=false;function partir(){if(lista||!p.clientWidth)return;lista=true;var e=p.children[2];p.scrollLeft=e.offsetLeft+e.offsetWidth/2-p.clientWidth/2;marcar()}
  partir();addEventListener('resize',partir);
})();
