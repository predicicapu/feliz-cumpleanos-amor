/**
 * Configuración editable de textos, páginas del libro, recuerdos fotográficos y carta.
 * Puedes modificar libremente el contenido aquí sin tocar la lógica ni los estilos.
 */
window.MaytheApp = window.MaytheApp || {};
window.MaytheApp.scenes = window.MaytheApp.scenes || {};

window.MaytheApp.CONTENT = {
  "meta": {
    "title": "Feliz cumpleaños amor",
    "recipient": "Maythe",
    "age": 22,
    "dateLabel": "31 · 12 · 2026"
  },
  "scene2": {
    "heading": "Para Maythe",
    "subtitle": "Hecho con mucho amor exclusivamente para ti ♡",
    "buttonLabel": "Continuar"
  },
  "scene3": {
    "kicker": "22 vueltas al sol",
    "title": "Feliz cumpleaños mi amor",
    "subtitle": "Desde que te conocí el 31 de diciembre se volvió uno de mis días favoritos porque ese día nació la persona que tanto amo",
    "buttonLabel": "Continuar"
  },
  "scene4": {
    "kicker": "Capítulo XXII",
    "title": "Un pequeño libro",
    "hint": "Toca la portada o desliza hacia la izquierda",
    "buttonLabel": "Continuar",
    "pages": [
      {
        "folio": "Capítulo I",
        "latin": "Maythe · XXII",
        "title": "Cuando te conocí",
        "body": "En aquella reunión en mi depa pensé qué bonita y después hablamos de nuestra niñez y me sorprendió lo parecidas que eran nuestras historias, me quedé con ganas de saber más de ti",
        "caption": "Para ti mi Maythe ♡",
        "flower": "./assets/images/flor-m.png",
        "motif": "botanical-frame",
        "underline": "qué bonita"
      },
      {
        "folio": "Capítulo II",
        "latin": "Maythe · XXII",
        "title": "Un poco más de ti",
        "body": "Cada vez que hablábamos descubría algo más en común como esas series que nos encantaban a los dos y cuando tocaba despedirnos buscaba qué más contarte para quedarme contigo un poquito más",
        "caption": "Así me fui enamorando",
        "flower": "./assets/images/fresia.png",
        "motif": "oval-frame",
        "underline": "un poquito más"
      },
      {
        "folio": "Capítulo III",
        "latin": "Maythe · XXII",
        "title": "Los juegos mecánicos",
        "body": "Todavía recuerdo la primera vez que subimos al barco y me dijiste que te daba miedo pero no imaginé cuánto. Al oírte gritar probé de todo para calmarte pero nada funcionaba y solo quería que parara para poder abrazarte",
        "caption": "Mejor vamos a la playa",
        "flower": "./assets/images/estampilla.png",
        "motif": "stamp-frame",
        "underline": "poder abrazarte"
      },
      {
        "folio": "Capítulo IV",
        "latin": "Maythe · XXII",
        "title": "Esa noche en Miraflores",
        "body": "Cuando fui a recogerte en Miraflores fue la primera vez que pasé toda la noche tan pendiente de ti porque solo quería cuidarte y que no te pasara nada. Fue una noche tan larga que no cabría entera en esta hojita",
        "caption": "Toca el corazoncito ♡",
        "flower": "./assets/images/flor-m.png",
        "motif": "oval-frame",
        "underline": "cuidarte"
      },
      {
        "folio": "Capítulo V",
        "latin": "Maythe · XXII",
        "title": "Así eres tú",
        "body": "Me enamoré de ese corazón tan bonito que tienes, del cariño con que tratas a quienes te rodean y sobre todo a los tuyos y de lo sincera que eres al decir lo que piensas sin miedo, me encanta esa transparencia tuya",
        "caption": "Eso que solo tienes tú",
        "flower": "./assets/images/clavel.png",
        "motif": "ribbon-frame",
        "underline": "ese corazón tan bonito"
      },
      {
        "folio": "Capítulo VI",
        "latin": "Maythe · XXII",
        "title": "El próximo dibujo",
        "body": "Por ti me volvieron las ganas de dibujar y cada vez que te hago un dibujo quiero que me quede más bonito que el anterior y creo que por eso me demoro tanto con esa cosita que llevo tiempo queriendo darte jajaja",
        "caption": "De mi lápiz a tus manos",
        "flower": "./assets/images/flower-hibiscus.webp",
        "motif": "botanical-frame",
        "underline": "las ganas de dibujar"
      },
      {
        "folio": "Capítulo VII",
        "latin": "Maythe · XXII",
        "title": "Lo que nos falta",
        "body": "Nos falta cocinar juntos, conocer lugares nuevos y pasar una tarde jugando juegos de mesa y si me ganas voy a pedir revancha porque cualquier excusa me sirve para quedarme otro ratito contigo",
        "caption": "Una partida más",
        "flower": "./assets/images/flower-sakura.webp",
        "motif": "oval-frame",
        "underline": "otro ratito contigo"
      },
      {
        "folio": "Capítulo VIII",
        "latin": "Maythe · XXII",
        "title": "Antes de las doce",
        "body": "Mientras todos cuentan las horas, los minutos y los segundos para que llegue enero, yo quiero que este día tan especial para ti dure un poquito más. Felices 22 mi amor, te amo mucho mi niña y hoy será un día hermoso para ti",
        "caption": "Siempre tuyo ♡",
        "flower": "./assets/images/flower-sakura.webp",
        "motif": "botanical-frame",
        "underline": "te amo mucho mi niña"
      }
    ]
  },
  "scene5": {
    "kicker": "Álbum de recuerdos",
    "title": "Tu cámara rosada",
    "hint": "Desliza para cambiar de foto · Toca para ampliar",
    "buttonLabel": "Continuar",
    "photos": [
      {
        "src": "./assets/photos/maythe-1.png",
        "caption": "La sonrisa más hermosa",
        "note": "Esa sonrisita tuya me da ganas de acercarme y darte un beso",
        "alt": "Maythe con un suéter rosa"
      },
      {
        "src": "./assets/photos/maythe-2.png",
        "caption": "Los ojitos más bonitos del mundo",
        "note": "Con esa mirada se me olvida hasta lo que iba a decirte",
        "alt": "Maythe con una chaqueta negra"
      },
      {
        "src": "./assets/photos/maythe-3.png",
        "caption": "Una tarde de tiendas",
        "note": "Tú mirando qué llevarte y yo pensando en lo bonita que te ves",
        "alt": "Maythe entre los percheros de una tienda"
      },
      {
        "src": "./assets/photos/maythe-9.png",
        "caption": "Un beso frente al mar",
        "note": "Cómo quisiera que ese beso fuera eterno",
        "alt": "Un beso en la orilla mientras rompe una ola"
      },
      {
        "src": "./assets/photos/maythe-5.png",
        "caption": "La princesa más hermosa",
        "note": "Si pudiera elegir entre todas las princesas de Disney te elegiría a ti una y mil veces mi princesa hermosa",
        "alt": "Maythe frente a la ciudad iluminada"
      },
      {
        "src": "./assets/photos/maythe-6.png",
        "caption": "Un besito en la fuente",
        "note": "Si pudiera enmarcar un beso elegiría este",
        "alt": "Un beso junto a una fuente iluminada"
      },
      {
        "src": "./assets/photos/maythe-7.png",
        "caption": "Cerquita de ti",
        "note": "Todo lugar se vuelve único si estás tú porque tú iluminas todo mi amor",
        "alt": "Los dos junto a los chorros de agua"
      },
      {
        "src": "./assets/photos/maythe-sonrisita.png",
        "caption": "Los cachetitos más hermosos del mundo",
        "note": "Cada vez que sonríes así me dan ganas de tomar tu carita entre mis manos y llenar esos cachetitos de besitos",
        "alt": "Maythe sonríe con la mano bajo la barbilla y una blusa rosa"
      },
      {
        "src": "./assets/photos/maythe-8.png",
        "caption": "Tú, yo y las olas",
        "note": "Así me imagino la tranquilidad con tu cabeza en mi hombro y el mar enfrente",
        "alt": "Sentados juntos mirando el mar"
      },
      {
        "src": "./assets/photos/perrito.png",
        "caption": "Mi cara cuando se acaban tus fotitos",
        "joke": "Ya no hay más fotos porque tú no me quieres pasar más fotitos tuyas mi amor 🥺",
        "note": "Se aceptan fotitos tuyas para la próxima edición\nCon cariño, tu fotógrafo favorito ♡",
        "alt": "Perrito con carita de enojado y cejas dibujadas"
      }
    ]
  },
  "scene6": {
    "kicker": "Correspondencia íntima",
    "title": "Una carta para ti",
    "hint": "Toca el sello del sobre para abrir la carta",
    "buttonLabel": "Continuar",
    "letter": {
      "date": "31 de diciembre de 2026",
      "salutation": "Para mi Maythe,",
      "sheets": [
        [
          "Como el año pasado quería darte un detalle que pudieras volver a abrir cuando me extrañes, cuando tengas un día difícil o simplemente cuando quieras recordar cuánto te amo",
          "Este año las cosas no salieron como las planeé y me toca escribirte desde lejos",
          "Tenía tantas ganas de darte uno de esos abrazos en los que ninguno quiere soltarse primero así que hoy te mando uno a la distancia, qué digo uno, te mando millones de abrazos mi amor",
          "Y si te soy sincero me habría encantado ver tu carita hoy",
          "Mientras elegía las fotos me acordaba de todos los momentos tan bonitos que pasé contigo y aunque todas las fotos a tu lado me parecen hermosas, me quedé un buen rato mirando la de los dos sentados frente al mar",
          "Me encanta que en esa foto ni siquiera se nos vean las caras y que aun así con solo ver tu cabecita en mi hombro me acuerde de lo tranquilo que me siento contigo"
        ],
        [
          "A medida que te fui conociendo más y más te volviste la persona a la que quiero contarle hasta la cosa más chiquita que me pasa",
          "Eres la persona más especial de mi vida y te amo demasiado amor mío",
          "Veo cuánto te esfuerzas por las personas que quieres y hoy te toca a ti dejarte consentir un poquito",
          "Pásala muy bien en tu día mi amor",
          "Qué ganas tengo de estar ahí y celebrar contigo",
          "Si pudiera atravesar esta pantalla ya te habría robado un besito y seguramente estaría abrazándote tan fuerte que me pedirías que te soltara",
          "Te debo ese abrazo mi vida"
        ]
      ],
      "signature": "Con todo mi amor,",
      "sender": "Tu más grande fan, que te ama demasiado ♡",
      "voice": ""
    }
  },
  "scene7": {
    "kicker": "Para mi Maythe",
    "prompt": "Cierra los ojos y pide un deseo mi amor",
    "blowButton": "Soplar las velas",
    "micButton": "Soplar al micrófono",
    "micListening": "Escuchando tu soplido",
    "finalWish": "No sé qué deseo acabas de pedir, mi amor, pero estoy seguro de que se cumplirá\n\nY cuando eso suceda espero estar a tu lado para verte sonreír\n\nYo por mi parte seguiré pidiendo muchos cumpleaños más contigo",
    "birthdayGreeting": "Feliz cumpleaños número 22 amor mío",
    "replayButton": "Ver de nuevo",
    "farewell": "Te amo, Maythe ♡"
  }
};
