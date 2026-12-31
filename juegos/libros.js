// Mundos de libros conocidos. Si el libro está entre tus leídos, sus palabras entran a "Mis libros".
// t: parte del título (sin tildes, en minúsculas; con ^ y $ si debe ser exacto). a: apellido del autor.
const LIBROS = [
{ t: 'harry potter', a: 'rowling', lista: `
Hogwarts|Colegio de magia y hechicería
Hedwig|Lechuza blanca de Harry
Hagrid|Guardabosques gigante que adora las criaturas peligrosas
Quidditch|Deporte que se juega sobre escobas
Slytherin|Casa de la serpiente
Snape|Profesor de Pociones
Muggle|Persona sin magia
Dobby|Elfo doméstico que recibe un calcetín` },
{ t: 'principito|petit prince|little prince', a: 'exupery', lista: `
Zorro|Pide al principito que lo domestique
Rosa|Flor vanidosa que el principito cuida bajo un fanal
Baobab|Árbol enorme que amenaza al asteroide
Cordero|“Por favor, dibújame un…”
Aviador|Su avión cae en el desierto del Sahara
Farolero|Enciende y apaga su luz una vez por minuto` },
{ t: 'cien anos de soledad|one hundred years', a: 'marquez', lista: `
Macondo|Pueblo que fundan los Buendía
Úrsula|Matriarca de los Buendía
Aureliano|Coronel que fabrica pescaditos de oro
Melquíades|Gitano que lleva el hielo y los pergaminos
Remedios|La bella que sube al cielo entre sábanas` },
{ t: 'amor en los tiempos del colera|love in the time', a: 'marquez', lista: `
Fermina|Apellidada Daza, amor de toda la vida
Florentino|Espera más de cincuenta años por su amada
Urbino|Doctor Juvenal, el marido` },
{ t: 'casa de los espiritus|house of the spirits', a: 'allende', lista: `
Clara|La clarividente de la familia
Trueba|Apellido de Esteban, el patriarca
Blanca|Hija de Clara, enamorada de Pedro Tercero
Barrabás|Perro gigantesco que llegó por vía marítima` },
{ t: 'orgullo y prejuicio|pride and prejudice', a: 'austen', lista: `
Elizabeth|Segunda de las hermanas Bennet
Darcy|Dueño de Pemberley
Bingley|Amigo de Darcy que se enamora de Jane
Wickham|Oficial encantador y mentiroso
Pemberley|Gran casa de Darcy en Derbyshire
Longbourn|Casa de la familia Bennet` },
{ t: 'mujercitas|little women', a: 'alcott', lista: `
Laurie|Vecino y gran amigo de las hermanas March
Beth|La hermana que toca el piano
March|Apellido de las cuatro hermanas` },
{ t: 'juegos del hambre|en llamas|sinsajo|hunger games', a: 'collins', lista: `
Panem|País dividido en distritos
Katniss|Se ofrece como tributo en lugar de su hermana
Peeta|El hijo del panadero
Capitolio|Ciudad que gobierna los distritos
Haymitch|Mentor del Distrito 12
Prim|Hermana menor de Katniss` },
{ t: 'rosas y espinas|niebla y furia|alas y ruina|hielo y estrellas|llamas de plata|thorns and roses|mist and fury|wings and ruin|silver flames', a: 'maas', lista: `
Feyre|Cazadora que cruza al otro lado del muro
Prythian|Tierra de las cortes de los fae
Rhysand|Alto lord de la Corte Noche
Tamlin|Alto lord de la Corte Primavera
Velaris|Ciudad de la luz estelar
Cassian|General ilirio, amigo de Rhysand
Nesta|Hermana mayor de Feyre
Elain|Hermana de Feyre que ama las flores` },
{ t: 'trono de cristal|throne of glass|corona de medianoche|heredera de fuego', a: 'maas', lista: `
Celaena|La asesina más famosa de Adarlan
Chaol|Capitán de la guardia
Dorian|Príncipe heredero de Adarlan
Endovier|Minas de sal donde comienza la historia` },
{ t: 'alas de sangre|alas de hierro|alas de onix|fourth wing|iron flame|onyx storm', a: 'yarros', lista: `
Basgiath|Colegio de guerra de Navarre
Violet|Cadete de apellido Sorrengail
Xaden|Líder de ala de apellido Riorson
Tairn|Dragón negro de Violet
Andarna|La dragona dorada y pequeña
Navarre|Reino protegido por barreras mágicas` },
{ t: 'principe cruel|rey malvado|reina de nada|cruel prince|wicked king|queen of nothing', a: 'black', lista: `
Jude|Mortal criada en la corte de los feéricos
Cardan|El más joven y cruel de los príncipes
Madoc|General que se lleva a las gemelas
Taryn|Hermana gemela de Jude
Vivi|Hermana mayor con ojos de gato` },
{ t: 'caraval', a: 'garber', lista: `
Scarlett|Hermana mayor de apellido Dragna
Tella|Hermana menor de Scarlett
Julian|Marinero que lleva a las hermanas al juego
Legend|Maestro de Caraval` },
{ t: 'seis de cuervos|six of crows|reino de ladrones|crooked kingdom', a: 'bardugo', lista: `
Kaz|Ladrón del bastón, de apellido Brekker
Inej|La Espectro, experta en trepar y espiar
Jesper|Tirador con debilidad por las apuestas
Ketterdam|Ciudad de los Cuervos
Nina|Grisha mortificadora de apellido Zenik` },
{ t: 'siete maridos|seven husbands', a: 'reid', lista: `
Evelyn|Estrella de Hollywood que cuenta su vida
Monique|Periodista elegida para escribir la biografía
Celia|Actriz de apellido St. James` },
{ t: 'biblioteca de la medianoche|midnight library', a: 'haig', lista: `
Nora|Protagonista de apellido Seed
Elm|Apellido de la bibliotecaria
Ajedrez|Juego que Nora compartía con la bibliotecaria` },
{ t: 'cancion de aquiles|song of achilles', a: 'miller', lista: `
Patroclo|Príncipe exiliado que narra la historia
Tetis|Diosa del mar, madre de Aquiles
Quirón|Centauro que educa a los dos jóvenes
Troya|Ciudad de la guerra de los diez años
Briseida|Cautiva que se vuelve gran amiga de Patroclo` },
{ t: '^circe', a: 'miller', lista: `
Eea|Isla donde vive exiliada la hechicera
Helios|Titán del sol, padre de Circe
Telégono|Hijo de Circe y Odiseo
Odiseo|Rey de Ítaca que llega a la isla
Cerdos|En lo que se convierten los marineros` },
{ t: 'ladrona de libros|book thief', a: 'zusak', lista: `
Liesel|Niña que roba libros en la Alemania nazi
Muerte|Narradora de la historia
Rudy|Amigo que admira a Jesse Owens
Acordeón|Instrumento de Hans Hubermann
Max|Joven judío escondido en el sótano` },
{ t: 'sombra del viento|shadow of the wind', a: 'zafon', lista: `
Carax|Apellido de Julián, el escritor misterioso
Sempere|Apellido de Daniel y de la librería
Fermín|Amigo de Daniel, de apellido Romero de Torres
Barcelona|Ciudad del Cementerio de los Libros Olvidados` },
{ t: 'como agua para chocolate|like water for', a: 'esquivel', lista: `
Tita|Cocinera que llora en la masa del pastel
Pedro|Se casa con la hermana de su amada
Codornices|Aves que se cocinan en pétalos de rosas
Rosaura|Hermana que se casa con Pedro` },
{ t: 'romper el circulo|it ends with us|volver a empezar|it starts with us', a: 'hoover', lista: `
Lily|Florista de apellido Bloom
Atlas|Primer amor de Lily, de apellido Corrigan
Ryle|Neurocirujano de apellido Kincaid
Boston|Ciudad donde Lily abre su florería` },
{ t: '^verity', a: 'hoover', lista: `
Lowen|Escritora contratada para terminar una saga
Jeremy|Marido de Verity
Manuscrito|Lo que Lowen encuentra en la oficina
Crew|Hijo pequeño de la familia` },
{ t: 'alicia en el pais|alice', a: 'carroll', lista: `
Sombrerero|Celebra el té eternamente
Cheshire|Gato que desaparece y deja su sonrisa
Reina|“¡Que le corten la cabeza!”
Oruga|Fuma sentada en un hongo
Conejo|Lleva reloj y siempre va tarde` },
{ t: 'dracula', a: 'stoker', lista: `
Harker|Apellido de Jonathan, el abogado viajero
Mina|Prometida de Jonathan
Helsing|Van, el profesor holandés
Renfield|Paciente que come moscas
Ajo|Planta que aleja al conde` },
{ t: 'frankenstein', a: 'shelley', lista: `
Victor|Nombre del joven científico
Walton|Capitán que escribe cartas desde el Ártico
Ginebra|Ciudad natal del científico
Criatura|Nunca recibe un nombre` },
{ t: 'jane eyre', a: 'bronte', lista: `
Rochester|Dueño de Thornfield
Thornfield|Mansión con un secreto en el ático
Lowood|Internado donde se educa Jane
Adele|Niña a la que Jane enseña como institutriz` },
{ t: 'cumbres borrascosas|wuthering', a: 'bronte', lista: `
Heathcliff|Huérfano que crece en los páramos
Catherine|Apellidada Earnshaw
Linton|Apellido de los dueños de la Granja de los Tordos
Nelly|Ama de llaves que cuenta la historia` },
{ t: 'retrato de dorian|picture of dorian', a: 'wilde', lista: `
Basil|Pintor del retrato
Henry|Lord de frases brillantes y consejos peligrosos
Sibyl|Actriz de apellido Vane
Retrato|Envejece en lugar de su dueño` },
{ t: '^1984$|mil novecientos ochenta', a: 'orwell', lista: `
Winston|Funcionario de apellido Smith
Julia|Compañera secreta de Winston
Oceanía|Superpotencia donde transcurre la historia
Neolengua|Idioma creado para empequeñecer el pensamiento` },
{ t: 'fahrenheit', a: 'bradbury', lista: `
Montag|Bombero que quema libros y empieza a dudar
Clarisse|Vecina de diecisiete años que hace preguntas
Beatty|Capitán de los bomberos
Mildred|Esposa que vive pendiente de las pantallas` },
{ t: 'hobbit', a: 'tolkien', lista: `
Bilbo|Hobbit de apellido Bolsón
Smaug|Dragón que duerme sobre un tesoro
Gollum|Criatura que juega a los acertijos en la oscuridad
Thorin|Líder de la compañía de enanos` },
{ t: 'senor de los anillos|comunidad del anillo|dos torres|retorno del rey|lord of the rings', a: 'tolkien', lista: `
Aragorn|Montaraz heredero de Gondor
Mordor|Tierra oscura donde está el Monte del Destino
Legolas|Elfo arquero de la Comunidad
Rivendel|Refugio élfico de Elrond
Sauron|Señor oscuro que forjó el Anillo Único` },
{ t: 'percy jackson|ladron del rayo|mar de los monstruos|lightning thief', a: 'riordan', lista: `
Annabeth|Hija de Atenea
Grover|Sátiro, mejor amigo de Percy
Poseidón|Dios del mar, padre de Percy
Mestizo|Campamento para hijos de dioses` },
{ t: 'bajo la misma estrella|fault in our stars', a: 'green', lista: `
Hazel|Joven que lleva siempre un tanque de oxígeno
Augustus|Le dicen Gus
Ámsterdam|Ciudad a la que viajan para conocer a un escritor
Isaac|Amigo que pierde la vista` },
{ t: 'rayuela|hopscotch', a: 'cortazar', lista: `
Maga|“¿Encontraría a la…?”
Oliveira|Apellido de Horacio
París|Ciudad del lado de allá
Rocamadour|Hijo pequeño de la Maga` },
{ t: 'pedro paramo', a: 'rulfo', lista: `
Comala|Pueblo de murmullos y fantasmas
Preciado|Apellido de Juan, que busca a su padre
Susana|Amor imposible de apellido San Juan` },
{ t: 'papelucho', a: 'paz', lista: `
Domitila|Empleada de la casa en el primer libro
Diario|Lo que escribe el niño cada día` },
{ t: 'psicoanalista', a: 'katzenbach', lista: `
Ricky|Apodo del doctor Starks
Virgil|Mujer que guía al doctor hacia su infierno
Merlin|Abogado que ayuda a Rumplestiltskin` },
{ t: 'paciente silenciosa|silent patient', a: 'michaelides', lista: `
Alicia|Pintora que dejó de hablar
Theo|Psicoterapeuta que narra la historia
Gabriel|Fotógrafo, marido de la pintora
Alcestis|Tragedia griega que da nombre a un autorretrato` },
{ t: 'diez negritos|no quedo ninguno|none', a: 'christie', lista: `
Isla|Lugar del que nadie puede salir
Diez|Número de invitados` },
{ t: 'orient express|expreso de oriente', a: 'christie', lista: `
Poirot|Detective que viaja en el tren
Nieve|Detiene el tren en medio del camino
Ratchett|Pasajero que duerme en el compartimiento de al lado` }
];
if (typeof module !== 'undefined') module.exports = { LIBROS };
