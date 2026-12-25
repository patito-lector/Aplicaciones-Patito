"""Stock y opciones de la tienda para el carrito: escribe ../opciones.js y avisa si datos.js quedó atrasado.
Uso: python3 opciones.py   (lee la API pública de patitolector.cl)"""
import json,re,subprocess,html,os
D=os.path.dirname(os.path.abspath(__file__))+'/../'
API='https://patitolector.cl/wp-json/wc/store/v1/products?per_page=100'
def trae(x):
    o=[];n=1
    while True:
        d=json.loads(subprocess.run(['curl','-s','-m','50','-A','Mozilla/5.0',f'{API}{x}&page={n}'],capture_output=True,text=True).stdout)
        o+=d
        if len(d)<100:return o
        n+=1
limpio=lambda s:re.sub(r'\s+',' ',re.sub(r'[^\w\s+,&()/.-]','',html.unescape(s).replace('\ufe0f',''))).strip()
tope=lambda p:min(p['add_to_cart']['maximum'],10) if p['is_in_stock'] and p['is_purchasable'] else 0
ps=trae('');vs=trae('&type=variation');stock={p['id']:tope(p) for p in ps};op={}
orden={v['id']:i for i,v in enumerate(v for p in ps for v in p['variations'])}
for v in sorted(vs,key=lambda v:orden.get(v['id'],999)):
    n=' · '.join(limpio(x.split(':',1)[1]) for x in re.split(r', (?=[^,:]+: )',v['variation']))
    op.setdefault(v['parent'],[]).append({'i':v['id'],'n':n,'p':int(v['prices']['price']),'m':tope(v)})
for o in op.values():o.sort(key=lambda v:v['p'])
nom={p['id']:p['attributes'][0]['name'] for p in ps if p['type']=='variable'}
J=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':'))
open(D+'opciones.js','w').write('/* generado por fuente/opciones.py: cuántas unidades hay de cada producto y sus opciones */\nwindow.STOCK='+J(stock)+';\nwindow.OPCIONES='+J(op)+';\n')
por={p['id']:p for p in ps}
for f in('datos.js','accesorios.js'):
    for i,p,s in re.findall(r'"i":(\d+),.*?"p":(\d+),.*?"s":(\d)',open(D+f).read()):
        q=por.get(int(i))
        if not q:print(f,i,'ya no está en la tienda; s =',s)
        elif int(q['prices']['price'])!=int(p) or int(q['is_in_stock'])!=int(s):print(f,i,'precio',p,'→',q['prices']['price'],'stock',s,'→',int(q['is_in_stock']))
