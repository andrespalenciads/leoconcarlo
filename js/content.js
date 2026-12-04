/* =========================================================
   CONTENIDO DE LECTURA — aquí se agregan cuentos, historias, párrafos y frases.
   Niveles (letras que ya conoce):
     1 = vocales + m p s l      2 = + t n d       3 = + r c b f
     4 = + g j v ñ ll ch h y z q   5 = todas (trabadas, textos largos)
   Formato de un texto:
     { id, t: "Título", cat: "cuento" | "historia" | "parrafo", lvl, e: "emoji",
       text: "Párrafo 1\nPárrafo 2", q: ["pregunta para el resumen", ...], w: ["palabras", "clave"] }
   ========================================================= */

const LETTERS = [
  { l: "a", w: ["ala", "uva"], e: "🪽" }, { l: "e", w: ["elefante", "estrella"], e: "🐘" }, { l: "i", w: ["isla", "iglú"], e: "🏝️" },
  { l: "o", w: ["oso", "ojo"], e: "🐻" }, { l: "u", w: ["uva", "uña"], e: "🍇" },
  { l: "m", w: ["mamá", "mesa", "mono", "mula"], e: "👩" }, { l: "p", w: ["papá", "pato", "pelo", "pipa"], e: "👨" },
  { l: "s", w: ["sapo", "sopa", "sol", "silla"], e: "🐸" }, { l: "l", w: ["luna", "lupa", "lima", "loma"], e: "🌙" },
  { l: "t", w: ["tomate", "tapa", "té", "tela"], e: "🍅" }, { l: "n", w: ["nube", "nido", "nariz", "nene"], e: "☁️" },
  { l: "d", w: ["dado", "dedo", "dulce", "día"], e: "🎲" }, { l: "r", w: ["ratón", "rosa", "río", "perro"], e: "🐭" },
  { l: "c", w: ["casa", "cama", "copa", "cuna"], e: "🏠" }, { l: "b", w: ["bebé", "bota", "bus", "bola"], e: "👶" },
  { l: "f", w: ["foca", "fresa", "foto", "faro"], e: "🦭" }, { l: "g", w: ["gato", "gota", "goma", "gusano"], e: "🐱" },
  { l: "j", w: ["jirafa", "jugo", "jabón", "ajo"], e: "🦒" }, { l: "v", w: ["vaca", "vela", "vaso", "uva"], e: "🐮" },
  { l: "ñ", w: ["niña", "piña", "uña", "araña"], e: "🍍" }, { l: "ll", w: ["llave", "lluvia", "pollo", "silla"], e: "🔑" },
  { l: "ch", w: ["chocolate", "coche", "leche", "chivo"], e: "🍫" }, { l: "h", w: ["helado", "hoja", "huevo", "hilo"], e: "🍦" },
  { l: "y", w: ["yoyo", "yate", "payaso", "rey"], e: "🪀" }, { l: "z", w: ["zapato", "zorro", "taza", "pez"], e: "👞" },
  { l: "q", w: ["queso", "quinua", "paquete", "mosquito"], e: "🧀" }, { l: "k", w: ["kiwi", "koala", "kilo", "karate"], e: "🥝" },
  { l: "x", w: ["taxi", "éxito", "examen", "saxofón"], e: "🚕" }, { l: "w", w: ["wafle", "kiwi", "web", "Walter"], e: "🧇" },
  { l: "rr", w: ["perro", "carro", "torre", "gorra"], e: "🐶" },
  { l: "bl br", w: ["blusa", "brazo", "libro", "cable"], e: "📚" }, { l: "pl pr", w: ["plato", "primo", "planta", "prado"], e: "🍽️" },
  { l: "cl cr", w: ["clavo", "crema", "clase", "cruz"], e: "✝️" }, { l: "fl fr", w: ["flor", "fresa", "flauta", "frío"], e: "🌸" },
  { l: "gl gr", w: ["globo", "grillo", "regla", "grande"], e: "🎈" }, { l: "tr dr", w: ["tren", "tres", "dragón", "piedra"], e: "🚂" },
];

/* Palabras para tarjetas del método Filadelfia (se muestran en grupos de 5) */
const WORDSETS = [
  { id: "familia", t: "Mi familia", e: "👨‍👩‍👧", w: [["mamá", "👩"], ["papá", "👨"], ["bebé", "👶"], ["abuela", "👵"], ["abuelo", "👴"], ["hermana", "👧"], ["hermano", "👦"], ["tía", "👩‍🦰"], ["tío", "👨‍🦱"], ["familia", "👨‍👩‍👧"]] },
  { id: "animales", t: "Animales", e: "🐶", w: [["perro", "🐶"], ["gato", "🐱"], ["pato", "🦆"], ["vaca", "🐮"], ["oso", "🐻"], ["sapo", "🐸"], ["mono", "🐵"], ["pez", "🐟"], ["león", "🦁"], ["ratón", "🐭"]] },
  { id: "cuerpo", t: "Mi cuerpo", e: "🧒", w: [["mano", "✋"], ["pie", "🦶"], ["ojo", "👁️"], ["boca", "👄"], ["nariz", "👃"], ["oreja", "👂"], ["dedo", "☝️"], ["pelo", "💇‍♀️"], ["diente", "🦷"], ["brazo", "💪"]] },
  { id: "casa", t: "Mi casa", e: "🏠", w: [["casa", "🏠"], ["cama", "🛏️"], ["mesa", "🍽️"], ["silla", "🪑"], ["puerta", "🚪"], ["ventana", "🪟"], ["lámpara", "💡"], ["sofá", "🛋️"], ["taza", "☕"], ["llave", "🔑"]] },
  { id: "comida", t: "Comida", e: "🍎", w: [["sopa", "🍲"], ["pan", "🍞"], ["leche", "🥛"], ["queso", "🧀"], ["arepa", "🫓"], ["huevo", "🥚"], ["manzana", "🍎"], ["banano", "🍌"], ["arroz", "🍚"], ["jugo", "🧃"]] },
  { id: "colores", t: "Colores", e: "🎨", w: [["rojo", "🔴"], ["azul", "🔵"], ["verde", "🟢"], ["amarillo", "🟡"], ["morado", "🟣"], ["rosado", "🩷"], ["negro", "⚫"], ["blanco", "⚪"], ["café", "🟤"], ["naranja", "🟠"]] },
  { id: "colegio", t: "Mi colegio", e: "🏫", w: [["lápiz", "✏️"], ["libro", "📕"], ["cuaderno", "📓"], ["maleta", "🎒"], ["regla", "📏"], ["tijeras", "✂️"], ["colores", "🖍️"], ["profesora", "👩‍🏫"], ["tablero", "🧑‍🏫"], ["amigo", "🤝"]] },
  { id: "naturaleza", t: "Naturaleza", e: "🌳", w: [["sol", "☀️"], ["luna", "🌙"], ["nube", "☁️"], ["lluvia", "🌧️"], ["flor", "🌸"], ["árbol", "🌳"], ["río", "🏞️"], ["mar", "🌊"], ["estrella", "⭐"], ["montaña", "⛰️"]] },
  { id: "acciones", t: "Acciones", e: "🏃‍♀️", w: [["leer", "📖"], ["saltar", "🦘"], ["comer", "🍽️"], ["dormir", "😴"], ["correr", "🏃‍♀️"], ["cantar", "🎤"], ["pintar", "🎨"], ["nadar", "🏊‍♀️"], ["jugar", "🧸"], ["rezar", "🙏"]] },
  { id: "fe", t: "Fe y Carlo", e: "✝️", w: [["Dios", "✨"], ["Jesús", "✝️"], ["María", "💙"], ["iglesia", "⛪"], ["ángel", "👼"], ["oración", "🙏"], ["amor", "❤️"], ["cielo", "☁️"], ["rosario", "📿"], ["santo", "😇"]] },
  { id: "transporte", t: "Transporte", e: "🚌", w: [["bus", "🚌"], ["carro", "🚗"], ["tren", "🚂"], ["avión", "✈️"], ["barco", "⛵"], ["moto", "🏍️"], ["bicicleta", "🚲"], ["taxi", "🚕"], ["cohete", "🚀"], ["metro", "🚇"]] },
  { id: "ropa", t: "Ropa", e: "👗", w: [["vestido", "👗"], ["zapato", "👞"], ["media", "🧦"], ["camisa", "👕"], ["falda", "🩱"], ["gorra", "🧢"], ["bufanda", "🧣"], ["sombrero", "👒"], ["pijama", "🛌"], ["botas", "👢"]] },
];

/* ---------------- FRASES por nivel ---------------- */
const FRASES = {
  1: [
    "Mi mamá me ama.", "Amo a mi mamá.", "Mi papá me mima.", "Papá ama a mamá.", "Susi usa la lupa.", "Lola lame la paleta.",
    "El oso sale al sol.", "Lupe pela la papa.", "Mimí es mi muñeca.", "La mula es mía.", "Pepe pisa la loma.", "Sale el sol.",
    "Mi mamá pela la papa.", "Ema usa la pala.", "La sopa es mía.", "Lalo ama la sopa.", "Mi oso es suave.", "El sapo sale.",
    "Mamá pasea a Lulú.", "Lili sube a la loma.", "Paula me ama.", "El mapa es de papá.", "Susi pisa el palo.", "Mi mula es lela.",
    "Pipe pela la lima.", "Pepa ama el mimo.", "Mi mamá es sola mía.", "Lulú es mi osa.", "La mesa es de Ema.", "El sol sale de la loma.",
    "Ese oso es de Paola.", "Mimí lame su pelo.", "Sus papás me aman.", "El pomo es de Lola.", "Mamá sopla la sopa.",
  ],
  2: [
    "Tomás toma la sopa.", "La nena tiene un dado.", "Nadia tiene una nube de algodón.", "El pato nada en el lado.", "Dani tapa la olla.",
    "Mi tío tiene una moto.", "La tina está llena.", "Ana toma té con su tía.", "Toño tiene un dedo pintado.", "El enano sale de la tienda.",
    "Tito toma la lata.", "La moneda es de Nino.", "Un pato nada en el estanque.", "Diana saluda a su amiga Ana.", "Mi mano toma la tapa.",
    "El nido está en el palo.", "La tía de Dina usa anteojos.", "Daniel pinta un mono.", "Tina tiene una muñeca de tela.", "Mamá tiende la sábana.",
    "Toda la tarde nadé.", "El dado da un seis.", "Nati pinta la nube.", "Un mono tomó mi tomate.", "Ese tomate es de Toto.",
    "La pata tiene patitos.", "Nadie nada tan lento.", "Dame la mano, Ana.", "Mi diente se mueve.", "El enano duda.",
  ],
  3: [
    "Rosa riega las flores.", "El ratón come queso en la cocina.", "Carlos corre con su perro.", "La foca baila en el mar.",
    "Rita bebe café con leche.", "El burro carga la carreta.", "La rana canta en el río.", "Beto recorta una corona.", "Felipe pinta un faro rojo.",
    "Mi abuela cocina arroz con pollo.", "La bebé tiene una bota roja.", "Ramón come una banana.", "El caracol camina despacio.",
    "La cabra come en el campo.", "Fabio fue a la feria.", "El barco sale del muelle.", "Camila cuida a su conejo.", "La rosa es roja.",
    "Ricardo toca el tambor.", "Una foto de mi familia.", "El cocodrilo nada en el río.", "Bárbara busca su bufanda.", "La cometa sube alto.",
    "Mi casa tiene una puerta café.", "El carro de Rafa es rápido.", "Federico come frutas.", "La burbuja se rompió.", "Corre, corre, ratoncito.",
    "Mi amiga se llama Sofía.", "La abeja busca flores.", "El bebé duerme en su cuna.", "Rubén come fresas con crema.", "Cada mañana rezo con mamá.",
  ],
  4: [
    "La jirafa come hojas del árbol.", "El gato juega con la lana.", "Mi hermano toma jugo de guayaba.", "La lluvia moja la ventana.",
    "Hoy hace un día muy bonito.", "El chivo come hierba en la loma.", "La niña lleva una llave.", "El payaso hace reír a todos.",
    "Valentina usa zapatos nuevos.", "Hay un huevo en el nido.", "El zorro corre por el bosque.", "Me gusta el chocolate caliente.",
    "La gallina pone huevos.", "Mi abuelo toca la guitarra.", "Yolanda come queso con bocadillo.", "La piña es dulce y jugosa.",
    "La ardilla guarda nueces.", "El yate navega en el mar.", "Me lavo las manos con jabón.", "Mi hermana tiene una muñeca de trapo.",
    "El helado de vainilla está frío.", "La lechuza vuela de noche.", "Javier juega fútbol con sus amigos.", "La vaca da leche.",
    "Hoy vamos a la iglesia en familia.", "El niño quiere una cometa.", "El pollito sigue a la gallina.", "La tortuga camina sin prisa.",
    "Me gusta ayudar en casa.", "Las hojas caen del árbol.", "Esta noche hay luna llena.", "El cachorro juega con su pelota.",
    "Quiero mucho a mi familia.", "Guillermo guarda sus juguetes.", "El hipopótamo vive en el agua.", "Ya sé leer muchas palabras.",
  ],
  5: [
    "El tren pasa por el puente de piedra.", "La flor amarilla creció en el jardín.", "Mi primo trajo un libro de dragones.",
    "Las estrellas brillan en el cielo oscuro.", "Gracias, Dios mío, por este día tan bonito.", "El globo azul se fue volando.",
    "Pablo plantó un árbol en el parque.", "La profesora nos leyó un cuento.", "El grillo canta cuando llega la noche.",
    "Brenda se cepilla los dientes tres veces al día.", "Un colibrí tomó néctar de la flor.", "El cóndor vuela sobre las montañas.",
    "Mi abuela prepara arepas muy sabrosas.", "Cuando llueve, me pongo mis botas.", "Compartir con los amigos me hace feliz.",
    "Carlo Acutis amaba las computadoras.", "La Virgen María es nuestra mamá del cielo.", "En Colombia hay montañas, ríos y playas.",
    "Escribo mi nombre con letra cursiva.", "El dragón del cuento era muy amable.", "Antes de dormir, doy gracias a Dios.",
    "La bandera de Colombia es amarilla, azul y roja.", "Las mariposas tienen alas de colores.", "El sapo saltó de piedra en piedra.",
    "Mi familia y yo fuimos al zoológico.", "Leer cuentos me lleva a lugares mágicos.", "Hay que cuidar el agua del planeta.",
    "La tortuga y el conejo hicieron una carrera.", "El delfín rosado vive en el río Amazonas.", "Prometo ser amable con todos.",
    "Mi perro mueve la cola cuando llego.", "Las abejas hacen miel en la colmena.", "El arcoíris salió después de la lluvia.",
    "Cada día aprendo algo nuevo.", "Ayudar a los demás es un regalo.", "Me gusta el olor del pan recién hecho.",
  ],
};

/* Generador de frases infinitas: sujeto + acción, solo con palabras del nivel */
const GEN = {
  1: {
    s: ["Mamá", "Papá", "Susi", "Lola", "Pepe", "Ema", "Lalo", "Mimí", "Paula", "Lupe", "El oso", "La osa", "Mi mamá", "Mi papá", "Ese mono", "La mula", "Pipe", "Lili"],
    p: ["ama a mamá.", "pela la papa.", "pisa el palo.", "sale al sol.", "usa la pala.", "lame la paleta.", "sube a la loma.", "sopla la sopa.", "mima a Susi.",
      "pasea al oso.", "usa la lupa.", "ama la sopa.", "palpa la masa.", "sale de la isla.", "pule la mesa.", "pela la lima.", "asoma el pie.", "me ama."],
  },
  2: {
    s: ["Tomás", "Ana", "Nina", "Dani", "Toño", "La nena", "El enano", "Mi tía", "Mi tío", "Tito", "Diana", "La pata", "Daniel", "Nati", "El pato", "Tina"],
    p: ["toma la sopa.", "nada en el lado.", "tapa la olla.", "tiene un dado.", "pinta una nube.", "toma té.", "mete la mano.", "tiene una moto.", "anota el dato.",
      "salta en la tina.", "tiene un tomate.", "pide una moneda.", "duda un poco.", "pinta el nido.", "da un salto.", "tiende la sábana.", "patina toda la tarde."],
  },
  3: {
    s: ["Rosa", "Carlos", "Rita", "Beto", "Felipe", "Ramón", "Camila", "Fabio", "Mi abuela", "La rana", "El ratón", "La foca", "El burro", "La cabra", "Bárbara", "Ricardo", "La abeja", "El perro"],
    p: ["come una fresa.", "corre por el campo.", "riega las flores.", "canta en el río.", "baila en el mar.", "busca una corona.", "cocina arroz.", "bebe café con leche.",
      "recorta un barco.", "pinta un faro.", "carga la carreta.", "toca el tambor.", "cuida al conejo.", "busca la bufanda.", "come frutas.", "sube a la cama.", "abraza a su amiga."],
  },
  4: {
    s: ["La jirafa", "El gato", "Mi hermano", "Valentina", "El payaso", "La gallina", "Javier", "Yolanda", "El zorro", "La niña", "El chivo", "Guillermo", "La ardilla", "El cachorro", "Mi hermana", "La tortuga"],
    p: ["juega con la lana.", "come hojas verdes.", "toma jugo de guayaba.", "lleva una llave.", "hace reír a todos.", "pone un huevo.", "juega fútbol.", "come queso con bocadillo.",
      "corre por el bosque.", "guarda sus juguetes.", "se lava las manos.", "quiere chocolate.", "mira la lluvia.", "sigue a su mamá.", "camina sin prisa.", "busca nueces."],
  },
  5: {
    s: ["Mi primo", "La profesora", "El grillo", "Brenda", "Pablo", "El cóndor", "Mi abuela", "El dragón", "La mariposa", "El tren", "Mi familia", "El colibrí", "Carlo", "La estrella", "El delfín"],
    p: ["trajo un libro nuevo.", "plantó un árbol.", "vuela sobre las montañas.", "prepara arepas sabrosas.", "brilla en el cielo.", "cruza el puente de piedra.", "canta por la noche.",
      "comparte con sus amigos.", "da gracias a Dios.", "nada en el río grande.", "busca una flor amarilla.", "escribe con letra cursiva.", "ayuda a los demás.", "lee un cuento mágico."],
  },
};

/* ---------------- TEXTOS (cuentos, historias, párrafos) ---------------- */
const QBASE = ["¿Quiénes aparecen?", "¿Qué pasó primero?", "¿Cómo terminó?", "¿Qué aprendiste?"];

const TEXTS = [
  /* ===== NIVEL 1-2: lecturas muy cortas ===== */
  { id: "p-mama", t: "Mi mamá", cat: "parrafo", lvl: 1, e: "👩", text: "Mi mamá me ama. Mi mamá me mima. Amo a mi mamá. Ella me pasea al sol. Mi mamá es mía.", q: ["¿Qué hace mamá?", "¿A quién amas tú?"], w: ["mamá", "ama", "mima", "sol"] },
  { id: "p-oso", t: "El oso de Susi", cat: "parrafo", lvl: 1, e: "🧸", text: "Susi usa su oso. El oso es suave. Susi pasea al oso. El oso sale al sol. Susi ama a su oso.", q: ["¿Cómo es el oso?", "¿Qué hace Susi?"], w: ["Susi", "oso", "suave", "pasea"] },
  { id: "p-lola", t: "Lola y la paleta", cat: "parrafo", lvl: 1, e: "🍭", text: "Lola tiene una paleta. Lola lame la paleta. La paleta es de limón. Lola le da a Pepe. Pepe lame la paleta. Lola es amable.", q: ["¿De qué es la paleta?", "¿Qué hizo Lola con Pepe?"], w: ["Lola", "paleta", "lame", "limón"] },
  { id: "p-sapo", t: "El sapo Pepe", cat: "parrafo", lvl: 1, e: "🐸", text: "Pepe es un sapo. Pepe sale al sol. Pepe salta a la loma. Pepe mira a la mula. La mula se asoma. Pepe salta y se va.", q: ["¿Quién es Pepe?", "¿A quién mira Pepe?"], w: ["sapo", "salta", "loma", "mula"] },
  { id: "p-sopa", t: "La sopa de papá", cat: "parrafo", lvl: 1, e: "🍲", text: "Papá pela la papa. Mamá pela la lima. La sopa sale. Papá sopla la sopa. Ema asoma su paladar. ¡La sopa es sabrosa!", q: ["¿Qué pela papá?", "¿Cómo es la sopa?"], w: ["papá", "papa", "sopa", "sopla"] },
  { id: "p-nube", t: "La nube Nina", cat: "parrafo", lvl: 2, e: "☁️", text: "Nina es una nube. Nina pasea toda la tarde. Nina tapa el sol. Un pato mira a Nina. La nube suelta una gota. ¡Plin! El pato nada.", q: ["¿Quién es Nina?", "¿Qué hizo el pato?"], w: ["nube", "tarde", "tapa", "nada"] },
  { id: "p-tomate", t: "El tomate de Toño", cat: "parrafo", lvl: 2, e: "🍅", text: "Toño tiene un tomate. El tomate es de su mata. Toño lo lava en la tina. Toño lo pone en la mesa. Mamá lo pela. Todos comen tomate.", q: ["¿De dónde salió el tomate?", "¿Qué hizo mamá?"], w: ["tomate", "mata", "tina", "mesa"] },
  { id: "p-dado", t: "El dado de Dani", cat: "parrafo", lvl: 2, e: "🎲", text: "Dani tiene un dado. Dani lanza el dado. El dado da un seis. Dani salta de emoción. Ana lanza el dado. El dado da un uno. Ana y Dani se ríen.", q: ["¿Qué número le salió a Dani?", "¿Qué hicieron al final?"], w: ["dado", "lanza", "seis", "emoción"] },
  { id: "p-patos", t: "Los patitos", cat: "parrafo", lvl: 2, e: "🦆", text: "La pata tiene siete patitos. Todos nadan en el estanque. Un patito se queda atrás. La pata lo mira. El patito nada y nada. Al final, todos están unidos.", q: ["¿Cuántos patitos hay?", "¿Qué le pasó a un patito?"], w: ["pata", "patitos", "nadan", "estanque"] },

  /* ===== PÁRRAFOS NIVEL 3-4 ===== */
  { id: "p-perro", t: "Mi perro Rocky", cat: "parrafo", lvl: 3, e: "🐶", text: "Tengo un perro que se llama Rocky. Rocky es café y tiene una cola larga. Cada mañana corre a saludarme. Le gusta jugar con su pelota roja. Por la noche duerme cerca de mi cama.", q: ["¿Cómo es Rocky?", "¿Con qué le gusta jugar?", "¿Dónde duerme?"], w: ["perro", "cola", "pelota", "mañana"] },
  { id: "p-colegio", t: "Mi colegio", cat: "parrafo", lvl: 3, e: "🏫", text: "Mi colegio es grande y bonito. En mi salón hay mesas de colores. Mi profesora nos lee cuentos. En el recreo como fruta con mis amigas. Me gusta mucho aprender cosas nuevas.", q: ["¿Cómo es el colegio?", "¿Qué hace en el recreo?"], w: ["colegio", "profesora", "recreo", "amigas"] },
  { id: "p-abuela", t: "La cocina de la abuela", cat: "parrafo", lvl: 3, e: "👵", text: "Los domingos vamos a la casa de mi abuela. Ella cocina arroz con pollo y arepas. Yo le ayudo a poner la mesa. Comemos todos juntos y reímos mucho. Al final, la abuela nos da un beso.", q: ["¿Qué día van donde la abuela?", "¿Qué cocina la abuela?", "¿Cómo ayuda la niña?"], w: ["domingos", "abuela", "arepas", "juntos"] },
  { id: "p-lluvia", t: "Un día de lluvia", cat: "parrafo", lvl: 4, e: "🌧️", text: "Hoy llueve mucho en Bogotá. Las gotas golpean la ventana. Me pongo mis botas amarillas y mi chaqueta. Mamá y yo saltamos en los charcos. Después tomamos chocolate caliente con queso.", q: ["¿Qué se puso la niña?", "¿Qué hicieron en los charcos?", "¿Qué tomaron al final?"], w: ["lluvia", "botas", "charcos", "chocolate"] },
  { id: "p-jardin", t: "El jardín", cat: "parrafo", lvl: 4, e: "🌻", text: "En mi casa hay un jardín pequeño. Allí crecen girasoles y rosas. Cada tarde riego las plantas con mi papá. A veces llegan colibríes a tomar néctar. El jardín me hace sentir feliz.", q: ["¿Qué flores hay?", "¿Qué animales llegan?", "¿Cómo se siente la niña?"], w: ["jardín", "girasoles", "riego", "colibríes"] },
  { id: "p-misa", t: "Domingo en familia", cat: "parrafo", lvl: 4, e: "⛪", text: "Los domingos vamos a misa en familia. En la iglesia cantamos y rezamos. Le doy gracias a Jesús por mi familia. Al salir, compramos pan y jugamos en el parque. Es mi día favorito.", q: ["¿A dónde van los domingos?", "¿Por qué da gracias la niña?", "¿Qué hacen al salir?"], w: ["domingo", "iglesia", "rezamos", "parque"] },
  { id: "p-cumple", t: "Mi cumpleaños", cat: "parrafo", lvl: 4, e: "🎂", text: "Mañana es mi cumpleaños. Voy a cumplir siete años. Mamá hará una torta de chocolate. Vendrán mis primos y mis amigas. Vamos a jugar, cantar y reventar globos.", q: ["¿Cuántos años va a cumplir?", "¿De qué será la torta?", "¿Quiénes vendrán?"], w: ["cumpleaños", "torta", "primos", "globos"] },
  { id: "p-mar", t: "Las vacaciones en el mar", cat: "parrafo", lvl: 5, e: "🏖️", text: "En vacaciones fuimos a Santa Marta. El mar era azul y las olas eran grandes. Hice un castillo de arena con mi papá. Vi cangrejos que caminaban de lado. Por la noche miramos las estrellas en la playa.", q: ["¿A dónde fueron?", "¿Qué construyó?", "¿Qué animales vio?"], w: ["vacaciones", "castillo", "cangrejos", "estrellas"] },
  { id: "p-dientes", t: "Cuido mis dientes", cat: "parrafo", lvl: 4, e: "🦷", text: "Me cepillo los dientes tres veces al día. Uso un cepillo pequeño y crema dental. Cepillo arriba, abajo y por dentro. Después me enjuago la boca con agua. Así mis dientes están limpios y fuertes.", q: ["¿Cuántas veces se cepilla?", "¿Qué usa para cepillarse?"], w: ["cepillo", "dientes", "crema", "limpios"] },
  { id: "p-bici", t: "Mi bicicleta", cat: "parrafo", lvl: 5, e: "🚲", text: "Mi bicicleta es morada y tiene una canasta. Al principio me caía mucho. Papá me sostenía por detrás. Un día me soltó y yo seguí pedaleando. ¡Grité de alegría porque ya sabía montar!", q: ["¿Cómo es la bicicleta?", "¿Quién la ayudaba?", "¿Por qué gritó de alegría?"], w: ["bicicleta", "canasta", "pedaleando", "alegría"] },
  { id: "p-mercado", t: "En el mercado", cat: "parrafo", lvl: 4, e: "🧺", text: "Fui al mercado con mi abuelo. Había frutas de muchos colores. Compramos mangos, piñas y guayabas. El señor de la tienda me regaló una mandarina. Le di las gracias con una sonrisa.", q: ["¿Con quién fue?", "¿Qué compraron?", "¿Qué le regalaron?"], w: ["mercado", "frutas", "guayabas", "mandarina"] },
  { id: "p-noche", t: "Antes de dormir", cat: "parrafo", lvl: 4, e: "🌙", text: "Antes de dormir me pongo la pijama. Me lavo los dientes y escojo un cuento. Papá me lee y yo miro los dibujos. Luego rezamos juntos y le doy un abrazo. Cierro los ojos y sueño bonito.", q: ["¿Qué hace antes de dormir?", "¿Quién le lee?"], w: ["pijama", "cuento", "rezamos", "abrazo"] },
  { id: "p-amiga", t: "Una amiga nueva", cat: "parrafo", lvl: 4, e: "🤝", text: "Hoy llegó una niña nueva al salón. Se llama Lucía y estaba un poco triste. Yo me senté a su lado y le presté mis colores. En el recreo jugamos a la cuerda. Ahora Lucía es mi amiga.", q: ["¿Cómo se llama la niña nueva?", "¿Cómo la ayudó?", "¿Qué jugaron?"], w: ["salón", "triste", "colores", "amiga"] },

  /* ===== CUENTOS ===== */
  {
    id: "c-liebre", t: "La liebre y la tortuga", cat: "cuento", lvl: 4, e: "🐢",
    text: "Había una vez una liebre muy rápida. Siempre se burlaba de la tortuga porque caminaba despacio.\nUn día la tortuga le dijo: «Hagamos una carrera». La liebre se rió mucho y aceptó.\nLa liebre corrió y corrió. Como iba muy adelante, se acostó a dormir debajo de un árbol.\nLa tortuga siguió caminando sin parar, paso a paso.\nCuando la liebre despertó, la tortuga ya estaba llegando a la meta. ¡La tortuga ganó la carrera!",
    q: ["¿Por qué se burlaba la liebre?", "¿Qué hizo la liebre en la carrera?", "¿Quién ganó y por qué?", "¿Qué aprendiste?"], w: ["liebre", "tortuga", "carrera", "despacio", "meta"],
  },
  {
    id: "c-leon", t: "El león y el ratón", cat: "cuento", lvl: 4, e: "🦁",
    text: "Un león dormía en la selva. Un ratoncito pasó corriendo y le tocó la nariz.\nEl león despertó y atrapó al ratón con su pata. «Por favor, déjame ir», dijo el ratón. «Algún día te ayudaré».\nEl león se rió, pero lo dejó ir.\nDías después, el león cayó en una red de cazadores. Rugió y rugió, pero no podía salir.\nEl ratón lo escuchó, corrió hasta la red y la mordió hasta romperla. El león quedó libre y le dio las gracias a su pequeño amigo.",
    q: ["¿Qué hizo el ratón al principio?", "¿Qué le pasó al león después?", "¿Cómo lo ayudó el ratón?", "¿Qué aprendiste?"], w: ["león", "ratoncito", "selva", "red", "amigo"],
  },
  {
    id: "c-hormiga", t: "La cigarra y la hormiga", cat: "cuento", lvl: 4, e: "🐜",
    text: "En verano, la hormiga trabajaba todo el día. Llevaba semillas y hojas a su casa.\nLa cigarra, en cambio, cantaba y descansaba debajo de una hoja. «¿Por qué trabajas tanto?», le preguntaba.\n«Estoy guardando comida para cuando llegue el frío», respondía la hormiga.\nCuando llegaron las lluvias y el frío, la cigarra no tenía nada que comer.\nTocó la puerta de la hormiga. La hormiga le compartió su comida, y la cigarra aprendió que también hay que trabajar y guardar.",
    q: ["¿Qué hacía la hormiga?", "¿Qué hacía la cigarra?", "¿Qué pasó cuando llegó el frío?", "¿Qué aprendiste?"], w: ["hormiga", "cigarra", "verano", "semillas", "compartió"],
  },
  {
    id: "c-cuervo", t: "El cuervo y la jarra", cat: "cuento", lvl: 4, e: "🐦‍⬛",
    text: "Un cuervo tenía mucha sed. Buscó agua por todas partes.\nPor fin encontró una jarra, pero el agua estaba muy abajo. Su pico no alcanzaba.\nEl cuervo pensó y pensó. Entonces tuvo una idea: echó una piedrita dentro de la jarra.\nLuego echó otra, y otra, y otra más. Poco a poco el agua subió.\nCuando el agua llegó arriba, el cuervo bebió feliz. Pensar con calma lo ayudó.",
    q: ["¿Qué problema tenía el cuervo?", "¿Qué idea tuvo?", "¿Qué aprendiste?"], w: ["cuervo", "jarra", "piedrita", "pico", "sed"],
  },
  {
    id: "c-pastor", t: "El pastorcito y el lobo", cat: "cuento", lvl: 4, e: "🐑",
    text: "Pedro cuidaba ovejas en la montaña. Un día, por aburrido, gritó: «¡El lobo, viene el lobo!».\nLos vecinos subieron corriendo a ayudarlo, pero no había ningún lobo. Pedro se rió.\nAl otro día hizo la misma broma. Los vecinos subieron otra vez y se enojaron.\nUna tarde, el lobo llegó de verdad. Pedro gritó y gritó, pero nadie le creyó.\nPedro aprendió que siempre hay que decir la verdad.",
    q: ["¿Qué broma hacía Pedro?", "¿Qué pasó cuando llegó el lobo de verdad?", "¿Qué aprendiste?"], w: ["pastorcito", "ovejas", "lobo", "vecinos", "verdad"],
  },
  {
    id: "c-cerditos", t: "Los tres cerditos", cat: "cuento", lvl: 4, e: "🐷",
    text: "Tres cerditos hermanos querían tener su propia casa.\nEl primero hizo una casa de paja. El segundo hizo una casa de palos. El tercero trabajó mucho e hizo una casa de ladrillos.\nLlegó el lobo y sopló la casa de paja. ¡Se cayó! Luego sopló la casa de palos. ¡También se cayó!\nLos cerditos corrieron a la casa de ladrillos. El lobo sopló y sopló, pero la casa no se movió.\nLos tres hermanos quedaron a salvo y aprendieron que el trabajo bien hecho vale la pena.",
    q: ["¿De qué era cada casa?", "¿Qué hizo el lobo?", "¿Qué casa resistió?", "¿Qué aprendiste?"], w: ["cerditos", "paja", "ladrillos", "lobo", "sopló"],
  },
  {
    id: "c-gallinita", t: "La gallinita roja", cat: "cuento", lvl: 4, e: "🐔",
    text: "Una gallinita roja encontró unos granos de trigo. «¿Quién me ayuda a sembrarlos?», preguntó.\n«Yo no», dijo el gato. «Yo no», dijo el perro. «Yo no», dijo el pato. Entonces la gallinita los sembró sola.\nEl trigo creció. «¿Quién me ayuda a cortarlo?». Nadie quiso. La gallinita lo cortó sola.\nDespués hizo harina y horneó un pan delicioso. «¿Quién quiere comer pan?». «¡Yo, yo, yo!», gritaron todos.\nLa gallinita les dijo que al día siguiente podían ayudarla desde el principio. Y así lo hicieron.",
    q: ["¿Qué encontró la gallinita?", "¿Quién la ayudó?", "¿Qué hizo con el trigo?", "¿Qué aprendiste?"], w: ["gallinita", "trigo", "sembrar", "harina", "pan"],
  },
  {
    id: "c-patito", t: "El patito diferente", cat: "cuento", lvl: 4, e: "🦢",
    text: "En una granja nacieron cinco patitos. Uno era gris y más grande que los demás.\nLos otros animales se burlaban de él. El patito gris se sentía triste y solo.\nUn día se fue a vivir cerca de un lago. Pasó el tiempo y el patito creció.\nUna mañana se miró en el agua y vio un hermoso cisne blanco. ¡Era él!\nOtros cisnes lo invitaron a nadar. Por fin había encontrado a su familia.",
    q: ["¿Cómo era el patito?", "¿Cómo se sentía?", "¿En qué se convirtió?", "¿Qué aprendiste?"], w: ["patito", "granja", "lago", "cisne", "familia"],
  },
  {
    id: "c-caperucita", t: "Caperucita Roja", cat: "cuento", lvl: 4, e: "🧺",
    text: "Caperucita Roja llevaba una canasta con pan y miel para su abuelita.\nMamá le dijo: «Ve por el camino y no hables con extraños».\nEn el bosque apareció un lobo y le preguntó a dónde iba. Caperucita le contó todo.\nEl lobo corrió a la casa de la abuelita y se escondió en la cama. Cuando Caperucita llegó, vio unos ojos y unos dientes muy grandes.\nUn leñador escuchó los gritos y espantó al lobo. Caperucita prometió hacer caso a su mamá.",
    q: ["¿Qué llevaba Caperucita?", "¿Qué consejo le dio mamá?", "¿Quién la ayudó?", "¿Qué aprendiste?"], w: ["Caperucita", "canasta", "abuelita", "bosque", "leñador"],
  },
  {
    id: "c-ricitos", t: "Ricitos de Oro", cat: "cuento", lvl: 4, e: "🐻",
    text: "Ricitos de Oro paseaba por el bosque y encontró una casita. Entró sin pedir permiso.\nEn la mesa había tres platos de sopa. Probó el grande: muy caliente. Probó el mediano: muy frío. Probó el pequeño: ¡perfecto! Y se lo comió todo.\nLuego se sentó en tres sillas y rompió la más pequeña. Después se durmió en la camita del osito.\nLlegaron papá oso, mamá osa y el osito. «¡Alguien se comió mi sopa!», lloró el osito.\nRicitos despertó, pidió perdón y desde ese día siempre pide permiso.",
    q: ["¿Qué encontró Ricitos?", "¿Qué hizo en la casa?", "¿Quiénes llegaron?", "¿Qué aprendiste?"], w: ["Ricitos", "casita", "sopa", "silla", "permiso"],
  },
  {
    id: "c-nube", t: "La nube Lulú", cat: "cuento", lvl: 4, e: "🌦️",
    text: "Lulú era una nube pequeña que vivía sobre los cerros de Bogotá.\nUn día vio que las flores del parque estaban tristes y secas.\nLulú quiso ayudar. Se llenó de gotitas y se volvió gris y gordita.\n«¡Allá voy!», dijo, y dejó caer una lluvia suave sobre el parque.\nLas flores se levantaron felices. Después salió el sol y apareció un arcoíris. Lulú sonrió desde el cielo.",
    q: ["¿Dónde vivía Lulú?", "¿Por qué quiso ayudar?", "¿Qué apareció al final?"], w: ["nube", "cerros", "gotitas", "lluvia", "arcoíris"],
  },
  {
    id: "c-colibri", t: "Tito, el colibrí valiente", cat: "cuento", lvl: 4, e: "🐦",
    text: "Tito era un colibrí verde y brillante. Era el más pequeño del bosque.\nUn día empezó un incendio. Todos los animales huyeron asustados.\nTito voló al río, tomó una gotita de agua en su pico y la dejó caer sobre el fuego. Luego volvió por otra.\n«¿Qué haces? ¡Eres muy pequeño!», le dijo el oso. «Hago lo que puedo», respondió Tito.\nLos demás animales lo vieron y empezaron a ayudar también. Entre todos apagaron el fuego.",
    q: ["¿Cómo era Tito?", "¿Qué hizo con el agua?", "¿Qué hicieron los demás animales?", "¿Qué aprendiste?"], w: ["colibrí", "incendio", "gotita", "pico", "ayudar"],
  },
  {
    id: "c-semilla", t: "La semilla de Sofía", cat: "cuento", lvl: 4, e: "🌱",
    text: "Sofía encontró una semilla en el patio. La sembró en una maceta con tierra.\nCada día la regaba y le hablaba con cariño. Pero no pasaba nada.\n«Ten paciencia», le dijo su abuelo. Sofía siguió regando.\nUna mañana vio una hojita verde. Luego otra, y otra más.\nCon el tiempo creció una planta de girasol más alta que Sofía. ¡Valió la pena esperar!",
    q: ["¿Qué encontró Sofía?", "¿Qué le dijo el abuelo?", "¿Qué planta creció?", "¿Qué aprendiste?"], w: ["semilla", "maceta", "paciencia", "hojita", "girasol"],
  },
  {
    id: "c-paraguas", t: "El paraguas amarillo", cat: "cuento", lvl: 4, e: "☂️",
    text: "Mateo tenía un paraguas amarillo que le gustaba mucho.\nUna tarde de lluvia vio a una señora mayor que esperaba el bus mojándose.\nMateo se acercó y la cubrió con su paraguas. Él quedó un poco mojado, pero no le importó.\nCuando llegó el bus, la señora le dijo: «Gracias, jovencito, tienes un gran corazón».\nMateo llegó a casa feliz. Ayudar lo hacía sentir calientito por dentro.",
    q: ["¿De qué color era el paraguas?", "¿A quién ayudó Mateo?", "¿Cómo se sintió?"], w: ["paraguas", "amarillo", "señora", "mojado", "corazón"],
  },
  {
    id: "c-oso", t: "El oso que no quería dormir", cat: "cuento", lvl: 4, e: "🐻",
    text: "Bruno era un osito que nunca quería dormir. «¡Quiero jugar más!», decía cada noche.\nMamá osa le contó que dormir ayuda a crecer y a tener energía.\nEsa noche Bruno no durmió. Al otro día estaba tan cansado que no pudo jugar con sus amigos.\nBruno entendió. La noche siguiente se puso la pijama, abrazó su almohada y cerró los ojos.\nAl despertar, tenía muchas ganas de correr y saltar. ¡Dormir era genial!",
    q: ["¿Qué no quería hacer Bruno?", "¿Qué le pasó al otro día?", "¿Qué aprendió?"], w: ["osito", "dormir", "energía", "cansado", "almohada"],
  },
  {
    id: "c-gata", t: "Mimi y el ovillo", cat: "cuento", lvl: 3, e: "🐱",
    text: "Mimi es una gata blanca. A Mimi le gusta la lana.\nUn día Mimi vio un ovillo rojo en la mesa. Saltó y lo tiró al piso.\nEl ovillo rodó por toda la casa. Mimi corrió detrás de él.\nAl final, la lana estaba enredada por todas partes. Mimi también estaba enredada.\nMamá se rió, la desenredó y le dio una caricia. Mimi ronroneó feliz.",
    q: ["¿Cómo es Mimi?", "¿Qué hizo con el ovillo?", "¿Cómo terminó?"], w: ["gata", "ovillo", "lana", "enredada", "caricia"],
  },
  {
    id: "c-dragon", t: "El dragón que tenía hipo", cat: "cuento", lvl: 5, e: "🐉",
    text: "En un castillo vivía Pipo, un dragón verde muy simpático. Pero Pipo tenía un problema: ¡hipo!\nCada vez que hacía «hip», le salía una burbuja de colores en lugar de fuego.\nLos niños del pueblo se reían, y Pipo se ponía rojo de vergüenza.\nUna niña llamada Valeria le dijo: «Tus burbujas son lo más bonito que he visto».\nDesde ese día Pipo hace fiestas de burbujas para todos. Aprendió que ser diferente puede ser maravilloso.",
    q: ["¿Qué problema tenía Pipo?", "¿Qué le salía en lugar de fuego?", "¿Qué le dijo Valeria?", "¿Qué aprendiste?"], w: ["dragón", "castillo", "burbuja", "vergüenza", "diferente"],
  },
  {
    id: "c-estrella", t: "La estrella que se cayó", cat: "cuento", lvl: 5, e: "⭐",
    text: "Una noche, una estrellita resbaló del cielo y cayó en el jardín de Ana.\nLa estrellita lloraba porque no podía volver a casa. Ana la tomó con cuidado.\nAna pensó en un plan. Subió con su papá a la terraza y juntos hicieron una cometa.\nAtaron la estrellita a la cometa y la elevaron alto, muy alto, hasta tocar las nubes.\nLa estrellita volvió a su lugar. Desde entonces, cada noche brilla más fuerte sobre la casa de Ana.",
    q: ["¿Dónde cayó la estrella?", "¿Qué plan hizo Ana?", "¿Qué pasa cada noche?"], w: ["estrellita", "jardín", "cometa", "terraza", "brilla"],
  },
  {
    id: "c-tortugas", t: "Las tortuguitas del mar", cat: "cuento", lvl: 5, e: "🐢",
    text: "En una playa del Caribe, una tortuga enterró sus huevos en la arena.\nSemanas después, los huevos se rompieron y salieron muchas tortuguitas.\nTodas caminaron hacia el mar guiadas por la luz de la luna.\nUna tortuguita se perdió entre las piedras. Un niño llamado Samuel la vio y la ayudó a llegar al agua.\nLa tortuguita nadó entre las olas. Samuel prometió cuidar siempre la playa y el mar.",
    q: ["¿Dónde puso la tortuga los huevos?", "¿Qué guiaba a las tortuguitas?", "¿Cómo ayudó Samuel?"], w: ["tortuguitas", "arena", "huevos", "olas", "playa"],
  },
  {
    id: "c-raton", t: "El ratón de campo y el de ciudad", cat: "cuento", lvl: 5, e: "🐭",
    text: "Un ratón de ciudad visitó a su primo, el ratón de campo. Comieron semillas y frutas sencillas.\n«Ven a mi casa en la ciudad. Allá hay comida deliciosa», dijo el ratón de ciudad.\nEn la ciudad había quesos y pasteles, pero también un gato grande y ruidos fuertes.\nCada vez que intentaban comer, tenían que correr y esconderse.\nEl ratón de campo regresó a su casa. «Prefiero vivir tranquilo con poco», dijo sonriendo.",
    q: ["¿Qué comían en el campo?", "¿Qué había en la ciudad?", "¿Qué decidió el ratón de campo?"], w: ["campo", "ciudad", "primo", "quesos", "tranquilo"],
  },
  {
    id: "c-sol-viento", t: "El sol y el viento", cat: "cuento", lvl: 5, e: "🌬️",
    text: "El sol y el viento discutían sobre quién era más fuerte.\nVieron a un señor con un abrigo. «El que logre quitarle el abrigo, gana», dijeron.\nEl viento sopló con mucha fuerza. Pero el señor se apretó más el abrigo.\nLuego el sol brilló suave y calientito. El señor sintió calor y se quitó el abrigo.\nEl sol ganó. La amabilidad logra más que la fuerza.",
    q: ["¿Qué discutían el sol y el viento?", "¿Qué hizo el viento?", "¿Cómo ganó el sol?", "¿Qué aprendiste?"], w: ["viento", "abrigo", "fuerza", "calientito", "amabilidad"],
  },
  {
    id: "c-zorra", t: "La zorra y las uvas", cat: "cuento", lvl: 4, e: "🍇",
    text: "Una zorra con hambre vio unas uvas moradas que colgaban de una parra.\nSaltó para alcanzarlas, pero estaban muy altas.\nSaltó otra vez, y otra, y otra. Nada. No podía llegar.\nCansada, se fue diciendo: «Bah, esas uvas están verdes. No me gustan».\nPero en verdad las uvas estaban maduras. A veces decimos que no queremos algo solo porque no lo logramos.",
    q: ["¿Qué quería la zorra?", "¿Qué dijo al irse?", "¿Qué aprendiste?"], w: ["zorra", "uvas", "parra", "maduras", "saltó"],
  },

  /* ===== HISTORIAS DE LA BIBLIA ===== */
  {
    id: "b-noe", t: "El arca de Noé", cat: "historia", lvl: 4, e: "🌈",
    text: "Noé era un hombre bueno que amaba a Dios.\nDios le pidió construir un barco muy grande llamado arca.\nNoé subió al arca con su familia y con una pareja de cada animal: leones, jirafas, elefantes y muchos más.\nLlovió durante cuarenta días y cuarenta noches.\nCuando paró la lluvia, una paloma trajo una ramita de olivo. Dios puso un arcoíris en el cielo como señal de su amor.",
    q: ["¿Qué le pidió Dios a Noé?", "¿Quiénes subieron al arca?", "¿Qué señal puso Dios?"], w: ["arca", "animales", "paloma", "olivo", "arcoíris"],
  },
  {
    id: "b-david", t: "David y Goliat", cat: "historia", lvl: 5, e: "🪨",
    text: "David era un joven pastor que cuidaba ovejas.\nEn el ejército enemigo había un gigante llamado Goliat. Todos le tenían miedo.\nDavid dijo: «Yo iré. Dios está conmigo». Tomó su honda y cinco piedras lisas del río.\nGoliat se rió al verlo tan pequeño. David lanzó una piedra con su honda y el gigante cayó.\nDavid enseñó que con fe y valentía se pueden vencer los problemas grandes.",
    q: ["¿Quién era David?", "¿Qué llevó para enfrentar a Goliat?", "¿Qué aprendiste?"], w: ["pastor", "gigante", "honda", "piedras", "valentía"],
  },
  {
    id: "b-ninos", t: "Jesús y los niños", cat: "historia", lvl: 4, e: "✝️",
    text: "Muchas familias llevaban a sus niños para que Jesús los bendijera.\nLos amigos de Jesús les decían: «No molesten al Maestro».\nPero Jesús les dijo: «Dejen que los niños vengan a mí».\nJesús abrazó a los niños, los bendijo y jugó con ellos.\nJesús ama mucho a los niños. Su corazón siempre está abierto para ti.",
    q: ["¿Para qué llevaban a los niños?", "¿Qué dijo Jesús?", "¿Cómo trató Jesús a los niños?"], w: ["Jesús", "familias", "bendijo", "abrazó", "corazón"],
  },
  {
    id: "b-samaritano", t: "El buen samaritano", cat: "historia", lvl: 5, e: "🤲",
    text: "Un hombre viajaba por un camino y unos ladrones lo dejaron herido.\nPasó un señor importante, lo vio y siguió de largo. Pasó otro y tampoco se detuvo.\nLuego llegó un hombre de Samaria. Se acercó, le curó las heridas y lo subió a su burro.\nLo llevó a una posada y pagó para que lo cuidaran.\nJesús contó esta historia para enseñarnos a ayudar a todos, sin importar quiénes sean.",
    q: ["¿Qué le pasó al hombre?", "¿Quién lo ayudó?", "¿Qué nos enseña Jesús?"], w: ["camino", "herido", "samaritano", "posada", "ayudar"],
  },
  {
    id: "b-nacimiento", t: "El nacimiento de Jesús", cat: "historia", lvl: 4, e: "⭐",
    text: "María y José viajaron a Belén. No encontraron lugar en ninguna posada.\nUn señor les ofreció un pesebre donde dormían los animales.\nAllí nació el niño Jesús. María lo envolvió en pañales y lo acostó en la paja.\nUnos pastores vieron a un ángel que les dio la buena noticia. Corrieron a conocer al niño.\nUna estrella brillante guió a los Reyes Magos, que le llevaron regalos.",
    q: ["¿A dónde viajaron María y José?", "¿Dónde nació Jesús?", "¿Quiénes lo visitaron?"], w: ["Belén", "pesebre", "pastores", "ángel", "estrella"],
  },

  /* ===== HISTORIAS DE SAN CARLO ACUTIS ===== */
  {
    id: "k-carlo1", t: "¿Quién es San Carlo Acutis?", cat: "historia", lvl: 4, e: "😇",
    text: "Carlo Acutis nació en Londres en 1991 y creció en Milán, Italia.\nEra un niño alegre al que le gustaba jugar fútbol, tocar el saxofón y hacer videos con sus perros y gatos.\nLo que más le gustaba eran las computadoras. Aprendió a hacer páginas en internet.\nCarlo amaba mucho a Jesús. Decía que la Eucaristía era su autopista al cielo.\nEn el año 2025 la Iglesia lo nombró santo. Hoy es amigo de muchos niños en el mundo.",
    q: ["¿Dónde creció Carlo?", "¿Qué le gustaba hacer?", "¿Qué decía de la Eucaristía?"], w: ["Carlo", "saxofón", "computadoras", "Eucaristía", "santo"],
  },
  {
    id: "k-carlo2", t: "Carlo y sus mascotas", cat: "historia", lvl: 4, e: "🐕",
    text: "A Carlo le encantaban los animales. En su casa había perros y gatos.\nCon su cámara grababa videos divertidos de sus mascotas.\nLos perros corrían, saltaban y movían la cola frente a la cámara.\nCarlo se reía mucho al verlos. Decía que los animales también son regalos de Dios.\nTú también puedes cuidar a los animales con cariño, como Carlo.",
    q: ["¿Qué mascotas tenía Carlo?", "¿Qué hacía con su cámara?", "¿Cómo podemos cuidar a los animales?"], w: ["mascotas", "perros", "gatos", "cámara", "cariño"],
  },
  {
    id: "k-carlo3", t: "Carlo ayuda a los demás", cat: "historia", lvl: 5, e: "🤝",
    text: "Carlo tenía un gran corazón. Cuando veía a alguien triste, se acercaba a ayudar.\nAyudaba a los niños que tenían dificultades con sus tareas del colegio.\nTambién ahorraba sus monedas para comprar comida a personas que vivían en la calle.\nEn su parroquia enseñaba catecismo a los niños más pequeños.\nCarlo nos enseña que cada día podemos hacer algo bueno por los demás.",
    q: ["¿A quiénes ayudaba Carlo?", "¿Qué hacía con sus monedas?", "¿Qué puedes hacer tú hoy?"], w: ["corazón", "tareas", "monedas", "parroquia", "catecismo"],
  },
  {
    id: "k-carlo4", t: "Carlo y la computadora", cat: "historia", lvl: 5, e: "💻",
    text: "Carlo aprendió solito a usar programas de computadora. ¡Era muy bueno!\nCon sus conocimientos creó una página en internet sobre los milagros de la Eucaristía.\nMuchas personas en el mundo visitaron su página y aprendieron sobre Jesús.\nCarlo decía que internet se puede usar para hacer el bien.\nTambién se cuidaba: solo jugaba videojuegos un ratito para tener tiempo para otras cosas.",
    q: ["¿Qué aprendió Carlo?", "¿Qué creó en internet?", "¿Para qué se puede usar internet?"], w: ["computadora", "programas", "página", "internet", "videojuegos"],
  },
  {
    id: "k-carlo5", t: "Carlo y la Virgen María", cat: "historia", lvl: 4, e: "📿",
    text: "Carlo quería mucho a la Virgen María. La llamaba su mamá del cielo.\nTodos los días rezaba el rosario. Lo hacía con calma y con amor.\nCuando tenía un problema, le contaba a María lo que sentía.\nCarlo visitaba santuarios con su familia para rezar juntos.\nTú también puedes hablar con María cuando quieras. Ella siempre te escucha.",
    q: ["¿Cómo llamaba Carlo a la Virgen?", "¿Qué rezaba todos los días?", "¿Qué puedes hacer tú?"], w: ["Virgen", "rosario", "rezaba", "santuarios", "escucha"],
  },
  {
    id: "k-carlo6", t: "Carlo en el colegio", cat: "historia", lvl: 5, e: "🎒",
    text: "Carlo estudiaba en un colegio en Milán. Hacía sus tareas con esfuerzo.\nEra amigo de todos, también de los niños que estaban solos en el recreo.\nSi alguien se burlaba de un compañero, Carlo lo defendía con valentía y amabilidad.\nSus profesores decían que era un niño alegre y respetuoso.\nCarlo nos muestra que en el colegio también podemos ser santos: estudiando y siendo buenos amigos.",
    q: ["¿Dónde estudiaba Carlo?", "¿Qué hacía cuando alguien se burlaba?", "¿Cómo podemos ser santos en el colegio?"], w: ["colegio", "esfuerzo", "recreo", "valentía", "respetuoso"],
  },
  {
    id: "k-carlo7", t: "Carlo y la ciudad de Asís", cat: "historia", lvl: 5, e: "⛪",
    text: "A Carlo le gustaba mucho visitar Asís, una ciudad de Italia llena de iglesias de piedra.\nAllí vivió hace mucho tiempo San Francisco, que amaba a los animales y a los pobres.\nCarlo caminaba por sus calles, rezaba y disfrutaba de la naturaleza.\nHoy muchas personas viajan a Asís para visitar a Carlo y pedirle que rece por ellas.\nAsís es un lugar de paz donde se siente el amor de Dios.",
    q: ["¿Qué ciudad le gustaba a Carlo?", "¿Qué santo vivió allí?", "¿Para qué viajan las personas a Asís?"], w: ["Asís", "iglesias", "Francisco", "naturaleza", "paz"],
  },

  /* ===== HISTORIAS DE COLOMBIA Y LA NATURALEZA ===== */
  {
    id: "h-condor", t: "El cóndor de los Andes", cat: "historia", lvl: 5, e: "🦅",
    text: "El cóndor es una de las aves más grandes del mundo.\nVive en las montañas de los Andes y puede volar muy alto sin mover casi sus alas.\nSus alas abiertas miden más que un papá con los brazos estirados.\nEl cóndor aparece en el escudo de Colombia.\nDebemos cuidar las montañas para que el cóndor siga volando libre.",
    q: ["¿Dónde vive el cóndor?", "¿Dónde aparece el cóndor en Colombia?", "¿Cómo podemos cuidarlo?"], w: ["cóndor", "montañas", "alas", "escudo", "libre"],
  },
  {
    id: "h-oso", t: "El oso de anteojos", cat: "historia", lvl: 5, e: "🐻",
    text: "En los bosques de Colombia vive el oso de anteojos.\nSe llama así porque tiene manchas claras alrededor de los ojos, como si usara gafas.\nLe gusta comer frutas, hojas y plantas. Es muy buen trepador de árboles.\nEs el único oso que vive en Sudamérica.\nCuando cuidamos los bosques, también cuidamos su casa.",
    q: ["¿Por qué se llama oso de anteojos?", "¿Qué come?", "¿Cómo lo cuidamos?"], w: ["anteojos", "manchas", "trepador", "bosques", "Sudamérica"],
  },
  {
    id: "h-delfin", t: "El delfín rosado", cat: "historia", lvl: 5, e: "🐬",
    text: "En el río Amazonas vive un delfín muy especial: ¡es de color rosado!\nCuando nace es gris, y a medida que crece se vuelve rosado.\nNada entre las raíces de los árboles cuando el río crece.\nUsa sonidos para encontrar peces en el agua oscura.\nEl delfín rosado nos recuerda que debemos mantener limpios los ríos.",
    q: ["¿Dónde vive el delfín rosado?", "¿De qué color es cuando nace?", "¿Cómo encuentra peces?"], w: ["delfín", "Amazonas", "rosado", "raíces", "sonidos"],
  },
  {
    id: "h-colibri", t: "Los colibríes", cat: "historia", lvl: 4, e: "🐦",
    text: "Colombia es el país con más tipos de aves del mundo, y tiene muchos colibríes.\nLos colibríes son pájaros pequeñitos y de colores brillantes.\nMueven sus alas tan rápido que hacen un zumbido.\nPueden volar hacia atrás y quedarse quietos en el aire.\nToman néctar de las flores y así ayudan a que nazcan nuevas plantas.",
    q: ["¿Cómo son los colibríes?", "¿Qué pueden hacer al volar?", "¿Qué comen?"], w: ["colibríes", "brillantes", "zumbido", "néctar", "plantas"],
  },
  {
    id: "h-cafe", t: "El café de Colombia", cat: "historia", lvl: 5, e: "☕",
    text: "En las montañas de Colombia se cultiva un café muy famoso.\nLas plantas de café dan unos frutos rojos llamados cerezas.\nLos campesinos recogen las cerezas a mano, una por una.\nLuego las semillas se secan, se tuestan y se muelen.\nAsí se prepara el café que toman los adultos en muchos países del mundo.",
    q: ["¿Dónde se cultiva el café?", "¿Cómo se llaman sus frutos?", "¿Cómo se recogen?"], w: ["café", "cerezas", "campesinos", "semillas", "tuestan"],
  },
  {
    id: "h-planta", t: "¿Cómo crece una planta?", cat: "historia", lvl: 4, e: "🌱",
    text: "Todo empieza con una semilla pequeñita.\nLa sembramos en la tierra y le damos agua.\nPrimero salen las raíces, que buscan agua debajo de la tierra.\nDespués aparece un tallito con hojas verdes que buscan el sol.\nCon agua, sol y cuidado, la planta crece y da flores o frutos.",
    q: ["¿Con qué empieza una planta?", "¿Qué sale primero?", "¿Qué necesita una planta?"], w: ["semilla", "raíces", "tallito", "hojas", "frutos"],
  },
  {
    id: "h-mariposa", t: "De oruga a mariposa", cat: "historia", lvl: 4, e: "🦋",
    text: "La mariposa pone huevitos en una hoja.\nDe cada huevito sale una oruga que come y come hojas.\nCuando está grande, la oruga se envuelve en un capullo.\nAdentro ocurre un cambio maravilloso.\nUn día el capullo se abre y sale una mariposa de alas de colores.",
    q: ["¿Qué sale del huevito?", "¿Qué hace la oruga cuando está grande?", "¿Qué sale del capullo?"], w: ["mariposa", "oruga", "capullo", "huevitos", "alas"],
  },
  {
    id: "h-bandera", t: "La bandera de Colombia", cat: "historia", lvl: 4, e: "🇨🇴",
    text: "La bandera de Colombia tiene tres colores: amarillo, azul y rojo.\nEl amarillo es la franja más grande y ocupa la mitad de la bandera.\nEl azul recuerda los dos mares que tiene Colombia.\nEl rojo nos recuerda el valor de las personas que lucharon por el país.\nCuando vemos la bandera, recordamos que Colombia es nuestro hogar.",
    q: ["¿Qué colores tiene la bandera?", "¿Qué franja es más grande?", "¿Qué recuerda el azul?"], w: ["bandera", "amarillo", "franja", "mares", "hogar"],
  },
  {
    id: "h-agua", t: "Cuidemos el agua", cat: "historia", lvl: 4, e: "💧",
    text: "El agua es muy importante para todos los seres vivos.\nLa usamos para beber, cocinar, bañarnos y regar las plantas.\nPodemos cuidarla cerrando la llave mientras nos cepillamos los dientes.\nTambién podemos tomar baños cortos y no botar basura a los ríos.\nSi cuidamos el agua, cuidamos la vida.",
    q: ["¿Para qué usamos el agua?", "¿Cómo podemos cuidarla?"], w: ["agua", "beber", "llave", "basura", "vida"],
  },
];

/* Frases de ánimo de Carlo (amigo animado de la app) */
const CHEERS = ["¡Muy bien!", "¡Excelente lectura!", "¡Lo hiciste genial!", "¡Qué bonito lees!", "¡Sigue así!", "¡Estoy orgulloso de ti!", "¡Eres una gran lectora!", "¡Bravo!", "¡Lo lograste!", "¡Qué esfuerzo tan bonito!"];
