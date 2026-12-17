// Bots para simular partidas completas (balance y pruebas). Sin React.
import { calcularReporte, crearEstado, opcionesVisibles, paso, type Estado } from './engine.ts'
import { CONTENIDO } from '../../data/catering/index.ts'
import type { ConfigCatering } from './tipos.ts'

// Igual que games.catering en src/config/arcade.json: si cambias uno, cambia el otro.
export const CFG_SIM: ConfigCatering = {
  gameSeconds: 120, days: 14, secondsPerDecision: [5, 4, 3], decisionSpeedupDays: [8, 12],
  firstDecisionSeconds: 7, feedbackSeconds: 1.1, interruptSeconds: 4, interruptChance: 0.35, prizeMinScore: 720,
}

export type Bot = 'buena' | 'azar' | 'absurda' | 'quieto'

/** Juega una partida completa; el bot "piensa" entre 1,2 y 3 s. */
export function jugar(bot: Bot, semilla: number, cfg = CFG_SIM): Estado {
  let s = crearEstado(CONTENIDO, cfg, semilla)
  let r = semilla * 7919
  const azar = () => ((r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff)
  let espera = 1.2 + azar() * 1.8
  let carta = ''
  for (let i = 0; i < 5000 && s.fase !== 'fin'; i++) {
    s = paso(s, { type: 'tick', dt: 0.1 }, CONTENIDO, cfg)
    if (bot === 'quieto') continue
    if (s.fase === 'interrupcion') {
      s = paso(s, { type: bot === 'azar' && azar() < 0.5 ? 'quedarse' : 'atender' }, CONTENIDO, cfg)
      continue
    }
    if (s.fase !== 'carta' || !s.carta) continue
    const id = `${s.carta.id}-${s.usadas.length}-${s.elecciones.length}`
    if (id !== carta) { carta = id; espera = 1.2 + azar() * 1.8 }
    if (s.carta.transcurrido < Math.min(espera, s.carta.limite - 0.2)) continue
    const ops = opcionesVisibles(s, CONTENIDO)
    if (!ops.length) continue
    let i2 = Math.floor(azar() * ops.length)
    if (bot === 'buena') i2 = Math.max(0, ops.findIndex((o) => o.tipo === 'buena'))
    if (bot === 'absurda') i2 = Math.max(0, ops.findIndex((o) => o.tipo === 'absurda'))
    s = paso(s, { type: 'elegir', i: i2 }, CONTENIDO, cfg)
    // si estaba muteado, vuelve a intentar
    if (s.fase === 'carta') s = paso(s, { type: 'elegir', i: i2 }, CONTENIDO, cfg)
  }
  return s
}

export function simular(bot: Bot, n: number, cfg = CFG_SIM) {
  const puntajes: number[] = []
  let ruleta = 0
  let decisiones = 0
  for (let k = 1; k <= n; k++) {
    const s = jugar(bot, k, cfg)
    const rep = calcularReporte(s, CONTENIDO, cfg)
    puntajes.push(rep.puntaje)
    if (rep.premio) ruleta++
    decisiones += s.elecciones.length
  }
  return {
    promedio: puntajes.reduce((a, b) => a + b, 0) / n,
    ruleta: ruleta / n,
    min: Math.min(...puntajes),
    max: Math.max(...puntajes),
    decisiones: decisiones / n,
  }
}
