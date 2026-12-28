
// ---------- El Club de Patito: recomendaciones de lectores, con aprobación previa ----------
const PATITO_CLUB_DB = '3';
const PATITO_CLUB_AV = 12; // dibujitos disponibles en la app
const PATITO_STK = array('eshoy', 'khe', 'dinero', 'sospechoso', 'cine', 'texto', 'ansiedad', 'fino', 'sedijo', 'sisoy', 'chisme', 'retiro', 'quede', 'bendicion', 'nopuede', 'efe', 'todobien', 'estudioso', 'leanlo', 'destruyo', 'enamore', 'favorito', 'final', 'tension', 'trasnocho', 'saga', 'confort', 'rabia', 'spoiler', 'magia', 'nopresto', 'frase', 'aventura', 'leyendo', 'feliz', 'momento', 'unomas', 'proximas', 'notas', 'resena', 'pistas', 'detalle', 'playlist', 'sillon', 'lluvia', 'invierno', 'dormir', 'cinco', 'estrellas', 'devorado', 'porchisme', 'nadita', 'mail', 'decepcion', 'calor', 'trama', 'chiles', 'cama', 'marcadas', 'sonroje', 'fake', 'contodos', 'grumpy', 'cae', 'joyita', 'cambio', 'proximidad', 'slow', 'mariposas', 'bueno', 'enemies', 'gris', 'traicion', 'familia');
function patito_club_generos() {
    return array('romance' => 'Romance', 'fantasia' => 'Fantasía', 'dark' => 'Dark romance', 'juvenil' => 'Juvenil', 'thriller' => 'Thriller', 'terror' => 'Terror', 'ficcion' => 'Ciencia ficción', 'clasicos' => 'Clásicos', 'historia' => 'Histórica', 'crecimiento' => 'Crecimiento personal', 'comic' => 'Manga y cómic', 'otros' => 'Otros');
}
function patito_club_t($r = false) { global $wpdb; return $wpdb->prefix . ($r ? 'patito_club_gestos' : 'patito_club'); }
function patito_club_tablas() {
    if (get_option('patito_club_db') === PATITO_CLUB_DB) return;
    global $wpdb; require_once ABSPATH . 'wp-admin/includes/upgrade.php';
    $c = $wpdb->get_charset_collate(); $t = patito_club_t(); $r = patito_club_t(true);
    dbDelta("CREATE TABLE $t (
  id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  clave char(32) NOT NULL,
  duena char(64) NOT NULL,
  titulo varchar(200) NOT NULL,
  autora varchar(120) NOT NULL,
  portada varchar(300) NOT NULL,
  estrellas decimal(2,1) NOT NULL,
  resena text NOT NULL,
  apodo varchar(20) NOT NULL,
  dibujo tinyint(3) unsigned NOT NULL,
  spoiler tinyint(1) NOT NULL,
  adulto tinyint(1) NOT NULL,
  generos varchar(80) NOT NULL,
  stickers varchar(60) NOT NULL DEFAULT '',
  gif varchar(40) NOT NULL DEFAULT '',
  elegida tinyint(1) NOT NULL DEFAULT 0,
  frases text NOT NULL,
  estado varchar(10) NOT NULL,
  fecha datetime NOT NULL,
  PRIMARY KEY  (id),
  UNIQUE KEY una (duena,clave),
  KEY estado (estado,fecha),
  KEY clave (clave,estado)
) $c;");
    dbDelta("CREATE TABLE $r (
  resena bigint(20) unsigned NOT NULL,
  quien char(64) NOT NULL,
  tipo varchar(8) NOT NULL,
  PRIMARY KEY  (resena,quien,tipo)
) $c;");
    if ($wpdb->get_var($wpdb->prepare('SHOW TABLES LIKE %s', $wpdb->esc_like($r))) === $r && $wpdb->get_var("SHOW COLUMNS FROM $t LIKE 'frases'")) { update_option('patito_club_db', PATITO_CLUB_DB, true); update_option('patito_club_repaso', '0', true); if (!wp_next_scheduled('patito_club_repasa')) wp_schedule_single_event(time() + 5, 'patito_club_repasa'); }
}
add_action('admin_init', 'patito_club_tablas');
// Una sola vez: cambia las portadas que en realidad eran el dibujo gris de Google. Avanza de a poco y sigue solo
add_action('patito_club_repasa', 'patito_club_repasa');
function patito_club_repasa() {
    global $wpdb; $t = patito_club_t(); $d = get_option('patito_club_repaso', ''); if ($d === '' || get_transient('patito_club_repasando')) return;
    set_transient('patito_club_repasando', 1, 90); $ini = time(); $d = (int) $d; $vistos = array();
    while (time() - $ini < 15) {
        $f = $wpdb->get_row($wpdb->prepare("SELECT id,titulo,autora,portada FROM $t WHERE id>%d AND elegida=0 AND portada LIKE %s ORDER BY id LIMIT 1", $d, 'https://books.google.com/%'));
        if (!$f) { delete_option('patito_club_repaso'); delete_transient('patito_club_repasando'); return; }
        $r = $vistos[$f->portada] ?? patito_app_revisa($f->portada); if ($r === null) break;
        $vistos[$f->portada] = $r;
        if ($r === '') $wpdb->update($t, array('portada' => patito_app_busca($f->titulo, $f->autora, '', '')), array('id' => $f->id));
        $d = (int) $f->id; update_option('patito_club_repaso', (string) $d, true);
    }
    delete_transient('patito_club_repasando'); if (!wp_next_scheduled('patito_club_repasa')) wp_schedule_single_event(time() + 300, 'patito_club_repasa');
}
add_action('rest_api_init', function () {
    patito_club_tablas();
    foreach (array('club' => 'GET', 'club/libro' => 'GET', 'club/enviar' => 'POST', 'club/gesto' => 'POST', 'club/mias' => 'POST', 'club/portada' => 'POST', 'club/borrar' => 'POST') as $ruta => $m)
        register_rest_route('patito-lector/v1', '/' . $ruta, array('methods' => $m, 'permission_callback' => '__return_true', 'callback' => 'patito_' . str_replace('/', '_', $ruta)));
});
function patito_club_da($d, $c = 200) {
    $r = new WP_REST_Response($d, $c);
    $r->header('Cache-Control', 'no-store, max-age=0'); $r->header('X-LiteSpeed-Cache-Control', 'no-cache');
    return $r;
}
function patito_club_no($m, $c = 400) { return patito_club_da(array('error' => $m), $c); }
function patito_club_txt($r, $k, $n, $lineas = false) {
    $v = $r->get_param($k); if (!is_string($v)) return '';
    $v = $lineas ? sanitize_textarea_field($v) : sanitize_text_field($v);
    // fuera caracteres invisibles o que dan vuelta el texto
    $v = preg_replace('/[\x{200B}\x{200E}\x{200F}\x{202A}-\x{202E}\x{2060}-\x{2069}\x{FEFF}]/u', '', $v);
    return trim(mb_substr((string) $v, 0, $n));
}
// La app guarda una llave secreta en el teléfono; aquí solo queda su huella
function patito_club_quien($r) { $t = $r->get_param('llave'); return is_string($t) && preg_match('/^[a-f0-9]{48}$/', $t) ? hash('sha256', $t) : ''; }
function patito_club_tope($que, $max, $seg) {
    $k = 'patito_club_' . md5($que . ($_SERVER['REMOTE_ADDR'] ?? '') . floor(time() / $seg) . wp_salt()); $n = (int) get_transient($k);
    if ($n >= $max) return true;
    set_transient($k, $n + 1, $seg); return false;
}
function patito_club_clave($t, $a) {
    $p = explode(' ', patito_app_llano(preg_split('/[,;&]/u', $a)[0]));
    $c = patito_app_llano(patito_app_corto($t));
    return md5(($c !== '' ? $c : $t) . '|' . end($p));
}
// La portada aprobada para un libro va primero, salvo que quien escribió la reseña haya elegido otra después
function patito_club_tapas($filas) {
    $fo = array(); foreach ($filas as $i => $f) if ($f->portada === '' || empty($f->elegida)) $fo[$i] = array($f->titulo, $f->autora);
    foreach (patito_fotos($fo) as $i => $u) $filas[$i]->portada = $u;
    return $filas;
}
function patito_club_suelta($ti, $au) {
    global $wpdb; $t = patito_club_t(); $k = patito_foto_clave($ti, $au);
    foreach ($wpdb->get_results($wpdb->prepare("SELECT id,titulo,autora FROM $t WHERE elegida=1 AND clave=%s", patito_club_clave($ti, $au))) as $f) if (patito_foto_clave($f->titulo, $f->autora) === $k) $wpdb->update($t, array('elegida' => 0), array('id' => $f->id));
}
function patito_club_frases($v) {
    $o = array(); foreach (array_slice(array_values((array) $v), 0, 3) as $x) {
        if (!is_array($x) || !is_string($x['t'] ?? null)) continue;
        $s = trim(mb_substr((string) preg_replace('/[\x{200B}\x{200E}\x{200F}\x{202A}-\x{202E}\x{2060}-\x{2069}\x{FEFF}]/u', '', sanitize_textarea_field($x['t'])), 0, 400)); if ($s === '') continue;
        $p = is_scalar($x['p'] ?? '') ? (int) ($x['p'] ?? 0) : 0; $o[] = $p > 0 && $p < 100000 ? array('t' => $s, 'p' => $p) : array('t' => $s);
    }
    return $o;
}
function patito_club_items($filas, $mia = false) {
    global $wpdb; if (!$filas) return array();
    $ids = implode(',', array_map(function ($f) { return (int) $f->id; }, $filas)); $n = array();
    foreach ($wpdb->get_results('SELECT resena,tipo,COUNT(*) n FROM ' . patito_club_t(true) . " WHERE resena IN ($ids) AND tipo<>'reporte' GROUP BY resena,tipo") as $g) $n[$g->resena][$g->tipo] = (int) $g->n;
    $filas = patito_club_tapas($filas); $es = array();
    if ($mia && get_option('patito_foto_db')) $es = array_flip($wpdb->get_col($wpdb->prepare('SELECT clave FROM ' . patito_foto_t() . " WHERE duena=%s AND estado='revisar'", $filas[0]->duena)));
    return array_map(function ($f) use ($n, $mia, $es) {
        $o = array('id' => (int) $f->id, 'clave' => $f->clave, 'titulo' => $f->titulo, 'autora' => $f->autora, 'portada' => $f->portada, 'estrellas' => (float) $f->estrellas, 'resena' => $f->resena, 'apodo' => $f->apodo, 'dibujo' => (int) $f->dibujo,
            'spoiler' => (bool) $f->spoiler, 'adulto' => (bool) $f->adulto, 'generos' => array_values(array_filter(explode('|', $f->generos))), 'fecha' => strtotime($f->fecha . ' UTC'), 'gestos' => (object) ($n[$f->id] ?? array()),
            'stickers' => array_values(array_filter(explode('|', $f->stickers ?? ''))), 'gif' => patito_gif_url($f->gif ?? ''), 'frases' => json_decode((string) ($f->frases ?? ''), true) ?: array());
        if ($mia) { $o['estado'] = $f->estado; $o['fotoEspera'] = isset($es[patito_foto_clave($f->titulo, $f->autora)]); }
        return $o;
    }, $filas);
}
function patito_club($r) {
    global $wpdb; $t = patito_club_t(); $w = "estado='visible'"; $v = array(); $por = 15;
    $g = $r->get_param('g'); if (is_string($g) && isset(patito_club_generos()[$g])) { $w .= ' AND generos LIKE %s'; $v[] = '%|' . $g . '|%'; }
    $q = patito_club_txt($r, 'q', 60); if ($q !== '') { $l = '%' . $wpdb->esc_like($q) . '%'; $w .= ' AND (titulo LIKE %s OR autora LIKE %s OR apodo LIKE %s)'; array_push($v, $l, $l, $l); }
    $p = min(200, max(0, (int) $r->get_param('p'))); array_push($v, $por + 1, $p * $por);
    // «Portadas»: un solo resultado por libro
    if ($r->get_param('modo') === 'libros') { $por = 60; array_splice($v, -2, 2, array($por + 1, $p * $por)); $f = $wpdb->get_results($wpdb->prepare("SELECT t.* FROM $t t JOIN (SELECT MAX(id) id,MAX(fecha) f FROM $t WHERE $w GROUP BY clave) x ON x.id=t.id ORDER BY x.f DESC,t.id DESC LIMIT %d OFFSET %d", $v)); }
    else $f = $wpdb->get_results($wpdb->prepare("SELECT * FROM $t WHERE $w ORDER BY fecha DESC,id DESC LIMIT %d OFFSET %d", $v));
    $mas = count($f) > $por; $gs = array();
    if (!$p) foreach ($wpdb->get_col("SELECT DISTINCT generos FROM $t WHERE estado='visible' LIMIT 500") as $x) foreach (array_filter(explode('|', (string) $x)) as $y) $gs[$y] = 1;
    return patito_club_da(array('items' => patito_club_items(array_slice($f, 0, $por)), 'mas' => $mas, 'generos' => array_keys($gs)));
}
function patito_club_libro($r) {
    global $wpdb; $t = patito_club_t(); $k = $r->get_param('k');
    if (!is_string($k) || !preg_match('/^[a-f0-9]{32}$/', $k)) return patito_club_no('No encontré ese libro.', 404);
    $f = $wpdb->get_results($wpdb->prepare("SELECT * FROM $t WHERE clave=%s AND estado='visible' ORDER BY fecha DESC LIMIT 100", $k));
    $d = array(0, 0, 0, 0, 0); $s = 0; $n = 0;
    foreach ($wpdb->get_results($wpdb->prepare("SELECT estrellas e,COUNT(*) n FROM $t WHERE clave=%s AND estado='visible' GROUP BY estrellas", $k)) as $x) { $d[max(1, min(5, (int) ceil($x->e))) - 1] += (int) $x->n; $s += $x->e * $x->n; $n += (int) $x->n; }
    return patito_club_da(array('n' => $n, 'promedio' => $n ? round($s / $n, 1) : 0, 'barras' => $d, 'items' => patito_club_items($f)));
}
function patito_club_enviar($r) {
    global $wpdb; $t = patito_club_t(); $yo = patito_club_quien($r);
    if ($yo === '') return patito_club_no('No pude reconocer tu app. Ciérrala y vuelve a abrirla.');
    if ($r->get_param('reglas') !== true) return patito_club_no('Para participar hay que aceptar las reglas del Club.');
    $ti = patito_club_txt($r, 'titulo', 200); $au = patito_club_txt($r, 'autora', 120); $re = patito_club_txt($r, 'resena', 1500, true); $ap = patito_club_txt($r, 'apodo', 20);
    $es = round(((float) $r->get_param('estrellas')) * 2) / 2;
    if ($ti === '') return patito_club_no('Falta el título del libro.');
    if ($es < .5 || $es > 5) return patito_club_no('Elige cuántas estrellas le das.');
    if (mb_strlen($re) < 10) return patito_club_no('Cuéntanos un poquito más en tu reseña.');
    $fr = is_array($r->get_param('frases')) ? patito_club_frases($r->get_param('frases')) : null;
    if (preg_match('~https?:|www\.|\b[\w-]+\.(com|cl|net|org|shop|store)\b|[\w.]+@[\w-]+\.\w|(\+?\d[\s-]?){9,}~iu', $re . ' ' . $ap . ' ' . implode(' ', array_column($fr ?: array(), 't')))) return patito_club_no('Las reseñas y frases no pueden llevar enlaces, correos ni teléfonos.');
    if (!preg_match('/^[\p{L}\p{N}][\p{L}\p{N} ._-]{1,19}$/u', $ap)) return patito_club_no('Tu apodo debe tener entre 2 y 20 letras o números.');
    if (preg_match('/patitolector|patitooficial|^admin|administrador|soporte|moderador/', str_replace(' ', '', patito_app_llano($ap)))) return patito_club_no('Ese apodo está reservado. Prueba con otro.');
    if ($wpdb->get_var($wpdb->prepare("SELECT id FROM $t WHERE apodo=%s AND duena<>%s LIMIT 1", $ap, $yo))) return patito_club_no('Otro lector ya usa ese apodo. Prueba con otro.', 409);
    if (patito_club_tope('enviar', 60, HOUR_IN_SECONDS)) return patito_club_no('Enviaste muchas reseñas seguidas. Vuelve a intentarlo en una hora.', 429);
    $po = $r->get_param('portada'); $po = is_string($po) ? $po : '';
    $k = patito_club_clave($ti, $au); $era = $wpdb->get_row($wpdb->prepare("SELECT * FROM $t WHERE duena=%s AND clave=%s", $yo, $k));
    // si ya eligió una portada no se toca; si no, se comprueba la que manda la app y se busca otra cuando no sirve
    if ($era && !empty($era->elegida) && $era->portada !== '') $po = $era->portada;
    elseif ($era && $era->portada !== '' && ($po === $era->portada || strpos($po, '/patito-portadas/') !== false)) $po = $era->portada;
    else { $rv = strlen($po) > 300 ? '' : patito_app_revisa($po); if ($rv === '') $po = patito_app_busca($ti, $au, '', ''); elseif ($rv !== null) $po = $rv; }
    $ge = array(); foreach ((array) $r->get_param('generos') as $g) if (is_string($g) && isset(patito_club_generos()[$g])) $ge[$g] = 1;
    $d = array('clave' => $k, 'duena' => $yo, 'titulo' => $ti, 'autora' => $au, 'portada' => $po, 'estrellas' => $es, 'resena' => $re, 'apodo' => $ap, 'dibujo' => min(PATITO_CLUB_AV - 1, max(0, (int) $r->get_param('dibujo'))),
        'spoiler' => (int) (bool) $r->get_param('spoiler'), 'adulto' => (int) (bool) $r->get_param('adulto'), 'generos' => $ge ? '|' . implode('|', array_slice(array_keys($ge), 0, 3)) . '|' : '', 'estado' => 'revisar', 'fecha' => gmdate('Y-m-d H:i:s'));
    $id = $era ? (int) $era->id : 0; $era = $era ? (string) $era->gif : '';
    if ($fr !== null) $d['frases'] = $fr ? wp_json_encode($fr, JSON_UNESCAPED_UNICODE) : ''; elseif (!$id) $d['frases'] = '';
    if (is_array($r->get_param('stickers'))) $d['stickers'] = implode('|', array_slice(array_values(array_unique(array_intersect(array_filter($r->get_param('stickers'), 'is_string'), PATITO_STK))), 0, 3));
    // GIF: sin dato se deja el que había; vacío lo quita; uno nuevo lo reemplaza
    $gi = $r->get_param('gif'); $nu = '';
    if (is_string($gi)) { if ($gi !== '') { $nu = patito_gif_guarda($gi); if (is_wp_error($nu)) return patito_club_no($nu->get_error_message()); } $d['gif'] = $nu; }
    if ($id) { $ok = $wpdb->update($t, $d, array('id' => $id)); $wpdb->delete(patito_club_t(true), array('resena' => $id, 'tipo' => 'reporte')); }
    else {
        $mudo = $wpdb->suppress_errors(true); $ok = $wpdb->insert($t, $d); $wpdb->suppress_errors($mudo);
        // doble toque: la misma reseña entró por otro lado mientras se buscaba la portada
        if ($ok === false && ($id = (int) $wpdb->get_var($wpdb->prepare("SELECT id FROM $t WHERE duena=%s AND clave=%s", $yo, $k)))) $ok = $wpdb->update($t, $d, array('id' => $id));
    }
    if ($ok === false) { patito_gif_borra($nu); return patito_club_no('No pude guardar tu reseña. Inténtalo de nuevo en un rato.', 500); }
    if (isset($d['gif']) && $era !== $nu) patito_gif_borra($era);
    return patito_club_da(array('ok' => true, 'gif' => patito_gif_url($d['gif'] ?? $era)));
}
// Cambiar solo la portada de una reseña propia, sin volver a enviarla entera
function patito_club_portada($r) {
    global $wpdb; $t = patito_club_t(); $yo = patito_club_quien($r);
    $f = $yo === '' ? null : $wpdb->get_row($wpdb->prepare("SELECT * FROM $t WHERE id=%d AND duena=%s", (int) $r->get_param('id'), $yo));
    if (!$f) return patito_club_no('Solo puedes cambiar la portada de tus propias reseñas.', 403);
    if (is_string($r->get_param('foto'))) {
        $ok = patito_foto_pon($yo, $f->titulo, $f->autora, $r->get_param('foto'), true);
        return is_wp_error($ok) ? patito_club_no($ok->get_error_message(), (int) $ok->get_error_data()) : patito_club_da(array('ok' => true, 'espera' => true));
    }
    if (patito_club_tope('tapa', 60, HOUR_IN_SECONDS)) return patito_club_no('Cambiaste muchas portadas seguidas. Vuelve a intentarlo en una hora.', 429);
    $u = $r->get_param('portada'); $u = is_string($u) && strlen($u) <= 300 ? patito_app_revisa($u) : '';
    if ($u === null) return patito_club_no('No pude comprobar esa portada. Inténtalo en un rato.', 503);
    if ($u === '') return patito_club_no('Esa portada no está disponible. Elige otra o sube una foto.');
    $wpdb->update($t, array('portada' => $u, 'elegida' => 1), array('id' => $f->id));
    return patito_club_da(array('ok' => true, 'portada' => $u));
}
function patito_gif_dir() { $u = wp_upload_dir(null, false); return array($u['basedir'] . '/patito-gifs', rtrim((string) wp_parse_url($u['baseurl'], PHP_URL_PATH), '/') . '/patito-gifs'); }
function patito_gif_url($a) { return preg_match('/^[a-f0-9]{32}\.gif$/D', $a) ? patito_gif_dir()[1] . '/' . $a : ''; }
function patito_gif_borra($a) { if (preg_match('/^[a-f0-9]{32}\.gif$/D', (string) $a)) wp_delete_file(patito_gif_dir()[0] . '/' . $a); }
// Rearma el GIF bloque por bloque: solo pasan los cuadros y la repetición. Comentarios, datos ocultos y lo que venga después del final quedan fuera
function patito_gif_limpia($b) {
    $n = strlen($b); if ($n < 20 || !preg_match('/^GIF8[79]a/', $b)) return '';
    $w = unpack('v', $b, 6)[1]; $h = unpack('v', $b, 8)[1]; if ($w < 1 || $h < 1 || $w > 1200 || $h > 1200) return '';
    $f = ord($b[10]); $p = 13 + ($f & 128 ? 3 * (2 << ($f & 7)) : 0); if ($p >= $n) return ''; $o = substr($b, 0, $p); $c = 0;
    $datos = function ($p) use ($b, $n) { while ($p < $n) { $l = ord($b[$p++]); if (!$l) return $p; $p += $l; } return 0; };
    while ($p < $n) {
        $t = $b[$p];
        if ($t === ';') return $c ? $o . ';' : '';
        if ($t === '!') {
            if ($p + 2 >= $n) return ''; $e = $datos($p + 2); if (!$e || $e > $n) return ''; $s = substr($b, $p, $e - $p); $q = ord($b[$p + 1]);
            if (($q === 0xF9 && strlen($s) === 8) || ($q === 0xFF && strlen($s) === 19 && substr($s, 3, 11) === 'NETSCAPE2.0')) $o .= $s;
            $p = $e;
        } elseif ($t === ',') {
            if ($p + 11 >= $n) return ''; $f = ord($b[$p + 9]); $e = $datos($p + 11 + ($f & 128 ? 3 * (2 << ($f & 7)) : 0)); if (!$e || $e > $n || ++$c > 400) return '';
            $o .= substr($b, $p, $e - $p); $p = $e;
        } else return '';
    }
    return $c ? $o . ';' : ''; // le faltaba el final
}
function patito_gif_guarda($d) {
    $no = new WP_Error('gif', 'No pude leer ese GIF. Prueba con otro.');
    if (strlen($d) > 4300000) return new WP_Error('gif', 'Ese GIF es muy pesado. Máximo 3 MB.');
    if (strpos($d, 'data:image/gif;base64,') !== 0) return $no;
    $b = base64_decode(substr($d, 22), true); $b = $b ? patito_gif_limpia($b) : ''; if ($b === '' || !@getimagesizefromstring($b)) return $no;
    if (patito_club_tope('gif', 15, HOUR_IN_SECONDS)) return new WP_Error('gif', 'Subiste muchos GIF seguidos. Vuelve a intentarlo en una hora.');
    $dir = patito_gif_dir()[0]; $a = bin2hex(random_bytes(16)) . '.gif';
    if (!wp_mkdir_p($dir) || @file_put_contents($dir . '/' . $a, $b) !== strlen($b)) return new WP_Error('gif', 'No pude guardar el GIF. Envía tu reseña sin él o inténtalo más tarde.');
    if (!is_file($dir . '/index.html')) @file_put_contents($dir . '/index.html', '');
    return $a;
}
function patito_club_gesto($r) {
    global $wpdb; $yo = patito_club_quien($r); $id = (int) $r->get_param('id'); $q = $r->get_param('tipo'); $g = patito_club_t(true); $t = patito_club_t();
    if ($yo === '' || !in_array($q, array('leer', 'amor', 'llanto', 'reporte'), true)) return patito_club_no('No se pudo.');
    if (patito_club_tope($q === 'reporte' ? 'reporte' : 'gesto', $q === 'reporte' ? 15 : 400, HOUR_IN_SECONDS)) return patito_club_no('Vas muy rápido. Prueba en un rato.', 429);
    if (!$wpdb->get_var($wpdb->prepare("SELECT id FROM $t WHERE id=%d AND estado='visible'", $id))) return patito_club_no('Esa reseña ya no está.', 404);
    if ($r->get_param('si')) $wpdb->query($wpdb->prepare("INSERT IGNORE INTO $g (resena,quien,tipo) VALUES (%d,%s,%s)", $id, $yo, $q));
    elseif ($q !== 'reporte') $wpdb->delete($g, array('resena' => $id, 'quien' => $yo, 'tipo' => $q));
    $n = (int) $wpdb->get_var($wpdb->prepare("SELECT COUNT(*) FROM $g WHERE resena=%d AND tipo=%s", $id, $q));
    if ($q !== 'reporte') return patito_club_da(array('n' => $n));
    // con 3 reportes se esconde hasta que la revises
    if ($n >= 3) $wpdb->update($t, array('estado' => 'revisar'), array('id' => $id));
    return patito_club_da(array('ok' => true));
}
function patito_club_mias($r) {
    global $wpdb; $yo = patito_club_quien($r); if ($yo === '') return patito_club_da(array('items' => array()));
    return patito_club_da(array('items' => patito_club_items($wpdb->get_results($wpdb->prepare('SELECT * FROM ' . patito_club_t() . ' WHERE duena=%s ORDER BY fecha DESC LIMIT 200', $yo)), true)));
}
function patito_club_quita($id) { global $wpdb; patito_gif_borra($wpdb->get_var($wpdb->prepare('SELECT gif FROM ' . patito_club_t() . ' WHERE id=%d', $id))); $wpdb->delete(patito_club_t(true), array('resena' => $id)); return $wpdb->delete(patito_club_t(), array('id' => $id)); }
function patito_club_borrar($r) {
    global $wpdb; $yo = patito_club_quien($r);
    $id = $yo === '' ? 0 : (int) $wpdb->get_var($wpdb->prepare('SELECT id FROM ' . patito_club_t() . ' WHERE id=%d AND duena=%s', (int) $r->get_param('id'), $yo));
    if (!$id) return patito_club_no('Solo puedes borrar tus propias reseñas.', 403);
    patito_club_quita($id); return patito_club_da(array('ok' => true));
}

// Panel: Club de Patito
add_action('admin_menu', function () {
    global $wpdb; $n = get_option('patito_club_db') ? (int) $wpdb->get_var('SELECT COUNT(*) FROM ' . patito_club_t() . " WHERE estado='revisar'") : 0; $n += patito_foto_cuantas();
    add_menu_page('Club de Patito', 'Club de Patito' . ($n ? ' <span class="awaiting-mod"><span>' . $n . '</span></span>' : ''), 'moderate_comments', 'patito-club', 'patito_club_panel', 'dashicons-format-chat', 26);
});
add_action('admin_post_patito_club', function () {
    global $wpdb; $id = (int) ($_POST['id'] ?? 0);
    if (!current_user_can('moderate_comments')) wp_die('No tienes permiso.', '', array('response' => 403));
    check_admin_referer('patito_club_' . $id);
    $h = $_POST['hacer'] ?? ''; $ver = ($_POST['ver'] ?? '') === 'visible' ? 'visible' : 'revisar';
    if ($h === 'aprobar') { $wpdb->update(patito_club_t(), array('estado' => 'visible'), array('id' => $id)); $wpdb->delete(patito_club_t(true), array('resena' => $id, 'tipo' => 'reporte')); }
    elseif ($h === 'esconder') $wpdb->update(patito_club_t(), array('estado' => 'revisar'), array('id' => $id));
    elseif ($h === 'borrar') patito_club_quita($id);
    wp_safe_redirect(admin_url('admin.php?page=patito-club&ver=' . $ver . '&listo=' . (in_array($h, array('aprobar', 'esconder', 'borrar'), true) ? $h : ''))); exit;
});
// Panel: poner la portada de un libro, con una foto o con el enlace de una imagen
add_action('admin_post_patito_tapa', function () {
    global $wpdb; $id = (int) ($_POST['id'] ?? 0); if (!current_user_can('moderate_comments')) wp_die('No tienes permiso.', '', array('response' => 403));
    check_admin_referer('patito_tapa_' . $id);
    $f = $wpdb->get_row($wpdb->prepare('SELECT * FROM ' . patito_club_t() . ' WHERE id=%d', $id)); $b = ''; $a = $_FILES['foto'] ?? array(); $u = esc_url_raw(trim(wp_unslash((string) ($_POST['enlace'] ?? ''))), array('https', 'http'));
    if (!empty($a['tmp_name']) && is_uploaded_file($a['tmp_name']) && $a['size'] < 15000000) $b = (string) file_get_contents($a['tmp_name']);
    elseif ($u !== '') { $x = wp_safe_remote_get($u, array('timeout' => 12, 'user-agent' => 'Mozilla/5.0', 'limit_response_size' => 15000000)); if (!is_wp_error($x) && (int) wp_remote_retrieve_response_code($x) === 200) $b = (string) wp_remote_retrieve_body($x); }
    $ok = $f && $b !== '' && !patito_app_gris($b) && patito_foto_mia($f->titulo, $f->autora, $b);
    wp_safe_redirect(admin_url('admin.php?page=patito-club&ver=' . (($_POST['ver'] ?? '') === 'visible' ? 'visible' : 'revisar') . '&pag=' . max(1, (int) ($_POST['pag'] ?? 1)) . '&listo=' . ($ok ? 'tapa' : 'notapa')) . '#r' . $id); exit;
});
function patito_club_panel() {
    patito_club_repasa(); global $wpdb; $t = patito_club_t(); $g = patito_club_t(true); $ver = in_array($_GET['ver'] ?? '', array('visible', 'portadas'), true) ? $_GET['ver'] : 'revisar'; $gen = patito_club_generos();
    $n = array('revisar' => 0, 'visible' => 0); foreach ($wpdb->get_results("SELECT estado,COUNT(*) n FROM $t GROUP BY estado") as $x) $n[$x->estado] = (int) $x->n;
    $p = max(1, (int) ($_GET['pag'] ?? 1));
    $f = $wpdb->get_results($wpdb->prepare("SELECT r.*,(SELECT COUNT(*) FROM $g WHERE resena=r.id AND tipo='reporte') rep FROM $t r WHERE estado=%s ORDER BY rep DESC,fecha " . ($ver === 'revisar' ? 'ASC' : 'DESC') . ' LIMIT 30 OFFSET %d', $ver, ($p - 1) * 30)); patito_club_tapas($f);
    $av = array('aprobar' => 'Listo, ya se ve en la app.', 'esconder' => 'Ya no se ve en la app. Quedó en «Por revisar».', 'borrar' => 'Reseña borrada.', 'foto' => 'Listo, esa portada ya aparece en la app y en el Club.', 'sinfoto' => 'Portada borrada.', 'tapa' => 'Listo, el libro ya tiene su portada nueva en el Club y en la app.', 'notapa' => 'No pude usar esa imagen. Guárdala en tu teléfono o computador y súbela con «Elegir archivo».');
    echo '<div class="wrap"><h1>Club de Patito</h1><p>Ninguna reseña ni foto se muestra en la app hasta que la apruebes.</p>';
    if (isset($av[$_GET['listo'] ?? ''])) echo '<div class="notice notice-' . ($_GET['listo'] === 'notapa' ? 'error' : 'success') . ' is-dismissible"><p>' . esc_html($av[$_GET['listo']]) . '</p></div>';
    echo '<ul class="subsubsub"><li><a href="' . esc_url(admin_url('admin.php?page=patito-club')) . '"' . ($ver === 'revisar' ? ' class="current"' : '') . '>Por revisar <span class="count">(' . $n['revisar'] . ')</span></a> | </li><li><a href="' . esc_url(admin_url('admin.php?page=patito-club&ver=visible')) . '"' . ($ver === 'visible' ? ' class="current"' : '') . '>En la app <span class="count">(' . $n['visible'] . ')</span></a> | </li><li><a href="' . esc_url(admin_url('admin.php?page=patito-club&ver=portadas')) . '"' . ($ver === 'portadas' ? ' class="current"' : '') . '>Portadas <span class="count">(' . patito_foto_cuantas() . ' por revisar)</span></a></li></ul>';
    echo '<style>.pcl{clear:both;max-width:1000px}.pcl .f{display:flex;gap:16px;align-items:flex-start;background:#fff;border:1px solid #dcdcde;border-radius:10px;padding:14px;margin:0 0 10px}.pcl img,.pcl .s{width:62px;height:93px;object-fit:cover;border-radius:5px;background:#f6e4ec;flex:none}.pcl img.k{width:80px;height:80px;background:none;margin-right:4px}.pcl img.g{width:auto;height:150px;max-width:100%;object-fit:contain}.pcl .c{flex:1;min-width:0;overflow-wrap:anywhere}.pcl .e{color:#b8860b;letter-spacing:1px}.pcl .m{display:inline-block;background:#f6e4ec;color:#8a3f64;border-radius:99px;padding:1px 9px;font-size:12px;margin:6px 4px 0 0}.pcl .m.r{background:#fbeaea;color:#a02c2c;font-weight:600}.pcl p{margin:6px 0;white-space:pre-line}.pcl form{display:flex;gap:6px;flex-wrap:wrap}.pcl details{margin:10px 0 0}.pcl summary{cursor:pointer;color:#8a3f64;font-weight:600;padding:6px 0}.pcl details form{flex-direction:column;align-items:flex-start;gap:10px;width:auto;max-width:460px;background:#fdf7fa;border-radius:8px;padding:12px}.pcl details input[type=url]{width:100%}.pcl .fr{border-left:3px solid #e3a8c4;padding:2px 0 2px 10px;margin:8px 0;font-style:italic;white-space:pre-line}.pcl .b{color:#a02c2c!important;border-color:#d9a3a3!important}@media(max-width:700px){.pcl .f{flex-wrap:wrap}.pcl form{width:100%}.pcl form button{flex:1}}</style><div class="pcl">';
    if ($ver === 'portadas') { patito_foto_panel(); echo '</div></div>'; return; }
    if (!$f) echo '<div class="f"><div class="c">' . ($ver === 'revisar' ? 'No hay reseñas por revisar. 🐥' : 'Todavía no hay reseñas en la app.') . '</div></div>';
    foreach ($f as $x) {
        $m = array(); if ($x->spoiler) $m[] = 'Spoiler'; if ($x->adulto) $m[] = '+18'; foreach (array_filter(explode('|', $x->generos)) as $k) if (isset($gen[$k])) $m[] = $gen[$k];
        echo '<div class="f" id="r' . (int) $x->id . '">' . ($x->portada ? '<img src="' . esc_url($x->portada) . '" alt="" loading="lazy">' : '<div class="s"></div>') . '<div class="c"><strong>' . esc_html($x->titulo) . '</strong> · ' . esc_html($x->autora) . '<br><span class="e">' . str_repeat('★', (int) $x->estrellas) . (fmod($x->estrellas, 1) ? '½' : '') . '</span> por <strong>' . esc_html($x->apodo) . '</strong> · ' . esc_html(get_date_from_gmt($x->fecha, 'j M Y, H:i')) . '<p>' . esc_html($x->resena) . '</p>';
        foreach (json_decode((string) $x->frases, true) ?: array() as $y) echo '<div class="fr">«' . esc_html($y['t']) . '»' . (empty($y['p']) ? '' : ' · pág. ' . (int) $y['p']) . '</div>';
        foreach (array_intersect(PATITO_STK, explode('|', $x->stickers)) as $k) echo '<img class="k" src="' . esc_url(plugins_url('app/lecturas/stickers/' . $k . '.webp', __FILE__)) . '" alt="">';
        if ($x->gif) echo '<img class="k g" src="' . esc_url(patito_gif_url($x->gif)) . '" alt="GIF" loading="lazy">';
        if ($x->stickers || $x->gif) echo '<br>';
        if ($x->rep) echo '<span class="m r">' . (int) $x->rep . ((int) $x->rep === 1 ? ' reporte' : ' reportes') . '</span>';
        foreach ($m as $y) echo '<span class="m">' . esc_html($y) . '</span>';
        echo '<details><summary>🖼 Cambiar portada</summary><form method="post" enctype="multipart/form-data" action="' . esc_url(admin_url('admin-post.php')) . '"><input type="hidden" name="action" value="patito_tapa"><input type="hidden" name="id" value="' . (int) $x->id . '"><input type="hidden" name="ver" value="' . esc_attr($ver) . '"><input type="hidden" name="pag" value="' . $p . '">' . wp_nonce_field('patito_tapa_' . $x->id, '_wpnonce', true, false)
            . '<label>Sube una imagen<br><input type="file" name="foto" accept="image/*"></label><label style="width:100%">O pega el enlace de una imagen<br><input type="url" name="enlace" placeholder="https://…"></label><a href="' . esc_url('https://www.google.com/search?udm=2&q=' . rawurlencode($x->titulo . ' ' . $x->autora . ' portada libro')) . '" target="_blank" rel="noopener noreferrer">Buscar la portada en Google</a><button class="button button-primary">Guardar portada</button></form></details>';
        echo '</div><form method="post" action="' . esc_url(admin_url('admin-post.php')) . '"><input type="hidden" name="action" value="patito_club"><input type="hidden" name="id" value="' . (int) $x->id . '"><input type="hidden" name="ver" value="' . esc_attr($ver) . '">' . wp_nonce_field('patito_club_' . $x->id, '_wpnonce', true, false);
        echo $ver === 'revisar' ? '<button class="button button-primary" name="hacer" value="aprobar">Aprobar</button>' : '<button class="button" name="hacer" value="esconder">Esconder</button>';
        if ($ver === 'visible' && $x->rep) echo '<button class="button" name="hacer" value="aprobar">Está bien</button>';
        echo '<button class="button b" name="hacer" value="borrar" onclick="return confirm(\'¿Borrar esta reseña para siempre?\')">Borrar</button></form></div>';
    }
    $u = admin_url('admin.php?page=patito-club&ver=' . $ver . '&pag=');
    if ($p > 1) echo '<a class="button" href="' . esc_url($u . ($p - 1)) . '">‹ Anteriores</a> ';
    if ($n[$ver] > $p * 30) echo '<a class="button" href="' . esc_url($u . ($p + 1)) . '">Siguientes ›</a>';
    echo '</div></div>';
}
