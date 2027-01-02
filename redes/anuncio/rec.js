// El recuerdo: la sorpresa, las tres pistas y todas las teorías, sin revelar nada
const TE=[['spotify',1.6],['tecitos',2],['audio',2],['cajitas',2],['gomitas',1.9],['debolsillo',2.1],['foto_',2.35],['galleta',2.3],['pomodoro',1.6]].filter(x=>E[x[0]]||console.log('falta',x[0]));
const destello=(t,a)=>{const u=suav(t,a,a+.22);if(u<1){X.globalAlpha=1-u;X.fillStyle='#fffaf0';X.fillRect(0,0,W,H);X.globalAlpha=1}};
const LR=.68,T0=11.1,T1=T0+.0+TE.length*LR,DREC=T1+6.2;
window.DREC=DREC;window.TREC=[T0,T1,LR];
const alto=(...a)=>{X.save();X.translate(0,-300);titulo(...a);X.restore()};
const sinT=(k,u)=>{window.mudoT=1;foto(k,u,.1,true);window.mudoT=0};
window.recuerdo=async(t,q=.94)=>{const c=document.getElementById('c');const fin=()=>c.toDataURL('image/jpeg',q);
 if(t<2.9){const g=E.regalo,h=g.h,p=g.p;g.h=g.p='';sinT('regalo',.05+t*.155);g.h=h;g.p=p;alto('¿Se acuerdan?','Patito tenía una sorpresa…',t,.1,3.2)}
 else if(t<5.6){foto('flota',.06+(t-2.9)*.15,.1,true);destello(t,2.9)}
 else if(t<8.3){foto('bolsillo',.14+(t-5.6)*.17,.1,true);destello(t,5.6)}
 else if(t<11.1){foto('calma',.06+(t-8.3)*.15,.1,true);destello(t,8.3)}
 else if(t<T1){const i=Math.min(TE.length-1,Math.floor((t-T0)/LR)),[k,a]=TE[i],l=t-T0-i*LR;foto(k,(a+l)/10,.1,true);const z=sal(l,.0,.3);/* sello de “no” */X.save();X.translate(860,480);X.rotate(.14);X.scale(.5+.5*z,.5+.5*z);X.globalAlpha=Math.min(1,l*8);X.textAlign='center';X.font='700 92px D';X.fillStyle='#fffaf0';X.beginPath();X.roundRect(-118,-84,236,150,46);X.fill();X.fillStyle='#d9486e';X.fillText('No',0,26);X.restore();X.globalAlpha=1;}
 else if(t<T1+2.5){const l=t-T1;sinT('nervioso',(.12+l*.95)/10);titulo('Hasta que…','¡alguien lo adivinó!',l,.1,2.7);destello(t,T1)}
 else{const l=t-T1-2.5,g=E.manana,h=g.h,p=g.p;g.h=g.p='';sinT('manana',.3+l*.14);g.h=h;g.p=p;alto('¿Lo revelamos?','Muy pronto… ¡no se lo pierdan!',l,.15,9,'#fff3d6','#fff3d6');destello(t,T1+2.5)}
 return fin()};
