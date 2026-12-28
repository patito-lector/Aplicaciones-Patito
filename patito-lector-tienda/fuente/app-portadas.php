
// Portadas automáticas: la app pregunta por título, autor e ISBN y aquí se busca en Google Books y Open Library
add_action('rest_api_init', function () {
    register_rest_route('patito-lector/v1', '/tapa', array('methods' => 'GET', 'permission_callback' => '__return_true', 'callback' => 'patito_app_tapa'));
    register_rest_route('patito-lector/v1', '/portada', array(
        'methods' => 'GET', 'permission_callback' => '__return_true', 'callback' => 'patito_app_portada',
    ));
    register_rest_route('patito-lector/v1', '/buscar', array(
        'methods' => 'GET', 'permission_callback' => '__return_true', 'callback' => 'patito_app_buscar',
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
// Google responde con un dibujo gris cuando no tiene la portada: antes un PNG liviano, ahora un JPEG de 128 x 184
function patito_app_gris($b) {
    if (md5($b) === 'd7c21c65fc861fc5128753e9e091b23c') return true;
    $d = @getimagesizefromstring($b); if (!$d || $d[0] !== 128 || $d[1] !== 184 || !function_exists('imagecreatefromstring') || !($i = @imagecreatefromstring($b))) return false;
    // por si lo vuelven a guardar con otra compresión: mismo tono gris azulado en los bordes y al centro
    foreach (array(array(8, 100), array(120, 100), array(64, 12), array(64, 120), array(20, 176)) as $p) {
        $c = imagecolorsforindex($i, imagecolorat($i, $p[0], $p[1]));
        if (abs($c['red'] - 137) > 22 || abs($c['green'] - 153) > 22 || abs($c['blue'] - 164) > 22) return false;
    }
    return true;
}
// Revisa una portada elegida en la app: devuelve la dirección limpia, '' si no sirve o null si no hubo cómo comprobarla
function patito_app_revisa($u) {
    $GLOBALS['patito_app_falla'] = false; $r = '';
    if (preg_match('~^https://books\.google\.com/books/content\?(?:.*&)?(id=[\w-]{8,16}|vid=ISBN[\dXx]{10,13})(?:&|$)~D', $u, $m)) $r = patito_app_google($m[1]);
    elseif (preg_match('~^https://covers\.openlibrary\.org/b/id/(\d{1,12})-[SML]\.jpg~', $u, $m)) return 'https://covers.openlibrary.org/b/id/' . $m[1] . '-M.jpg';
    elseif (preg_match('~^https://covers\.openlibrary\.org/b/isbn/([\dXx]{10,13})-[SML]\.jpg~', $u, $m)) $r = patito_app_isbn($m[1]);
    return $r === '' && $GLOBALS['patito_app_falla'] ? null : $r;
}
function patito_app_google($clave) {
    $u = 'https://books.google.com/books/content?' . $clave . '&printsec=frontcover&img=1&zoom=1&fife=w300';
    $b = patito_app_pide($u);
    $d = $b !== '' ? @getimagesizefromstring($b) : false;
    if (!$d || strlen($b) < 2500 || $d[0] < 60 || $d[1] < $d[0] * 1.05 || $d[1] > $d[0] * 2.2 || patito_app_gris($b)) return '';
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
    // la adaptación en manga o cómic solo si no aparece el libro
    $co = '/\b(manga|comic|comics|graphic novel|novela grafica)\b/u'; if (preg_match($co, patito_app_llano($t2)) && !preg_match($co, patito_app_llano($t))) $mejor -= .25;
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
// Entrega una portada de Google Books u Open Library desde este sitio, para dibujarla en las tarjetas de frases
function patito_app_tapa($r) {
    $u = $r->get_param('u'); $u = is_string($u) && strlen($u) <= 300 ? $u : ''; $no = new WP_REST_Response(array('error' => 'portada'), 404);
    if (preg_match('~^https://books\.google\.com/books/content\?(?:.*&)?(id=[\w-]{8,16}|vid=ISBN[\dXx]{10,13})(?:&|$)~D', $u, $m)) $u = 'https://books.google.com/books/content?' . $m[1] . '&printsec=frontcover&img=1&zoom=1&fife=w400';
    elseif (preg_match('~^https://covers\.openlibrary\.org/b/(id|isbn)/([\dXx]{1,13})-[SML]\.jpg~', $u, $m)) $u = 'https://covers.openlibrary.org/b/' . $m[1] . '/' . $m[2] . '-L.jpg?default=false';
    else return $no;
    if (patito_app_tope()) return new WP_REST_Response(array('error' => 'espera'), 429);
    $b = patito_app_pide($u); $d = $b !== '' ? @getimagesizefromstring($b) : false;
    if (!$d || !in_array($d[2], array(IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP), true) || patito_app_gris($b)) return $no;
    while (ob_get_level()) ob_end_clean();
    header('Content-Type: ' . image_type_to_mime_type($d[2])); header('X-Content-Type-Options: nosniff'); header('Cache-Control: public, max-age=2592000'); header('Content-Length: ' . strlen($b));
    echo $b; exit;
}
function patito_app_tope() {
    $ip = 'patito_app_n_' . md5(($_SERVER['REMOTE_ADDR'] ?? '') . gmdate('YmdH') . wp_salt()); $n = (int) get_transient($ip);
    if ($n >= 1500) return true;
    set_transient($ip, $n + 1, HOUR_IN_SECONDS);
    return false;
}
// Buscador al agregar un libro: título, autor o ISBN. Devuelve los más parecidos, con portada primero
function patito_app_buscar($r) {
    $q = $r->get_param('q'); $q = is_string($q) ? mb_substr(trim(sanitize_text_field($q)), 0, 120) : '';
    if (mb_strlen($q) < 2) return new WP_REST_Response(array('error' => 'texto'), 400);
    $k = 'patito_app_b1_' . md5(patito_app_llano($q)); $res = get_transient($k);
    if (is_array($res)) return new WP_REST_Response(array('books' => $res), 200);
    if (patito_app_tope()) return new WP_REST_Response(array('error' => 'espera'), 429);
    $GLOBALS['patito_app_falla'] = false;
    $isbn = strtoupper(preg_replace('/[-\s]/', '', $q)); $es_isbn = (bool) preg_match('/^(\d{9}[\dX]|\d{13})$/', $isbn);
    $pal = array_filter(explode(' ', patito_app_llano($q))); $ops = array(); $bien = 0; $porAutor = false;
    $corta = trim(preg_replace('/\s*\S+$/u', '', $q)); // sin la última palabra, por si está a medio escribir
    foreach ($es_isbn ? array('isbn:' . $isbn) : array_filter(array('intitle:' . $q, count($pal) > 1 && count($pal) < 5 ? 'inauthor:"' . str_replace('"', '', $q) . '"' : '', $q, mb_strlen($corta) > 3 ? $corta : '')) as $n => $c) {
        if ($n > 1 && $bien >= ($n === 2 ? 8 : 1)) break;
        $x = patito_app_pide('https://books.google.com/books/feeds/volumes?max-results=20&q=' . rawurlencode($c));
        $x = $x !== '' && class_exists('SimpleXMLElement') ? @simplexml_load_string($x, 'SimpleXMLElement', LIBXML_NONET) : false;
        if (!$x) continue;
        $j = 0;
        foreach ($x->entry as $e) {
            $dc = $e->children('http://purl.org/dc/terms'); $j++;
            if (!preg_match('~/([\w-]+)$~', (string) $e->id, $m)) continue;
            $th = false; foreach ($e->link as $l) if (strpos((string) $l['rel'], 'thumbnail') !== false) $th = true;
            $ti = array(); foreach ($dc->title as $z) $ti[] = trim((string) $z);
            $au = array(); foreach ($dc->creator as $z) $au[] = trim((string) $z);
            $i = ''; foreach ($dc->identifier as $z) if (preg_match('/^ISBN:(\d{9}[\dXx]|\d{13})$/', (string) $z, $y) && strlen($y[1]) >= strlen($i)) $i = $y[1];
            $pg = 0; foreach ($dc->format as $z) if (preg_match('/^(\d+) pages/', (string) $z, $y)) $pg = (int) $y[1];
            $todo = ' ' . patito_app_llano(implode(' ', $ti) . ' ' . implode(' ', $au)); $falta = 0;
            foreach ($pal as $w) if (strpos($todo, ' ' . $w) === false) $falta++;
            if (!$falta) $bien++;
            $enAutor = true; foreach ($pal as $w) if (strpos(' ' . patito_app_llano(implode(' ', $au)), ' ' . $w) === false) $enAutor = false;
            if ($enAutor && $pal) $porAutor = true;
            $ops[] = array('title' => implode(': ', $ti), 'author' => implode(', ', array_slice($au, 0, 3)), 'pages' => $pg ?: '', 'year' => substr((string) $dc->date, 0, 4),
                'lang' => (string) $dc->language, 'isbn' => $i, 'j' => $j, 'c' => $th ? 2 : ($i !== '' ? 1 : 0),
                'cover' => $th ? 'https://books.google.com/books/content?id=' . $m[1] . '&printsec=frontcover&img=1&zoom=1&fife=w300' : ($i !== '' ? 'https://covers.openlibrary.org/b/isbn/' . $i . '-M.jpg?default=false' : ''));
        }
    }
    if (!$ops) {
        $d = json_decode(patito_app_pide('https://openlibrary.org/search.json?limit=12&fields=title,author_name,cover_i,first_publish_year,number_of_pages_median,language&q=' . rawurlencode($es_isbn ? 'isbn:' . $isbn : $q)), true);
        foreach ((array) ($d['docs'] ?? array()) as $j => $o) $ops[] = array('title' => (string) ($o['title'] ?? ''), 'author' => implode(', ', array_slice((array) ($o['author_name'] ?? array()), 0, 2)), 'pages' => $o['number_of_pages_median'] ?? '',
            'year' => (string) ($o['first_publish_year'] ?? ''), 'lang' => in_array('spa', (array) ($o['language'] ?? array()), true) ? 'es' : '', 'isbn' => '', 'j' => $j, 'c' => empty($o['cover_i']) ? 0 : 2,
            'cover' => empty($o['cover_i']) ? '' : 'https://covers.openlibrary.org/b/id/' . (int) $o['cover_i'] . '-M.jpg');
    }
    // ¿Escribieron un título o un autor? Si 5 o más libros con ese título son de una misma persona, es un título
    $lq = patito_app_llano($q); $de = array();
    foreach ($ops as $o) if (strpos(patito_app_llano($o['title']), $lq) !== false && ($z = explode(' ', patito_app_llano(explode(',', $o['author'])[0]))) && end($z) !== '' && strpos(' ' . $lq . ' ', ' ' . end($z) . ' ') === false) $de[end($z)] = ($de[end($z)] ?? 0) + 1;
    if ($de && max($de) >= 5) $porAutor = false;
    foreach ($ops as &$o) {
        $tt = patito_app_llano($o['title']); $todo = ' ' . $tt . ' ' . patito_app_llano($o['author']); $si = 0;
        foreach ($pal as $w) if (strpos($todo, ' ' . $w) !== false) $si++;
        $cub = $pal ? $si / count($pal) : 0; $sa = 0;
        foreach ($pal as $w) if (strpos(' ' . patito_app_llano($o['author']), ' ' . $w) !== false) $sa++;
        $extra = ($porAutor && $pal && $sa === count($pal) ? 1.2 : 0) - ($o['author'] === '' ? .6 : 0) - ($porAutor && strpos($tt, patito_app_llano($q)) !== false ? 1.8 : 0); similar_text(patito_app_llano($q), patito_app_llano(patito_app_corto($o['title'])), $p);
        $o['p'] = $es_isbn ? 5 : ($o['title'] === '' || $cub < .6 ? 0 : $cub * 3 + $extra + $p / 100 + $o['c'] * .35 + ($o['lang'] === 'es' ? .5 : ($o['lang'] === 'en' ? .1 : -.4)) - $o['j'] / 60 - (preg_match('/\b(resumen|summary|guia|study guide|analysis|workbook|sampler|sneak peek|box ?set|boxed|bundle|(book|ebook) (set|collection)|books (collection|set)|complete .*(series|collection)|series collection|estuche|pack)\b/', $tt) ? 1.5 : 0));
    }
    unset($o);
    usort($ops, function ($a, $b) { return $b['p'] <=> $a['p']; });
    $res = array(); $van = array();
    foreach ($ops as $o) {
        $f = patito_app_llano(patito_app_corto($o['title'])) . '|' . $o['c'] . '|' . $o['lang'] . '|' . patito_app_llano(explode(',', $o['author'])[0]);
        if ($o['p'] <= 0 || ($van[$f] ?? 0) >= ($o['c'] === 2 ? 2 : 1) || isset($van[$g = patito_app_llano($o['title']) . $o['year'] . $o['lang']]) || count($res) >= 12) continue;
        $van[$f] = ($van[$f] ?? 0) + 1; $van[$g] = 1; unset($o['p'], $o['j'], $o['c']); $res[] = $o;
    }
    if (!$res && $GLOBALS['patito_app_falla']) return new WP_REST_Response(array('error' => 'fuente'), 503);
    set_transient($k, $res, ($res ? 30 : 2) * DAY_IN_SECONDS);
    return new WP_REST_Response(array('books' => $res), 200);
}
function patito_app_portada($r) {
    $f = function ($k, $n) use ($r) { $v = $r->get_param($k); return is_string($v) ? mb_substr(trim(sanitize_text_field($v)), 0, $n) : ''; };
    $t = $f('t', 200); $a = $f('a', 120);
    $i = strtoupper(preg_replace('/[^\dXx]/', '', $f('i', 30))); if (!in_array(strlen($i), array(10, 13), true)) $i = '';
    $g = $f('g', 20); if (!preg_match('/^[\w-]{8,16}$/', $g)) $g = '';
    if ($t === '') return new WP_REST_Response(array('error' => 'titulo'), 400);
    $k = 'patito_app_p2_' . md5("$t|$a|$i|$g"); $u = get_transient($k);
    if ($u === false) {
        // tope por visita para que nadie abuse del buscador
        if (patito_app_tope()) return new WP_REST_Response(array('error' => 'espera'), 429);
        $GLOBALS['patito_app_falla'] = false; $u = patito_app_busca($t, $a, $i, $g);
        if ($u === '' && $GLOBALS['patito_app_falla'] && !patito_fotos(array(array($t, $a)))) return new WP_REST_Response(array('error' => 'fuente'), 503);
        if ($u !== '' || !$GLOBALS['patito_app_falla']) set_transient($k, $u, $u === '' ? 7 * DAY_IN_SECONDS : 60 * DAY_IN_SECONDS);
    }
    if ($u === '') $u = patito_fotos(array(array($t, $a)))[0] ?? '';
    return new WP_REST_Response(array('url' => $u), 200);
}
