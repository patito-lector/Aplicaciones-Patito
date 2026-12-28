// ---------- Portadas que comparten los lectores, para libros que no tienen imagen en internet ----------
const PATITO_FOTO_DB = '1';
function patito_foto_t() { global $wpdb; return $wpdb->prefix . 'patito_portadas'; }
function patito_foto_tablas() {
    if (get_option('patito_foto_db') === PATITO_FOTO_DB) return;
    global $wpdb; require_once ABSPATH . 'wp-admin/includes/upgrade.php'; $t = patito_foto_t();
    dbDelta("CREATE TABLE $t (
  id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  clave char(32) NOT NULL,
  duena char(64) NOT NULL,
  titulo varchar(200) NOT NULL,
  autora varchar(120) NOT NULL,
  archivo char(36) NOT NULL,
  estado varchar(10) NOT NULL,
  fecha datetime NOT NULL,
  PRIMARY KEY  (id),
  UNIQUE KEY una (duena,clave),
  KEY clave (clave,estado),
  KEY estado (estado,fecha)
) " . $wpdb->get_charset_collate() . ';');
    if ($wpdb->get_var($wpdb->prepare('SHOW TABLES LIKE %s', $wpdb->esc_like($t))) === $t) update_option('patito_foto_db', PATITO_FOTO_DB, true);
}
add_action('admin_init', 'patito_foto_tablas');
add_action('rest_api_init', function () {
    patito_foto_tablas();
    foreach (array('subir', 'quitar', 'nuevas') as $x) register_rest_route('patito-lector/v1', '/portadas/' . $x, array('methods' => 'POST', 'permission_callback' => '__return_true', 'callback' => 'patito_foto_' . $x));
});
// Mismo libro = mismo título, mismo tomo y mismo apellido. El tomo 1 vale igual que «sin número».
function patito_foto_clave($t, $a) {
    $p = explode(' ', patito_app_llano(preg_split('/[,;&]/u', $a)[0]));
    $c = patito_app_llano(preg_replace('/\([^)]*\)|\[[^\]]*\]/u', ' ', $t)); $n = array();
    if (preg_match_all('/\([^)]*\)|\[[^\]]*\]/u', $t, $m) && preg_match_all('/\d+/', implode(' ', $m[0]), $d)) $n = array_diff(array_unique(array_map('intval', $d[0])), array(1));
    sort($n);
    return md5(($c !== '' ? $c : patito_app_llano($t)) . '|' . implode(',', $n) . '|' . end($p));
}
function patito_foto_dir() { $u = wp_upload_dir(null, false); return array($u['basedir'] . '/patito-portadas', rtrim((string) wp_parse_url($u['baseurl'], PHP_URL_PATH), '/') . '/patito-portadas'); }
// Portadas aprobadas para una lista de [título, autora]; responde en el mismo orden
function patito_fotos($libros) {
    global $wpdb; if (!$libros || !get_option('patito_foto_db')) return array();
    $k = array(); foreach ($libros as $i => $l) $k[$i] = patito_foto_clave($l[0], $l[1]);
    $u = array_values(array_unique($k)); $r = array(); $d = patito_foto_dir()[1];
    foreach ($wpdb->get_results($wpdb->prepare('SELECT clave,archivo FROM ' . patito_foto_t() . " WHERE estado='visible' AND clave IN (" . implode(',', array_fill(0, count($u), '%s')) . ')', $u)) as $f) $r[$f->clave] = $d . '/' . $f->archivo;
    $o = array(); foreach ($k as $i => $c) if (isset($r[$c])) $o[$i] = $r[$c];
    return $o;
}
function patito_foto_nuevas($r) {
    $l = array(); foreach (array_slice(array_values((array) $r->get_param('libros')), 0, 400) as $x) $l[] = array(is_array($x) && is_string($x[0] ?? null) ? mb_substr($x[0], 0, 200) : '', is_array($x) && is_string($x[1] ?? null) ? mb_substr($x[1], 0, 120) : '');
    if (patito_club_tope('nuevas', 200, HOUR_IN_SECONDS)) return patito_club_no('Prueba en un rato.', 429);
    return patito_club_da(array('urls' => (object) patito_fotos($l)));
}
function patito_foto_borra($f) { global $wpdb; if (preg_match('/^[a-f0-9]{32}\.jpg$/', $f->archivo)) wp_delete_file(patito_foto_dir()[0] . '/' . $f->archivo); $wpdb->delete(patito_foto_t(), array('id' => $f->id)); }
function patito_foto_subir($r) {
    $yo = patito_club_quien($r);
    if ($yo === '') return patito_club_no('No pude reconocer tu app. Ciérrala y vuelve a abrirla.');
    $ti = patito_club_txt($r, 'titulo', 200); $au = patito_club_txt($r, 'autora', 120); $fo = $r->get_param('foto');
    if ($ti === '') return patito_club_no('Falta el título del libro.');
    $ok = patito_foto_pon($yo, $ti, $au, $fo, false);
    return is_wp_error($ok) ? patito_club_no($ok->get_error_message(), (int) $ok->get_error_data()) : patito_club_da(array('ok' => true) + ($ok === 'ya' ? array('ya' => true) : array()));
}
// Deja una foto por revisar. $cambiar: propone otra aunque el libro ya tenga una; la que se ve sigue ahí hasta que la apruebes
function patito_foto_pon($yo, $ti, $au, $fo, $cambiar) {
    global $wpdb; $t = patito_foto_t(); $no = function ($m, $c = 400) { return new WP_Error('foto', $m, $c); };
    if (!is_string($fo) || strlen($fo) > 700000 || !preg_match('~^data:image/(webp|jpeg|png);base64,([A-Za-z0-9+/=]+)$~D', $fo, $m)) return $no('No pude leer esa foto.');
    $k = patito_foto_clave($ti, $au);
    if (!$cambiar && $wpdb->get_var($wpdb->prepare("SELECT id FROM $t WHERE clave=%s AND estado='visible' LIMIT 1", $k))) return 'ya';
    if (patito_club_tope('foto', 40, HOUR_IN_SECONDS)) return $no('Compartiste muchas portadas seguidas. Vuelve a intentarlo en una hora.', 429);
    if ((int) $wpdb->get_var("SELECT COUNT(*) FROM $t WHERE estado='revisar'") >= 1500) return $no('Hay muchas portadas en espera. Prueba otro día.', 429);
    // se mide antes de abrirla y se dibuja de nuevo: así no quedan ubicación ni otros datos ocultos
    $b = base64_decode($m[2], true); $z = $b ? @getimagesizefromstring($b) : false;
    if (!$z || $z[0] < 60 || $z[1] < 60 || $z[0] > 1600 || $z[1] > 2400 || !function_exists('imagecreatefromstring') || !($im = @imagecreatefromstring($b))) return $no('No pude leer esa foto.');
    $dir = patito_foto_dir()[0]; $ar = patito_foto_archivo($im); if ($ar === '') return $no('No pude guardar la foto. Inténtalo más tarde.', 500);
    if ($cambiar) $wpdb->query($wpdb->prepare("UPDATE $t SET duena=%s WHERE duena=%s AND clave=%s AND estado='visible'", hash('sha256', $yo . '|vieja'), $yo, $k));
    foreach ($wpdb->get_results($wpdb->prepare("SELECT id,archivo FROM $t WHERE duena=%s AND clave=%s", $yo, $k)) as $f) patito_foto_borra($f);
    if (!$wpdb->insert($t, array('clave' => $k, 'duena' => $yo, 'titulo' => $ti, 'autora' => $au, 'archivo' => $ar, 'estado' => 'revisar', 'fecha' => gmdate('Y-m-d H:i:s')))) { wp_delete_file($dir . '/' . $ar); return $no('No pude guardar la foto. Inténtalo más tarde.', 500); }
    return true;
}
function patito_foto_archivo($im) {
    $a = imagesx($im); $b = imagesy($im); $w = min(400, $a); $h = max(1, (int) round($b * $w / $a)); $n = imagecreatetruecolor($w, $h);
    imagefill($n, 0, 0, imagecolorallocate($n, 255, 255, 255)); imagecopyresampled($n, $im, 0, 0, 0, 0, $w, $h, $a, $b);
    $dir = patito_foto_dir()[0]; $ar = bin2hex(random_bytes(16)) . '.jpg';
    if (!wp_mkdir_p($dir) || !imagejpeg($n, $dir . '/' . $ar, 85)) return '';
    if (!is_file($dir . '/index.html')) @file_put_contents($dir . '/index.html', '');
    return $ar;
}
// Portada puesta desde el panel: queda al tiro para todos los que tengan ese libro
function patito_foto_mia($ti, $au, $b) {
    global $wpdb; $t = patito_foto_t(); wp_raise_memory_limit('image');
    $z = $b !== '' ? @getimagesizefromstring($b) : false;
    if (!$z || $z[0] < 60 || $z[1] < 60 || $z[0] * $z[1] > 5e7 || !function_exists('imagecreatefromstring') || !($im = @imagecreatefromstring($b))) return false;
    // las fotos de teléfono traen el giro anotado aparte
    $g = $z[2] === IMAGETYPE_JPEG && function_exists('exif_read_data') ? (int) ((@exif_read_data('data://image/jpeg;base64,' . base64_encode($b)) ?: array())['Orientation'] ?? 1) : 1;
    if (isset(array(3 => 180, 6 => 270, 8 => 90)[$g])) $im = imagerotate($im, array(3 => 180, 6 => 270, 8 => 90)[$g], 0) ?: $im;
    $ar = patito_foto_archivo($im); if ($ar === '') return false;
    $k = patito_foto_clave($ti, $au);
    foreach ($wpdb->get_results($wpdb->prepare("SELECT id,archivo FROM $t WHERE clave=%s", $k)) as $x) patito_foto_borra($x);
    patito_club_suelta($ti, $au);
    return (bool) $wpdb->insert($t, array('clave' => $k, 'duena' => hash('sha256', 'panel'), 'titulo' => $ti, 'autora' => $au, 'archivo' => $ar, 'estado' => 'visible', 'fecha' => gmdate('Y-m-d H:i:s')));
}
function patito_foto_quitar($r) {
    global $wpdb; $yo = patito_club_quien($r); if ($yo === '') return patito_club_no('No se pudo.');
    foreach ($wpdb->get_results($wpdb->prepare('SELECT id,archivo FROM ' . patito_foto_t() . ' WHERE duena IN (%s,%s) AND clave=%s', $yo, hash('sha256', $yo . '|vieja'), patito_foto_clave(patito_club_txt($r, 'titulo', 200), patito_club_txt($r, 'autora', 120)))) as $f) patito_foto_borra($f);
    return patito_club_da(array('ok' => true));
}
function patito_foto_cuantas($e = 'revisar') { global $wpdb; return get_option('patito_foto_db') ? (int) $wpdb->get_var($wpdb->prepare('SELECT COUNT(*) FROM ' . patito_foto_t() . ' WHERE estado=%s', $e)) : 0; }
add_action('admin_post_patito_foto', function () {
    global $wpdb; $id = (int) ($_POST['id'] ?? 0); $t = patito_foto_t();
    if (!current_user_can('moderate_comments')) wp_die('No tienes permiso.', '', array('response' => 403));
    check_admin_referer('patito_foto_' . $id);
    $h = $_POST['hacer'] ?? ''; $f = $wpdb->get_row($wpdb->prepare("SELECT * FROM $t WHERE id=%d", $id));
    if ($f && $h === 'aprobar') {
        foreach ($wpdb->get_results($wpdb->prepare("SELECT id,archivo FROM $t WHERE clave=%s AND id<>%d", $f->clave, $id)) as $x) patito_foto_borra($x); // queda una por libro
        $wpdb->update($t, array('estado' => 'visible'), array('id' => $id)); patito_club_suelta($f->titulo, $f->autora);
    } elseif ($f && $h === 'borrar') patito_foto_borra($f);
    wp_safe_redirect(admin_url('admin.php?page=patito-club&ver=portadas&listo=' . ($h === 'aprobar' ? 'foto' : 'sinfoto'))); exit;
});
function patito_foto_panel() {
    global $wpdb; $t = patito_foto_t(); $d = patito_foto_dir()[1]; $p = max(1, (int) ($_GET['pag'] ?? 1));
    $f = $wpdb->get_results($wpdb->prepare("SELECT * FROM $t ORDER BY estado='revisar' DESC,fecha DESC LIMIT 40 OFFSET %d", ($p - 1) * 40));
    echo '<p style="clear:both">Fotos que subieron tus lectores para sus libros. Al aprobar una, aparece en el Club y en la app para todos los que tengan ese libro, y reemplaza a la que hubiera. Para poner tú una portada, ve a «En la app» y toca «Cambiar portada». Revisa que sea la portada correcta y que no salgan personas.</p>';
    if (!$f) echo '<div class="f"><div class="c">Todavía no hay portadas compartidas. 🐥</div></div>';
    foreach ($f as $x) {
        $q = $x->estado === 'revisar';
        echo '<div class="f"><a href="' . esc_url($d . '/' . $x->archivo) . '" target="_blank" rel="noopener"><img style="width:92px;height:138px;object-fit:contain" src="' . esc_url($d . '/' . $x->archivo) . '" alt="" loading="lazy"></a><div class="c"><strong>' . esc_html($x->titulo) . '</strong> · ' . esc_html($x->autora) . '<br><span class="m' . ($q ? ' r' : '') . '">' . ($q ? 'Por revisar' : 'En la app') . '</span> ' . esc_html(get_date_from_gmt($x->fecha, 'j M Y, H:i')) . '<p><a href="' . esc_url('https://www.google.com/search?udm=2&q=' . rawurlencode($x->titulo . ' ' . $x->autora . ' portada')) . '" target="_blank" rel="noopener noreferrer">Comparar en Google</a></p></div><form method="post" action="' . esc_url(admin_url('admin-post.php')) . '"><input type="hidden" name="action" value="patito_foto"><input type="hidden" name="id" value="' . (int) $x->id . '">' . wp_nonce_field('patito_foto_' . $x->id, '_wpnonce', true, false) . ($q ? '<button class="button button-primary" name="hacer" value="aprobar">Aprobar</button>' : '') . '<button class="button b" name="hacer" value="borrar" onclick="return confirm(\'¿Borrar esta portada para siempre?\')">Borrar</button></form></div>';
    }
    $u = admin_url('admin.php?page=patito-club&ver=portadas&pag=');
    if ($p > 1) echo '<a class="button" href="' . esc_url($u . ($p - 1)) . '">‹ Anteriores</a> ';
    if (count($f) === 40) echo '<a class="button" href="' . esc_url($u . ($p + 1)) . '">Siguientes ›</a>';
}
