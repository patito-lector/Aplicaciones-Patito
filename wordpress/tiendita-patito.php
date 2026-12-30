<?php
/**
 * Plugin Name: La tiendita de Patito
 * Description: El juego de Patito Lector. Se abre en /tiendita/. No modifica la tienda ni sus pedidos.
 * Version: 1.0.0
 * Requires PHP: 7.2
 * Author: Patito Lector
 */
if (!defined('ABSPATH')) exit;

define('TIENDITA_VERSION', '1.0.0');

// Responde solo en /tiendita/. El resto del sitio sigue igual.
add_action('plugins_loaded', function () {
    if (is_admin() || empty($_SERVER['REQUEST_URI'])) return;
    $ruta = (string) parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
    $casa = rtrim((string) parse_url(home_url('/'), PHP_URL_PATH), '/');
    if ($ruta !== "$casa/tiendita" && $ruta !== "$casa/tiendita/") return;

    $dominio = strtolower((string) parse_url(home_url(), PHP_URL_HOST));
    $pedido = strtolower(preg_replace('/:\d+$/', '', (string) ($_SERVER['HTTP_HOST'] ?? '')));
    // Una sola dirección, para que la partida guardada sea siempre la misma
    if ($ruta !== "$casa/tiendita/" || ($dominio && $pedido !== $dominio)) {
        wp_redirect(home_url('/tiendita/'), 301);
        exit;
    }
    $html = file_get_contents(__DIR__ . '/juego/index.html');
    if ($html === false) return;

    $base = esc_url(plugins_url('juego/', __FILE__));
    $aqui = esc_url(home_url('/tiendita/'));
    $texto = 'Abre tu propia tiendita de libros, envuelve citas a ciegas y descubre cuál te prepara Patito. Un juego gratis de Patito Lector.';
    $v = '?v=' . TIENDITA_VERSION;
    $html = preg_replace('/<meta name="claude:search"[^>]*>\s*/', '', $html);
    $html = str_replace('<meta charset="utf-8">', '<meta charset="utf-8">' . "\n"
        . "<base href=\"$base\">\n<link rel=\"canonical\" href=\"$aqui\">\n<meta name=\"description\" content=\"$texto\">\n"
        . "<meta property=\"og:type\" content=\"website\"><meta property=\"og:locale\" content=\"es_CL\"><meta property=\"og:url\" content=\"$aqui\">\n"
        . "<meta property=\"og:title\" content=\"La tiendita de Patito\"><meta property=\"og:description\" content=\"$texto\">\n"
        . "<meta property=\"og:image\" content=\"{$base}compartir.jpg\"><meta name=\"twitter:card\" content=\"summary_large_image\">", $html);
    // La versión en cada archivo evita que quede una copia antigua en el navegador
    $html = preg_replace('/((?:src|href)="[a-z0-9.\-]+\.(?:js|css))"/', '$1' . $v . '"', $html);
    $html = str_replace('s.src = u;', "s.src = u + '$v';", $html);

    status_header(200);
    header('Content-Type: text/html; charset=utf-8');
    header('Cache-Control: no-cache');
    echo $html;
    exit;
}, 0);
