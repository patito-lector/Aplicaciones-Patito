// Más voces para la tiendita: así ni las pistas ni los diálogos se repiten tan seguido.
// Todo lo de aquí se suma a lo que ya está en datos.js.

// Otras formas de decir las tres pistas de cada cita (por sku). Cada pista va separada por ; y sus versiones por |
// Cada vez que un libro vuelve a la tiendita, trae otra combinación.
const MAS = {
  4065: 'Un romance de los que dan ternura|Amor suave, sin sobresaltos;Se lee en viñetas|La historia va dibujada;La crítica lo llenó de elogios|Todo el mundo habló bien de él',
  3877: 'Chico x chico, liviano y lindo|Un BL para sentirse bien;Te sorprenderás sonriendo sola|Romance con humor;Trae dos libros en vez de uno|La historia sigue en un segundo tomo, y viene incluido',
  2742: 'Ella es un sol y él, una nube|Uno gruñe, la otra brilla;De rivales a enamorados|Compiten primero, suspiran después;Navidad donde todos se conocen|Nieve, luces y un pueblito',
  2632: 'Deporte y romance, en versión liviana|Amor con camiseta de equipo;Se gustan al primer segundo|Flechazo instantáneo;Un deportista bronceado y muy famoso|Él es demasiado guapo para el bien de ella',
  2460: 'Se enamora de su jefe|Amor en horario de oficina;Fingen ser pareja|Un pololeo de mentira;Chico x chico: uno gruñón y otro luminoso|BL donde se odian antes de quererse',
  2453: 'Primero amigos, después algo más|La amistad se les fue de las manos;Los dos traen el corazón trizado|Dos personas que se están reparando;Aprender a vivir después de una pérdida|Un duelo, y lo que viene luego',
  2001: 'Amor en tiempos de carruajes|Romance de otra época;Se casan porque conviene|Primero el matrimonio, después el amor;Para fans de Bridgerton|Bailes y miradas al estilo Bridgerton',
  2004: 'Amor de verano a la italiana|Sol, Italia y un romance;Para un domingo en pijama|Relaja como una película de domingo;Empezar de nuevo entre telas bonitas|Una vida nueva, cosida a mano',
  1998: 'Risas y romance en la ciudad|Una comedia de amor;Verano inolvidable en Nueva York|Noches cálidas entre rascacielos;Él está fuera de su alcance, o eso cree|Un hombre que parece imposible',
  1933: 'Dos épocas y una misma historia|Lo que pasó antes explica lo de ahora;Mitad histórico, mitad actual|Amores de ayer y de hoy;Nadie termina siendo quien era|Una transformación de principio a fin',
  3880: 'Romance sin apuro|Una historia de amor liviana;Lecciones de vida entre estantes|Todo pasa en una librería;“Habitar el tiempo en lugar de perseguirlo”|Un lugar que termina siendo hogar',
  4073: 'Leyendas de Asia|Mitos del otro lado del mundo;Hay dragones y hay hechizos|Escamas, fuego y magia;“Nunca me disculparé por ser el monstruo”|Ella no pide perdón por lo que es',
  3914: 'La Bella y la Bestia, más oscura|Una bestia, un castillo y chispas;Un amor que no debería ser|Atmósfera gótica y prohibida;Él no es bueno, pero la cuida|“Te comeré el corazón y tú el mío”',
  3902: 'Una torre, una trenza y magia oscura|El cuento de Rapunzel, sin final asegurado;La heroína no puede ver|Ella lucha a ciegas;Las sombras cayeron sobre el reino|Su destino quedó sellado por la oscuridad',
  3899: 'Una Blancanieves que da miedo|Espejo y manzana, en versión romantasy;“Dime, espejo de cristal…”|El espejo responde algo distinto;Los hombres débiles le temen|Una reina con carácter',
  2534: 'Compiten en un torneo mágico|Pruebas mortales entre faes;Fingen un compromiso en la corte|Una pareja falsa y muchas alas;Enemigos, magia y un matrimonio conveniente|Se odian con hechizos',
  2525: 'Bosque, elfos y hechizos|Orejas puntiagudas y magia;Se detestan. Por ahora|De enemigos a otra cosa;Una posada, dos personas, una cama|“Las sombras nacieron como niños”',
  2511: 'Magia para reírse y abrigarse|Fantasía romántica con mantita y chistes;Un enigma con hechizos|Hay algo que resolver, y magia para hacerlo;Asesinos guapos que besan bien|El peligro es atractivo, y ella lo sabe',
  2540: 'Una maldición muy antigua|Misticismo y hechizos;Al atardecer, él se vuelve sombra|Un joven rey que desaparece con el sol;Una diosa castigó a los reinos|Los primogénitos pagan la rebelión',
  1968: 'Leyendas del norte|Mitos vikingos;Gigantes que no eran cuento|Decían que los dioses eran un mito;Se enamoran lento y no deberían|Un amor prohibido que se toma su tiempo',
  1977: 'Leyendas celtas|Mitos de tierras verdes y niebla;El beso se hace esperar|Arde de a poquito;“Jamás he deseado tanto quemarme”|Un amor que incendia',
  2629: 'Mundos nuevos a bordo de una nave|Aventura entre estrellas;Siete extraños que deben confiar|Una tripulación que no se conoce;Son los más buscados de la galaxia|El universo entero los persigue',
  3971: 'Suspenso que juega con tu mente|No creas nada de lo que lees;Una casa enorme y poco amable|Demasiadas habitaciones;“Mi puerta solo se cierra por fuera”|Un cerrojo en el lado equivocado',
  3968: 'Ritmo rápido y mente retorcida|Un thriller sin frenos;Hay un cuarto que no aparece en los planos|Alguien escondió una habitación;Gente que no vuelve|Faltan personas, sobran preguntas',
  3962: 'Aquí nadie es buena persona|Todos mienten y todos esconden;Un capítulo más, y otro, y otro|Thriller adictivo;No verás venir el giro|Cuando creas entenderlo, cambia todo',
  3959: 'Un crimen entre montañas suizas|Algo pasó en Suiza;Tensión que se te mete en la cabeza|Suspenso de los silenciosos;Nadie es lo que parece|Desconfía de la gente amable',
  3955: 'Rejas, guardias y secretos|Una cárcel de la que nadie sale;Regla uno: no acercarse a los reclusos|Hay normas que no se rompen;Ella ya rompió la norma|Guarda un secreto entre rejas',
  2642: 'Suspenso con sentido del humor|Un crimen que saca sonrisas;Se lee fácil y rápido|Liviano, para una tarde;Guiños a cierto barco famoso|Huele a iceberg',
  2537: 'Un internado con cien años de secretos|Pasillos viejos y alumnas que callan;Hay brujería en los dormitorios|Oscuro, de los que incomodan;Chica x chica, y con peligro|Se gustan, y eso las pone en riesgo',
  3965: 'Un pueblito donde todos se saludan|Vecinos amables y hojas secas;Huele a calabaza y galletitas|Otoño con café y caramelo;Pide sofá y mantita|Para leer bien acurrucada',
  3883: 'Un misterio amable y divertido|Enigma sencillo, sin sangre ni sustos;Con aire a Agatha Christie|Un caso a la antigua;El detective tiene bigotes y cola|Un gato ayuda con las pistas',
  2479: 'Cortito, navideño y con misterio|Un enigma que cabe en una tarde;La detective hornea|Harina en las manos y sospechosos en la mesa;Trae recetas para probar en casa|Se lee y se cocina',
  2475: 'Misterio con café del bueno|Un caso entre tazas calentitas;La Navidad corre peligro|Se puede arruinar la fiesta;Bajo la nieve hay una sorpresa fea|Alguien encontró algo al palear',
  1923: 'Días tranquilos en el campo|Cottagecore, con vestidos de algodón;Pan que sale del horno|Olor a masa y a madera;Una familia muy unida|Volver a casa, pero en libro',
  2686: 'Romance liviano y calentito|Amor con luces de Navidad;Ella x ella, bajo el muérdago|Dos chicas y un diciembre;Dicen que son pareja, y no es cierto|Una novia de mentira para las fiestas',
  2736: 'Miedo para leer en familia|Asusta a chicos y grandes;Un cuento luminoso por fuera|Un cuento de hadas que esconde algo;En una tarde lo terminas|Ilustrado y rápido de leer',
  2505: 'Colmillos y noches eternas|Alguien aquí no envejece;Oscuridad con un amor prohibido|Fantasía de tonos negros;“Serás mi verdugo”|Se aman como quien se castiga',
  1995: 'Un clásico entre sombras|Gótico de los de siempre;Una casa que oculta algo|Un hombre misterioso y su mansión;Miradas largas en la época victoriana|Melancolía y amor a fuego lento',
  1989: 'El País de las Maravillas, en pesadilla|Una Alicia muy distinta;Terror elegante|Gótico que eriza la piel;Uniformes, bibliotecas y secretos|Romance y misterio entre libros viejos',
  2440: 'Un clásico que dio origen al miedo|Terror de otro siglo;Todo es lúgubre, hasta el clima|Tormentas y laboratorios;“Si no puedo inspirar amor…”|Una criatura que solo quería cariño',
  3594: 'Un clásico que escandalizó|Gótico y polémico desde que salió;Un amor que se vuelve venganza|Obsesión por generaciones;“Puedes besarme y llorar”|Se destruyen porque se aman',
  3920: 'La Barcelona de la Edad Media|Piedra, mar y siglos atrás;Justicia, traición y amor|Los de arriba contra los de abajo;Son dos tomos bien contundentes|Trae para leer un buen rato: 2 libros',
  3893: 'Cuando el cine era en blanco y negro|Estrellas del Hollywood de antes;Pasó de verdad|Inspirado en una vida real;La fama y el amor no cabían juntos|Una estrella que lo arriesgó todo',
  3890: 'Mensajes que llegan volando|Aves con cartas en las patas;Los eligen para algo que nadie puede saber|Una misión en secreto;Un amor en medio de la historia|Inspirada en hechos reales',
  2639: 'La posguerra en Alemania|Un país que se levanta;Cuatro familias, cuatro formas de empezar|Lo perdieron todo y siguen;Sientes que vives en esa casa|La vida cotidiana de otra época',
  2007: 'Berlín, años veinte|Una década dorada, con sombreros;Mujeres que no piden permiso|Ellas quieren cambiarlo todo;Para fans de Las chicas del cable|Amigas, trabajo y libertad',
  1992: 'La danza como salida|Bailar para no rendirse;Emociona e inspira|De otro tiempo, y sobrecogedor;Ser perfecta tiene un costo|Lo que pasa cuando nada es suficiente',
  1974: 'Fiestas junto al mar en 1920|Los años veinte con vista al Mediterráneo;Pasta, sol y buenos modales|Se te va a antojar comida italiana;Un hotel donde todos quieren alojar|La riviera de los elegantes',
  1944: 'Vestidos y desfiles de hace un siglo|Alta costura de otra época;París, pero en 1920|Un París de sombreros y bulevares;Nadie es del todo bueno ni malo|Personajes con muchas capas',
  550: 'Telones, voces y camerinos|Detrás del escenario de la ópera;Ocurrió de verdad|Basado en hechos reales;Una mujer que se hace escuchar|Ellas llevan la batuta',
  2457: 'Chico x chico, dulce y para reírse|BL tierno y chistoso;Fingen ser pareja entre pasteles|Un pololeo falso que huele a horno;Uno tiene plata y el otro no|Vienen de mundos distintos',
  1986: 'Risas con corsé|Una comedia de otra época;Panorama perfecto de domingo|Se ve como película, pero se lee;Malentendidos en pleno baile|Para quien disfrutó Bridgerton',
  1908: 'Ella x ella, con humor|Dos chicas y muchas risas;Algo raro pasa, pero no da miedo|Una pizca paranormal;La protagonista ya pasó los 30|Amor cuando ya pagas cuentas',
  2514: 'Lo imposible contado con naturalidad|Magia con acento sudamericano;Una familia que hereda una maldición|El destino se pasa de padres a hijos;Para quien quiere a García Márquez|Tiene aires de Isabel Allende',
  2495: 'Pirámides, dioses y arena|Un mundo que recuerda a los faraones;Una épica con algo de horror|Batallas y magia antigua;Para fans de Juego de Tronos|Poder, traición y desierto',
  2635: 'Un futuro que salió mal|Distopía con tecnología;Los androides de un lado, los humanos del otro|¿Quién es más humano?;Un gruñón y un rayo de sol, en el futuro|Se acercan de a poco, entre máquinas',
  1983: 'Se enamoran entre luces de Navidad|Un diciembre romántico;De mejores amigos a algo más|Se conocen desde siempre;Le gusta desde que eran chicos|Un amor guardado por años',
  2626: 'Chico x chico, puro cariño|BL para abrazar;Fingen salir juntos|Un poco de drama y un poco de picardía;Para fans de Heartstopper|Tiene la dulzura de Heartstopper',
  2531: 'Un cuento de hadas vuelto a contar|Érase otra vez;Alguien lo vio venir en una profecía|Magia y destinos escritos;“Cuando estoy contento, retumbo como un tambor”|Un corazón que se roba una sola vez',
  2498: 'Una escuela para quienes rompen reglas|Donde van los que pierden el control;Se llevan pésimo, y se miran mucho|Rivales con poderes;Ella no puede irse de ahí|Pasillos oscuros y poderes desiguales'
};

// Más citas reales de la tienda. Van al final, como siempre, para no mover las partidas guardadas.
LIBROS.push(
  { sku: 3911, n: "Romance Paranormal BL", c: "Paranormal BL", g: 'romance', m: ["llorar"], p: ["Romance chico x chico", "Un toque paranormal", "Emociones a flor de piel"], u: 'romance-paranormal-bl' },
  { sku: 2746, n: "Romance Forced Proximity", c: "Forced Proximity", g: 'romance', m: ["vertigo"], p: ["Enemies to lovers", "No pueden alejarse el uno del otro", "Un amor como una ventisca"], u: 'romance-forced-proximity' },
  { sku: 2450, n: "Romance Retelling LGBTQ+", c: "Retelling LGBTQ+", g: 'romance', m: ["calma", "pensar"], p: ["Romance LGBTQ+", "De rivales a amigos, y de amigos a amantes", "Se siente como un lugar seguro"], u: 'romance-retelling-lgbtq' },
  { sku: 2433, n: "Romance Controversial Clásico", c: "Clásico Controversial", g: 'romance', m: ["pensar"], p: ["Un clásico del romance", "Escrito con ironía", "Causó escándalo en Francia"], u: 'romance-controversial-clasico' },
  { sku: 3917, n: "Romantasy Magia Oscura y Maldiciones", c: "Magia Oscura", g: 'romantasy', m: ["vertigo", "viaje"], p: ["Leyendas de Avalon", "Magia oscura", "Hay tres magias a las que temer"], u: 'romantasy-magia-oscura-y-maldiciones' },
  { sku: 3908, n: "Romantasy Vikingos Sexys", c: "Vikingos", g: 'romantasy', m: ["viaje"], p: ["Vikingos muy atractivos", "Enemies to lovers y slow burn", "“En realidad, somos lobos”"], u: 'romantasy-vikingos-sexys' },
  { sku: 3905, n: "Romantasy Misterio", c: "Romantasy Misterio", g: 'romantasy', m: ["pensar", "vertigo"], p: ["Magia que juega con tu mente", "Personajes moralmente grises", "Se siente bien estar cerca del abismo"], u: 'romantasy-misterio' },
  { sku: 2623, n: "Romantasy Tres Rebeldes", c: "Tres Rebeldes", g: 'romantasy', m: ["vertigo", "pensar"], p: ["Tres rebeldes", "Un romance prohibido", "“Todo lo bueno viene de los Dioses”"], u: 'romantasy-tres-rebeldes' },
  { sku: 2521, n: "Romantasy Cuento de Hadas", c: "Cuento de Hadas", g: 'romantasy', m: ["viaje", "calma"], p: ["Atmósfera de cuento de hadas", "Enemies to lovers", "Malas decisiones por un corazón roto"], u: 'romantasy-cuento-de-hadas' },
  { sku: 2508, n: "Romantasy Retelling Distópico", c: "Retelling Distópico", g: 'romantasy', m: ["pensar"], p: ["Un cuento clásico con romance, en el futuro", "Mundo distópico", "También empieza con “Érase una vez”"], u: 'romantasy-retelling-distopico' },
  { sku: 1953, n: "Romantasy Medieval Slow Burn", c: "Medieval Slow Burn", g: 'romantasy', m: ["vertigo"], p: ["Fantasía medieval, a fuego lento", "La criaron para ser un arma", "Un príncipe misterioso"], u: 'romantasy-slow-burn-y-poderes-sobrenaturales' },
  { sku: 1950, n: "Romantasy Monster x Hunter", c: "Monster x Hunter", g: 'romantasy', m: ["vertigo", "pensar"], p: ["Ella es un monstruo y él los caza", "Romance peligroso", "Los monstruos existen"], u: 'romantasy-enemies-to-lovers' },
  { sku: 1926, n: "Libro Vintage Francés", c: "Vintage Francés", g: 'historica', m: ["viaje", "llorar"], p: ["Romanticismo francés", "Tres historias en un libro", "Amores imposibles de otro siglo"], u: 'ficcion-historica-libro-vintage-5' },
  { sku: 1917, n: "Libro Vintage Drama Romántico", c: "Vintage Hollywood", g: 'historica', m: ["llorar"], p: ["Drama en el Hollywood antiguo", "Cartas y autos clásicos", "Fue una película muy popular en su época"], u: 'ficcion-historica-libro-vintage-2' },
  { sku: 1914, n: "Libro Vintage Reyes Crueles", c: "Vintage Reyes Crueles", g: 'historica', m: ["vertigo", "pensar"], p: ["Reyes medievales muy crueles", "Traiciones y muertes misteriosas", "Inspiró a Game of Thrones"], u: 'ficcion-historica-libro-vintage' },
  { sku: 2013, n: "En Inglés Amistad Perruna", c: "Amistad Perruna", g: 'cozy', m: ["calma", "reir"], p: ["Una amistad perruna, acogedora", "Contado a través de ojos caninos", "Inspiró una película"], u: 'en-ingles-amistad-perruna' }
);
Object.assign(MAS, {
  3911: 'Un BL con lágrimas incluidas|Dos chicos y un amor intenso;Algo de otro mundo los rodea|Romance con un poquito de misterio sobrenatural;Prepara los pañuelos|Lágrimas en los ojos, y de las buenas',
  2746: 'Se odian, y se nota|Enemigos que se miran demasiado;Obligados a convivir|Encerrados bajo el mismo techo;Un corazón puro como la nieve|Frío afuera, tormenta adentro',
  2450: 'Protagonistas bisexual, lesbiana y trans|Una historia conocida, contada en versión LGBTQ+;Rivales primero, amores después|Pasan por todas: rivales, amigos, amantes;Un refugio hecho libro|Abraza a quien lo lee',
  2433: 'Romance clásico, de biblioteca|Una novela de amor con muchos años;Ironía fina en cada página|Sutil y con filo;En Francia no se hablaba de otra cosa|Se publicó y ardió Francia',
  3917: 'Magia, amor y la niebla de Avalon|Un mundo artúrico, con maldiciones;Hechizos que no conviene decir en voz alta|Maldiciones de las serias;Dioses furiosos y venenos|Las maldiciones nacen de la ira de los dioses',
  3908: 'Barcos, hachas y mucho músculo|Guerreros del norte, y guapos;Se odian, se acercan, se demoran|Obligados a estar cerca;Las creen corderos, y se equivocan|No son corderos: muerden',
  3905: 'No sabrás qué es real, y hay magia|Un misterio con hechizos;Nadie es del todo bueno|Todos esconden algo, y todos gustan;“Nunca estar cerca del abismo se sintió tan bien”|Peligroso y tentador',
  2623: 'Uno para reinar, otro para morir y ella para cambiarlo todo|Tres jóvenes contra su destino;Un amor que nadie permite|Quererse está prohibido;“Todo lo malo viene de los hombres”|Dioses arriba, rebeldes abajo',
  2521: 'Parece un cuento de hadas, con más besos|Encantamientos y vestidos largos;De enemigos a enamorados|Se caen mal con mucha elegancia;Para quien ha elegido mal por amor|Un corazón roto y un trato dudoso',
  2508: 'Un cuento de siempre, con amor y tecnología|Princesas del futuro;El mañana no salió muy bien|Ciencia ficción con corona;“Incluso en el futuro…”|Érase una vez, dentro de muchos años',
  1953: 'Castillos, poderes y un beso que tarda|Romance medieval con dones sobrenaturales;Su don es matar|Le enseñaron a pelear, no a querer;Un príncipe que no cuenta todo|Él guarda secretos bajo la corona',
  1950: 'Monstruo ella, cazador él|Debería cazarla, y no puede;Se gustan y se pueden matar|Enemigos por naturaleza;Descubre que ella es uno de ellos|“Los de verdad se parecen a ti y a mí”',
  1926: 'Novelas francesas de antes|Un vintage con aire a París antiguo;Vienen tres novelas cortas|Un libro, tres amores;Pasiones que no pueden ser|Exótico, intenso y de otro siglo',
  1917: 'Un vintage con glamour de cine|Lágrimas en el Hollywood de ayer;Trajes elegantes y cartas de amor|Hospitales antiguos y autos preciosos;La llevaron al cine y fue un éxito|Tus abuelos quizás la vieron',
  1914: 'Coronas medievales con sangre|Un vintage de reyes sin piedad;Nadie está a salvo en la corte|Traición detrás de cada cortina;De aquí salió la idea de Game of Thrones|El abuelo de Juego de Tronos',
  2013: 'Un perrito y su gente|Ternura con cuatro patas;El narrador mueve la cola|El mundo visto por un perro;La llevaron al cine|Hay una película basada en él'
});
LIBROS.push(
  { sku: 4104, n: "Romantasy de Misterio y Thriller", c: "Misterio y Magia", g: 'romantasy', m: ["vertigo", "pensar"], p: ["Fantasía, romance y thriller", "Un misterio oscuro y sinuoso", "Nada es lo que parece"], u: 'romantasy-de-misterio-y-thriller' },
  { sku: 4097, n: "Romantasy Acogedor con Gatos Alados", c: "Gatos Alados", g: 'romantasy', m: ["calma", "viaje"], p: ["Un pueblo pequeño estilo cottagecore", "Gatos alados y plantas parlantes", "Un amor tranquilo que florece de a poco"], u: 'romantasy-acogedor-con-gatos-alados' },
  { sku: 3896, n: "Romantasy Bruja x Maldición", c: "Bruja x Maldición", g: 'romantasy', m: ["vertigo", "llorar"], p: ["Brujas y magia paranormal", "Toda magia tiene un precio", "Dos mil años, y aún arde por ella"], u: 'romantasy-bruja-x-maldicion' },
  { sku: 3431, n: "Romance Forced Proximity", c: "Amor en la Nieve", g: 'romance', m: ["vertigo", "llorar"], p: ["De enemigos a enamorados", "No les queda otra que estar juntos", "Un corazón puro como la nieve"], u: 'romance-forced-proximity-58' },
  { sku: 2908, n: "Romantasy Oscuro de Rapunzel, 2 libros", c: "Rapunzel Oscura", g: 'romantasy', m: ["vertigo", "viaje"], p: ["Una reinterpretación oscura de Rapunzel", "Un romance que parece imposible con un fae", "Vienen 2 libros"], u: 'cita-a-ciegas-con-libro-romantasy-bilogia-completa' },
  { sku: 2502, n: "Romantasy Matrimonio Forzado", c: "Matrimonio Forzado", g: 'romantasy', m: ["vertigo"], p: ["Los casan, y nadie les preguntó", "Magia, secretos y aventura", "Mucha tensión romántica"], u: 'romantasy-matrimonio-forzado' },
  { sku: 2016, n: "Romance en Italia, 2 libros", c: "Italia en 2 libros", g: 'romance', m: ["calma", "viaje"], p: ["Un verano en Italia", "Como una película de domingo", "Nueva vida y telas preciosas"], u: 'romance-en-italia-2-libros' },
  { sku: 1956, n: "Romantasy Enemies to Lovers", c: "Él Cae Primero", g: 'romantasy', m: ["vertigo", "llorar"], p: ["Él cae primero", "Se odian, hasta que ya no", "Está acostumbrado a que lo odien"], u: 'romantasy-enemies-to-lovers-2' },
  { sku: 1941, n: "En Inglés, Historia Juvenil", c: "Juvenil en Inglés", g: 'cozy', m: ["calma", "pensar"], p: ["En inglés, con lenguaje sencillo", "Una historia real juvenil", "Abraza a tu yo adolescente"], u: 'libro-en-ingles-historia-juvenil' }
);
Object.assign(MAS, {
  4104: 'Un poco de todo, y todo da miedo|Magia y suspenso en el mismo libro;Lleno de villanos y peligros|Un secreto detrás de cada puerta;Desconfía hasta del narrador|Un mundo que engaña',
  4097: 'Todos se conocen, hasta las plantas|Vida de pueblo, con jardín;También hay unicornios y sirenas|Las mascotas aquí vuelan;Se quieren sin apuro|Un cariño constante y suave',
  3896: 'Hechiceros y cambiaformas|Con brujas de las serias;El precio de ella es su memoria|La magia aquí siempre cobra;Un amor de siglos|Alguien esperó dos mil años',
  3431: 'Rivales con chispas|Empiezan peleando;Encerrados los dos|Imposible evitarse;Un amor como una ventisca|Nieve afuera, fuego adentro',
  2908: 'Una flor hermosa en una torre tenebrosa|El cuento de la torre, pero de noche;Él es un fae|Se enamora de quien no debe;Una cita doble|Trae la historia completa',
  2502: 'Una boda a la fuerza|Dicen “acepto” con los dientes apretados;Es el primero de una bilogía|Todos esconden algo;De enemigos a esposos|Se miran como si fuera a explotar algo',
  2016: 'Sol, mar y acento italiano|Dan ganas de sacar pasaje;Perfecto para relajarse|Se lee como quien ve una película;Alguien empieza de cero|Entre costuras y telas lindas',
  1956: 'El enamorado es él, y no sabe qué hacer|Se le nota antes a él;De enemigos a enamorados|Magia y rivalidad;Se le hace un nudo en la garganta|Un corazón con armadura',
  1941: 'Para practicar el inglés|Se lee fácil, en inglés;Le pasó a alguien de verdad|Con pupitre y recreo;Para quien se sintió fuera de lugar|Un abrazo para quien fuiste a los quince',
  3858: 'Va directo al e-reader|Es digital y no pesa;Cuatro noches y un corazón en juego|Se conocen de noche;Alguien sueña demasiado|Un minuto de felicidad que dura la vida',
  3723: 'Se lee con el dedo, en pantalla|Es digital, como un abrazo sin peso;Niñez, montaña y vida sencilla|Una familia que se encuentra;Huele a pasto y pan tibio|El paraíso, pero con cabras',
  3713: 'Para tu e-reader|Es digital, aunque sus vestidos no;Primero el orgullo, después el corazón|Se detestan con muy buenos modales;También es una película preciosa|“Me ha hechizado en cuerpo y alma”',
  3705: 'Viaja en el e-reader|Se subraya en pantalla;Ideas propias y sin pedir permiso|Mujeres que escriben;Inteligente y muy personal|Te deja pensando en tu propio espacio',
  3701: 'Para llevar en el e-reader|Es digital y muy tierna;Sueños, flores y mucha imaginación|Mañana es un día sin errores;Cálida, nostálgica y reconfortante|Una amistad para toda la vida',
  3680: 'Se lee en pantalla|Es digital y no envejece;Un clásico elegante y oscuro|Victoriano y escalofriante;La vanidad pasa la cuenta|Ceder a la tentación sale caro',
  3676: 'Va en el e-reader|Es digital, digna de un palacio;¿Y si despertaras en la vida de otro?|Un cambio de lugar muy real;Las diferencias entre ricos y pobres|Nadie es lo que viste',
  3672: 'Se lee en pantalla|Vuela directo al e-reader;Magia en cada curva del camino|Un viaje con amigos rarísimos;Valentía, amistad y hogar|No hay lugar como la casa',
  3668: 'Se lee en pantalla|Es digital y algo inestable;Un laboratorio y malas ideas|Ciencia que debió quedarse quieta;Hay dos caras de una persona|Un misterio con mucho humo',
  3664: 'Para tu e-reader|Es digital, con ecos;Una cantante oye una voz|Alguien canta desde lo oscuro;Una obsesión con mucha música|Amor y sombras en francés',
  3660: 'Se lee en pantalla|Es digital, y muy intenso;Nadie se pone de acuerdo sobre este libro|Un amor que hace daño;Una pasión más fuerte que el tiempo|Viento, rencor y besos',
  3656: 'Para leer en el e-reader|Se lee en pantalla, sin pestañear;Nieve, calles y culpa rusa|Un clásico de los grandes;El culpable no puede con su secreto|¿Se puede justificar lo imperdonable?',
  3652: 'Para tu e-reader|Es digital y muy distinguida;Bailes, visitas y cahuines ingleses|Con guantes y sombreritos;De amigos a enamorados|Todos lo notan, menos ella',
  3648: 'Se lee en pantalla|Va en el e-reader, con la luz prendida;Un clásico victoriano de miedo|Algo antiguo despierta;Atmósfera oscura y lenta|Mejor no mirar atrás',
  3645: 'Se lee en pantalla|Es digital y tiene chispa;Ambiente lúgubre y misterioso|Un experimento que sale mal;Nadie le enseñó a ser querido|Un monstruo que da más pena que susto',
  3641: 'Va directo al e-reader|Es digital y no tiene mucho sentido;Todos ahí están un poco locos|Un mundo al revés;Preguntas raras, respuestas peores|Para dejar volar la imaginación',
  3623: 'Se lee en pantalla|Es digital, y no se refleja en espejos;Una visita que solo sale de noche|Luna llena y colmillos;Dos mujeres y un amor prohibido|Inquietante y melancólica'
});
LIBROS.forEach((l, i) => { l.id = i; const x = (MAS[l.sku] || '').split(';'); l.v = l.p.map((p, k) => [p, ...(x[k] || '').split('|').filter(Boolean)]); });

/* ---------- Lo que dicen los clientes ---------- */
const suma = (donde, mas) => { for (const k in mas) donde[k].pide.push(...mas[k]); };
suma(GENEROS, {
  romance: ['Quiero suspirar tan fuerte que me mire la gente en el metro.', 'Dame dos personas que se gusten y no se atrevan a decirlo.', 'Necesito una declaración de amor. Aunque sea ajena.', 'Que se tomen de la mano y yo grite contra la almohada.', 'Estoy en edad de ilusionarme. Tengo todas las edades.', 'Busco un amor de esos que se guardan en una caja de cartas.', 'Hoy quiero pensar solo en besos. Es un día serio.'],
  misterio: ['Quiero mirar raro a mi vecino después de leerlo.', 'Que haya un secreto, y que yo lo descubra tarde.', 'Ando con ganas de que me engañen, pero por escrito.', 'Necesito un culpable. Cualquiera, menos yo.', 'Quiero cerrar la puerta con llave en el capítulo cinco.', 'Busco una historia donde todos tengan algo que esconder.', 'Tráeme suspenso, y del que hace crujir el piso.'],
  romantasy: ['Quiero una espada en el cuello y un beso en la página siguiente.', 'Busco un príncipe de las sombras. Para leerlo, claro.', 'Que tenga hechizos, un reino en peligro y dos que se gustan.', 'Necesito alas, coronas y tensión en un pasillo oscuro.', 'Quiero enamorarme de alguien con poderes y mal carácter.', 'Dame una profecía y una pareja que no debería juntarse.', 'Me hace falta un romance donde alguien pueda lanzar rayos.'],
  cozy: ['Quiero un libro que me sirva un tecito él solo.', 'Busco una historia donde lo más grave sea que se quemó el queque.', 'Que haya vecinos amables y una tetera sonando.', 'Necesito sentir que alguien me tapó con una frazada.', 'Dame un pueblo chiquito, de esos con una sola panadería.', 'Quiero algo tierno y sin sobresaltos fuertes. O con uno chico.', 'Busco una lectura con calcetines gruesos.'],
  gotico: ['Quiero una casa con más pasadizos que ventanas.', 'Que haya un retrato que siga a la gente con la mirada.', 'Ando de negro por fuera. Me falta por dentro.', 'Dame un castillo, una tormenta y alguien muy pálido.', 'Busco belleza, pero de la que da escalofríos.', 'Quiero un amor que huela a rosas secas.', 'Necesito leer algo que apague las velas solo.'],
  historica: ['Quiero vivir algo que mi bisabuela pudo haber vivido.', 'Dame trenes a vapor, sombreros y noticias en el diario.', 'Busco una historia que pasó, o que casi pasó.', 'Me gusta cuando una novela me manda a mirar enciclopedias.', 'Quiero un siglo que no sea este. Este ya lo conozco.', 'Que tenga fechas, guerras lejanas y personas valientes.', 'Necesito oler el polvo de los archivos.'],
  romcom: ['Quiero vergüenza ajena, y de la romántica.', 'Que se caigan mal, se caigan encima y se caigan bien.', 'Busco un malentendido gigante que termine en boda.', 'Dame dos personas que se peleen por un taxi y después por la frazada.', 'Necesito una pareja con pésimas ideas y buenas intenciones.', 'Quiero que me duelan los cachetes y el corazón, en ese orden.', 'Una de amor, pero con chistes. Como mi vida, sin la parte de amor.'],
  fantasia: ['Quiero un libro que traiga un mapa en la primera página.', 'Busco criaturas, mundos raros y cero tareas domésticas.', 'Dame magia, naves o lo que sea, pero lejos de aquí.', 'Que alguien salve el mundo. El romance me da lo mismo.', 'Quiero palabras que no sepa pronunciar y ciudades que no existan.', 'Necesito cambiar de planeta un par de noches.', 'Busco una historia que rompa las leyes de la física con elegancia.'],
  ebook: ['Mi e-reader tiene más batería que yo.', 'Leo en la micro, con una pata en el fierro y otra en la pantalla.', 'Quiero agrandarle la letra sin que nadie se entere.', 'Leo bajo la frazada, con la luz de la pantalla.', 'Tengo 300 libros en el e-reader. Necesito uno más.', 'Me mudo seguido, y las cajas de libros pesan.', 'Que me llegue al e-reader. Mi repisa ya se dobló.']
});
suma(ANIMOS, {
  llorar: ['Hoy me pinté los ojos con lápiz a prueba de agua, por algo será.', 'Necesito que me rompan el corazón con cuidado.', 'Si termino abrazando la almohada, cumplió.', 'Que duela un poquito. Lo justo.', 'Me hace falta una buena lloradita.', 'Quiero ese nudo en la garganta de los libros inolvidables.'],
  reir: ['Que me haga reír en lugares donde no se debe.', 'Me hace falta una carcajada con ruidito.', 'Ojalá tenga chistes, de los buenos o de los malos.', 'Vengo de un trámite. Necesito algo gracioso.', 'Si me río sola en la calle, mejor.', 'Nada muy serio: ya tengo mis cuentas.'],
  calma: ['Quiero leer lento, como quien toma sol.', 'Nada de carreras, por favor. Traigo la cabeza cansada.', 'Que después me deje dormir bien.', 'Busco un libro que respire hondo.', 'Algo que se lea en pantuflas.', 'Que me baje el volumen del día.'],
  vertigo: ['Quiero saltarme la comida por culpa de un capítulo.', 'Que cada capítulo termine en “no puede ser”.', 'Mañana no tengo nada que hacer, así que puede ser adictivo.', 'Necesito olvidarme del celular.', 'Que me tenga al borde de la silla. Traje una silla firme.', 'Que me obligue a decir “uno más y me duermo”.'],
  viaje: ['Tengo la maleta lista y ningún pasaje.', 'Quiero sentir otro clima, otro idioma y otra comida.', 'Que me saque de esta ciudad sin mover los pies.', 'Ando con ganas de mirar un paisaje que no conozco.', 'Que me den ganas de sacar pasaporte.', 'Necesito aire de otra parte.'],
  pensar: ['Que me haga preguntas que no sepa contestar.', 'Quiero conversarlo después con alguien, por horas.', 'Me gustan los que se quedan dando vueltas en la ducha.', 'Que me cambie de opinión en algo.', 'Busco frases para copiar en la pared.', 'Uno que me deje en silencio un rato.']
});
suma(FAMILIAS, {
  caliente: ['Mi tetera ya sabe a qué hora leo.', 'Tengo las manos heladas desde abril.', 'Entre capítulo y capítulo, pongo a hervir agua.', 'Leo soplando. No el libro, lo otro.'],
  frio: ['Dejo marcas redondas de agua en el velador.', 'Leo con bombilla. No sé explicarlo mejor.', 'Cuando leo me acaloro, y no hablo del romance.', 'Mi verano es un libro, una sombra y hielitos sonando.'],
  marcar: ['Uso boletas, hojas secas y una vez un calcetín para saber dónde voy.', 'Leo cuatro libros a la vez y en ninguno sé dónde quedé.', 'Le hago orejitas a las páginas y después les pido perdón.', 'Cerré el libro de golpe por un ruido. Todavía busco el párrafo.'],
  ambiente: ['Para mí, leer empieza cuando la casa huele rico.', 'Necesito una lucecita chica y silencio grande.', 'Mi rincón de lectura es casi una ceremonia.', 'Antes de abrir un libro ordeno, ventilo y apago la ampolleta.'],
  dulce: ['Escondo cosas ricas detrás de los libros.', 'Me porto bien tres capítulos y después me doy un premio.', 'Mi libro favorito tiene una manchita de manjar.', 'Leo con una mano, y con la otra busco en el bolsillo.'],
  papel: ['Tengo un lápiz para cada personaje.', 'Hago listas de los libros que leí, de los que leeré y de las listas.', 'Mis agendas terminan siendo sobre novelas.', 'Subrayo tanto que después no sé qué era lo importante.'],
  llevar: ['Leo en la fila del banco, en la plaza y en los semáforos.', 'Se me mojó un libro adentro de la mochila y no lo supero.', 'Donde voy yo, van mis libros. Y algo se les rompe siempre.', 'Ayer se me cayeron dos novelas en plena calle.'],
  tiempo: ['Llegué tarde a mi propio cumpleaños por terminar un capítulo.', 'Mi jefe dice que la colación dura una hora. Yo digo que un capítulo.', 'Me siento a leer de día y me levanto de noche.', 'Se me pasó la micro. Tres veces. Con el mismo libro.', 'En mi casa saben que “ya voy” significa mañana.'],
  compania: ['Cuando llega la parte triste, no tengo a quién apretar.', 'Leo mejor si hay algo blandito cerca.', 'Le converso al cojín, pero el cojín no opina.', 'Me gusta sentir que alguien lee conmigo, aunque no sepa leer.']
});
for (const k in PAPELES) PAPELES[k].pides = [PAPELES[k].pide];
const suPapel = { margarita: ['Algo con florcitas blancas y centro amarillo.'], cuadrille: ['A cuadritos, como la canasta de mi tía.'], cereza: ['Uno con frutitas rojas de a pares.'], tacita: ['Ese de las tazas, por favor.'], nubes: ['Hoy necesito colores en el cielo.'], patitos: ['El de los patitos con lentes.'], girasol: ['Algo amarillo y muy de campo.'], hongos: ['Ese con sombreritos rojos y pintitas.'], conchas: ['Uno que suene a ola si me lo acerco al oído.'], ventanas: ['Me gusta el que parece un barrio de noche.'], copos: ['Uno friíto, con copitos.'], estrellas: ['El de las estrellas, para pedir un deseo.'], kraft: ['No soy de mucho adorno: papel de estraza y listo.', 'Me gusta que el paquete parezca encomienda.'], rosa: ['Rosadito, si se puede. Combina conmigo.', 'Guardo todos los papeles con corazones. Todos.'], celeste: ['Algo celeste, como cielo despejado.', 'Ese papel con destellitos me tiene mal.'], amarillo: ['Hoy ando con ganas de amarillo.', 'Un papel con patitas, para que el libro llegue caminando.'], verde: ['Que parezca que el libro creció en un árbol.', 'Un papelito verde, con hojas. Me calma.'], frutilla: ['Quiero un papel que dé hambre. De frutillas.', 'Florcitas y frutillas, como mantel de picnic.'], lila: ['¿Queda del que tiene lunas?', 'Algo lila, para abrirlo de noche.'], lluvia: ['El de los paraguas, por si llueve.', 'Un papel para día nublado.'], terror: ['El de los fantasmitas, aunque no sea la fecha.', 'Algo morado y un poquito embrujado.'], navidad: ['Para mí siempre es Navidad. El papel, también.', 'El de los pinitos, si te queda.'], amor: ['El de las cartitas. Me hago la ilusión de que me escribieron.', 'Que venga sellado como una carta de amor.'], libro: ['El de los libritos: un libro envuelto en libros.', 'Uno con confeti, que hoy celebro.'] };
for (const k in suPapel) PAPELES[k].pides.push(...suPapel[k]);

// Saludos, lo que dicen al recibir una cita perfecta y dos cartas más por cliente
const VOCES = {
  fermin: { hola: ['Si alguien pregunta, no me has visto.', 'Seguí unas huellas hasta aquí. Eran las mías.', 'Buenas. ¿Esa puerta siempre rechina? Lo anoto.', 'Traigo bigote falso. ¿Se nota?', 'Mi olfato me trajo a esta tiendita. Y el letrero.'], bien: ['Caso resuelto. Y sin lupa.', 'Eres mejor detective que yo.'], cartas: ['El culpable era quien yo decía. Lo dije de los ocho, pero también de ese.', 'Interrogué al libro. Habló en el último capítulo.'] },
  olivia: { hola: ['Entré sin hacer ruido. ¿Te asusté? Qué bueno.', 'Afuera hay demasiado sol. Protesto.', 'Hoy ando dramática. O sea, normal.', 'Pasé por el tejado. Es más elegante.', 'Vengo a mirar, a suspirar y a llevarme algo.'], bien: ['Ronroneé. Que no salga de aquí.', 'Exquisito. Casi sonrío.'], cartas: ['Leí a la luz de la luna, porque se me cortó la luz. Igual fue muy poético.', 'El protagonista se parecía a mí: hermoso y difícil.'] },
  bruno: { hola: ['Hola. Limpié mis patas en la alfombrita, dos veces.', '¡Qué rico huele aquí! ¿Es papel o es queque?', 'Vengo despacito, para no botar nada.', 'Te traje miel. Bueno, traía.', 'Hoy lloré con un comercial. Ando sensible.'], bien: ['¿Puedo darte un abrazo? Suavecito.', 'Ya estoy llorando y no lo he abierto.'], cartas: ['Le puse nombre a cada personaje secundario que no tenía.', 'Lo terminé y lo abracé. Quedó un poco aplastado, pero contento.'] },
  lila: { hola: ['¡Corrí toda la cuadra! ¡No sé por qué!', '¡Ya terminé el otro! ¡Quiero otro! ¡Hola!', '¡Hoy vengo tranquila! ¡Muy tranquila!', '¡Me encanta ese libro! ¡Y ese! ¡Y no los conozco!', '¡Mis hermanos te mandan 23 saludos!'], bien: ['¡AAAAH! Perdón. ¡Gracias!', '¡Lo voy a abrir en la esquina! ¡No llego a la casa!'], cartas: ['¡Hice una teoría de 14 páginas y era TODO cierto! ¡Menos lo del caballo!', '¡Actuamos el capítulo final en el patio! ¡Yo fui el dragón, la reina y la puerta!'] },
  anselmo: { hola: ['Veo que ordenaron. Se agradece.', 'Me levanté temprano: eran las seis de la tarde.', 'En mis tiempos los libros pesaban más. Uno también.', 'Permítame sentarme. Vengo de volar a favor del viento, que cansa igual.', 'Traigo mis anteojos y mis segundos anteojos.'], bien: ['Excelente criterio, colega.', 'Uju. Digo, muy bien.'], cartas: ['Encontré una errata en la página 112. La perdoné.', 'Lo recomendé en la reunión de búhos. Hubo un aplauso, muy silencioso.'] },
  renata: { hola: ['¡Croac de los buenos días!', 'Vengo del estanque. Perdón por el charquito.', 'Tengo tres minutos o tres horas. Depende del libro.', 'Hoy medí el viento: hay buen clima para leer.', 'Salté dos cuadras sin parar. Récord.'], bien: ['¡Croac! Eso fue un sí.', '¡Este se viene conmigo a la nave!'], cartas: ['Leí colgada de una hoja. Aprendí física y a nadar de espalda.', 'Usé el libro de almohada y soñé el capítulo siguiente. Acerté.'] },
  tomas: { hola: ['Esto que traigo en el bolsillo ya era mío.', 'Vengo a comprar. Comprar, con monedas y todo.', '¿Botaron cajas? Es para un amigo mapache.', 'Me lavé las manos cuatro veces. Es costumbre.', 'Shhh. Pasé sin que me viera la señora de la esquina.'], bien: ['Te lo pagaría dos veces. No lo voy a hacer, pero podría.', 'Qué tesoro. Y legal.'], cartas: ['Leí hasta tan tarde que me encontré conmigo mismo saliendo.', 'Escondí el libro para que nadie me lo robara. No me acuerdo dónde.'] },
  clemente: { hola: ['Pasaba. Hace rato que voy pasando.', 'Buenas. Qué linda luz hay hoy.', 'No vine antes porque estaba en el agua.', 'Mmm. Aquí se está bien.', 'Traigo un pajarito en la cabeza. No molesta.'], bien: ['Mmm. Perfecto.', 'Sonreí. Fue por dentro.'], cartas: ['Llovió, y seguí leyendo. Después paró. También seguí.', 'Me preguntaron de qué trataba. Les dije: “De a poquito”.'] },
  maite: { hola: ['Hola. Hoy me atreví a entrar a la primera.', 'Perdón, ¿interrumpo? ¿No? Qué bueno.', 'Me aprendí de memoria lo que quería decir y se me olvidó.', 'Vine por la orilla de la vereda. Es más tranquila.', '¿Me puedo quedar un ratito aquí, mirando los lomos?'], bien: ['¿De verdad es para mí? Gracias.', 'Me puse roja. Es de contenta.'], cartas: ['Leí una frase tan linda que tuve que cerrar el libro y caminar un poco.', 'Hoy saludé yo primero a alguien. Creo que fue culpa del libro.'] },
  ignacio: { hola: ['¿Se puede bajar un poco el sol?', 'Hola. Hice la fila aunque no había fila.', 'Vine en micro, sentado al lado del aire.', 'Traje mi propia sombra: este gorro.', 'En mi tierra, a esta hora, también es de día. Seis meses.'], bien: ['Me resbalé de la emoción. Es lo normal.', 'Esto merece que lo guarde en la hielera.'], cartas: ['Lo leí dentro del refrigerador. Se me apagaba la luz en lo mejor.', 'Mi primo dice que los libros no abrigan. No ha leído este.'] },
  violeta: { hola: ['¡Hola! Conté hasta tres para entrar y me salté el dos.', 'Traigo lana en la cartera, por si hay que esperar.', 'Anoche soñé el final de un libro que no existe. ¡Era buenísimo!', 'Mi abuela te manda saludos y un gorrito para el teléfono.', '¡Beeeuenos días! Perdón. Lo tenía preparado.'], bien: ['¡Beeeellísimo!', 'Me río antes de abrirlo. Es un buen síntoma.'], cartas: ['Leí el diálogo en voz alta y contestó alguien del otro lado de la cerca.', 'Aprendí a decir que no. Practiqué con mi primo y ahora no me habla. Voy a practicar menos.'] },
  lautaro: { hola: ['No gruño. Es mi voz.', 'Vengo solo. No es una amenaza.', 'La gente cruzó la calle. Mejor: más vereda.', '¿Tienes algo rosado? Pregunto por preguntar.', 'Se me pegó una canción de amor. No digas nada.'], bien: ['Moví la cola. Lo negaré.', 'Está... bien. Está muy bien.'], cartas: ['El protagonista se disculpó bajo la lluvia. Tomé apuntes.', 'Lo leí tres veces. Para mi amigo.'] },
  carmen: { hola: ['No corran, que ya llegué.', 'Vine rápido hoy: apenas dos días.', 'Buenas, tesoro. ¿Todavía es jueves?', 'Traigo mi casa a cuestas y aun así se me quedaron los lentes.', 'Pasé a descansar. Y a llevarme un libro, ya que estoy.'], bien: ['Ay, qué amoroso. Tienes buena mano.', 'Esto lo leo de aquí a Navidad. De la otra.'], cartas: ['Me salté una página sin querer. Volví. Tres días de viaje, pero valió la pena.', 'Se lo leí a mis plantas. La suculenta pidió otro capítulo.'] },
  nina: { hola: ['¡Hola! ¡Mira, me creció una branquia nueva!', '¿Hoy hay dragones? Ayer no había.', '¡Vine nadando! Bueno, llovió y yo lo aproveché.', 'Tengo una pregunta. Tengo nueve preguntas.', '¡Cuidado, el piso es lava! Ya no. Pasa.'], bien: ['¡Es mi libro favorito y todavía no lo leo!', '¡Le voy a poner nombre!'], cartas: ['Escribí el final que yo quería y lo pegué al final. Ahora tiene dos.', 'Llevé el libro a la escuela y hoy somos seis caballeros y un pez.'] }
};
CLIENTES.forEach(c => { const v = VOCES[c.id]; c.holas = [c.hola, ...v.hola]; c.bien = v.bien; c.cartas.push(...v.cartas); });
// Cuando vuelven y se acuerdan de su última cita. % es el nombre de esa cita.
const VUELVE = ['¿Te acuerdas de “%”? Todavía hablo de ese libro.', 'Terminé “%” y quedé con hambre de más.', 'Presté “%” y no me lo devuelven. Buena señal, supongo.', 'Vengo de terminar “%”. Dame un segundo. Ya.', '“%” quedó en mi velador, en el lugar de honor.'];

const FRASES = {
  bien: ['¡Perfecto! ¿Cómo lo supiste?', '¡Me leíste la mente!', '¡Es la mejor cita a ciegas de mi vida!', 'Ni yo me habría elegido tan bien.', 'Creo que este libro me estaba esperando.', '¿Me conoces de antes? Porque esto es mucho.', 'Voy a cancelar mis planes de esta noche.', 'Lo quiero abrir y no lo quiero abrir. ¡Qué nervios!', 'No me hables, estoy emocionándome.'],
  medio: ['¡Qué linda sorpresa! Creo que nos llevaremos bien.', 'Me gusta. Tiene cara de buena compañía.', 'No era exacto, pero me dio curiosidad.', 'Bonito. Le voy a dar una noche entera.', 'Mmm, interesante. Me la juego.', 'Casi, casi. Igual se viene conmigo.'],
  mal: ['No es lo que imaginaba, pero le daré una oportunidad.', 'Mmm, qué distinto. A veces eso es bueno.', 'Bueno, de esto se tratan las citas a ciegas.', 'No nos conocemos, este libro y yo. Veremos.', 'Se lo mostraré a mi hermana, que tiene otros gustos.']
};
// Quien ya te conoce saluda por tu nombre
const SALUDOS = ['¡Hola, %! Me aprendí tu nombre de memoria.', '¡Buenas, %! Vengo por otra cita.', '¡%! Justo a quien quería ver.', '¡Llegué, %! ¿Me extrañaste?', 'Hola, %. Le conté a todo el mundo de tu tiendita.'];
// Por qué viene cada vecino la primera vez
const MOTIVOS = ['Primera visita. Hace meses que no termina un libro y lo echa de menos.', 'Primera visita. Quiere volver a leer hasta tarde, como antes.', 'Primera visita. Quiere que un libro le vuelva a acelerar el corazón.', 'Primera visita. Le cuesta elegir, así que prefiere una cita a ciegas.', 'Primera visita. Quiere sentir otra vez esas ganas de leer una página más.'];
const PATITO_DICE = {
  otra: ['¿A qué estante va este?', 'A ver esta. ¿A qué estante suena?', 'Mmm, esta me gusta. ¿Quién será?', 'Lee las pistas y dime: ¿dónde lo guardamos?', 'Otra citita sin estante. ¿La ayudamos?', 'Huele a libro nuevo. ¿De qué género?', '¿Y esta? Yo tengo una idea, pero no digo nada.'],
  listo: ['Todo ordenado y con olor a libro nuevo. ¿Abrimos?', 'Barrí, ordené y me peiné la pluma. ¡Estamos!', 'Ya hay alguien mirando por la vitrina. ¿Abrimos?', 'Cada libro en su casa. Falta dar vuelta el cartel.', 'Mira qué lindos se ven. Me los leería todos. ¿Abrimos?'],
  noche: ['¡Qué lindo día!', 'Me duelen las patitas, pero de contento.', 'Apagamos la luz grande y contamos monedas.', 'Un día más, y varios libros con casa nueva.', 'Hoy la tiendita sonó a risas. ¿Lo escuchaste?', 'Shhh. Los libros que quedan ya se durmieron.']
};
Object.assign(ENCARGOS, {
  astronauta: { n: 'La niña que mira el techo', g: 'romantasy', m: 'viaje', f: 'ambiente', pide: ['Es para mi hermana. Pegó estrellas en el techo y habla de reinos con príncipes.', 'Quiere irse lejos, a un lugar con magia, y volver enamorada.', 'Apaga todo y lee casi a oscuras, con una lucecita.'], luego: 'Mi hermana leyó hasta que se apagaron las estrellas del techo. Dice que ahora tiene un reino, y que me puede visitar los domingos.' },
  jubilado: { n: 'Don Hugo se jubiló', g: 'misterio', m: 'pensar', f: 'tiempo', pide: ['Es para mi papá, que se jubiló de relojero. Ahora no sabe qué hacer con las horas.', 'Le gusta sospechar, atar cabos y quedarse pensando en silencio.', 'Se sienta “un ratito” y se le va la tarde completa.'], luego: 'Mi papá resolvió el caso en una libreta. Ahora arregla relojes gratis y pregunta: “¿Dónde estaba usted a las nueve?”.' },
  camping: { n: 'Carpa para dos', g: 'romance', m: 'calma', f: 'llevar', pide: ['Nos vamos de campamento con mi amor, por primera vez.', 'Queremos leernos en voz alta algo tierno, sin sustos.', 'Va a ir en la mochila, entre la olla y los calcetines.'], luego: 'Llovió los tres días. No salimos de la carpa, terminamos el libro y nos comprometimos. Fue el mejor campamento.' },
  museo: { n: 'La guía del museo', g: 'historica', m: 'viaje', f: 'marcar', pide: ['Es para mi tía, que es guía en un museo.', 'Le encantan los lugares y los tiempos que ya no se pueden visitar.', 'Lee entre un grupo y otro, y siempre pierde dónde iba.'], luego: 'Mi tía agregó una parada en su recorrido: “Y aquí, señores, yo lloraría si fuera la protagonista”. Es la favorita de todos.' },
  halloween: { n: 'La casa de la colina', g: 'gotico', m: 'llorar', f: 'compania', pide: ['Compré una casa vieja en una colina. Cruje. Creo que está triste.', 'Quiero leerle algo oscuro y antiguo, de esos que hacen llorar.', 'De noche me gustaría tener algo que abrazar, por si acaso.'], luego: 'Le leí a la casa todas las noches. Ya no cruje: suspira. Y alguien me deja la luz del pasillo encendida.' },
  hospital: { n: 'La enfermera del turno largo', g: 'cozy', m: 'calma', f: 'caliente', pide: ['Es para una enfermera que nos cuidó mucho.', 'Trabaja de noche. Merece un pueblito tranquilo, donde nadie la llame.', 'Dice que su único lujo es algo humeante a las cinco de la mañana.'], luego: 'La enfermera dejó el libro en la sala de descanso. Ya va por el sexto turno, y todas firman la última página.' }
});

/* ---------- El rincón de lectura: café, té y chocolate ---------- */
const TAZA = {
  bebida: { cafe: { n: 'Café', c: '#5d3a26', pide: ['Un café, de los que despiertan hasta al protagonista.', 'Algo de grano recién molido, que se huela desde la vereda.', 'Un cafecito. Este capítulo se ve largo.'] },
    te: { n: 'Té', c: '#b8662a', pide: ['Un té. Las hojas para leer ya las tengo.', 'Me vendría bien una infusión, tranquilita.', 'Un tecito, como el de mi abuela.'] },
    choco: { n: 'Chocolate caliente', c: '#4a2618', pide: ['Algo con cacao, bien calentito.', 'Un chocolate caliente, que hoy me lo merezco.', 'Lo más parecido a un abrazo, pero con cacao.'] } },
  nivel: { media: { n: 'Hasta la mitad', v: .5, pide: ['Media tacita no más, que gesticulo mucho al leer.', 'Hasta la mitad: si se da vuelta, el libro sufre menos.'] },
    casi: { n: 'Casi llena', v: .74, pide: ['Casi llena, dejando un dedito para soplar.', 'Con un poquito de espacio arriba, para no quemarme.'] },
    llena: { n: 'Hasta arriba', v: .94, pide: ['Hasta arribita, sin miedo.', 'Llénala lo más que puedas. Son muchas páginas.'] } },
  leche: { sola: { n: 'Sin leche', pide: ['Sin leche, por favor.', 'Así solita, como viene.'] }, vaca: { n: 'Leche', c: '#fff6e6', pide: ['Con su chorrito de leche.', 'Con leche de la normal, la de siempre.'] },
    avena: { n: 'Leche de avena', c: '#efdcb8', pide: ['Con leche de cereal, de la que toman los caballos elegantes. Avena, eso.', 'La leche, que sea de avena.'] }, almendra: { n: 'Leche de almendra', c: '#f3e2cc', pide: ['Con leche, pero de la que crece en un árbol florido.', 'Un poco de leche de almendra, si tienes.'] } },
  dulce: [['Nada de azúcar: el amargo me lo aguanto.', 'Sin dulce. Para dulce, el romance.'], ['Una cucharadita, apenas para endulzar el día.', 'Una de azúcar y ni un granito más.'], ['Dos de azúcar. Una por cada protagonista.', 'Dos cucharaditas, que soy de gustos simples.'], ['Tres de azúcar. No me juzgues.', 'Bien dulce: tres, como los deseos.']],
  toque: { nada: { n: 'Nada más', pide: ['Y nada encima. Así está perfecto.', 'Sin adornos, que el libro ya tiene bastantes.'] }, canela: { n: 'Canela', pide: ['Con una nubecita de canela.', 'Y encima, ese polvito que huele a otoño.'] }, crema: { n: 'Crema', pide: ['Con un copete de crema, y que me quede bigote.', 'Arriba ponle una nube blanca. De crema.'] },
    malva: { n: 'Malvaviscos', pide: ['Con malvaviscos nadando.', 'Quiero almohaditas dulces flotando arriba.'] }, limon: { n: 'Limón', pide: ['Con una rodajita de limón.', 'Y algo ácido y amarillo, en el borde.'] }, menta: { n: 'Menta', pide: ['Con una hojita de menta, para refrescar las ideas.', 'Con esa hojita verde que huele a jardín.'] } }
};
const VAN = { cafe: ['nada', 'canela', 'crema'], te: ['nada', 'limon', 'menta', 'canela'], choco: ['malva', 'crema', 'canela', 'menta'] };
// Lo que cada cliente suele pedir. Se descubre atendiendo, y queda anotado en la libreta.
const SU_TAZA = { fermin: 'cafe', olivia: 'te', bruno: 'choco', lila: 'choco', anselmo: 'te', renata: 'te', tomas: 'cafe', clemente: 'te', maite: 'choco', ignacio: 'cafe', violeta: 'choco', lautaro: 'cafe', carmen: 'te', nina: 'choco' };
const RINCON = {
  queda: ['¿Y si lo empiezo aquí mismo? Ese rinconcito me está llamando.', 'No llego a la casa. ¿Puedo leer un poquito aquí?', 'Afuera hay ruido y aquí hay sillón. Me quedo.', 'Un capítulo y me voy. Dos. Me quedo a dos.'],
  siempre: ['Lo de siempre, para tomar.', 'Tú ya sabes qué tomo yo.'],
  bien: ['Esto es un abrazo con asa.', '¡Está tal como lo soñé! No me saquen de aquí.', 'Primer sorbo, primera página. Qué felicidad.', 'Me quedo a vivir en esta taza.'],
  medio: ['Rico. No es como lo pedí, pero rico.', 'Mmm, un giro inesperado. Me gusta.', 'Está calentito, y eso ya es mucho.'],
  mal: ['Qué... novedoso. Lo tomo despacito.', 'Esto es una taza a ciegas, ¿verdad?'],
  lee: ['Voy en la página 40 y ya desconfío de todos.', 'Shhh. Se van a besar. O a pelear. No sé.', '¡NO! Perdón. Es que en el libro... Perdón.', 'Llevo tres páginas sin pestañear.', '¿Alguien más escuchó suspirar? Ah, fui yo.', 'Este capítulo combina con mi taza.', 'No me esperen a cenar.', 'Me reí con ruido. Sigan, sigan.', 'Ya elegí a mi personaje favorito. Seguro que se muere.', 'Leí la última línea del capítulo y tuve que mirar por la ventana.']
};

const YA_SABES = ['Lo demás ya lo tienes anotado en tu libreta.', 'De regalito, tú ya me conoces.', '¿Y lo que siempre me encanta? Eso también.', 'Agrégale mi debilidad de siempre.', 'Lo otro no te lo digo: a ver si te acuerdas.'];
const LLEGA_ENCARGO = ['Hola. Vengo por algo un poco distinto.', 'Esta vez el libro no es para mí.', 'Traigo un encargo delicado. ¿Tienes un minuto?', 'Necesito tu ayuda con alguien especial.', 'Hoy vengo con una misión.', 'Vengo a pedirte un favor, y de los lindos.'];

/* ---------- La barra: bebida nueva, toques nuevos y el recetario secreto ---------- */
TAZA.bebida.blanca = { n: 'Leche tibia', c: '#fff1dc', pide: ['Una leche tibia, como en pijama.', 'Algo blanquito y calentito, sin cafeína.', 'Una lechecita tibia, que hoy duermo temprano.'] };
Object.assign(TAZA.toque, {
  frutilla: { n: 'Crema y frutilla', pide: ['Con una nube rosada y su frutilla.', 'Y arriba, crema con esa fruta roja de pintitas.'] },
  miel: { n: 'Miel', pide: ['Con eso dorado que hacen las abejas.', 'Con un hilito de miel.'] },
  lavanda: { n: 'Lavanda', pide: ['Con esas florcitas moradas que dan sueño.', 'Con una ramita de lavanda.'] },
  galleta: { n: 'Galletita', pide: ['Con una galletita asomada al borde.', 'Y algo crujiente para mojar.'] },
  caramelo: { n: 'Caramelo', pide: ['Con hilitos de caramelo.', 'Y encima, eso pegajoso que hacía mi abuela con azúcar.'] }
});
VAN.cafe.push('caramelo'); VAN.te.push('miel', 'lavanda'); VAN.choco.push('frutilla', 'galleta'); VAN.blanca = ['miel', 'canela', 'galleta', 'lavanda', 'frutilla'];
// b: bebida, t: toque, l: leche (si importa). pista: lo que se ve antes de descubrirla y lo que dice un cliente antojado.
const RECETAS = {
  abrigo:   { n: 'Choco abrigo', b: 'choco', t: 'crema', d: 'Se toma con bufanda, aunque sea verano.', pista: 'algo con cacao y un copete blanco' },
  otono:    { n: 'Café de otoño', b: 'cafe', t: 'canela', d: 'Suena a hojas secas y a primer capítulo.', pista: 'algo que despierte y huela a otoño' },
  sol:      { n: 'Sol de invierno', b: 'te', t: 'limon', d: 'Una ventana con sol, pero líquida.', pista: 'una infusión con algo amarillo' },
  nube:     { n: 'Nube de frutilla', b: 'blanca', t: 'frutilla', d: 'Es rosada hasta en el nombre.', pista: 'algo blanquito con una nube rosada' },
  abeja:    { n: 'Té de la abeja lectora', b: 'te', t: 'miel', d: 'Zumba un poquito al revolver.', pista: 'una infusión endulzada por abejas' },
  bosque:   { n: 'Bosque de menta', b: 'choco', t: 'menta', d: 'Como perderse en un bosque, pero de cacao.', pista: 'cacao con olor a jardín' },
  luna:     { n: 'Luna de lavanda', b: 'blanca', t: 'lavanda', d: 'Después de esto, los monstruos también bostezan.', pista: 'algo tibio con flores que dan sueño' },
  noche:    { n: 'Leche de medianoche', b: 'blanca', t: 'galleta', d: 'Lo que se come a escondidas mientras todos duermen.', pista: 'algo tibio y crujiente, para comer a escondidas' },
  abuela:   { n: 'Secreto de la abuela', b: 'cafe', t: 'caramelo', l: 'avena', d: 'Ella decía que no llevaba nada raro. Llevaba avena.', pista: 'grano molido, hilos dorados y leche de cereal' },
  fogata:   { n: 'Fogata', b: 'choco', t: 'malva', l: 'almendra', d: 'Trae historias de fantasmas incluidas.', pista: 'cacao, almohaditas dulces y leche de árbol florido' },
  cuentos:  { n: 'Té de los mil cuentos', b: 'te', t: 'canela', l: 'vaca', d: 'Cada sorbo promete seguir mañana.', pista: 'una infusión con polvito de otoño y leche de siempre' },
  jardin:   { n: 'Jardín secreto', b: 'te', t: 'lavanda', l: 'sola', d: 'Se entra por una puertecita y no se quiere salir.', pista: 'una infusión con flores moradas, solita' }
};
const ANTOJO = {
  libre: ['Hoy sorpréndeme. Confío en tus alitas.', 'Invéntame algo. Lo que quieras.', 'No sé qué tomar. ¿Eliges tú?', 'Dame lo más raro que se te ocurra. Con cariño.'],
  pista: ['Soñé con PISTA. ¿Existirá?', 'Tengo antojo de PISTA.', 'Mi tía me habló de PISTA. Nunca supo el nombre.', 'Leí en un libro sobre PISTA. ¿Lo intentamos?'],
  receta: ['¡Quiero NOMBRE! Todo el barrio habla de eso.', 'NOMBRE, por favor. Me la recomendaron mucho.', 'Hoy vengo por NOMBRE. Y por el libro, claro.']
};
const DIBUJOS = { patito: { n: 'Patito', pide: ['NN quiere ver una carita conocida.', 'NN espera encontrar un patito.'] }, corazon: { n: 'Corazón', pide: ['NN anda con el corazón contento.', 'A NN le vendría bien un corazón.'] }, hoja: { n: 'Hojita', pide: ['NN pidió algo del jardín.', 'A NN le gustan las plantas.'] }, libro: { n: 'Libro', pide: ['NN solo piensa en leer.', 'Algo con páginas haría feliz a NN.'] } };
