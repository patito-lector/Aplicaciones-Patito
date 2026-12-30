// Contenido del juego: géneros, libros, clientes, regalos y papeles.
// Para sumar un libro, copia una línea de LIBROS y cambia los datos.

const GENEROS = {
  romance:  { n: 'Romance', c: '#c2557f', pide: ['Quiero mariposas en la guata y miradas que se cruzan.', 'Ando con ganas de creer en el amor otra vez.', 'Busco una historia de dos personas que se encuentran.'] },
  misterio: { n: 'Misterio', c: '#2b6f92', pide: ['Quiero sospechar de todo el mundo hasta la última página.', 'Necesito un enigma para resolver en el sillón.', 'Me gusta juntar pistas y acertar antes que el detective.'] },
  fantasia: { n: 'Fantasía', c: '#7a5a9e', pide: ['Quiero cruzar una puerta a un mundo que no exista.', 'Busco magia, de esa que uno termina creyendo.', 'Hoy quiero criaturas raras y lugares imposibles.'] },
  terror:   { n: 'Terror', c: '#5b3a4e', pide: ['Quiero dormir con la luz prendida.', 'Busco sombras, crujidos y alguna casa sospechosa.', 'Dame algo que me erice las plumas. O el pelo. Tú me entiendes.'] },
  scifi:    { n: 'Ciencia ficción', c: '#2a7d74', pide: ['Quiero futuros posibles y máquinas que nos cambian la vida.', 'Me pregunto qué inventará la humanidad después. Y si será buena idea.', 'Busco inventos asombrosos y preguntas enormes.'] },
  poesia:   { n: 'Poesía', c: '#b0601f', pide: ['Quiero frases que se lean dos veces, despacito.', 'Busco algo breve que se quede dando vueltas todo el día.', 'Me hacen falta versos, de los que se copian en un cuaderno.'] }
};

const ANIMOS = {
  llorar:  { n: 'Para llorar', pide: ['Y si me hace llorar un poquito, mejor.', 'Traje pañuelos, así que puede ser triste.'] },
  reir:    { n: 'Para reír', pide: ['Eso sí, necesito reírme.', 'Que tenga humor, por favor, fue una semana larga.'] },
  calma:   { n: 'Para la calma', pide: ['Que se pueda leer sin apuro, con mantita.', 'Algo suave, para bajar las revoluciones.'] },
  vertigo: { n: 'No se suelta', pide: ['Que no me deje soltarlo hasta el final.', 'Quiero quedarme leyendo hasta las tres de la mañana.'] },
  viaje:   { n: 'Para viajar', pide: ['Y que me lleve lejos, muy lejos.', 'No tendré vacaciones, así que el viaje lo pone el libro.'] },
  pensar:  { n: 'Para pensar', pide: ['Que me deje pensando varios días.', 'Me gusta subrayar y quedarme mirando el techo.'] }
};

// t: título, a: autoría, g: género, m: ánimos, p: tres buenas pistas, x: la pista que lo delata
const LIBROS = [
  { t: 'Orgullo y prejuicio', a: 'Jane Austen', g: 'romance', m: ['reir', 'calma'], p: ['Se caen pésimo, por ahora', 'Bailes y lenguas afiladas', 'Cinco hermanas y una madre con prisa'], x: 'Elizabeth conoce al señor Darcy' },
  { t: 'Cumbres borrascosas', a: 'Emily Brontë', g: 'romance', m: ['llorar', 'vertigo'], p: ['Un amor que no deja en paz', 'Viento en los páramos', 'Dos familias, dos casas'], x: 'Heathcliff y Catherine' },
  { t: 'Persuasión', a: 'Jane Austen', g: 'romance', m: ['calma', 'pensar'], p: ['Segundas oportunidades', 'Una carta que derrite', 'Años de callar lo que se siente'], x: 'Anne Elliot y el capitán Wentworth' },
  { t: 'Emma', a: 'Jane Austen', g: 'romance', m: ['reir', 'calma'], p: ['Una casamentera que no acierta', 'Enredos en un pueblo inglés', 'El amor estaba al lado'], x: 'La señorita Woodhouse y Knightley' },
  { t: 'Como agua para chocolate', a: 'Laura Esquivel', g: 'romance', m: ['llorar', 'reir'], p: ['Recetas que hacen sentir', 'Un amor prohibido en la cocina', 'Una tradición familiar injusta'], x: 'Tita cocina para Pedro' },
  { t: 'El amor en los tiempos del cólera', a: 'Gabriel García Márquez', g: 'romance', m: ['llorar', 'pensar'], p: ['Una espera de medio siglo', 'Cartas junto al Caribe', 'El corazón también envejece'], x: 'Florentino Ariza y Fermina Daza' },

  { t: 'Asesinato en el Orient Express', a: 'Agatha Christie', g: 'misterio', m: ['vertigo', 'viaje'], p: ['Nieve en las vías', 'Todos tienen coartada', 'Un bigote impecable'], x: 'Poirot investiga en el Orient Express' },
  { t: 'El sabueso de los Baskerville', a: 'Arthur Conan Doyle', g: 'misterio', m: ['vertigo', 'viaje'], p: ['Niebla y huellas enormes', 'Una maldición familiar', 'La lógica contra la leyenda'], x: 'Holmes y Watson buscan un sabueso' },
  { t: 'Muerte en la vicaría', a: 'Agatha Christie', g: 'misterio', m: ['reir', 'calma'], p: ['Un pueblito con muchos chismes', 'Una vecina que todo lo ve', 'Té, jardín y un crimen'], x: 'La primera novela de Miss Marple' },
  { t: 'El nombre de la rosa', a: 'Umberto Eco', g: 'misterio', m: ['pensar', 'vertigo'], p: ['Una abadía medieval', 'Una biblioteca laberinto', 'Monjes que callan demasiado'], x: 'Guillermo de Baskerville y Adso' },
  { t: 'La sombra del viento', a: 'Carlos Ruiz Zafón', g: 'misterio', m: ['llorar', 'vertigo'], p: ['Un cementerio de libros', 'Barcelona de posguerra', 'Alguien quiere borrar a un autor'], x: 'Daniel busca a Julián Carax' },
  { t: 'Y no quedó ninguno', a: 'Agatha Christie', g: 'misterio', m: ['vertigo', 'pensar'], p: ['Diez invitados en una isla', 'Una rima infantil siniestra', 'No confíes en nadie'], x: 'Al final no queda ninguno' },

  { t: 'El hobbit', a: 'J. R. R. Tolkien', g: 'fantasia', m: ['viaje', 'reir'], p: ['Un héroe que prefería su casa', 'Trece visitas a la hora del té', 'Adivinanzas en la oscuridad'], x: 'Bilbo y el dragón Smaug' },
  { t: 'La historia interminable', a: 'Michael Ende', g: 'fantasia', m: ['viaje', 'pensar'], p: ['Un libro dentro de un libro', 'Un reino que se desvanece', 'Un dragón de la suerte'], x: 'Bastián entra en Fantasia' },
  { t: 'Un mago de Terramar', a: 'Ursula K. Le Guin', g: 'fantasia', m: ['pensar', 'viaje'], p: ['Escuela de magia entre islas', 'El poder de nombrar las cosas', 'Mirar de frente la propia sombra'], x: 'Ged, a quien llaman Gavilán' },
  { t: 'Alicia en el país de las maravillas', a: 'Lewis Carroll', g: 'fantasia', m: ['reir', 'viaje'], p: ['Nada tiene sentido y está bien', 'Una merienda que no termina', 'Crecer y encogerse'], x: 'Alicia sigue al Conejo Blanco' },
  { t: 'El castillo ambulante', a: 'Diana Wynne Jones', g: 'fantasia', m: ['calma', 'reir'], p: ['Una casa que no se queda quieta', 'Un hechizo que suma años', 'Un mago muy vanidoso'], x: 'Sophie y el mago Howl' },
  { t: 'Momo', a: 'Michael Ende', g: 'fantasia', m: ['calma', 'pensar'], p: ['Saber escuchar es un poder', 'Ladrones de tiempo', 'Una tortuga muy sabia'], x: 'Momo y los hombres grises' },

  { t: 'Drácula', a: 'Bram Stoker', g: 'terror', m: ['vertigo', 'viaje'], p: ['Contado en cartas y diarios', 'Un castillo en los Cárpatos', 'Mejor lleva ajo'], x: 'El conde Drácula llega a Londres' },
  { t: 'Frankenstein', a: 'Mary Shelley', g: 'terror', m: ['pensar', 'llorar'], p: ['Alguien que solo quería cariño', 'Un experimento sin permiso', 'Una persecución entre hielos'], x: 'Víctor Frankenstein y su criatura' },
  { t: 'La maldición de Hill House', a: 'Shirley Jackson', g: 'terror', m: ['vertigo', 'pensar'], p: ['Una casa que no está cuerda', 'Cuatro huéspedes', 'Golpes en las puertas'], x: 'Eleanor se muda a Hill House' },
  { t: 'Siempre hemos vivido en el castillo', a: 'Shirley Jackson', g: 'terror', m: ['pensar', 'reir'], p: ['Dos hermanas y un gato', 'Cuidado con el azúcar', 'Un pueblo que mira mal'], x: 'Merricat y Constance Blackwood' },
  { t: 'El fantasma de Canterville', a: 'Oscar Wilde', g: 'terror', m: ['reir', 'calma'], p: ['Un espectro con mala suerte', 'Una familia que no se asusta', 'Una mancha que siempre vuelve'], x: 'Sir Simon asusta a los Otis' },
  { t: 'Cuentos de amor de locura y de muerte', a: 'Horacio Quiroga', g: 'terror', m: ['vertigo', 'llorar'], p: ['Relatos breves que muerden', 'La selva acecha', 'Desconfía de tu almohada'], x: 'El almohadón de plumas' },

  { t: 'Fahrenheit 451', a: 'Ray Bradbury', g: 'scifi', m: ['pensar', 'vertigo'], p: ['Bomberos al revés', 'Leer está prohibido', 'Pantallas del tamaño de un muro'], x: 'Montag quema libros a 451 grados' },
  { t: 'Crónicas marcianas', a: 'Ray Bradbury', g: 'scifi', m: ['pensar', 'llorar'], p: ['Cohetes y nostalgia', 'Relatos que se enlazan', 'Vecinos de otro planeta'], x: 'Los humanos colonizan Marte' },
  { t: 'Guía del autoestopista galáctico', a: 'Douglas Adams', g: 'scifi', m: ['reir', 'viaje'], p: ['Lleva siempre una toalla', 'Humor absurdo en el espacio', 'La Tierra estorbaba'], x: 'La respuesta es cuarenta y dos' },
  { t: 'La máquina del tiempo', a: 'H. G. Wells', g: 'scifi', m: ['viaje', 'pensar'], p: ['Un inventor llega tarde a cenar', 'Un futuro muy, muy lejano', 'Dos pueblos y un secreto'], x: 'Los eloi y los morlocks' },
  { t: 'Veinte mil leguas de viaje submarino', a: 'Julio Verne', g: 'scifi', m: ['viaje', 'calma'], p: ['Maravillas bajo el agua', 'Un anfitrión que odia tierra firme', 'Ojo con los tentáculos'], x: 'El capitán Nemo y el Nautilus' },
  { t: 'Klara y el Sol', a: 'Kazuo Ishiguro', g: 'scifi', m: ['llorar', 'pensar'], p: ['Una amiga artificial', 'El mundo desde una vitrina', '¿Se puede aprender a querer?'], x: 'Klara acompaña a Josie' },

  { t: 'Veinte poemas de amor y una canción desesperada', a: 'Pablo Neruda', g: 'poesia', m: ['llorar', 'calma'], p: ['Un amor joven, en versos', 'Noches estrelladas y tristes', 'Para leer en voz baja'], x: 'Puedo escribir los versos más tristes' },
  { t: 'Desolación', a: 'Gabriela Mistral', g: 'poesia', m: ['llorar', 'pensar'], p: ['Versos con viento del sur', 'Duelo y ternura', 'Los escribió una maestra'], x: 'Los sonetos de la muerte' },
  { t: 'Odas elementales', a: 'Pablo Neruda', g: 'poesia', m: ['reir', 'calma'], p: ['Versos para cosas sencillas', 'Celebrar lo que hay en la cocina', 'Líneas cortitas'], x: 'Oda a la cebolla' },
  { t: 'Rimas y leyendas', a: 'Gustavo Adolfo Bécquer', g: 'poesia', m: ['llorar', 'calma'], p: ['Suspiros del siglo XIX', 'Versos y también relatos', 'Para corazones melancólicos'], x: 'Volverán las oscuras golondrinas' },
  { t: 'Poeta en Nueva York', a: 'Federico García Lorca', g: 'poesia', m: ['pensar', 'viaje'], p: ['Un andaluz lejos de casa', 'Rascacielos en verso', 'Imágenes que parecen sueños'], x: 'García Lorca en Nueva York' },
  { t: 'Poemas y antipoemas', a: 'Nicanor Parra', g: 'poesia', m: ['reir', 'pensar'], p: ['Versos sin corbata', 'Humor muy chileno', 'Contra todo lo solemne'], x: 'El antipoeta Nicanor' }
];
LIBROS.forEach((l, i) => { l.id = i; });

const REGALOS = {
  marca:    { n: 'Marcapáginas', pide: 'Doblo las esquinas de las hojas. Lo sé, lo sé. Necesito ayuda.', pr: 0 },
  te:       { n: 'Té de la tarde', pide: 'Yo leo siempre con una tacita humeante al lado.', pr: 0 },
  vela:     { n: 'Vela aroma a libro viejo', pide: 'Me encanta que la pieza huela a biblioteca antigua.', pr: 0 },
  galletas: { n: 'Galletas de avena', pide: 'Si leo con hambre me salto párrafos. Un dulcecito ayudaría.', pr: 0 },
  lapiz:    { n: 'Lápiz para subrayar', pide: 'Rayo todos mis libros, sin ninguna culpa.', pr: 0 },
  stickers: { n: 'Stickers lectores', pide: 'Me gusta decorar mi diario de lecturas.', pr: 30 },
  luz:      { n: 'Lucecita de lectura', pide: 'Leo bajo las tapas cuando ya apagaron todo.', pr: 35 },
  libreta:  { n: 'Libretita de citas', pide: 'Anoto mis frases favoritas en cualquier boleta. Es un desastre.', pr: 35 },
  calceta:  { n: 'Calcetines de lectura', pide: 'Se me enfrían las patitas cuando leo.', pr: 40 }
};

const PAPELES = {
  kraft:    { n: 'Kraft', c: '#c99b6b', d: '#a87a4b', m: 'raya', pr: 0, pide: 'Los envoltorios sencillos, color cartón, son mis preferidos.' },
  rosa:     { n: 'Rosa con corazones', c: '#e2a3c1', d: '#b9567f', m: 'corazon', pr: 0, pide: 'Si viene envuelto en rosado, me derrito.' },
  celeste:  { n: 'Celeste con destellos', c: '#a8d5e8', d: '#ffffff', m: 'destello', pr: 0, pide: 'El celeste me pone de buen humor.' },
  amarillo: { n: 'Amarillo con patitas', c: '#f7d558', d: '#e08a25', m: 'pata', pr: 30, pide: '¿Tendrás papel amarillo? Es como abrir un solcito.' },
  verde:    { n: 'Verde con hojas', c: '#9dbd82', d: '#5d8149', m: 'hoja', pr: 30, pide: 'Me gusta el verde, como de bosque.' },
  lila:     { n: 'Lila con lunas', c: '#b9a1d6', d: '#fdf3e3', m: 'luna', pr: 35, pide: 'El lila es mi color, desde siempre.' }
};
const CINTAS = { crema: '#fff6e6', ciruela: '#7d3459', sol: '#f5c518', mar: '#2b7da3' };

const DECO = {
  banderines: { n: 'Banderines de colores', pr: 40 },
  farol:      { n: 'Farol del jardín', pr: 55 },
  mesita:     { n: 'Mesita de té', pr: 65 },
  luces:      { n: 'Guirnalda de luces', pr: 80 },
  estanque:   { n: 'Estanque con nenúfares', pr: 110 },
  gato:       { n: 'Gato de librería', pr: 140 }
};
const PRECIO_GENERO = { scifi: 80, poesia: 110 };

// g: géneros favoritos, rg: regalo favorito, pa: papel favorito
const CLIENTES = [
  { id: 'fermin', n: 'Fermín', e: 'zorro', g: ['misterio', 'scifi'], rg: 'lapiz', pa: 'kraft', hola: 'Buenas. Vengo de incógnito.',
    cartas: ['Adiviné el final en la página 40. Me equivoqué, y fue maravilloso.', 'Armé un muro con hilos rojos para seguir la trama. Mi mamá está preocupada.', 'Abrí mi propia agencia de detectives. Primer caso: ¿quién se comió mis galletas? Fui yo.'] },
  { id: 'olivia', n: 'Olivia', e: 'gata', g: ['terror', 'poesia'], rg: 'vela', pa: 'lila', hola: 'Miau... digo, hola.',
    cartas: ['Leí tres capítulos y ahora duermo encima del refrigerador. Es más seguro.', 'Encendí la vela, abrí el libro y la casa crujió. Qué servicio tan completo.', 'Escribí un poema sobre mi sombra. Dice que le gustó.'] },
  { id: 'bruno', n: 'Bruno', e: 'oso', g: ['romance', 'fantasia'], rg: 'te', pa: 'verde', hola: 'Permiso, ¿quepo por la puerta?',
    cartas: ['Lloré tanto que se me enfrió el té. Preparé otro y seguí llorando.', 'Decidí no hibernar este año. Me quedan muchos capítulos.', 'Le leí en voz alta a la vecina. Ahora somos dos en el sillón.'] },
  { id: 'lila', n: 'Lila', e: 'coneja', g: ['fantasia', 'romance'], rg: 'stickers', pa: 'rosa', hola: '¡Hola, hola! ¡Qué lindo todo!',
    cartas: ['¡Lo terminé en una noche! ¡Y lo empecé de nuevo en la mañana!', 'Mi diario de lecturas ya no cierra de tantos stickers. ¡Es perfecto!', 'Fundé un club de lectura con mis 23 hermanos. Necesitaremos más sillas.'] },
  { id: 'anselmo', n: 'Don Anselmo', e: 'buho', g: ['poesia', 'misterio'], rg: 'luz', pa: 'celeste', hola: 'Buenos días. O buenas noches, para mí.',
    cartas: ['Un ejemplar notable. Lo leí de noche, como corresponde.', 'Subí al campanario a recitar. Las palomas pidieron otra.', 'Hace años que no me sorprendía un libro. Le agradezco, colega.'] },
  { id: 'renata', n: 'Renata', e: 'rana', g: ['scifi', 'fantasia'], rg: 'calceta', pa: 'verde', hola: 'Croac. Llegué saltando.',
    cartas: ['Leí en el estanque. Consejo: no leas en el estanque.', 'Con los calcetines puestos leí hasta que salió el sol. Récord personal.', 'Estoy construyendo una nave con hojas de nenúfar. Te guardé un asiento.'] },
  { id: 'tomas', n: 'Tomás', e: 'mapache', g: ['terror', 'misterio'], rg: 'galletas', pa: 'kraft', hola: 'Prometo no revisar la basura.',
    cartas: ['Las galletas duraron un capítulo. El susto, toda la semana.', 'Escuché un ruido en la cocina. Era yo mismo. Gran libro.', 'Devolví todos los libros que tenía "prestados". Me inspiraste.'] },
  { id: 'clemente', n: 'Clemente', e: 'carpincho', g: ['poesia', 'romance'], rg: 'te', pa: 'amarillo', hola: 'Hola. No hay apuro.',
    cartas: ['Leí dos páginas y me quedé mirando el agua. Un gran día.', 'Un pajarito se posó en mi cabeza y leímos juntos.', 'Lo terminé, sin prisa, después de una estación entera. Gracias por la compañía.'] },
  { id: 'maite', n: 'Maite', e: 'pudu', g: ['romance', 'poesia'], rg: 'libreta', pa: 'celeste', hola: 'Hola... ¿puedo mirar un poquito?',
    cartas: ['Me daba vergüenza venir. Ahora es mi parte favorita de la semana.', 'Copié una frase y la dejé bajo una piedra del bosque, para quien la encuentre.', 'Leí uno de mis poemas en público. Me temblaban las patas, y me aplaudieron.'] },
  { id: 'ignacio', n: 'Ignacio', e: 'pinguino', g: ['scifi', 'terror'], rg: 'marca', pa: 'amarillo', hola: 'Uf, qué calor hace aquí.',
    cartas: ['Primera vez en años que no doblo una esquina. Estoy orgulloso.', 'Lo leí en la fila del pescado. Dejé pasar a todos para terminar el capítulo.', 'Mandé el libro a la Antártica. Van 600 en la lista de espera.'] }
];

const FAMA = [[0, 'Tiendita recién abierta'], [25, 'Rincón querido del barrio'], [70, 'Librería con clientela fiel'], [140, 'La cita a ciegas más famosa'], [240, 'Leyenda literaria']];
