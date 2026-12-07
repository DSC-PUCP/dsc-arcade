// Simula muchas partidas de "¿Y EL CATERING?" con bots para revisar el balance.
// Uso: node scripts/simular-catering.ts [partidas] [segundos] [puntaje mínimo para la ruleta]
import { CFG_SIM, simular } from '../src/games/catering/simulador.ts'
const n = Number(process.argv[2]) || 500
const cfg = { ...CFG_SIM, gameSeconds: Number(process.argv[3]) || CFG_SIM.gameSeconds, prizeMinScore: Number(process.argv[4]) || CFG_SIM.prizeMinScore }
console.log(`${n} partidas de ${cfg.gameSeconds} s (ruleta desde ${cfg.prizeMinScore})`)
for (const bot of ['buena', 'azar', 'absurda', 'quieto'] as const) {
  const r = simular(bot, n, cfg)
  console.log(`${bot.padEnd(8)} promedio ${r.promedio.toFixed(0).padStart(4)} · ruleta ${(r.ruleta * 100).toFixed(0).padStart(3)}% · min ${r.min} · max ${r.max} · decisiones ${r.decisiones.toFixed(1)}`)
}
