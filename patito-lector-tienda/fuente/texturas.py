# Genera ../texturas.js: portadas y recortes como datos, para que la máquina y el pasillo 3D funcionen también abriendo index.html con doble clic
import base64,glob,json,os
D=os.path.dirname(os.path.abspath(__file__))+'/../'
f=sorted(glob.glob(D+'img/tapas/*.webp'))+sorted(glob.glob(D+'img/acc/*.webp'))+[D+'img/patito.webp',D+'img/patitos-reales.webp']
open(D+'texturas.js','w').write('window.TEX='+json.dumps({os.path.relpath(x,D):'data:image/webp;base64,'+base64.b64encode(open(x,'rb').read()).decode() for x in f},separators=(',',':'))+';\n')
