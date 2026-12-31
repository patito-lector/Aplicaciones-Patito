// node graba.js escena [m t1 t2…]   (m = muestra: solo esos segundos, liviano)   ·  sin m graba todo
const {chromium}=require('playwright'),fs=require('fs');const [,,nom,modo,...T]=process.argv;const ESC=require('./escenas.js'),e=ESC[nom];const FPS=24;
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const h=e.full?960:810;const p=await b.newPage({viewport:{width:540,height:h},deviceScaleFactor:2});p.on('pageerror',x=>/corta/.test(x.message)||console.log(nom,'E',x.message.slice(0,200)));p.on('console',m=>m.type()==='error'&&!/404|Failed/.test(m.text())&&console.log(nom,'C',m.text().slice(0,250)));
await p.addInitScript(([s,c])=>{localStorage['tiendita-patito-v1']=JSON.stringify(s);window.__css=c},[e.st,e.css||'']);await p.addInitScript({path:__dirname+'/motor.js'});
await p.goto('http://localhost:8123/index.html');await p.waitForSelector('#abrir .b:not(:disabled)',{timeout:40000});
if(!e.opening){await p.evaluate(()=>document.querySelector('#abrir .b').click());await p.waitForTimeout(300);await p.evaluate(()=>document.querySelector('[data-a=saltar]')?.click());await p.waitForTimeout(1500)}
const cl=(s)=>p.evaluate(s=>{const x=__q(s);if(!x||x.disabled){console.error('falta '+s);return}x.click()},s);
for(const a of e.antes||[]){if(typeof a==='string')await cl(a);else await a(p);await p.waitForTimeout(150)}await p.waitForTimeout(e.asienta||2500);
await p.evaluate(d=>{__R.congela();if(d){window.__d=d;dispatchEvent(new Event('resize'))}},modo==='m'?(+process.env.D||.6):e.d||1.7);if(e.opening)await cl('#abrir .b');
const acts=[...e.acts].map(a=>({t:a[0],f:a[1],x:a[2]||{}})).sort((a,c)=>a.t-c.t);const N=Math.round(e.dur*FPS),quiero=modo==='m'?T.map(t=>Math.min(N-1,Math.round(t*FPS))):null;const Q=[];acts.forEach(a=>{if(typeof a.f==='string'&&a.f[0]!=='!')Q.push({t:a.t-(a.x.ida||.42),k:'ir',a});Q.push({t:a.t,k:'ya',a})});Q.sort((a,c)=>a.t-c.t);
const dir=__dirname+'/f/'+nom;fs.mkdirSync(dir,{recursive:true});if(!quiero)fs.readdirSync(dir).forEach(f=>fs.unlinkSync(dir+'/'+f));const t0=Date.now();
for(let i=0;i<N;i++){const t=i/FPS;while(Q.length&&Q[0].t<=t+1e-6){const q=Q.shift(),a=q.a;if(q.k==='ir')await p.evaluate(([s,ms])=>{const x=__q(s);if(!x)return console.error('no está '+s);const c=x.closest('.cuerpo,dialog');x.scrollIntoView({block:'nearest'});const r=x.getBoundingClientRect();__ir(r.left+r.width/2,r.top+r.height*.55,ms)},[a.f,(a.x.ida||.42)*950]);
 else if(typeof a.f==='string'){const s=a.f.replace('!','');if(a.f[0]!=='!')await p.evaluate(()=>__toc());await cl(s)}else await a.f(p,t)}
 if(e.cada)await e.cada(p,t);await p.evaluate(d=>__R.paso(d),1000/FPS);
 if(!quiero||quiero.includes(i))await p.screenshot({path:quiero?`${dir}-m${quiero.indexOf(i)}.jpg`:`${dir}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:quiero?80:93,timeout:60000})}
console.log(nom,N,'cuadros',((Date.now()-t0)/1000).toFixed(1)+'s');await b.close()})().catch(x=>{console.log(nom,x.message.slice(0,300));process.exit(1)});
