import sys,os
from PIL import Image,ImageDraw
W,H,FPS=1080,1920,24;TOP=300
O=[('opening',5.9,0),('ordena',4.1,'ordena'),('atiende',5.2,'atiende'),('empaca',9,'empaca'),('entrega',5.6,'entrega'),('muele',2,'cafe'),('sirve',2.4,'cafe'),('arte',5.4,'cafe'),('decora',6,'decora')]+[('s_'+x,1.2,0) for x in('campo','bosque','playa','ciudad','nieve','noche')]+[('e_'+x,1.2,0) for x in('lluvia','amor','terror','navidad')]+[('historia',3,'historia'),('club',3,'club'),('album',2.5,'album'),('mia',5.2,'mia'),('fin',5,0)]
E=[];n=0
for a,d,t in O: k=round(d*FPS);E.append((a,n,k,t));n+=k
if __name__=='__main__':
    if sys.argv[1]=='t': print({a:round(s/FPS,2) for a,s,k,t in E},n/FPS);sys.exit()
    C={}
    def P(x):
        if x not in C:C[x]=Image.open(f't-{x}.png').convert('RGBA')
        return C[x]
    sua=lambda x:(lambda x:x*x*(3-2*x))(max(0,min(1,x)))
    def reb(x):
        x=max(0,min(1,x));return 0 if x==0 else 1+2.2*(x-1)**3+1.2*(x-1)**2
    fondo=Image.new('RGB',(W,H),'#d9eff8');d=ImageDraw.Draw(fondo)
    for y in range(-46,H,92):
        for x in range(-46,W+92,92):
            for o in(0,46): d.ellipse([x+o-8,y+o-8,x+o+8,y+o+8],fill='#c6e5f1')
    masc=Image.new('L',(W*2,1700*2),0);ImageDraw.Draw(masc).rounded_rectangle([0,0,W*2,3600],100,fill=255);masc=masc.resize((W,1700))
    def pega(im,x,cx,cy,k=1,al=1):
        if k<=.02 or al<=0:return
        o=P(x)
        if abs(k-1)>.004:o=o.resize((int(o.width*k),int(o.height*k)),Image.BILINEAR)
        if al<1:o=o.copy();o.putalpha(o.getchannel('A').point(lambda v:int(v*al)))
        im.paste(o,(int(cx-o.width/2),int(cy-o.height/2)),o)
    full=lambda a:a in('opening','fin') or a[1]=='_'
    def base(i,f):
        a,s,k,t=E[i];g=Image.open(f'f/{a}/{min(f,k-1):04d}.jpg').convert('RGB');im=g if full(a) else None;T=f/FPS
        if im is None:
            im=fondo.copy();im.paste(g,(0,TOP),masc.crop((0,0,g.width,g.height)))
        if t:
            nuevo=i==0 or E[i-1][3]!=t;pega(im,t,540,162,reb((T-.1)/.4) if nuevo else 1)
        if a=='opening':
            pega(im,'hola',540,1560,reb((T-.45)/.4),1-sua((T-3.1)/.3));pega(im,'abre',540,1560,reb((T-3.95)/.4))
        if a[1]=='_':
            p=a[0];j=next(q for q,e in enumerate(E) if e[0][:2]==p+'_');T0=(s+f-E[j][1])/FPS
            pega(im,'suc' if p=='s' else 'eve',540,250,reb((T0-.1)/.4));pega(im,'c-'+a[2:],540,1700,.86+.14*reb(T/.3))
        if a=='fin': pega(im,'fin1',540,250,reb((T-.35)/.45));pega(im,'fin2',540,1660,reb((T-1.1)/.4))
        return im
    def cuadro(n):
        i=max(q for q,e in enumerate(E) if e[1]<=n);f=n-E[i][1];im=base(i,f);D=6
        if i and f<D and not(E[i][3] and E[i][3]==E[i-1][3]):
            u=sua((f+1)/(D+1));pr=base(i-1,E[i-1][2]-1);r=Image.new('RGB',(W,H))
            r.paste(pr,(-int(W*u),0));r.paste(im,(W-int(W*u),0));im=r
        return im
    if sys.argv[1]=='m':
        for q,t in enumerate(sys.argv[2:]): cuadro(round(float(t)*FPS)).resize((270,480)).save(f'f/fin-m{q}.jpg')
    else:
        a,b=int(sys.argv[1]),int(sys.argv[2]);os.makedirs('v',exist_ok=True)
        for q in range(a,n,b): cuadro(q).save(f'v/{q:05d}.jpg',quality=93)
