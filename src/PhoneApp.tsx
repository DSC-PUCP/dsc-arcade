import { parsePlayPath } from './lib/realtime'
import { PrecioPhone } from './games/precio/PrecioPhone'
import { BatallaPhone } from './games/batalla/BatallaPhone'

/** Vista de celular: se abre al escanear el QR de un juego grupal (/play/<juego>/<código>). Sin hub ni Bugle. */
export default function PhoneApp() {
  const play = parsePlayPath()
  return (
    <div className="phone-app">
      {play?.game === 'precio' && <PrecioPhone code={play.code} />}
      {play?.game === 'batalla' && <BatallaPhone code={play.code} />}
      {play && play.game !== 'precio' && play.game !== 'batalla' && <p className="card">Juego desconocido 🤔</p>}
    </div>
  )
}
