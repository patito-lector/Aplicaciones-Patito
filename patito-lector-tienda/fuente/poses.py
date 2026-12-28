"""Recorta la lámina de poses (4 x 3, fondo casi blanco): python fuente/poses.py lamina.png"""
import os,sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
N='leyendo destruyo leanlo trasnocho tension saga favorito final confort rabia spoiler enamore'.split()
i=Image.open(sys.argv[1]).convert('RGB');a=np.asarray(i).astype(int);H,W=a.shape[:2]
fig=(a.min(2)<232)|((a.max(2)-a.min(2))>14)
fig=nd.binary_opening(fig,iterations=1);fig=nd.binary_fill_holes(nd.binary_closing(np.pad(fig,8),iterations=4)[8:-8,8:-8])
l,n=nd.label(nd.binary_dilation(fig,iterations=9));D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'poses')
c=np.zeros((n+1,),int);tam=nd.sum(fig,l,range(n+1))
for k,(y,x) in enumerate(nd.center_of_mass(fig,l,range(1,n+1)),1):c[k]=int(y//(H/3))*4+int(x//(W/4))+1 if tam[k]>250 else 0
for k,nom in enumerate(N,1):
    m=(c[l]==k)&fig;y,x=np.where(m);b=(x.min()-3,y.min()-3,x.max()+4,y.max()+4)
    al=nd.gaussian_filter(nd.binary_erosion(m,iterations=1).astype(float),.8)
    r=Image.fromarray(np.dstack([a.astype('uint8'),(al*255).astype('uint8')])).crop(b);r.thumbnail((460,460),Image.LANCZOS);r.save(os.path.join(D,nom+'.webp'),quality=90,method=6);print(nom,r.size)
