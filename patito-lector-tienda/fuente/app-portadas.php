
// Portadas automáticas: la app pregunta por título, autor e ISBN y aquí se busca en Google Books y Open Library
add_action('rest_api_init', function () {
    register_rest_route('patito-lector/v1', '/portada', array(
        'methods' => 'GET', 'permission_callback' => '__return_true', 'callback' => 'patito_app_portada',
    ));
});
function patito_app_llano($s) {
    $s = remove_accents(mb_strtolower(html_entity_decode((string) $s, ENT_QUOTES, 'UTF-8'), 'UTF-8'));
    return trim(preg_replace('/[^\p{L}\p{N}]+/u', ' ', $s));
}
// Título sin saga, número ni subtítulo
function patito_app_corto($t) {
    $c = trim(preg_replace('/\([^)]*\)|\[[^\]]*\]/u', ' ', $t));
    $p = trim(preg_split('/:|\s[-–—|]\s/u', $c)[0]);
    return $p !== '' ? $p : trim($t);
}
function patito_app_pide($url) {
    $r = wp_safe_remote_get($url, array('timeout' => 8, 'user-agent' => 'Mozilla/5.0', 'limit_response_size' => 1500000));
    if (is_wp_error($r) || in_array((int) wp_remote_retrieve_response_code($r), array(403, 429, 500, 502, 503), true)) { $GLOBALS['patito_app_falla'] = true; return ''; }
    return wp_remote_retrieve_response_code($r) == 200 ? wp_remote_retrieve_body($r) : '';
}
// Google responde con un dibujo gris cuando no tiene la portada: es un PNG muy liviano
function patito_app_google($clave) {
    $u = 'https://books.google.com/books/content?' . $clave . '&printsec=frontcover&img=1&zoom=1&fife=w300';
    $b = patito_app_pide($u);
    $d = $b !== '' ? @getimagesizefromstring($b) : false;
    if (!$d || strlen($b) < 2500 || $d[0] < 60 || $d[1] < $d[0] * 1.05 || $d[1] > $d[0] * 2.2) return '';
    return $u;
}
// Open Library redirige a la imagen si la tiene y responde 404 si no
function patito_app_isbn($i) {
    $u = 'https://covers.openlibrary.org/b/isbn/' . $i . '-M.jpg?default=false';
    $r = wp_safe_remote_head($u, array('timeout' => 6, 'redirection' => 0, 'user-agent' => 'Mozilla/5.0'));
    return !is_wp_error($r) && in_array((int) wp_remote_retrieve_response_code($r), array(200, 301, 302, 307), true) ? $u : '';
}
function patito_app_puntaje($t, $a, $t2, $a2) {
    $raro = '/\b(box ?set|boxed|estuche|pack|bundle|collection|coleccion|omnibus|trilogia|trilogy|summary|resumen|guia|study guide|workbook|sneak peek|analysis|coloring|companion|sampler|books? set)\b/u';
    if (preg_match($raro, patito_app_llano($t2)) && !preg_match($raro, patito_app_llano($t))) return 0;
    $c = patito_app_llano(patito_app_corto($t));
    $mejor = 0;
    foreach (array_merge(array(patito_app_corto($t2), $t2), preg_split('/:|\.\s|\s[-–—|]\s/u', $t2)) as $x) {
        $x = patito_app_llano($x);
        if ($x === '' || $c === '') continue;
        similar_text($c, $x, $p); $mejor = max($mejor, $p / 100);
    }
    similar_text(patito_app_llano($t), patito_app_llano($t2), $p); $mejor = max($mejor, $p / 100);
    $entero = $p / 1000;
    // los números deben coincidir: el tomo 2 no es el tomo 3
    preg_match_all('/\d+/', patito_app_llano($t), $n1); preg_match_all('/\d+/', patito_app_llano($t2), $n2);
    if ($n1[0] && $n2[0] && !array_intersect($n1[0], $n2[0])) $mejor -= .5;
    elseif ($n1[0] && !$n2[0] && preg_match('/\b(vol|volumen|tomo|libro|parte|n)\b/u', patito_app_llano($t))) $mejor -= .1;
    elseif (!$n1[0] && $n2[0]) {
        // «Saga. Vol. 3» no sirve para «Saga», pero «Saga 3: Título» sí para «Título»
        similar_text($c, patito_app_llano(preg_split('/:|\.\s|\s[-–—|]\s/u', $t2)[0]), $p);
        $mejor -= max($n2[0]) > 1 && max($n2[0]) < 30 && $p > 88 ? .4 : .04;
    }
    if (trim($a) === '') return $mejor >= .92 ? $mejor : 0;
    $pa = array_filter(explode(' ', patito_app_llano($a)), function ($w) { return mb_strlen($w) > 2; });
    $com = array_intersect($pa, explode(' ', patito_app_llano($a2)));
    if (!$com || $mejor < .72) return 0;
    return $mejor + $entero + min(1, count($com) / 2) * .4;
}
function patito_app_busca($t, $a, $i, $g) {
    if ($g !== '' && ($u = patito_app_google('id=' . $g))) return $u;
    if ($i !== '' && ($u = patito_app_google('vid=ISBN' . $i))) return $u;
    $c = patito_app_corto($t); $a1 = trim(preg_split('/[,;&]/u', $a)[0]);
    $limpio = trim(preg_replace('/["“”«»¿?¡!]+/u', ' ', $c));
    if ($i !== '' && ($u = patito_app_isbn($i))) return $u;
    foreach (array_unique(array_filter(array($a1 !== '' ? "intitle:$limpio inauthor:$a1" : '', trim("$limpio $a1"), "intitle:$limpio"))) as $q) {
        $x = patito_app_pide('https://books.google.com/books/feeds/volumes?max-results=20&q=' . rawurlencode($q));
        if ($x === '' || !class_exists('SimpleXMLElement')) continue;
        $x = @simplexml_load_string($x, 'SimpleXMLElement', LIBXML_NONET);
        if (!$x) continue;
        $ops = array(); $is = array(); $k = 0;
        foreach ($x->entry as $e) {
            $dc = $e->children('http://purl.org/dc/terms'); $th = false; $k++;
            foreach ($e->link as $l) if (strpos((string) $l['rel'], 'thumbnail') !== false) $th = true;
            if (!preg_match('~/([\w-]+)$~', (string) $e->id, $m)) continue;
            $t2 = array(); foreach ($dc->title as $z) $t2[] = (string) $z;
            $a2 = array(); foreach ($dc->creator as $z) $a2[] = (string) $z;
            $p = patito_app_puntaje($t, $a1, implode(': ', $t2), implode(' ', $a2));
            if ($p <= 0) continue;
            $l = (string) $dc->language;
            $ops[$m[1]] = $p + ($l === 'es' ? .15 : ($l === 'en' ? 0 : -.3)) - $k / 1000;
            if (!$th) { $is[$m[1]] = ''; foreach ($dc->identifier as $z) if (preg_match('/^ISBN:(\d{9}[\dXx]|\d{13})$/', (string) $z, $n) && strlen($n[1]) >= strlen($is[$m[1]])) $is[$m[1]] = $n[1]; }
        }
        arsort($ops);
        foreach (array_slice(array_keys($ops), 0, 6) as $id) {
            if (isset($is[$id])) $u = $is[$id] !== '' ? patito_app_isbn($is[$id]) : ''; else $u = patito_app_google('id=' . $id);
            if ($u) return $u;
        }
    }
    foreach (array_filter(array(trim("$limpio $a1"))) as $q) {
        $d = json_decode(patito_app_pide('https://openlibrary.org/search.json?limit=10&fields=title,author_name,cover_i&q=' . rawurlencode($q)), true);
        $mp = 0; $mc = 0;
        foreach ((array) ($d['docs'] ?? array()) as $o) {
            if (empty($o['cover_i']) || $o['cover_i'] < 1) continue;
            $p = patito_app_puntaje($t, $a1, $o['title'] ?? '', implode(' ', (array) ($o['author_name'] ?? array())));
            if ($p > $mp) { $mp = $p; $mc = (int) $o['cover_i']; }
        }
        if ($mc) return 'https://covers.openlibrary.org/b/id/' . $mc . '-M.jpg';
    }
    return '';
}
function patito_app_portada($r) {
    $f = function ($k, $n) use ($r) { $v = $r->get_param($k); return is_string($v) ? mb_substr(trim(sanitize_text_field($v)), 0, $n) : ''; };
    $t = $f('t', 200); $a = $f('a', 120);
    $i = strtoupper(preg_replace('/[^\dXx]/', '', $f('i', 30))); if (!in_array(strlen($i), array(10, 13), true)) $i = '';
    $g = $f('g', 20); if (!preg_match('/^[\w-]{8,16}$/', $g)) $g = '';
    if ($t === '') return new WP_REST_Response(array('error' => 'titulo'), 400);
    $k = 'patito_app_p1_' . md5("$t|$a|$i|$g"); $u = get_transient($k);
    if ($u === false) {
        // tope por visita para que nadie abuse del buscador
        $ip = 'patito_app_n_' . md5(($_SERVER['REMOTE_ADDR'] ?? '') . gmdate('YmdH') . wp_salt()); $n = (int) get_transient($ip);
        if ($n >= 1500) return new WP_REST_Response(array('error' => 'espera'), 429);
        set_transient($ip, $n + 1, HOUR_IN_SECONDS);
        $GLOBALS['patito_app_falla'] = false; $u = patito_app_busca($t, $a, $i, $g);
        if ($u === '' && $GLOBALS['patito_app_falla']) return new WP_REST_Response(array('error' => 'fuente'), 503);
        set_transient($k, $u, $u === '' ? 7 * DAY_IN_SECONDS : 60 * DAY_IN_SECONDS);
    }
    return new WP_REST_Response(array('url' => $u), 200);
}
