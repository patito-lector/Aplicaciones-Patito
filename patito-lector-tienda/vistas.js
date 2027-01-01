/* Vistas: el sitio se recorre por espacios (inicio, libros, e-books, accesorios, jugar) en vez de una sola página larga */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)},P=window.PATITO;
/* cada dirección: qué vista muestra y qué botón del menú enciende */
var RUTA={inicio:['inicio','inicio'],guia:['guia','inicio'],libros:['libros','libros'],ebooks:['ebooks','ebooks'],accesorios:['accesorios','accesorios'],stand:['accesorios','accesorios'],cajitas:['accesorios','accesorios'],jugar:['jugar','jugar'],match:['match','jugar'],maquina:['maquina','jugar'],preguntas:['inicio','inicio'],app:['inicio','inicio']};
/* partes de Inicio a las que se baja; la app puede no estar */
var ANCLA={preguntas:'titulo-preg',app:'titulo-app'};
var TITULO={inicio:'inicio',guia:'guia-titulo',libros:'titulo-cat',ebooks:'eb-titulo',accesorios:'titulo-stand',jugar:'titulo-jugar',match:'titulo-match',maquina:'titulo-maq'};
var partes=[].slice.call(document.querySelectorAll('main>[data-en]')),vista='',alto={};
function saltar(y){scrollTo({top:y,behavior:'instant'})}
function mostrar(ruta,y){
  var r=RUTA[ruta],nueva=r[0]!==vista;
  if(nueva){
    if(vista)alto[vista]=scrollY;
    vista=r[0];
    partes.forEach(function(s){s.toggleAttribute('data-escondida',s.dataset.en.split(' ').indexOf(vista)<0)});
    document.body.dataset.vista=vista;
    dispatchEvent(new Event('resize')); /* lo que estaba escondido vuelve a medirse */
  }
  document.querySelectorAll('.barra nav a,.tabs a').forEach(function(a){
    var h=a.hash.slice(1);if(ANCLA[ruta]?h===ruta||h==='inicio':h===r[1])a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  if(ruta==='cajitas')STAND.ir('cajitas');else if(ruta==='accesorios'&&STAND.en()==='cajitas')STAND.ir('fundas');
  if(ANCLA[ruta]&&y===undefined)$(ruta).scrollIntoView({behavior:nueva?'instant':'smooth'});
  else{saltar(y||0);if(y)requestAnimationFrame(function(){saltar(y)})}
}
function anotar(hash,reemplazar){try{history[reemplazar?'replaceState':'pushState'](null,'',hash)}catch(e){}}
/* ir a una vista desde un botón o enlace */
function ver(ruta,hash){
  hash=hash||(ruta==='inicio'?location.pathname+location.search:'#'+ruta);
  if(location.hash!==(hash.charAt(0)==='#'?hash:''))anotar(hash);
  mostrar(ruta);
  var t=$(ANCLA[ruta]||TITULO[vista]);if(t){if(!t.hasAttribute('tabindex'))t.tabIndex=-1;t.focus({preventScroll:true})}
}
/* abrir según la dirección: al entrar y con los botones atrás y adelante */
function leer(volver){
  var h=location.hash.slice(1),m=/^ver=(\w+)$/.exec(h),y;
  if(m&&/^[eac]$/.test(m[1]))h={e:'ebooks',a:'accesorios',c:'cajitas'}[m[1]];
  else if(m)h=P.filtrar(m[1])?'libros':'inicio';
  else if(h==='libros'&&volver)P.filtrar('');
  var g=GUIA.paso(h);if(g!==null){GUIA.ver(g);h='guia'}
  if(!RUTA[h]||(ANCLA[h]&&!$(h)))h='inicio';
  if(volver&&h!=='guia')y=alto[RUTA[h][0]];
  mostrar(h,y);
}
document.addEventListener('click',function(e){
  var a=e.target.closest('a[href^="#"]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;
  var h=a.hash.slice(1),g=GUIA.paso(h),m=/^ver=(\w+)$/.exec(h);
  if(g!==null){e.preventDefault();GUIA.ver(g);return ver('guia','#'+h)}
  if(m&&P.filtrar(m[1])){e.preventDefault();return ver('libros','#'+h)}
  if(!RUTA[h])return;
  e.preventDefault();if(h==='libros'&&vista!=='libros')P.filtrar('');ver(h);
});
if('scrollRestoration' in history)history.scrollRestoration='manual';
addEventListener('popstate',function(){document.querySelectorAll('dialog[open]').forEach(function(d){d.close()});leer(true)});
/* patitos felices: seis mensajes a la vista y el resto de a ocho */
$('fel-mas').addEventListener('click',function(){
  var r=document.querySelectorAll('#fel-lista [hidden]'),n=[].slice.call(r,0,8);
  n.forEach(function(l){l.hidden=false});this.hidden=r.length<=8;n[0].tabIndex=-1;n[0].focus({preventScroll:true});
});
window.VISTAS={ver:ver,anotar:anotar};
leer();
/* al cargar, el navegador salta solo al ancla: se vuelve al comienzo de la vista */
addEventListener('load',function(){if(location.hash)requestAnimationFrame(function(){leer()})});
})();
