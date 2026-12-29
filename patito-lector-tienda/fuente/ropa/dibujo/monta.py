import sys,os,glob,numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as N
A=sys.argv[1]+'/';C=(640,1090);O=(40,190)
def base(n):
    i=Image.open(A+n+'.webp').convert('RGBA');c=Image.new('RGBA',C)
    if n in('hold','sit'):
        i=i.resize((round(.889*560),864),Image.LANCZOS);c.paste(i,(O[0]+round(.0555*560),O[1]))
    else:c.paste(i,O)
    return c
B={n:base(n) for n in('patito','hold','sit','bolita')}
# corrimiento entre poses, midiendo la cabeza
def cab(c):return np.array(c.convert('L').crop((160,195,480,480))).astype(float)
b=cab(B['patito']);m=min((np.abs(N.shift(b,(dy,dx),order=1,mode='nearest')-cab(B['hold']))[20:-20,20:-20].mean(),dx,dy) for dx in range(0,24,1) for dy in range(-4,9))
print('corrimiento',m);DX,DY=m[1:]
def pico(c,dx=0):
    a=np.array(c).astype(int);r,g,b=a[...,0],a[...,1],a[...,2]
    k=((r-g>62)&(a[...,3]>200));z=np.zeros(k.shape,bool);z[190+150:190+308,40+160+dx:40+292+dx]=1;k&=z
    l,n=N.label(k);k=l==1+np.argmax(N.sum(k,l,range(1,n+1)));return N.binary_dilation(N.binary_fill_holes(N.binary_closing(k,iterations=4)),iterations=2)
def pol(ps):
    i=Image.new('L',C);ImageDraw.Draw(i).polygon([(x+40,y+190) for x,y in ps],fill=255);return np.array(i)>0
fs=pico(B['patito'])
# libro y alas de la pose de lectura (coordenadas del dibujo de lectura -> lienzo)
h=np.array(B['hold']).astype(int);rr=lambda ps:[(31+x/600*498,y/1041*864) for x,y in ps]
lib=pol(rr([(8,470),(40,425),(55,372),(75,360),(130,342),(170,352),(238,455),(262,456),(290,405),(372,372),(400,400),(436,412),(440,440),(462,434),(500,470),(532,560),(526,590),(500,602),(410,622),(400,640),(262,682),(215,682),(50,615),(45,540)]))
amar=(h[...,1]>190)&(h[...,2]<170)&(h[...,0]>220);y,x=np.mgrid[:C[1],:C[0]]
fh=pico(B['hold'],DX)|lib
def sua(k):return Image.fromarray((255*(1-N.gaussian_filter(k.astype(float),.9))).astype('uint8'))
Fs,Fh=sua(fs),sua(fh)
from PIL import ImageChops
os.makedirs('o',exist_ok=True);R={}
for f in sorted(glob.glob('c/*.png')):
    n=os.path.basename(f)[:-4];g=Image.open(f).convert('RGBA').resize(C,Image.LANCZOS);R[n]=[]
    for k,(dx,dy,F) in enumerate(((0,0,Fs),(DX,DY,Fh))):
        q=Image.new('RGBA',C);q.paste(g,(dx,dy));q.putalpha(ImageChops.multiply(q.getchannel('A'),F));b=q.getbbox();q=q.crop(b);q.save(f'o/{n}{"_l" if k else ""}.webp',quality=82,method=6)
        R[n].append((q,b))
import json
json.dump({n:[[round((b[0]-40)/5.6,2),round((b[1]-190)/8.64,2),round((b[2]-b[0])/5.6,2)] for _,b in v] for n,v in R.items()},open('pos.json','w'))
def viste(p,l):
    c=B[p].copy()
    for n in l:
        if p=='bolita' and n in('botitas','zapatillas','charol'):continue
        q,b=R[n][p in('hold','sit')];c.alpha_composite(q,b[:2])
    return c
L=[('patito',['gorro_lana','bufanda']),('sit',['gorro_lana','bufanda','botitas']),('patito',['boina','corbatin','jardinera','zapatillas']),('sit',['boina','corbatin','jardinera','zapatillas']),('patito',['mago','bufanda_rayas']),('patito',['traje','corbatin_luna','charol']),('sit',['traje','corbatin_luna','charol']),('patito',['chaleco','botitas']),('hold',['chaleco','bufanda_rayas','mago']),('bolita',['gorro_lana','chaleco','botitas'])]
o=Image.new('RGB',(2000,1370),'#F9F1DF')
for k,(p,l) in enumerate(L):
    i=viste(p,l).resize((400,681),Image.LANCZOS);o.paste(i,(k%5*400,k//5*684),i)
o.save('M.png');print(sum(map(os.path.getsize,glob.glob('o/*')))//1024,'KB')
