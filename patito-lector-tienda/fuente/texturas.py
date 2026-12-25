# Genera ../texturas.js: portadas como datos, para que la máquina funcione también abriendo index.html con doble clic
import base64,glob,json,os
D=os.path.dirname(os.path.abspath(__file__))+'/../'
f=sorted(glob.glob(D+'img/tapas/*.webp'))
open(D+'texturas.js','w').write('window.TEX='+json.dumps({os.path.relpath(x,D):'data:image/webp;base64,'+base64.b64encode(open(x,'rb').read()).decode() for x in f},separators=(',',':'))+';\n')
