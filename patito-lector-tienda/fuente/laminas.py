"""Recorta los stickers que mandó Patito: python laminas.py carpeta_con_las_9_imagenes"""
import os,sys,glob
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
U=sys.argv[1];D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'poses')
ab=lambda p:np.asarray(Image.open(glob.glob(U+'/'+p+'*')[0]).convert('RGB')).copy()
def guarda(a,m,nom):
    y,x=np.where(m);al=np.clip(nd.gaussian_filter(m.astype(float),.8)*2-1,0,1)
    r=Image.fromarray(np.dstack([a,(al*255).astype('uint8')])).crop((max(0,x.min()-3),max(0,y.min()-3),x.max()+4,y.max()+4));r.thumbnail((460,460),Image.LANCZOS);r.save(os.path.join(D,nom+'.webp'),quality=90,method=6);print(nom,r.size,end='  ')
def lamina(p,filas,N,um):
    a=ab(p);A=a.astype(int);bg=np.median(A[filas[0]:,:12].reshape(-1,3),0)
    m=(A[...,1]>bg[1]+um)|((np.abs(A-bg).max(2)>55));m[:filas[0]]=0
    F=1.152;m0=m;m=nd.binary_fill_holes(m);h=m&(np.abs(A-bg).max(2)<20);h=nd.binary_opening(h,iterations=2)
    if p=='10fa860f':h[1580:1860,:570]=0
    l,n=nd.label(h);t=nd.sum(h,l,range(n+1));h=np.isin(l,[k for k in range(1,n+1) if t[k]>250]);a[nd.binary_dilation(h,iterations=4)&(nd.uniform_filter(h.astype(float),9)>0)]=255
    for q,X0,Y0,X1,Y1 in(('e0e4e976',745,1845,805,1915),('4ab365a0',685,750,735,785)):
        if q==p:
            s=np.s_[round(Y0*F):round(Y1*F),round(X0*F):round(X1*F)];z=a[s];zz=z.astype(int);r=(zz[...,0]-zz[...,1]>8)&(zz[...,2]-zz[...,1]>4)&m[s];z[nd.binary_dilation(r,iterations=2)&(zz[...,2]>zz[...,1]-12)]=255
    if p=='10fa860f':
        y0,y1,x0,x1=1392,1460,1218,1345;z=a[y0:y1,x0:x1];s=z.astype(int).sum(2);f=np.stack([nd.percentile_filter(z[...,c],55,size=41) for c in range(3)],2);L=Image.new('L',(x1-x0,y1-y0));ImageDraw.Draw(L).polygon([(2,42),(62,6),(120,30),(66,66)],fill=255);q=nd.binary_dilation(s<f.astype(int).sum(2)-30,iterations=2)&(np.asarray(L)>0);z[q]=f[q]
    m=nd.binary_opening(m,iterations=2);l,n=nd.label(m)
    t=nd.sum(m,l,range(n+1));c=np.zeros(n+1,int)
    for k,(y,x) in enumerate(nd.center_of_mass(m,l,range(1,n+1)),1):
        if t[k]>400:c[k]=(1 if y<filas[1] else 4 if y<filas[2] else 7)+int(x//(a.shape[1]/3))
    for k,nom in enumerate(N,1):guarda(a,nd.binary_erosion(c[l]==k,iterations=4),nom)
def suelto(p,caja,nom,tol,azul=False,puntas=()):
    K=1.17;caja=[round(v*K) for v in caja];a=ab(p)[caja[1]:caja[3],caja[0]:caja[2]];A=a.astype(int);bg=np.median(np.vstack([A[2:8].reshape(-1,3),A[:,2:6].reshape(-1,3)]),0)
    f=((A[...,2]>A[...,0]+45)&(A[...,2]>A[...,1]+45)&(A[...,0]<70)) if azul else np.abs(A-bg).max(2)<tol
    l,n=nd.label(f);t=nd.sum(f,l,range(n+1));b=set(np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]))-{0}
    fuera=np.isin(l,list(b));m=~fuera
    if nom=='epoca':m[:round(45*K),round(340*K):]=0
    # lo que se veía de fondo por dentro (lentes, asas) queda blanco
    h=np.isin(l,[k for k in range(1,n+1) if k not in b and t[k]>60]);h=nd.binary_dilation(h,iterations=2);a[h]=255
    m=nd.binary_opening(m,iterations=1);l,n=nd.label(nd.binary_dilation(m,iterations=3));t=nd.sum(m,l,range(n+1));m&=np.isin(l,[k for k in range(1,n+1) if t[k]>250])
    m=nd.binary_erosion(m,iterations=1);yy,xx=np.mgrid[-26:27,-26:27];disco=yy*yy+xx*xx<=26*26
    for x,y in puntas:
        x=round(x*K)-caja[0];y=round(y*K)-caja[1];s=np.s_[max(0,y-80):y+80,max(0,x-80):x+80];o=nd.binary_opening(np.pad(m[s],40,'edge'),disco)[40:-40,40:-40];v=np.zeros_like(m);v[s]=1;q=np.hypot(*np.ogrid[-y:m.shape[0]-y,-x:m.shape[1]-x][::1]) if 0 else None;Y,X=np.ogrid[:m.shape[0],:m.shape[1]];c=(Y-y)**2+(X-x)**2<34**2;n2=m.copy();n2[s]=o;m=np.where(c,n2,m)
    guarda(a,m,nom)
a='10fa860f';im=glob.glob(U+'/'+a+'*')[0]
lamina(a,(387,1023,1567),'unomas proximas momento notas dormir pistas lluvia sillon frase'.split(),22)
lamina('b71e81a2',(410,1037,1607),'feliz invierno aventura playlist cinco resena magia detalle nopresto'.split(),16)
lamina('e0e4e976',(445,1055,1640),'eshoy khe dinero sospechoso cine texto ansiedad fino sedijo'.split(),16)
lamina('4ab365a0',(450,1050,1640),'sisoy chisme retiro quede bendicion nopuede efe todobien estudioso'.split(),16)
