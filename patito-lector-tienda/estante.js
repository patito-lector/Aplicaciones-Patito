/* Dibuja los lomos del librero: tela o cuero, nervios, letras estampadas, etiqueta de biblioteca */
(function(){
'use strict';
var DIB={
corazon:'M12 21C5 15 2 11.500 2 7.800 2 4.800 4.300 3 6.800 3 9 3 11 4.200 12 6.200 13 4.200 15 3 17.200 3 19.700 3 22 4.800 22 7.800 22 11.500 19 15 12 21z',
corona:'M3 18 2 7l5.500 4.500L12 4l4.500 7.500L22 7l-1 11zM3.500 20h17v2h-17z',
sol:'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM11 1h2v4h-2zM11 19h2v4h-2zM1 11h4v2H1zM19 11h4v2h-4zM4 5.400 5.400 4l2.800 2.800-1.400 1.400zM15.800 17.200l1.400-1.400L20 18.600 18.600 20zM18.600 4 20 5.400l-2.800 2.800-1.400-1.400zM6.800 15.800l1.400 1.400L5.400 20 4 18.600z',
espadas:'M2 2l13 13-1.500 1.500L2 4.500zM22 2 9 15l1.500 1.500L22 4.500zM14 18l4.500-4.500L20 15l-1.300 1.300L22 19.600 19.600 22l-3.300-3.300L15.500 19.500zM10 18l-4.500-4.500L4 15l1.300 1.300L2 19.600 4.400 22l3.300-3.300.8.800z',
gota:'M12 1.500C8 8 5 11.500 5 15a7 7 0 0 0 14 0c0-3.500-3-7-7-13.500z',
reloj:'M5 2h14v3l-5.500 7L19 19v3H5v-3l5.500-7L5 5z',
cerradura:'M12 2a7 7 0 0 0-3.500 13L6.500 22h11l-2-7A7 7 0 0 0 12 2z',
luna:'M15 2a10 10 0 1 0 7 14A9 9 0 0 1 15 2z',
destello:'M12 1l2.600 8.400L23 12l-8.400 2.600L12 23l-2.600-8.400L1 12l8.400-2.600z',
taza:'M3 9h14v2h2a3.500 3.500 0 0 1 0 7h-2.500A6 6 0 0 1 11 21H9a6 6 0 0 1-6-6zM17 13v3h2a1.500 1.500 0 0 0 0-3zM6 2h2v5H6zM11 2h2v5h-2z',
venus:'M12 1a7 7 0 0 0-1.500 13.800V17H7v3h3.500v3h3v-3H17v-3h-3.500v-2.200A7 7 0 0 0 12 1zm0 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8z',
arco:'M12 1C7 5 5 9 5 14v8h14v-8c0-5-2-9-7-13zM11 8v5H7.600C7.800 11 9 9.400 11 8zM13 8c2 1.400 3.200 3 3.400 5H13zM7.500 15H11v5H7.500zM13 15h3.500v5H13z',
daga:'M11 1h2l1.200 13H18v2.200h-4.800V22h-2.400v-5.800H6V14h3.800z',
pluma:'M21 2C12 3 6 8 5 16l-2 5 1.500.8L7 17c7 0 12-6 14-15z',
libro:'M2 4c4-1 7 0 9.300 2v15C9 19.500 6 18.500 2 19.500zM22 4c-4-1-7 0-9.300 2v15c2.300-1.500 5.300-2.500 9.300-1.500z',
fuego:'M12 1c1 5 7 7 7 14a7 7 0 0 1-14 0c0-3 1.500-5 3.500-7 .3 2 1 3 2 3.500C11 8 11 4 12 1z'};
/* m: material, n: nervios, t: tinta (oro, plata u otro color), p: placa detrás del título, g: grabado */
var EST={
romance:{m:'cuero',n:1,t:'oro',c:'#b75b86',g:'corazon'},fantasia:{m:'cuero',n:1,t:'oro',c:'#3f7a5e',g:'corona'},domingo:{m:'tela',t:'#5a3300',c:'#f0c04a',g:'sol'},
enemies:{m:'tela',t:'oro',c:'#ad2c3d',p:'#2a1015',g:'espadas'},drama:{m:'tela',t:'#4a1a08',c:'#e0835d',g:'gota'},historica:{m:'cuero',n:1,t:'oro',c:'#1f4682',g:'reloj'},
misterio:{m:'tela',t:'plata',c:'#1f626b',p:'#0e2f36',g:'cerradura'},sobrenatural:{m:'cuero',t:'plata',c:'#352f66',g:'luna'},romcom:{m:'tela',t:'#8a2358',c:'#f2b1d0',g:'destello'},
cozy:{m:'tela',t:'#3a220f',c:'#c0a082',g:'taza'},lgbt:{m:'tela',t:'#43203a',c:'#f6ecdd',g:'corazon',arco:1},feminismo:{m:'tela',t:'oro',c:'#6d4394',g:'venus'},
gotico:{m:'cuero',n:1,t:'oro',c:'#651d22',g:'arco'},dark:{m:'cuero',n:1,t:'#f0808d',c:'#1e191d',g:'daga'},vintage:{m:'cuero',t:'oro',c:'#c08a5b',p:'#54290f',g:'pluma',viejo:1},
ingles:{m:'tela',t:'#4b2160',c:'#caa0d8',g:'libro'},erotico:{m:'cuero',t:'oro',c:'#7a1233',g:'fuego'}};
var ORO=['#8d5f1d','#e9c472','#fff1c4','#d5a24a','#f6dc9c'],PLATA=['#76838d','#dfe8ec','#ffffff','#aebcc4','#eef4f6'];
var tramas={};
function trama(q){
  if(tramas[q])return tramas[q];var N=192,c=document.createElement('canvas'),x,y,i,s=9;c.width=c.height=N;var g=c.getContext('2d'),d=g.createImageData(N,N);
  function az(){s=s*16807%2147483647;return s/2147483647}
  var M=48,b=[];for(i=0;i<M*M;i++)b.push(az());
  function suave(u,v,k){u=u/N*k;v=v/N*k;var a=u|0,e=v|0,f=u-a,h=v-e;f=f*f*(3-2*f);h=h*h*(3-2*h);function B(p,r){return b[(r%k)*M+(p%k)]}return (B(a,e)*(1-f)+B(a+1,e)*f)*(1-h)+(B(a,e+1)*(1-f)+B(a+1,e+1)*f)*h}
  for(y=0;y<N;y++)for(x=0;x<N;x++){i=(y*N+x)*4;var v;
    if(q==='tela'){var h=(x>>1)%2,w=(y>>1)%2;v=128+(h^w?26:-22)+(x%2?7:-7)+(az()-.5)*52+(suave(x,y,12)-.5)*26}
    else{var a=suave(x,y,48),e=suave(x,y,24);v=128+(Math.abs(a-.5)<.09?-42:12)+(e-.5)*54+(az()-.5)*20}
    d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}
  g.putImageData(d,0,0);return tramas[q]=c;
}
function mezcla(c,o,k){function h(s){return[1,3,5].map(function(i){return parseInt(s.substr(i,2),16)})}var a=h(c),b=h(o);return 'rgb('+a.map(function(v,i){return Math.round(v+(b[i]-v)*k)}).join()+')'}
function metal(g,t,x0,y0,x1,y1){if(t!=='oro'&&t!=='plata')return t;var q=g.createLinearGradient(x0,y0,x1,y1),p=t==='oro'?ORO:PLATA;[.0,.22,.45,.68,1].forEach(function(s,i){q.addColorStop(s,p[i===0?1:i])});return q}
function curva(g,y,w,b,x){x=x||0;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(w/2,y+b*2,w-x,y)}
function lienzo(c,w,h){var e=Math.min(3,Math.max(2,devicePixelRatio||1));c.width=Math.round(w*e);c.height=Math.round(h*e);var g=c.getContext('2d');g.setTransform(e,0,0,e,0,0);g.clearRect(0,0,w,h);g.lineCap='round';return g}
var LETRA='"Croissant One",Georgia,serif';

/* título vertical en una o dos líneas, lo más grande que quepa */
function titulo(g,txt,cx,y0,y1,ancho,tinta){
  var L=y1-y0,op=[[txt]],p=txt.split(' ');for(var i=1;i<p.length;i++)op.push([p.slice(0,i).join(' '),p.slice(i).join(' ')]);
  var mejor=null;op.forEach(function(l){var f=l.length===1?Math.min(27,ancho*.56):Math.min(24,ancho*.385);for(;f>9;f-=.5){g.font='400 '+f+'px '+LETRA;if(Math.max.apply(0,l.map(function(t){return g.measureText(t).width}))<=L)break}if(!mejor||f>mejor.f+(l.length>1?1.5:0))mejor={l:l,f:f}});
  g.font='400 '+mejor.f+'px '+LETRA;var a=Math.max.apply(0,mejor.l.map(function(t){return g.measureText(t).width}));
  g.save();g.translate(cx,y0+(L-a)/2);g.rotate(Math.PI/2);g.textBaseline='middle';g.textAlign='center';
  mejor.l.forEach(function(t,i){var y=(i-(mejor.l.length-1)/2)*mejor.f*1.06+mejor.f*.04,m=tinta==='oro'||tinta==='plata';
    g.fillStyle=m?'rgba(0,0,0,.55)':'rgba(255,255,255,.35)';g.fillText(t,a/2+.9,y-.2+(m?-.9:-.8));g.fillStyle=metal(g,tinta,0,-mejor.f*.6,0,mejor.f*.6);
    if(m){var q=g.createLinearGradient(0,y-mejor.f*.5,0,y+mejor.f*.5),P=tinta==='oro'?ORO:PLATA;q.addColorStop(0,P[1]);q.addColorStop(.45,P[2]);q.addColorStop(1,P[4]);g.fillStyle=q}
    g.fillText(t,a/2,y)});
  g.restore();return a;
}
function grabado(g,k,cx,cy,t,tinta){g.save();g.translate(cx-t/2,cy-t/2);g.scale(t/24,t/24);var p=new Path2D(DIB[k]);g.save();g.translate(.8,1);g.fillStyle='rgba(0,0,0,.35)';if(tinta==='oro'||tinta==='plata')g.fill(p,'evenodd');g.restore();g.fillStyle=metal(g,tinta,0,0,24,24);g.fill(p,'evenodd');g.restore()}
function etiqueta(g,n,cx,y,w,h,b){
  g.save();g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=2.5;g.shadowOffsetY=1;g.beginPath();g.moveTo(cx-w/2,y);g.quadraticCurveTo(cx,y+b*2,cx+w/2,y);g.lineTo(cx+w/2,y+h);g.quadraticCurveTo(cx,y+h+b*2,cx-w/2,y+h);g.closePath();g.fillStyle='#fbf3df';g.fill();g.restore();
  g.strokeStyle='rgba(150,60,90,.55)';g.lineWidth=1;g.beginPath();g.moveTo(cx-w/2+2,y+3);g.quadraticCurveTo(cx,y+3+b*2,cx+w/2-2,y+3);g.stroke();
  g.fillStyle='#3a1b31';g.textAlign='center';g.textBaseline='alphabetic';g.font='700 '+Math.min(17,h*.8)+'px "Josefin Sans",sans-serif';g.fillText(n,cx,y+h*.8+b);
}
function sombreado(g,w,h){
  var q=g.createLinearGradient(0,0,w,0);[[0,.62],[.05,.34],[.14,.1],[.26,0],[.62,0],[.82,.16],[.94,.4],[1,.68]].forEach(function(p){q.addColorStop(p[0],'rgba(22,6,18,'+p[1]+')')});g.fillStyle=q;g.fillRect(0,0,w,h);
  q=g.createLinearGradient(0,0,w,0);[[.12,0],[.3,.26],[.36,.3],[.5,.07],[.7,0]].forEach(function(p){q.addColorStop(p[0],'rgba(255,248,230,'+p[1]+')')});g.fillStyle=q;g.fillRect(0,0,w,h);
  q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(255,245,220,.12)');q.addColorStop(.3,'rgba(0,0,0,0)');q.addColorStop(.8,'rgba(20,5,15,.05)');q.addColorStop(1,'rgba(20,5,15,.42)');g.fillStyle=q;g.fillRect(0,0,w,h);
}
function lomo(c,id,txt,n,w,h){
  var g=lienzo(c,w,h),e=EST[id],sup=Math.max(6,Math.min(11,w*.17)),b=Math.max(1.6,w*.05),i,y;
  /* canto superior: tapas y hojas */
  g.fillStyle=mezcla(e.c,'#000000',.45);g.beginPath();g.moveTo(.5,sup+3);g.lineTo(4,1);g.lineTo(w-4,1);g.lineTo(w-.5,sup+3);g.fill();
  var q=g.createLinearGradient(0,1,0,sup+3);q.addColorStop(0,'#cdb894');q.addColorStop(1,'#fff6df');g.fillStyle=q;g.beginPath();g.moveTo(3.5,sup+4);g.lineTo(6.500,2.200);g.lineTo(w-6.500,2.200);g.lineTo(w-3.500,sup+4);g.fill();
  g.strokeStyle='rgba(110,75,40,.32)';g.lineWidth=.5;for(i=7;i<w-6;i+=1.9){g.beginPath();g.moveTo(i,2.4);g.lineTo(w/2+(i-w/2)*1.12,sup+4);g.stroke()}
  /* cuerpo */
  g.save();g.beginPath();g.moveTo(0,sup+1);g.quadraticCurveTo(w/2,sup+1+b*2,w,sup+1);g.lineTo(w,h-b);g.quadraticCurveTo(w/2,h+b*.9,0,h-b);g.closePath();g.clip();
  g.fillStyle=e.c;g.fillRect(0,0,w,h);
  if(e.arco){var co=['#e2566d','#f0924d','#f3cf4e','#63b578','#4d8fd0','#8b62b8'],a=Math.max(4,h*.021);[sup+h*.045,h-h*.05-a*6-(h<215?25:0)-26].forEach(function(o,j){if(j&&h<235)return;co.forEach(function(k,i){g.strokeStyle=k;g.lineWidth=a+.6;curva(g,o+a*(i+.5),w,b);g.stroke()})})}
  g.globalCompositeOperation='overlay';g.globalAlpha=e.m==='tela'?.62:.78;g.fillStyle=g.createPattern(trama(e.m),'repeat');g.save();g.scale(.5,.5);g.fillRect(0,0,w*2,h*2);g.restore();g.globalAlpha=1;g.globalCompositeOperation='source-over';
  if(e.viejo){for(i=0;i<16;i++){g.fillStyle='rgba(255,232,196,'+(.05+i%4*.03)+')';g.beginPath();g.ellipse((i*37)%w,(i*83)%h,3+i%5*2,1+i%3,i,0,7);g.fill()}}
  /* distribución */
  var alt=h-sup,tag=Math.max(18,Math.min(25,h*.082)),pie=h-alt*.055-tag-b*2,ini=sup+alt*.085,mg=h>215&&w>38?Math.min(w*.46,24):0,fin=pie-(mg?mg+alt*.075:alt*.03);
  if(e.arco)ini=sup+h*.045+Math.max(4,h*.021)*6+7;
  function filete(y,gr){g.lineWidth=gr+.8;g.strokeStyle='rgba(0,0,0,.3)';curva(g,y+.8,w,b);g.stroke();g.lineWidth=gr;g.strokeStyle=metal(g,e.t,0,0,w,0);curva(g,y,w,b);g.stroke()}
  function nervio(y){var t=Math.max(4.500,h*.019);g.lineCap='butt';g.lineWidth=t+4;g.strokeStyle='rgba(10,0,8,.28)';curva(g,y+2.200,w,b);g.stroke();g.lineWidth=t;g.strokeStyle=e.c;curva(g,y,w,b);g.stroke();g.lineWidth=t*.42;g.strokeStyle='rgba(255,240,220,.42)';curva(g,y-t*.24,w,b);g.stroke();g.lineWidth=t*.34;g.strokeStyle='rgba(10,0,8,.38)';curva(g,y+t*.36,w,b);g.stroke();filete(y-t/2-3.500,1);filete(y+t/2+4,1)}
  if(e.p){var y0=ini-3,y1=fin+3;g.save();g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=2;g.beginPath();g.moveTo(0,y0);g.quadraticCurveTo(w/2,y0+b*2,w,y0);g.lineTo(w,y1);g.quadraticCurveTo(w/2,y1+b*2,0,y1);g.closePath();g.fillStyle=e.p;g.fill();g.restore();filete(y0+4,1.3);filete(y1-4,1.3);ini+=6;fin-=5}
  if(!e.arco){if(e.n){nervio(sup+alt*.055);nervio(pie-alt*.022);if(mg)nervio(fin+alt*.012);ini+=5;fin-=5}else if(!e.p){filete(sup+alt*.035,2);filete(sup+alt*.053,.9);if(mg)filete(fin+alt*.02,.9)}else filete(sup+alt*.04,1.6)}
  filete(h-alt*.03-b,1.6);
  titulo(g,txt,w/2,ini+b,fin,w,e.t);
  if(mg)grabado(g,e.g,w/2,(fin+pie)/2+b+(e.n?1:3),mg,e.t);
  etiqueta(g,n,w/2,pie+1,Math.min(w*.7,34),tag,b*.7);
  sombreado(g,w,h);
  g.lineWidth=1.2;g.strokeStyle='rgba(255,245,225,.5)';curva(g,sup+1.800,w,b,2);g.stroke();
  g.restore();
  /* cabezada de hilo */
  g.lineWidth=2;g.lineCap='butt';g.setLineDash([2,2]);g.strokeStyle='#fff3d8';curva(g,sup+.4,w,b,4);g.stroke();g.setLineDash([]);
}
function caja4(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function lector(c,txt,n,w,h){
  var g=lienzo(c,w,h),q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#565b66');q.addColorStop(.4,'#2f333c');q.addColorStop(1,'#1d2026');caja4(g,1,1,w-2,h-1,8);g.fillStyle=q;g.fill();g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=1;caja4(g,1.700,1.700,w-3.400,h-3,7.500);g.stroke();
  var m=Math.max(5,w*.1),pb=Math.max(15,h*.085);q=g.createLinearGradient(m,0,w-m,h);q.addColorStop(0,'#f6f3ea');q.addColorStop(1,'#d9d5c8');g.save();caja4(g,m,m+1,w-2*m,h-m-pb,2);g.fillStyle=q;g.fill();g.clip();
  titulo(g,txt,w/2,m+8,h-pb-34,w*.9,'#2a2d34');g.fillStyle='rgba(255,255,255,.28)';g.beginPath();g.moveTo(w*.5,0);g.lineTo(w,0);g.lineTo(w,h*.5);g.lineTo(w*.1,h);g.lineTo(-w*.1,h);g.fill();g.restore();
  g.strokeStyle='rgba(0,0,0,.55)';g.lineWidth=1;caja4(g,m,m+1,w-2*m,h-m-pb,2);g.stroke();
  g.fillStyle='#2a2d34';g.font='700 '+Math.min(17,w*.3)+'px "Josefin Sans",sans-serif';g.textAlign='center';g.fillText(n,w/2,h-pb-9);
  g.beginPath();g.arc(w/2,h-pb/2,Math.min(4.500,pb*.26),0,7);g.strokeStyle='#8b919c';g.lineWidth=1.3;g.stroke();
}
function cajita(c,txt,n,w,h){
  var g=lienzo(c,w,h),lazo=Math.min(30,w*.42),y=lazo*.8,ht=Math.max(20,(h-y)*.17),q;
  /* cuerpo de cartón */
  g.save();caja4(g,3,y+4,w-6,h-y-4,2);g.clip();q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,'#a87741');q.addColorStop(.2,'#d2a067');q.addColorStop(.7,'#c9955b');q.addColorStop(1,'#93642f');g.fillStyle=q;g.fillRect(0,0,w,h);
  g.globalCompositeOperation='overlay';g.globalAlpha=.5;g.fillStyle=g.createPattern(trama('cuero'),'repeat');g.fillRect(0,0,w,h);g.globalAlpha=1;g.globalCompositeOperation='source-over';
  q=g.createLinearGradient(0,y+ht,0,h);q.addColorStop(0,'rgba(50,20,5,.55)');q.addColorStop(.09,'rgba(50,20,5,0)');q.addColorStop(.85,'rgba(50,20,5,0)');q.addColorStop(1,'rgba(50,20,5,.4)');g.fillStyle=q;g.fillRect(0,y+ht,w,h);
  /* etiqueta con el nombre */
  var ex=w*.17,ey=y+ht+7,ew=w-2*ex,eh=h-ey-9;g.restore();g.save();g.shadowColor='rgba(50,20,0,.5)';g.shadowBlur=3;g.shadowOffsetY=1;caja4(g,ex,ey,ew,eh,3);g.fillStyle='#fbf3df';g.fill();g.restore();g.strokeStyle='rgba(168,57,111,.6)';g.lineWidth=1;caja4(g,ex+3,ey+3,ew-6,eh-6,2);g.stroke();
  titulo(g,txt,w/2,ey+6,ey+eh-24,Math.min(ew*1.25,48),'#7c2450');g.fillStyle='#3a1b31';g.font='700 '+Math.min(17,w*.28)+'px "Josefin Sans",sans-serif';g.textAlign='center';g.textBaseline='alphabetic';g.fillText(n,w/2,ey+eh-9);
  /* tapa */
  g.save();caja4(g,0,y,w,ht,3);g.clip();q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,'#b76289');q.addColorStop(.3,'#eeb0cc');q.addColorStop(.7,'#dc92b5');q.addColorStop(1,'#a5527a');g.fillStyle=q;g.fillRect(0,0,w,h);q=g.createLinearGradient(0,y,0,y+ht);q.addColorStop(0,'rgba(255,255,255,.4)');q.addColorStop(.16,'rgba(255,255,255,0)');q.addColorStop(1,'rgba(70,10,40,.28)');g.fillStyle=q;g.fillRect(0,0,w,h);
  var cw=w*.2;q=g.createLinearGradient(w/2-cw/2,0,w/2+cw/2,0);q.addColorStop(0,'#fff9ec');q.addColorStop(.5,'#f3dfb9');q.addColorStop(1,'#fff6e2');g.fillStyle=q;g.fillRect(w/2-cw/2,0,cw,h);g.restore();
  /* lazo */
  [-1,1].forEach(function(s){g.save();g.translate(w/2,y+1);g.scale(s,1);q=g.createLinearGradient(0,-lazo*.7,lazo*.9,0);q.addColorStop(0,'#fffaf0');q.addColorStop(.55,'#f0d9ae');q.addColorStop(1,'#d9b87f');g.fillStyle=q;g.strokeStyle='rgba(140,95,40,.55)';g.lineWidth=.8;g.beginPath();g.moveTo(0,-1);g.bezierCurveTo(lazo*.2,-lazo,lazo*1.05,-lazo*.95,lazo*.95,-lazo*.36);g.bezierCurveTo(lazo*.9,0,lazo*.3,0,0,-1);g.fill();g.stroke();g.beginPath();g.moveTo(1,-2);g.quadraticCurveTo(lazo*.4,-lazo*.5,lazo*.72,-lazo*.5);g.stroke();g.beginPath();g.moveTo(0,-1);g.lineTo(lazo*.5,lazo*.5);g.lineTo(lazo*.26,lazo*.52);g.closePath();g.fill();g.stroke();g.restore()});
  g.fillStyle='#f6e2bc';caja4(g,w/2-4,y-5,8,9,3);g.fill();g.strokeStyle='rgba(140,95,40,.6)';g.stroke();
}
window.ESTANTE={dibujar:function(b){var c=b.firstChild,w=b.clientWidth,h=b.clientHeight,d=b.dataset;if(!w||!h)return;if(d.formato==='e')lector(c,d.t,d.n,w,h);else if(d.formato==='c')cajita(c,d.t,d.n,w,h);else lomo(c,d.cat,d.t,d.n,w,h)}};
})();
