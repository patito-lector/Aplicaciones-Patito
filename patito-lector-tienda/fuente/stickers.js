/* Dibuja los stickers de Patito: node fuente/stickers.js carpeta_de_la_app carpeta_temporal; después fuente/stickers.py les pone el borde */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const [,,APP,OUT]=process.argv,TI=path.join(__dirname,'..');
const u=(f,m='webp')=>`data:${m};base64,`+fs.readFileSync(f).toString('base64');
const P=n=>u(APP+'/pomodoro/'+n+'.webp','image/webp'),T=n=>u(TI+'/img/patitos/'+n+'.webp','image/webp');
const cor=(x,y,s,c='#e5486f',r=0)=>`<svg style="left:${x}px;top:${y}px;width:${s}px;transform:rotate(${r}deg)" viewBox="0 0 24 22"><path fill="${c}" d="M12 21C5 15.5 1 11.800 1 7.200 1 3.800 3.600 1.300 6.800 1.300c2.100 0 4 1.100 5.200 2.900 1.200-1.800 3.100-2.900 5.200-2.900C20.400 1.300 23 3.800 23 7.200c0 4.600-4 8.300-11 13.800z"/><ellipse cx="7" cy="6" rx="2.200" ry="1.500" fill="#fff" opacity=".55" transform="rotate(-30 7 6)"/></svg>`;
const gota=(x,y,s,r=0)=>`<svg style="left:${x}px;top:${y}px;width:${s}px;transform:rotate(${r}deg)" viewBox="0 0 20 28"><path fill="#5fb9e6" d="M10 1c4 7 8 11 8 16.500A8 8.500 0 0 1 10 27a8 8.500 0 0 1-8-9.500C2 12 6 8 10 1z"/><path d="M6 17c0 3 1.500 4.700 3.500 5.500" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/></svg>`;
const est=(x,y,s,c='#f5b81c',r=0)=>`<svg style="left:${x}px;top:${y}px;width:${s}px;transform:rotate(${r}deg)" viewBox="0 0 24 24"><path fill="${c}" stroke="${c}" stroke-width="1.500" stroke-linejoin="round" d="M12 2l3 6.500 7 .9-5.200 4.800 1.400 7L12 17.700 5.800 21.200l1.400-7L2 9.400l7-.9z"/></svg>`;
const fuego=(x,y,s)=>`<svg style="left:${x}px;top:${y}px;width:${s}px" viewBox="0 0 24 30"><path fill="#ee5a24" d="M13 1c1 6 9 9 9 18a10 10 0 0 1-20 0c0-5 3-7 4-11 2 1 3 3 3 5 3-3 4-7 4-12z"/><path fill="#ffc83d" d="M12 14c1 4 5 5 5 9a5 5 0 0 1-10 0c0-3 2-4 2-6 1.500.5 2 1.500 2 2.500 1-1.500 1.200-3.500 1-5.500z"/></svg>`;
const txt=(x,y,s,t,c,r=0)=>`<b style="left:${x}px;top:${y}px;font-size:${s}px;color:${c};transform:rotate(${r}deg)">${t}</b>`;
const rayo=(x,y,s,r,c='#a8577f')=>`<svg style="left:${x}px;top:${y}px;width:${s}px;transform:rotate(${r}deg)" viewBox="0 0 10 24"><path d="M5 2v20" stroke="${c}" stroke-width="5" stroke-linecap="round"/></svg>`;
/* Patito de pie, con otros ojos si hace falta */
const pie=(o,x=62,h=212)=>{const w=h*560/864;return `<div style="left:${x}px;top:4px;width:${w}px;height:${h}px"><img src="${P('patito')}" style="width:100%">${o?`<img src="${P('stand_'+o)}" style="left:29.580%;top:12.060%;width:${o==='happy'?36.110:36.250}%">`:''}</div>`;};
const tema=(n,x=36,w=188,y=14)=>`<img src="${T(n)}" style="left:${x}px;top:${y}px;width:${w}px">`;
/* Poses de la lámina, centradas en el espacio sobre la frase */
const pose=(k,s=1)=>`<div style="left:0;top:${-6}px;width:260px;height:212px;display:flex;align-items:flex-end;justify-content:center"><img src="${u(__dirname+'/poses/'+k+'.webp','image/webp')}" style="position:static;max-width:${246*s}px;max-height:${210*s}px"></div>`;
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
 ame:['¡Lo amé!','#c93c6b',pie('happy')+cor(14,40,48,'#e5486f',-16)+cor(196,22,40,'#f07a9b',14)+cor(206,92,28,'#e5486f',8)+cor(30,108,26,'#f07a9b',-10)],
 llore:['Lloré','#2b7fae',pie('closed')+gota(92,56,17,6)+gota(144,58,17,-6)+gota(70,92,20,14)+gota(166,96,20,-14)+gota(40,60,16,24)+gota(200,66,16,-24)],
 nopare:['No pude parar','#a8577f',`<img src="${P('hold')}" style="left:72px;top:2px;width:124px">`+rayo(40,40,13,-52)+rayo(30,82,13,-84)+rayo(206,40,13,52)+rayo(216,82,13,84)],
 capitulo:['Un capítulo más','#8a5a3b',tema('cozy',30,200,6)+txt(196,2,32,'z','#6d8fc7',10)+txt(222,-12,24,'z','#6d8fc7',14)],
 miedo:['¡Qué miedo!','#4a3a63',tema('vintage',34,190,8)+txt(196,20,58,'!','#6b4d94',12)+txt(222,34,44,'!','#6b4d94',18)],
 sabia:['¡Lo sabía!','#1f6f7d',tema('misterio',34,196,8)+est(212,16,28,'#f5b81c',12)+est(12,104,22,'#f5b81c',-12)],
 epico:['¡Épico!','#1f7a5a',tema('fantasia',40,188,8)+est(26,26,34,'#f5b81c',-14)+est(216,104,26,'#f5b81c',14)+est(18,96,20,'#7cc9a8',8)],
 suspiro:['Suspiros','#c93c6b',tema('romance',38,188,8)+cor(20,34,34,'#f07a9b',-14)+cor(206,20,26,'#f07a9b',14)+cor(222,70,18,'#e5486f',10)],
 risa:['Me reí tanto','#1f7fae',tema('romcom',38,190,8)+txt(2,34,34,'ja','#d8517f',-18)+txt(204,18,34,'ja','#2f9ccc',14)+txt(214,72,24,'ja','#d8517f',10)],
 obra:['Obra maestra','#9a6b00',tema('romantasy',38,190,10)+est(14,44,30,'#f5b81c',-14)+est(214,30,36,'#f5b81c',12)+est(220,96,20,'#f5b81c',8)],
 picante:['Picante','#c73d17',tema('dark',38,190,8)+fuego(10,64,50)+fuego(204,44,42)],
 meh:['No era para mí','#6f6b64',`<div style="left:64px;top:18px;width:132px;height:204px"><img src="${P('bolita')}" style="width:100%"><img src="${P('stand_closed')}" style="left:29.580%;top:12.060%;width:36.250%"></div>`+txt(204,18,40,'…','#8a857d')]
};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:260,height:260},deviceScaleFactor:2});const f=u(APP+'/fonts/croissant-one.woff2','font/woff2');
for(const [k,[t,c,h]] of Object.entries(L)){const fs0=t.length>12?25:t.length>9?29:36;
await p.setContent(`<style>@font-face{font-family:C;src:url(${f})}body{margin:0;background:transparent}#a{position:relative;width:260px;height:260px;transform:scale(.9)}#a *{position:absolute}#a b{font:400 30px C;line-height:1}#a svg{overflow:visible}#a path,#a ellipse{position:static}#t{left:0;right:0;bottom:4px;display:flex;justify-content:center;transform:rotate(-3deg)}#a #t span{position:static;background:${c};color:#fff8ea;font:400 ${fs0}px/1 C;padding:10px 18px 9px;border-radius:99px;white-space:nowrap}</style><div id="a">${h}<div id="t"><span>${t}</span></div></div>`);
await p.evaluate(()=>document.fonts.load('30px C').then(()=>Promise.all([...document.images].map(i=>i.decode()))));await p.screenshot({path:OUT+'/'+k+'.png',omitBackground:true});}
await b.close()})();
