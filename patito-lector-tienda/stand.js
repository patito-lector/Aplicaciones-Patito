/* Stand de feria: los productos de cada categoría, de frente y sobre gradas */
(function(){
'use strict';
var P=window.PATITO,$=function(id){return document.getElementById(id)};
var CAT=[
['fundas','Fundas para Libros',/^Funda (para )?Libro (de )?/],['vasos','Vasos Literarios',/^Vaso Literario /],['totes','Tote Bags',/^Tote Bag /],
['patitos','Patitos'],['tazas','Tazas y Térmicos'],['kindle','Fundas para Kindle',/^Funda (Premium )?para Kindle (Premium )?/],
['cojines','Cojines y Mantas'],['marcapaginas','Marcapáginas',/^Marcapáginas (?!Exc)/],['detalles','Detalles Lectores'],['cajitas','Cajitas Literarias',/^Cajita Literaria /]];
/* tamaño de cada recorte sobre la grada, para que guarden proporción */
var ESCALA={z_anillos:.5,m_2148:.86,d_4060:.72,f_4054:.86,d_3947:.86,d_4072:.6,m_4057:.8,m_2028:.9,m_snitch:.8,h_2296:.8,z_taza:.72,t_crema:.8,t_rosa:.8,t_roja:.8,t_flor:.8,z_positivo:.82,z_positivo2:.82};
var mesa=$('stand-gradas'),tabs=$('stand-tabs'),cual=0,x0=null,y0=0;
function img(f){return (window.IMG||{})[f]||f}
function de(c){return P.libros().filter(function(l){return c==='cajitas'?l.t==='c':l.t==='a'&&(l.g===c||l.g2===c)})}
function recortes(l){return l.t==='c'?['j_'+l.i]:l.k}
function producto(l,re){
  var ks=recortes(l),n=re?l.n.replace(re,'').replace(/^Funda para Libro de /,''):l.n;
  return '<li class="st-prod'+(l.s?'':' agotado')+(ks.length>2?' varios':'')+'" style="--n:'+Math.max(1,ks.length*.72).toFixed(2)+'"><button type="button" data-ver="'+l.i+'" aria-label="'+P.esc(l.n)+', '+P.pesos(l.p)+(l.s?'':', agotado')+'"><span class="st-fotos">'
    +ks.map(function(k){return '<img src="'+img('img/acc/'+k+'.webp')+'" alt="" draggable="false" style="--e:'+(ESCALA[k]||1)+'">'}).join('')
    +'</span><span class="st-letrero"><b>'+P.esc(n)+'</b><span>'+(l.s?(l.d?'Desde ':'')+P.pesos(l.p):'Agotado')+'</span></span></button></li>';
}
/* dos gradas parejas según cuánto ocupa cada producto */
function gradas(ls){
  var peso=function(l){return Math.max(1,recortes(l).length*.72)},total=ls.reduce(function(s,l){return s+peso(l)},0),a=[],s=0;
  if(ls.length<2)return [ls];
  ls.forEach(function(l,i){if(i&&i===a.length&&(s+peso(l)/2>total/2))return;if(i===a.length){a.push(l);s+=peso(l)}});
  return [a,ls.slice(a.length)].filter(function(g){return g.length});
}
function mostrar(i,lado){
  cual=(i+CAT.length)%CAT.length;var c=CAT[cual],ls=de(c[0]);
  $('stand-nombre').textContent=c[1];
  mesa.innerHTML=gradas(ls).map(function(g){return '<ul class="st-fila">'+g.map(function(l){return producto(l,c[2])}).join('')+'</ul>'}).join('');
  var sueltos=mesa.querySelectorAll('.st-prod:not(.varios)');if(sueltos.length%2)sueltos[sueltos.length-1].classList.add('solo');
  mesa.classList.toggle('holgado',ls.length<7);mesa.classList.remove('llega');mesa.style.setProperty('--de',(lado||0)*46+'px');void mesa.offsetWidth;mesa.classList.add('llega');
  [].forEach.call(tabs.children,function(b,j){b.setAttribute('aria-pressed',j===cual)});
  var b=tabs.children[cual];if(lado!==undefined)tabs.scrollTo({left:b.offsetLeft-tabs.clientWidth/2+b.offsetWidth/2,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
}
tabs.innerHTML=CAT.map(function(c,i){return '<button type="button" data-i="'+i+'">'+c[1]+'</button>'}).join('');
tabs.addEventListener('click',function(e){var b=e.target.closest('button');if(b&&+b.dataset.i!==cual)mostrar(+b.dataset.i,+b.dataset.i>cual?1:-1)});
$('stand-antes').addEventListener('click',function(){mostrar(cual-1,-1)});$('stand-sigue').addEventListener('click',function(){mostrar(cual+1,1)});
mesa.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
mesa.addEventListener('touchend',function(e){if(x0===null)return;var t=e.changedTouches[0],dx=t.clientX-x0;if(Math.abs(dx)>60&&Math.abs(dx)>1.6*Math.abs(t.clientY-y0))mostrar(cual+(dx<0?1:-1),dx<0?1:-1);x0=null},{passive:true});
window.STAND={ir:function(id){mostrar(CAT.map(function(c){return c[0]}).indexOf(id),1)},en:function(){return CAT[cual][0]},renovar:function(){mostrar(cual)}};
mostrar(0);
})();
