import type { Pilar } from '../../games/catering/tipos.ts'
import { JUNTA } from './personajes.ts'

// Intro y "¿Cómo se juega?" de ¿Y EL CATERING?: para quien nunca organizó un evento.
// Bugle narra cada paso. Frases cortas: se leen de pie, a 1–2 m de la pantalla.

/** Chat de la junta que abre el juego. */
export const CHAT_INTRO: { de: string; texto: string }[] = [
  { de: JUNTA.presi, texto: 'ya confirmamos la hackathon' },
  { de: JUNTA.vice, texto: 'para cuándo' },
  { de: JUNTA.presi, texto: 'en 2 semanas' },
  { de: JUNTA.vice, texto: '…' },
  { de: 'Bugle', texto: '🐧 ok nadie entre en pánico' },
]

/** Paso 1: qué es una hackathon y qué necesita. */
export const HACKATHON = {
  titulo: '¿Qué estás organizando?',
  bugle: 'Una hackathon: equipos que programan un día entero por un premio.',
  intro: 'Para que salga bien, necesitas conseguir 7 cosas:',
  cierre: 'Si una falla, se nota el día del evento.',
}

/** Qué es cada pilar, en cristiano. Nombre y emoji salen del reporte. */
export const QUE_ES: Record<Pilar, string> = {
  espacio: 'Un aula donde quepan todos.',
  catering: 'Comida. Sin comida, nadie se queda.',
  sponsors: 'Empresas que ponen la plata.',
  premio: 'Algo bacán para el equipo ganador.',
  difusion: 'Que la gente se entere y se inscriba.',
  jurados: 'Gente que sabe y elige al ganador.',
  permisos: 'Que la universidad te deje hacerlo.',
}

/** Paso 2: las reglas. `{seg}` se reemplaza por la duración. */
export const COMO_SE_JUEGA = {
  titulo: '¿Cómo se juega?',
  bugle: '{seg} = 14 días. El reloj no espera a nadie.',
  reglas: [
    { icono: '💬', texto: 'Alguien te habla. Elige 1, 2 o 3 antes de que se acabe la barra.' },
    { icono: '⏳', texto: 'Si no decides, igual pasa el día. Y suele salir mal.' },
    { icono: '🚨', texto: 'Emergencias: atiéndela y dejas a alguien hablando solo. O déjala pendiente, pero vence.' },
    { icono: '🔔', texto: 'Algunas notificaciones se pueden tocar. A veces suman.' },
    { icono: '⚡', texto: 'Responder rápido te da Aura ✨.' },
    { icono: '🔥', texto: 'Los últimos 3 días: MODO PÁNICO.' },
  ],
}

/** Paso 3: a quién te vas a cruzar (ids de personajes.ts). */
export const ELENCO = {
  titulo: '¿Con quién te vas a cruzar?',
  bugle: 'Nadie es malo. Bueno, casi nadie.',
  grupos: [
    { emoji: '🏛️', nombre: 'La universidad', texto: 'Reservas, trámites y gente que te pasea.', ids: ['rodado', 'cawama', 'does', 'dco'] },
    { emoji: '💸', nombre: 'Los sponsors', texto: 'Tienen la plata, pero piden cosas a cambio.', ids: ['entregables', 'brayan', 'chamba'] },
    { emoji: '🤝', nombre: 'Otras agrupaciones', texto: 'Aliados para difundir. O te dejan en visto.', ids: ['ieee_pucp', 'dsc_uni', 'ieee_utec'] },
  ],
  final: 'Al final sale el periódico con cómo te fue.',
  pista: 'Pista: desconfía de quien dice “lo vemos el sábado”.',
}

/** Todo el texto del tutorial, para las pruebas (largo y nombres reales). */
export const TEXTOS_TUTORIAL: string[] = [
  ...CHAT_INTRO.map((m) => m.texto),
  HACKATHON.titulo, HACKATHON.bugle, HACKATHON.intro, HACKATHON.cierre,
  ...Object.values(QUE_ES),
  COMO_SE_JUEGA.titulo, COMO_SE_JUEGA.bugle, ...COMO_SE_JUEGA.reglas.map((r) => r.texto),
  ELENCO.titulo, ELENCO.bugle, ...ELENCO.grupos.flatMap((g) => [g.nombre, g.texto]), ELENCO.final, ELENCO.pista,
]
