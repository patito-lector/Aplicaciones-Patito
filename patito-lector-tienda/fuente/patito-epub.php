<?php
/*
Plugin Name: Patito E-books
Description: Permite que WordPress y WooCommerce reconozcan los archivos EPUB, para que las lectoras puedan descargar los e-books que compran.
Version: 1.0.0
Author: Patito Lector
*/
if (!defined('ABSPATH')) exit;

/* Solo para subir y descargar: no cambia productos, pedidos ni permisos */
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
