import type { Notificacion } from '../../games/catering/tipos.ts'
import { JUNTA } from './personajes.ts'

// Notificaciones de ambiente: no bloquean, se pegan en los bordes y se van solas (~5 s).
// Las que tienen `clic` son trampas buenas: si las clicas a tiempo, suman.
export const NOTIFICACIONES: Notificacion[] = [
  { id: 'mama', de: 'Mamá', texto: '¿Ya comiste?' },
  { id: 'parcial', de: 'Calendario', texto: 'Parcial de Algoritmia el jueves 🙃' },
  { id: 'utec_visto', de: 'IEEE CS UTEC', texto: 'Vio tu mensaje.' },
  { id: 'utp_mismo_dia', de: 'DSC UTP', texto: 'Publicó su hackathon el mismo día que tú 👀' },
  { id: 'bugle_catering', de: 'Bugle', texto: '¿Ya pediste el catering? 🐧', requiere: { sinFlags: ['catering_ok'] } },
  { id: 'bots', de: 'Formulario', texto: '📈 +3 inscritos (2 son bots)' },
  { id: 'vice_1', de: JUNTA.vice, texto: 'quién se encarga del afiche' },
  { id: 'vice_2', de: JUNTA.vice, texto: '…' },
  { id: 'vice_3', de: JUNTA.vice, texto: 'ya lo hago yo' },
  { id: 'tia', de: 'Tía Gladys', texto: 'Te mandó un audio de 7 minutos 🎤' },
  { id: 'cawama_2', de: 'Correo', texto: 'Cawama · Enviado hace 2 días · Leído: ❌', requiere: { flags: ['paseo_cawama'] }, peso: 2 },
  { id: 'cawama_5', de: 'Correo', texto: 'Cawama · Enviado hace 5 días · Leído: ❌', requiere: { flags: ['paseo_cawama'] }, peso: 2 },
  { id: 'presi_cawama', de: JUNTA.presi, texto: '¿respondió Cawama?', requiere: { flags: ['paseo_cawama'] } },
  { id: 'vice_jaja', de: JUNTA.vice, texto: 'jajaja', requiere: { flags: ['paseo_cawama'] } },
  { id: 'pizzas', de: JUNTA.vice, texto: '¿quién pidió 200 pizzas?', requiere: { max: { premio: 15 } } },
  { id: 'does_sistema', de: 'DOES', texto: 'El sistema de reservas está en mantenimiento.' },
  { id: 'rodado_pulgar', de: 'Ing. Rodado', texto: '👍', requiere: { flags: ['espacio_v'] } },
  // Clicables (rápido = puntos)
  { id: 'mentor_dm', de: 'Instagram', texto: 'Un mentor respondió tu DM 👀 ¡Clic!', peso: 1.5, clic: { texto: '¡Mentor confirmado!', efectos: { jurados: 5, aura: 1 } } },
  { id: 'sponsor_mail', de: 'Correo', texto: 'Sponsor: “¿Aún hay espacio para un logo?” ¡Clic!', peso: 1.2, clic: { texto: '¡Logo vendido!', efectos: { sponsors: 6 } } },
  { id: 'reel', de: 'Instagram', texto: 'Tu reel está despegando 🚀 ¡Clic para fijarlo!', peso: 1.2, clic: { texto: 'Reel fijado.', efectos: { difusion: 5 } } },
  { id: 'panetones', de: 'Cafetería', texto: 'Oferta: panetón 2x1 🎄 ¡Clic!', clic: { texto: 'Panetones asegurados.', efectos: { catering: 5 } } },
  { id: 'cadena', de: 'Grupo familiar', texto: 'Reenvía esto a 10 personas o… ¡Clic!', clic: { texto: 'Reenviaste una cadena. Raro, pero sumó.', efectos: { difusion: 2, aura: 2 } } },
]
