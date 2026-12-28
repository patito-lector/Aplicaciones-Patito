<?php
/*
Plugin Name: Patito E-books
Description: Permite que WordPress y WooCommerce reconozcan los archivos EPUB, para que las lectoras puedan descargar los e-books que compran, y quita el límite de descargas de los productos descargables, también en pedidos anteriores.
Version: 1.1.0
Author: Patito Lector
*/
if (!defined('ABSPATH')) exit;

add_filter('upload_mimes', function ($m) { $m['epub'] = 'application/epub+zip'; return $m; });
add_filter('woocommerce_downloadable_file_allowed_mime_types', function ($m) { $m['epub'] = 'application/epub+zip'; return $m; });

/* Algunos servidores ven el EPUB como un ZIP y bloquean la subida */
add_filter('wp_check_filetype_and_ext', function ($d, $archivo, $nombre) {
	if (empty($d['type']) && preg_match('/\.epub$/i', (string) $nombre) && is_readable($archivo)) {
		$c = (string) file_get_contents($archivo, false, null, 0, 58);
		if (substr($c, 0, 2) === 'PK' && strpos($c, 'application/epub+zip') !== false) { $d['ext'] = 'epub'; $d['type'] = 'application/epub+zip'; }
	}
	return $d;
}, 10, 3);

/* Sin límite en las compras nuevas. El valor escrito en cada producto no se modifica: vuelve a regir si se desactiva el plugin */
foreach (['product', 'product_variation'] as $patito_t) add_filter("woocommerce_{$patito_t}_get_download_limit", function () { return -1; });

/* Pedidos anteriores: cada uno guarda su propio contador. Al abrir el enlace del correo se quita el que está en 0.
   Pedido, clave y correo los sigue comprobando WooCommerce enseguida */
add_action('init', function () {
	if (empty($_GET['download_file']) || empty($_GET['order']) || empty($_GET['key']) || !is_string($_GET['order']) || !is_string($_GET['key']) || !class_exists('WC_Data_Store')) return;
	if (!defined('DONOTCACHEPAGE')) define('DONOTCACHEPAGE', true);
	nocache_headers();
	$l = WC_Data_Store::load('customer-download')->get_downloads(['order_key' => wc_clean(wp_unslash($_GET['order'])), 'product_id' => absint($_GET['download_file']), 'download_id' => wc_clean(wp_unslash($_GET['key']))]);
	foreach ($l as $d) if ($d->get_downloads_remaining('edit') !== '') { $d->set_downloads_remaining(''); $d->save(); }
}, 1);
