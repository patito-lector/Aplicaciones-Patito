/* Máquina de libros: libros con peso dentro del globo y una manivela que se gira de verdad */
(function(){
'use strict';
var P=window.PATITO,$=function(id){return document.getElementById(id)};
var quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
var caja=$('aparato'),lienzo=$('globo-libros'),g=lienzo.getContext('2d'),man=$('manivela'),brazo=$('brazo'),avance=$('avance'),sel=$('maq-cat'),premio=$('premio'),bandeja=$('bandeja'),pista=$('maq-pista');
var R=165,C=170,LADO=340,CUANTOS=17,AN=46,AL=69,RB=30,LARGO=2*Math.PI*56; /* medidas del globo */
var tapas={},libros=[],viva=false,pedido=0,t0=0,resto=0,ocupada=false,total=0,vuelta=0,cayendo=null,ultimo=0,calma=0;

function tapa(k){if(!tapas[k]){var i=tapas[k]=new Image();i.onload=pintar;i.src=(window.TEX||{})['img/tapas/'+k+'.webp']||'img/tapas/'+k+'.webp'}return tapas[k]}
function bolsa(){return P.libros().filter(function(l){return l.t==='l'&&l.s&&l.i!==3620&&P.esDe(sel.value,l)})}
function nuevo(k,y){return{k:k,x:C+(Math.random()-.5)*150,y:y,vx:(Math.random()-.5)*120,vy:0,a:Math.random()*6.3,w:(Math.random()-.5)*4}}
/* aparecen ya acomodados y quietos: solo se mueven con la manivela o al tocarlos */
function llenar(){var b=bolsa(),i;libros=[];for(i=0;i<CUANTOS;i++)libros.push(nuevo(b[Math.random()*b.length|0].k,-20-i*34));for(i=0;i<720;i++)fisica(1/120);libros.forEach(function(l){l.vx=l.vy=l.w=0});calma=1;pintar()}

function fisica(dt){
  var i,j,b,o,dx,dy,d,n,m;
  for(i=0;i<libros.length;i++)libros[i].toca=0;
  for(i=0;i<libros.length;i++){b=libros[i];b.vy+=1500*dt;b.vx*=.9985;b.vy*=.9985;b.w*=.995;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.w*dt}
  for(m=0;m<3;m++)for(i=0;i<libros.length;i++){b=libros[i];
    dx=b.x-C;dy=b.y-C;d=Math.hypot(dx,dy);
    if(d>R-RB&&(b.y>20||b.dentro)){b.dentro=1;b.toca=1;dx/=d;dy/=d;b.x=C+dx*(R-RB);b.y=C+dy*(R-RB);n=b.vx*dx+b.vy*dy;if(n>0){b.vx-=1.32*n*dx;b.vy-=1.32*n*dy;var tg=-b.vx*dy+b.vy*dx;b.w+=(tg/RB-b.w)*.12;b.vx+=dy*tg*.02;b.vy-=dx*tg*.02}}
    else if(b.y<20&&!b.dentro){b.x+=(C-b.x)*.2}
    for(j=i+1;j<libros.length;j++){o=libros[j];dx=o.x-b.x;dy=o.y-b.y;d=Math.hypot(dx,dy)||.01;if(d>=2*RB)continue;b.toca=o.toca=1;dx/=d;dy/=d;var s=(2*RB-d)*.42;b.x-=dx*s;b.y-=dy*s;o.x+=dx*s;o.y+=dy*s;
      n=(o.vx-b.vx)*dx+(o.vy-b.vy)*dy;if(n<0){n*=.62;b.vx+=n*dx;b.vy+=n*dy;o.vx-=n*dx;o.vy-=n*dy;var q=(-(o.vx-b.vx)*dy+(o.vy-b.vy)*dx)*.012;b.w+=q;o.w+=q}}
  }
  /* roce: apoyados unos en otros se detienen pronto en vez de seguir rodando */
  for(i=0;i<libros.length;i++){b=libros[i];if(b.toca){b.vx*=.984;b.vy*=.99;b.w*=.95}b.w=Math.max(-7,Math.min(7,b.w))}
}
function pintarLibro(x,y,a,k,esc){
  g.save();g.translate(x,y);g.rotate(a);if(esc)g.scale(esc,esc);
  g.fillStyle='rgba(67,32,58,.22)';caj(-AN/2+4,-AL/2+5,AN,AL,3);g.fill();
  g.fillStyle='#fffaf0';caj(-AN/2+4,-AL/2+3,AN,AL,2);g.fill();g.strokeStyle='rgba(67,32,58,.18)';g.lineWidth=.7;g.beginPath();g.moveTo(AN/2+1.5,-AL/2+4);g.lineTo(AN/2+1.5,AL/2+2);g.moveTo(-AN/2+5,AL/2+1.4);g.lineTo(AN/2+3,AL/2+1.4);g.stroke();
  var t=tapa(k);if(t.complete&&t.naturalWidth){g.save();caj(-AN/2,-AL/2,AN,AL,3);g.clip();g.drawImage(t,-AN/2,-AL/2,AN,AL);g.restore()}else{g.fillStyle='#d28dae';caj(-AN/2,-AL/2,AN,AL,3);g.fill()}
  g.restore();
}
function caj(x,y,w,h,r){g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h)}
function pintar(){
  var e=lienzo.width/LADO;g.setTransform(e,0,0,e,0,0);g.clearRect(0,0,LADO,LADO);g.save();g.beginPath();g.arc(C,C,R,0,7);g.clip();
  libros.forEach(function(b){pintarLibro(b.x,b.y,b.a,b.k)});if(cayendo)pintarLibro(cayendo.x,cayendo.y,cayendo.a,cayendo.k,cayendo.e);g.restore();
}
function pedir(){if(viva&&!pedido)pedido=requestAnimationFrame(cuadro)}
function cuadro(t){
  pedido=0;var dt=Math.min(.04,(t-t0)/1000);t0=t;resto+=dt;while(resto>1/120){fisica(1/120);resto-=1/120}
  if(cayendo){var c=cayendo;c.t=Math.min(1,c.t+dt*2.4);var u=c.t*c.t;c.x=c.x0+(C-c.x0)*Math.min(1,c.t*1.5);c.y=c.y0+(C+R+50-c.y0)*u;c.a=c.a0*(1-c.t);c.e=1-.2*u;if(c.t===1){cayendo=null;salir(c.l)}}
  pintar();var en=0;libros.forEach(function(b){en+=Math.abs(b.vx)+Math.abs(b.vy)});calma=en<libros.length*26&&!cayendo?calma+dt:0;if(calma<.35)pedir();
}
function medir(){var w=lienzo.clientWidth*Math.min(devicePixelRatio||1,2)|0;if(w&&w!==lienzo.width){lienzo.width=lienzo.height=w}pintar()}
new ResizeObserver(medir).observe(lienzo);
new IntersectionObserver(function(x){viva=x[0].isIntersecting;if(viva&&!libros.length)llenar();t0=performance.now();if(calma<.35)pedir()},{threshold:.15}).observe(caja);

/* revolver con la mano o el mouse */
var ant=null;
lienzo.addEventListener('pointermove',function(e){var b=lienzo.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*LADO,y=(e.clientY-b.top)/b.height*LADO;if(ant&&e.buttons)empujar(x,y,(x-ant[0])*9,(y-ant[1])*9,62);ant=[x,y]});
lienzo.addEventListener('pointerleave',function(){ant=null});
lienzo.addEventListener('pointerdown',function(e){var b=lienzo.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*LADO,y=(e.clientY-b.top)/b.height*LADO;libros.forEach(function(l){var dx=l.x-x,dy=l.y-y,d=Math.hypot(dx,dy)||1;if(d<130){var f=(130-d)*7;l.vx+=dx/d*f;l.vy+=dy/d*f-260;l.w+=(Math.random()-.5)*10}});P.sonar('toc');calma=0;pedir()});
function empujar(x,y,vx,vy,r){libros.forEach(function(l){var d=Math.hypot(l.x-x,l.y-y);if(d<r){var f=.35*(1-d/r);l.vx+=vx*f;l.vy+=vy*f;l.w+=vx*.004}});calma=0;pedir()}

/* manivela con trinquete: solo avanza hacia la derecha */
var arr=null,diente=0;
function angulo(e){var b=man.getBoundingClientRect();return Math.atan2(e.clientY-b.top-b.height/2,e.clientX-b.left-b.width/2)}
function girar(d){
  if(ocupada||d<=0)return;total+=d;vuelta+=d;brazo.setAttribute('transform','rotate('+total*180/Math.PI+')');
  avance.setAttribute('stroke-dashoffset',LARGO*(1-Math.min(1,vuelta/(2*Math.PI))));
  libros.forEach(function(l){var dx=l.x-C,dy=l.y-C;l.vx+=-dy*d*3.1+(Math.random()-.5)*150*d;l.vy+=dx*d*3.1-Math.random()*(dy>0?620:160)*d;l.w+=d*(Math.random()*5-1)});
  var n=Math.floor(total/(Math.PI/7));if(n!==diente){diente=n;P.sonar('tic');if(navigator.vibrate&&arr)try{navigator.vibrate(6)}catch(_){}}
  calma=0;pedir();if(vuelta>=2*Math.PI)entregar();
}
man.addEventListener('pointerdown',function(e){if(e.button||ocupada)return;arr={a:angulo(e),m:0};caja.classList.add('tomada');try{man.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
man.addEventListener('pointermove',function(e){if(!arr)return;var a=angulo(e),d=a-arr.a;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;arr.a=a;arr.m+=Math.abs(d);if(arr.m>.06)girar(Math.min(d,.9))});
function suelta(){if(!arr)return;var m=arr.m;arr=null;caja.classList.remove('tomada');if(m<.06)sola();else if(!ocupada&&vuelta>0)pista.textContent='¡Vas bien! Sigue girando hasta completar la vuelta.'}
man.addEventListener('pointerup',suelta);man.addEventListener('pointercancel',function(){arr=null;caja.classList.remove('tomada')});
man.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();sola()}else if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();girar(.35)}});
man.addEventListener('click',function(e){if(e.detail===0)sola()});
var auto=0;
function sola(){if(ocupada||auto)return;if(quieto){girar(2*Math.PI);return}var a=performance.now(),falta=2*Math.PI-vuelta+.01,h=0;auto=1;(function f(t){var u=Math.min(1,(t-a)/1250);u=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;girar(falta*Math.max(0,u-h));h=u;if(u<1&&!ocupada)requestAnimationFrame(f);else auto=0})(a)}

function entregar(){
  ocupada=true;caja.classList.add('usada');arr=null;caja.classList.remove('tomada');vuelta=0;
  var b=bolsa();if(b.length>1)b=b.filter(function(l){return l.i!==ultimo});var l=b[Math.random()*b.length|0];ultimo=l.i;
  var cand=libros.filter(function(x){return x.k===l.k}).sort(function(x,y){return y.y-x.y})[0]||libros.slice().sort(function(x,y){return y.y-x.y})[0];
  libros.splice(libros.indexOf(cand),1);cayendo={l:l,k:l.k,x0:cand.x,y0:cand.y,x:cand.x,y:cand.y,a:cand.a,a0:((cand.a+Math.PI)%(2*Math.PI))-Math.PI,t:0,e:1};
  premio.innerHTML='';bandeja.innerHTML='';pista.textContent='¡Ahí viene!';pedir();
  if(!viva){cayendo=null;salir(l)}
}
function salir(l){
  avance.setAttribute('stroke-dashoffset',LARGO);P.sonar('plop');
  bandeja.innerHTML='<button type="button" class="salido" data-ver="'+l.i+'" aria-label="Conocer '+P.esc(P.corto(l))+'"><img src="'+tapa(l.k).src+'" alt=""></button>';
  setTimeout(function(){
    premio.innerHTML='<div class="ganador">'+P.libro(l)+'<div><h3>'+P.esc(P.corto(l))+'</h3><ul class="pistas">'+l.h.slice(0,2).map(function(h){return '<li>'+P.esc(h)+'</li>'}).join('')+'</ul><p class="precio">'+P.precio(l)+'</p><div class="acciones"><button type="button" class="boton" data-ver="'+l.i+'">Conocer esta cita</button></div></div></div>';
    pista.textContent='¿Otra más? Dale otra vuelta a la manivela.';ocupada=false;var b=bolsa();libros.push(nuevo(b[Math.random()*b.length|0].k,-30));calma=0;pedir();
    var q=premio.getBoundingClientRect();if(innerWidth<900&&q.bottom>innerHeight)premio.scrollIntoView({behavior:quieto?'auto':'smooth',block:'nearest'});
  },quieto?0:750);
}
sel.addEventListener('change',function(){premio.innerHTML='';bandeja.innerHTML='';llenar()});
window.MAQUINA={llenar:function(){if(libros.length)llenar()}};
})();
