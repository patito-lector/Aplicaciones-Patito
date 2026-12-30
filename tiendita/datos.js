// Contenido del juego: géneros, citas, clientes, regalos y papeles.
// Las citas y los accesorios son los de patitolector.cl (catálogo revisado el 30-12-2026).
// El título real de cada libro es secreto: aquí van solo el nombre de la cita y sus pistas.
// Para sumar una cita, copia una línea de LIBROS y cambia los datos.

const TIENDA_WEB = 'https://patitolector.cl/product/';

const GENEROS = {
  romance:   { n: 'Romance', c: '#c2557f', pide: ['Quiero mariposas en la guata y miradas que se cruzan.', 'Ando con ganas de creer en el amor otra vez.', 'Busco una historia de dos personas que se encuentran.'] },
  misterio:  { n: 'Misterio', c: '#2b6f92', pide: ['Quiero sospechar de todo el mundo hasta la última página.', 'Necesito un thriller, de los que te dejan sin uñas.', 'Me gusta juntar pistas y equivocarme de culpable.'] },
  romantasy: { n: 'Romantasy', c: '#7a5a9e', pide: ['Quiero magia, y que además alguien se enamore de su enemigo.', 'Busco reinos lejanos y corazones acelerados.', 'Hoy quiero hechizos, criaturas y mucha tensión romántica.'] },
  cozy:      { n: 'Cozy', c: '#b0601f', pide: ['Quiero un pueblito donde todos se conocen y siempre hay algo en el horno.', 'Busco un libro que se sienta como una casa calentita.', 'Dame algo acogedor, con café y olor a canela.'] },
  gotico:    { n: 'Gótico', c: '#5b3a4e', pide: ['Quiero mansiones oscuras y secretos en el ático.', 'Busco sombras, velas y un amor un poco peligroso.', 'Dame algo lúgubre, elegante y con niebla.'] },
  historica: { n: 'Ficción histórica', c: '#2a7d74', pide: ['Quiero vivir en otra época por unos días.', 'Busco vestidos de antes, cartas y grandes acontecimientos.', 'Me gustan las novelas que me enseñan cómo se vivía antes.'] }
};

const ANIMOS = {
  llorar:  { n: 'Para llorar', pide: ['Y si me hace llorar un poquito, mejor.', 'Traje pañuelos, así que puede ser triste.'] },
  reir:    { n: 'Para reír', pide: ['Eso sí, necesito reírme.', 'Que tenga humor, por favor, fue una semana larga.'] },
  calma:   { n: 'Para la calma', pide: ['Que se pueda leer sin apuro, con mantita.', 'Algo suave, para bajar las revoluciones.'] },
  vertigo: { n: 'No se suelta', pide: ['Que no me deje soltarlo hasta el final.', 'Quiero quedarme leyendo hasta las tres de la mañana.'] },
  viaje:   { n: 'Para viajar', pide: ['Y que me lleve lejos, muy lejos.', 'No tendré vacaciones, así que el viaje lo pone el libro.'] },
  pensar:  { n: 'Para pensar', pide: ['Que me deje pensando varios días.', 'Me gusta subrayar y quedarme mirando el techo.'] }
};

// sku: producto en la tienda, n: nombre de la cita, c: nombre corto, g: género, m: ánimos, p: tres pistas, u: su página,
const LIBROS = [
  { sku: 4065, n: "Romance BL Adorable tipo Cómic", c: "Adorable tipo Cómic", g: 'romance', m: ["calma"], p: ["Romance adorable y tierno", "Es un libro-cómic", "Muy aclamado por la crítica"], u: 'romance-bl-adorable-tipo-comic' },
  { sku: 3877, n: "Romance BL (Gay), 2 libros", c: "BL en 2 libros", g: 'romance', m: ["reir", "calma"], p: ["BL ligero y bonito", "Cómico, para sonreír", "Vienen los 2 libros"], u: 'romance-bl-gay-2-libros' },
  { sku: 2742, n: "Romance Navideño Grumpy x Sunshine", c: "Navideño Grumpy x Sunshine", g: 'romance', m: ["calma", "reir"], p: ["Grumpy x sunshine", "Rivals to lovers", "Navidad en un pueblo pequeño"], u: 'romance-navideno-grumpy-x-sunshine' },
  { sku: 2632, n: "Romance Sport Ligero", c: "Sport Ligero", g: 'romance', m: ["calma"], p: ["Romance sport ligero", "Insta-love ardiente", "Él es demasiado famoso y guapo"], u: 'romance-sport-ligero' },
  { sku: 2460, n: "Comedia Romántica BL Jefe x Empleado", c: "Jefe x Empleado", g: 'romance', m: ["reir"], p: ["Jefe x empleado", "Una cita de mentira", "BL, grumpy x sunshine"], u: 'comedia-romantica-gay-fake-date' },
  { sku: 2453, n: "Romance Friends to Lovers", c: "Friends to Lovers", g: 'romance', m: ["llorar", "pensar"], p: ["Friends to lovers", "Dos corazones rotos", "Superación de duelo"], u: 'romance-friends-to-lovers' },
  { sku: 2001, n: "Romance Matrimonio por Conveniencia", c: "Matrimonio por Conveniencia", g: 'romance', m: ["calma"], p: ["Romance de época", "Matrimonio por conveniencia", "Si te gustó Bridgerton…"], u: 'romance-matrimonio-por-conveniencia' },
  { sku: 2004, n: "Romance en Italia", c: "Verano en Italia", g: 'romance', m: ["viaje", "calma"], p: ["Romance de verano en Italia", "Como una película de domingo", "Nueva vida y telas preciosas"], u: 'romance-en-italia' },
  { sku: 1998, n: "Comedia Romántica en New York", c: "New York", g: 'romance', m: ["reir", "viaje"], p: ["Comedia romántica", "Noches de verano en Nueva York", "Él parece inalcanzable"], u: 'comedia-romantica-en-new-york' },
  { sku: 1933, n: "Romance de Historias Cruzadas", c: "Historias Cruzadas", g: 'romance', m: ["llorar", "pensar"], p: ["El pasado y el presente se cruzan", "Romance histórico y contemporáneo", "Un viaje de transformación"], u: 'romance-de-historias-cruzadas' },
  { sku: 3880, n: "Romance y una librería", c: "Romance y una Librería", g: 'romance', m: ["calma", "pensar"], p: ["Romance ligero", "Reflexiones en una librería", "Se siente como encontrar un hogar"], u: 'romance-y-una-libreria' },
  { sku: 4073, n: "Romantasy Mitología Asiática", c: "Mitología Asiática", g: 'romantasy', m: ["viaje", "vertigo"], p: ["Mitología asiática", "Dragones y magia", "“El monstruo que me hicieron”"], u: 'romantasy-mitologia-asiatica' },
  { sku: 3914, n: "Romantasy Touch Her and Die", c: "Touch Her and Die", g: 'romantasy', m: ["vertigo"], p: ["Estilo La Bella y la Bestia", "Atmósferas oscuras y amor prohibido", "Moralmente gris"], u: 'romantasy-touch-her-and-die' },
  { sku: 3902, n: "Romantasy Retelling Rapunzel", c: "Rapunzel", g: 'romantasy', m: ["vertigo", "viaje"], p: ["Rapunzel, en fantasía oscura", "Protagonista ciega", "Sombras sobre el reino"], u: 'romantasy-retelling-rapunzel' },
  { sku: 3899, n: "Romantasy Retelling Blancanieves", c: "Blancanieves", g: 'romantasy', m: ["vertigo", "pensar"], p: ["Blancanieves, pero distinta", "“¿Quién es la más letal?”", "Una mujer fuerte que asusta"], u: 'romantasy-retelling-blancanieves' },
  { sku: 2534, n: "Romantasy Torneo Faes", c: "Torneo Faes", g: 'romantasy', m: ["vertigo"], p: ["Torneos y faes", "Fake dating en la corte fae", "Enemies to lovers con magia"], u: 'romantasy-torneo-faes' },
  { sku: 2525, n: "Romantasy Hadas y Elfos", c: "Hadas y Elfos", g: 'romantasy', m: ["viaje"], p: ["Magia, hadas y elfos", "Enemies to lovers", "Solo una cama"], u: 'romantasy-hadas-y-elfos' },
  { sku: 2511, n: "Romantasy Acogedor y Humor", c: "Acogedor y Humor", g: 'romantasy', m: ["reir", "calma"], p: ["Romantasy acogedor con humor", "Misterio y magia", "“Los asesinos atractivos siempre besaban bien”"], u: 'romantasy-acogedor-y-humor' },
  { sku: 2540, n: "Romantasy Reyes y Sombras", c: "Reyes y Sombras", g: 'romantasy', m: ["vertigo", "viaje"], p: ["Magia y maldiciones", "Un gobernante que se vuelve sombra", "Reinos contra una diosa"], u: 'romantasy-reyes-y-sombras' },
  { sku: 1968, n: "Romantasy Mitología Nórdica", c: "Mitología Nórdica", g: 'romantasy', m: ["viaje", "vertigo"], p: ["Mitología nórdica", "Dioses y gigantes", "Slow burn y amor prohibido"], u: 'romantasy-mitologia-nordica' },
  { sku: 1977, n: "Romantasy Mitología Celta", c: "Mitología Celta", g: 'romantasy', m: ["viaje"], p: ["Mitología celta", "Slow burn", "“Incendiaste mi mundo”"], u: 'romantasy-mitologia-celta' },
  { sku: 2629, n: "Fantasía Espacial y Romance", c: "Fantasía Espacial", g: 'romantasy', m: ["viaje", "vertigo"], p: ["Fantasía en una nave espacial", "Siete desconocidos", "Todo el universo los busca"], u: 'fantasia-espacial-y-romance' },
  { sku: 3971, n: "Thriller Psicológico en Mansión", c: "Thriller en Mansión", g: 'misterio', m: ["vertigo", "pensar"], p: ["Thriller psicológico", "Una gran mansión", "Una puerta que solo se cierra por fuera"], u: 'thriller-psicologico-en-mansion' },
  { sku: 3968, n: "Thriller Habitación Secreta", c: "Habitación Secreta", g: 'misterio', m: ["vertigo"], p: ["Thriller trepidante y retorcido", "Una habitación secreta", "Desapariciones"], u: 'thriller-habitacion-secreta' },
  { sku: 3962, n: "Thriller Sin Brújula Moral", c: "Sin Brújula Moral", g: 'misterio', m: ["vertigo"], p: ["Nadie tiene brújula moral", "Thriller de ritmo trepidante", "Giros inesperados"], u: 'thriller-sin-brujula-moral' },
  { sku: 3959, n: "Thriller Psicológico en Suiza", c: "Thriller en Suiza", g: 'misterio', m: ["viaje", "pensar"], p: ["Thriller criminal en Suiza", "Suspenso psicológico", "Las apariencias engañan"], u: 'thriller-psicologico-en-suiza' },
  { sku: 3955, n: "Thriller Prisión de Máxima Seguridad", c: "Máxima Seguridad", g: 'misterio', m: ["vertigo"], p: ["Una prisión de máxima seguridad", "Nunca intimes con los reclusos", "Ella ya rompió las reglas"], u: 'thriller-prision-de-maxima-seguridad' },
  { sku: 2642, n: "Thriller Titanic", c: "Thriller Titanic", g: 'misterio', m: ["reir"], p: ["Thriller con toques de humor", "Ligero y sencillo de leer", "Alusión al Titanic"], u: 'thriller-alusion-titanic' },
  { sku: 2537, n: "Thriller Dark Academia GL", c: "Dark Academia GL", g: 'misterio', m: ["vertigo"], p: ["Thriller en un internado centenario", "Oscuro, retorcido y con brujería", "Romance peligroso chica x chica"], u: 'thriller-dark-academia-lgbt' },
  { sku: 3965, n: "Cozy Romance Otoñal", c: "Cozy Otoñal", g: 'cozy', m: ["calma"], p: ["Pueblo pequeño y acogedor", "Calabazas y cafés con caramelo", "Para acurrucarse con una manta"], u: 'cozy-romance-otonal' },
  { sku: 3883, n: "Cozy Misterio gatuno", c: "Misterio Gatuno", g: 'cozy', m: ["reir", "calma"], p: ["Cozy mystery divertido", "Al estilo de Agatha Christie", "Gato ayudante"], u: 'cozy-misterio-gatuno' },
  { sku: 2479, n: "Cozy Misterio Navideño Corto", c: "Navideño Corto", g: 'cozy', m: ["calma"], p: ["Cozy mystery navideño cortito", "Protagonista repostera", "Incluye recetas navideñas"], u: 'cozy-misterio-navideno-corto' },
  { sku: 2475, n: "Cozy Misterio Navideño", c: "Misterio Navideño", g: 'cozy', m: ["calma", "vertigo"], p: ["Cozy mystery con deliciosos cafés", "Espíritu navideño en peligro", "Algo enterrado en la nieve"], u: 'cozy-misterio-navideno' },
  { sku: 1923, n: "En Inglés Cottagecore", c: "Cottagecore en Inglés", g: 'cozy', m: ["calma", "viaje"], p: ["Vida en la pradera", "Pan recién horneado", "Se siente como volver al hogar"], u: 'ficcion-historica-libro-vintage-4' },
  { sku: 2686, n: "Romance GL Navideño", c: "GL Navideño", g: 'romance', m: ["reir", "calma"], p: ["Comedia ligera y cozy", "Chica x chica en Navidad", "Citas falsas"], u: 'romance-gl-navideno' },
  { sku: 2736, n: "Gótico de Terror Ilustrado Familiar", c: "Terror Ilustrado Familiar", g: 'gotico', m: ["vertigo"], p: ["Terror para toda la familia", "Cuento de hadas con un secreto oscuro", "Se lee en una sola tarde"], u: 'gotico-de-terror-ilustrado-familiar' },
  { sku: 2505, n: "Gótico Vampiros y Amor Prohibido", c: "Vampiros y Amor Prohibido", g: 'gotico', m: ["vertigo"], p: ["Vampiros", "Fantasía oscura", "“Fuiste mi castigo”"], u: 'gotico-vampiros-y-amor-prohibido' },
  { sku: 1995, n: "Gótico de Romance Victoriano", c: "Romance Victoriano", g: 'gotico', m: ["pensar"], p: ["Clásico de romance gótico", "Una mansión con secretos", "Slow burn victoriano"], u: 'gotico-de-romance' },
  { sku: 1989, n: "Gótico Dark Academia", c: "Gótico Dark Academia", g: 'gotico', m: ["vertigo", "pensar"], p: ["Inspirado en Alicia", "Terror gótico", "Dark academia y misterio"], u: 'gotico-dark-academia' },
  { sku: 2440, n: "Gótico de Terror y Ciencia Ficción", c: "Terror y Ciencia Ficción", g: 'gotico', m: ["pensar", "llorar"], p: ["Terror gótico clásico", "Ambiente lúgubre y misterioso", "“¡Provocaré miedo!”"], u: 'gotico-de-terror-y-ciencia-ficcion' },
  { sku: 3594, n: "Gótico de Obsesión, Pasión y Venganza", c: "Pasión y Venganza", g: 'gotico', m: ["llorar", "vertigo"], p: ["Clásico gótico muy controversial", "Obsesión, destino y venganza", "Besos y lágrimas"], u: 'gotico-de-obsesion-pasion-y-venganza' },
  { sku: 3920, n: "Ficción Histórica Barcelona Medieval, 2 LIBROS", c: "Barcelona Medieval", g: 'historica', m: ["viaje", "llorar"], p: ["Un paseo por Barcelona medieval", "Lealtad, amor y venganza", "Vienen 2 libros grandes"], u: 'ficcion-historica-barcelona-medieval-2-libros' },
  { sku: 3893, n: "Ficción Histórica de Romance en Hollywood", c: "Romance en Hollywood", g: 'historica', m: ["llorar", "viaje"], p: ["El antiguo Hollywood", "Basado en hechos reales", "El amor le exigió un alto precio"], u: 'ficcion-historica-de-romance-en-hollywood' },
  { sku: 3890, n: "Ficción Histórica Palomas Mensajeras", c: "Palomas Mensajeras", g: 'historica', m: ["vertigo", "llorar"], p: ["Palomas mensajeras", "Una misión secreta", "Novela histórica y romántica"], u: 'ficcion-historica-palomas-mensajeras' },
  { sku: 2639, n: "Ficción Histórica Guerra Alemana", c: "Guerra Alemana", g: 'historica', m: ["llorar", "pensar"], p: ["Alemania después de la guerra", "Cuatro familias aprenden a vivir de nuevo", "Vives su día a día"], u: 'ficcion-historica-alemana' },
  { sku: 2007, n: "Ficción Histórica Feminismo Alemán", c: "Feminismo Alemán", g: 'historica', m: ["pensar"], p: ["Los dorados años veinte", "Feminismo y mujeres fuertes", "Si te gustó Las chicas del cable…"], u: 'ficcion-historica-feminismo-aleman' },
  { sku: 1992, n: "Ficción Histórica Inspiradora", c: "Ficción Inspiradora", g: 'historica', m: ["llorar", "pensar"], p: ["Vencer la adversidad con la danza", "Histórico y sobrecogedor", "El perfeccionismo bajo la lupa"], u: 'ficcion-historica-inspiradora' },
  { sku: 1974, n: "Ficción Histórica Romance en Italia", c: "Riviera Italiana", g: 'historica', m: ["viaje", "calma"], p: ["Glamour de los años 20", "Clima y cocina italiana", "Un hotel exclusivo en la riviera"], u: 'ficcion-historica-romance-en-italia' },
  { sku: 1944, n: "Ficción Histórica de Romance en París", c: "Romance en París", g: 'historica', m: ["viaje", "pensar"], p: ["Moda de los años veinte", "París de otra época", "Personajes complejos"], u: 'ficcion-historica-de-romance-en-paris' },
  { sku: 550, n: "Ficción Histórica de Drama y Romance", c: "Drama y Ópera", g: 'historica', m: ["pensar"], p: ["Mundo artístico y ópera", "Hechos reales", "Poder femenino"], u: 'ficcion-historica-drama-romance' }
];
LIBROS.forEach((l, i) => { l.id = i; });

// Portadas de la tienda (carpeta portadas/), una por género y cada una con su Patito: color de fondo
const PATITOS = { romance: 'con lazo y corazones', misterio: 'con lupa', romantasy: 'con corona y espada', cozy: 'en su sillón con manta', gotico: 'con rosa negra', historica: 'con bastón y vela' };
const PORTADAS = {'romance': '#c28fa5', 'romantasy': '#91b6a5', 'misterio': '#2f7681', 'cozy': '#b69a83', 'gotico': '#6d2627', 'historica': '#2c5b98'};

// Cómo insinúan los clientes el regalo que les gustaría. Lo dicen de pasada, sin nombrarlo.
// Sirve cualquier regalo de la misma familia (f); el favorito exacto del cliente deja propina.
const FAMILIAS = {
  caliente: { pide: ['Los lentes se me empañan en el primer capítulo, y es parte del encanto.', 'Lo empezaría a la hora de la once, sin apuro.', 'Leo con las dos manos ocupadas: una para el libro y la otra bien calentita.'], claro: 'Leo con algo caliente al lado.' },
  frio:     { pide: ['Leo en el balcón, cuando la tarde está que arde.', 'Voy a una página, un sorbito, una página, un sorbito.', 'En verano leo hasta que se derriten los hielos.'], claro: 'Leo con algo helado para tomar.' },
  marcar:   { pide: ['Anoche leí el mismo capítulo dos veces. Me di cuenta al final.', 'Mis libros tienen las esquinas un poco cansadas.', 'Me duermo a mitad de página y al otro día, ¿por dónde iba?'], claro: 'Siempre pierdo la página.' },
  ambiente: { pide: ['Para leer apago la luz grande y dejo la pieza en penumbra.', 'Yo a los libros primero los huelo. No me mires así.', 'Preparo la pieza antes de leer, como si viniera visita.'], claro: 'Me gusta crear ambiente para leer.' },
  dulce:    { pide: ['A mitad de capítulo siempre termino mirando la despensa.', 'Leer me da un huequito aquí, en la guatita.', 'Dejo miguitas entre las páginas. Perdón.'], claro: 'Leer me da antojo de algo dulce.' },
  papel:    { pide: ['Mi cuaderno de lecturas me está quedando precioso.', 'Yo converso con los libros en los márgenes.', 'Anoto todo lo que leo, con fecha y colores.'], claro: 'Llevo un diario de lecturas.' },
  llevar:   { pide: ['Lo leería en la micro, si logro sacarlo sin botar todo.', 'Mis libros salen a pasear más que yo, y se les nota.', 'Siempre ando con tres libros encima, por si acaso.'], claro: 'Llevo mis libros a todas partes.' },
  tiempo:   { pide: ['Digo “cinco minutitos” y cuando levanto la vista, amaneció.', 'El otro día leí tanto que se me quemó el arroz.'], claro: 'Cuando leo, se me pasa la hora.' },
  compania: { pide: ['Leo en voz alta, aunque en la casa nadie me conteste.', 'El sillón me queda grande cuando leo.', 'En los capítulos difíciles busco a quién abrazar.'], claro: 'Me gustaría leer con compañía blandita.' }
};

// Los que tienen pr: 0 van de regalo en las citas de verdad. Los que tienen img son accesorios de la tienda.
const REGALOS = {
  te:         { n: 'Tecito', f: 'caliente', pr: 0 },
  stickers:   { n: 'Stickers', f: 'papel', pr: 0 },
  vela:       { n: 'Velita', f: 'ambiente', pr: 0 },
  esquina:    { n: 'Esquinero de corazón', f: 'marcar', pr: 0 },
  choco:      { n: 'Chocolatito', f: 'dulce', pr: 0 },
  clip:       { n: 'Clip de patito', f: 'marcar', pr: 0 },
  tarjeta:    { n: 'Tarjeta de biblioteca', f: 'papel', pr: 0 },
  destacador: { n: 'Destacador lila', f: 'papel', pr: 0 },
  frutillita: { n: 'Dulce de frutilla', f: 'dulce', pr: 0 },
  marca:      { n: 'Marcapáginas Patito Lector', f: 'marcar', img: 1, pr: 25 },
  tejido:     { n: 'Marcapáginas Tarta de Frambuesa', f: 'marcar', img: 1, pr: 30 },
  tejcafe:    { n: 'Marcapáginas Taza de Café', f: 'marcar', img: 1, pr: 30 },
  spray:      { n: 'Home Spray Literario', f: 'ambiente', img: 1, pr: 30 },
  termica:    { n: 'Funda Térmica Literaria', f: 'frio', img: 1, pr: 30 },
  timer:      { n: 'Temporizador de Lectura', f: 'tiempo', img: 1, pr: 35 },
  taza:       { n: 'Taza Literaria', f: 'caliente', img: 1, pr: 40 },
  vaso:       { n: 'Vaso Literario Matcha Lover', f: 'frio', img: 1, pr: 45 },
  cafe:       { n: 'Vaso Literario Café Lover', f: 'frio', img: 1, pr: 45 },
  tote:       { n: 'Tote Bag Anti Social Book Club', f: 'llevar', img: 1, pr: 50 },
  amor:       { n: 'Tote Bag Books Are My Love Language', f: 'llevar', img: 1, pr: 50 },
  funda:      { n: 'Funda para Libro Osito', f: 'llevar', img: 1, pr: 55 },
  huellita:   { n: 'Funda para Libro Huellita', f: 'llevar', img: 1, pr: 55 },
  patito:     { n: 'Patito Regalón Fresa', f: 'compania', img: 1, pr: 60 },
  ranita:     { n: 'Patito Regalón Ranita', f: 'compania', img: 1, pr: 60 },
  honguito:   { n: 'Patito Regalón Honguito', f: 'compania', img: 1, pr: 60 },
  positivo:   { n: 'Patito Positivo Literario', f: 'compania', img: 1, pr: 65 },
  manta:      { n: 'Manta PopCorn', f: 'compania', img: 1, pr: 90 }
};

const PAPELES = {
  kraft:    { n: 'Kraft', c: '#c99b6b', d: '#a87a4b', m: 'raya', pr: 0, pide: 'Los envoltorios sencillos, color cartón, son mis preferidos.' },
  rosa:     { n: 'Rosa con corazones', c: '#e2a3c1', d: '#b9567f', m: 'corazon', pr: 0, pide: 'Si viene envuelto en rosado, me derrito.' },
  celeste:  { n: 'Celeste con destellos', c: '#a8d5e8', d: '#ffffff', m: 'destello', pr: 0, pide: 'El celeste me pone de buen humor.' },
  amarillo: { n: 'Amarillo con patitas', c: '#f7d558', d: '#e08a25', m: 'pata', pr: 30, pide: '¿Tendrás papel amarillo? Es como abrir un solcito.' },
  verde:    { n: 'Verde con hojas', c: '#9dbd82', d: '#5d8149', m: 'hoja', pr: 30, pide: 'Me gusta el verde, como de bosque.' },
  frutilla: { n: 'Flores y frutillas', c: '#fbe3e8', d: '#cf3f4e', m: 'frutilla', pr: 35, pide: 'Me encantan los papeles con frutillas y florcitas.' },
  lila:     { n: 'Lila con lunas', c: '#b9a1d6', d: '#fdf3e3', m: 'luna', pr: 35, pide: 'El lila es mi color, desde siempre.' }
};
// Papeles de recuerdo: no se venden, llegan con cada evento y te los quedas para siempre.
Object.assign(PAPELES, {
  lluvia:  { n: 'Paraguas', c: '#9fc3dc', d: '#7d3459', m: 'paraguas', ev: 1, pr: 0, pide: 'Me gusta el sonido de la lluvia. Si el papel la recuerda, mejor.' },
  terror:  { n: 'Fantasmitas', c: '#6b4e86', d: '#fdfaff', m: 'fantasma', ev: 1, pr: 0, pide: 'Un papel que dé susto, pero de ternura.' },
  navidad: { n: 'Pinitos navideños', c: '#c93a45', d: '#3f8a5e', m: 'pino', ev: 1, pr: 0, pide: 'Que parezca regalo de Navidad.' },
  amor:    { n: 'Cartas de amor', c: '#f3a9c0', d: '#d2406f', m: 'carta', ev: 1, pr: 0, pide: 'Que parezca una carta de amor.' },
  libro:   { n: 'Libritos y confeti', c: '#ffe9b8', d: '#e0487e', m: 'libros', ev: 1, pr: 0, pide: 'Que se note que adentro hay un libro.' }
});
const CINTAS = { crema: '#fff6e6', ciruela: '#7d3459', sol: '#f5c518', mar: '#69b8df' };

// Lugares donde poner la tiendita. cor: corazones para poder abrirla. pr: monedas. vive: el cliente del barrio, que pasa todos los días.
const SUCURSALES = {
  jardin:    { n: 'El jardín', d: 'Tu puesto entre los árboles', cor: 0, pr: 0 },
  atardecer: { n: 'La primera tiendita', d: 'Calle de ladrillos, siempre al atardecer', cor: 0, pr: 0, vive: 'olivia' },
  campo:     { n: 'Sucursal del campo', d: 'Entre girasoles', cor: 40, pr: 60, vive: 'lila' },
  bosque:    { n: 'Sucursal del bosque', d: 'Con hongos y luciérnagas', cor: 90, pr: 90, vive: 'maite' },
  playa:     { n: 'Sucursal de la playa', d: 'Bajo las palmeras', cor: 150, pr: 120, vive: 'renata' },
  ciudad:    { n: 'Sucursal de la ciudad', d: 'Entre edificios y bicicletas', cor: 220, pr: 150, vive: 'tomas' },
  nieve:     { n: 'Sucursal de la nieve', d: 'Con pinos y mono de nieve', cor: 300, pr: 180, vive: 'ignacio' },
  noche:     { n: 'Sucursal de la noche', d: 'Abierta a la luz de la luna', cor: 400, pr: 220, vive: 'anselmo' }
};

const DECO = {
  banderines: { n: 'Banderines de colores', pr: 40 },
  farol:      { n: 'Farol del jardín', pr: 55 },
  mesita:     { n: 'Mesita de té', pr: 65 },
  luces:      { n: 'Guirnalda de luces', pr: 80 },
  estanque:   { n: 'Estanque con nenúfares', pr: 110 },
  gato:       { n: 'Gato de librería', pr: 140 }
};
const PRECIO_GENERO = { gotico: 80, historica: 110 };

// g: géneros favoritos, rg: regalo favorito, pa: papel favorito
const CLIENTES = [
  { id: 'fermin', n: 'Fermín', e: 'zorro', g: ['misterio', 'historica'], rg: 'timer', pa: 'kraft', hola: 'Buenas. Vengo de incógnito.',
    cartas: ['Adiviné el final en la página 40. Me equivoqué, y fue maravilloso.', 'Armé un muro con hilos rojos para seguir la trama. Mi mamá está preocupada.', 'Abrí mi propia agencia de detectives. Primer caso: ¿quién se comió mis chocolates? Fui yo.'] },
  { id: 'olivia', n: 'Olivia', e: 'gata', g: ['gotico', 'romantasy'], rg: 'vela', pa: 'lila', hola: 'Miau... digo, hola.',
    cartas: ['Leí tres capítulos y ahora duermo encima del refrigerador. Es más seguro.', 'Encendí la vela, abrí el libro y la casa crujió. Qué servicio tan completo.', 'Escribí un poema sobre mi sombra. Dice que le gustó.'] },
  { id: 'bruno', n: 'Bruno', e: 'oso', g: ['romance', 'cozy'], rg: 'te', pa: 'verde', hola: 'Permiso, ¿quepo por la puerta?',
    cartas: ['Lloré tanto que se me enfrió el té. Preparé otro y seguí llorando.', 'Decidí no hibernar este año. Me quedan muchos capítulos.', 'Le leí en voz alta a la vecina. Ahora somos dos en el sillón.'] },
  { id: 'lila', n: 'Lila', e: 'coneja', g: ['romantasy', 'romance'], rg: 'stickers', pa: 'frutilla', hola: '¡Hola, hola! ¡Qué lindo todo!',
    cartas: ['¡Lo terminé en una noche! ¡Y lo empecé de nuevo en la mañana!', 'Mi diario de lecturas ya no cierra de tantos stickers. ¡Es perfecto!', 'Fundé un club de lectura con mis 23 hermanos. Necesitaremos más sillas.'] },
  { id: 'anselmo', n: 'Don Anselmo', e: 'buho', g: ['historica', 'misterio'], rg: 'marca', pa: 'celeste', hola: 'Buenos días. O buenas noches, para mí.',
    cartas: ['Un ejemplar notable. Lo leí de noche, como corresponde.', 'Subí al campanario a recitar. Las palomas pidieron otra.', 'Hace años que no me sorprendía un libro. Le agradezco, colega.'] },
  { id: 'renata', n: 'Renata', e: 'rana', g: ['romantasy', 'misterio'], rg: 'vaso', pa: 'verde', hola: 'Croac. Llegué saltando.',
    cartas: ['Leí en el estanque. Consejo: no leas en el estanque.', 'Con mi vaso de matcha leí hasta que salió el sol. Récord personal.', 'Estoy construyendo una nave con hojas de nenúfar. Te guardé un asiento.'] },
  { id: 'tomas', n: 'Tomás', e: 'mapache', g: ['misterio', 'gotico'], rg: 'choco', pa: 'kraft', hola: 'Prometo no revisar la basura.',
    cartas: ['El chocolatito duró un capítulo. El susto, toda la semana.', 'Oí un ruido en la cocina. Era yo mismo. Gran libro.', 'Devolví todos los libros que tenía "prestados". Me inspiraste.'] },
  { id: 'clemente', n: 'Clemente', e: 'carpincho', g: ['cozy', 'romance'], rg: 'taza', pa: 'amarillo', hola: 'Hola. No hay apuro.',
    cartas: ['Leí dos páginas y me quedé mirando el agua. Un gran día.', 'Un pajarito se posó en mi cabeza y leímos juntos.', 'Lo terminé, sin prisa, después de una estación entera. Gracias por la compañía.'] },
  { id: 'maite', n: 'Maite', e: 'pudu', g: ['cozy', 'romance'], rg: 'funda', pa: 'celeste', hola: 'Hola... ¿puedo mirar un poquito?',
    cartas: ['Me daba vergüenza venir. Ahora es mi parte favorita de la semana.', 'Mi libro duerme en su funda de osito. Copié una frase y la dejé bajo una piedra del bosque, para quien la encuentre.', 'Leí uno de mis poemas en público. Me temblaban las patas, y me aplaudieron.'] },
  { id: 'ignacio', n: 'Ignacio', e: 'pinguino', g: ['romantasy', 'cozy'], rg: 'esquina', pa: 'amarillo', hola: 'Uf, qué calor hace aquí.',
    cartas: ['Primera vez en años que no doblo una esquina. Estoy orgulloso.', 'Lo leí en la fila del pescado. Dejé pasar a todos para terminar el capítulo.', 'Mandé el libro a la Antártica. Van 600 en la lista de espera.'] }
];

const FAMA = [[0, 'Tiendita recién abierta'], [25, 'Rincón querido del barrio'], [70, 'Librería con clientela fiel'], [140, 'La cita a ciegas más famosa'], [240, 'Leyenda literaria']];

// Pedidos especiales: un libro para otra persona. Pagan el doble y, si sale bien, llega una carta contando qué pasó.
// g, m y f: el género, el ánimo y la familia de regalo que esconde cada historia.
const ENCARGOS = {
  pololeo:  { n: 'Una pregunta importante', g: 'romance', m: 'reir', f: 'dulce', pide: ['Hoy no es para mí. Quiero pedirle pololeo a alguien y me tiemblan las patas.', 'Lo primero que me gustó fue su risa. Se ríe con todo el cuerpo.', 'Guarda los envoltorios de los bombones en una cajita. Eso también me gustó.'], luego: '¡Dijo que sí! Me contestó con una nota escondida en la página 32. Me demoré tres días en encontrarla.' },
  amiga:    { n: 'Para una amiga que está triste', g: 'romance', m: 'calma', f: 'dulce', pide: ['Es para mi mejor amiga. Le rompieron el corazón y dice que no cree en nada.', 'No la quiero ver llorando. Necesita algo bonito, que le hable bajito.', 'Lleva una semana comiendo pan con pan. Algo rico no le vendría mal.'], luego: 'Mi amiga me llamó a medianoche solo para leerme un párrafo. Hace semanas que no la escuchaba así.' },
  casa:     { n: 'Una casa que todavía tiene eco', g: 'cozy', m: 'calma', f: 'ambiente', pide: ['Es para mi hermana, que se cambió de casa y todavía no conoce a nadie.', 'Dice que las piezas tienen eco. Quiero que ese lugar empiece a sentirse suyo.', 'Aún no llega la electricidad, así que en las tardes queda todo en penumbra.'], luego: 'Mi hermana puso el libro en la ventana. Una vecina lo reconoció y ahora toman té los jueves.' },
  horno:    { n: 'El club del horno', g: 'cozy', m: 'calma', f: 'dulce', pide: ['Es para el club de repostería de mi tía. Son cuatro señoras y un gato.', 'Se juntan los domingos a no hacer nada con mucho cuidado.', 'Lo que traigas se lo van a comer. Aunque sea un adorno.'], luego: 'El club leyó un capítulo por cada bandeja. El gato engordó dos kilos y pidió la segunda parte.' },
  sobrino:  { n: 'El detective de la familia', g: 'misterio', m: 'vertigo', f: 'papel', pide: ['Es para mi sobrino. Ayer interrogó al refrigerador durante media hora.', 'Se aburre rápido, así que tiene que atraparlo desde la primera página.', 'Escribe todo lo que ve en una libreta. Yo aparezco como “sospechoso”.'], luego: 'Mi sobrino resolvió el libro antes del final. Después resolvió quién rompía los floreros. Era él.' },
  insomnio: { n: 'El vecino que no duerme', g: 'misterio', m: 'vertigo', f: 'caliente', pide: ['Es para mi vecino. Se pasa las noches despierto mirando el techo.', 'Si igual no va a dormir, que por lo menos se quede en vela por algo bueno.', 'A las tres de la mañana siempre escucho su hervidor.'], luego: 'Mi vecino sigue sin dormir, pero ahora golpea la muralla para contarme quién es el culpable.' },
  dragones: { n: 'La espada de cartón', g: 'romantasy', m: 'vertigo', f: 'marcar', pide: ['Es para mi hermana mayor. Todavía guarda su espada de cartón debajo de la cama.', 'Lee como si la persiguieran. Se salta el almuerzo y hasta la comida.', 'Eso sí, usa cualquier cosa para saber dónde quedó. Ayer fue una tostada.'], luego: 'Mi hermana terminó el libro y sacó la espada. Me nombró caballero en la cocina.' },
  mar:      { n: 'Noches en el bote', g: 'romantasy', m: 'viaje', f: 'ambiente', pide: ['Es para mi papá, que es pescador y pasa las noches en el bote.', 'Me contaba de islas que no salen en ningún mapa. Quiero devolverle una.', 'Allá afuera está oscurísimo. Él dice que así se imagina mejor.'], luego: 'Mi papá le puso al bote el nombre de la protagonista. Dice que ahora pesca mejor.' },
  teatro:   { n: 'Función de medianoche', g: 'gotico', m: 'vertigo', f: 'ambiente', pide: ['Es para mi grupo de teatro. Buscamos nuestra próxima obra.', 'El escenario es una casona que cruje. Queremos que nadie se atreva a salir al baño.', 'Ensayamos sin luces. El director dice que es por estilo, pero no pagó la cuenta.'], luego: 'Estrenamos anoche. Se desmayó una persona del público y pidió entradas para el sábado.' },
  poeta:    { n: 'El poeta de la plaza', g: 'gotico', m: 'pensar', f: 'papel', pide: ['Es para el poeta que se sienta en la plaza. Siempre viste de negro, hasta en verano.', 'Le gustan las historias antiguas, con niebla y preguntas sin respuesta.', 'Lleva meses con el cuaderno en blanco. A ver si algo lo despierta.'], luego: 'El poeta escribió por fin. Son doce páginas sobre una ventana. Me las leyó todas.' },
  abuela:   { n: 'Los sábados de mi abuela', g: 'historica', m: 'viaje', f: 'caliente', pide: ['Es para mi abuela. Cuando era joven, los sábados se ponía guantes para ir a bailar.', 'Ya no puede salir muy lejos, así que el paseo tendría que llegar a su sillón.', 'A las cinco en punto pone la tetera. A esa hora no recibe ni al cartero.'], luego: 'Mi abuela leyó el libro en voz alta, con acento y todo. Después sacó sus zapatos de baile.' },
  profe:    { n: 'La última clase', g: 'historica', m: 'pensar', f: 'papel', pide: ['Es para mi profesora. El viernes da su última clase.', 'Nos enseñó que todas las épocas se parecen un poco a la nuestra. Todavía lo pienso.', 'Corregía con tres colores y dibujitos. Guardo todas mis pruebas.'], luego: 'Mi profesora llenó el libro de notas en los márgenes y me lo prestó. Al final decía: “Muy bien. Sigue así”.' }
};

// El álbum: cada Patito de la tienda se gana con un logro (si) y muestra su avance (va). Las postales llegan al abrir cada lugar.
const STICKERS = {
  romance:   { n: 'Patito enamorado', d: '3 citas perfectas de romance', va: L => [L.g.romance || 0, 3] },
  misterio:  { n: 'Patito detective', d: '3 citas perfectas de misterio', va: L => [L.g.misterio || 0, 3] },
  romantasy: { n: 'Patito de la realeza', d: '3 citas perfectas de romantasy', va: L => [L.g.romantasy || 0, 3] },
  cozy:      { n: 'Patito acurrucado', d: '3 citas perfectas de cozy', va: L => [L.g.cozy || 0, 3] },
  gotico:    { n: 'Patito de medianoche', d: '3 citas perfectas de gótico', va: L => [L.g.gotico || 0, 3] },
  historica: { n: 'Patito de época', d: '3 citas perfectas de ficción histórica', va: L => [L.g.historica || 0, 3] },
  romcom:    { n: 'Patito bufón', d: 'Acierta 6 veces el regalo exacto', va: L => [L.ex, 6] },
  ingles:    { n: 'Patito estudioso', d: 'Ordena una caja completa sin equivocarte', va: L => [L.caja, 1] },
  ebook:     { n: 'Patito conectado', d: 'Conoce a los 10 clientes', va: (L, S) => [Object.values(S.clientes).filter(k => k.n).length, 10] },
  vintage:   { n: 'Patito de la vela', d: 'Cumple 3 pedidos especiales', va: L => [L.enc.length, 3] },
  fantasia:  { n: 'Patito valiente', d: 'Logra 7 citas perfectas seguidas', va: L => [L.mejor, 7] },
  dark:      { n: 'Patito rebelde', d: 'Cumple 10 pedidos especiales', va: L => [L.enc.length, 10] }
};

// Días con evento. fecha: [mes, día] desde y hasta, si toca de verdad en el calendario; si no, llegan al azar.
// f o papel: lo que da 5 monedas extra en cada entrega. g: géneros que más piden ese día. mas: clientes de más.
const EVENTOS = {
  lluvia:  { n: 'Día de lluvia', avisa: 'Me duelen las plumas: mañana llueve. Todos van a querer algo calentito.', d: 'Llueve sobre la tiendita y todos llegan con frío.', regla: 'Agrega un regalo calentito, como un tecito, y ganas 5 monedas extra en cada cita.', f: 'caliente',
             hola: ['¡Qué manera de llover! Vengo estilando.', 'Entré por la lluvia y me quedo por los libros.', 'Se me dio vuelta el paraguas en la esquina.'] },
  libro:   { n: 'Día del Libro', fecha: [[4, 23], [4, 23]], avisa: 'Mañana celebramos el Día del Libro. ¡Va a venir medio barrio!', d: 'Hay confeti, libros voladores y mucha gente.', regla: 'Vienen 3 clientes más. Agrega algo para marcar la página y ganas 5 monedas extra en cada cita.', f: 'marcar', mas: 3,
             hola: ['¡Feliz Día del Libro!', 'Esperé este día todo el año. Traje bolsa.', '¿Es verdad que los libros están volando?'] },
  terror:  { n: 'Noche de terror', fecha: [[10, 25], [10, 31]], avisa: 'Mañana no va a amanecer. Es noche de terror. Dejé las velas a mano.', d: 'Hoy no amaneció, y hay un fantasmita entre los libreros.', regla: 'Piden sobre todo misterio y gótico. Agrega algo para crear ambiente, como una velita, y ganas 5 monedas extra en cada cita.', f: 'ambiente', g: ['misterio', 'gotico'],
             hola: ['¡Buuu! Perdón, estoy practicando.', 'Hay alguien transparente mirando los libros.', 'Vine corriendo. No pregunten de qué.'] },
  navidad: { n: 'Navidad en la tiendita', fecha: [[12, 8], [12, 31]], avisa: 'Saqué el pinito y mi gorro rojo. ¡Mañana celebramos la Navidad!', d: 'Cae nieve, hay pinito y Patito se puso su gorro rojo.', regla: 'Envuelve las citas con el papel de pinitos y ganas 5 monedas extra en cada una. El papel es tuyo.', papel: 'navidad',
             hola: ['¡Feliz Navidad! ¿Aún alcanzo a comprar?', 'Me falta un regalo. Siempre me falta un regalo.', 'Vengo siguiendo el olor a pinito.'] },
  amor:    { n: 'Día de los enamorados', fecha: [[2, 10], [2, 14]], avisa: 'Mañana todos andan enamorados. Compré globos.', d: 'Llueven corazones y todos suspiran.', regla: 'Piden sobre todo romance y romantasy. Agrega algo dulce y ganas 5 monedas extra en cada cita.', f: 'dulce', g: ['romance', 'romantasy'],
             hola: ['Ando suspirando desde temprano.', '¿Se nota mucho que me gusta un personaje de libro?', 'Vengo por amor. Al papel, principalmente.'] }
};
