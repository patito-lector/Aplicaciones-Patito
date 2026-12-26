"""Arma el plugin de WordPress: python3 fuente/plugin.py carpeta_de_salida 1.0.0"""
import re,sys,os,shutil,zipfile
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S,V=sys.argv[1],sys.argv[2];P=os.path.join(S,'patito-citas');W=os.path.join(P,'sitio')
RUTA='/wp-content/plugins/patito-citas/sitio/' # los scripts piden sus imágenes aquí
if os.path.exists(P):shutil.rmtree(P)
os.makedirs(W)
for c in('img','fonts'):shutil.copytree(os.path.join(D,c),os.path.join(W,c))
shutil.copy(os.path.join(D,'estilos.css'),W)
for f in os.listdir(D):
    if f.endswith('.js'):
        t=open(os.path.join(D,f)).read();open(os.path.join(W,f),'w').write(re.sub(r'''(["'(])img/''',lambda m:m[1]+RUTA+'img/',t))
h=open(os.path.join(D,'index.html')).read()
h=re.sub(r'(src|href)="(img/[^"]+)"',r'\1="%%SITIO%%/\2"',h)
h=re.sub(r'(src|href)="([\w-]+\.(?:js|css))"',r'\1="%%SITIO%%/\2?v='+V+'"',h)
h=h.replace('</head>','''<link rel="canonical" href="%%URL%%">
<meta property="og:type" content="website"><meta property="og:locale" content="es_CL"><meta property="og:url" content="%%URL%%">
<meta property="og:title" content="Patito Lector · Elige tu cita a ciegas"><meta property="og:description" content="Libros sorpresa por categoría, con sus pistas a la vista.">
<meta property="og:image" content="%%SITIO%%/img/logo.webp">
</head>''',1)
open(os.path.join(W,'index.html'),'w').write(h)
open(os.path.join(P,'patito-citas.php'),'w').write(open(os.path.join(D,'fuente/patito-citas.php')).read().replace('@VERSION@',V))
Z=os.path.join(S,'patito-citas.zip')
with zipfile.ZipFile(Z,'w',zipfile.ZIP_DEFLATED) as z:
    for r,_,fs in os.walk(P):
        for f in sorted(fs):a=os.path.join(r,f);z.write(a,os.path.relpath(a,S))
print(Z,round(os.path.getsize(Z)/1e6,1),'MB')
