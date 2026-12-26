import json, os, re, shutil, base64, io, subprocess, sys
from PIL import Image
REPO='/home/user/Aplicaciones-Patito'; OUT='/tmp/claude-0/s/626024316299/scratchpad/wp/out'
shutil.rmtree(OUT, ignore_errors=True)
plug=f'{OUT}/patito-lector-app'; app=f'{plug}/app'
shutil.copytree(REPO, app, ignore=shutil.ignore_patterns('.git','README.md','.nojekyll','portadas','*.zip','mi-biblioteca-patito.json','form.png','read.png','shelf-empty.png','shelf-full.png','shelf1.png','stats.png','tbr.png'))
# biblioteca personal fuera
open(f'{app}/lecturas/bookmory.js','w').write('window.BOOKMORY = { books: [] };\n')
# quitar metas de Claude (no aplican en la web)
for root,_,fs in os.walk(app):
    for f in fs:
        if f.endswith('.html'):
            p=os.path.join(root,f); s=open(p,encoding='utf-8').read()
            s2=re.sub(r'<meta name="claude:search"[^>]*>\n?','',s)
            if s2!=s: open(p,'w',encoding='utf-8').write(s2)
open(f'{plug}/patito-lector-app.php','w').write(r'''<?php
/**
 * Plugin Name: Patito Lector App
 * Description: La app de Patito Lector (Lecturas, Pomodoro y Sitio web) en patitolector.cl/app. Se instala en el teléfono desde el navegador.
 * Version: 1.0.0
 * Author: Patito Lector
 */
if (!defined('ABSPATH')) exit;

// patitolector.cl/app  ->  la app
add_action('init', function () {
    $path = trim(parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH) ?: '', '/');
    $base = trim(parse_url(home_url(), PHP_URL_PATH) ?: '', '/');
    if ($base !== '' && strpos($path, $base) === 0) $path = trim(substr($path, strlen($base)), '/');
    if ($path === 'app') {
        wp_redirect(plugins_url('app/', __FILE__), 302);
        exit;
    }
});

// Enlace "Abrir la app" en la lista de plugins
add_filter('plugin_action_links_' . plugin_basename(__FILE__), function ($links) {
    array_unshift($links, '<a href="' . esc_url(home_url('/app')) . '" target="_blank">Abrir la app</a>');
    return $links;
});
''')
# zip
z='/tmp/claude-0/s/626024316299/scratchpad/entrega/patito-lector-app.zip'
if os.path.exists(z): os.remove(z)
subprocess.run(['zip','-qr9',z,'patito-lector-app'],cwd=OUT,check=True)
print('zip MB', round(os.path.getsize(z)/1e6,1))

# copia de seguridad con la biblioteca y portadas incrustadas
src=open(f'{REPO}/lecturas/bookmory.js',encoding='utf-8').read()
data=json.loads(src[src.index('{'):src.rindex('}')+1])
books=[]
for b in data['books']:
    b=dict(b)
    if b.get('cover','').startswith('portadas/'):
        im=Image.open(f"{REPO}/lecturas/{b['cover']}").convert('RGB')
        w=220; im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
        buf=io.BytesIO(); im.save(buf,'WEBP',quality=72)
        b['cover']='data:image/webp;base64,'+base64.b64encode(buf.getvalue()).decode()
        if b.get('spine'): b['spineOf']='k'+str(len(b['cover']))+':'+b['cover'][-32:]
    books.append(b)
bk='/tmp/claude-0/s/626024316299/scratchpad/entrega/mi-biblioteca-patito.json'
json.dump({'books':books,'goals':{}},open(bk,'w',encoding='utf-8'),ensure_ascii=False)
print('backup MB', round(os.path.getsize(bk)/1e6,2), len(books))
