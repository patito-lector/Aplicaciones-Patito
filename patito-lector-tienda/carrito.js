/* Carrito propio. Al finalizar abre la tienda real con todo cargado (enlace /checkout-link/ de WooCommerce) */
(function(){
'use strict';
var P=window.PATITO,T='https://patitolector.cl',$=function(id){return document.getElementById(id)},d=$('carrito'),CLAVE='patito-carrito',ls=[],enviado=false;
/* cada línea: i producto, o opción elegida (0 si no tiene), c cantidad */
try{ls=(JSON.parse(localStorage.getItem(CLAVE))||[]).filter(function(x){return x&&x.i>0&&x.c>0}).map(function(x){return{i:+x.i,o:+x.o||0,c:Math.floor(x.c)||1}})}catch(e){}
function guardar(){try{localStorage.setItem(CLAVE,JSON.stringify(ls))}catch(e){}}
function libro(i){return P.libros().filter(function(l){return l.i===i})[0]}
function ops(i){return (window.OPCIONES||{})[i]||[]}
function op(i,o){return ops(i).filter(function(x){return x.i===o})[0]}
function linea(i,o){return ls.filter(function(x){return x.i===i&&x.o===(o||0)})[0]}
/* unidades que se pueden pedir; de los e-books basta uno */
function tope(i,o){var l=libro(i);if(!l||!l.s)return 0;if(ops(i).length){var v=op(i,o);return v?v.m:0}if(o)return 0;if(l.t==='e')return 1;var m=(window.STOCK||{})[i];return m===undefined?1:m}
function precio(x){var v=x.o&&op(x.i,x.o);return v?v.p:libro(x.i).p}
/* saca lo que ya no se vende y ajusta al stock */
function revisar(){var n=ls.length;ls=ls.filter(function(x){var m=tope(x.i,x.o);x.c=Math.min(x.c,m);return m>0});return n-ls.length}
function total(){return ls.reduce(function(s,x){return s+precio(x)*x.c},0)}
function cuenta(){return ls.reduce(function(s,x){return s+x.c},0)}
function enlace(){return T+'/checkout-link/?products='+ls.map(function(x){return (x.o||x.i)+':'+x.c}).join(',')}

function boton(l){
  if(!l.s)return '<a class="boton comprar" href="'+T+'/product/'+l.u+'/" target="_blank" rel="noopener">Ver en la tienda</a>';
  if(ops(l.i).length)return '<button type="button" class="boton comprar" data-ver="'+l.i+'">Elegir opción</button>';
  return '<button type="button" class="boton comprar" data-sumar="'+l.i+'">'+(linea(l.i)?'En tu carrito':'Agregar al carrito')+'</button>';
}
/* en la ficha se elige la opción ahí mismo */
function enFicha(l){
  var v=ops(l.i),pr;if(!l.s||!v.length)return boton(l);
  pr=v.filter(function(x){return x.m})[0];if(!pr)return boton(l);
  return '<fieldset class="ops"><legend>Elige tu opción</legend>'+v.map(function(x){return '<label><input type="radio" name="opcion" value="'+x.i+'"'+(x===pr?' checked':'')+(x.m?'':' disabled')+'><span>'+P.esc(x.n)+'<b>'+(x.m?P.pesos(x.p):'Agotada')+'</b></span></label>'}).join('')+'</fieldset><button type="button" class="boton comprar" data-sumar="'+l.i+'" data-op="'+pr.i+'">'+(linea(l.i,pr.i)?'En tu carrito':'Agregar al carrito')+'</button>';
}
function marcar(){
  var n=cuenta();$('carrito-n').textContent=n||'';$('carrito-n').hidden=!n;$('abrir-carrito').setAttribute('aria-label','Mi carrito, '+(n===1?'1 producto':n+' productos'));
  document.querySelectorAll('[data-sumar]').forEach(function(b){var si=linea(+b.dataset.sumar,+b.dataset.op||0),c=b.classList.contains('sumar');b.textContent=si?(c?'Sumado':'En tu carrito'):(c?'Sumar':'Agregar al carrito');b.classList.toggle('ya',!!si);if(b.dataset.que)b.setAttribute('aria-label',b.textContent+': '+b.dataset.que)});
}
function pintar(){
  var n=cuenta();
  $('car-lista').innerHTML=ls.map(function(x,k){var l=libro(x.i),v=x.o&&op(x.i,x.o),m=tope(x.i,x.o),nom=P.esc(P.corto(l))+(v?', '+P.esc(v.n):'');
    return '<li><div class="car-foto">'+P.mini(l)+'</div><div class="car-que"><h3>'+P.esc(P.corto(l))+'</h3>'+(v?'<p>'+P.esc(v.n)+'</p>':'')+'<p class="precio">'+P.pesos(precio(x)*x.c)+'</p></div><div class="car-cant">'
    +(m>1?'<button type="button" data-k="'+k+'" data-mas="-1" aria-label="Quitar una unidad de '+nom+'"'+(x.c<2?' disabled':'')+'>−</button><span>'+x.c+'</span><button type="button" data-k="'+k+'" data-mas="1" aria-label="Sumar una unidad de '+nom+'"'+(x.c>=m?' disabled':'')+'>+</button>':'<span class="unica">'+(l.t==='e'?'1 e-book':'Última unidad')+'</span>')
    +'</div><button type="button" class="mquitar" data-k="'+k+'" data-fuera aria-label="Sacar '+nom+'">×</button></li>'}).join('');
  $('car-vacio').hidden=!!n;$('car-pie').hidden=!n;$('car-total').textContent=P.pesos(total());$('car-ir').href=n?enlace():T+'/cart/';
  $('car-gratis').hidden=!ls.some(function(x){return x.i===2021||x.i===2123});
  $('car-listo').hidden=!enviado||!n;
}
function todo(){guardar();marcar();COMBINA.pie();if(d.open)pintar()}
function sumar(i,o){if(!linea(i,o)&&tope(i,o)){ls.push({i:i,o:o||0,c:1});todo()}}
function abrir(){COMBINA.cerrar();var f=revisar();enviado=false;todo();pintar();$('car-nota').textContent=f?'Saqué lo que ya no está disponible.':'';if(!d.open)d.showModal()}
document.addEventListener('click',function(e){
  if(e.target.closest('#abrir-carrito'))return abrir();
  var b=e.target.closest('[data-sumar]');if(!b)return;
  var i=+b.dataset.sumar,o=+b.dataset.op||0;if(linea(i,o))return abrir();
  if(!tope(i,o))return;
  sumar(i,o);P.sonar('plop');
  $('carrito-dice').textContent=P.corto(libro(i))+' está en tu carrito';
  var l=libro(i);if((l.t==='l'||l.t==='e')&&!b.closest('#ficha'))COMBINA.abrir(l);
  var a=$('abrir-carrito');a.classList.remove('salta');void a.offsetWidth;a.classList.add('salta');
});
document.addEventListener('change',function(e){
  if(e.target.name!=='opcion')return;var c=e.target.closest('.ficha-texto'),b=c.querySelector('.acciones [data-sumar]'),v=op(+b.dataset.sumar,+e.target.value);
  b.dataset.op=v.i;c.querySelector('.precio').textContent=P.pesos(v.p);marcar();
});
d.addEventListener('click',function(e){
  if(e.target===d||e.target.closest('[data-salir]'))return d.close();
  if(e.target.closest('#car-ir')){enviado=true;setTimeout(pintar,400);return}
  if(e.target.closest('[data-vaciar]')){ls=[];enviado=false;todo();return}
  var b=e.target.closest('[data-k]');if(!b)return;var k=+b.dataset.k,x=ls[k];
  if('fuera' in b.dataset){ls.splice(k,1);todo();$('car-titulo').focus();return}
  x.c=Math.max(1,Math.min(tope(x.i,x.o),x.c+ +b.dataset.mas));todo();
  var s=d.querySelector('[data-k="'+k+'"][data-mas="'+b.dataset.mas+'"]');if(s)(s.disabled?s.parentNode.querySelector('button:not(:disabled)')||$('car-titulo'):s).focus();
});
addEventListener('storage',function(e){if(e.key===CLAVE){try{ls=JSON.parse(e.newValue)||[]}catch(x){}revisar();marcar();if(d.open)pintar()}});
window.CARRITO={abrir:abrir,sumar:sumar,linea:linea,opcion:op,hay:function(i,o){return tope(i,o)>0},tiene:function(i){return ls.some(function(x){return x.i===i})},precio:function(i,o){return precio({i:i,o:o})},boton:boton,enFicha:enFicha,marcar:marcar,renovar:function(){revisar();todo()}};
P.renovar();revisar();marcar();
})();
