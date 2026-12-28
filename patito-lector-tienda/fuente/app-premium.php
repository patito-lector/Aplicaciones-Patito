// ---------- Patito Premium: pase anual con código, copias semanales y anuncios de la tienda ----------
const PATITO_PASE_DB = '1';
const PATITO_PASE_DIAS = 365;
const PATITO_PASE_APARATOS = 5;
const PATITO_COPIAS = 4;
const PATITO_COPIA_MAX = 6000000;
function patito_pase_t($c = false) { global $wpdb; return $wpdb->prefix . ($c ? 'patito_copias' : 'patito_pases'); }
function patito_pase_tablas() {
    if (get_option('patito_pase_db') === PATITO_PASE_DB) return;
    global $wpdb; require_once ABSPATH . 'wp-admin/includes/upgrade.php'; $c = $wpdb->get_charset_collate(); $t = patito_pase_t(); $k = patito_pase_t(true);
    dbDelta("CREATE TABLE $t (
  id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  codigo char(12) NOT NULL,
  pedido bigint(20) unsigned DEFAULT NULL,
  n smallint(5) unsigned NOT NULL DEFAULT 0,
  estado varchar(10) NOT NULL,
  sumado bigint(20) unsigned NOT NULL DEFAULT 0,
  vence datetime DEFAULT NULL,
  aparatos text NOT NULL,
  nota varchar(80) NOT NULL DEFAULT '',
  creado datetime NOT NULL,
  PRIMARY KEY  (id),
  UNIQUE KEY codigo (codigo),
  UNIQUE KEY compra (pedido,n)
) $c;");
    dbDelta("CREATE TABLE $k (
  id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  pase bigint(20) unsigned NOT NULL,
  fecha datetime NOT NULL,
  libros int(10) unsigned NOT NULL,
  datos longblob NOT NULL,
  PRIMARY KEY  (id),
  KEY pase (pase,fecha)
) $c;");
    foreach (array($t, $k) as $x) if ($wpdb->get_var($wpdb->prepare('SHOW TABLES LIKE %s', $wpdb->esc_like($x))) !== $x) return;
    update_option('patito_pase_db', PATITO_PASE_DB, true);
}
add_action('admin_init', 'patito_pase_tablas');
add_action('rest_api_init', function () {
    patito_pase_tablas();
    register_rest_route('patito-lector/v1', '/tienda', array('methods' => 'GET', 'permission_callback' => '__return_true', 'callback' => 'patito_tienda'));
    foreach (array('activar', 'estado', 'copiar', 'bajar', 'borrar') as $x) register_rest_route('patito-lector/v1', '/premium/' . $x, array('methods' => 'POST', 'permission_callback' => '__return_true', 'callback' => 'patito_pase_' . $x));
});
function patito_pase_ajustes() { return array_merge(array('producto' => 0, 'anuncios' => 1, 'categorias' => array()), (array) get_option('patito_premium', array())); }

/* ---- Códigos ---- */
function patito_pase_bonito($c) { return 'PATITO-' . implode('-', str_split($c, 4)); }
function patito_pase_crea($pedido, $n, $nota = '') {
    global $wpdb; $l = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; $t = patito_pase_t();
    for ($i = 0; $i < 5; $i++) {
        $c = ''; for ($j = 0; $j < 12; $j++) $c .= $l[random_int(0, strlen($l) - 1)];
        $hoy = gmdate('Y-m-d H:i:s');
        // INSERT IGNORE: el mismo pedido no puede crear dos veces el mismo código aunque avisen el pago a la vez
        if ($pedido) $wpdb->query($wpdb->prepare("INSERT IGNORE INTO $t (codigo,pedido,n,estado,aparatos,nota,creado) VALUES (%s,%d,%d,'activo','',%s,%s)", $c, $pedido, $n, $nota, $hoy));
        else $wpdb->query($wpdb->prepare("INSERT IGNORE INTO $t (codigo,pedido,n,estado,aparatos,nota,creado) VALUES (%s,NULL,0,'activo','',%s,%s)", $c, $nota, $hoy));
        if ($wpdb->rows_affected > 0) return $c;
        if ($pedido && $wpdb->get_var($wpdb->prepare("SELECT id FROM $t WHERE pedido=%d AND n=%d", $pedido, $n))) return '';
    }
    return '';
}
function patito_pase_cuantos($o) {
    $p = (int) patito_pase_ajustes()['producto']; $n = 0; if (!$p) return 0;
    foreach ($o->get_items() as $i) if ((int) $i->get_product_id() === $p) $n += (int) $i->get_quantity();
    return min(50, $n);
}
// Códigos de un pedido pagado. Se puede llamar las veces que haga falta: solo crea los que faltan
function patito_pase_de_pedido($o) {
    global $wpdb; $o = is_object($o) ? $o : (function_exists('wc_get_order') ? wc_get_order($o) : null);
    if (!$o || !is_a($o, 'WC_Order') || is_a($o, 'WC_Order_Refund')) return array();
    $e = $o->get_status(); if ($e !== 'completed' && ($e !== 'processing' || $o->get_payment_method() === 'cod')) return array();
    $n = patito_pase_cuantos($o); $t = patito_pase_t();
    if ($n) patito_pase_tablas(); elseif (!get_option('patito_pase_db')) return array();
    for ($i = 1; $i <= $n; $i++) if (!$wpdb->get_var($wpdb->prepare("SELECT id FROM $t WHERE pedido=%d AND n=%d", $o->get_id(), $i))) patito_pase_crea($o->get_id(), $i);
    return $wpdb->get_col($wpdb->prepare("SELECT codigo FROM $t WHERE pedido=%d AND estado='activo' ORDER BY n", $o->get_id()));
}
foreach (array('processing', 'completed') as $x) add_action('woocommerce_order_status_' . $x, function ($id) {
    global $wpdb; if (get_option('patito_pase_db')) $wpdb->update(patito_pase_t(), array('estado' => 'activo'), array('pedido' => $id, 'estado' => 'anulado'));
    patito_pase_de_pedido($id);
}, 5);
foreach (array('refunded', 'cancelled', 'failed') as $x) add_action('woocommerce_order_status_' . $x, function ($id) {
    global $wpdb; if (get_option('patito_pase_db')) $wpdb->update(patito_pase_t(), array('estado' => 'anulado'), array('pedido' => $id, 'estado' => 'activo'));
}, 5);
function patito_pase_texto($o, $plano = false) {
    $c = patito_pase_de_pedido($o); if (!$c) return; $c = array_map('patito_pase_bonito', $c); $u = home_url('/app');
    $como = 'Abre la app de Patito Lector, entra a Lecturas, toca Ajustes y escribe tu código en Patito Premium. Tu año empieza el día que lo actives.';
    if ($plano) { echo "\n" . (count($c) > 1 ? 'TUS CÓDIGOS' : 'TU CÓDIGO') . " DE PATITO PREMIUM\n" . implode("\n", $c) . "\n" . $como . "\n" . $u . "\n\n"; return; }
    echo '<div style="background:#f6e4ec;border-radius:14px;padding:18px 20px;margin:0 0 24px;color:#43203a"><strong style="font-size:17px">🐥 ' . (count($c) > 1 ? 'Tus códigos' : 'Tu código') . ' de Patito Premium</strong>';
    foreach ($c as $x) echo '<p style="font-family:monospace;font-size:19px;font-weight:bold;margin:12px 0;white-space:nowrap">' . esc_html($x) . '</p>';
    echo '<p style="margin:0 0 8px">' . esc_html($como) . '</p><p style="margin:0"><a href="' . esc_url($u) . '" style="color:#a8577f">Abrir la app</a></p></div>';
}
add_action('woocommerce_email_after_order_table', function ($o, $admin = false, $plano = false) { if (!$admin) patito_pase_texto($o, $plano); }, 5, 3);
add_action('woocommerce_order_details_before_order_table', function ($o) { patito_pase_texto($o); });

/* ---- Lo que pide la app ---- */
function patito_pase_llave($c) { $c = preg_replace('/^PATITO/', '', preg_replace('/[^A-Z0-9]/', '', strtoupper(is_string($c) ? substr($c, 0, 60) : ''))); return preg_match('/^[2-9A-HJKMNP-Z]{12}$/', $c) ? $c : ''; }
function patito_pase_fallos($suma = false) {
    $k = 'patito_club_' . md5('pase' . ($_SERVER['REMOTE_ADDR'] ?? '') . floor(time() / HOUR_IN_SECONDS) . wp_salt()); $n = (int) get_transient($k);
    if ($suma) set_transient($k, $n + 1, HOUR_IN_SECONDS);
    return $n >= 30;
}
// Devuelve [pase escrito, pase principal] o una respuesta de error
function patito_pase_busca($r, $que = 'codigo') {
    global $wpdb; $t = patito_pase_t();
    if (patito_pase_fallos()) return patito_club_no('Hubo muchos intentos con códigos que no existen. Prueba de nuevo en una hora.', 429);
    $c = patito_pase_llave($r->get_param($que)); $p = $c === '' ? null : $wpdb->get_row($wpdb->prepare("SELECT * FROM $t WHERE codigo=%s", $c));
    if (!$p) { patito_pase_fallos(true); return patito_club_no('No encontré ese código. Revísalo letra por letra: está en el correo de tu compra.', 404); }
    $m = $p->sumado ? $wpdb->get_row($wpdb->prepare("SELECT * FROM $t WHERE id=%d", $p->sumado)) : $p;
    return $m ? array($p, $m) : patito_club_no('No encontré ese código.', 404);
}
function patito_pase_aparato($r) { $a = $r->get_param('aparato'); return is_string($a) && preg_match('/^[a-f0-9]{48}$/', $a) ? substr(hash('sha256', $a), 0, 32) : ''; }
function patito_pase_vivo($p) { return $p->estado === 'activo' && $p->vence && strtotime($p->vence . ' UTC') > time(); }
function patito_pase_resumen($p) {
    global $wpdb; $l = array();
    foreach ($wpdb->get_results($wpdb->prepare('SELECT id,fecha,libros FROM ' . patito_pase_t(true) . ' WHERE pase=%d ORDER BY fecha DESC,id DESC', $p->id)) as $c) $l[] = array('id' => (int) $c->id, 'fecha' => strtotime($c->fecha . ' UTC'), 'libros' => (int) $c->libros);
    return array('activo' => patito_pase_vivo($p), 'anulado' => $p->estado !== 'activo', 'vence' => $p->vence ? strtotime($p->vence . ' UTC') : 0, 'codigo' => patito_pase_bonito($p->codigo), 'copias' => $l);
}
function patito_pase_activar($r) {
    global $wpdb; $t = patito_pase_t(); $ap = patito_pase_aparato($r); if ($ap === '') return patito_club_no('No pude reconocer tu app. Ciérrala y vuelve a abrirla.');
    $x = patito_pase_busca($r); if (!is_array($x)) return $x; list($p, $m) = $x;
    if ($p->estado !== 'activo' || $m->estado !== 'activo') return patito_club_no('Ese código está anulado. Si crees que es un error, escríbenos.', 403);
    // Código nuevo en una app que ya tenía pase: se suma un año al que había, y las copias siguen juntas
    if (!$p->sumado && !$p->vence && $r->get_param('anterior')) {
        $y = patito_pase_busca($r, 'anterior');
        if (is_array($y) && $y[1]->id !== $p->id && $y[1]->estado === 'activo' && $y[1]->vence && in_array($ap, explode('|', $y[1]->aparatos), true)
            && $wpdb->query($wpdb->prepare("UPDATE $t SET sumado=%d,vence=%s WHERE id=%d AND vence IS NULL", $y[1]->id, gmdate('Y-m-d H:i:s'), $p->id))) {
            $wpdb->query($wpdb->prepare("UPDATE $t SET vence=DATE_ADD(GREATEST(vence,%s),INTERVAL %d DAY) WHERE id=%d", gmdate('Y-m-d H:i:s'), PATITO_PASE_DIAS, $y[1]->id));
            $m = $y[1];
        }
    }
    if ($m->id === $p->id && !$p->vence) $wpdb->query($wpdb->prepare("UPDATE $t SET vence=%s WHERE id=%d AND vence IS NULL", gmdate('Y-m-d H:i:s', time() + PATITO_PASE_DIAS * DAY_IN_SECONDS), $p->id));
    $m = $wpdb->get_row($wpdb->prepare("SELECT * FROM $t WHERE id=%d", $m->id));
    // Hasta 5 aparatos; al sumar otro sale el más antiguo
    $l = array_values(array_diff(array_filter(explode('|', $m->aparatos)), array($ap))); $l[] = $ap;
    $wpdb->update($t, array('aparatos' => implode('|', array_slice($l, -PATITO_PASE_APARATOS))), array('id' => $m->id));
    return patito_club_da(patito_pase_resumen($m));
}
// Para todo lo demás, el aparato tiene que estar activado
function patito_pase_mio($r) {
    $x = patito_pase_busca($r); if (!is_array($x)) return $x; $ap = patito_pase_aparato($r);
    if ($ap === '' || !in_array($ap, explode('|', $x[1]->aparatos), true)) return patito_club_da(array('error' => 'Tu pase se activó en otros aparatos. Escribe tu código de nuevo para usarlo aquí.', 'fuera' => true), 409);
    return $x[1];
}
function patito_pase_estado($r) { $p = patito_pase_mio($r); return isset($p->codigo) ? patito_club_da(patito_pase_resumen($p)) : $p; }
function patito_pase_copiar($r) {
    global $wpdb; $k = patito_pase_t(true); $p = patito_pase_mio($r); if (!isset($p->codigo)) return $p;
    if (!patito_pase_vivo($p)) return patito_club_no('Tu pase terminó, así que no se guardan copias nuevas. Las que ya tenías siguen aquí.', 403);
    if ($r->get_param('permiso') !== true) return patito_club_no('Falta tu permiso para guardar la copia.');
    $d = $r->get_param('datos'); if (!is_string($d) || $d === '') return patito_club_no('No llegó tu copia. Inténtalo de nuevo.');
    if (strlen($d) > PATITO_COPIA_MAX) return patito_club_no('Tu librero es muy pesado para guardarlo aquí. Usa Exportar para tener tu copia.', 413);
    $j = json_decode($d, true); if (!is_array($j) || !isset($j['books']) || !is_array($j['books'])) return patito_club_no('No pude leer tu copia. Inténtalo de nuevo.');
    if (patito_club_tope('copia' . $p->id, 20, HOUR_IN_SECONDS)) return patito_club_no('Guardaste muchas copias seguidas. Prueba en una hora.', 429);
    $n = count($j['books']); $z = gzcompress($d, 6); $hoy = gmdate('Y-m-d H:i:s'); $u = $wpdb->get_row($wpdb->prepare("SELECT id,fecha,libros FROM $k WHERE pase=%d ORDER BY fecha DESC,id DESC LIMIT 1", $p->id));
    // El mismo día se actualiza la copia de hoy, salvo que traiga menos libros: ahí se conservan las dos
    if ($u && substr($u->fecha, 0, 10) === substr($hoy, 0, 10) && $n >= (int) $u->libros) $ok = $wpdb->update($k, array('fecha' => $hoy, 'libros' => $n, 'datos' => $z), array('id' => $u->id));
    else $ok = $wpdb->insert($k, array('pase' => $p->id, 'fecha' => $hoy, 'libros' => $n, 'datos' => $z));
    if ($ok === false) return patito_club_no('No pude guardar tu copia. Inténtalo más tarde.', 500);
    foreach (array_slice($wpdb->get_col($wpdb->prepare("SELECT id FROM $k WHERE pase=%d ORDER BY fecha DESC,id DESC", $p->id)), PATITO_COPIAS) as $i) $wpdb->delete($k, array('id' => $i));
    return patito_club_da(patito_pase_resumen($p));
}
function patito_pase_bajar($r) {
    global $wpdb; $p = patito_pase_mio($r); if (!isset($p->codigo)) return $p;
    $z = $wpdb->get_var($wpdb->prepare('SELECT datos FROM ' . patito_pase_t(true) . ' WHERE pase=%d AND id=%d', $p->id, (int) $r->get_param('id'))); $d = $z ? @gzuncompress($z) : false;
    return $d === false ? patito_club_no('Esa copia ya no está.', 404) : patito_club_da(array('datos' => $d));
}
function patito_pase_borrar($r) { global $wpdb; $p = patito_pase_mio($r); if (!isset($p->codigo)) return $p; $wpdb->delete(patito_pase_t(true), array('pase' => $p->id)); return patito_club_da(patito_pase_resumen($p)); }

/* ---- Productos de la tienda para mostrar en la app gratuita ---- */
function patito_tienda_precio($p) { return html_entity_decode(trim(wp_strip_all_tags(wc_price(wc_get_price_to_display($p)))), ENT_QUOTES, 'UTF-8'); }
function patito_tienda() {
    $a = patito_pase_ajustes(); $o = array('premium' => null, 'anuncios' => array()); if (!function_exists('wc_get_products')) return patito_club_da($o);
    $c = get_transient('patito_tienda'); if (is_array($c)) return patito_club_da($c);
    $p = $a['producto'] ? wc_get_product($a['producto']) : null;
    if ($p && $p->get_status() === 'publish' && $p->is_purchasable() && $p->is_in_stock()) $o['premium'] = array('precio' => patito_tienda_precio($p), 'url' => $p->get_permalink());
    if ($a['anuncios']) {
        $q = array('status' => 'publish', 'visibility' => 'catalog', 'stock_status' => 'instock', 'limit' => 40, 'orderby' => 'rand', 'exclude' => array_filter(array((int) $a['producto'])));
        if ($a['categorias']) { $s = get_terms(array('taxonomy' => 'product_cat', 'include' => array_map('intval', $a['categorias']), 'fields' => 'slugs', 'hide_empty' => false)); if (is_array($s) && $s) $q['category'] = $s; }
        foreach (wc_get_products($q) as $x) {
            $i = $x->get_image_id() ? wp_get_attachment_image_url($x->get_image_id(), 'woocommerce_thumbnail') : ''; if (!$i || (float) $x->get_price() <= 0 || get_post_field('post_password', $x->get_id())) continue;
            $o['anuncios'][] = array('id' => $x->get_id(), 'nombre' => html_entity_decode(wp_strip_all_tags($x->get_name()), ENT_QUOTES, 'UTF-8'), 'precio' => ($x->is_type('variable') ? 'Desde ' : '') . patito_tienda_precio($x), 'foto' => $i, 'url' => $x->get_permalink());
            if (count($o['anuncios']) >= 24) break;
        }
    }
    set_transient('patito_tienda', $o, HOUR_IN_SECONDS); return patito_club_da($o);
}
foreach (array('woocommerce_update_product', 'woocommerce_new_product', 'woocommerce_trash_product', 'woocommerce_product_set_stock_status', 'update_option_patito_premium', 'add_option_patito_premium') as $x) add_action($x, function () { delete_transient('patito_tienda'); });

/* ---- Panel ---- */
add_action('admin_menu', function () { add_submenu_page('patito-club', 'Premium y anuncios', 'Premium y anuncios', 'manage_options', 'patito-premium', 'patito_pase_panel'); }, 20);
add_action('admin_post_patito_premium', function () {
    global $wpdb; if (!current_user_can('manage_options')) wp_die('No tienes permiso.', '', array('response' => 403));
    check_admin_referer('patito_premium'); patito_pase_tablas(); $a = patito_pase_ajustes(); $h = $_POST['hacer'] ?? ''; $id = (int) ($_POST['id'] ?? 0); $l = '';
    if ($h === 'ajustes') { $a['producto'] = (int) ($_POST['producto'] ?? 0); $a['anuncios'] = empty($_POST['anuncios']) ? 0 : 1; $a['categorias'] = array_values(array_filter(array_map('intval', (array) ($_POST['categorias'] ?? array())))); update_option('patito_premium', $a, false); $l = 'ajustes'; }
    elseif ($h === 'producto' && class_exists('WC_Product_Simple') && !$a['producto']) {
        $p = new WC_Product_Simple(); $p->set_name('Patito Premium · 1 año'); $p->set_status('draft'); $p->set_virtual(true); $p->set_reviews_allowed(false);
        $p->set_short_description('Un año de extras para tu app de Patito Lector: objetivos de lectura por día, mes y año, copia de seguridad semanal de tu librero y la app sin anuncios. No se renueva solo.');
        $p->set_description('Al confirmarse tu pago recibes un código por correo. Escríbelo en la app, en Lecturas → Ajustes → Patito Premium. Tu año empieza el día que lo actives y puedes usarlo en hasta ' . PATITO_PASE_APARATOS . ' aparatos. Cuando termina, conservas todos tus libros, reseñas y registros.');
        $a['producto'] = $p->save(); update_option('patito_premium', $a, false); $l = 'producto';
    }
    elseif ($h === 'regalo') { $c = patito_pase_crea(0, 0, sanitize_text_field(mb_substr(wp_unslash((string) ($_POST['nota'] ?? '')), 0, 80))); $l = $c ? 'regalo' : 'error'; }
    elseif ($h === 'anular' || $h === 'reactivar') { $wpdb->update(patito_pase_t(), array('estado' => $h === 'anular' ? 'anulado' : 'activo'), array('id' => $id)); $l = $h; }
    elseif ($h === 'copias') { $wpdb->delete(patito_pase_t(true), array('pase' => $id)); $l = 'copias'; }
    wp_safe_redirect(admin_url('admin.php?page=patito-premium&listo=' . $l)); exit;
});
function patito_pase_panel() {
    global $wpdb; patito_pase_tablas(); $a = patito_pase_ajustes(); $t = patito_pase_t(); $k = patito_pase_t(true); $woo = function_exists('wc_get_product');
    $f = function ($h, $dentro, $id = 0) { return '<form method="post" action="' . esc_url(admin_url('admin-post.php')) . '"><input type="hidden" name="action" value="patito_premium"><input type="hidden" name="id" value="' . (int) $id . '">' . wp_nonce_field('patito_premium', '_wpnonce', true, false) . ($h ? '<input type="hidden" name="hacer" value="' . esc_attr($h) . '">' : '') . $dentro . '</form>'; };
    $av = array('ajustes' => 'Cambios guardados.', 'producto' => 'Creé el producto como borrador. Ponle precio e imagen, y publícalo cuando quieras empezar a vender.', 'regalo' => 'Código creado. Está primero en la lista.', 'anular' => 'Código anulado.', 'reactivar' => 'El código vuelve a funcionar.', 'copias' => 'Copias borradas.', 'error' => 'No pude crear el código. Inténtalo de nuevo.');
    echo '<div class="wrap"><h1>Premium y anuncios</h1>'; $l = $_GET['listo'] ?? ''; if (is_string($l) && isset($av[$l])) echo '<div class="notice notice-' . ($l === 'error' ? 'error' : 'success') . ' is-dismissible"><p>' . esc_html($av[$l]) . '</p></div>';
    echo '<style>.pp{max-width:1000px}.pp section{background:#fff;border:1px solid #dcdcde;border-radius:10px;padding:6px 20px 18px;margin:16px 0}.pp .cs{columns:3 200px;max-height:220px;overflow:auto;border:1px solid #dcdcde;border-radius:6px;padding:10px}.pp .cs label{display:block;margin-bottom:6px}.pp td form{display:inline}.pp code{font-size:14px;white-space:nowrap}.pp .tb{overflow-x:auto}</style><div class="pp">';
    if (!$woo) echo '<div class="notice notice-warning inline"><p>WooCommerce está apagado. Sin él no se puede vender Premium ni mostrar anuncios.</p></div>';
    else {
        $p = $a['producto'] ? wc_get_product($a['producto']) : null; if ($p && $p->get_status() === 'trash') $p = null;
        echo '<section><h2>Producto Premium</h2>';
        if ($p) { $si = $p->get_status() === 'publish' && $p->is_purchasable(); echo '<p><strong>' . esc_html($p->get_name()) . '</strong>: ' . ($si ? 'a la venta por ' . esc_html(patito_tienda_precio($p)) . '. La app muestra el botón para comprarlo.' : 'todavía no está a la venta. La app no lo ofrece hasta que tenga precio y esté publicado.') . '</p><p><a class="button" href="' . esc_url(get_edit_post_link($p->get_id())) . '">Editar producto</a></p>'; }
        elseif (!$a['producto']) echo '<p>Crea el producto con un clic. Queda como borrador, sin precio y sin venderse, hasta que tú lo publiques.</p>' . $f('producto', '<button class="button button-primary">Crear producto</button>');
        else echo '<p>El producto que habías elegido ya no existe. Elige otro abajo.</p>';
        $op = '<option value="0">Ninguno</option>'; foreach (wc_get_products(array('limit' => 200, 'virtual' => true, 'status' => array('publish', 'draft', 'private'), 'orderby' => 'date', 'include' => array())) as $x) $op .= '<option value="' . (int) $x->get_id() . '"' . selected($x->get_id(), $a['producto'], false) . '>' . esc_html($x->get_name()) . '</option>';
        $cs = ''; foreach ((array) get_terms(array('taxonomy' => 'product_cat', 'hide_empty' => true)) as $c) if (is_object($c)) $cs .= '<label><input type="checkbox" name="categorias[]" value="' . (int) $c->term_id . '"' . checked(in_array((int) $c->term_id, $a['categorias'], true), true, false) . '> ' . esc_html($c->name) . ' (' . (int) $c->count . ')</label>';
        echo '</section><section><h2>Anuncios y ajustes</h2>' . $f('ajustes', '<p><label><input type="checkbox" name="anuncios" value="1"' . checked($a['anuncios'], 1, false) . '> <strong>Mostrar productos de la tienda en la app gratuita</strong></label></p><p>Quienes tienen Premium no los ven. Solo salen productos con foto, precio y stock.</p><p>¿De qué categorías? Si no marcas ninguna, salen de toda la tienda.</p><div class="cs">' . $cs . '</div><p><label>Producto que entrega códigos Premium: <select name="producto">' . $op . '</select></label></p><button class="button button-primary">Guardar</button>') . '</section>';
    }
    echo '<section><h2>Códigos</h2><p>Se crean solos cuando se paga un pedido, y le llegan a la persona en el correo de su compra.</p>' . $f('regalo', '<input type="text" name="nota" maxlength="80" placeholder="Para quién o para qué (opcional)" size="34"> <button class="button">Crear código de regalo</button>');
    $q = max(1, (int) ($_GET['pag'] ?? 1)); $n = (int) $wpdb->get_var("SELECT COUNT(*) FROM $t"); $fs = $wpdb->get_results($wpdb->prepare("SELECT p.*,(SELECT COUNT(*) FROM $k WHERE pase=p.id) c FROM $t p ORDER BY id DESC LIMIT 50 OFFSET %d", ($q - 1) * 50));
    if ($fs) {
        echo '<div class="tb"><table class="widefat striped" style="margin-top:14px"><thead><tr><th>Código</th><th>Origen</th><th>Estado</th><th>Copias</th><th></th></tr></thead><tbody>';
        foreach ($fs as $x) {
            $o = $x->pedido && $woo ? wc_get_order($x->pedido) : null;
            $e = $x->estado !== 'activo' ? 'Anulado' : ($x->sumado ? 'Sumó un año a otro código' : (!$x->vence ? 'Sin activar' : (patito_pase_vivo($x) ? 'Activo hasta el ' : 'Terminó el ') . get_date_from_gmt($x->vence, 'j/m/Y')));
            echo '<tr><td><code>' . esc_html(patito_pase_bonito($x->codigo)) . '</code></td><td>' . ($o ? '<a href="' . esc_url($o->get_edit_order_url()) . '">Pedido ' . esc_html($o->get_order_number()) . '</a>' : ($x->pedido ? 'Pedido ' . (int) $x->pedido : 'Regalo')) . ($x->nota ? '<br>' . esc_html($x->nota) : '') . '</td><td>' . esc_html($e) . '</td><td>' . (int) $x->c . '</td><td>'
                . $f($x->estado === 'activo' ? 'anular' : 'reactivar', '<button class="button button-small"' . ($x->estado === 'activo' ? ' onclick="return confirm(\'¿Anular este código? Dejará de funcionar en la app.\')"' : '') . '>' . ($x->estado === 'activo' ? 'Anular' : 'Reactivar') . '</button>', $x->id) . ($x->c ? ' ' . $f('copias', '<button class="button button-small" onclick="return confirm(\'¿Borrar para siempre las copias guardadas con este código?\')">Borrar copias</button>', $x->id) : '') . '</td></tr>';
        }
        echo '</tbody></table></div>'; $u = admin_url('admin.php?page=patito-premium&pag=');
        if ($q > 1) echo '<p><a class="button" href="' . esc_url($u . ($q - 1)) . '">‹ Anteriores</a></p>'; if ($n > $q * 50) echo '<p><a class="button" href="' . esc_url($u . ($q + 1)) . '">Siguientes ›</a></p>';
    }
    echo '</section></div></div>';
}
// Texto sugerido para la política de privacidad (Ajustes → Privacidad → Guía)
add_action('admin_init', function () {
    if (function_exists('wp_add_privacy_policy_content')) wp_add_privacy_policy_content('Patito Lector App', '<p>La app de Patito Lector guarda tus libros y reseñas en tu propio aparato. Si tienes Patito Premium y activas la copia semanal, guardamos en este sitio hasta ' . PATITO_COPIAS . ' copias de tu librero (libros, reseñas, notas, fotos que agregaste, objetivos y registros de lectura), unidas a tu código Premium, para que puedas recuperarlas. Puedes apagar la copia y borrar las que ya están guardadas cuando quieras, en Lecturas → Ajustes.</p>');
});
