# Ficha de Play Store: La tiendita de Patito

## Textos (español de Chile, es-419 o es-CL)

**Nombre**
La tiendita de Patito

**Descripción breve**
Abre tu tiendita, envuelve citas a ciegas con libros y relájate un ratito.

**Descripción completa**
¿Mucho estrés allí afuera? En casa de Patito Lector tenemos un juego para calmar tu corazón.

Abre tu propia tiendita de libros junto a Patito. Aquí nadie elige un libro por su portada: cada uno es una cita a ciegas, envuelta en papel, con tres pistas y un regalito literario.

CÓMO SE JUEGA
• Lee las pistas de cada libro y ponle la portada del Patito que le corresponde.
• Escucha a tus vecinos. No piden títulos: cuentan cómo se sienten y qué les gusta.
• Elige las pistas, el papel, la cinta y los regalos, y estampa el sello de Patito.
• Deja que un vecino abra su cita ahí mismo. ¡El título es secreto!

MUCHO POR DESCUBRIR
• 14 vecinos con gustos, cartas e historias propias.
• Una cafetería para moler, batir, servir y dibujar en la espuma.
• Sucursales en el campo, el bosque, la playa, la ciudad, la nieve y la noche.
• Días con evento, club de lectura y una cita del día.
• Papeles, moños, decoraciones y stickers para coleccionar.
• Música tranquila y sonidos de ambiente.

PARA JUGAR A TU RITMO
Sin relojes que te apuren, sin compras dentro del juego y sin necesidad de internet para jugar. Tu partida se guarda en tu teléfono.

Y HAY UNA SORPRESA
Patito Lector es una tienda real de citas a ciegas con libros, en Chile. Si quieres, Patito te hace tres preguntas y te prepara una cita para ti.

## Imágenes
- Ícono: `icono-512.png`
- Gráfico de funciones: `portada-1024x500.png`
- Capturas de teléfono: `captura-1.png` a `captura-6.png`

## Respuestas para los formularios
- **Tipo:** juego. **Categoría:** Simulación o Casual. **Precio:** gratis.
- **Política de privacidad:** https://patitolector.cl/tiendita/?app=privacidad (requiere el plugin 1.6)
- **Acceso a la app:** todo está disponible sin cuenta.
- **Público objetivo:** 13 años o más. No marcar menores de 13.
- **Seguridad de los datos:** no recopila ni comparte datos del usuario. La partida queda en el teléfono. Solo consulta el stock de la tienda.
- **Anuncios:** no tiene publicidad de terceros, pero sí invita a ver los libros de la tienda propia. Si el formulario incluye la promoción de productos propios, marcar "Sí": solo agrega una etiqueta.
- **Clasificación de contenido:** sin violencia, sexo, apuestas, lenguaje ofensivo ni chat. El juego menciona libros de terror y suspenso, sin mostrar escenas.
- **ID de anuncios:** no se usa.

## Qué cambia en la app respecto de la web
Los e-books existen en el juego, pero sin enlaces para comprarlos: Google limita llevar a comprar productos digitales fuera de su sistema de pago. Los libros en papel sí tienen enlace.

## Para sacar una versión nueva
1. Subir `versionCode` y `versionName` en `android/app/build.gradle`.
2. Poner la llave de firma y crear `android/firma.properties` con `archivo`, `alias` y `clave`. Nunca van en el repositorio.
3. `cd android && gradle bundleRelease`. El archivo queda en `app/build/outputs/bundle/release/`.
