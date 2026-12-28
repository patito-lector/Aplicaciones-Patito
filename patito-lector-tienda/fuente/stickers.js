/* Dibuja los stickers de Patito: node fuente/stickers.js carpeta_de_la_app carpeta_temporal; después fuente/stickers.py les pone el borde */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const [,,APP,OUT]=process.argv;
const u=(f,m='webp')=>`data:${m};base64,`+fs.readFileSync(f).toString('base64');
const cor=(x,y,s,c='#e5486f',r=0)=>`<svg style="left:${x}px;top:${y}px;width:${s}px;transform:rotate(${r}deg)" viewBox="0 0 24 22"><path fill="${c}" d="M12 21C5 15.5 1 11.800 1 7.200 1 3.800 3.600 1.300 6.800 1.300c2.100 0 4 1.100 5.200 2.900 1.200-1.800 3.100-2.900 5.200-2.900C20.400 1.300 23 3.800 23 7.200c0 4.600-4 8.300-11 13.800z"/><ellipse cx="7" cy="6" rx="2.200" ry="1.500" fill="#fff" opacity=".55" transform="rotate(-30 7 6)"/></svg>`;
const txt=(x,y,s,t,c,r=0)=>`<b style="left:${x}px;top:${y}px;font-size:${s}px;color:${c};transform:rotate(${r}deg)">${t}</b>`;
const rayo=(x,y,s,r,c='#a8577f')=>`<svg style="left:${x}px;top:${y}px;width:${s}px;transform:rotate(${r}deg)" viewBox="0 0 10 24"><path d="M5 2v20" stroke="${c}" stroke-width="5" stroke-linecap="round"/></svg>`;
/* Poses de la lámina, centradas en el espacio sobre la frase */
const pose=(k,s=1)=>`<div style="left:0;top:${-6}px;width:260px;height:212px;display:flex;align-items:flex-end;justify-content:center"><img src="${u(__dirname+'/poses/'+k+'.webp','image/webp')}" style="position:static;max-width:${246*s}px;max-height:${210*s}px"></div>`;
/* Los memes ya traen su frase escrita */
const meme=k=>`<div style="inset:-8px;display:flex;align-items:center;justify-content:center"><img src="${u(__dirname+'/poses/'+k+'.webp','image/webp')}" style="position:static;max-width:268px;max-height:268px"></div>`;
const L={
 leyendo:['Modo lectura','#a8577f',pose('leyendo')],
 destruyo:['Me destruyó','#2b7fae',pose('destruyo')],
 leanlo:['¡Léanlo ya!','#c73d17',pose('leanlo')],
 trasnocho:['Me trasnochó','#4a3a63',pose('trasnocho')+txt(26,28,26,'z','#6d8fc7',-8)+txt(52,4,36,'z','#6d8fc7',8)],
 tension:['¡Qué tensión!','#6b4d94',pose('tension')],
 saga:['Quiero la saga','#1f7a5a',pose('saga')],
 favorito:['Mi favorito','#c93c6b',pose('favorito')+cor(26,40,34,'#e5486f',-14)+cor(204,24,28,'#f07a9b',14)],
 final:['¡Ese final!','#1f7fae',pose('final')+txt(24,10,46,'?','#d8517f',-16)+txt(58,-8,46,'!','#2f9ccc',4)],
 confort:['Reconfortante','#7a5ea8',pose('confort')],
 rabia:['¡Qué rabia!','#b3261e',pose('rabia')+rayo(34,18,13,-40,'#b3261e')+rayo(212,18,13,40,'#b3261e')],
 spoiler:['Sin spoilers','#1f6f7d',pose('spoiler')],
 enamore:['Me enamoré','#c93c6b',pose('enamore')],
 unomas:['Uno más y ya','#8a5a3b',pose('unomas')],
 proximas:['Próximas lecturas','#1f7a5a',pose('proximas')],
 momento:['Mi momento','#c93c6b',pose('momento')],
 notas:['Tomando notas','#1f6f7d',pose('notas')],
 dormir:['Leer y dormir','#4a3a63',pose('dormir')],
 pistas:['Buscando pistas','#8a5a3b',pose('pistas')],
 lluvia:['Día de lluvia','#1f7fae',pose('lluvia')],
 sillon:['No estoy para nadie','#a8577f',pose('sillon')],
 frase:['¡Esta frase!','#c93c6b',pose('frase')],
 feliz:['Feliz leyendo','#a8577f',pose('feliz')],
 invierno:['Lectura de invierno','#2b7fae',pose('invierno')],
 aventura:['¡De aventura!','#1f7a5a',pose('aventura')],
 playlist:['Con playlist','#c93c6b',pose('playlist')],
 cinco:['Cinco minutos más','#6b4d94',pose('cinco')],
 resena:['Mi reseña','#1f6f7d',pose('resena')],
 magia:['¡Pura magia!','#7a5ea8',pose('magia')],
 detalle:['Cada detalle','#9a6b00',pose('detalle')],
 nopresto:['No lo presto','#c73d17',pose('nopresto')],
 eshoy:['','',meme('eshoy')],
 khe:['','',meme('khe')],
 dinero:['','',meme('dinero')],
 sospechoso:['','',meme('sospechoso')],
 cine:['','',meme('cine')],
 texto:['','',meme('texto')],
 ansiedad:['','',meme('ansiedad')],
 fino:['','',meme('fino')],
 sedijo:['','',meme('sedijo')],
 sisoy:['','',meme('sisoy')],
 chisme:['','',meme('chisme')],
 retiro:['','',meme('retiro')],
 quede:['','',meme('quede')],
 bendicion:['','',meme('bendicion')],
 nopuede:['','',meme('nopuede')],
 efe:['','',meme('efe')],
 todobien:['','',meme('todobien')],
 estudioso:['','',meme('estudioso')],
};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:260,height:260},deviceScaleFactor:2});const f=u(APP+'/fonts/croissant-one.woff2','font/woff2');
for(const [k,[t,c,h]] of Object.entries(L)){const fs0=t.length>16?22:t.length>12?25:t.length>9?29:36;
await p.setContent(`<style>@font-face{font-family:C;src:url(${f})}body{margin:0;background:transparent}#a{position:relative;width:260px;height:260px;transform:scale(.9)}#a *{position:absolute}#a b{font:400 30px C;line-height:1}#a svg{overflow:visible}#a path,#a ellipse{position:static}#t{left:0;right:0;bottom:4px;display:flex;justify-content:center;transform:rotate(-3deg)}#a #t span{position:static;background:${c};color:#fff8ea;font:400 ${fs0}px/1 C;padding:10px 18px 9px;border-radius:99px;white-space:nowrap}</style><div id="a">${h}${t?`<div id="t"><span>${t}</span></div>`:""}</div>`);
await p.evaluate(()=>document.fonts.load('30px C').then(()=>Promise.all([...document.images].map(i=>i.decode()))));await p.screenshot({path:OUT+'/'+k+'.png',omitBackground:true});}
await b.close()})();
