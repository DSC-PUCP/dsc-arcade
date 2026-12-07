import type { Personaje } from '../../games/catering/tipos.ts'

// Personas y áreas de la PUCP SIEMPRE con nombre parodia (spec §7.0). Sponsors: arquetipos inventados.
// Para poner arte: public/catering/personajes/<id>-neutral.png y <id>-reaccion.png. Si no hay, sale un placeholder.
const lista: Personaje[] = [
  // PUCP (parodia)
  { id: 'rodado', nombre: 'Ing. Rodado', rol: 'El que sí resuelve', emoji: '🧑‍🏫', color: '#7be36f', alAbandonar: '…Ya. Me voy a almorzar.' },
  { id: 'cawama', nombre: 'Alberto Cawama', rol: 'Te pasea con cariño', emoji: '📅', color: '#ffd23f', alAbandonar: 'Lo vemos el sábado, entonces.' },
  { id: 'florido', nombre: 'Luis Florido', rol: 'Director de carrera', emoji: '👓', color: '#b9b3ff', alAbandonar: 'Pasa cuando quieras. Eso lo ve Beltrón.' },
  { id: 'beltron', nombre: 'Beltrón', rol: 'Jefe final del V', emoji: '☕', color: '#64c462', alAbandonar: 'Cierra la puerta al salir.' },
  { id: 'bartola', nombre: 'Bartola', rol: 'Coordinador de Telecom', emoji: '📡', color: '#9fd8ff', alAbandonar: 'Se me cortó la señal… ah, no, te fuiste.' },
  { id: 'otro_coord', nombre: 'El Otro Coordinador', rol: 'Electrónica (nombre pendiente)', emoji: '🔌', color: '#ff9f9f', alAbandonar: 'Nadie se acuerda de mí. Normal.' },
  { id: 'solario', nombre: 'Solario', rol: 'Señor de las extensiones', emoji: '🔋', color: '#ffd23f', alAbandonar: 'Me llevo mis extensiones.' },
  { id: 'does', nombre: 'Yoana (DOES)', rol: 'Reservas de espacios', emoji: '🎧', color: '#b9b3ff', alAbandonar: 'Siguiente ticket, por favor.' },
  { id: 'dco', nombre: 'DCO', rol: 'Dirección de Comunicados Oficiales', emoji: '🗂️', color: '#e9f9e7', alAbandonar: 'Su trámite queda en estado “pendiente”.' },
  { id: 'seguridad', nombre: 'Seguridad', rol: 'La lista manda', emoji: '🦺', color: '#ffd23f', alAbandonar: 'Tampoco estás en la lista de despedidas.' },
  { id: 'cafeteria', nombre: 'Doña Caty', rol: 'Cafetería', emoji: '🍳', color: '#ff9f9f', alAbandonar: '¿Y el pedido? ¿Lo anoto o no?' },
  // Sponsors (arquetipos)
  { id: 'entregables', nombre: 'Sr. Entregables', rol: 'Sponsor pedilón', emoji: '🕶️', color: '#3f3797', alAbandonar: 'Eso te costará un logo extra.' },
  { id: 'chill', nombre: 'La Chill Corp', rol: 'Sponsor chill', emoji: '🧋', color: '#9fd8ff', alAbandonar: 'Normal, normal. Todo bien.' },
  { id: 'brayan', nombre: 'Brayan de DisruptIA', rol: 'Sponsor startupero', emoji: '🚀', color: '#b9b3ff', alAbandonar: '¿Hola? ¿Se cortó? Bro, cero sinergia.' },
  { id: 'chipchevere', nombre: 'ChipChévere S.A.C.', rol: 'Sponsor de hardware', emoji: '💾', color: '#7be36f', alAbandonar: 'Me llevo las laptops, ¿ya?' },
  { id: 'codocorp', nombre: 'CodoCorp', rol: 'Le das la mano…', emoji: '🤝', color: '#ffd23f', alAbandonar: 'Ya que te vas… ¿me cargas esto?' },
  { id: 'chamba', nombre: 'Corporación Chamba Infinita', rol: 'Sponsor malvado', emoji: '🧐', color: '#ff6b6b', alAbandonar: 'Muajaja. Igual te cobro el tiempo.' },
  { id: 'mentora', nombre: 'Mentora Senior', rol: 'Egresada, ahora en una big tech', emoji: '👩‍💼', color: '#b9b3ff', alAbandonar: 'Ok… búscame en LinkedIn.' },
  // Agrupaciones (nombres por confirmar)
  { id: 'dsc_uni', nombre: 'Rep. DSC UNI', rol: 'Aliado para difusión', emoji: '🤖', color: '#ff9f9f' },
  { id: 'dsc_utp', nombre: 'Rep. DSC UTP', rol: 'Rival amistoso', emoji: '🏁', color: '#ffd23f' },
  { id: 'ieee_pucp', nombre: 'Rep. IEEE CS PUCP', rol: 'El aliado confiable', emoji: '💙', color: '#9fd8ff' },
  { id: 'ieee_utec', nombre: 'Rep. IEEE CS UTEC', rol: 'Te dejó en visto', emoji: '👀', color: '#e9f9e7' },
  // Internos
  { id: 'bugle', nombre: 'Bugle', rol: 'Tu asistente pingüino', emoji: '🐧', color: '#7be36f' },
  { id: 'junta', nombre: 'Junta DSC', rol: 'El grupo de WhatsApp', emoji: '💚', color: '#e9f9e7' },
]

export const PERSONAJES: Record<string, Personaje> = Object.fromEntries(lista.map((p) => [p.id, p]))

/**
 * Cameos de la junta en el chat (intro y reporte).
 * Decisión: por la regla "nunca nombres reales", aparecen por cargo. Para poner nombres, cambia estos textos.
 */
export const JUNTA = { presi: 'Presi', vice: 'Vice', diseno: 'El de Diseño' }
