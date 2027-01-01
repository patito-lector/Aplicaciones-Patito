const {chromium}=require('playwright'),fs=require('fs');
const DUR={intro:3.3,duda:4.8,guia:8.6,maquina:7.4,cajas:4.8,fin:4.4},FPS=30;
(async()=>{const b=await chromium.launch();for(const e of process.argv[2].split(',')){const solo=process.argv[3]?process.argv[3].split(',').map(Number):null;
const c=await b.newContext({viewport:{width:1080,height:1920},locale:'es-CL',serviceWorkers:'block'}),p=await c.newPage();p.setDefaultTimeout(15000);p.on('pageerror',x=>console.log(e,'ERR',x.message));
await p.route(/googletagmanager|google-analytics|facebook/,r=>r.abort());
await p.addInitScript(()=>{let s=11;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647}});
await p.clock.install();await p.goto('http://localhost:8150/vid/v4.html?e='+e);await p.waitForLoadState('load');await p.evaluate(()=>document.fonts.ready);
const f=p.frames()[1],hay=!!f,dir='v4/f/'+e;fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});
const imgs=()=>f.waitForFunction(()=>[...document.images].filter(i=>{const r=i.getBoundingClientRect();return r.width&&r.top<innerHeight+100&&r.bottom>0&&r.left<innerWidth&&r.right>0}).every(i=>i.complete),null,{timeout:4000,polling:40}).catch(()=>console.log(e,'img lenta'));
if(hay){await p.waitForTimeout(1500);await p.clock.runFor(1500);await f.evaluate(()=>document.getAnimations().forEach(a=>{try{a.finish()}catch(x){}}));await imgs()}
const H=await p.evaluate(()=>Date.now());await p.clock.pauseAt(H+300);
const ease=x=>{x=Math.max(0,Math.min(1,x));return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2};
const hecho={};let dedo=null;
const tap=async(s,t,t0)=>{const k=s+t0;if(t>=t0&&!hecho['p'+k]){hecho['p'+k]=1;const [x,y]=await f.evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]},s);dedo={t0,xy:[220+x*1.641,624+y*1.641]}}
 if(t>=t0+.3&&!hecho[k]){hecho[k]=1;await f.evaluate(s=>document.querySelector(s).click(),s);await imgs()}};
const scr=y=>f.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y),op=n=>`.g-ops li:nth-child(${n})>*`;
for(let i=0;i<Math.round(DUR[e]*FPS);i++){const t=i/FPS;if(solo&&t>Math.max(...solo)+.02)break;
 if(e==='guia'){await tap('.portada .boton',t,1);await tap(op(1),t,2.3);await tap(op(1),t,3.8);await tap(op(1),t,5.2);if(t>6)await scr(420*ease((t-6.2)/1.5))}
 if(e==='maquina'){await tap(op(1),t,1.1);await tap('#manivela',t,2.5);if(t>5.2)await scr((hecho.y??=await f.evaluate(()=>scrollY))+(hecho.d??=await f.evaluate(()=>Math.max(0,document.querySelector('#premio').getBoundingClientRect().bottom-innerHeight+90)))*ease((t-5.2)/.8))}
 if(e==='cajas'){await tap(op(3),t,1);await tap(op(3),t,2.4)}
 await p.clock.runFor(i%3===2?34:33);
 if(hay)await f.evaluate(()=>{document.getAnimations().forEach(a=>{const w=a.__n=(a.__n||0)+1;try{a.pause();a.currentTime=w*1000/30;if(a.currentTime>=a.effect.getComputedTiming().endTime)a.finish()}catch(x){}})});
 await p.evaluate(([t,d])=>{d&&toque(d.xy[0],d.xy[1],(t-d.t0)/.55);document.querySelectorAll('html,body,.esc,.f').forEach(x=>{x.scrollTop=0});return cuadro(t)},[t,dedo]);
 if(!solo||solo.some(x=>Math.round(x*FPS)===i)){if(hay)await imgs();await p.screenshot({path:`${dir}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:93})}}
await c.close();console.log(e,'ok')}await b.close()})().catch(e=>{console.log('FALLA',process.argv[2],e.message.slice(0,400));process.exit(1)})
