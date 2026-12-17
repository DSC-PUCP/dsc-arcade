# Juegos grupales con celulares (Precio Justo Tech y Batalla de Equipos)

Estado al 2026-12-17. Lo construyeron dos agentes en paralelo, con un tercero de orquestador, en una sola sesión que se cortó antes de tiempo.
El estado detallado de cada juego (qué funciona y qué falta) está en:

- `docs/precio/ESTADO.md`: Precio Justo Tech
- `docs/batalla/ESTADO.md`: Batalla de Equipos

## Idea

La laptop del stand es la **pantalla grande (host)**. Los jugadores escanean un QR y juegan desde su celular.
Hay dos juegos:

1. **Precio Justo Tech** (`precio`): se muestra un producto tech y cada uno apuesta su precio en secreto desde el celular. Gana el que más se acerque al precio real sin pasarse.
2. **Batalla de Equipos** (`batalla`): batalla naval tech, equipo contra equipo (hasta 4 vs 4). Cada jugador esconde un barco, todos responden preguntas tech a la vez y cada acierto da una bomba para tirar al tablero rival. La partida dura como máximo unos 5 minutos.

## Arquitectura

```
Laptop (/)                           Celulares (/play/<juego>/<CODIGO>)
  <PrecioJusto> / <Batalla>   ⇄  canal "dsc-arcade:<juego>:<CODIGO>"  ⇄  <PrecioPhone> / <BatallaPhone>
  host = única autoridad              mandan intenciones: join, bid, place, answer, fire…
  difunde "state" completo            renderizan el último "state"
```

- **`src/lib/realtime.ts`**: la sala. `openRoom(game, code)` devuelve `send(type, data)`, `on(type, cb)`, `onStatus(cb)` y `close()`. También exporta `newRoomCode()`, `joinUrl(game, code)` (la URL que va en el QR), `clientId()` y `parsePlayPath()`.
  - Con `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` usa **Supabase Realtime**, solo broadcast: no hay tablas, SQL ni RLS.
  - Sin esas variables, o con `?rt=local` en la URL, usa **BroadcastChannel**, que solo funciona entre pestañas del mismo navegador. Sirve para desarrollar y probar sin internet.
  - Patrón: el host difunde el estado completo cada vez que algo cambia y cada ~2 s como latido. Así un celular que entra tarde o recarga se sincroniza solo. Los jugadores se identifican por `clientId()`, que se guarda en `sessionStorage` y sobrevive a una recarga de la pestaña.
  - Si el host (la laptop) recarga, la partida se pierde. Por ahora es una limitación aceptada.
- **`src/main.tsx`**: si la ruta empieza con `/play/`, monta `src/PhoneApp.tsx` (la vista de celular, sin hub ni Bugle). Si no, monta `App`.
- **`vercel.json`**: ya reescribe todo a `index.html`, así que `/play/...` funciona en prod.
- Registro de los juegos: `GAMES` en `App.tsx`, `GameId` en `src/lib/config.ts`, `config.games.precio|batalla` en `src/config/arcade.json`, `BADGES` en `src/lib/prize.ts`, `GAME_LABEL` en `src/lib/bugle/orchestrator.ts` y los eventos Bugle `precio_*` y `batalla_*` en `src/lib/bugle/bus.ts`.

## Supabase (paso manual, ya hecho)

- Proyecto creado. Las variables van en **Vercel → Settings → Environment Variables** con estos nombres exactos:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY` (la *publishable key*, que es pública por diseño)
- En local van en `.env.local`, que está ignorado por git. Pídele los valores a quien administra el proyecto.
- Vite incrusta las variables al compilar: si las cambias en Vercel, **hay que redeployar**.
- Conexión verificada el 2026-12-17: dos clientes se suscribieron al canal y el broadcast llegó de uno al otro.
- Límites del plan free: ~100 mensajes/s por proyecto y 200 conexiones concurrentes. Alcanza de sobra para un stand.
- Si en Supabase activan **Realtime → "Private channels only"**, esto deja de funcionar: los canales que usamos son públicos.

## Cómo probar

```bash
npm run dev                       # puerto 5173
# Laptop:  http://localhost:5173/?rt=local   → entra al juego, sale el QR y el código
# Celular: http://localhost:5173/play/precio/CODIGO?rt=local  (en otras pestañas del mismo navegador)
```

- Con celulares de verdad necesitas Supabase (sin `?rt=local`) y que el celular llegue a la laptop: `npx vite --host` y escaneas el QR estando en la misma red, o lo pruebas directamente en el deploy de Vercel.
- E2E automático: los agentes jugaron partidas completas con `playwright-core` y Edge del sistema (`chromium.launch({ channel: 'msedge' })`), con una página de laptop y varias de celular en el mismo browser context. Esos scripts quedaron en un scratchpad temporal. Si los quieres recuperar, la estructura está descrita en el ESTADO.md de cada juego.
- `npm test` corre las pruebas de los motores (`src/games/precio/engine.test.ts`, `src/games/batalla/engine.test.ts`).

## Pendientes generales

- Probar en el stand con celulares reales y con la red de la universidad: latencia de Supabase y QR legible desde 1–2 m.
- Lobby y QR están duplicados en los dos juegos. Si se agrega un tercer juego con celulares, conviene extraer un `RoomLobby` compartido.
- Si se cae la laptop, la partida se pierde. Se podría guardar el estado del host en `localStorage` para retomarla.
