# Viste a Patito con las prendas de la lámina de la persona. Uso: calza.py <carpeta pomodoro> <lámina>
import sys,os,glob,json,shutil,numpy as np
from PIL import Image,ImageDraw,ImageChops
from scipy import ndimage as N
A=sys.argv[1]+'/';C=(640,1090);O=(40,190);LZ=Image.LANCZOS
L=Image.open(sys.argv[2]).convert('RGBA');a=np.array(L).astype(int)
# --- fondo: transparente o blanco unido al borde
bl=(a[...,:3].min(2)>=250)|(a[...,3]<8);l,n=N.label(bl);t=N.sum(bl,l,range(n+1));fuera=np.isin(l,[k for k in range(1,n+1) if t[k]>900])&bl
# blanco encerrado entre los flecos de la bufanda
fl=(a[...,:3].min(2)>=238);fl[:1740]=False;fl[:,655:]=False;l2,n2=N.label(fl);t2=N.sum(fl,l2,range(n2+1));fuera|=np.isin(l2,[k for k in range(1,n2+1) if t2[k]>14])&fl
print(L.size,'alfa',a[3,3])
al=(1-N.gaussian_filter(N.binary_dilation(fuera,iterations=1).astype(float),.8));al=np.where(fuera,0,al)*np.minimum(a[...,3]/255,1)
P=Image.fromarray(np.dstack([a[...,:3],(al*255)]).clip(0,255).astype('uint8'))
lb,m=N.label(al>.3);ob=N.find_objects(lb);big=[(k+1,o) for k,o in enumerate(ob) if (lb[o]==k+1).sum()>3000]
for k,o in big:print(k,'x',o[1].start,o[1].stop,'y',o[0].start,o[0].stop)
def corta(x0,y0,x1,y1,quita=None,solo=None):
    i=P.crop((x0,y0,x1,y1));
    k=lb[y0:y1,x0:x1];c=np.bincount(k[k>0]);g=N.binary_dilation(k==c.argmax(),iterations=2);
    if solo:g&=np.array(poli(solo,(x1-x0,y1-y0),(x0,y0)))>0
    if quita:g&=~(np.array(poli(quita,(x1-x0,y1-y0),(x0,y0)))>0)
    e=N.gaussian_filter(g.astype(float),.7) if(solo or quita) else g.astype(float);i.putalpha(ImageChops.multiply(i.getchannel('A'),Image.fromarray((e*255).astype('uint8'))));return i.crop(i.getbbox())
def poli(p,s,o=(0,0)):
    i=Image.new('L',s);ImageDraw.Draw(i).polygon([(x-o[0],y-o[1]) for x,y in p],fill=255);return i
# --- Patito
def base(n,car=A):
    i=(Image.open(car+n+'.webp') if isinstance(n,str) else n).convert('RGBA');c=Image.new('RGBA',C)
    if i.width==600:i=i.resize((round(.889*560),864),LZ);c.paste(i,(O[0]+31,O[1]))
    else:c.paste(i,O)
    return c
def naranjo(i,y0,y1,x0=0,x1=9999):
    r=np.array(i).astype(int);k=(r[...,0]-r[...,1]>50)&(r[...,3]>60);z=np.zeros(k.shape,bool);z[y0:y1,x0:x1]=1;k&=z;l,n=N.label(k);s=N.sum(k,l,range(1,n+1));return N.isin(l,[q+1 for q in range(n) if s[q]>1500]) if hasattr(N,'isin') else np.isin(l,[q+1 for q in range(n) if s[q]>1500])
def sinpatas(n):
    i=Image.open(A+n+'.webp').convert('RGBA');h=i.height;k=N.binary_dilation(N.binary_fill_holes(N.binary_closing(naranjo(i,int(h*.785),h),iterations=4)),iterations=4)
    k[int(h*.86):]=True;q=N.gaussian_filter(k.astype(float),1);b=np.array(i);b[...,3]=(b[...,3]*(1-q)).astype('uint8')
    # pelusitas sueltas
    l,m=N.label(b[...,3]>40);s=N.sum(b[...,3]>40,l,range(1,m+1));b[...,3]=np.where(np.isin(l,1+np.argmax(s))|(l==0),b[...,3],0);return Image.fromarray(b)
os.makedirs('n',exist_ok=True);[os.remove(f) for f in glob.glob('n/*.*')]
Pp,Ph=sinpatas('patito'),sinpatas('hold');tb=Image.open(A+'taburete.webp').convert('RGBA');tb=tb.resize((480,round(tb.height*480/tb.width)),LZ)
Ps=Image.new('RGBA',Ph.size);Ps.alpha_composite(tb,(103,785));Ps.alpha_composite(Ph)
for n,i in(('patito_s',Pp),('hold_s',Ph),('sit_s',Ps)):i.save(f'n/{n}.webp',quality=86,method=6)
B={'patito':base('patito'),'hold':base('hold'),'sit':base('sit'),'bolita':base('bolita'),'patito_s':base(Pp),'hold_s':base(Ph),'sit_s':base(Ps)}
DX,DY=12,-1
def pico(c,dx=0):
    r=np.array(c).astype(int);k=((r[...,0]-r[...,1]>62)&(r[...,3]>200));z=np.zeros(k.shape,bool);z[340:498,200+dx:332+dx]=1;k&=z;l,n=N.label(k);k=l==1+np.argmax(N.sum(k,l,range(1,n+1)));return N.binary_dilation(N.binary_fill_holes(N.binary_closing(k,iterations=4)),iterations=2)
rr=lambda ps:[(31+x/600*498+40,y/1041*864+190) for x,y in ps]
lib=np.array(poli(rr([(8,470),(40,425),(55,372),(75,360),(130,342),(170,352),(238,455),(262,456),(290,405),(372,372),(400,400),(436,412),(440,440),(462,434),(500,470),(532,560),(526,590),(500,602),(410,622),(400,640),(262,682),(215,682),(50,615),(45,540)]),C))>0
def cabeza(dx,dy):
    i=Image.new('L',C);ImageDraw.Draw(i).ellipse((40+130+dx,190-10+dy,40+412+dx,190+318+dy),fill=255);return np.array(i)>0
alfa=lambda n:np.array(B[n].getchannel('A'))/255
G=lambda k:N.gaussian_filter(k.astype(float),.9)
fr={'gorro':[np.zeros(C[::-1])]*2,'corbatin':[G(pico(B['patito'])),np.maximum(G(pico(B['hold'],DX)),G(lib))]}
fr['bufanda']=[np.maximum(fr['corbatin'][0],G(cabeza(0,0))*alfa('patito')),np.maximum(fr['corbatin'][1],G(cabeza(DX,DY))*alfa('hold'))]
fr['pies']=[alfa('patito_s'),alfa('hold_s')]
R={}
def pon(n,partes,f):
    """partes: (imagen, ancho, alto|None, giro, ancla x,y dentro de la pieza 0-1, destino x,y sobre Patito)"""
    c=Image.new('RGBA',C)
    for i,w,h,g,ax,ay,x,y in partes:
        h=h or i.height*w/i.width;q=Image.new('RGBA',(1200,1200));p=i.resize((round(w),round(h)),LZ);q.paste(p,(round(600-ax*w),round(600-ay*h)));q=q.rotate(-g,Image.BICUBIC,center=(600,600));c.alpha_composite(q.crop((600-40-x,600-190-y,600-40-x+C[0],600-190-y+C[1])))
    R[n]=[]
    for k,(dx,dy) in enumerate(((0,0),(DX,DY))):
        q=Image.new('RGBA',C);q.paste(c,(dx,dy));q.putalpha(Image.fromarray((np.array(q.getchannel('A'))*(1-fr[f][k])).astype('uint8')));b=q.getbbox();q=q.crop(b);q.save(f'n/{n}{"_l" if k else ""}.webp',quality=84,method=6);R[n].append((q,b))
exec(open('prendas.py').read())
os.makedirs('n/mini',exist_ok=True)
for n,(x0,y0,x1,y1) in MINI.items():
    i=corta(x0,y0,x1,y1) if n!='calcetines' else P.crop((x0,y0,x1,y1));i=i.crop(i.getbbox());i.thumbnail((200,170),LZ);i.save(f'n/mini/{n}.webp',quality=82,method=6)
json.dump({n:[[round((b[0]-40)/5.6,2),round((b[1]-190)/8.64,2),round((b[2]-b[0])/5.6,2)] for _,b in v] for n,v in R.items()},open('n/pos.json','w'))
def viste(p,l):
    z=any(n in ZAP for n in l);c=B[p+'_s' if z and p!='bolita' else p].copy()
    for n in sorted(l,key=lambda n:(n not in ZAP)):
        if p=='bolita' and n in ZAP:continue
        q,b=R[n][p in('hold','sit')];c.alpha_composite(q,b[:2])
    return c
V=[('patito',['gorro_lana','bufanda','botas_lunares']),('sit',['gorro_lana','bufanda','botas_lunares']),('patito',['gorra','c_celeste','calcetines']),('sit',['gorra','c_celeste','calcetines']),('patito',['c_negro']),('patito',['c_ladeado','gorra']),('patito_s',[]),('sit_s',[]),('hold',['bufanda','gorra']),('bolita',['gorro_lana','bufanda','botas_lunares'])]
o=Image.new('RGB',(2000,1370),'#F9F1DF')
for k,(p,l) in enumerate(V):
    i=viste(p,l).resize((400,681),LZ);o.paste(i,(k%5*400,k//5*684),i)
o.save('M.png');print(sum(map(os.path.getsize,glob.glob('n/*')))//1024,'KB')
