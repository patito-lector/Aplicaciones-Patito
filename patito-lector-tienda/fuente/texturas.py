# Genera ../texturas.js: las portadas como datos, para que el pasillo 3D funcione también abriendo index.html con doble clic
import base64,glob,json,os,re
D=os.path.dirname(os.path.abspath(__file__))+'/../'
cajas=re.findall(r'"i":(\d+),"t":"c"',open(D+'datos.js').read())
f=sorted(glob.glob(D+'img/tapas/*.webp'))+[D+'img/fotos/%s.webp'%i for i in cajas]+[D+'img/patito.webp',D+'img/patitos-reales.webp']
open(D+'texturas.js','w').write('window.TEX='+json.dumps({os.path.relpath(x,D):'data:image/webp;base64,'+base64.b64encode(open(x,'rb').read()).decode() for x in f},separators=(',',':'))+';\n')
