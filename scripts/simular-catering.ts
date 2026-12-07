// Simula muchas partidas de "¿Y EL CATERING?" con bots para revisar el balance.
// Uso: node scripts/simular-catering.ts [partidas]
import { simular } from '../src/games/catering/simulador.ts'
const n = Number(process.argv[2]) || 500
for (const bot of ['buena', 'azar', 'absurda', 'quieto'] as const) {
  const r = simular(bot, n)
  console.log(`${bot.padEnd(8)} promedio ${r.promedio.toFixed(0).padStart(4)} · ruleta ${(r.ruleta * 100).toFixed(0).padStart(3)}% · min ${r.min} · max ${r.max} · decisiones ${r.decisiones.toFixed(1)}`)
}
