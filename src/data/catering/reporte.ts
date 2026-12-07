import type { FrasesReporte } from '../../games/catering/tipos.ts'

// Frases del reporte post-evento ("EL PUNTO PUCP — EDICIÓN ESPECIAL").
// Los titulares y lugares se evalúan en orden: gana el primero cuya condición se cumple.
export const REPORTE: FrasesReporte = {
  pilares: {
    espacio: {
      nombre: 'Espacio', emoji: '🏛️',
      alto: ['Aula del V con aire acondicionado. Lujo asiático.', 'Hubo enchufes para todos. Milagro documentado.'],
      medio: ['Aula sin proyector, pero con fe.', 'Un aula. Con eco. Pero aula.'],
      bajo: ['Se hizo en el pasillo. Conectaron las laptops al extintor.', 'El evento fue en una escalera. Muy “networking”.'],
    },
    catering: {
      nombre: 'Catering', emoji: '🍕',
      alto: ['Hubo buffet. Alguien se llevó táper.', 'Sobró pizza. Nadie lo puede creer.'],
      medio: ['Panetón para todos. Es diciembre, es válido.', 'Hubo galletas. De las de agua, pero galletas.'],
      bajo: ['El catering fue un tomatodo compartido.', 'Tres bolsas de chifles y mucha fe.'],
    },
    sponsors: {
      nombre: 'Sponsors', emoji: '💸',
      alto: ['Llovieron sponsors. Hasta sobraron stickers.', 'Un sponsor pagó el premio y el taxi.'],
      medio: ['Un sponsor puso algo. No preguntes qué.', 'Pagaron en “exposure” y un poco de plata.'],
      bajo: ['El único sponsor fue tu tío.', 'El sponsor oficial fue la máquina de gaseosas.'],
    },
    premio: {
      nombre: 'Premio', emoji: '🏆',
      alto: ['El ganador se llevó una laptop. Lloró.', 'Premio en efectivo. Hubo gritos.'],
      medio: ['Premio: un polo DSC y aplausos sinceros.', 'Un vale de consumo y gloria eterna.'],
      bajo: ['El premio fue un llavero de Bugle (no oficial).', 'El premio fue “la experiencia”.'],
    },
    difusion: {
      nombre: 'Difusión', emoji: '📣',
      alto: ['Tres grupos de WhatsApp hablaron del evento.', 'El post llegó hasta la UNI. Y volvió.'],
      medio: ['El post tuvo 40 likes. 12 eran de la junta.', 'Se compartió en historias. Por 24 horas.'],
      bajo: ['Ni siquiera se difundió. Tu mamá compartió el post.', 'El afiche se publicó el mismo día. A las 11 p. m.'],
    },
    jurados: {
      nombre: 'Jurados y mentores', emoji: '🎤',
      alto: ['Jurados de lujo. Uno vino en terno.', 'Mentores toda la noche. Uno trajo café.'],
      medio: ['Un jurado vino. El otro mandó un audio.', 'Mentores por Zoom, con la cámara apagada.'],
      bajo: ['El jurado fue Bugle. Le dio 10 a todos.', 'Los mentores fueron una IA y un profe de turno.'],
    },
    permisos: {
      nombre: 'Permisos', emoji: '🪪',
      alto: ['Todos los pases listos. Seguridad hasta saludó.', 'El sponsor entró con carro y todo.'],
      medio: ['El sponsor entró… después de 40 minutos.', 'Pases listos, menos el del carro.'],
      bajo: ['El sponsor hizo su pitch por la reja.', 'Seguridad no encontró a nadie en la lista.'],
    },
  },
  rangos: [
    { min: 850, emoji: '🏆', nombre: 'Leyenda del DSC', frase: 'Hasta la IEEE CS de UTEC quiere ser aliada.', bugle: 'party' },
    { min: 650, emoji: '💚', nombre: 'Evento bacán', frase: 'Se habló de esto en tres grupos de WhatsApp.', bugle: 'party' },
    { min: 450, emoji: '😅', nombre: 'Sobrevivió', frase: 'Hubo evento. Eso cuenta. Creo.', bugle: 'happy' },
    { min: 250, emoji: '🫠', nombre: 'Evento en el pasillo', frase: 'Fueron 6 personas, 4 eran de la junta.', bugle: 'sad' },
    { min: 0, emoji: '💀', nombre: '¿Y EL CATERING?', frase: 'La hackathon fue un grupo de Telegram con 3 mensajes.', bugle: 'sad' },
  ],
  titulares: [
    { si: (r) => r.secreto === 'cawama', texto: () => 'HISTÓRICO: CAWAMA DIJO SÍ. HACKATHON EN EL AUDITORIO FECI' },
    { si: (r) => r.secreto === 'caos', texto: () => 'LA MEJOR HACKATHON DE LA HISTORIA (POR ACCIDENTE)' },
    { si: (r) => r.flags.includes('chifles'), texto: (r) => `HACKATHON DSC: ${r.asistentes} ASISTENTES Y CERO CHIFLES DE SOBRA` },
    { si: (r) => r.stats.espacio < 20, texto: (r) => `HACKATHON EN EL PASILLO: ${r.asistentes} VALIENTES Y UN EXTINTOR` },
    { si: (r) => r.stats.permisos < 30 && r.stats.sponsors > 50, texto: () => 'SPONSOR HACE SU PITCH POR LA REJA. SEGURIDAD: “NO ESTÁ EN LA LISTA”' },
    { si: (r) => r.puntaje >= 850, texto: (r) => `HACKATHON DSC ROMPE TODO: ${r.asistentes} ASISTENTES Y CATERING DE SOBRA` },
    { si: (r) => r.stats.catering < 25, texto: (r) => `${r.asistentes} PERSONAS PREGUNTAN: ¿Y EL CATERING?` },
    { si: (r) => r.stats.difusion < 25, texto: () => 'HUBO HACKATHON Y NADIE SE ENTERÓ' },
    { si: () => true, texto: (r) => `HACKATHON DSC: ${r.asistentes} ASISTENTES Y CERO DRAMAS (MENTIRA)` },
  ],
  lugares: [
    { si: (r) => r.secreto === 'cawama', texto: 'Auditorio FECI ✨' },
    { si: (r) => r.stats.espacio < 20, texto: 'El pasillo' },
    { si: (r) => r.flags.includes('espacio_v'), texto: 'Pabellón V' },
    { si: (r) => r.flags.includes('espacio_does'), texto: 'Aula reservada por DOES' },
    { si: (r) => r.stats.espacio >= 50, texto: 'Un aula decente' },
    { si: () => true, texto: 'Un aula sin proyector' },
  ],
  momentoPorDefecto: 'Sobreviviste 14 días sin hacer nada memorable. Respeto.',
}
