"""Pone el borde blanco de sticker: python fuente/stickers.py carpeta_temporal"""
import glob,os,sys
import numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'stickers')
for f in sorted(glob.glob(sys.argv[1]+'/*.png')):
    i=Image.open(f).convert('RGBA');a=np.asarray(i)[...,3]>90
    d=nd.distance_transform_edt(~nd.binary_fill_holes(nd.binary_closing(np.pad(a,20),iterations=8)[20:-20,20:-20]))
    m=np.clip(12.5-d,0,1);o=np.zeros((*a.shape,4),'uint8');o[...,:3]=255;o[...,3]=(m*255).astype('uint8')
    r=Image.alpha_composite(Image.fromarray(o),i).resize((260,260),Image.LANCZOS);r.save(os.path.join(D,os.path.basename(f)[:-4]+'.webp'),quality=86,method=6)
