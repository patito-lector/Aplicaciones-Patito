/* La biblioteca digital de Patito: pantallas encendidas que se deslizan, una por e-book */
(function(){
'use strict';
var P=window.PATITO,$=function(id){return document.getElementById(id)},pista=$('eb-pista'),tira=$('eb-tira'),ls=[],pos=0,toma=null,movio=false,corre=0;
function nombre(l){return P.corto(l)}
function mod(a,n){return (a%n+n)%n}
function actual(){return mod(Math.round(pos),ls.length)}
/* reparte las pantallas: la del centro encendida, las demás más chicas y en penumbra */
function mover(){
  var n=ls.length,w=pista.clientWidth,paso=Math.min(300,w*.62),c=actual();
  [].forEach.call(pista.children,function(e,i){
    var d=mod(i-pos+n/2,n)-n/2,a=Math.abs(d),x=(d<0?-1:1)*(Math.min(a,1)*paso*1.08+Math.max(0,a-1)*paso*.86);
    e.style.transform='translateX(calc(-50% + '+x.toFixed(1)+'px)) scale('+Math.max(.6,1-a*.17).toFixed(3)+')';
    e.style.opacity=a>3.4?0:1;e.style.zIndex=20-Math.round(a*2);e.style.visibility=a>4?'hidden':'';
    e.classList.toggle('luz',i===c);e.tabIndex=-1;
  });
}
function mesa(){
  var c=actual(),l=ls[c],f=l.f&&l.f.replace(/^["«“]|["»”]$/g,'');
  $('eb-mesa').innerHTML='<div class="eb-dice"><h3>'+P.esc(nombre(l))+'</h3>'+(f?'<blockquote>«'+P.esc(f)+'»</blockquote>':'')+'<ul class="pistas">'+l.h.map(function(h){return '<li>'+P.esc(h)+'</li>'}).join('')+'</ul></div><div class="eb-compra"><p class="precio">'+P.precio(l)+'</p>'+P.comprar(l)+'<button type="button" class="enlace" data-ver="'+l.i+'">Ver la ficha</button></div>';
  [].forEach.call(tira.children,function(b,i){b.setAttribute('aria-pressed',i===c)});
  var b=tira.children[c];tira.scrollTo({left:b.offsetLeft-tira.clientWidth/2+b.offsetWidth/2,behavior:'smooth'});
  if(window.CARRITO)CARRITO.marcar();
}
/* por el camino más corto */
function ir(i){var n=ls.length,d=mod(i-pos+n/2,n)-n/2;pos=Math.round(pos+d);mover();mesa();P.sonar('hoja')}
function llenar(){
  var antes=ls.length&&ls[actual()].i;ls=P.libros().filter(function(l){return l.t==='e'&&l.s});$('ebooks').hidden=!ls.length;if(!ls.length)return;
  pos=Math.max(0,ls.map(function(l){return l.i}).indexOf(antes));
  $('eb-n').textContent=ls.length;
  pista.innerHTML=ls.map(function(l,i){return '<button type="button" class="eb-lector" data-k="'+i+'" tabindex="-1" aria-hidden="true"><img data-foto="'+l.i+'" src="'+P.esc(P.foto(l))+'" alt="" draggable="false"></button>'}).join('');
  tira.innerHTML=ls.map(function(l,i){return '<button type="button" data-k="'+i+'" aria-label="'+P.esc(nombre(l))+'" title="'+P.esc(nombre(l))+'"><img data-foto="'+l.i+'" src="'+P.esc(P.foto(l))+'" alt=""></button>'}).join('');
  mover();mesa();
}
$('eb-antes').addEventListener('click',function(){ir(actual()-1)});
$('eb-sigue').addEventListener('click',function(){ir(actual()+1)});
tira.addEventListener('click',function(e){var b=e.target.closest('[data-k]');if(b)ir(+b.dataset.k)});
pista.addEventListener('click',function(e){
  if(movio)return;var b=e.target.closest('[data-k]');if(!b)return;var k=+b.dataset.k;
  if(k!==actual())return ir(k);
  $('eb-mesa').querySelector('[data-ver]').click();
});
pista.addEventListener('pointerdown',function(e){if(e.button)return;movio=false;toma={x:e.clientX,p:pos,id:e.pointerId,t:e.timeStamp}});
addEventListener('pointermove',function(e){
  if(!toma||e.pointerId!==toma.id)return;var dx=e.clientX-toma.x;
  if(!movio&&Math.abs(dx)<8)return;movio=true;pista.classList.add('arrastra');pos=toma.p-dx/Math.min(300,pista.clientWidth*.62);
  if(!corre)corre=requestAnimationFrame(function(){corre=0;mover()});
});
function soltar(e){
  if(!toma||e.pointerId!==toma.id)return;var dx=e.clientX-toma.x,rapido=e.timeStamp-toma.t<350&&Math.abs(dx)>30,p=toma.p;toma=null;pista.classList.remove('arrastra');
  if(!movio)return;if(rapido&&Math.round(pos)===Math.round(p))pos=p-(dx>0?1:-1);
  pos=Math.round(pos);mover();mesa();setTimeout(function(){movio=false},60);
}
addEventListener('pointerup',soltar);addEventListener('pointercancel',soltar);
addEventListener('resize',function(){if(ls.length)mover()});
window.EBOOKS={renovar:llenar};llenar();
})();
