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
  historica: { n: 'Ficción histórica', c: '#2a7d74', pide: ['Quiero vivir en otra época por unos días.', 'Busco vestidos de antes, cartas y grandes acontecimientos.', 'Me gustan las novelas que me enseñan cómo se vivía antes.'] },
  romcom:    { n: 'Romcom', c: '#cf5f8d', pide: ['Quiero una pareja que discuta por todo y termine de la mano.', 'Dame enredos, citas desastrosas y un beso al final.', 'Busco una historia de amor con carcajadas incluidas.'] },
  fantasia:  { n: 'Fantasía', c: '#3f7a62', pide: ['Quiero mundos inventados. Si no hay romance, no importa.', 'Busco lugares imposibles, con sus propias reglas.', 'Dame una aventura en un mundo que no sea este.'] },
  ebook:     { n: 'E-book', c: '#4f6fa8', pide: ['Leo en mi e-reader. En papel se me cansan las patas.', 'Busco algo para leer en pantalla, con la luz apagada.', 'Ya no me caben libros en la casa. Que venga en digital.'] }
};
// Lo que alguien del club de lectura no quiere leer
const NO_QUIERE = { romance: 'De todo, menos amores suspirados. Ando con el corazón en reparación.', misterio: 'De todo, menos crímenes. Después sospecho de mi familia.', romantasy: 'De todo, menos reinos con príncipes peligrosos y guapos. Me enamoro y no duermo.', cozy: 'De todo, menos pueblitos con olor a canela. Me da hambre.', gotico: 'De todo, menos mansiones oscuras. Vivo en una.', historica: 'De todo, menos épocas pasadas. Me dan ganas de usar corsé.', romcom: 'De todo, menos parejas que se pelean y se besan. Me pongo impaciente.', fantasia: 'De todo, menos mundos inventados. Me pierdo hasta en este.', ebook: 'De todo, menos pantallas. Las miro todo el día.' };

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
  { sku: 2460, n: "Comedia Romántica BL Jefe x Empleado", c: "Jefe x Empleado", g: 'romcom', m: ["reir"], p: ["Jefe x empleado", "Una cita de mentira", "BL, grumpy x sunshine"], u: 'comedia-romantica-gay-fake-date' },
  { sku: 2453, n: "Romance Friends to Lovers", c: "Friends to Lovers", g: 'romance', m: ["llorar", "pensar"], p: ["Friends to lovers", "Dos corazones rotos", "Superación de duelo"], u: 'romance-friends-to-lovers' },
  { sku: 2001, n: "Romance Matrimonio por Conveniencia", c: "Matrimonio por Conveniencia", g: 'romance', m: ["calma"], p: ["Romance de época", "Matrimonio por conveniencia", "Si te gustó Bridgerton…"], u: 'romance-matrimonio-por-conveniencia' },
  { sku: 2004, n: "Romance en Italia", c: "Verano en Italia", g: 'romance', m: ["viaje", "calma"], p: ["Romance de verano en Italia", "Como una película de domingo", "Nueva vida y telas preciosas"], u: 'romance-en-italia' },
  { sku: 1998, n: "Comedia Romántica en New York", c: "New York", g: 'romcom', m: ["reir", "viaje"], p: ["Comedia romántica", "Noches de verano en Nueva York", "Él parece inalcanzable"], u: 'comedia-romantica-en-new-york' },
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
  { sku: 2629, n: "Fantasía Espacial y Romance", c: "Fantasía Espacial", g: 'fantasia', m: ["viaje", "vertigo"], p: ["Fantasía en una nave espacial", "Siete desconocidos", "Todo el universo los busca"], u: 'fantasia-espacial-y-romance' },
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
  { sku: 550, n: "Ficción Histórica de Drama y Romance", c: "Drama y Ópera", g: 'historica', m: ["pensar"], p: ["Mundo artístico y ópera", "Hechos reales", "Poder femenino"], u: 'ficcion-historica-drama-romance' },
  // Desde aquí, las citas que se sumaron después. Siempre van al final, para no mover las partidas guardadas.
  { sku: 2457, n: "Comedia Romántica BL Dulce", c: "BL Dulce", g: 'romcom', m: ["reir", "calma"], p: ["BL dulce y cómico", "Citas falsas con aroma a pastelitos", "Chico rico x chico pobre"], u: 'comedia-romantica-gay-y-dulce' },
  { sku: 1986, n: "Comedia Romántica Histórica", c: "Comedia de Época", g: 'romcom', m: ["reir", "viaje"], p: ["Comedia romántica histórica", "Película de domingo, con vestidos", "Enredos al estilo Bridgerton"], u: 'comedia-romantica-historica' },
  { sku: 1908, n: "Comedia Romántica LGBTQ+", c: "Comedia GL", g: 'romcom', m: ["reir"], p: ["Comedia romántica chica x chica", "Un toque sobrenatural ligero", "Protagonista de más de 30"], u: 'comedia-romantica-lgbtq' },
  { sku: 2514, n: "Fantasía Realismo Mágico Sudamericano", c: "Realismo Mágico", g: 'fantasia', m: ["pensar", "viaje"], p: ["Realismo mágico sudamericano", "Maldiciones familiares", "Evoca a Márquez, Cortázar y Allende"], u: 'fantasia-realismo-magico-sudamericano' },
  { sku: 2495, n: "Fantasía Épica Antiguo Egipto", c: "Antiguo Egipto", g: 'fantasia', m: ["viaje", "vertigo"], p: ["Inspirada en el antiguo Egipto", "Fantasía épica y aventura", "Si te gustó Juego de Tronos…"], u: 'fantasia-epica-antiguo-egipto' },
  { sku: 2635, n: "Fantasía Distópica y Ciencia Ficción", c: "Fantasía Distópica", g: 'fantasia', m: ["pensar", "vertigo"], p: ["Ciencia ficción distópica", "Un mundo de androides y humanos", "Grumpy x sunshine del futuro"], u: 'fantasia-distopica-y-ciencia-ficcion' },
  { sku: 1983, n: "Romance Navideño", c: "Romance Navideño", g: 'romance', m: ["calma"], p: ["Amor en Navidad", "Friends to lovers", "Un crush de toda la vida"], u: 'romance-navideno' },
  { sku: 2626, n: "Romance BL adorable y tierno", c: "BL Tierno", g: 'romance', m: ["calma", "reir"], p: ["BL adorable y tierno", "Citas falsas y un toque de picardía", "Si te gustó Heartstopper…"], u: 'romance-bl-adorable-y-tierno' },
  { sku: 2531, n: "Romantasy Retelling Cuento de Hadas", c: "Retelling de Cuento", g: 'romantasy', m: ["viaje"], p: ["Retelling de cuento de hadas", "Magia y profecías", "“Una vez robado, jamás se puede recuperar”"], u: 'romantasy-retelling-cuento-de-hadas' },
  { sku: 2498, n: "Romantasy Dark Academia", c: "Academia Paranormal", g: 'romantasy', m: ["vertigo"], p: ["Academia de paranormales rebeldes", "Enemies to lovers", "“Estoy atrapada aquí”"], u: 'romantasy-dark-academia' },
  // Los E-book Sorpresa. e: a qué género se parece por dentro.
  { sku: 3858, n: "E-book Sorpresa Amor Imposible", c: "Amor Imposible", g: 'ebook', e: 'romance', m: ["llorar", "pensar"], p: ["Se lee en pantalla", "Cuatro noches para enamorarse", "Soñadores y un amor imposible"], u: 'e-book-sorpresa-amor-imposible' },
  { sku: 3723, n: "E-book Sorpresa Cozy Hogar de Campo", c: "Cozy Hogar de Campo", g: 'ebook', e: 'cozy', m: ["calma", "viaje"], p: ["Para llevar en el e-reader", "Familia encontrada en el campo", "Cozy, como volver al hogar"], u: 'e-book-sorpresa-cozy-hogar-de-campo' },
  { sku: 3713, n: "E-book Sorpresa Enemies to Lovers de Época", c: "Enemies to Lovers de Época", g: 'ebook', e: 'romance', m: ["vertigo", "viaje"], p: ["Con letra del tamaño que quieras", "Enemies to lovers de época", "Un clásico llevado al cine"], u: 'e-book-sorpresa-enemies-to-lovers-de-epoca' },
  { sku: 3705, n: "E-book Sorpresa Literatura Feminista", c: "Literatura Feminista", g: 'ebook', e: 'historica', m: ["pensar"], p: ["No pesa nada: es digital", "Feminismo e identidad", "Íntima y provocadora"], u: 'e-book-sorpresa-literatura-feminista' },
  { sku: 3701, n: "E-book Sorpresa Corazón de Primavera", c: "Corazón de Primavera", g: 'ebook', e: 'cozy', m: ["calma", "reir"], p: ["Se lee en pantalla", "Un corazón lleno de primaveras", "Celebra la imaginación y la amistad"], u: 'e-book-sorpresa-corazon-de-primavera' },
  { sku: 3680, n: "E-book Sorpresa Terror Gótico y Vanidad", c: "Terror Gótico y Vanidad", g: 'ebook', e: 'gotico', m: ["pensar", "vertigo"], p: ["Cabe en un e-reader", "Terror gótico victoriano", "La belleza tiene un precio"], u: 'e-book-sorpresa-terror-gotico-y-vanidad' },
  { sku: 3676, n: "E-book Sorpresa Realeza y Amistad", c: "Realeza y Amistad", g: 'ebook', e: 'historica', m: ["pensar", "viaje"], p: ["Para leer en pantalla", "Una aventura entre la realeza", "Privilegios y apariencias"], u: 'e-book-sorpresa-realeza-y-amistad' },
  { sku: 3672, n: "E-book Sorpresa Magia y Valentía", c: "Magia y Valentía", g: 'ebook', e: 'fantasia', m: ["viaje", "calma"], p: ["No ocupa espacio en el velador", "Una tierra donde todo es posible", "Encontrar el camino a casa"], u: 'e-book-sorpresa-magia-y-valentia' },
  { sku: 3668, n: "E-book Sorpresa Ambición y Locura", c: "Ambición y Locura", g: 'ebook', e: 'gotico', m: ["vertigo", "pensar"], p: ["Vive dentro de un e-reader", "Terror clásico con experimentos", "Ambición y locura"], u: 'e-book-sorpresa-ambicion-y-locura' },
  { sku: 3664, n: "E-book Sorpresa Romance Gótico Obsesivo y Sobrenatural", c: "Romance Gótico Obsesivo", g: 'ebook', e: 'gotico', m: ["vertigo", "llorar"], p: ["Se lee con la luz apagada, en pantalla", "Una voz misteriosa entre las sombras", "Romance gótico francés"], u: 'e-book-sorpresa-romance-gotico-obsesivo-y-sobrenatural' },
  { sku: 3660, n: "E-book Sorpresa Obsesión y Pasión", c: "Obsesión y Pasión", g: 'ebook', e: 'gotico', m: ["llorar", "vertigo"], p: ["Se lleva en el e-reader", "Un clásico muy controversial", "Destino, pasión y venganza"], u: 'e-book-sorpresa-obsesion-y-pasion' },
  { sku: 3656, n: "E-book Sorpresa Conciencia Atormentada", c: "Conciencia Atormentada", g: 'ebook', e: 'misterio', m: ["pensar", "vertigo"], p: ["Pesa menos que un marcapáginas: es digital", "Un clásico ruso", "Una conciencia que no deja dormir"], u: 'e-book-sorpresa-conciencia-atormentada' },
  { sku: 3652, n: "E-book Sorpresa Romance Friends to Lovers", c: "Friends to Lovers", g: 'ebook', e: 'romance', m: ["calma", "reir"], p: ["Se lee en pantalla, con té al lado", "Alta sociedad inglesa", "Enamorarse sin darse cuenta"], u: 'e-book-sorpresa-romance-friends-to-lovers' },
  { sku: 3648, n: "E-book Sorpresa Gótico de Terror Victoriano", c: "Terror Victoriano", g: 'ebook', e: 'gotico', m: ["vertigo"], p: ["Brilla en la oscuridad: es digital", "Secretos antiguos y sobrenaturales", "El miedo se instala lentamente"], u: 'e-book-sorpresa-gotico-de-terror-victoriano' },
  { sku: 3645, n: "E-book Sorpresa Gótico de Terror", c: "Gótico de Terror", g: 'ebook', e: 'gotico', m: ["pensar", "llorar"], p: ["Para tu e-reader", "Terror clásico y ciencia ficción", "“¡Si no puedo inspirar amor, provocaré miedo!”"], u: 'e-book-sorpresa-gotico-de-terror' },
  { sku: 3641, n: "E-book Sorpresa Mundo Fantástico y Excéntrico", c: "Mundo Excéntrico", g: 'ebook', e: 'fantasia', m: ["reir", "viaje"], p: ["Se abre tocando la pantalla", "Personajes excéntricos", "Conversaciones absurdas y fascinantes"], u: 'e-book-sorpresa-mundo-fantastico-y-excentrico' },
  { sku: 3623, n: "E-book Sorpresa Romance Gótico y Vampiros", c: "Romance Gótico y Vampiros", g: 'ebook', e: 'gotico', m: ["vertigo", "llorar"], p: ["Se lee de noche, en el e-reader", "Vampiros y castillos góticos", "Romance GL prohibido"], u: 'e-book-sorpresa-romance-gotico-y-vampiros' }
];
LIBROS.forEach((l, i) => { l.id = i; });

// Portadas de la tienda (carpeta portadas/), una por género y cada una con su Patito: color de fondo
const PATITOS = { romance: 'con lazo y corazones', misterio: 'con lupa', romantasy: 'con corona y espada', cozy: 'en su sillón con manta', gotico: 'con rosa negra', historica: 'con bastón y vela', romcom: 'con gorro de bufón', fantasia: 'con espada', ebook: 'con su e-reader' };
const PORTADAS = {'romance': '#c28fa5', 'romantasy': '#91b6a5', 'misterio': '#2f7681', 'cozy': '#b69a83', 'gotico': '#6d2627', 'historica': '#2c5b98', 'romcom': '#e3a5c2', 'fantasia': '#739f8b', 'ebook': '#8f9fcb'};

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
// Papeles nuevos. pr: monedas, cor: corazones para poder comprarlo, suc: llega de regalo al abrir esa sucursal.
Object.assign(PAPELES, {
  margarita: { n: 'Margaritas', c: '#a9d3b4', d: '#ffffff', m: 'margarita', pr: 40, pide: 'Un papel con margaritas, de esas para deshojar.' },
  cuadrille: { n: 'Cuadrillé de picnic', c: '#fff4ec', d: '#dd6b78', m: 'cuadros', pr: 40, cor: 30, pide: 'Que parezca mantel de picnic.' },
  cereza:    { n: 'Cerezas', c: '#fde8c8', d: '#c92f45', m: 'cereza', pr: 45, cor: 60, pide: 'El de las cerezas, que vienen de a dos.' },
  tacita:    { n: 'Tacitas de café', c: '#e6cdb0', d: '#7a4a30', m: 'tacita', pr: 50, cor: 100, pide: 'Un papel que huela a café, aunque no huela.' },
  nubes:     { n: 'Arcoíris y nubes', c: '#bfe0f2', d: '#ffffff', m: 'arcoiris', pr: 55, cor: 160, pide: 'Con nubecitas y arcoíris, para el ánimo.' },
  patitos:   { n: 'Patito Lector', c: '#fbd0de', d: '#ffd63d', m: 'patitos', pr: 70, cor: 240, pide: '¡El que tiene tu carita! Ese quiero.' },
  girasol:   { n: 'Girasoles', c: '#8fb8d8', d: '#f5c02f', m: 'girasol', suc: 'campo', pr: 0, pide: 'Un papel con girasoles, que mire hacia el sol.' },
  hongos:    { n: 'Honguitos', c: '#7d9a6c', d: '#d9483f', m: 'hongos', suc: 'bosque', pr: 0, pide: 'El de los honguitos, como de paseo por el bosque.' },
  conchas:   { n: 'Conchitas', c: '#8fd3d1', d: '#fff0dd', m: 'concha', suc: 'playa', pr: 0, pide: 'Que se sienta arena y mar al abrirlo.' },
  ventanas:  { n: 'Ventanitas de ciudad', c: '#4d5f8f', d: '#ffd98a', m: 'ventanas', suc: 'ciudad', pr: 0, pide: 'Ese con ventanitas prendidas, como edificio de noche.' },
  copos:     { n: 'Copos de nieve', c: '#a9c9e8', d: '#ffffff', m: 'copo', suc: 'nieve', pr: 0, pide: 'Un papel con nieve, pero que no moje.' },
  estrellas: { n: 'Constelaciones', c: '#2d3263', d: '#ffe9a8', m: 'constela', suc: 'noche', pr: 0, pide: 'El del cielo de noche, con sus estrellas unidas.' }
});
const CINTAS = { crema: '#fff6e6', ciruela: '#7d3459', sol: '#f5c518', mar: '#69b8df', chicle: '#ee7fae', menta: '#7cc6a2', lavanda: '#a98bdc', cereza: '#cf3446', naranja: '#f08a45', noche: '#2f3560' };
// Colores de cinta que se compran. Los demás vienen desde el principio.
const CINTA_NUEVA = { chicle: { n: 'Rosa chicle', pr: 15 }, menta: { n: 'Menta', pr: 15 }, lavanda: { n: 'Lavanda', pr: 20, cor: 40 }, cereza: { n: 'Rojo cereza', pr: 20, cor: 80 }, naranja: { n: 'Naranja', pr: 25, cor: 130 }, noche: { n: 'Azul noche', pr: 25, cor: 200 } };
const MONOS = {
  clasico:  { n: 'Clásico', pr: 0 },
  cordel:   { n: 'Cordel con ramita', pr: 25 },
  doble:    { n: 'Doble', pr: 30, cor: 35 },
  corazon:  { n: 'Corazón', pr: 40, cor: 75 },
  flor:     { n: 'Flor', pr: 45, cor: 120 },
  pompon:   { n: 'Pompón', pr: 50, cor: 180 },
  mariposa: { n: 'Mariposa', pr: 60, cor: 260 },
  roseton:  { n: 'Escarapela con estrella', pr: 75, cor: 350 }
};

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
  farol:      { n: 'Farol del jardín', pr: 55, sitio: 1 },
  mesita:     { n: 'Mesita de té', pr: 65, sitio: 1 },
  luces:      { n: 'Guirnalda de luces', pr: 80 },
  estanque:   { n: 'Estanque con nenúfares', pr: 110, sitio: 1 },
  gato:       { n: 'Gato de librería', pr: 140, sitio: 1 },
  buzon:      { n: 'Buzón de cartas', pr: 45, sitio: 1 },
  banca:      { n: 'Banca de lectura', pr: 60, sitio: 1 },
  flores:     { n: 'Carrito de flores', pr: 95, sitio: 1 },
  bici:       { n: 'Bicicleta con libros', pr: 125, sitio: 1 },
  hongos:     { n: 'Hongos luminosos', pr: 70, cor: 45, sitio: 1 },
  farolitos:  { n: 'Farolitos de papel', pr: 75, cor: 70 },
  casita:     { n: 'Casita de libros gratis', pr: 85, cor: 100, sitio: 1 },
  telescopio: { n: 'Telescopio', pr: 100, cor: 150, sitio: 1 },
  voladores:  { n: 'Libros voladores', pr: 120, cor: 210 },
  columpio:   { n: 'Columpio con flores', pr: 135, cor: 280, sitio: 1 },
  tetera:     { n: 'Tetera gigante', pr: 150, cor: 340, sitio: 1 },
  fuente:     { n: 'Fuente de los deseos', pr: 180, cor: 420, sitio: 1 },
  estatua:    { n: 'Estatua de Patito', pr: 250, cor: 550, sitio: 1 }
};
// sitio: los que van en el suelo se pueden mover
const SITIOS = { a: 'Izquierda, atrás', b: 'Izquierda', c: 'Izquierda, adelante', d: 'Derecha, adelante', e: 'Derecha', f: 'Derecha, atrás', g: 'Esquina izquierda', h: 'Esquina derecha' };
const PINTURAS = { rosa: '#e79ab9', frutilla: '#d95763', durazno: '#f4a87c', sol: '#f5c93e', menta: '#8fcbab', celeste: '#7dc3df', lavanda: '#b79adf', ciruela: '#7d3459', crema: '#fff1da' };
// Los de eventos llegan con cada evento; los demás, al terminar una historia.
const GORROS = { lluvia: 'Paraguas', libro: 'Gorro de fiesta', terror: 'Sombrero de bruja', navidad: 'Gorro navideño', amor: 'Lazo', detective: 'Gorra de detective', flores: 'Corona de flores', graduado: 'Birrete', boina: 'Boina', marino: 'Gorra de capitanía', lana: 'Gorro tejido', explora: 'Sombrero de expedición' };
const PRECIO_GENERO = { gotico: 80, historica: 110, romcom: 140, fantasia: 170 };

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
  { id: 'renata', n: 'Renata', e: 'rana', g: ['romantasy', 'misterio', 'ebook'], rg: 'vaso', pa: 'verde', hola: 'Croac. Llegué saltando.',
    cartas: ['Leí en el estanque. Consejo: no leas en el estanque.', 'Con mi vaso de matcha leí hasta que salió el sol. Récord personal.', 'Estoy construyendo una nave con hojas de nenúfar. Te guardé un asiento.'] },
  { id: 'tomas', n: 'Tomás', e: 'mapache', g: ['misterio', 'gotico', 'ebook'], rg: 'choco', pa: 'kraft', hola: 'Prometo no revisar la basura.',
    cartas: ['El chocolatito duró un capítulo. El susto, toda la semana.', 'Oí un ruido en la cocina. Era yo mismo. Gran libro.', 'Devolví todos los libros que tenía "prestados". Me inspiraste.'] },
  { id: 'clemente', n: 'Clemente', e: 'carpincho', g: ['cozy', 'romance'], rg: 'taza', pa: 'amarillo', hola: 'Hola. No hay apuro.',
    cartas: ['Leí dos páginas y me quedé mirando el agua. Un gran día.', 'Un pajarito se posó en mi cabeza y leímos juntos.', 'Lo terminé, sin prisa, después de una estación entera. Gracias por la compañía.'] },
  { id: 'maite', n: 'Maite', e: 'pudu', g: ['cozy', 'romance'], rg: 'funda', pa: 'celeste', hola: 'Hola... ¿puedo mirar un poquito?',
    cartas: ['Me daba vergüenza venir. Ahora es mi parte favorita de la semana.', 'Mi libro duerme en su funda de osito. Copié una frase y la dejé bajo una piedra del bosque, para quien la encuentre.', 'Leí uno de mis poemas en público. Me temblaban las patas, y me aplaudieron.'] },
  { id: 'ignacio', n: 'Ignacio', e: 'pinguino', g: ['romantasy', 'cozy', 'ebook'], rg: 'esquina', pa: 'amarillo', hola: 'Uf, qué calor hace aquí.',
    cartas: ['Primera vez en años que no doblo una esquina. Estoy orgulloso.', 'Lo leí en la fila del pescado. Dejé pasar a todos para terminar el capítulo.', 'Mandé el libro a la Antártica. Van 600 en la lista de espera.'] },
  { id: 'violeta', n: 'Violeta', e: 'oveja', g: ['romcom', 'romance'], rg: 'frutillita', pa: 'rosa', desde: 2, hola: '¡Hola! Me reí sola en la micro y no me arrepiento.',
    cartas: ['Me reí tan fuerte que mi rebaño creyó que venía el lobo. Venía, pero a pedirme el libro.', 'Tejí un chaleco con la portada. Me quedó un poco grande para el libro.', 'Terminé la novela a las tres de la mañana y desperté a todos para contarles el beso.'] },
  { id: 'lautaro', n: 'Lautaro', e: 'lobo', g: ['romcom', 'gotico'], rg: 'choco', pa: 'kraft', desde: 2, hola: 'Vengo por una comedia romántica. Es para un amigo.',
    cartas: ['No era para un amigo.', 'Le aullé a la luna un diálogo completo. Me contestaron desde el otro cerro con el siguiente.', 'Doblé la página del beso. Después la desdoblé, por respeto.'] },
  { id: 'carmen', n: 'Doña Carmen', e: 'tortuga', g: ['historica', 'fantasia'], rg: 'te', pa: 'verde', desde: 4, hola: 'Llegué. Salí de la casa el martes.',
    cartas: ['Leo una página al día. Me quedan libros hasta los ciento cuarenta.', 'La protagonista me recordó a mí, a los noventa. Una niña.', 'Me lo llevé al parque. Cuando llegué, ya lo había terminado.'] },
  { id: 'nina', n: 'Nina', e: 'ajolote', g: ['fantasia', 'romantasy', 'ebook'], rg: 'stickers', pa: 'lila', desde: 4, hola: '¡Hola! ¿Tienes libros que se puedan leer bajo el agua?',
    cartas: ['¡Se mojó un poquito! Pero ahora las sirenas del capítulo tres se ven más reales.', 'Inventé un idioma para hablar con el dragón. Ya sé decir “sopa”.', 'Hice una espada con una rama. Ahora soy caballera del estanque.'] }
];

const FAMA = [[0, 'Tiendita recién abierta'], [25, 'Rincón querido del barrio'], [70, 'Librería con clientela fiel'], [140, 'La cita a ciegas más famosa'], [240, 'Leyenda literaria'], [450, 'Tesoro del barrio'], [750, 'La tiendita de todos los tiempos']];

// Pedidos especiales: un libro para otra persona. Pagan el doble y, si sale bien, llega una carta contando qué pasó.
// g, m y f: el género, el ánimo y la familia de regalo que esconde cada historia.
const ENCARGOS = {
  pololeo:  { n: 'Una pregunta importante', g: 'romance', m: 'reir', f: 'dulce', pide: ['Hoy no es para mí. Quiero pedirle pololeo a alguien y me tiemblan las patas.', 'Lo primero que me gustó fue su risa. Se ríe con todo el cuerpo.', 'Guarda los envoltorios de los bombones en una cajita. Eso también me gustó.'], luego: '¡Dijo que sí! Me contestó con una nota escondida en la página 32. Me demoré tres días en encontrarla.' },
  amiga:    { n: 'Para una amiga que está triste', g: 'romance', m: 'calma', f: 'dulce', pide: ['Es para mi mejor amiga. Le rompieron el corazón y dice que no cree en nada.', 'No la quiero ver llorando. Necesita algo bonito, que le hable bajito.', 'Lleva una semana comiendo pan con pan. Algo rico no le vendría mal.'], luego: 'Mi amiga me llamó a medianoche solo para leerme un párrafo. Hace semanas que no la escuchaba así.' },
  casa:     { n: 'Una casa que todavía tiene eco', g: 'cozy', m: 'calma', f: 'ambiente', pide: ['Es para mi hermana, que se cambió de casa y todavía no conoce a nadie.', 'Dice que las piezas tienen eco. Quiero que ese lugar empiece a sentirse suyo.', 'Aún no llega la electricidad, así que en las tardes queda todo en penumbra.'], luego: 'Mi hermana puso el libro en la ventana. Una vecina lo reconoció y ahora toman té los jueves.' },
  horno:    { n: 'El club del horno', g: 'cozy', m: 'calma', f: 'dulce', pide: ['Es para el club de repostería de mi tía. Son cuatro señoras y un gato.', 'Se juntan los domingos a no hacer nada con mucho cuidado.', 'Lo que traigas se lo van a comer. Aunque sea un adorno.'], luego: 'El club leyó un capítulo por cada bandeja. El gato engordó dos kilos y pidió la segunda parte.' },
  viajera:  { n: 'Una maleta sin espacio', g: 'ebook', m: 'vertigo', f: 'llevar', pide: ['Es para mi prima. Se va tres meses con una mochila chiquita.', 'Quería llevarse nueve libros. Le caben cero, pero sí lleva su e-reader.', 'Son doce horas de bus y se le caen las cosas. Necesita algo que no pueda soltar.'], luego: 'Mi prima se pasó de paradero dos veces por seguir leyendo. Dice que conoció un pueblo precioso.' },
  sobrino:  { n: 'El detective de la familia', g: 'misterio', m: 'vertigo', f: 'papel', pide: ['Es para mi sobrino. Ayer interrogó al refrigerador durante media hora.', 'Se aburre rápido, así que tiene que atraparlo desde la primera página.', 'Escribe todo lo que ve en una libreta. Yo aparezco como “sospechoso”.'], luego: 'Mi sobrino resolvió el libro antes del final. Después resolvió quién rompía los floreros. Era él.' },
  insomnio: { n: 'El vecino que no duerme', g: 'misterio', m: 'vertigo', f: 'caliente', pide: ['Es para mi vecino. Se pasa las noches despierto mirando el techo.', 'Si igual no va a dormir, que por lo menos se quede en vela por algo bueno.', 'A las tres de la mañana siempre escucho su hervidor.'], luego: 'Mi vecino sigue sin dormir, pero ahora golpea la muralla para contarme quién es el culpable.' },
  dragones: { n: 'La espada de cartón', g: 'romantasy', m: 'vertigo', f: 'marcar', pide: ['Es para mi hermana mayor. Todavía guarda su espada de cartón debajo de la cama.', 'Lee como si la persiguieran. Se salta el almuerzo y hasta la comida.', 'Eso sí, usa cualquier cosa para saber dónde quedó. Ayer fue una tostada.'], luego: 'Mi hermana terminó el libro y sacó la espada. Me nombró caballero en la cocina.' },
  mar:      { n: 'Noches en el bote', g: 'romantasy', m: 'viaje', f: 'ambiente', pide: ['Es para mi papá, que es pescador y pasa las noches en el bote.', 'Me contaba de islas que no salen en ningún mapa. Quiero devolverle una.', 'Allá afuera está oscurísimo. Él dice que así se imagina mejor.'], luego: 'Mi papá le puso al bote el nombre de la protagonista. Dice que ahora pesca mejor.' },
  teatro:   { n: 'Función de medianoche', g: 'gotico', m: 'vertigo', f: 'ambiente', pide: ['Es para mi grupo de teatro. Buscamos nuestra próxima obra.', 'El escenario es una casona que cruje. Queremos que nadie se atreva a salir al baño.', 'Ensayamos sin luces. El director dice que es por estilo, pero no pagó la cuenta.'], luego: 'Estrenamos anoche. Se desmayó una persona del público y pidió entradas para el sábado.' },
  poeta:    { n: 'El poeta de la plaza', g: 'gotico', m: 'pensar', f: 'papel', pide: ['Es para el poeta que se sienta en la plaza. Siempre viste de negro, hasta en verano.', 'Le gustan las historias antiguas, con niebla y preguntas sin respuesta.', 'Lleva meses con el cuaderno en blanco. A ver si algo lo despierta.'], luego: 'El poeta escribió por fin. Son doce páginas sobre una ventana. Me las leyó todas.' },
  abuela:   { n: 'Los sábados de mi abuela', g: 'historica', m: 'viaje', f: 'caliente', pide: ['Es para mi abuela. Cuando era joven, los sábados se ponía guantes para ir a bailar.', 'Ya no puede salir muy lejos, así que el paseo tendría que llegar a su sillón.', 'A las cinco en punto pone la tetera. A esa hora no recibe ni al cartero.'], luego: 'Mi abuela leyó el libro en voz alta, con acento y todo. Después sacó sus zapatos de baile.' },
  profe:    { n: 'La última clase', g: 'historica', m: 'pensar', f: 'papel', pide: ['Es para mi profesora. El viernes da su última clase.', 'Nos enseñó que todas las épocas se parecen un poco a la nuestra. Todavía lo pienso.', 'Corregía con tres colores y dibujitos. Guardo todas mis pruebas.'], luego: 'Mi profesora llenó el libro de notas en los márgenes y me lo prestó. Al final decía: “Muy bien. Sigue así”.' },
  novios:   { n: 'Cincuenta años peleando', g: 'romcom', m: 'reir', f: 'dulce', pide: ['Es para mis abuelos. Llevan cincuenta años discutiendo por la temperatura de la sopa.', 'Se casaron por una apuesta. Los dos dicen que la ganaron.', 'Esconden galletas y las buscan de noche. Los dos saben dónde están.'], luego: 'Mis abuelos leyeron el libro a medias: ella las páginas pares, él las impares. Discutieron por el final. Están felices.' },
  mudanza:  { n: 'La vecina del 4B', g: 'romcom', m: 'reir', f: 'marcar', pide: ['Es para mi vecina. Nos conocimos porque se le inundó el baño encima del mío.', 'Me pidió perdón con un queque y el queque se le cayó. Quiero seguir conociéndola.', 'Lee en el ascensor y siempre pierde la página cuando llega a su piso.'], luego: 'La vecina bajó a devolverme el libro. Lleva cuatro horas aquí. Ahora sí que se inundó la cocina.' },
  dragon:   { n: 'El guardián del faro', g: 'fantasia', m: 'viaje', f: 'papel', pide: ['Es para mi tío, que cuida un faro. Hace años que no ve a nadie.', 'Dice que ya se sabe este mundo de memoria. Que le presenten otro.', 'Anota cada barco que pasa. Llena un cuaderno al mes.'], luego: 'Mi tío dibujó el mapa del libro en la pared del faro. Dice que ahora pasan barcos que no existen, y también los anota.' },
  familia:  { n: 'Lo que cuenta mi familia', g: 'fantasia', m: 'pensar', f: 'caliente', pide: ['Es para mi mamá. En mi familia hay un tío que salió volando y nadie lo discute.', 'Le gusta lo raro que se cuenta como si fuera normal, y quedarse días dándole vueltas.', 'Conversa mejor cuando está el agua hirviendo.'], luego: 'Mi mamá leyó el libro y dijo: “Qué realista”. Después me contó lo del tío. Parece que volvió.' }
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
  ebook:     { n: 'Patito conectado', d: 'Conoce a los 14 clientes', va: (L, S) => [Object.values(S.clientes).filter(k => k.n).length, 14] },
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
