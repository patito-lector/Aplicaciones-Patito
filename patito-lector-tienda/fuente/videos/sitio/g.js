const {chromium}=require('playwright');const fs=require('fs');
const DUR={intro:2.8,inicio:4,libros:3.8,maquina:6.4,stand:5,ebooks:3.4,cita:4,fin:3.8},FPS=30;
(async()=>{const b=await chromium.launch();for(const e of process.argv[2].split(',')){const solo=process.argv[3]?process.argv[3].split(',').map(Number):null;
const c=await b.newContext({viewport:{width:1080,height:1920},locale:'es-CL',serviceWorkers:'block'});const p=await c.newPage();p.on('pageerror',x=>console.log(e,'ERR',x.message.slice(0,120)));
await p.route('https://patitolector.cl/__v/**',r=>{const n=new URL(r.request().url()).pathname.slice(5);r.fulfill({path:n==='v.html'?'sit/v.html':'wp/vid/'+n})});
await p.route(/googletagmanager|google-analytics|facebook/,r=>r.abort());
await p.clock.install();await p.goto('https://patitolector.cl/__v/v.html?e='+e,{waitUntil:'load',timeout:45000});await p.evaluate(()=>document.fonts.ready);
const f=p.frames()[1],hay=!!f;const dir='sit/f/'+e;fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});
const imgs=()=>f.waitForFunction(()=>[...document.images].filter(i=>{const r=i.getBoundingClientRect();return r.width&&r.top<innerHeight+100&&r.bottom>0&&r.left<innerWidth&&r.right>0}).every(i=>i.complete),null,{timeout:4000,polling:40}).catch(()=>console.log(e,'img lenta'));
const scr=y=>f.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);
let y0=0;if(hay){await p.waitForTimeout(1500);if(e==='cita')y0=await f.evaluate(()=>{const s=document.querySelector('#real-sigue').getBoundingClientRect();return s.bottom+scrollY-560});if(e==='maquina')y0=await f.evaluate(()=>{const s=document.querySelector('#manivela').getBoundingClientRect();return s.top+scrollY-430});if(e==='stand')y0=150;if(e==='ebooks')y0=0;await scr(y0);await p.waitForTimeout(900);await imgs()}
await p.clock.pauseAt(new Date(await p.evaluate(()=>Date.now())+50));
const ease=x=>{x=Math.max(0,Math.min(1,x));return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2};
const hecho={};let dedo=null;const tap=async(k,s,t,t0)=>{if(t>=t0&&!hecho['p'+k]){hecho['p'+k]=1;const xy=await f.evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]},s);dedo={t0,xy:[220+xy[0]*1.641,624+xy[1]*1.641]}}if(t>=t0+.25&&!hecho[k]){hecho[k]=1;await f.evaluate(s=>document.querySelector(s).click(),s)}};
for(let i=0;i<Math.round(DUR[e]*FPS);i++){const t=i/FPS;
 if(e==='inicio'){await tap('a','#cl-despues',t,.9);await tap('b','#cl-despues',t,2);await tap('c','#cl-despues',t,3)}
 if(e==='libros')await scr(1500*ease((t-.8)/2.8));
 if(e==='maquina'){await tap('m','#manivela',t,.8);if(t>=4.2){if(!hecho.y)hecho.y=1+await f.evaluate(()=>scrollY);await scr(hecho.y-1+150*ease((t-4.2)/.7))}}
 if(e==='stand'){await scr(y0+(t<2.4?330*ease((t-.8)/1.2):330*(1-ease((t-2.2)/.5))));await tap('a','#stand-antes',t,2.9)}
 if(e==='ebooks'){await tap('a','#eb-sigue',t,.9);await tap('b','#eb-sigue',t,2)}
 if(e==='cita'){await tap('a','#real-sigue',t,.9);await tap('b','#real-sigue',t,1.9);await tap('c','#real-sigue',t,2.9)}
 await p.clock.runFor(i%3===2?34:33);
 if(hay)await f.evaluate(()=>{document.getAnimations().forEach(a=>{const w=a.__n=(a.__n||0)+1;try{a.pause();a.currentTime=w*1000/30;if(a.currentTime>=a.effect.getComputedTiming().endTime)a.finish()}catch(x){}})});
 await p.evaluate(([t,d])=>{const k=d?(t-d.t0)/.55:0;if(d)toque(d.xy[0],d.xy[1],k);document.querySelectorAll('html,body,.esc,.f').forEach(x=>{x.scrollTop=0});return cuadro(t)},[t,dedo]);
 if(hay&&(i%6===0||(dedo&&t-dedo.t0<.9&&e!=='maquina')))await imgs();
 if(!solo||solo.some(x=>Math.round(x*FPS)===i))await p.screenshot({path:`${dir}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:93});}
await c.close();console.log(e,'ok')}await b.close()})().catch(e=>{console.log('FALLA',process.argv[2],e.message.slice(0,400));process.exit(1)})
