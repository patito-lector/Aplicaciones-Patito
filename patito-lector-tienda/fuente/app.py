"""Arma el plugin de la app (patitolector.cl/app) desde la rama donde vive, sin la biblioteca personal
y con «Sitio web» llevando a la tienda real: python3 fuente/app.py carpeta_de_salida 1.0.1 [rama]"""
import io,os,re,shutil,subprocess,sys,tarfile,zipfile
S,V=sys.argv[1],sys.argv[2];R=sys.argv[3] if len(sys.argv)>3 else 'origin/claude/upbeat-mendel-0978e7'
G=lambda *a:subprocess.run(['git',*a],capture_output=True,check=True,cwd=subprocess.run(['git','rev-parse','--show-toplevel'],capture_output=True,text=True,check=True).stdout.strip()).stdout
P=os.path.join(S,'patito-lector-app');A=os.path.join(P,'app')
if os.path.exists(P):shutil.rmtree(P)
os.makedirs(A)
with tarfile.open(fileobj=io.BytesIO(G('archive',R,'index.html','manifest.json','sw.js','fonts','icons','inicio','pomodoro','lecturas/index.html'))) as t:t.extractall(A,filter='data')
def ed(f,*rs):
    f=os.path.join(A,f);t=open(f).read()
    for a,b in rs:
        assert t.count(a)==1,(f,a);t=t.replace(a,b)
    open(f,'w').write(t)
open(os.path.join(A,'lecturas/bookmory.js'),'w').write('window.BOOKMORY = { books: [] };\n')
ed('index.html',('href="sitio/index.html"','href="https://patitolector.cl/"'))
ed('sw.js',(",\n  'sitio/', 'sitio/index.html'",''),("patito-lector-v","patito-lector-web-"+V+"-v"))
for r,_,fs in os.walk(A):
    for f in fs:
        if f.endswith('.html'):
            p=os.path.join(r,f);t=open(p).read();open(p,'w').write(re.sub(r'<meta name="claude:search"[^>]*>\n?','',t))
php=re.search(r"r'''(<\?php.*?)'''",G('show',R+':tools/wordpress-plugin.py').decode(),re.S)[1]
for a,b in(('Version: 1.0.0','Version: '+V),("plugins_url('app/', __FILE__)","plugins_url('app/index.html', __FILE__)")):
    assert php.count(a)==1,a;php=php.replace(a,b)
open(os.path.join(P,'patito-lector-app.php'),'w').write(php)
Z=os.path.join(S,'patito-lector-app.zip')
with zipfile.ZipFile(Z,'w',zipfile.ZIP_DEFLATED) as z:
    for r,_,fs in os.walk(P):
        for f in sorted(fs):a=os.path.join(r,f);z.write(a,os.path.relpath(a,S))
print(Z,round(os.path.getsize(Z)/1e6,1),'MB')
