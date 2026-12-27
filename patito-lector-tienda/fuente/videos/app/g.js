const {chromium}=require('playwright');const fs=require('fs');const books=JSON.parse(fs.readFileSync('vid/books.json'));
const DUR={intro:2.8,librero:3.6,buscar:4.6,ano:3.4,club:5.4,pomo:5,fin:3.6};const FPS=30;
(async()=>{const b=await chromium.launch();for(const e of process.argv[2].split(',')){const solo=process.argv[3]?process.argv[3].split(',').map(Number):null;
const c=await b.newContext({viewport:{width:1080,height:1920},locale:'es-CL',serviceWorkers:'block'});const p=await c.newPage();p.on('pageerror',x=>console.log(e,'ERR',x.message));
await p.addInitScript(bs=>{localStorage.setItem('patito-lector:v1',JSON.stringify({books:bs,goals:{2026:15}}));localStorage.setItem('patito-lector:v1:aviso13','1')},books);
if(e==='pomo')await p.clock.install();await p.goto('http://localhost:8150/vid/v.html?e='+e);await p.waitForLoadState('networkidle');await p.evaluate(()=>document.fonts.ready);
const f=p.frames()[1];const hay=!!f;const dir='vid/f/'+e;fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});
const imgs=()=>f.waitForFunction(()=>[...document.images].filter(i=>{const r=i.getBoundingClientRect();return r.width&&r.top<innerHeight&&r.bottom>0}).every(i=>i.complete),null,{timeout:8000}).catch(()=>console.log(e,'img lenta'));
const clic=s=>f.evaluate(s=>document.querySelector(s).click(),s);
const pos=s=>f.evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]},s).then(([x,y])=>[220+x*1.641,624+y*1.641]);
const ini={ano:'stats',club:'club'}[e];if(ini)await clic(`[data-tab=${ini}]`);if(e==='club')await f.waitForSelector('article.cl');if(hay&&e!=='pomo'){await p.waitForTimeout(700);await imgs()}
const ease=x=>{x=Math.max(0,Math.min(1,x));return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2};const scr=y=>f.evaluate(y=>scrollTo(0,y),y);
const hecho={};const una=async(k,fn)=>{if(!hecho[k]){hecho[k]=1;await fn()}};let dedo=null;const tap=async(k,s,t,t0)=>{if(t>=t0&&!hecho['p'+k]){hecho['p'+k]=1;dedo={t0,xy:await pos(s)}}if(t>=t0+.3)await una(k,()=>clic(s))};
const T='alas de sangre';
for(let i=0;i<Math.round(DUR[e]*FPS);i++){const t=i/FPS;
 if(e==='librero')await scr(620*ease((t-1)/2.2));
 if(e==='ano')await scr(520*ease((t-1.1)/1.8));
 if(e==='buscar'){await tap('fab','#fab',t,.6);if(t>1.2){const n=Math.min(T.length,Math.floor((t-1.2)/.075));await f.evaluate(([v])=>{const x=document.querySelector('#fFind');if(x&&x.value!==v){x.value=v}},[T.slice(0,n)]);if(n===T.length)await una('b',async()=>{await f.evaluate(()=>document.querySelector('#fFind').dispatchEvent(new Event('input',{bubbles:true})));await f.waitForSelector('.hit',{timeout:20000});await imgs()})}
  if(hecho.b&&t>3.2)await tap('hit','.hit',t,3.2);if(hecho.hit)await una('w',()=>p.waitForTimeout(500))}
 if(e==='club'){await tap('leer','article.cl .leer',t,1);if(t>1.9&&t<=3.1)await scr(330*ease((t-1.9)/1.1));if(t>3.3)await tap('sp','[data-cl=spoiler]',t,3.3);if(hecho.sp&&t>4.3)await tap('amor','article.cl:nth-of-type(2) [data-g=amor]',t,4.3)}
 if(e==='pomo')await tap('go','#btnMain',t,1);
 if(e==='pomo'){await p.clock.runFor(i%3===2?34:33)}
 if(hay)await f.evaluate(()=>{document.getAnimations().forEach(a=>{const w=a.__n=(a.__n||0)+1;try{a.pause();a.currentTime=w*1000/30;const T=a.effect.getComputedTiming().endTime;if(a.currentTime>=T)a.finish()}catch(x){}});});
 await p.evaluate(([t,d])=>{const k=d?(t-d.t0)/.55:0;d?toque(d.xy[0],d.xy[1],k):0;return cuadro(t)},[t,dedo]);
 if(hay&&i%5===0&&e!=='pomo')await imgs();
 if(!solo||solo.some(x=>Math.round(x*FPS)===i))await p.screenshot({path:`${dir}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:93});}
await c.close();console.log(e,'ok')}await b.close()})().catch(e=>{console.log('FALLA',process.argv[2],e.message.slice(0,400));process.exit(1)})
