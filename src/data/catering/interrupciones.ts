import type { Interrupcion } from '../../games/catering/tipos.ts'

// Interrupciones a pantalla completa: atender (abandonas la conversación y vas al ruteo) o quedarte
// (la emergencia queda abierta y, si se vence, castiga). Cada una sale como máximo una vez por partida.
export const INTERRUPCIONES: Interrupcion[] = [
  {
    id: 'does_cancelo', peso: 4,
    titulo: 'DOES canceló tu reserva',
    detalle: 'Motivo: “se cruzó con otra actividad”.',
    requiere: { flags: ['espacio_does'] },
    alAparecer: { texto: 'DOES canceló tu reserva.', efectos: { espacio: -20 }, quitaFlags: ['espacio_does'], flags: ['does_cancelo'] },
    ruteo: 'ruteo_espacio', plazoDias: 2,
    alVencer: { texto: 'El aula ahora es un pasillo.', efectos: { espacio: -15 }, anim: 'pasillo', momento: 'DOES te canceló el aula y preferiste quedarte conversando. Terminaste en el pasillo.' },
  },
  {
    id: 'sponsor_sin_pase', peso: 2,
    titulo: 'Tu sponsor no figura en la lista de Seguridad',
    detalle: 'Ni él ni su carro. Llega el día del evento.',
    requiere: { min: { sponsors: 35 }, sinFlags: ['pases_ok'], dias: [5, 14] },
    ruteo: 'ruteo_permisos', plazoDias: 2,
    alVencer: { texto: 'Seguridad: “Ese carro no entra.”', efectos: { permisos: -15 } },
  },
  {
    id: 'catering_cancelo', peso: 3,
    titulo: 'Cafetería: “¿El pedido era para 15, no?”',
    detalle: 'Era para 150.',
    requiere: { flags: ['catering_ok'] },
    alAparecer: { texto: 'El catering se encogió a 15 personas.', efectos: { catering: -15 }, quitaFlags: ['catering_ok'] },
    ruteo: 'ruteo_catering', plazoDias: 1,
    alVencer: { texto: 'Quedó pedido para 15. Suerte con los otros 135.', efectos: { catering: -10 } },
  },
  {
    id: 'afiche_error', peso: 2,
    titulo: 'El afiche dice “HACKATON”',
    detalle: 'Ya se publicó. Ya tiene 30 likes.',
    requiere: { dias: [3, 12] },
    alAparecer: { texto: 'Publicaste “HACKATON”. Sin h.', efectos: { difusion: -10 } },
    ruteo: 'ruteo_afiche', plazoDias: 2,
    alVencer: { texto: 'Ahora todos dicen “hackaton”. Es oficial.', efectos: { difusion: -8 } },
  },
  {
    id: 'jurado_baja', peso: 2,
    titulo: 'Un jurado canceló: “me salió un viaje”',
    requiere: { min: { jurados: 30 }, dias: [6, 14] },
    alAparecer: { texto: 'Perdiste un jurado.', efectos: { jurados: -15 } },
    ruteo: 'ruteo_jurados', plazoDias: 2,
    alVencer: { texto: 'El jurado será Bugle. Bugle está feliz.', efectos: { jurados: -5 } },
  },
]
