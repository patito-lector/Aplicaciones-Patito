#!/bin/sh
# Arma wordpress/tiendita-patito.zip, listo para subir en WordPress: Plugins, Añadir nuevo, Subir plugin.
set -e
cd "$(dirname "$0")"
T=$(mktemp -d); D="$T/tiendita-patito"; mkdir -p "$D"
cp tiendita-patito.php sin-conexion.js privacidad.html "$D/"; cp -r ../tiendita "$D/juego"; cp compartir.jpg "$D/juego/"
rm -f tiendita-patito.zip
(cd "$T" && python3 -m zipfile -c salida.zip tiendita-patito)
mv "$T/salida.zip" tiendita-patito.zip; rm -r "$T"
