// Lo que hace que den ganas de volver: el momento de abrir la cita, los clientes que toman cariño,
// las sorpresas de la mañana y la cita a ciegas que Patito prepara para quien juega.

/* ---------- Abrir el paquete ---------- */
const ABRE = {
  antes: ['No aguanto hasta la casa. ¿Lo abro aquí?', '¿Me dejas abrirlo contigo?', 'Está tan lindo que da pena romperlo. Se me pasó la pena.', 'Lo muevo y no suena. Qué misterio.', 'Mis manos ya decidieron por mí.', '¿Y si adivino antes de abrirlo? No. Abramos.'],
  medio: ['Ya se asoma una esquinita…', 'Cierro los ojos. Dime cuándo.', 'Huele a libro nuevo. Mi perfume favorito.', '¡Los nervios! ¡Los nervios!', 'Prometo guardar la cinta.', 'Un, dos, dos y medio…'],
  // Lo que dice al ver el título. Nunca cuenta cuál es.
  ve: ['¡No puede ser! ¡ESTE!', '¡Lo tenía anotado en la mano! Miren, todavía se lee.', 'Ay. Ay. Ay. ¡Es perfecto!', '¿Cómo supiste? ¿Leíste mi diario?', 'No te puedo decir cuál es. Pero mira cómo tiemblo.', '¡Mi hermana lo buscó un año entero!', 'Shhh. Es un secreto entre el libro y yo.', '¡Siempre quise leerlo y nunca me atreví!', 'Voy a llorar. De los buenos.', 'Nunca lo había visto. ¡Y ya lo quiero!', '¡Me lo recomendaron tres veces! Era el destino.', 'La primera línea ya me ganó.', '¡Qué título! No, no me pidas que lo diga.', 'Lo voy a leer con la luz bajita, para que dure.'],
  // Patito tampoco vio cuál era, e invita a vivirlo de verdad
  invita: ['Yo tampoco alcancé a ver cuál era. ¿Y si vives tú tu propia revelación?', '¿Viste esa carita? Tú también puedes sentir eso, con un libro de verdad.', 'El título se lo lleva a casa. ¡Pero si quieres vivir la revelación, puedes hacerlo!', 'Me quedé con la intriga. Si tú también, hay una forma de resolverla.', 'Ese salto de alegría también puede ser tuyo.']
};

/* ---------- Clientes que te toman cariño ---------- */
const CARINO = [[0, 'Se están conociendo'], [8, 'Conocidos'], [18, 'Amigos'], [32, 'Grandes amigos'], [55, 'Como de la familia']];
const MEMORIA = {
  bien: ['Desde “%” que confío ciegamente en ti.', 'Con “%” le diste justo. Hoy vengo por otro milagro.', 'Leí “%” dos veces. La segunda, más lento.', 'Le puse “%” a mi planta. Así de bien estuvo.'],
  medio: ['“%” me costó al principio. Después no lo soltaba.', '“%” y yo tuvimos nuestras diferencias. Ahora somos amigos.', 'Terminé “%”. Me cambió de idea dos veces.'],
  mal: ['“%” no era lo mío, pero se lo regalé a mi vecina y ahora me cocina.', 'Lo de “%” quedó en el pasado. Hoy empezamos de nuevo.', 'Con “%” aprendí mucho. Sobre todo de paciencia.']
};
// r: recuerdo que te regala (y qué dice). s: el secreto que te cuenta cuando ya son grandes amigos.
const LAZOS = {
  fermin: { r: ['Una lupa rayada', 'Con ella resolví mi primer caso. Ahora te toca a ti buscar pistas.'], s: ['Mi bigote no es falso. Lo digo para que nadie pregunte por qué es tan perfecto.', 'Y nunca he resuelto un caso de verdad. Salvo este: aquí me siento en casa.'] },
  olivia: { r: ['Una pluma negra', 'Se me cayó una noche de luna. Trae suerte, o un cuervo. Depende.'], s: ['Me gusta que me crean misteriosa, pero duermo con calcetines de patitos.', 'Los compré por ti. Si lo cuentas, lo negaré con elegancia.'] },
  bruno: { r: ['Una cucharita de madera', 'La tallé yo. Quedó chueca, como los abrazos buenos.'], s: ['Antes de conocerte leía a escondidas. Creía que un oso grande no podía llorar con romances.', 'Ahora lloro con la ventana abierta.'] },
  lila: { r: ['Un sticker dorado', '¡Es el último de mi colección! Quiero que lo tengas tú.'], s: ['Somos 24 hermanos y casi nunca me toca elegir a mí.', 'Aquí siempre me preguntan qué quiero. Por eso vengo tanto.'] },
  anselmo: { r: ['Una llave antigua', 'Abre una biblioteca que ya no existe. Guárdela usted, colega.'], s: ['Fui bibliotecario cuarenta años y jamás cobré una multa.', 'Decía que se me olvidaba. Mentira: me gustaba que volvieran.'] },
  renata: { r: ['Una piedrita del estanque', 'La elegí entre cuatro mil. Las conté.'], s: ['Me da miedo el agua fría. Sí, soy una rana. No, no es chiste.', 'Leo en la orilla para que parezca que lo hago por gusto.'] },
  tomas: { r: ['Un botón brillante', 'Lo encontré. En el suelo. De verdad, esta vez lo encontré.'], s: ['Una vez me llevé un libro de aquí sin pagar. Volví en la noche y dejé las monedas en el buzón.', 'Desde entonces duermo mejor.'] },
  clemente: { r: ['Una hoja seca perfecta', 'Me demoré todo un otoño en encontrarla. Valió la pena.'], s: ['Todos creen que soy tranquilo de nacimiento.', 'Antes corría para todo. Un día me senté a leer aquí cerca y se me olvidó pararme.'] },
  maite: { r: ['Un frasquito con luciérnagas', 'Están de visita. A veces prenden, a veces descansan.'], s: ['Me daba tanta vergüenza hablar que ensayaba mi pedido todo el camino.', 'Ayer me di cuenta de que ya no ensayo.'] },
  ignacio: { r: ['Un copo de nieve de papel', 'Los de verdad no aguantaron el viaje.'], s: ['Vine al barrio buscando helado y me perdí.', 'Nunca encontré la heladería. Tampoco la seguí buscando.'] },
  violeta: { r: ['Un ovillo de su propia lana', 'Está tibio todavía. Es raro, pero es cariño.'], s: ['Cuento chistes para que nadie note cuando estoy triste.', 'Tú lo notaste, y me vendiste una comedia. Gracias.'] },
  lautaro: { r: ['Un pañuelo rojo', 'No es de ninguna caperucita. Ya aclaré ese asunto.'], s: ['Los cuentos siempre me ponen de malo, así que escribo los míos.', 'En el último, el lobo abre una librería. El socio es un pato.'] },
  carmen: { r: ['Una receta escrita a mano', 'Queque de naranja. Lleva tres huevos y mucha paciencia, tesoro.'], s: ['Dicen que soy lenta. Es que voy saludando.', 'A mi edad una sabe que lo bueno está en el camino, y el camino pasa por aquí.'] },
  nina: { r: ['Una perla chiquitita', 'La soplé yo. ¡Tardé una siesta entera!'], s: ['Cuando algo me da pena me vuelve a crecer la sonrisa. Los ajolotes somos así.', 'Pero contigo no necesito que me crezca: ya viene puesta.'] }
};
const REGALITO = ['Te traje algo para el té. No es mucho, pero es con cariño.', 'Pasé por la feria y pensé en ti.', 'Es una tontera. Una tontera linda.', 'Dicen que a los amigos no se les paga. Por eso esto es un regalo.'];
const FAMILIA = ['Hoy en mi casa pusimos un plato de más. Es el tuyo, para cuando quieras.', 'Dibujé a mi familia y saliste en la primera fila.', 'Si me preguntan por ti, digo “es de los míos”.'];
const diaCumple = i => 7 + i * 2; // en qué día de cada mes de treinta cae el cumpleaños de cada cliente

/* ---------- Algo cada mañana ---------- */
// carta: la escribe un cliente que ya conoces. paquete: se abre sobre el mesón. visita: tú decides. p: premio en monedas, o 'cosa'.
const MANANAS = [
  { q: 'carta', d: 'Pasé de noche por tu vitrina y me quedé mirando los libros un buen rato. La luz prendida acompaña mucho.', p: 10 },
  { q: 'carta', d: 'Le conté de tu tiendita a mi peluquera. Prepárate: le cuenta todo a todo el mundo.', p: 12 },
  { q: 'carta', d: 'Se me quedaron unas monedas en el bolsillo del abrigo. Las encontré gracias a que usé un boleto de marcapáginas.', p: 14 },
  { q: 'carta', d: 'Hoy no puedo ir. Me quedan ocho páginas y no pienso moverme.', p: 8 },
  { q: 'carta', d: 'Soñé que tu tiendita volaba. Al despertar revisé, por si acaso. Sigue en su lugar.', p: 10 },
  { q: 'carta', d: 'Te dejo un poema: “Patito, patito, / envuelve otro libro, / que el mío, solito, / ya está terminado”. No rima al final. Así es la vida.', p: 12 },
  { q: 'carta', d: 'Si un día amaneces con sueño, abre tarde. Te esperamos igual.', p: 10 },
  { q: 'carta', d: 'Guardé la cinta de mi última cita a ciegas. Ahora mi sombrero se ve muy importante.', p: 10 },
  { q: 'paquete', d: 'Estaba en la puerta. Sin nombre, sin remitente y con un moño muy bien hecho.', p: 'cosa', a: 'Dentro había una notita: “Para seguir envolviendo”.' },
  { q: 'paquete', d: 'Una paloma lo dejó en el mesón, firmó con una patita y se fue.', p: 18, a: 'Monedas, y dos plumitas de adorno.' },
  { q: 'paquete', d: 'Dice “NO ABRIR HASTA HOY”. Y es hoy.', p: 20, a: 'Quien lo mandó tenía muy claro el calendario.' },
  { q: 'paquete', d: 'Es liviano, suena a papel y huele a lavanda.', p: 'cosa', a: 'Un regalo del barrio, por ser la tiendita más linda de la cuadra.' },
  { q: 'paquete', d: 'Tiene dibujada una carita de pato. Bastante parecida, hay que decirlo.', p: 16, a: 'La sorpresa es de tus vecinos: juntaron unas monedas para ti.' },
  { q: 'paquete', d: 'Viene de muy lejos: tiene ocho estampillas y un poco de arena.', p: 'cosa', a: 'Alguien leyó sobre tu tiendita al otro lado del mar.' },
  { q: 'visita', d: 'Vengo del capítulo doce y me perdí. ¿Por dónde se vuelve a la historia?', o: [['Le presto un marcapáginas', '¡Ah, por aquí! Gracias. En mi mundo pagamos con esto.', 15], ['Le ofrezco quedarse a tomar té', 'Un ratito, entonces. Mi villano puede esperar.', 10]] },
  { q: 'visita', d: 'Cambio un secreto por un moño. Usted dirá.', o: [['Hago el cambio', 'El secreto es este: los libros se susurran de noche. Y le dejo otra cosita.', 'cosa'], ['Le regalo el moño', 'Nadie me había regalado nada en trescientos años. Tome, tome.', 20]] },
  { q: 'visita', d: 'Soy inspector de tienditas. Vengo a revisar si aquí se es feliz.', o: [['Le muestro los libreros', 'Mmm. Orden, cariño y olor a libro. Aprobado con patito dorado.', 18], ['Le hago un chiste', 'Je. No puedo reírme en horario laboral. Je, je. Aprobado.', 14]] },
  { q: 'visita', d: 'Busco un libro que todavía no se escribe. ¿Lo tendrán para el jueves?', o: [['Le regalo un cuaderno en blanco', '¡Es este! ¡Justo este! ¿Cómo lo supo?', 16], ['Le digo que vuelva el jueves', 'Perfecto. Ya fue jueves. Muchas gracias por todo.', 12]] },
  { q: 'visita', d: 'Anoche entré por la chimenea equivocada. Dejé hollín. Vengo a disculparme.', o: [['Barremos entre los dos', 'Qué escoba tan amable. Encontré esto entre las tablas.', 'cosa'], ['Le digo que no se preocupe', 'Con razón todos hablan tan bien de usted.', 12]] },
  { q: 'visita', d: 'Colecciono últimas palabras de libros. ¿Me regala una?', o: [['“Fin.”', 'Un clásico. Nunca falla.', 12], ['“Continuará.”', '¡Ooooh! Esa vale el doble.', 20]] },
  { q: 'visita', d: 'Me tocó venir del futuro a comprobar una cosa. ¿Esta tiendita ya es famosa?', o: [['Todavía no', 'Ah. Entonces no dije nada. Tome, para el camino.', 15], ['Un poquito', 'Jajá. “Un poquito”, dice. Ya verá.', 15]] },
  { q: 'visita', d: 'Estoy practicando cómo ser invisible. ¿Me ve?', o: [['¿Quién dijo eso?', '¡Funciona! Le dejo una propina invisible. Bueno, una visible.', 16], ['Se te ve la capa', 'Rayos. La capa. Siempre la capa. Gracias por la honestidad.', 12]] }
];
const EXTRANO = ['Sin ti, el timbre sonaba triste.', 'Le regamos las plantas y le contamos cuentos.', 'Nadie envolvió nada. Lo intenté yo y quedé pegado a la cinta.', 'Todo sigue en su lugar. Solo faltabas tú.'];

/* ---------- Tu propia cita a ciegas ---------- */
const PREGUNTAS = [
  { t: '¿Qué te hace falta hoy?', k: 'm', o: { reir: 'Reírme fuerte', llorar: 'Llorar un poquito, del rico', calma: 'Que todo baje de volumen', vertigo: 'Algo que no pueda soltar', viaje: 'Irme lejos sin hacer maleta', pensar: 'Quedarme pensando en la ducha' } },
  { t: 'Se abre una puerta. ¿Qué hay al otro lado?', k: 'g', o: { romance: 'Alguien que te mira y se pone nervioso', misterio: 'Una habitación que ayer no estaba', romantasy: 'Un baile, una corona y tu peor enemigo', cozy: 'Una cocina con algo en el horno', gotico: 'Una escalera, una vela y un crujido', historica: 'Una calle de hace cien años', romcom: 'La peor cita de tu vida, y la mejor historia', fantasia: 'Un mapa con un lugar sin nombre' } },
  { t: 'Vas a leer. ¿Qué no puede faltar?', k: 'f', o: { caliente: 'Algo calentito en la mano', frio: 'Algo helado con bombilla', dulce: 'Algo rico para picar', ambiente: 'Buena luz y buen olor', marcar: 'Cómo no perder la página', papel: 'Dónde anotar y rayar', llevar: 'Poder leer en cualquier parte', compania: 'Compañía que no hable' } }
];
// Con qué acompañar la lectura, según tu respuesta. Es un consejo, no algo que venga incluido.
const LEER_CON = { caliente: 'algo calentito en tu taza favorita', frio: 'algo helado y su bombilla', dulce: 'algo dulce para picar', ambiente: 'una luz suave y rico olor', marcar: 'un marcapáginas lindo, para no perderte', papel: 'un destacador y stickers a mano', llevar: 'una funda o un bolso que lo cuide en el camino', compania: 'un patito regalón al lado', tiempo: 'un temporizador, y el teléfono lejos' };
const PATITO_CITA = ['Mmm. Creo que ya sé. No mires.', 'Hay un libro que lleva días mirando hacia la puerta. Creo que te esperaba a ti.', 'Envuelto con cariño y con un poquito de pluma. Es parte del encanto.'];
