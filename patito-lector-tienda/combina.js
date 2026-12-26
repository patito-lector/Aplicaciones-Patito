/* Patito recomienda: al elegir un libro propone dos accesorios y una cajita que combinan con su historia */
(function(){
'use strict';
var P=window.PATITO,$=function(id){return document.getElementById(id)},d=$('combina'),libro=null,trio=[];
/* cada tema: pistas del libro, frase de Patito, accesorios [producto, opción, por qué] y cajita. Va de lo más específico a lo general */
var LINTERNA=[3553,3554,'Trae linterna para seguir leyendo de noche'],AMOR=[3553,3556,'Regalitos rosados para una lectura romántica'],SPA=[3560,0,'Regalitos para una tarde tranquila'],FELIZ=[3553,3556,'Regalitos para una lectura contenta'],REGALON=[3538,0,'Muchos mimos para acompañar la historia'],SORPRESA=[2021,2022,'Más sorpresas para tu sorpresa, y envío gratis'],KINDLE=[2123,2125,'Hecha para quienes leen en Kindle, y con envío gratis'];
var TEMAS=[
[/perr[ou]|canin/,'¡Guau! Digo… ¡cuac! Esta historia deja huellitas.',[[3829,0,'Tiene una huellita, como su protagonista'],[3844,0,'Un osito para una historia tierna']],FELIZ],
[/\bgat[ou]/,'Un gato ayudante y un misterio. ¡Cuac! Digo, ¡miau!',[[3829,0,'Con huellita, por el gato ayudante'],[3800,0,'Trae un gato negro entre sus dibujos']],SPA],
[/toda la familia/,'Susto del bueno, para leer en patota. ¡Cuac!',[[3812,0,'Fantasmitas simpáticos para el ambiente'],[2018,0,'Un patito para apretar en las partes de susto'],[3844,0,'Un osito que abraza al libro']],LINTERNA],
[/primavera|jardín/,'Huele a flores por aquí.',[[2395,0,'Verde y fresquito, como la primavera'],[3828,0,'Del color de un cielo despejado'],[4045,0,'Flores por todos lados']],AMOR],
[/holocausto|guerra|nazi/,'Esta historia se lee con calma. Yo te acompaño.',[[2396,0,'Algo calentito para leer con pausa'],[3950,0,'Un mensajito de apoyo para los capítulos tristes'],[3828,0,'Un abrazo tejido para tu libro']],SORPRESA],
[/navid/,'¡Ya huele a Navidad! Falta el regalo.',[[3838,0,'Tu libro queda envuelto como regalo'],[3808,0,'Chalecos y libros para el frío'],[3847,0,'Con su cinta, listo para el árbol']],FELIZ],
[/alicia|academia|internado/,'Bibliotecas antiguas, secretos y tinta. Me gusta.',[[4036,0,'Para quien prefiere la biblioteca a la fiesta'],[4048,0,'Rosas negras y libros prohibidos'],[3800,0,'Un toque de hechizo para estudiar']],LINTERNA],
[/mafia|erótic|bdsm|dark romance|placer culposo/,'Yo me tapo los ojitos. Tú llévalo con estilo.',[[4054,0,'Calaveras y sombras para tu lectura'],[4035,0,'Eres oficialmente del club Dark Romance'],[3804,0,'Patitos diablillos para un libro travieso'],[4048,0,'«Good girls read bad books», dicho y hecho'],[2093,0,'Un motorista de casco que cuida tus libros']],REGALON],
[/bruj|maldici|hechi|magia oscura/,'Preparé una poción. Es jugo, pero no le digas a nadie.',[[3816,0,'Calderos y fantasmitas para tu poción'],[2159,2163,'Te cuida de los hechizos del libro'],[3800,0,'Sombrero, gato negro y caldero']],LINTERNA],
[/vikingo|nórdic|celta|egipto|torneo|reinar|reyes|gobernante|avalon/,'¡Yo llevo la corona! Tú, el anillo.',[[2159,2165,'Un anillo digno de la corte'],[4042,0,'Para llevar leyendas a todas partes'],[3816,0,'Pociones para antes de la batalla']],SORPRESA],
[/vampir|terror|gótic|lúgubre|horror/,'Deja la luz encendida. Por mí, digo.',[[3812,0,'Fantasmas y ataúdes para el ambiente'],[4048,0,'Velas, rosas negras y libros oscuros'],[3804,0,'Un vaso con diablillos para el susto']],LINTERNA],
[/cuento de hadas|rapunzel|blancanieves|la bella y la bestia/,'Había una vez un libro con muchísimo estilo…',[[4042,0,'Lomos de cuentos clásicos por fuera, el tuyo por dentro'],[2159,2167,'Para la protagonista de tu cuento'],[2159,2164,'Como la rosa del cuento']],REGALON],
[/\bfaes?\b|hadas|elfos/,'Cuidado con lo que prometes a un hada.',[[2159,2161,'Un anillo digno de los elfos'],[4042,0,'Cuentos de hadas para llevar al hombro'],[3816,0,'Pociones para cruzar al otro reino']],REGALON],
[/espacial|distóp|ciencia ficción|androide/,'Abróchate el cinturón: despegamos.',[[2028,0,'Marca la página antes de despegar'],[4036,0,'Para leer lejos de todo el planeta'],[2396,0,'Combustible para el viaje']],LINTERNA],
[/cozy|otoñ|acogedor|librería|cottagecore/,'Mantita, algo rico y cero apuro.',[[3521,0,'Una tacita de café que marca la página'],[3821,0,'Libros y otoño en un mismo vaso'],[3844,0,'Un osito calentito para tu libro'],[4092,0,'Un patito tejido para una tarde sin apuro'],[3808,0,'Para una tarde de chaleco y manta'],[3598,0,'Tonos de otoño para leer sin prisa']],SPA],
[/thriller|misterio|suspenso/,'Traje mi lupa. Que nadie salga de la habitación.',[[4036,0,'Para que nadie interrumpa la investigación'],[2396,0,'Café, porque hoy no se duerme'],[2148,0,'Para no perder ninguna pista'],[3812,0,'Un poquito de susto en el vaso']],LINTERNA],
[/bridgerton|victorian|de época|clásico|romanticismo/,'Me pongo la humita y te espero en el baile.',[[4051,0,'De Orgullo y Prejuicio, para otra historia de época'],[4045,0,'Un clásico al hombro'],[2296,0,'Con perlas, lista para el baile']],AMOR],
[/feminis|mujeres fuertes|poder femenino/,'Mujeres fuertes, historias inolvidables.',[[4045,0,'«Little Women», mujeres con historia propia'],[3950,0,'«Eres mi protagonista favorita», dice'],[3263,3266,'«Hot girls read», bien dicho']],REGALON],
[/italia|verano|riviera/,'Sol, sombrero y un buen libro.',[[2395,0,'Algo helado para el verano de tu libro'],[3828,0,'Del color del cielo de vacaciones'],[2296,0,'Para pasear con tu libro']],SPA],
[/comedia|cómic|humor|citas falsas|fake dat/,'Esto se lee como película. ¡Yo pongo el pop corn!',[[3835,0,'Pop corn para tu comedia romántica'],[3841,0,'Papitas con ketchup, para picar entre risas'],[4039,0,'Corazones y libros por todas partes']],FELIZ],
[/histórica|histórico|vintage/,'Me pongo la humita y viajamos en el tiempo.',[[4045,0,'Un clásico para llevar tu novela'],[4051,0,'Protege tu viaje al pasado'],[3602,0,'Anteojos y libros para una lectura con calma']],REGALON],
[/enemies|rival/,'Se odian… se odian… ¡ay, se besaron!',[[3804,0,'Angelitos y diablillos, como ellos dos'],[3832,0,'Para cuando por fin se besen'],[4048,0,'Para quien prefiere a los complicados']],AMOR],
[/fantas|magia|mitolog/,'Hadas, reinos y secretos. ¡Vamos!',[[4042,0,'Un librero de cuentos para tu aventura'],[2139,0,'Una snitch tejida que atrapa la página'],[2159,2160,'Un anillo de otro mundo']],SORPRESA],
[/romance|amor/,'Para suspirar entre páginas. Trae pañuelos.',[[4039,0,'Tu lenguaje del amor son los libros'],[3832,0,'Un corazón que abraza tu libro'],[2296,0,'Cabe el libro si es pequeño, y es muy romántica'],[3602,0,'Rosado, para suspirar con algo rico']],AMOR],
[/./,'Yo le pondría esto al lado.',[[4092,0,'Un patito dormilón que abraza tu libro'],[2148,0,'Un patito cuelga cuando cierras el libro'],[3527,0,'Para quien siempre compra otro libro'],[2028,0,'Un marcapáginas sorpresa para un libro sorpresa'],[3947,0,'Más sorpresitas para tu sorpresa']],SORPRESA]];
var KINDLES=[[3607,0,'Una casita del bosque para tu Kindle'],[3575,0,'Tu Kindle, listo para la función'],[2574,2577,'Un abrigo tejido para tu Kindle'],[2574,2575,'Un abrigo tejido para tu Kindle']];
function buscar(i){return P.libros().filter(function(l){return l.i===i})[0]}
function elegir(l){
  var t=[l.n,l.h.join(' '),l.k,l.c.join(' ')].join(' ').toLowerCase(),mios,r=[],grupos={},caja;
  if(l.t==='e')t=t.replace(/clásicos?/g,'');mios=TEMAS.filter(function(x){return x[0].test(t)});
  function cabe(x){return CARRITO.hay(x[0],x[1])&&!CARRITO.tiene(x[0])}
  function sumar(x){var a=buscar(x[0]);if(r.length<2&&cabe(x)&&!grupos[a.g]){grupos[a.g]=1;r.push({l:a,o:x[1],m:x[2]});return true}}
  if(l.t==='e')KINDLES.slice(l.i%2).concat(KINDLES).some(sumar);
  mios.forEach(function(x){var g=l.i%x[2].length;x[2].slice(g).concat(x[2].slice(0,g)).forEach(sumar)});
  (l.t==='e'?[KINDLE]:[]).concat(mios.map(function(x){return x[3]}),[SORPRESA]).some(function(x){return cabe(x)&&(caja=x)});
  if(caja)r.push({l:buscar(caja[0]),o:caja[1],m:caja[2]});
  return {f:mios[0][1],r:r};
}
function nombre(x){var o=CARRITO.opcion(x.l.i,x.o);return P.corto(x.l)+(o?', '+(x.l.t==='c'||x.l.g==='kindle'?o.n.toLowerCase().replace(' · ',' '):o.n):'')}
function dibujo(l){return '<img src="'+P.recorte(l)+'" alt="">'}
function filas(r){return '<ul>'+r.map(function(x){return '<li>'+dibujo(x.l)+'<div><button type="button" class="mnombre" data-ver="'+x.l.i+'">'+P.esc(nombre(x))+'</button><p class="porque">'+P.esc(x.m)+'</p><p class="precio">'+P.pesos(CARRITO.precio(x.l.i,x.o))+'</p></div><button type="button" class="sumar" data-sumar="'+x.l.i+'" data-op="'+x.o+'" data-que="'+P.esc(nombre(x))+'">Sumar</button></li>'}).join('')+'</ul>'}
/* dentro de la ficha del libro */
function enFicha(l){var e=elegir(l);return e.r.length?'<div class="junto"><h3>Patito lo combinaría con</h3>'+filas(e.r)+'</div>':''}
function pie(){
  var f=trio.filter(function(x){return !CARRITO.linea(x.l.i,x.o)}),s=f.reduce(function(a,x){return a+CARRITO.precio(x.l.i,x.o)},0),b=$('com-todo');
  b.hidden=f.length<2;b.textContent='Sumar '+(f.length===3?'los tres':'los dos')+' por '+P.pesos(s);
  d.querySelectorAll('.com-mesa [data-m]').forEach(function(e){e.classList.toggle('va',!!CARRITO.linea(+e.dataset.m,+e.dataset.o))});
}
function abrir(l){
  var e=elegir(l);if(!e.r.length)return;libro=l;trio=e.r;
  $('com-frase').textContent=e.f;$('com-dice').textContent=P.corto(l)+' ya está en tu carrito.';
  $('com-mesa').innerHTML='<div class="com-libro">'+P.mini(l)+'</div>'+trio.map(function(x){return '<div class="com-cosa" data-m="'+x.l.i+'" data-o="'+x.o+'">'+dibujo(x.l)+'</div>'}).join('');
  $('com-lista').innerHTML=filas(trio);CARRITO.marcar();pie();
  if(!d.open)d.showModal();d.scrollTop=0;$('com-titulo').focus({preventScroll:true});
}
d.addEventListener('click',function(e){
  if(e.target===d||e.target.closest('[data-salir]'))return d.close();
  if(e.target.closest('#com-todo')){trio.forEach(function(x){CARRITO.sumar(x.l.i,x.o)});P.sonar('plop');$('com-ver').focus()}
  if(e.target.closest('#com-ver')){d.close();CARRITO.abrir()}
});
window.COMBINA={abrir:abrir,enFicha:enFicha,elegir:elegir,pie:function(){if(d.open)pie()},cerrar:function(){if(d.open)d.close()}};
})();
