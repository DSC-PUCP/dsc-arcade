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
      { texto: 'Lo hicimos en Comic Sans, para que sea amigable.', tipo: 'absurda', resultados: [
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
]
