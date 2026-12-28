"""Dibuja los lentes celestes de Patito: python lentes.py carpeta_sin_lentes. Los lentes van detrás del pico."""
import os,sys
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'poses')
# lente cercano (x,y,rx,ry), lente lejano, patillas [(desde),(hasta)], zonas que tapan los lentes
L=dict(
 proximas=((123,90,31,31),(185,69,19,27),[((92,94),(63,103))],[]),
 momento=((223,106,31,31),(160,100,20,27),[((254,105),(284,103))],[]),
 pistas=((216,126,33,33),(152,146,18,26),[((248,120),(289,108))],[]),
 lluvia=((188,156,28,28),(241,147,17,25),[((160,159),(129,166))],[]),
 sillon=((156,96,29,29),(224,96,29,29),[((127,94),(121,91)),((253,94),(259,91))],[]),
 favorito=((183,102,35,35),(88,101,33,35),[((218,101),(247,97)),((55,99),(50,97))],[]),
 enamore=((331,134,34,34),(265,104,22,27),[((361,149),(394,168))],[[(200, 134), (227, 114), (248, 95), (268, 84), (291, 77), (308, 74), (313, 53), (245, 44), (200, 57)]]))
K=4
for n,(a,b,pat,tapa) in L.items():
    i=Image.open(os.path.join(sys.argv[1],n+'.webp')).convert('RGBA');W,H=i.size
    def capa(g,color,dx=0,dy=0):
        o=Image.new('L',(W*K,H*K));d=ImageDraw.Draw(o)
        for x,y,rx,ry in(a,b):
            q=Image.new('L',o.size);e=ImageDraw.Draw(q);x+=dx;y+=dy
            e.ellipse([(x-rx-g/2)*K,(y-ry-g/2)*K,(x+rx+g/2)*K,(y+ry+g/2)*K],fill=255);e.ellipse([(x-rx+g/2)*K,(y-ry+g/2)*K,(x+rx-g/2)*K,(y+ry-g/2)*K],fill=0);o.paste(255,mask=q)
        d=ImageDraw.Draw(o);v=np.array([b[0]-a[0],b[1]-a[1]],float);v/=np.hypot(*v)
        bo=lambda c,s:np.array(c[:2])+s*v/np.hypot(v[0]/c[2],v[1]/c[3])
        p,q=bo(a,1),bo(b,-1);up=np.array([v[1],-v[0]]);up*=-np.sign(up[1]) or 1;m=(p+q)/2+up*7
        for t in np.linspace(0,1,60):
            x,y=(1-t)**2*p+2*t*(1-t)*m+t*t*q+(dx,dy);r=g/2*K;d.ellipse([x*K-r,y*K-r,x*K+r,y*K+r],fill=255)
        for p,q in pat:
            for t in np.linspace(0,1,80):
                x,y=np.array(p)*(1-t)+np.array(q)*t+(dx,dy);r=g/2*K;d.ellipse([x*K-r,y*K-r,x*K+r,y*K+r],fill=255)
        o=np.asarray(o.resize((W,H),Image.LANCZOS)).astype(float)/255;return o,np.array(color,float)
    A=np.asarray(i).astype(float);c=A[...,:3].copy();al=A[...,3]/255
    c=c*al[...,None]+255*(1-al[...,None])
    pico=(A[...,0]>150)&(A[...,1]<172)&(A[...,2]<110)&(A[...,0]-A[...,1]>55)&(A[...,3]>200)
    pico=nd.binary_opening(pico,iterations=1);l,k=nd.label(pico);cen=((a[0]+b[0])/2,(a[1]+b[1])/2)
    t=nd.sum(pico,l,range(k+1));d0=[1e9]+[np.hypot(y-cen[1]-20,x-cen[0]) if t[j]>300 else 1e9 for j,(y,x) in enumerate(nd.center_of_mass(pico,l,range(1,k+1)),1)]
    pico=nd.binary_fill_holes(nd.binary_dilation(l==int(np.argmin(d0)),iterations=2))
    z=Image.new('L',(W,H));
    for p in tapa:ImageDraw.Draw(z).polygon(p,fill=255)
    libre=1-nd.gaussian_filter((pico|(np.asarray(z)>0)).astype(float),.6)
    # vidrio apenas celeste, borde oscuro, montura y brillo
    yy,xx=np.mgrid[:H,:W];v=np.zeros((H,W))
    for x,y,rx,ry in(a,b):v=np.maximum(v,((xx-x)/rx)**2+((yy-y)/ry)**2<1)
    piezas=[(nd.gaussian_filter(v,.7)*.10,np.array([215,238,250.])),capa(5.4,(78,128,160)),capa(3.9,(134,184,214)),capa(1.1,(196,228,244),-.5,-.7)]
    T=np.zeros((H,W))
    for m,col in piezas:m=(m*libre)[...,None];c=c*(1-m)+col*m;T=np.maximum(T,m[...,0]*(1 if m.max()>.5 else 0))
    al2=np.maximum(al,T);al2=np.maximum(al2,nd.gaussian_filter(v,.7)*libre)
    r=np.dstack([c,al2*255]).clip(0,255).astype('uint8');Image.fromarray(r).save(os.path.join(D,n+'.webp'),quality=92,method=6)
