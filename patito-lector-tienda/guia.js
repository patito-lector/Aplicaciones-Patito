/* La guía: una pregunta a la vez, cada una con su dirección (#guia=libros), hasta llegar al lugar justo del sitio */
(function(){
'use strict';
var P=window.PATITO,$=function(id){return document.getElementById(id)},caja=$('guia-caja'),hayApp=!!$('app'),juego=$('ir-tiendita')&&$('ir-tiendita').href;
function ima(f,x){return '<img src="'+f+'" alt=""'+(x?' class="'+x+'"':'')+'>'}
function pat(k){return ima('img/patitos/'+k+'.webp')}
var MAQ='<svg viewBox="0 0 60 80" aria-hidden="true"><circle cx="30" cy="26" r="23" fill="#e2f2f8" stroke="#a7d7e5" stroke-width="4"/><path d="M14 48h32l6 28H8z" fill="#d28faf"/><circle cx="30" cy="61" r="6" fill="#fff8ea"/></svg>';
var CEL='<svg class="cel" viewBox="0 0 24 24" aria-hidden="true"><rect x="5.5" y="1.5" width="13" height="21" rx="2.6"/><path d="M12 6.500v8M8.700 11.400l3.300 3.300 3.300-3.300M9 18.500h6"/></svg>';
function de(t){return P.libros().filter(function(l){return l.t===t&&l.s})}
function texto(l){return [l.n,l.h.join(' ')].join(' ').toLowerCase()}
/* una categoría de libros: desaparece sola si no queda ninguno */
function cat(id,t){var n=de('l').filter(function(l){return P.esDe(id,l)}).length;return n?{t:t,s:n===1?'1 libro sorpresa':n+' libros sorpresa',i:P.icono(id),a:'#ver='+id}:null}
function producto(l){return l&&l.s?{t:P.corto(l),s:l.h[0]||'',p:P.precio(l),i:l.t==='c'?ima(P.recorte(l)):ima(P.foto(l),'llena'),ver:l.i}:null}
function caja1(i,t,s){var l=de('c').filter(function(x){return x.i===i})[0];return l?{t:t,s:s,p:P.precio(l),i:ima(P.recorte(l)),ver:i}:null}
function ebooks(r){return de('e').filter(function(l){return r.test(texto(l))}).map(producto)}
var AMOR=/romance|amor|enamor|lovers/,SUSTO=/terror|gótic|misterio|locura|atormentad/,MAGIA=/magia|fantástic|aventura/,CALMA=/cozy|cálida|amistad|feminis/;
function grupo(k,t,s,i,r){return ebooks(r).length?{t:t,s:s,i:pat(i),a:'#guia='+k}:null}
function jugando(){return [
  {t:'La máquina',s:'Gira la manivela y que decida la suerte',i:MAQ,a:'#maquina',con:1},
  {t:'Match o paso',s:'Mira las citas de a una y quédate con las que te tincan',i:ima('img/paquetes/verde.webp'),a:'#match',con:1},
  {t:'Más preguntas',s:'Cuatro preguntas y Patito te propone tres citas',i:ima('img/patito.webp'),test:1}]}
function enlaceApp(q){var a=document.querySelector(q);return a?a.href:''}
/* q: pregunta, v: a cuál se vuelve, o: respuestas, m: otra salida al pie */
var PASO={
 '':{q:'¿Qué buscas hoy?',v:'inicio',o:function(){return [
  {t:'Un libro sorpresa',s:'Conoces las pistas, no el título',i:ima('img/paquetes/rosa.webp'),a:'#guia=libros'},
  {t:'Un e-book sorpresa',s:'Para tu Kindle, tablet o celular',i:pat('ebook'),a:'#guia=ebooks'},
  {t:'Una caja literaria',s:'Un regalo ya armado, para ti o para alguien',i:ima('img/acc/j_3538.webp'),a:'#guia=cajas'},
  hayApp&&{t:'La app de lecturas',s:'Anota tus libros y tu reto del año, gratis',i:ima('img/icono.png','redonda'),a:'#guia=app'},
  juego&&{t:'Un juego para calmar la mente',s:'La tiendita de Patito, gratis',i:ima('img/tiendita.webp','redonda'),a:'#guia=juego'}]},m:['Busco accesorios de lectura','#accesorios']},
 libros:{q:'¿Qué tienes ganas de leer?',o:function(){return [
  {t:'Una de amor',s:'Tierna, divertida o prohibida',i:pat('romance'),a:'#guia=amor'},
  {t:'Algo con magia',s:'Reinos, hadas y fantasmas',i:pat('fantasia'),a:'#guia=magia'},
  {t:'Un buen misterio',s:'Para no soltarlo hasta el final',i:pat('misterio'),a:'#guia=misterio'},
  {t:'Algo acogedor',s:'Mantita y cero apuro',i:pat('cozy'),a:'#guia=acogedor'},
  {t:'Un viaje al pasado',s:'Historias de otros tiempos',i:pat('historica'),a:'#guia=epoca'},
  {t:'Algo emocionante',s:'De las que se quedan contigo',i:pat('vintage'),a:'#guia=emocion'},
  {t:'No lo sé todavía',s:'Patito te ayuda a elegir',i:ima('img/patito.webp'),a:'#guia=duda'}]},m:['Ver todos los libros','#libros']},
 amor:{q:'¿Cómo te gusta el amor?',v:'libros',o:function(){return [cat('romance','Para suspirar'),cat('romcom','Que me haga reír'),cat('enemies','Que primero se odien'),cat('lgbt','Chica x chica o chico x chico'),cat('dark','Oscuro y prohibido')]},d:1},
 magia:{q:'¿Qué tipo de magia?',v:'libros',o:function(){return [cat('fantasia','Reinos, hadas y dragones'),cat('sobrenatural','Brujas, fantasmas y vampiros'),cat('gotico','Mansiones y rosas negras')]},d:1},
 misterio:{q:'¿Cuánto susto quieres?',v:'libros',o:function(){return [cat('cozy','Poquito, con olor a galletitas'),cat('misterio','Suspenso hasta el final'),cat('gotico','Harto, con mansión y todo')]},d:1},
 acogedor:{q:'¿Cómo es tu tarde perfecta?',v:'libros',o:function(){return [cat('domingo','Con mantita, como un domingo'),cat('cozy','En un pueblito con olor a canela'),cat('romcom','Con hartas risas')]},d:1},
 epoca:{q:'¿Cómo viajamos en el tiempo?',v:'libros',o:function(){return [cat('historica','Con una novela histórica'),cat('vintage','Con un libro de librería antigua')]},d:1},
 emocion:{q:'¿Qué te mueve?',v:'libros',o:function(){return [cat('drama','Llorar bonito'),cat('feminismo','Mujeres fuertes')]},d:1},
 duda:{q:'Elijamos jugando',v:'libros',o:jugando},
 ebooks:{q:'¿Qué historia te llama?',o:function(){return [
  grupo('eamor','De amor','Imposible, de época o de a poco','romance',AMOR),grupo('esusto','De terror o misterio','Clásicos para leer con la luz prendida','gotico',SUSTO),
  grupo('emagia','De magia y aventura','Mundos donde todo parece posible','fantasia',MAGIA),grupo('ecalma','Cálida o inspiradora','Amistad, campo y grandes ideas','cozy',CALMA)]},m:['Ver todos los e-books','#ebooks']},
 eamor:{q:'E-books de amor',v:'ebooks',o:function(){return ebooks(AMOR)},m:['Ver todos los e-books','#ebooks']},
 esusto:{q:'E-books de terror y misterio',v:'ebooks',o:function(){return ebooks(SUSTO)},m:['Ver todos los e-books','#ebooks']},
 emagia:{q:'E-books de magia y aventura',v:'ebooks',o:function(){return ebooks(MAGIA)},m:['Ver todos los e-books','#ebooks']},
 ecalma:{q:'E-books cálidos e inspiradores',v:'ebooks',o:function(){return ebooks(CALMA)},m:['Ver todos los e-books','#ebooks']},
 cajas:{q:'¿Cómo te gustaría tu caja?',o:function(){return [caja1(2021,'Totalmente sorpresa','Accesorios literarios que no te esperas'),caja1(2123,'Para quien lee en Kindle','Sorpresas para tu rincón digital'),
  cajasPatito().length?{t:'De Patito, con regalitos',s:'Ves la foto antes de elegir',i:ima('img/acc/j_3560.webp'),a:'#guia=patito'}:null]},n:'Las cajitas sorpresa llevan envío gratis a todo Chile.',m:['Ver todas las cajitas','#cajitas']},
 patito:{q:'¿Cuál te llevas?',v:'cajas',o:cajasPatito,m:['Ver todas las cajitas','#cajitas']},
 juego:{q:'La tiendita de Patito',n:'Ordenas libros, atiendes a tus vecinos y envuelves citas a ciegas, sin apuro. Es gratis.',o:function(){return juego?[
  {t:'Jugar ahora',s:'Se abre aquí mismo, en tu navegador',i:ima('img/tiendita.webp','redonda'),f:juego},
  {t:'Descargarla en mi celular',s:'Cuando se abra, toca «Instalar en mi celular»',i:CEL,f:juego}]:[]}},
 app:{q:'La app de lecturas',o:function(){return hayApp?[
  {t:'Descargarla en mi celular',s:'Te guía paso a paso, en iPhone y en Android',i:CEL,f:enlaceApp('#app .boton')},
  {t:'Usarla sin descargar',s:'Se abre aquí mismo, en tu navegador',i:ima('img/icono.png','redonda'),f:enlaceApp('#app .app-nota a')},
  {t:'Primero quiero conocerla',s:'Mira qué trae',i:ima('img/app/inicio.webp','pantalla'),a:'#app'}]:[]},n:'Anotas tus libros, tus reseñas y tu reto del año. Es gratis.'}
};
function cajasPatito(){return de('c').filter(function(l){return l.i!==2021&&l.i!==2123}).map(producto)}
function fila(x){
  var d='<i>'+x.i+'</i><span><b>'+P.esc(x.t)+'</b>'+(x.s?'<small>'+P.esc(x.s)+'</small>':'')+(x.p?'<em>'+x.p+'</em>':'')+'</span>';
  if(x.ver)return '<li><button type="button" data-ver="'+x.ver+'">'+d+'</button></li>';
  if(x.test)return '<li><button type="button" data-test>'+d+'</button></li>';
  return '<li><a href="'+(x.f?P.esc(x.f)+'" target="_blank" rel="noopener':x.a+(x.con?'" data-con="':''))+'">'+d+'</a></li>';
}
function pintar(k){
  var p=PASO[k],o=p.o().filter(Boolean);
  if(p.d)o.push({t:'No me decido',s:'Patito te ayuda a elegir',i:ima('img/patito.webp'),a:'#guia=duda'});
  caja.innerHTML='<p class="g-volver"><a href="'+(p.v==='inicio'?'#inicio':'#guia'+(p.v?'='+p.v:''))+'">‹ Volver</a></p><h2 id="guia-titulo" tabindex="-1">'+p.q+'</h2>'+(p.n?'<p class="g-nota">'+p.n+'</p>':'')
    +'<ul class="g-ops'+(o.length>5?' muchas':'')+'">'+o.map(fila).join('')+'</ul>'+(p.m?'<p class="g-otra"><a href="'+p.m[1]+'">'+p.m[0]+'</a></p>':'');
  caja.classList.remove('entra');void caja.offsetWidth;caja.classList.add('entra');
}
/* los juegos parten con la categoría que se estaba mirando */
document.addEventListener('click',function(e){
  var a=e.target.closest('[data-con]');if(!a)return;
  var m=/^#ver=(\w+)$/.exec(location.hash),s=$(a.hash==='#match'?'match-cat':'maq-cat'),c=m?m[1]:'';
  if(s.value===c||![].some.call(s.options,function(o){return o.value===c}))return;
  s.value=c;s.dispatchEvent(new Event('change'));
},true);
var en=null;
window.GUIA={
  paso:function(h){var m=/^guia(?:=(\w+))?$/.exec(h);return m?(PASO.hasOwnProperty(m[1]||'')?m[1]||'':''):null},
  ver:function(k){en=k;pintar(k)},
  renovar:function(){if(en!==null)pintar(en)}
};
})();
