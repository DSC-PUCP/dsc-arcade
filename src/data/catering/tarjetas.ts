import type { Tarjeta } from '../../games/catering/tipos.ts'

// Todas las tarjetas del juego. Reglas de escritura: globo ≤ 15 palabras, opción ≤ 8, resultado ≤ 12.
// Cada opción es ✅ buena (≈75 % éxito), 😐 normal (≈50/50) o 🤡 absurda (≈15 % milagro, siempre la más chistosa).
export const TARJETAS: Tarjeta[] = [
  // C1 · Encuentro · Rodado en el V
  {
    id: 'rodado_espacio', tipo: 'encuentro', personaje: 'rodado', locacion: 'pabellon_v', peso: 2,
    globo: '¿Sí? ¿Dígame?',
    globoEnojado: 'Ah, tú otra vez. ¿Dígame?',
    requiere: { sinFlags: ['espacio_v'] },
    opciones: [
      { texto: 'Ingeniero, quisiera reservar un espacio.', tipo: 'buena', resultados: [
        { prob: 75, exito: true, texto: 'Déjame ver… listo.', efectos: { espacio: 25 }, flags: ['espacio_v'], cara: 'feliz', anim: 'sello' },
        { prob: 25, texto: 'Esa semana hay parciales.', efectos: { espacio: 5 }, cara: 'molesto' },
      ] },
      { texto: 'Hola, ingeniero Rodado.', tipo: 'normal', resultados: [
        { texto: '“Hola.” Silencio. Pasa el día.', relacion: 1, reponer: true },
      ] },
      { texto: '¿Usted cree en el amor a primera compilación?', tipo: 'absurda', resultados: [
        { prob: 85, texto: '“…” Te mira fijo. Mucho rato.', relacion: -1, efectos: { aura: 3 }, cara: 'molesto', momento: 'Le preguntaste al Ing. Rodado si cree en el amor a primera compilación.' },
        { prob: 15, exito: true, texto: '“…Sí.” Te dio un aula. Nadie sabe por qué.', efectos: { espacio: 20, aura: 10 }, flags: ['espacio_v'], anim: 'sello', momento: 'Conseguiste aula preguntándole a Rodado por el amor a primera compilación.' },
      ] },
    ],
    sinRespuesta: { texto: 'Te quedaste mirándolo 5 segundos. Él también.', reponer: true },
  },

  // C2 · Puerta · Oficina de Luis Florido
  {
    id: 'puerta_florido', tipo: 'puerta', personaje: 'florido', locacion: 'puerta_florido',
    globo: '(Puerta cerrada. Se escucha un teclado.)',
    opciones: [
      { texto: 'Tocar la puerta', tipo: 'buena', resultados: [
        { prob: 60, exito: true, texto: '“Pasa, pasa.” Te recomienda un profe de jurado.', efectos: { jurados: 10 }, cara: 'feliz' },
        { prob: 40, texto: '“Eso lo ve Beltrón.”', flags: ['conoce_beltron'] },
      ] },
      { texto: 'Acobardarte', tipo: 'normal', resultados: [
        { texto: 'Mañana sí. Mañana sí.', reponer: true },
      ] },
      { texto: 'Irte a bajar pepita con tus amigos', tipo: 'absurda', resultados: [
        { texto: 'Perdiste un día. Pero ganaste.', efectos: { aura: 5 }, dias: 1, bugle: 'party', momento: 'En plena crisis, te fuiste a bajar pepita con tus amigos.' },
      ] },
    ],
    sinRespuesta: { texto: 'Alguien abrió la puerta y te vio ahí parado. Incómodo.', reponer: true },
  },

  // C4 · Llamada · Brayan de DisruptIA
  {
    id: 'zoom_brayan', tipo: 'llamada', personaje: 'brayan', locacion: 'zoom',
    globo: 'Bro, ¿y qué KPIs de sinergia tiene la hackathon?',
    globoEnojado: 'Ah, tú eres el que me colgó el Zoom.',
    opciones: [
      { texto: '300 devs, tu logo en todo.', tipo: 'buena', resultados: [
        { prob: 75, exito: true, texto: '“Me encanta. Disruptivo.” Firmado.', efectos: { sponsors: 20 }, cara: 'feliz', flags: ['sponsor_brayan'] },
        { prob: 25, texto: 'Se le acabó la batería en pleno “sí”.', efectos: { sponsors: 5 } },
      ] },
      { texto: 'Eh… habrá pizza.', tipo: 'normal', resultados: [
        { texto: '“Interesante. Te escribo.” (No escribe.)', efectos: { sponsors: 5 } },
      ] },
      { texto: '¿Aceptas pago en stickers de Bugle?', tipo: 'absurda', resultados: [
        { prob: 15, exito: true, texto: '“Bro, eso es web3.” ¡Cerrado!', efectos: { sponsors: 25, aura: 10 }, cara: 'feliz', momento: 'Le vendiste a un startupero un sponsorship pagado en stickers de Bugle.' },
        { prob: 85, texto: 'Te colgó. Sin despedirse.', relacion: -1, efectos: { aura: 3 }, cara: 'molesto' },
      ] },
    ],
    sinRespuesta: { texto: '“¿Me escuchas? Creo que se congeló.” Colgó.', efectos: { sponsors: -3 } },
  },

  // C7 · Encuentro · DCO
  {
    id: 'dco_afiche', tipo: 'encuentro', personaje: 'dco', locacion: 'dco',
    globo: 'Su afiche debe usar la plantilla institucional, versión 7.',
    requiere: { sinFlags: ['dco_ok'] },
    opciones: [
      { texto: 'Aquí está, versión 7.', tipo: 'buena', resultados: [
        { prob: 75, exito: true, texto: 'Aprobado. Sello y todo.', efectos: { difusion: 20 }, flags: ['dco_ok'], anim: 'sello' },
        { prob: 25, texto: 'Salió la versión 8 esta mañana.', efectos: { difusion: 5 }, reponer: true },
      ] },
      { texto: '¿Sirve la versión 6?', tipo: 'normal', resultados: [{ texto: '“No.”', reponer: true }] },
      { texto: 'En Comic Sans, para que sea amigable.', tipo: 'absurda', resultados: [
        { texto: 'Te sacaron con escoba (simbólica).', efectos: { difusion: -10, aura: 5 }, momento: 'Llevaste a DCO un afiche en Comic Sans “para que sea amigable”.' },
      ] },
    ],
    sinRespuesta: { texto: 'Te dieron un ticket. Número 847.', reponer: true },
  },

  // C8 · Encuentro · Cafetería
  {
    id: 'cafeteria_pedido', tipo: 'encuentro', personaje: 'cafeteria', locacion: 'cafeteria',
    globo: '¿Para cuántos, joven?',
    requiere: { sinFlags: ['catering_ok'] },
    opciones: [
      { texto: 'Para 150, con opción veggie.', tipo: 'buena', resultados: [
        { si: { min: { sponsors: 40 } }, prob: 75, exito: true, texto: 'Listo. Buffet confirmado.', efectos: { catering: 30 }, flags: ['catering_ok'], cara: 'feliz' },
        { si: { min: { sponsors: 40 } }, prob: 25, texto: 'Solo hay pan con pollo. Para 150, igual.', efectos: { catering: 15 }, flags: ['catering_ok'] },
        { si: { max: { sponsors: 39 } }, texto: '“¿Y con qué plata, joven?”', efectos: { catering: 5 }, cara: 'molesto', reponer: true },
      ] },
      { texto: 'Un par de panetones.', tipo: 'normal', resultados: [
        { texto: 'Es diciembre. Es válido.', efectos: { catering: 10 } },
      ] },
      { texto: 'Tres bolsas de chifles y fe.', tipo: 'absurda', resultados: [
        { texto: 'Anotado: chifles x3, fe x1.', efectos: { catering: 3, aura: 4 }, flags: ['chifles'], momento: 'Pediste el catering de la hackathon: tres bolsas de chifles y fe.' },
      ] },
    ],
    sinRespuesta: { texto: 'Atendió al siguiente. Él sí sabía qué quería.', reponer: true },
  },

  // §4.5 · Encuentro · DOES (la reserva que después se cae)
  {
    id: 'does_reserva', tipo: 'encuentro', personaje: 'does', locacion: 'does', peso: 2,
    globo: 'Ticket 214. ¿Qué desea reservar?',
    requiere: { sinFlags: ['espacio_does', 'espacio_v', 'does_cancelo'] },
    opciones: [
      { texto: 'Un aula para 150, el viernes.', tipo: 'buena', resultados: [
        { prob: 80, exito: true, texto: '“Ya, te avisamos.” Reservado (por ahora).', efectos: { espacio: 25 }, flags: ['espacio_does'], anim: 'sello' },
        { prob: 20, texto: '“Se cayó el sistema. Vuelva mañana.”', reponer: true },
      ] },
      { texto: 'Lo que haya, sinceramente.', tipo: 'normal', resultados: [
        { texto: 'Te dieron un aula sin enchufes.', efectos: { espacio: 12 }, flags: ['espacio_does'] },
      ] },
      { texto: '¿Tienen algo con jacuzzi?', tipo: 'absurda', resultados: [
        { prob: 85, texto: '“Siguiente ticket.”', efectos: { aura: 4 }, momento: 'Le pediste a DOES un aula con jacuzzi para la hackathon.' },
        { prob: 15, exito: true, texto: 'Hay un aula con bebedero. Casi.', efectos: { espacio: 18, aura: 6 }, flags: ['espacio_does'] },
      ] },
    ],
    sinRespuesta: { texto: 'Llamaron al ticket 215. Perdiste tu turno.', reponer: true },
  },

  // C6 · Encuentro · Seguridad
  {
    id: 'seguridad_lista', tipo: 'encuentro', personaje: 'seguridad', locacion: 'seguridad',
    globo: 'Su nombre no está en la lista.',
    requiere: { sinFlags: ['pases_ok'], dias: [3, 14] },
    opciones: [
      { texto: 'Tengo el correo de DCO aprobado.', tipo: 'buena', resultados: [
        { si: { flags: ['dco_ok'] }, exito: true, texto: '“Ah, ya. Pase nomás.” Pases listos.', efectos: { permisos: 25 }, flags: ['pases_ok'], anim: 'sello' },
        { si: { sinFlags: ['dco_ok'] }, texto: '“Ese correo no existe.”', cara: 'molesto', reponer: true },
      ] },
      { texto: 'Lo arreglamos con Rodado.', tipo: 'normal', resultados: [
        { texto: '“Si Rodado dice, Rodado dice.”', siguiente: 'ruteo_permisos' },
      ] },
      { texto: '¿Y si entra disfrazado de cachimbo?', tipo: 'absurda', resultados: [
        { prob: 15, exito: true, texto: 'Funcionó. Nadie sospechó del cachimbo de 45 años.', efectos: { permisos: 20, aura: 10 }, momento: 'Metiste al sponsor a la PUCP disfrazado de cachimbo.' },
        { prob: 85, texto: '“Tampoco está en la lista.”', efectos: { aura: 3 } },
      ] },
    ],
    sinRespuesta: { texto: 'El guardia volvió a revisar la lista. Tampoco.', reponer: true },
  },

  // ---------- Ruteo (solo entran por una interrupción o una cadena) ----------

  // C3 · Ruteo · ¡DOES canceló!
  {
    id: 'ruteo_espacio', tipo: 'ruteo', locacion: 'campus', encadenada: true, segundos: 5,
    globo: '¡Sin aula! ¿A quién vas?',
    opciones: [
      { texto: 'Ir con el Ing. Rodado', tipo: 'buena', resultados: [
        { prob: 85, exito: true, texto: '“Listo, el aula es tuya.” ¡Respuesta correcta!', efectos: { espacio: 30 }, flags: ['espacio_v'], anim: 'sello' },
        { prob: 15, texto: 'Rodado estaba de vacaciones. Hiciste todo bien.', efectos: { espacio: 5 } },
      ] },
      { texto: 'Ir con Alberto Cawama', tipo: 'absurda', resultados: [
        { texto: '“Podemos verlo el sábado.” El evento es el viernes.', contadores: { paseos: 1 }, efectos: { espacio: 2 }, momento: 'Con el aula cancelada, fuiste donde Cawama. “Podemos verlo el sábado.” El evento era el viernes.' },
      ] },
      { texto: 'Volver a DOES', tipo: 'normal', resultados: [
        { prob: 50, texto: '“Ya, ahora sí.” (Esta vez sí.)', efectos: { espacio: 20 }, flags: ['espacio_does_2'], anim: 'sello' },
        { prob: 50, texto: '“Mándalo por correo con copia a tres personas.”', contadores: { correos: 1 } },
      ] },
    ],
    sinRespuesta: { texto: 'Te quedaste parado en medio del campus. Llovió.', efectos: { espacio: -5 } },
  },

  // Ruteo · Sponsor sin pase
  {
    id: 'ruteo_permisos', tipo: 'ruteo', locacion: 'campus', encadenada: true, segundos: 5,
    globo: 'Pases del sponsor y su carro. ¿Por dónde?',
    opciones: [
      { texto: 'DCO y Seguridad, por la vía formal', tipo: 'normal', resultados: [
        { si: { flags: ['dco_ok'] }, exito: true, texto: 'Todo en regla. Seguridad hasta sonrió.', efectos: { permisos: 25 }, flags: ['pases_ok'], anim: 'sello' },
        { si: { sinFlags: ['dco_ok'] }, texto: 'DCO: “Primero la plantilla versión 7.”', efectos: { permisos: 5 } },
      ] },
      { texto: 'Pedírselo al Ing. Rodado', tipo: 'buena', resultados: [
        { prob: 80, exito: true, texto: 'Rodado gestionó pases y carro. Leyenda.', efectos: { permisos: 30 }, flags: ['pases_ok'], anim: 'sello' },
        { prob: 20, texto: '“Pásame la placa del carro.” No la tienes.', efectos: { permisos: 8 } },
      ] },
      { texto: 'Buscar Seguridad en internet', tipo: 'absurda', resultados: [
        { texto: 'La dirección está desactualizada. Terminaste en un kiosko.', efectos: { aura: 5 }, dias: 1, momento: 'Buscaste la oficina de Seguridad en internet. La dirección estaba desactualizada.' },
      ] },
    ],
    sinRespuesta: { texto: 'El sponsor sigue sin pase. Y sin carro.', efectos: { permisos: -5 } },
  },

  // Ruteo · Catering encogido
  {
    id: 'ruteo_catering', tipo: 'ruteo', personaje: 'cafeteria', locacion: 'cafeteria', encadenada: true, segundos: 5,
    globo: '¡El catering es para 15! ¿Qué haces?',
    opciones: [
      { texto: 'Volver y aclarar: CIENTO cincuenta', tipo: 'buena', resultados: [
        { prob: 75, exito: true, texto: '“Ah, 150. Ya.” Arreglado.', efectos: { catering: 20 }, flags: ['catering_ok'] },
        { prob: 25, texto: '“150… panes. Sin relleno.”', efectos: { catering: 8 } },
      ] },
      { texto: 'Pizzas con la plata del premio', tipo: 'normal', resultados: [
        { texto: 'Hay pizza. El premio ahora es un abrazo.', efectos: { catering: 25, premio: -20 }, momento: 'Pagaste las pizzas con la plata del premio. El ganador se llevó un abrazo.' },
      ] },
      { texto: 'Que cada uno traiga su táper', tipo: 'absurda', resultados: [
        { texto: 'Hackathon modo picnic. Alguien trajo causa.', efectos: { catering: 6, aura: 6 } },
      ] },
    ],
    sinRespuesta: { texto: 'Doña Caty ya cerró la cafetería.', efectos: { catering: -5 } },
  },

  // Ruteo · Afiche con error
  {
    id: 'ruteo_afiche', tipo: 'ruteo', locacion: 'junta', encadenada: true, segundos: 5,
    globo: '“HACKATON” ya tiene 30 likes. ¿Qué haces?',
    opciones: [
      { texto: 'Corregir y resubir al toque', tipo: 'buena', resultados: [
        { prob: 75, exito: true, texto: 'Corregido. Nadie vio nada (todos vieron).', efectos: { difusion: 12 } },
        { prob: 25, texto: 'Ahora dice “HACKHATON”.', efectos: { difusion: 3 } },
      ] },
      { texto: 'Pedirle a IEEE CS PUCP que comparta', tipo: 'normal', resultados: [
        { texto: 'Compartieron. Con la h bien puesta.', efectos: { difusion: 15 } },
      ] },
      { texto: 'Decir que es a propósito', tipo: 'absurda', resultados: [
        { prob: 30, exito: true, texto: 'Se volvió meme. +200 inscritos (50 son bots).', efectos: { difusion: 20, aura: 8 }, momento: 'Escribiste “HACKATON” sin h y dijiste que era a propósito. Funcionó.' },
        { prob: 70, texto: 'Nadie te creyó. Ni Bugle.', efectos: { aura: 4 } },
      ] },
    ],
    sinRespuesta: { texto: 'El afiche sigue ahí. Mirándote.', efectos: { difusion: -3 } },
  },

  // Ruteo · Jurado de baja
  {
    id: 'ruteo_jurados', tipo: 'ruteo', locacion: 'campus', encadenada: true, segundos: 5,
    globo: 'Falta un jurado. ¿A quién llamas?',
    opciones: [
      { texto: 'A Luis Florido', tipo: 'buena', resultados: [
        { prob: 60, exito: true, texto: '“Con gusto.” Jurado de lujo.', efectos: { jurados: 20 } },
        { prob: 40, texto: '“Eso lo ve Beltrón.”', efectos: { jurados: 5 } },
      ] },
      { texto: 'A un egresado que ahora es senior', tipo: 'normal', resultados: [
        { texto: '“Voy, pero por Zoom.”', efectos: { jurados: 12 } },
      ] },
      { texto: 'A tu profe de colegio', tipo: 'absurda', resultados: [
        { prob: 20, exito: true, texto: 'Vino. Calificó con stickers de estrellita.', efectos: { jurados: 15, aura: 8 } },
        { prob: 80, texto: '“¿Quién eres?”', efectos: { aura: 3 } },
      ] },
    ],
    sinRespuesta: { texto: 'Nadie contestó. Es domingo.', efectos: { jurados: -3 } },
  },
]
