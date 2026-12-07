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

  // ---------- Espacio: el V, la FECI y el paseo de Cawama ----------

  // Mini consejo del V: Beltrón + Bartola + El Otro Coordinador
  {
    id: 'consejo_v', tipo: 'encuentro', personaje: 'beltron', locacion: 'pabellon_v', peso: 1.5,
    globo: 'Somos tres coordinadores. Necesitas los tres votos.',
    requiere: { sinFlags: ['espacio_v'] },
    opciones: [
      { texto: 'Traer café para los tres', tipo: 'buena', resultados: [
        { prob: 75, exito: true, texto: 'Tres votos a favor. ¡Stand junto al V!', efectos: { espacio: 25, permisos: 5 }, flags: ['espacio_v'], anim: 'sello' },
        { prob: 25, texto: 'El Otro Coordinador no toma café. 2 a 1.', efectos: { espacio: 10 } },
      ] },
      { texto: 'Mandar un correo formal a los tres', tipo: 'normal', resultados: [
        { prob: 50, texto: 'Respondieron dos. Algo es algo.', efectos: { espacio: 12 } },
        { prob: 50, texto: 'Se fue a spam. Los tres.', contadores: { correos: 1 } },
      ] },
      { texto: 'Decidirlo con piedra, papel o tijera', tipo: 'absurda', resultados: [
        { prob: 15, exito: true, texto: 'Ganaste a los tres. Con tijera.', efectos: { espacio: 22, aura: 12 }, flags: ['espacio_v'], anim: 'sello', momento: 'Ganaste un espacio en el V jugando piedra, papel o tijera contra tres coordinadores.' },
        { prob: 85, texto: 'Beltrón sacó piedra. Fin de la reunión.', efectos: { aura: 4 }, relacion: -1 },
      ] },
    ],
    sinRespuesta: { texto: 'Votaron sin ti. Ganó “lo vemos la otra semana”.', reponer: true },
  },

  {
    id: 'bartola_wifi', tipo: 'encuentro', personaje: 'bartola', locacion: 'pabellon_v',
    globo: '¿Y el wifi? Yo soy de Telecom, yo veo el wifi.',
    opciones: [
      { texto: 'Necesitamos red para 150 laptops.', tipo: 'buena', resultados: [
        { prob: 70, exito: true, texto: 'Te puso un router dedicado. Bartola, crack.', efectos: { espacio: 12, jurados: 3 }, cara: 'feliz' },
        { prob: 30, texto: '“El router es del 2014, pero aguanta.”', efectos: { espacio: 5 } },
      ] },
      { texto: 'Usaremos datos del celular.', tipo: 'normal', resultados: [{ texto: '“Valiente.” Te mira con pena.', efectos: { espacio: 2 } }] },
      { texto: '¿El wifi se puede bajar de internet?', tipo: 'absurda', resultados: [
        { texto: 'Bartola se tomó cinco minutos de silencio.', efectos: { aura: 5 }, relacion: -1, momento: 'Le preguntaste al coordinador de Telecom si el wifi se puede bajar de internet.' },
      ] },
    ],
    sinRespuesta: { texto: 'Bartola se fue a reiniciar un router.' },
  },

  {
    id: 'otro_coord', tipo: 'encuentro', personaje: 'otro_coord', locacion: 'pabellon_v',
    globo: 'Hola. Soy el otro coordinador. ¿Te acuerdas de mí?',
    opciones: [
      { texto: '¡Claro! Usted es clave, ingeniero.', tipo: 'buena', resultados: [
        { prob: 75, exito: true, texto: 'Se emocionó. Te prestó un aula de Electrónica.', efectos: { espacio: 15 }, cara: 'feliz', relacion: 1 },
        { prob: 25, texto: '“¿Cómo me llamo?” …Silencio.', efectos: { espacio: 3 }, cara: 'molesto' },
      ] },
      { texto: 'Perdón, ¿y usted es…?', tipo: 'normal', resultados: [{ texto: '“Nadie se acuerda.” Igual firmó.', efectos: { espacio: 6 } }] },
      { texto: '¿Usted es Beltrón con lentes?', tipo: 'absurda', resultados: [
        { texto: '“…” Se fue. Sin firmar.', efectos: { aura: 4 }, relacion: -2, momento: 'Confundiste a El Otro Coordinador con Beltrón con lentes.' },
      ] },
    ],
    sinRespuesta: { texto: 'Pasó a tu lado. Tampoco lo reconociste.' },
  },

  {
    id: 'solario_ext', tipo: 'encuentro', personaje: 'solario', locacion: 'campus',
    globo: 'Tengo tres extensiones y un proyector. ¿Te sirven?',
    opciones: [
      { texto: '¡Sí! Las cuido con mi vida.', tipo: 'buena', resultados: [
        { texto: 'Enchufes para todos. Aula +1 nivel.', efectos: { espacio: 10 }, cara: 'feliz' },
      ] },
      { texto: 'Solo el proyector, gracias.', tipo: 'normal', resultados: [{ texto: 'Proyector conseguido. Enchufes, no.', efectos: { espacio: 5 } }] },
      { texto: '¿Y una máquina de cancha?', tipo: 'absurda', resultados: [
        { prob: 15, exito: true, texto: 'Tenía una. Nadie sabe por qué.', efectos: { catering: 15, aura: 10 }, momento: 'Solario te prestó una máquina de canchita para la hackathon.' },
        { prob: 85, texto: '“No, joven.” Se llevó las extensiones.', efectos: { aura: 3 } },
      ] },
    ],
    sinRespuesta: { texto: 'Se las prestó a otra agrupación. Ni modo.' },
  },

  // La FECI: aquí brilla la opción dorada del Auditorio
  {
    id: 'feci_espacio', tipo: 'encuentro', locacion: 'feci', peso: 2,
    globo: 'Estás en la FECI. Al fondo, el Auditorio brilla.',
    requiere: { sinFlags: ['espacio_v', 'cawama_si'] },
    opciones: [
      { texto: 'Pedir el Auditorio FECI ✨', tipo: 'absurda', dorada: true, resultados: [
        { texto: 'Correo enviado a Cawama ✉️', flags: ['paseo_cawama'], contadores: { correos: 1 }, anim: 'correo', siguiente: 'cawama_correo', reponer: true },
      ] },
      { texto: 'Ir al V con Beltrón', tipo: 'buena', resultados: [{ texto: 'Buena decisión. Al V.', siguiente: 'consejo_v' }] },
      { texto: 'Pedir aula en DOES', tipo: 'normal', resultados: [{ texto: 'A sacar ticket.', siguiente: 'does_reserva' }] },
    ],
    sinRespuesta: { texto: 'Te quedaste mirando el Auditorio. Brillaba.', reponer: true },
  },

  // §7.6 El Paseo de Cawama
  {
    id: 'cawama_correo', tipo: 'correo', personaje: 'cawama', locacion: 'oficina_cawama', encadenada: true,
    globo: 'Para: Cawama · Asunto: Auditorio 🙏 · Leído: ❌',
    opciones: [
      { texto: 'Reenviar con copia a su secretaria', tipo: 'normal', resultados: [
        { prob: 60, texto: 'Respuesta: “Mejor conversemos en persona.”', contadores: { correos: 1 }, siguiente: 'cawama_persona' },
        { prob: 40, texto: 'Leído por la secretaria. Cawama: ❌', contadores: { correos: 1 } },
      ] },
      { texto: 'Soltar a Cawama e ir con Rodado', tipo: 'buena', resultados: [{ texto: 'Sabia decisión. Rodado te espera.', siguiente: 'rodado_espacio', efectos: { aura: 3 } }] },
      { texto: 'Mandarle un sticker de Bugle', tipo: 'absurda', resultados: [
        { prob: 20, texto: '“Jaja. Conversemos en persona.”', efectos: { aura: 6 }, siguiente: 'cawama_persona' },
        { prob: 80, texto: 'Leído: ❌. Ni el sticker.', efectos: { aura: 3 }, contadores: { correos: 1 } },
      ] },
    ],
    sinRespuesta: { texto: 'Pasó un día. Leído: ❌', dias: 1, contadores: { correos: 1 } },
  },
  {
    id: 'cawama_persona', tipo: 'encuentro', personaje: 'cawama', locacion: 'feci', encadenada: true,
    globo: 'Mejor lo conversamos en persona. ¿Mañana 7:30 a.m.?',
    opciones: [
      { texto: 'Ahí estaré, ingeniero.', tipo: 'normal', resultados: [{ texto: 'Te levantaste a las 5. Perdiste un día.', dias: 1, siguiente: 'cawama_reunion' }] },
      { texto: 'Mejor voy con Beltrón.', tipo: 'buena', resultados: [{ texto: '“Como gustes.” Al V.', siguiente: 'consejo_v' }] },
      { texto: '¿No puede ser por Zoom?', tipo: 'absurda', resultados: [{ texto: '“Ese correo no me llegó.”', contadores: { correos: 1 }, efectos: { aura: 4 }, siguiente: 'cawama_correo' }] },
    ],
    sinRespuesta: { texto: '“Entonces el lunes.” El evento es el viernes.', dias: 1, contadores: { paseos: 1 } },
  },
  {
    id: 'cawama_reunion', tipo: 'reunion', personaje: 'cawama', locacion: 'oficina_cawama', encadenada: true,
    globo: '',
    burbujas: ['Qué gusto verte. ¿Un cafecito?', 'El auditorio es muy solicitado, ¿sabes?', 'Mira, te propongo algo…'],
    opciones: [],
    sinRespuesta: [
      { prob: 97, texto: '“Podemos verlo el sábado.” El evento es el viernes.', efectos: { espacio: 2 }, contadores: { paseos: 1 }, cara: 'feliz', bugle: 'sad', momento: 'Fuiste a una reunión a las 7:30 a.m. con Cawama. “Podemos verlo el sábado.”' },
      { prob: 3, texto: 'CAWAMA DIJO SÍ. El Auditorio FECI es tuyo.', efectos: { espacio: 50, aura: 100 }, flags: ['cawama_si', 'espacio_v'], anim: 'dorado', bugle: 'party', momento: 'Lo imposible: Cawama te dio el Auditorio FECI.' },
    ],
  },

  {
    id: 'rodado_favor', tipo: 'encuentro', personaje: 'rodado', locacion: 'pabellon_v',
    globo: '¿Me ayudas con un favorcito? Son 40 sillas.',
    requiere: { flags: ['espacio_v'], sinFlags: ['favor_rodado'] },
    opciones: [
      { texto: '¡Claro, ingeniero! Al toque.', tipo: 'buena', resultados: [
        { texto: 'Sillas movidas. Rodado gestionó tus pases.', efectos: { permisos: 20 }, relacion: 1, flags: ['favor_rodado'], cara: 'feliz' },
      ] },
      { texto: 'Le mando a un cachimbo.', tipo: 'normal', resultados: [{ texto: 'El cachimbo movió 12 sillas y desapareció.', efectos: { permisos: 5 }, flags: ['favor_rodado'] }] },
      { texto: 'Solo si me carga en las sillas.', tipo: 'absurda', resultados: [
        { texto: '“…” Te mira fijo. Te vas.', efectos: { aura: 5 }, relacion: -1, flags: ['favor_rodado'] },
      ] },
    ],
    sinRespuesta: { texto: 'Rodado movió las sillas solo. Suspiró fuerte.', relacion: -1, flags: ['favor_rodado'] },
  },

  // ---------- Sponsors (arquetipos) ----------

  {
    id: 'entregables', tipo: 'encuentro', personaje: 'entregables', locacion: 'san_isidro',
    globo: 'Pongo S/ 2000. Quiero mi logo en polos, afiche… y tu frente.',
    opciones: [
      { texto: 'Polos y afiche, sí. Frente, no.', tipo: 'buena', resultados: [
        { prob: 75, exito: true, texto: '“Acepto. Por ahora.” ¡Trato!', efectos: { sponsors: 22 }, cara: 'feliz' },
        { prob: 25, texto: 'Pidió tres entregables más. Firmaste por cansancio.', efectos: { sponsors: 12, difusion: -3 } },
      ] },
      { texto: 'Le paso la propuesta por correo.', tipo: 'normal', resultados: [{ texto: 'Respondió con 14 cambios. Algo es algo.', efectos: { sponsors: 8 } }] },
      { texto: 'Le ofrezco tatuarme el logo.', tipo: 'absurda', resultados: [
        { prob: 15, exito: true, texto: 'Aceptó. Es temporal. Creo.', efectos: { sponsors: 30, aura: 10 }, momento: 'Te tatuaste (temporal) el logo del Sr. Entregables para cerrar el sponsorship.' },
        { prob: 85, texto: '“Eso no es un entregable.” Se fue.', efectos: { aura: 4 } },
      ] },
    ],
    sinRespuesta: { texto: 'Te mandó un Excel con 40 entregables.', efectos: { sponsors: 3 } },
  },

  {
    id: 'chill', tipo: 'llamada', personaje: 'chill', locacion: 'zoom',
    globo: 'Normal, normal. Mándame el deck cuando puedas.',
    opciones: [
      { texto: 'Te lo mando ahorita mismo.', tipo: 'buena', resultados: [
        { prob: 60, exito: true, texto: '“Normal. Va.” Y sí respondió. Milagro.', efectos: { sponsors: 18 }, cara: 'feliz' },
        { prob: 40, texto: 'Nunca respondió el correo. Normal.', contadores: { correos: 1 } },
      ] },
      { texto: 'Te lo mando el lunes.', tipo: 'normal', resultados: [{ texto: '“Normal.” Nadie mandó nada.', efectos: { sponsors: 3 } }] },
      { texto: 'Te lo mando por audio de WhatsApp.', tipo: 'absurda', resultados: [
        { prob: 20, exito: true, texto: '“Normal.” Le encantó. Puso plata.', efectos: { sponsors: 15, aura: 6 } },
        { prob: 80, texto: 'Audio de 7 minutos. Lo escuchó en x2. Nada.', efectos: { aura: 3 } },
      ] },
    ],
    sinRespuesta: { texto: '“Normal, cuando puedas.” Nunca pudiste.' },
  },

  {
    id: 'chipchevere', tipo: 'encuentro', personaje: 'chipchevere', locacion: 'san_isidro',
    globo: 'Te presto 20 laptops. Solo una charlita de 2 horitas.',
    opciones: [
      { texto: 'Trato: laptops y charla de 20 minutos.', tipo: 'buena', resultados: [
        { prob: 70, exito: true, texto: '“Chévere.” Laptops y un mentor de regalo.', efectos: { sponsors: 15, jurados: 8 }, cara: 'feliz' },
        { prob: 30, texto: 'La charla duró 2 horas igual.', efectos: { sponsors: 12, difusion: -3 } },
      ] },
      { texto: 'Acepto las 2 horitas.', tipo: 'normal', resultados: [{ texto: 'Dos horas de charla sobre chips. Laptops ok.', efectos: { sponsors: 12, jurados: 3 } }] },
      { texto: '¿Y si las laptops dan la charla?', tipo: 'absurda', resultados: [
        { texto: '“Eso es… innovador.” No.', efectos: { aura: 4 } },
      ] },
    ],
    sinRespuesta: { texto: 'Le prestó las laptops a DSC UTP.', efectos: { sponsors: -2 } },
  },

  {
    id: 'codocorp', tipo: 'encuentro', personaje: 'codocorp', locacion: 'san_isidro',
    globo: '¡Claro que los apoyamos! Ya que estamos… ¿una cosita?',
    opciones: [
      { texto: 'Aceptar el apoyo', tipo: 'buena', resultados: [{ texto: 'Te dio la mano. Ya va por el codo.', efectos: { sponsors: 15 }, siguiente: 'codocorp_2' }] },
      { texto: 'Pedir el apoyo por escrito', tipo: 'normal', resultados: [{ texto: 'Por escrito: “una cosita”. Eso dice.', efectos: { sponsors: 8 } }] },
      { texto: 'Darle la mano y salir corriendo', tipo: 'absurda', resultados: [
        { texto: 'Te alcanzó en el ascensor.', efectos: { aura: 5 }, siguiente: 'codocorp_2' },
      ] },
    ],
    sinRespuesta: { texto: 'Te abrazó. Ahora eres parte de CodoCorp.' },
  },
  {
    id: 'codocorp_2', tipo: 'encuentro', personaje: 'codocorp', locacion: 'san_isidro', encadenada: true, segundos: 4,
    globo: 'Ya que estamos… ¿un stand más grande? ¿Y 5 posts?',
    opciones: [
      { texto: 'Hasta aquí nomás, gracias.', tipo: 'buena', resultados: [{ texto: '“Ok, ok.” Te soltó el codo.', efectos: { sponsors: 3 } }] },
      { texto: 'Bueno, ya que estamos…', tipo: 'normal', resultados: [{ texto: '+Plata, −tiempo. Perdiste un día.', efectos: { sponsors: 12 }, dias: 1 }] },
      { texto: 'Pedirle el hombro también', tipo: 'absurda', resultados: [
        { prob: 30, exito: true, texto: 'Se lo dio. CodoCorp patrocina hasta el hombro.', efectos: { sponsors: 18, aura: 8 } },
        { prob: 70, texto: '“Eso ya es mucho.” Se ofendió.', efectos: { sponsors: -5, aura: 4 } },
      ] },
    ],
    sinRespuesta: { texto: 'Aceptaste en silencio. Ya son 8 posts.', efectos: { difusion: -4 } },
  },

  // C5 · Corporación Chamba Infinita
  {
    id: 'chamba', tipo: 'encuentro', personaje: 'chamba', locacion: 'san_isidro',
    globo: 'S/ 100. A cambio: 10 posts, stand de 8 horas y nuestro nombre.',
    opciones: [
      { texto: 'Gracias, pero no.', tipo: 'buena', resultados: [{ texto: 'Dignidad intacta. Billetera, también vacía.', efectos: { aura: 5 }, relacion: -1 }] },
      { texto: 'Negociemos: 3 posts y S/ 300.', tipo: 'normal', resultados: [
        { prob: 50, texto: '“Muajaja… acepto.” Trato justo (raro).', efectos: { sponsors: 15 } },
        { prob: 50, texto: '“S/ 90 y 12 posts.” Empeoró.', efectos: { sponsors: 3 } },
      ] },
      { texto: '¡Acepto todo!', tipo: 'absurda', resultados: [
        { texto: 'S/ 100. Bugle llora sobre el billete.', efectos: { sponsors: 5, difusion: -15 }, anim: 'billete', bugle: 'sad', momento: 'Aceptaste 10 posts, 8 horas de stand y cambiar el nombre de la hackathon por S/ 100.' },
      ] },
    ],
    sinRespuesta: { texto: '“El silencio es un sí.” Te mandó el contrato.', efectos: { difusion: -5 } },
  },

  {
    id: 'mentora_zoom', tipo: 'llamada', personaje: 'mentora', locacion: 'zoom',
    globo: 'Me encantaría ser jurado. ¿Qué día era?',
    opciones: [
      { texto: 'El viernes. Le mando invitación ya.', tipo: 'buena', resultados: [
        { prob: 75, exito: true, texto: 'Confirmada. Trae a dos colegas.', efectos: { jurados: 22 }, cara: 'feliz' },
        { prob: 25, texto: '“Ese día viajo.” Recomendó a alguien.', efectos: { jurados: 8 } },
      ] },
      { texto: 'Le confirmo luego.', tipo: 'normal', resultados: [{ texto: 'Se le olvidó. A ti también.', efectos: { jurados: 4 } }] },
      { texto: 'Cuando usted quiera, la esperamos.', tipo: 'absurda', resultados: [
        { texto: 'Llegó el sábado. Muy puntual.', efectos: { aura: 4 }, momento: 'Le dijiste a la jurado que viniera cuando quisiera. Llegó el sábado.' },
      ] },
    ],
    sinRespuesta: { texto: '“¿Hola? ¿Se congeló?” Colgó.', efectos: { jurados: -2 } },
  },

  // ---------- Agrupaciones ----------

  // C9 · IEEE CS PUCP
  {
    id: 'ieee_pucp', tipo: 'encuentro', personaje: 'ieee_pucp', locacion: 'campus',
    globo: '¿Les ayudamos con la difusión?',
    opciones: [
      { texto: '¡Sí! Co-posteamos.', tipo: 'buena', resultados: [{ exito: true, texto: 'Post compartido. Y te consiguieron un mentor.', efectos: { difusion: 20, jurados: 5 }, cara: 'feliz' }] },
      { texto: 'Lo vemos.', tipo: 'normal', resultados: [{ texto: 'Lo vieron. Nada más.' }] },
      { texto: 'No, gracias, somos autosuficientes.', tipo: 'absurda', resultados: [
        { texto: 'Bugle: “¿Por qué?”', efectos: { difusion: -10, aura: 3 }, bugle: 'sad', momento: 'Le dijiste a IEEE CS PUCP que no necesitabas ayuda. Necesitabas ayuda.' },
      ] },
    ],
    sinRespuesta: { texto: 'Igual compartieron. Son buena gente.', efectos: { difusion: 8 } },
  },
  {
    id: 'ieee_utec', tipo: 'encuentro', personaje: 'ieee_utec', locacion: 'campus', peso: 0.7,
    globo: '(Te dejó en visto.)',
    opciones: [
      { texto: 'Insistir con cariño', tipo: 'buena', resultados: [
        { prob: 25, exito: true, texto: '¡Respondió! “👍”. Histórico.', efectos: { difusion: 10, aura: 5 } },
        { prob: 75, texto: 'Visto. Otra vez.', efectos: { aura: 1 } },
      ] },
      { texto: 'Mandarle un meme', tipo: 'normal', resultados: [{ texto: 'Reaccionó con 👀. Nada más.', efectos: { difusion: 2 } }] },
      { texto: 'Llamarle a las 3 a.m.', tipo: 'absurda', resultados: [
        { texto: 'Contestó dormido: “sí, sí, comparto”. No compartió.', efectos: { aura: 5 } },
      ] },
    ],
    sinRespuesta: { texto: 'Visto a las 11:58 p. m.' },
  },
  {
    id: 'dsc_uni', tipo: 'encuentro', personaje: 'dsc_uni', locacion: 'campus',
    globo: 'Compartimos tu post, causa. ¿Compartes el nuestro?',
    opciones: [
      { texto: 'Obvio, alianza de DSCs.', tipo: 'buena', resultados: [{ exito: true, texto: 'Alianza sellada. Llegaste a la UNI.', efectos: { difusion: 18 }, cara: 'feliz' }] },
      { texto: 'Mañana lo comparto.', tipo: 'normal', resultados: [{ texto: 'Lo compartiste en historias. 24 horas.', efectos: { difusion: 6 } }] },
      { texto: 'Solo si el nuestro va primero.', tipo: 'absurda', resultados: [
        { texto: 'Publicaron los dos a la vez. Empate.', efectos: { difusion: 5, aura: 3 } },
      ] },
    ],
    sinRespuesta: { texto: 'Compartieron el suyo. El tuyo, no.' },
  },
  {
    id: 'dsc_utp', tipo: 'encuentro', personaje: 'dsc_utp', locacion: 'campus',
    globo: '¿Co-organizamos? Nuestro logo un poquito más grande, nomás.',
    opciones: [
      { texto: 'Co-organizamos, logos del mismo tamaño.', tipo: 'buena', resultados: [
        { prob: 70, exito: true, texto: 'Trato. Mitad de la chamba, doble difusión.', efectos: { difusion: 15, sponsors: 5 } },
        { prob: 30, texto: 'Su logo salió más grande igual.', efectos: { difusion: 10 } },
      ] },
      { texto: 'Lo conversamos.', tipo: 'normal', resultados: [{ texto: 'Publicaron su hackathon el mismo día.', efectos: { difusion: -5 } }] },
      { texto: 'Solo si nuestro logo es 3D.', tipo: 'absurda', resultados: [
        { texto: 'Hicieron un logo 3D. Ahora es más grande.', efectos: { difusion: 8, aura: 5 } },
      ] },
    ],
    sinRespuesta: { texto: 'DSC UTP publicó su hackathon el mismo día 👀', efectos: { difusion: -5 } },
  },

  // ---------- Junta, difusión, premio ----------

  {
    id: 'junta_afiche', tipo: 'encuentro', personaje: 'junta', locacion: 'junta',
    globo: 'Vice: quién se encarga del afiche',
    opciones: [
      { texto: 'Yo lo hago hoy.', tipo: 'buena', resultados: [
        { prob: 75, exito: true, texto: 'Afiche bacán. Hasta tiene tipografía.', efectos: { difusion: 18 } },
        { prob: 25, texto: 'Lo hiciste a las 3 a.m. Se nota.', efectos: { difusion: 8 } },
      ] },
      { texto: 'Esperar a que alguien responda', tipo: 'normal', resultados: [{ texto: 'Vice: “…” · Vice: “ya lo hago yo”', efectos: { difusion: 12 } }] },
      { texto: 'Que lo haga Bugle', tipo: 'absurda', resultados: [
        { prob: 30, exito: true, texto: 'Bugle hizo el mejor afiche de la historia.', efectos: { difusion: 20, aura: 8 }, bugle: 'party' },
        { prob: 70, texto: 'Bugle no tiene dedos.', efectos: { aura: 4 }, bugle: 'sad' },
      ] },
    ],
    sinRespuesta: { texto: 'Vice: “ya lo hago yo”', efectos: { difusion: 8 } },
  },
  {
    id: 'junta_pizzas', tipo: 'encuentro', personaje: 'junta', locacion: 'junta',
    globo: 'Presi: ¿pedimos 200 pizzas con la plata del premio?',
    opciones: [
      { texto: 'No. El premio no se toca.', tipo: 'buena', resultados: [{ texto: 'Sabio. El premio sigue vivo.', efectos: { premio: 8 } }] },
      { texto: 'Mitad pizza, mitad premio.', tipo: 'normal', resultados: [{ texto: 'Equilibrio perfecto. Nadie está feliz.', efectos: { catering: 12, premio: -6 } }] },
      { texto: '¡200 pizzas! ¡Que viva la hackathon!', tipo: 'absurda', resultados: [
        { texto: 'Hay pizza para un año. Premio: un abrazo.', efectos: { catering: 30, premio: -25, aura: 5 }, momento: 'Gastaste la plata del premio en 200 pizzas. El ganador recibió un abrazo.' },
      ] },
    ],
    sinRespuesta: { texto: 'Vice: “¿quién pidió 200 pizzas?”', efectos: { catering: 15, premio: -15 } },
  },
  {
    id: 'junta_premio', tipo: 'encuentro', personaje: 'junta', locacion: 'junta',
    globo: 'Vice: ¿y qué premio ponemos?',
    opciones: [
      { texto: 'Laptop, si los sponsors ponen.', tipo: 'buena', resultados: [
        { si: { min: { sponsors: 45 } }, exito: true, texto: '¡Hay laptop! El premio ahora sí motiva.', efectos: { premio: 30 }, anim: 'sello' },
        { si: { max: { sponsors: 44 } }, texto: '¿Con qué sponsors? Premio: un vale.', efectos: { premio: 8 } },
      ] },
      { texto: 'Polo DSC y gloria eterna.', tipo: 'normal', resultados: [{ texto: 'La gloria eterna no se puede vender.', efectos: { premio: 12 } }] },
      { texto: 'Un llavero de Bugle.', tipo: 'absurda', resultados: [
        { prob: 20, exito: true, texto: 'Se volvió objeto de culto. Todos lo quieren.', efectos: { premio: 18, difusion: 8, aura: 8 } },
        { prob: 80, texto: 'Es un llavero. De Bugle. No oficial.', efectos: { premio: 3, aura: 3 } },
      ] },
    ],
    sinRespuesta: { texto: 'Nadie decidió. El premio es “la experiencia”.' },
  },
  {
    id: 'dco_post', tipo: 'encuentro', personaje: 'dco', locacion: 'dco',
    globo: 'Podemos publicarlo en canales oficiales. Llene el formulario F-27.',
    requiere: { flags: ['dco_ok'] },
    opciones: [
      { texto: 'Lleno el F-27 ahorita.', tipo: 'buena', resultados: [{ exito: true, texto: 'Publicado en el boletín oficial. ¡Difusión real!', efectos: { difusion: 18 }, anim: 'sello' }] },
      { texto: '¿No hay un F-26 más corto?', tipo: 'normal', resultados: [{ texto: 'El F-26 pide el F-27.', efectos: { difusion: 3 } }] },
      { texto: 'Llenarlo con lapicero de gel verde', tipo: 'absurda', resultados: [{ texto: '“Solo tinta azul.” Rechazado.', efectos: { aura: 4 } }] },
    ],
    sinRespuesta: { texto: 'El formulario venció. Pida el F-28.' },
  },
  {
    id: 'cachimbo', tipo: 'encuentro', personaje: 'bugle', locacion: 'campus', peso: 0.8,
    globo: 'Un cachimbo pregunta: “¿Qué es una hackathon?”',
    opciones: [
      { texto: 'Explicarle e inscribirlo al toque', tipo: 'buena', resultados: [{ texto: 'Se inscribió con 6 amigos.', efectos: { difusion: 10 } }] },
      { texto: 'Darle el link y seguir', tipo: 'normal', resultados: [{ texto: 'Lo guardó en favoritos. Para siempre.', efectos: { difusion: 3 } }] },
      { texto: '“Es un hackeo pero con maratón”', tipo: 'absurda', resultados: [
        { texto: 'Llegó en zapatillas de running.', efectos: { difusion: 4, aura: 5 }, momento: 'Le explicaste a un cachimbo que una hackathon es un hackeo con maratón. Llegó a correr.' },
      ] },
    ],
    sinRespuesta: { texto: 'El cachimbo se fue a un taller de Excel.' },
  },
  {
    id: 'parcial', tipo: 'encuentro', personaje: 'bugle', locacion: 'salon_pepita', peso: 0.8,
    globo: 'Recordatorio: parcial de Algoritmia mañana 🙃',
    requiere: { dias: [4, 11] },
    opciones: [
      { texto: 'Estudiar un ratito y volver', tipo: 'buena', resultados: [{ texto: 'Aprobaste. Bugle orgulloso.', efectos: { aura: 6 }, bugle: 'party' }] },
      { texto: 'Organizar y rezar', tipo: 'normal', resultados: [{ texto: 'Sacaste 11. La hackathon avanzó.', efectos: { difusion: 5, sponsors: 3 } }] },
      { texto: 'Hacer una hackathon del parcial', tipo: 'absurda', resultados: [
        { texto: 'El profe no entendió. Tú tampoco.', efectos: { aura: 6 } },
      ] },
    ],
    sinRespuesta: { texto: 'Se te pasó el parcial. Y el día.', dias: 1 },
  },

  // ---------- Golpes de suerte (una tecla) ----------

  // C10 · El post viral
  {
    id: 'suerte_viral', tipo: 'suerte', personaje: 'bugle', locacion: 'junta', segundos: 3.5,
    globo: 'Tu afiche de las 3 a.m. con un error se volvió meme.',
    opciones: [{ texto: 'Aprovechar el meme', tipo: 'buena', resultados: [
      { prob: 70, exito: true, texto: '¡Viral! Llegaste hasta Arequipa.', efectos: { difusion: 20 }, bugle: 'party' },
      { prob: 30, texto: 'Ahora todos creen que es un evento de memes.', efectos: { difusion: 10 } },
    ] }],
    sinRespuesta: { texto: 'El meme se aprovechó solo.', efectos: { difusion: 12 } },
  },
  {
    id: 'suerte_lluvia', tipo: 'suerte', personaje: 'bugle', locacion: 'campus', segundos: 3.5,
    globo: 'Llueve en Lima. Sí, en serio.',
    opciones: [{ texto: 'Sacar el paraguas (no tienes)', tipo: 'normal', resultados: [{ texto: 'Nadie sale de su casa. −Asistencia.', efectos: { difusion: -8 }, bugle: 'sad' }] }],
    sinRespuesta: { texto: 'Te mojaste. La difusión también.', efectos: { difusion: -8 } },
  },
  {
    id: 'suerte_plata', tipo: 'suerte', personaje: 'bugle', locacion: 'campus', segundos: 3.5,
    globo: 'Bugle encontró S/ 50 en su capucha.',
    opciones: [{ texto: '¡Para el catering!', tipo: 'buena', resultados: [{ texto: 'Alcanzó para gaseosas. Bugle, héroe.', efectos: { catering: 8, sponsors: 3 }, bugle: 'party' }] }],
    sinRespuesta: { texto: 'Bugle se compró un helado. Merecido.', efectos: { aura: 2 } },
  },
  {
    id: 'suerte_inscritos', tipo: 'suerte', personaje: 'bugle', locacion: 'junta', segundos: 3.5,
    globo: '📈 +40 inscritos en una hora.',
    opciones: [{ texto: 'Revisar quiénes son', tipo: 'normal', resultados: [
      { prob: 60, texto: '35 son reales. ¡Bacán!', efectos: { difusion: 10 } },
      { prob: 40, texto: '38 son bots. Pero cuentan, ¿no?', efectos: { difusion: 4 } },
    ] }],
    sinRespuesta: { texto: 'No revisaste. Mejor así.', efectos: { difusion: 6 } },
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
