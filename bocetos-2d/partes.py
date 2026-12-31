import cv2,numpy as np
from PIL import Image,ImageDraw,ImageFilter
m=Image.open('web/a_patito.webp').convert('RGBA');W,H=m.size;A=np.array(m)
def mask(pts,b=3):
    k=Image.new('L',(W,H),0);ImageDraw.Draw(k).polygon(pts,fill=255);return np.array(k.filter(ImageFilter.GaussianBlur(b))).astype(float)/255
def cut(rgb,al,n):Image.fromarray(np.dstack([rgb,al.clip(0,255).astype('uint8')])).save(f'dos/{n}.png')
a=A[...,3].astype(float);rgb=A[...,:3]
# color bajo los bordes transparentes
rgb=cv2.inpaint(rgb,((a<30)*255).astype('uint8')&cv2.dilate(((a>=30)*255).astype('uint8'),np.ones((9,9))),3,cv2.INPAINT_TELEA)
head=mask([(0,0),(493,0),(493,225),(350,232),(318,258),(270,262),(236,250),(215,274),(160,276),(140,240),(60,215),(0,200)],2.5)
rgb=np.where((cv2.dilate((a>=30).astype('uint8'),np.ones((9,9)))>0)[...,None],rgb,np.array([246,214,60],'uint8'))
# cuello suave: difumina el borde inferior de la cabeza en el pecho
soft=mask([(0,0),(384,0),(384,262),(330,278),(312,264),(290,256),(245,250),(160,246),(0,200)],9);beak=mask([(158,195),(258,195),(236,250),(214,272),(180,273),(162,255)],1.5)
hd=np.maximum(np.where(np.arange(H)[:,None]<205,1,soft),beak)
edge=mask([(0,0),(493,0),(493,300),(326,300),(300,275),(0,275)],1)
cut(rgb,a*hd,'cabeza')
L=mask([(0,205),(80,205),(138,290),(122,338),(106,354),(76,384),(0,400)],3);R=mask([(493,240),(385,270),(338,318),(336,374),(350,408),(400,414),(493,400)],3)
cut(rgb,a*L*(1-hd),'alaI');cut(rgb,a*R*(1-hd),'alaD')
inp=Image.new('L',(W,H),0);ImageDraw.Draw(inp).polygon([(150,190),(262,190),(240,254),(218,278),(170,279),(154,256)],fill=255)
bod=cv2.inpaint(rgb,np.array(inp),6,cv2.INPAINT_TELEA)
Lc=mask([(0,200),(80,200),(131,290),(112,338),(92,352),(70,384),(0,400)],4);Rc=mask([(493,240),(385,268),(346,320),(348,374),(366,404),(410,414),(493,400)],4)
bb=a*(1-Lc)*(1-Rc);bb*=mask([(0,760),(0,236),(176,272),(182,240),(200,225),(300,225),(314,262),(493,262),(493,760)],3)
cut(bod,bb,'cuerpo')
# ojos cerrados
e=Image.new('L',(W,H),0);d=ImageDraw.Draw(e);d.ellipse((154,98,184,146),fill=255);d.ellipse((266,118,316,170),fill=255)
cl=cv2.inpaint(rgb,np.array(e),7,cv2.INPAINT_TELEA)
q=Image.fromarray(cl).convert('RGBA').resize((W*3,H*3));d=ImageDraw.Draw(q)
# conserva los marcos originales
for (x0,y0,x1,y1) in [(154,106,185,137),(265,122,315,160)]:
    d.arc((x0*3,y0*3,x1*3,y1*3),15,165,fill=(58,38,32,255),width=13)
for (x,y,dx,dy) in [(157,130,-5,6),(163,136,-2,7),(312,152,8,5),(304,158,5,8)]: d.line((x*3,y*3,(x+dx)*3,(y+dy)*3),fill=(58,38,32,255),width=9)
cut(np.array(q.resize((W,H),Image.LANCZOS))[...,:3],a*hd,'dormida')
