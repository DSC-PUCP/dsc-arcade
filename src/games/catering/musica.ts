// Música de fondo de "¿Y EL CATERING?": chiptune sintetizado con Web Audio (sin archivos, funciona offline).
// Loop de 4 compases (Do – La m – Fa – Sol) con bajo, arpegio y hi-hat. En modo pánico sube el tempo.
// Respeta el botón general de Silenciar (isMuted) en cada nota.
import { isMuted } from '../../lib/sfx'

const BPM_NORMAL = 132
const BPM_PANICO = 172
const VOL = 0.05

// Semitonos desde La 220 Hz.
const nota = (semis: number) => 220 * 2 ** (semis / 12)
const ACORDES = [
  { bajo: -9, arpe: [3, 7, 10, 15] }, // Do
  { bajo: -12, arpe: [0, 3, 7, 12] }, // La m
  { bajo: -4, arpe: [8, 12, 15, 20] }, // Fa
  { bajo: -2, arpe: [10, 14, 17, 22] }, // Sol
]
// Melodía de 32 pasos (corcheas); null = silencio.
const MELODIA: (number | null)[] = [
  15, null, 15, 17, 19, null, 15, null, 12, null, 12, 15, 17, null, 15, 12,
  20, null, 19, 17, 15, null, 17, null, 22, null, 19, null, 17, 15, 14, null,
]

class Musica {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private timer: number | null = null
  private paso = 0
  private proxima = 0
  private bpm = BPM_NORMAL

  start() {
    if (this.timer !== null) return
    try {
      this.ctx ??= new AudioContext()
    } catch {
      return // sin Web Audio: el juego sigue sin música
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume()
    this.master ??= this.ctx.createGain()
    this.master.gain.value = VOL
    this.master.connect(this.ctx.destination)
    this.paso = 0
    this.proxima = this.ctx.currentTime + 0.05
    this.timer = window.setInterval(() => this.programar(), 50)
  }

  stop() {
    if (this.timer !== null) clearInterval(this.timer)
    this.timer = null
    this.master?.disconnect()
    this.bpm = BPM_NORMAL
  }

  setPanico(p: boolean) {
    this.bpm = p ? BPM_PANICO : BPM_NORMAL
  }

  /** Agenda las notas que caen en los próximos 150 ms (técnica de "lookahead"). */
  private programar() {
    const ctx = this.ctx
    if (!ctx) return
    const dur = 60 / this.bpm / 2 // corchea
    // Si la pestaña estuvo en segundo plano, no intentes ponerte al día de golpe.
    if (this.proxima < ctx.currentTime) this.proxima = ctx.currentTime + 0.05
    while (this.proxima < ctx.currentTime + 0.15) {
      if (!isMuted()) this.tocarPaso(this.paso, this.proxima, dur)
      this.paso = (this.paso + 1) % 32
      this.proxima += dur
    }
  }

  private tocarPaso(p: number, t: number, dur: number) {
    const acorde = ACORDES[Math.floor(p / 8)]
    if (p % 2 === 0) this.tono(nota(acorde.bajo - 12), t, dur * 1.6, 'triangle', 1)
    this.tono(nota(acorde.arpe[p % 4] + 12), t, dur * 0.5, 'square', 0.25)
    const m = MELODIA[p]
    if (m !== null) this.tono(nota(m + 12), t, dur * 0.9, 'square', 0.45)
    if (p % 2 === 1) this.hat(t)
  }

  private tono(freq: number, t: number, dur: number, type: OscillatorType, vol: number) {
    const ctx = this.ctx!
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = type
    o.frequency.setValueAtTime(freq, t)
    g.gain.setValueAtTime(vol, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + dur)
    o.connect(g).connect(this.master!)
    o.start(t)
    o.stop(t + dur)
  }

  private hat(t: number) {
    const ctx = this.ctx!
    const len = Math.floor(ctx.sampleRate * 0.03)
    const buf = ctx.createBuffer(1, len, ctx.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len)
    const s = ctx.createBufferSource()
    const g = ctx.createGain()
    const f = ctx.createBiquadFilter()
    f.type = 'highpass'
    f.frequency.value = 6000
    g.gain.value = 0.25
    s.buffer = buf
    s.connect(f).connect(g).connect(this.master!)
    s.start(t)
  }
}

/** Un solo reproductor para toda la app: así no se crea un AudioContext por partida. */
export const musica = new Musica()
