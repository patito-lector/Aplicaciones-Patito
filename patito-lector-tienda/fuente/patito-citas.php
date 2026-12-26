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

add_action('wp_loaded', function () {
	if (is_admin() || wp_doing_ajax() || wp_doing_cron() || (defined('WP_CLI') && WP_CLI)) return;
	$metodo = isset($_SERVER['REQUEST_METHOD']) ? $_SERVER['REQUEST_METHOD'] : 'GET';
	if ($metodo !== 'GET' && $metodo !== 'HEAD') return;
	$portada = patito_citas_es_portada();
	if (!$portada && patito_citas_ruta() !== 'citas') return;
	$html = file_get_contents(__DIR__ . '/sitio/index.html');
	if ($html === false) return; /* si faltara el archivo, WordPress sigue como siempre */
	$url = home_url(get_option('patito_citas_portada') ? '/' : '/citas/');
	$html = str_replace(array('%%SITIO%%', '%%URL%%'), array(esc_url(plugins_url('sitio', __FILE__)), esc_url($url)), $html);
	$html = str_replace('</head>', patito_citas_medicion(), $html);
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
