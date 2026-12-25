/* Match o paso: citas de a una; a la derecha es match, a la izquierda es paso */
(function(){
'use strict';
var P=window.PATITO,$=function(id){return document.getElementById(id)},RONDA=10,CLAVE='patito-matches';
var mazo=$('mazo'),lista=$('matches'),sel=$('match-cat'),cola=[],hechas=[],vistos={},largo=0,ids=leer(),toma=null;
var quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;

function leer(){try{return JSON.parse(localStorage.getItem(CLAVE))||[]}catch(_){return[]}}
function guardar(){try{localStorage.setItem(CLAVE,JSON.stringify(ids))}catch(_){}}
function libro(i){return P.libros().filter(function(l){return l.i===i})[0]}
function mezclar(a){for(var i=a.length;i>1;){var j=Math.random()*i--|0,t=a[i];a[i]=a[j];a[j]=t}return a}

function ronda(){
  var b=P.libros().filter(function(l){return l.t==='l'&&l.s&&l.i!==3620&&ids.indexOf(l.i)<0&&P.esDe(sel.value,l)}),n=b.filter(function(l){return !vistos[l.i]});
  if(!n.length){b.forEach(function(l){delete vistos[l.i]});n=b}
  cola=P.variar(mezclar(n)).slice(0,RONDA);hechas=[];largo=cola.length;pintar();
}
function carta(l){
  var f=l.f&&l.f.replace(/^["«“]|["»”]$/g,''),corta=f&&f.length<=125;
  return '<article class="mcarta" data-i="'+l.i+'" aria-label="'+P.esc(P.corto(l))+'"><div class="mpaq">'+P.paquete(l)+'</div><div class="mtexto"><h3>'+P.esc(P.corto(l))+'</h3><ul class="pistas">'+l.h.slice(0,corta?2:3).map(function(h){return '<li>'+P.esc(h)+'</li>'}).join('')+'</ul>'+(corta?'<blockquote>«'+P.esc(f)+'»</blockquote>':'')+'<p class="precio">'+P.precio(l)+'</p></div><b class="timbre si" aria-hidden="true">Match</b><b class="timbre no" aria-hidden="true">Paso</b></article>';
}
function pintar(){
  var viejas=mazo.querySelectorAll('.mcarta:not(.fuera),.mfin');viejas.forEach(function(e){e.remove()});
  if(cola.length)mazo.insertAdjacentHTML('afterbegin',cola.slice(0,3).reverse().map(carta).join(''));
  else{
    var m=hechas.filter(function(h){return h.si}).length;
    mazo.insertAdjacentHTML('afterbegin','<div class="mfin"><img src="img/patito.webp" width="493" height="760" alt=""><h3>'+(!largo?'Ya hiciste match con todas':m?'¡'+m+(m===1?' match':' matches')+' en esta ronda!':'Ninguna te convenció')+'</h3><p>'+(!largo?'Prueba con otra categoría.':m?'Elige tu cita favorita o conoce más.':'No pasa nada, hay más citas esperando.')+'</p>'+(largo?'<button type="button" class="boton" id="match-otra">Conocer más citas</button>':'')+'</div>');
  }
  var arr=mazo.querySelectorAll('.mcarta:not(.fuera)');arr.forEach(function(e,i){e.style.setProperty('--n',arr.length-1-i);e.toggleAttribute('inert',i<arr.length-1)});
  $('match-cuenta').textContent=cola.length?'Cita '+(largo-cola.length+1)+' de '+largo:'';
  $('match-si').disabled=$('match-no').disabled=!cola.length;$('match-atras').disabled=!hechas.length;
}
function pintarLista(){
  var ls=ids.map(libro).filter(Boolean);
  $('match-n').textContent=ls.length||'';$('match-vacio').hidden=!!ls.length;$('match-borrar').hidden=!ls.length;$('match-wsp').hidden=!ls.length;$('match-wsp').href='https://wa.me/?text='+encodeURIComponent(mensaje(ls));
  lista.innerHTML=ls.map(function(l){return '<li data-i="'+l.i+'">'+P.paquete(l)+'<div><button type="button" class="mnombre" data-ver="'+l.i+'">'+P.esc(P.corto(l))+'</button><p class="precio">'+P.precio(l)+'</p>'+P.comprar(l)+'</div><button type="button" class="mquitar" aria-label="Quitar '+P.esc(P.corto(l))+'">×</button></li>'}).join('');
}
/* mensaje con los matches para mandar por WhatsApp */
function mensaje(ls){return '¡Hice match con '+(ls.length===1?'esta cita':'estas citas')+' a ciegas de Patito Lector!\n\n'+ls.slice(0,8).map(function(l){return '• '+P.corto(l)+' ('+P.pesos(l.p)+')\nhttps://patitolector.cl/product/'+l.u+'/'}).join('\n\n')+'\n\n¿Con cuál me quedo?'}
function agregar(i){if(ids.indexOf(i)>-1)return;ids.unshift(i);guardar();var n=cola.length;cola=cola.filter(function(l){return l.i!==i});largo-=n-cola.length;pintarLista();pintar()}
function arriba(){return cola.length?mazo.querySelector('.mcarta[data-i="'+cola[0].i+'"]:not(.fuera)'):null}
function decidir(si,vel){
  var e=arriba();if(!e)return;var l=cola.shift();vistos[l.i]=1;hechas.push({l:l,si:si});
  if(si){ids.unshift(l.i);guardar();pintarLista();corazones()}
  P.sonar(si?'plop':'tic');$('match-voz').textContent=(si?'Match con ':'Paso con ')+P.corto(l);
  e.classList.add('fuera',si?'va-si':'va-no');e.style.transition='';e.style.setProperty('--y',(vel||0)+'px');
  e.style.setProperty('--x',(si?1:-1)*(mazo.clientWidth*1.25)+'px');e.style.setProperty('--g',(si?22:-22)+'deg');
  setTimeout(function(){e.remove()},quieto?0:480);pintar();
}
function atras(){
  var h=hechas.pop();if(!h)return;cola.unshift(h.l);delete vistos[h.l.i];
  if(h.si){ids=ids.filter(function(i){return i!==h.l.i});guardar();pintarLista()}
  pintar();var e=arriba();if(e&&!quieto){e.classList.add('vuelve',h.si?'de-si':'de-no');setTimeout(function(){e.classList.remove('vuelve')},400)}
}
function corazones(){
  if(quieto)return;var c=document.createElement('div');c.className='mcorazones';c.setAttribute('aria-hidden','true');
  for(var i=0;i<12;i++){var a=Math.random()*6.28,r=90+Math.random()*130;c.innerHTML+='<i style="--dx:'+(Math.cos(a)*r|0)+'px;--dy:'+(Math.sin(a)*r-70|0)+'px;--s:'+(.6+Math.random()).toFixed(2)+';--t:'+(Math.random()*.12).toFixed(2)+'s"></i>'}
  mazo.appendChild(c);setTimeout(function(){c.remove()},1100);
}

/* arrastrar la cita */
function soltar(){if(!toma)return;var t=toma;toma=null;t.e.classList.remove('tomada');var lim=Math.min(110,mazo.clientWidth*.28);
  if(t.movio&&(Math.abs(t.dx)>lim||Math.abs(t.v)>.65&&Math.abs(t.dx)>30&&t.v*t.dx>0))decidir(t.dx>0,t.dy);
  else{t.e.style.setProperty('--x','0px');t.e.style.setProperty('--y','0px');t.e.style.setProperty('--g','0deg');t.e.style.setProperty('--si',0);t.e.style.setProperty('--no',0)}}
mazo.addEventListener('pointerdown',function(e){var c=e.target.closest('.mcarta');if(e.button||!c||c!==arriba())return;toma={e:c,x:e.clientX,y:e.clientY,dx:0,dy:0,v:0,ux:e.clientX,ut:e.timeStamp,id:e.pointerId}});
mazo.addEventListener('pointermove',function(e){
  if(!toma||e.pointerId!==toma.id)return;toma.dx=e.clientX-toma.x;toma.dy=(e.clientY-toma.y)*.35;
  if(!toma.movio){if(Math.abs(toma.dx)<6)return;toma.movio=true;try{mazo.setPointerCapture(e.pointerId)}catch(_){}toma.e.classList.add('tomada')}
  var dt=e.timeStamp-toma.ut;if(dt>0){toma.v=toma.v*.6+(e.clientX-toma.ux)/dt*.4;toma.ux=e.clientX;toma.ut=e.timeStamp}
  var s=toma.e.style;s.setProperty('--x',toma.dx+'px');s.setProperty('--y',toma.dy+'px');s.setProperty('--g',toma.dx/17+'deg');s.setProperty('--si',Math.max(0,Math.min(1,(toma.dx-20)/80)));s.setProperty('--no',Math.max(0,Math.min(1,(-toma.dx-20)/80)));
});
mazo.addEventListener('pointerup',soltar);mazo.addEventListener('pointercancel',function(){if(toma){toma.movio=false;soltar()}});
mazo.addEventListener('dragstart',function(e){e.preventDefault()});
mazo.addEventListener('keydown',function(e){if(e.target!==mazo)return;if(e.key==='ArrowRight'){e.preventDefault();decidir(true)}else if(e.key==='ArrowLeft'){e.preventDefault();decidir(false)}});
mazo.addEventListener('click',function(e){if(e.target.id==='match-otra'){ronda();mazo.focus({preventScroll:true})}});
$('match-si').addEventListener('click',function(){decidir(true)});$('match-no').addEventListener('click',function(){decidir(false)});$('match-atras').addEventListener('click',atras);
$('match-borrar').addEventListener('click',function(){ids=[];guardar();hechas=[];pintarLista();if(!cola.length&&!largo)ronda();else pintar()});
lista.addEventListener('click',function(e){var b=e.target.closest('.mquitar');if(!b)return;var i=+b.parentNode.dataset.i;ids=ids.filter(function(x){return x!==i});hechas=hechas.filter(function(h){return h.l.i!==i});guardar();pintarLista();if(!largo)ronda();else pintar()});
sel.innerHTML=$('maq-cat').innerHTML;sel.options[0].text='Cualquier categoría';sel.addEventListener('change',function(){vistos={};ronda()});
window.MATCH={agregar:agregar,tiene:function(i){return ids.indexOf(i)>-1},renovar:function(){pintarLista();if(!hechas.length)ronda()}};
pintarLista();ronda();
})();
