<?php
/**
 * Plugin Name: La tiendita de Patito
 * Description: El juego de Patito Lector. Se abre en /tiendita/ y agrega una invitación en la página de inicio, bajo la app. No modifica la tienda ni sus pedidos.
 * Version: 1.1.0
 * Requires PHP: 7.2
 * Author: Patito Lector
 */
if (!defined('ABSPATH')) exit;

define('TIENDITA_VERSION', '1.1.0');

// Responde en /tiendita/ y suma la invitación al inicio. El resto del sitio sigue igual.
add_action('plugins_loaded', function () {
    if (is_admin() || empty($_SERVER['REQUEST_URI'])) return;
    $ruta = (string) parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
    $casa = rtrim((string) parse_url(home_url('/'), PHP_URL_PATH), '/');
    if ($ruta === "$casa/" || $ruta === $casa) {
        ob_start('tiendita_invita');
        return;
    }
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

// La invitación va justo bajo la franja «Patito tiene app». Si algún día esa franja no está, va antes de «¿Qué buscas hoy?».
function tiendita_invita($html) {
    if (strpos($html, '</html>') === false || strpos($html, 'id="invita-tiendita"') !== false) return $html;
    $foto = esc_url(plugins_url('juego/sucursales/atardecer.webp', __FILE__));
    $ir = esc_url(home_url('/tiendita/'));
    $franja = <<<HTML
<style>
.invita-tiendita{max-width:720px;margin:16px auto 0;width:calc(100% - 2*var(--lado,20px));box-sizing:border-box;display:flex;align-items:center;gap:18px;padding:14px 20px 14px 14px;border-radius:24px;background:#fbe3ec}
.invita-tiendita[hidden]{display:none}
.invita-tiendita>img{flex:none;width:124px;height:93px;object-fit:cover;border-radius:16px}
.invita-tiendita p{flex:1;margin:0;color:var(--subtitulo,#6b4a5c);font-weight:600;line-height:1.3}
.invita-tiendita b{display:block;margin-bottom:3px;font:400 23px/1.2 var(--t,serif);color:var(--rosa,#a34f78)}
.invita-tiendita .boton{flex:none}
@media(max-width:560px){.invita-tiendita{flex-wrap:wrap;gap:12px 14px;padding:16px}.invita-tiendita>img{width:92px;height:92px}.invita-tiendita .boton{width:100%}}
</style>
<aside class="invita-tiendita" id="invita-tiendita" data-en="inicio" aria-label="El juego de Patito">
  <img src="$foto" width="480" height="360" loading="lazy" alt="La tiendita de Patito al atardecer">
  <p><b>¿Mucho estrés allí afuera?</b>En casa de Patito Lector te tenemos un juego para calmar tu corazón ❤️</p>
  <a class="boton chico" href="$ir" target="_blank" rel="noopener">Jugar</a>
</aside>
HTML;
    foreach (['~<aside class="baja-app".*?</aside>(?:<!--/APP-->)?~s' => true, '~<section class="puertas"~' => false] as $lugar => $despues) {
        $n = 0;
        $r = preg_replace_callback($lugar, function ($m) use ($franja, $despues) {
            return $despues ? $m[0] . "\n" . $franja : $franja . "\n" . $m[0];
        }, $html, 1, $n);
        if ($n && $r !== null) return $r;
    }
    return $html;
}
