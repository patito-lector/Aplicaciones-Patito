/* Encuentra tu cita ideal: cuatro preguntas y tres citas, según las categorías y pistas reales de cada libro */
(function(){
'use strict';
var P=window.PATITO,$=function(id){return document.getElementById(id)},d=$('test'),caja=$('test-caja'),paso=0,resp=[];
function tx(l){return [l.n,l.h.join(' '),l.f].join(' ').toLowerCase()}
function en(){var a=[].slice.call(arguments);return function(l){return a.some(function(c){return l.c.indexOf(c)>-1})}}
function dice(r){return function(l){return r.test(tx(l))}}
function o(){var a=[].slice.call(arguments);return function(l){return a.some(function(f){return f(l)})}}
function gotico(l){return l.k==='gotico'}
var FUERTE=o(en('Dark Romance','Erótico','BDSM'),dice(/spicy|tortura|abuso/)),SOMBRA=o(gotico,dice(/oscur|terror|horror|holocausto|guerra|crimin|asesin|prisión|retorcid|cadáver|muertes/));
/* t: respuesta, r: regla sobre el libro, p: puntos, m: motivo que se muestra si la regla se cumple */
var PREG=[
{q:'¿Qué quieres sentir con tu próximo libro?',o:[
 {t:'Reírme y relajarme',r:o(en('Comedia Romántica','Tarde de domingo'),dice(/humor|cómic|divertid|ligera?\b/)),p:3,m:'Es de los ligeros, para relajarte'},
 {t:'Suspirar de amor',r:en('Romance'),p:3,m:'Trae romance para suspirar'},
 {t:'Llorar un poquito',r:o(en('Drama'),dice(/lágrimas|conmovedor|sobrecogedor|duelo/)),p:3.6,m:'Tiene drama del que se llora bonito'},
 {t:'Intriga y un poco de susto',r:o(en('Misterio','Sobrenatural'),gotico),p:3.4,m:'Guarda misterio hasta el final'}]},
{q:'¿Dónde te gustaría despertar mañana?',o:[
 {t:'En un reino con magia',r:en('Fantasía'),p:3,m:'Te lleva a un mundo de fantasía'},
 {t:'En un pueblito con olor a galletitas',r:o(en('Cozy'),dice(/pueblo pequeño|acogedor|cottagecore|pastelitos/)),p:3.4,m:'Tiene ese ambiente acogedor'},
 {t:'En otra época',r:o(en('Ficción Histórica'),function(l){return l.k==='vintage'}),p:3.2,m:'Viaja a otra época'},
 {t:'En una mansión con secretos',r:o(gotico,dice(/mansión|habitación secreta|secretos|internado/),en('Misterio')),p:3,m:'Esconde secretos por descubrir'},
 {t:'En una ciudad de hoy',r:function(l){return en('Romance')(l)&&!en('Fantasía','Ficción Histórica','Sobrenatural')(l)&&l.k!=='vintage'},p:3,m:'Es una historia sin reinos ni viajes en el tiempo'}]},
{q:'¿Cómo te gusta el amor en los libros?',o:[
 {t:'Primero se odian',r:o(en('Enemies to Lovers'),dice(/enemies|rival/)),p:2.6,m:'Se odian antes de enamorarse'},
 {t:'Tierno y de a poco',r:dice(/slow burn|friends to lovers|dulce|tierno|adorable|bonito|lindo|cae primero/),p:2.8,m:'El amor llega con ternura o de a poco'},
 {t:'Prohibido o peligroso',r:o(en('Dark Romance'),dice(/prohibid|peligros|forzad|imposible|mafia|moralmente gris|morally gray/)),p:2.8,m:'Hay un amor difícil o prohibido'},
 {t:'Chica x chica o chico x chico',r:en('LGBTQ+'),p:4.5,m:'Es una historia LGBTQ+'},
 {t:'Prefiero que mande la trama',r:function(l){return !en('Romance','Erótico')(l)},p:3,m:'El romance no es lo principal'}]},
{q:'¿Cuánta oscuridad aguantas?',o:[
 {t:'Nada, quiero una mantita',no:o(FUERTE,SOMBRA)},
 {t:'Un poquito está bien',no:FUERTE},
 {t:'Toda, no me asusto',r:o(FUERTE,SOMBRA),p:2,m:'Tiene su lado oscuro'}]}
];
function buscar(){
  var os=resp.map(function(r,i){return PREG[i].o[r]});
  var ls=P.libros().filter(function(l){return l.t==='l'&&l.s&&l.i!==3620&&l.k!=='ingles'&&l.h.length&&!os.some(function(x){return x.no&&x.no(l)})}).map(function(l){
    var m=[],s=Math.random()*.5;os.forEach(function(x){if(x.r&&x.r(l)){s+=x.p;m.push(x.m)}});return {l:l,s:s,m:m}}).sort(function(a,b){return b.s-a.s});
  var fin=[],ya={};ls.forEach(function(x){var k=x.l.h[0]+x.l.h[1];if(fin.length<3&&x.m.length&&!ya[k]){ya[k]=1;fin.push(x)}});
  return fin;
}
function pintar(){
  if(paso<PREG.length){
    var q=PREG[paso];
    caja.innerHTML='<div class="t-puntos" role="img" aria-label="Pregunta '+(paso+1)+' de '+PREG.length+'">'+PREG.map(function(_,i){return '<i'+(i<=paso?' class="ya"':'')+'></i>'}).join('')+'</div><h2 id="test-titulo" tabindex="-1">'+q.q+'</h2><div class="t-ops">'+q.o.map(function(x,i){return '<button type="button" data-r="'+i+'"'+(resp[paso]===i?' class="era"':'')+'>'+x.t+'</button>'}).join('')+'</div>'+(paso?'<button type="button" class="enlace" data-volver>Volver a la anterior</button>':'');
  }else{
    var f=buscar();
    caja.innerHTML='<h2 id="test-titulo" tabindex="-1">'+(f.length>1?'Estas citas son para ti':f.length?'Esta cita es para ti':'No encontré una cita así')+'</h2>'+(f.length?'<ul class="t-citas">'+f.map(function(x){var l=x.l,t=window.MATCH&&MATCH.tiene(l.i);
      return '<li><div class="t-paq">'+P.paquete(l)+'</div><h3><button type="button" data-ver="'+l.i+'">'+P.esc(P.corto(l))+'</button></h3><ul class="pistas">'+x.m.map(function(m){return '<li>'+m+'</li>'}).join('')+'</ul>'+(l.o?'<p class="t-aviso">'+P.esc(l.o)+'</p>':'')+'<p class="precio">'+P.precio(l)+'</p>'+P.comprar(l)+'<button type="button" class="enlace" data-guardar="'+l.i+'"'+(t?' disabled':'')+'>'+(t?'Guardada en tus matches':'Guardar en mis matches')+'</button></li>'}).join('')+'</ul>':'<p>Prueba con otras respuestas.</p>')
      +'<button type="button" class="boton" data-otra>Hacer el test de nuevo</button>';
  }
  d.classList.toggle('fin',paso>=PREG.length);d.scrollTop=0;caja.classList.remove('entra');void caja.offsetWidth;caja.classList.add('entra');
  if(d.open)$('test-titulo').focus({preventScroll:true});
}
function abrir(){paso=0;resp=[];pintar();d.showModal();$('test-titulo').focus({preventScroll:true})}
document.addEventListener('click',function(e){if(e.target.closest('[data-test]')){e.preventDefault();abrir()}});
d.addEventListener('click',function(e){
  if(e.target===d||e.target.closest('#test-cerrar'))return d.close();
  var b=e.target.closest('button');if(!b)return;
  if(b.dataset.r){resp[paso]=+b.dataset.r;resp.length=paso+1;paso++;P.sonar('tic');pintar()}
  else if('volver' in b.dataset){paso--;pintar()}
  else if('otra' in b.dataset){paso=0;resp=[];pintar()}
  else if(b.dataset.guardar&&window.MATCH){MATCH.agregar(+b.dataset.guardar);b.textContent='Guardada en tus matches';b.disabled=true;P.sonar('plop')}
});
})();
