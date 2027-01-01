/* Carrusel de la portada: libros en 3D con las portadas oficiales */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)},quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* portada y color de tapa de cada género que tiene diseño propio */
var TAPA={romance:['romance','#b56f95'],misterio:['misterio','#256a72'],romcom:['romcom','#dc97bf'],gotico:['gotico','#571b1f'],cozy:['cozy','#a48873'],historica:['historica','#214b8e'],vintage:['vintage','#dcab84'],dark:['dark','#17141a'],ingles:['ingles','#b086c1'],fantasia:['fantasia','#4e8069'],e:['ebook','#ad7796']};
/* tono de la pared detrás de cada libro */
var PARED={romance:'#f0c0d5',misterio:'#bfe0e2',romcom:'#fad3e5',gotico:'#e8c6c3',cozy:'#ecdccb',historica:'#c3d8f0',vintage:'#fadfc9',dark:'#dcccd3',ingles:'#e6d0ee',fantasia:'#c8e3d4',e:'#ecccdd',c:'#f8d3dc'};
var ORDEN=['romance','misterio','vintage','gotico','cozy','ingles','e','c','dark','historica','romcom','fantasia'];
var esc,pista,datos=[],nodos=[],suelos=[],pos=0,meta=0,vel=0,actual=-1,W=0,B=0,X1=0,X2=0,cuadro=0,reloj=0,abierto=null,alTocar,alCentrar;

function crear(d){
  var n=document.createElement('div');n.className='cl'+(d.id==='c'?' cl-caja':'');
  if(d.id==='c')n.innerHTML='<img class="cl-foto" src="'+d.img+'" alt="" draggable="false">';
  else{n.style.setProperty('--k',TAPA[d.id][1]);
    n.innerHTML='<i class="cl-atras"></i><i class="cl-canto"></i><i class="cl-lomo"></i><div class="cl-hoja"><b>?</b><span>El título lo descubres al abrirlo.</span></div><div class="cl-tapa"><img src="'+d.img+'" width="400" height="600" alt="" draggable="false"><i class="cl-luz"></i><i class="cl-dentro"></i></div>'}
  return n;
}
function vuelta(d){var n=datos.length;d=((d%n)+n)%n;return d>n/2?d-n:d}
function medir(){
  W=esc.clientWidth;B=nodos[0]?nodos[0].offsetWidth:200;X1=B*(W<641?.98:1.24);X2=Math.max(B*.56,(W/2+B*.45-X1)/Math.max(1,datos.length/2-1.6));dibujar();
}
function dibujar(){
  for(var i=0;i<nodos.length;i++){
    var d=vuelta(i-pos),a=Math.abs(d),s=d<0?-1:1,t=Math.min(1,a),q=t*t*(3-2*t),caja=datos[i].id==='c';
    var x=s*(q*X1+Math.max(0,a-1)*X2),z=-q*B*.42-Math.max(0,a-1)*B*.16;
    nodos[i].style.visibility=Math.abs(x)>W/2+B*1.1||a>datos.length/2-.25?'hidden':'';
    nodos[i].style.transform='perspective(1500px) translate3d('+x.toFixed(1)+'px,0,'+z.toFixed(1)+'px) rotateY('+(caja?0:-s*q*42).toFixed(2)+'deg)';
    suelos[i].style.visibility=nodos[i].style.visibility;suelos[i].style.transform=nodos[i].style.transform;
    nodos[i].classList.toggle('izq',d<-.01);nodos[i].classList.toggle('der',d>.01);
    nodos[i].style.zIndex=100-Math.round(a*10);
    nodos[i].style.setProperty('--os',(q*.13+Math.max(0,a-1)*.05).toFixed(3));
  }
  var c=((Math.round(pos)%datos.length)+datos.length)%datos.length;
  if(c!==actual&&datos[c]){actual=c;nodos.forEach(function(n,i){n.classList.toggle('centro',i===c)});$('generos').style.setProperty('--pared',PARED[datos[c].id]);alCentrar(datos[c])}
}
function andar(){
  cuadro=0;var t=performance.now(),n=Math.max(1,Math.min(12,Math.round((t-(reloj||t-16))/16.7))),f;reloj=t;
  while(n--){f=meta-pos;vel=vel*.74+f*.052;pos+=vel}
  if(Math.abs(f)<.0015&&Math.abs(vel)<.0015){pos=meta;vel=0;reloj=0;dibujar();return}
  dibujar();cuadro=requestAnimationFrame(andar);
}
function hacia(m){cerrar();meta=m;if(quieto){pos=meta;vel=0;dibujar()}else if(!cuadro)cuadro=requestAnimationFrame(andar)}
function paso(k){hacia(Math.round(meta)+k)}
function ir(id){var i=datos.map(function(d){return d.id}).indexOf(id);if(i>-1&&vuelta(i-meta))hacia(meta+vuelta(i-meta))}
function cerrar(){if(abierto){abierto.classList.remove('abierto');abierto=null}}
function abrirCentro(){
  var n=nodos[actual],d=datos[actual];if(!d||abierto)return;
  if(quieto||d.id==='c')return alTocar(d);
  abierto=n;n.classList.add('abierto');setTimeout(function(){if(abierto===n)alTocar(d)},850);setTimeout(function(){if(abierto===n)cerrar()},2600);
}
function iniciar(o){
  esc=$('carrusel');pista=$('cl-pista');alTocar=o.tocar;alCentrar=o.centrar;poner(o.datos);
  if(!quieto){pos=meta-2.6;vel=0;dibujar();setTimeout(function(){if(!cuadro)cuadro=requestAnimationFrame(andar)},250)}
  addEventListener('resize',medir);
  $('cl-antes').addEventListener('click',function(){paso(-1)});$('cl-despues').addEventListener('click',function(){paso(1)});
  $('generos').addEventListener('keydown',function(e){if(!e.target.closest('.carrusel,.cl-datos'))return;if(e.key==='ArrowLeft'){e.preventDefault();paso(-1)}if(e.key==='ArrowRight'){e.preventDefault();paso(1)}});
  /* arrastrar con mouse o dedo */
  var id=null,x0=0,p0=0,movio=false,ux=0,ut=0,v=0;
  esc.addEventListener('pointerdown',function(e){if(e.button||e.target.closest('button'))return;id=e.pointerId;x0=ux=e.clientX;ut=e.timeStamp;p0=pos;v=0;movio=false});
  esc.addEventListener('pointermove',function(e){
    if(e.pointerId!==id)return;var dx=e.clientX-x0;
    if(!movio){if(Math.abs(dx)<7)return;movio=true;x0=e.clientX;dx=0;cerrar();esc.setPointerCapture(id);esc.classList.add('tomado');if(cuadro){cancelAnimationFrame(cuadro);cuadro=0;reloj=0}p0=pos;vel=0}
    var dt=Math.max(1,e.timeStamp-ut);v=v*.6+(e.clientX-ux)/dt*.4;ux=e.clientX;ut=e.timeStamp;pos=meta=p0-dx/(X1*.85);dibujar();
  });
  function fin(e){
    if(e.pointerId!==id)return;id=null;esc.classList.remove('tomado');
    if(movio){if(e.timeStamp-ut>90)v=0;var m=Math.round(pos-v*220/X1);if(m===Math.round(p0)&&Math.abs(v)>.25)m-=v>0?1:-1;hacia(Math.max(Math.round(pos)-3,Math.min(Math.round(pos)+3,m)));return}
    if(e.type==='pointercancel')return;
    var el=document.elementFromPoint(e.clientX,e.clientY),n=el&&el.closest('.cl');if(!n)return;var i=nodos.indexOf(n);
    if(i===actual&&Math.abs(pos-meta)<.3)abrirCentro();else hacia(meta+vuelta(i-meta));
  }
  esc.addEventListener('pointerup',fin);esc.addEventListener('pointercancel',fin);
}
function poner(lista){
  var antes=datos[actual]&&datos[actual].id;cerrar();
  datos=ORDEN.map(function(id){return lista.filter(function(d){return d.id===id})[0]}).filter(Boolean);
  nodos.concat(suelos).forEach(function(n){n.remove()});nodos=datos.map(crear);suelos=nodos.map(function(){var n=document.createElement('div');n.className='cl-suelo';n.innerHTML='<i></i>';return n});suelos.concat(nodos).forEach(function(n){pista.appendChild(n)});
  var i=datos.map(function(d){return d.id}).indexOf(antes);pos=meta=Math.max(0,i);actual=-1;medir();
}
window.CARRUSEL={iniciar:iniciar,poner:poner,ir:ir,abrir:abrirCentro,tiene:function(id){return id==='c'||!!TAPA[id]}};
})();
