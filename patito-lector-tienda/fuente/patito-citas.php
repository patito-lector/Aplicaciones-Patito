<?php
/**
 * Plugin Name: Patito Citas
 * Description: El sitio de citas a ciegas de Patito Lector en /citas/. Puede usarse como portada desde Ajustes > Patito Citas.
 * Version: @VERSION@
 * Requires PHP: 7.0
 */
if (!defined('ABSPATH')) exit;

/* La ruta pedida, sin el directorio de WordPress ni la consulta */
function patito_citas_ruta() {
	$ruta = (string) wp_parse_url(isset($_SERVER['REQUEST_URI']) ? $_SERVER['REQUEST_URI'] : '/', PHP_URL_PATH);
	$base = (string) wp_parse_url(home_url('/'), PHP_URL_PATH);
	if ($base !== '' && strpos($ruta, $base) === 0) $ruta = substr($ruta, strlen($base));
	return trim($ruta, '/');
}

/* Solo visitas comunes: deja pasar vistas previas, búsquedas, el editor y todo lo que WordPress pide por consulta */
function patito_citas_es_portada() {
	if (!get_option('patito_citas_portada') || patito_citas_ruta() !== '') return false;
	foreach (array('p', 'page_id', 's', 'preview', 'preview_id', 'elementor-preview', 'rest_route', 'feed', 'wc-ajax', 'wc-api', 'add-to-cart', 'post_type', 'customize_changeset_uuid', 'sitemap') as $k) if (isset($_GET[$k])) return false;
	return true;
}

/* La misma medición de Google Ads que ya usa la tienda (Google for WooCommerce) */
function patito_citas_medicion() {
	return <<<'HTML'
<script>
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',region:['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IS','IE','IT','LV','LI','LT','LU','MT','NL','NO','PL','PT','RO','SK','SI','ES','SE','GB','CH'],wait_for_update:500});
</script>
<script async src="https://www.googletagmanager.com/gtag/js?id=AW-18599907274"></script>
<script>gtag('js',new Date());gtag('set','developer_id.dOGY3NW',true);gtag('config','AW-18599907274',{groups:'GLA',send_page_view:false});gtag('event','page_view',{send_to:'GLA','developer_id.dOGY3NW':true});</script>
</head>
HTML;
}

/* Precios y stock: se guardan para enviarlos dentro de la página, sin más esperas.
   Cualquier cambio de producto o venta los marca como viejos y la próxima visita los renueva. */
function patito_citas_guardado() {
	$g = get_option('patito_citas_datos');
	return is_array($g) && isset($g['t'], $g['j']) ? $g : null;
}
function patito_citas_al_dia($g) {
	return $g && isset($g['v']) && $g['v'] === '@VERSION@' && microtime(true) - $g['t'] < 600 && $g['t'] > (float) get_option('patito_citas_cambio', 0);
}
function patito_citas_productos($consulta) {
	$todos = array();
	$pagina = 1;
	do {
		$pedido = new WP_REST_Request('GET', '/wc/store/v1/products');
		$pedido->set_query_params($consulta + array('per_page' => 100, 'page' => $pagina));
		$r = rest_do_request($pedido);
		if ($r->is_error() || $r->get_status() !== 200) throw new Exception('productos');
		$todos = array_merge($todos, json_decode(wp_json_encode($r->get_data()), true));
		$h = $r->get_headers();
		$paginas = isset($h['X-WP-TotalPages']) ? (int) $h['X-WP-TotalPages'] : 1;
	} while ($pagina++ < $paginas);
	return $todos;
}
/* Solo lo que el sitio usa, con los mismos nombres de la API de la tienda */
function patito_citas_resumen($p) {
	$n = array('id' => $p['id'], 'is_in_stock' => $p['is_in_stock'], 'is_purchasable' => $p['is_purchasable'], 'low_stock_remaining' => $p['low_stock_remaining'],
		'add_to_cart' => array('maximum' => $p['add_to_cart']['maximum']),
		'prices' => array('price' => $p['prices']['price'], 'regular_price' => $p['prices']['regular_price']), 'categories' => array());
	if (!empty($p['parent'])) {
		$n['parent'] = $p['parent'];
		$n['variation'] = $p['variation'];
	}
	$c = array();
	foreach ($p['categories'] as $x) $c[] = array('name' => $x['name']);
	if (in_array('Libro', wp_list_pluck($c, 'name'), true)) {
		$n['categories'] = $c;
		$n['name'] = $p['name'];
		$n['permalink'] = $p['permalink'];
		$n['images'] = empty($p['images']) ? array() : array(array('src' => $p['images'][0]['src']));
	}
	return $n;
}
function patito_citas_renovar() {
	$inicio = microtime(true);
	wp_set_current_user(0); /* siempre como visita: nada privado queda guardado */
	$ps = patito_citas_productos(array());
	$vs = patito_citas_productos(array('type' => 'variation'));
	if (!$ps) throw new Exception('sin productos');
	$j = wp_json_encode(array('t' => (int) $inicio, 'ps' => array_map('patito_citas_resumen', $ps), 'vs' => array_map('patito_citas_resumen', $vs)), JSON_HEX_TAG);
	if (!$j) throw new Exception('json');
	$g = array('t' => $inicio, 'j' => $j, 'v' => '@VERSION@');
	update_option('patito_citas_datos', $g, false);
	return $g;
}
function patito_citas_cambio() {
	update_option('patito_citas_cambio', microtime(true), false);
}
foreach (array('woocommerce_new_product', 'woocommerce_update_product', 'woocommerce_new_product_variation', 'woocommerce_update_product_variation', 'woocommerce_product_set_stock', 'woocommerce_variation_set_stock', 'woocommerce_product_set_stock_status', 'woocommerce_variation_set_stock_status') as $h) add_action($h, 'patito_citas_cambio', 10, 0);
foreach (array('trashed_post', 'untrashed_post') as $h) add_action($h, function ($id) {
	if (get_post_type($id) === 'product') patito_citas_cambio();
});

add_action('wp_loaded', function () {
	if (is_admin() || wp_doing_ajax() || wp_doing_cron() || (defined('WP_CLI') && WP_CLI)) return;
	$metodo = isset($_SERVER['REQUEST_METHOD']) ? $_SERVER['REQUEST_METHOD'] : 'GET';
	if ($metodo !== 'GET' && $metodo !== 'HEAD') return;
	if (patito_citas_ruta() === 'citas/datos') {
		header('Content-Type: application/json; charset=utf-8');
		header('Cache-Control: no-store');
		header('X-Robots-Tag: noindex');
		try {
			$g = patito_citas_guardado();
			if (!patito_citas_al_dia($g)) $g = patito_citas_renovar();
			status_header(200);
			echo $g['j'];
		} catch (\Throwable $e) { /* el sitio le pregunta entonces directo a la tienda */
			status_header(503);
			echo '{}';
		}
		exit;
	}
	$portada = patito_citas_es_portada();
	if (!$portada && patito_citas_ruta() !== 'citas') return;
	$html = file_get_contents(__DIR__ . '/sitio/index.html');
	if ($html === false) return; /* si faltara el archivo, WordPress sigue como siempre */
	$url = home_url(get_option('patito_citas_portada') ? '/' : '/citas/');
	$html = str_replace(array('%%SITIO%%', '%%URL%%'), array(esc_url(plugins_url('sitio', __FILE__)), esc_url($url)), $html);
	/* La app de Patito se anuncia solo mientras su plugin está activo */
	if (!defined('TIENDITA_VERSION')) $html = preg_replace('/<!--JUEGO-->.*?<!--\/JUEGO-->/s', '', $html);
	if (!in_array('patito-lector-app/patito-lector-app.php', (array) get_option('active_plugins', array()), true)) $html = preg_replace('/<!--APP-->.*?<!--\/APP-->/s', '', $html);
	else {
		/* Con una app anterior a la 1.25.0 no existe /app/descargar: el botón la abre igual */
		if (!file_exists(WP_PLUGIN_DIR . '/patito-lector-app/app/instalar.js')) $html = str_replace('patitolector.cl/app/descargar', 'patitolector.cl/app/', $html);
		$html = str_replace('https://patitolector.cl/app/', esc_url(home_url('/app/')), $html);
	}
	$g = patito_citas_guardado();
	$vivo = $g ? '<script>window.VIVO=' . $g['j'] . ';VIVO.fresco=' . (patito_citas_al_dia($g) ? 1 : 0) . "</script>\n" : '';
	$html = str_replace('</head>', $vivo . patito_citas_medicion(), $html);
	status_header(200);
	header('Content-Type: text/html; charset=utf-8');
	header('Cache-Control: no-cache');
	echo $html;
	exit;
});

add_action('admin_init', function () {
	register_setting('patito_citas', 'patito_citas_portada', array('type' => 'boolean', 'sanitize_callback' => function ($v) { return $v ? 1 : 0; }, 'default' => 0));
});
add_action('admin_menu', function () {
	add_options_page('Patito Citas', 'Patito Citas', 'manage_options', 'patito-citas', function () { ?>
		<div class="wrap"><h1>Patito Citas</h1>
		<p>Tu sitio está en <a href="<?php echo esc_url(home_url('/citas/')); ?>" target="_blank"><?php echo esc_html(home_url('/citas/')); ?></a></p>
		<form method="post" action="options.php"><?php settings_fields('patito_citas'); ?>
		<p><label><input type="checkbox" name="patito_citas_portada" value="1" <?php checked(1, (int) get_option('patito_citas_portada')); ?>> Usarlo como portada de la tienda</label></p>
		<p class="description">Tu portada actual no se borra: al desmarcar la casilla vuelve tal como estaba. Si usas caché, vacíala después de guardar.</p>
		<?php submit_button('Guardar'); ?></form></div>
	<?php });
});
add_filter('plugin_action_links_' . plugin_basename(__FILE__), function ($l) {
	array_unshift($l, '<a href="' . esc_url(admin_url('options-general.php?page=patito-citas')) . '">Ajustes</a>');
	return $l;
});
