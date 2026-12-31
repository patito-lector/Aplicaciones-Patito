// Banco de palabras. Cada línea es:  Palabra|Pista
// La misma lista alimenta la sopa de letras y las palabras cruzadas.
// Para añadir palabras: una sola palabra por línea, con sus tildes, de 3 a 12 letras.
const TEMAS = [
{ id: 'rincon', nombre: 'Rincón lector', color: 'amarillo', lista: `
Marcapáginas|Guarda el punto exacto donde dejaste de leer
Lámpara|Alumbra tus lecturas nocturnas
Manta|Abriga en el sofá mientras lees
Taza|Recipiente del té que acompaña la lectura
Estante|Tabla donde se ordenan los libros
Librero|Mueble que siempre se queda chico
Sillón|Asiento mullido, ideal para leer
Lentes|Patito los usa para ver bien las letras
Página|Cada cara de una hoja numerada
Vela|Da luz y aroma, y se derrite
Capítulo|“Uno más y me duermo”
Reseña|Opinión escrita sobre un libro
Saga|Serie de libros que cuentan una misma gran historia
Portada|Lo primero que ves de un libro
Lomo|Parte del libro que se ve en el estante
Solapa|Doblez de la cubierta con la biografía del autor
Prólogo|Texto que va antes del comienzo
Epílogo|Texto que llega después del desenlace
Biblioteca|Lugar donde los libros se prestan
Café|Bebida oscura para lectores trasnochados
Hojear|Pasar las páginas sin leerlas todas
Índice|Lista que dice en qué página está cada parte
Librería|Tienda de la que nunca sales con las manos vacías` },
{ id: 'romance', nombre: 'Romance', color: 'frambuesa', lista: `
Beso|Se dan uno, por fin, en el capítulo veinte
Cita|Puede ser a ciegas, incluso con un libro
Boda|Ceremonia con la que terminan muchas novelas
Carta|Declaración de amor en papel y sobre
Flechazo|Amor a primera vista
Promesa|Palabra que se da para ser cumplida
Suspiro|Aire que se escapa pensando en alguien
Enemigos|Así empiezan muchos protagonistas antes de enamorarse
Destino|Fuerza que junta a dos personas una y otra vez
Celos|Lo que siente quien teme perder a su amor
Ramo|Conjunto de flores que se regala
Pareja|Dos que caminan juntos
Anillo|Joya con la que se pide matrimonio
Abrazo|Gesto que rodea y consuela
Verano|Estación de los amores de vacaciones
Baile|Evento de salón en las novelas de época
Duque|Noble muy solicitado en el romance histórico
Corazón|Se rompe en la página doscientos y luego sana
Reencuentro|Volver a verse después de muchos años
Triángulo|Figura de tres lados y enredo de tres personas
Cupido|Dios romano que dispara flechas de amor
Piropo|Frase bonita dicha para halagar
Serenata|Música bajo el balcón` },
{ id: 'fantasia', nombre: 'Fantasía', color: 'celeste', lista: `
Dragón|Bestia alada que escupe fuego
Hada|Ser pequeño con alas y varita
Elfo|Ser de orejas puntiagudas que vive en los bosques
Magia|Arte de hacer posible lo imposible
Varita|Instrumento de madera de quien lanza conjuros
Hechizo|Palabras que encantan o transforman
Castillo|Fortaleza con torres y foso
Reino|Territorio que gobierna un monarca
Espada|Arma que solo Arturo pudo sacar de la piedra
Profecía|Anuncio de lo que ocurrirá con el elegido
Unicornio|Caballo con un cuerno en la frente
Duende|Ser travieso y diminuto
Bruja|Vuela en escoba
Grimorio|Libro antiguo de fórmulas mágicas
Portal|Puerta hacia otro mundo
Corona|Adorno real que se lleva en la cabeza
Gigante|Ser de tamaño descomunal
Poción|Bebida preparada en un caldero
Fénix|Ave que renace de sus cenizas
Sirena|Mitad mujer, mitad pez
Amuleto|Objeto que protege a quien lo lleva
Trono|Asiento por el que pelean las casas nobles
Mapa|Dibujo que suele venir en las primeras páginas` },
{ id: 'misterio', nombre: 'Misterio', color: 'ciruela', lista: `
Detective|Persona que resuelve el caso
Crimen|Delito grave con el que arranca la novela negra
Pista|Dato que acerca a la solución
Huella|Marca que deja un dedo o un zapato
Coartada|Prueba de que estabas en otro lugar
Sospecha|Desconfianza basada en indicios
Testigo|Persona que lo vio todo
Enigma|Algo difícil de descifrar
Secreto|Lo que alguien no quiere que se sepa
Veneno|Sustancia mortal que se esconde en una copa
Motivo|Razón que tuvo alguien para hacerlo
Lupa|Lente que aumenta los detalles
Culpable|Se descubre en el último capítulo
Cómplice|Ayuda a cometer el delito
Víctima|Quien sufre el delito
Robo|Delito de llevarse lo ajeno
Código|Sistema de signos para esconder mensajes
Ladrón|Se lleva las joyas de noche
Niebla|Nube baja que envuelve las calles de Londres
Mansión|Casa enorme donde quedan todos encerrados
Mayordomo|El sospechoso de siempre
Chantaje|Amenaza para conseguir algo a cambio de callar
Archivo|Lugar donde se guardan los casos antiguos` },
{ id: 'cuentos', nombre: 'Cuentos de siempre', color: 'crema', lista: `
Cenicienta|Debe volver del baile antes de medianoche
Lobo|Sopla y sopla para derribar casas
Rapunzel|Deja caer su larga trenza desde la torre
Ogro|El gato con botas lo convence de volverse ratón
Calabaza|Se convierte en carroza
Zapatito|El de cristal se pierde en la escalera
Manzana|Fruta envenenada de Blancanieves
Espejo|Responde quién es la más bella del reino
Abuela|Caperucita le lleva una canasta
Sirenita|Cambia su voz por un par de piernas
Princesa|Siente un guisante bajo veinte colchones
Hansel|Deja migas de pan junto a su hermana
Gretel|Empuja a la bruja dentro del horno
Bestia|Vive en un castillo y se enamora de Bella
Patito|El feo del cuento, y el lector de esta casa
Cisne|En lo que se convierte el más feo de la laguna
Genio|Vive en una lámpara y concede deseos
Madrastra|Segunda esposa del padre, malvada en los cuentos
Moraleja|Enseñanza que deja una fábula
Aladino|Joven que encuentra una lámpara maravillosa
Pulgarcito|El hermano más pequeño, y el más astuto
Soldadito|El de plomo tiene una sola pierna
Cerditos|Tres hermanos que construyen tres casas` },
{ id: 'personajes', nombre: 'Personajes', color: 'celeste', lista: `
Sherlock|Detective que vive en Baker Street
Matilda|Niña lectora de Roald Dahl que mueve objetos con la mente
Alicia|Cae por la madriguera de un conejo blanco
Pinocho|Le crece la nariz cuando miente
Garfio|Capitán que le teme a un cocodrilo
Frodo|Hobbit que lleva el Anillo hasta Mordor
Gandalf|Mago gris de la Tierra Media
Hermione|La alumna más aplicada de Hogwarts
Katniss|Tributo del Distrito 12 en Los juegos del hambre
Heidi|Niña que vive con su abuelo en los Alpes
Sancho|Escudero que monta un burro
Dulcinea|Dama imaginada por don Quijote
Watson|Médico que narra los casos de Holmes
Poirot|Detective belga de bigote impecable
Marple|Anciana que resuelve crímenes en St. Mary Mead
Darcy|Caballero orgulloso que se enamora de Elizabeth Bennet
Aslan|León de Narnia
Momo|Niña de Michael Ende que sabe escuchar
Bastián|Niño que lee La historia interminable
Ahab|Capitán obsesionado con una ballena blanca
Principito|Vive en el asteroide B 612
Celestina|Alcahueta que une a Calisto y Melibea
Dumbledore|Director de Hogwarts con lentes de media luna` },
{ id: 'clasicos', nombre: 'Clásicos', color: 'amarillo', lista: `
Quijote|Hidalgo que confunde molinos con gigantes
Hamlet|Príncipe de Dinamarca que duda entre ser o no ser
Odisea|Largo viaje de regreso a Ítaca
Ilíada|Poema épico sobre la cólera de Aquiles
Drácula|Conde de Transilvania creado por Bram Stoker
Emma|Casamentera que da título a una novela de 1815
Ulises|Novela de James Joyce que transcurre en un día en Dublín
Cervantes|Le decían el manco de Lepanto
Austen|Escribió Orgullo y prejuicio
Dickens|Autor de Oliver Twist
Tolstói|Autor de Guerra y paz
Kafka|Convirtió a Gregorio Samsa en insecto
Verne|Imaginó un viaje submarino de veinte mil leguas
Brontë|Apellido de Charlotte, Emily y Anne
Homero|Poeta griego que, según la tradición, era ciego
Dante|Recorrió el Infierno, el Purgatorio y el Paraíso
Macbeth|Noble escocés que escucha a tres brujas
Frankenstein|Científico que da vida a una criatura
Mujercitas|Novela sobre las cuatro hermanas March
Decamerón|Cien relatos contados mientras afuera hay peste
Wilde|Autor de El retrato de Dorian Gray
Woolf|Autora de La señora Dalloway
Shelley|Mary, autora de Frankenstein` },
{ id: 'latam', nombre: 'Letras de Latinoamérica', color: 'frambuesa', lista: `
Borges|Argentino que imaginó una biblioteca infinita
Cortázar|Argentino que escribió sobre cronopios y famas
Rulfo|Mexicano, autor de Pedro Páramo
Macondo|Pueblo de Cien años de soledad
Rayuela|Novela que se puede leer saltando capítulos
Aleph|Punto del espacio que contiene todos los puntos
Fuentes|Carlos, mexicano, autor de Aura
Vallejo|César, poeta peruano de Trilce
Darío|Rubén, poeta nicaragüense del modernismo
Martí|José, cubano, autor de Versos sencillos
Benedetti|Uruguayo, autor de La tregua
Galeano|Uruguayo, autor de Las venas abiertas de América Latina
Storni|Alfonsina, poeta argentina nacida en Suiza
Pizarnik|Alejandra, poeta argentina de Árbol de Diana
Esquivel|Laura, autora de Como agua para chocolate
Quiroga|Horacio, autor de Cuentos de la selva
Sabato|Ernesto, autor de El túnel
Carpentier|Alejo, autor de El reino de este mundo
Lispector|Clarice, autora de La hora de la estrella
Poniatowska|Elena, autora de La noche de Tlatelolco
Buendía|Apellido de Aureliano, el coronel de los pescaditos de oro
Arguedas|José María, autor de Los ríos profundos
Mafalda|Niña de historieta que odia la sopa` },
{ id: 'chile', nombre: 'Letras de Chile', color: 'ciruela', lista: `
Mistral|Gabriela, Premio Nobel de Literatura en 1945
Neruda|Pablo, autor de Veinte poemas de amor y una canción desesperada
Huidobro|Vicente, padre del creacionismo
Parra|Nicanor, el antipoeta
Bombal|María Luisa, autora de La amortajada
Donoso|José, autor de El obsceno pájaro de la noche
Allende|Isabel, autora de La casa de los espíritus
Bolaño|Roberto, autor de Los detectives salvajes
Lemebel|Pedro, autor de Tengo miedo torero
Coloane|Francisco, narrador de los mares australes
Papelucho|Niño que escribe su diario, creado por Marcela Paz
Altazor|Poema de un viaje en paracaídas
Desolación|Primer libro de Gabriela Mistral
Zurita|Raúl, poeta de Purgatorio
Teillier|Jorge, poeta nacido en Lautaro
Ercilla|Alonso de, soldado y poeta de la guerra de Arauco
Araucana|Poema épico donde aparecen Lautaro y Caupolicán
Skármeta|Antonio, autor de Ardiente paciencia
Rokha|Pablo de, poeta de Los gemidos
Edwards|Jorge, autor de Persona non grata
Ternura|Libro de Mistral con rondas y canciones de cuna
Rojas|Manuel, autor de Hijo de ladrón
Lillo|Baldomero, autor de los cuentos mineros de Sub terra` },
{ id: 'escritura', nombre: 'Taller de escritura', color: 'crema', lista: `
Metáfora|Llamar perlas a los dientes
Rima|Coincidencia de sonidos al final de los versos
Verso|Cada línea de un poema
Estrofa|Grupo de versos
Soneto|Poema de catorce versos
Prosa|Forma de escribir sin métrica
Novela|Narración larga de ficción
Cuento|Narración breve
Poema|Obra escrita en verso
Trama|Conjunto de hechos de una historia
Narrador|Voz que cuenta la historia
Diálogo|Conversación entre personajes
Borrador|Primera versión de un texto
Editor|Persona que prepara un libro para publicarlo
Musa|Dicen que trae la inspiración
Clímax|Momento de mayor tensión
Haiku|Poema japonés de tres versos
Fábula|Relato con animales que hablan y una enseñanza
Ensayo|Texto en que se argumenta una idea propia
Título|Nombre de un libro
Símil|Comparación que usa la palabra “como”
Autor|Quien firma la obra
Final|Lo que nadie debe contarte` }
];
if (typeof module !== 'undefined') module.exports = { TEMAS };
