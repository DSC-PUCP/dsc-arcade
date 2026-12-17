# Precio Justo Tech — estado (2026-12-17)

Juego grupal: la laptop muestra un producto tech y cada jugador apuesta su precio desde el celular (QR). Gana quien queda más cerca **sin pasarse**.

## Reglas actuales (config en `src/config/arcade.json` → `games.precio`)

- Entre 1 y 10 jugadores (`maxPlayers`). Hay 5 rondas (`rounds`) y 20 s para apostar (`secondsPerBid`). La ronda se cierra antes si ya apostaron todos los celulares conectados.
- Las apuestas son secretas y van de S/ 0 a S/ 99 999 (`maxBid`), con 1 decimal como máximo. Se puede cambiar la apuesta mientras la ronda está abierta.
- Puntaje:
  - Si no te pasas, sacas `round(100 × apuesta / precio)` puntos.
  - Si te pasas o no apuestas, sacas 0.
  - Quien queda más cerca sin pasarse suma +25 (`winnerBonus`). Si hay empate exacto, ganan todos los empatados.
  - Si quedas a 2 % o menos sin pasarte (`exactPct`), es "¡PRECIO JUSTO!" y suma +50 más (`exactBonus`).
  - Si todos se pasan, nadie gana la ronda.
- Productos trampa: el 60 % de las partidas (`trapChance`) incluye **uno** (gratis o absurdo), y nunca en la primera ronda. Los productos se mezclan por rango de precio: nunca salen dos del mismo rango seguidos.
- Ranking: manda el puntaje, luego las rondas ganadas y luego los precios justos. Si empatan en todo, comparten puesto.
- Ruleta:
  - Con 2 o más jugadores, gira el primer puesto (o todos los empatados en el primero) si tiene más de 0 puntos.
  - Si juega 1 persona sola, solo gira si su promedio por ronda llega a 90 (`prizeMinAvgSolo`).
- Quien entra tarde arranca con 0 puntos y puede apostar en la ronda en curso. En el podio final ya no se puede entrar.
- El host puede expulsar jugadores (botón ✕ al pasar el mouse sobre su ficha). Un expulsado no puede volver a esa sala.
- Tras la revelación, la partida avanza sola en 15 s (`autoNextSeconds`; con 0 se desactiva).

## Archivos

- `src/games/precio/engine.ts`: lógica pura. Incluye:
  - las transiciones con `paso(estado, accion, cfg)`, el puntaje (`puntuar`), el ranking y el premio;
  - `elegirProductos`;
  - `vista()`: la foto pública que se difunde a los celulares. Nunca incluye montos ajenos durante la apuesta, ni el resultado antes del veredicto.
- `src/games/precio/escala.ts`: escala de la recta numérica (pasa a logarítmica si los montos están muy separados) y reparto de fichas en carriles.
- `src/games/precio/engine.test.ts`: 24 pruebas. Cubren puntaje, empates, todos se pasan, trampa de S/ 0, entrada tarde, expulsión, fases inválidas, secreto de la vista, selección de productos, recta y contenido.
- `src/games/precio/PrecioJusto.tsx`: pantalla de la laptop (lobby con QR → apuesta → revelación por etapas → podio). Se maneja con Enter: en el lobby empieza la partida; en la revelación salta la animación o pasa a la siguiente ronda.
- `src/games/precio/PrecioPhone.tsx`: pantalla del celular (nombre → teclado numérico → resultado propio → puesto final).
- `src/games/precio/Recta.tsx`, `ui.tsx` y `hooks.ts`: componentes de apoyo. Los estilos están en `precio.css` (prefijos `pj-` para la laptop y `pjp-` para el celular).
- `src/data/precio/productos.ts`: 35 productos (4 de ellos trampa), cada uno con `fuente` y `fecha`.

## Protocolo (sobre `src/lib/realtime.ts`)

- Mensajes del celular a la laptop: `hola` (pide el estado ya), `join {nombre}`, `bid {ronda (empieza en 0), monto}` y `ping` cada 3 s.
- Mensaje de la laptop a los celulares: `state` (una `Vista`), cada vez que algo cambia y además cada 2 s como latido.
- Conexión: si la laptop no recibe ningún mensaje de un celular en 9 s, lo marca "dormido". A los dormidos no se les espera para cerrar la ronda antes de tiempo.
- Recuperación del celular:
  - Guarda en `sessionStorage` su nombre y su apuesta (con la clave partida + ronda).
  - Si recarga, vuelve solo a su estado.
  - Si la laptop no registró su apuesta, la reenvía.

## Qué funciona (probado)

- `npm test` (71 pruebas en total), `npm run build` y oxlint pasan sin errores. Los archivos de precio no tienen ningún warning de lint.
- E2E con navegador real (Edge, Playwright) y `?rt=local`: una laptop de 1280×800 y 4 celulares de 390×844 jugaron una partida completa de 5 rondas. Se probó:
  - la expulsión de un troll;
  - Enter para empezar y para saltar la animación;
  - una ronda en la que todos se pasan;
  - un jugador que no apuesta;
  - la recarga de un celular después de apostar;
  - un jugador que entra tarde;
  - el avance automático;
  - el podio con botón de ruleta;
  - "Otra partida", que conserva a los 5 jugadores.

  No hubo errores de consola.
- E2E en el repo: `scripts/e2e/precio-e2e.mjs`. Además de lo anterior prueba cambiar la apuesta, la pausa con la tecla P, fichas apiñadas y una segunda partida con 10 jugadores (sala llena). Revisa scroll y texto < 20 px en la laptop (salen como AVISOS) y termina con código 1 si hay errores de consola, `pageerror` o un chequeo falla.

### Cómo correr el E2E

```bash
npx vite --port 5174 --strictPort                 # en otra terminal
PW_DIR=<carpeta con node_modules/playwright-core> SHOTS_DIR=<carpeta de capturas> node scripts/e2e/precio-e2e.mjs http://localhost:5174
```

`PW_DIR` es opcional (si no, usa `require('playwright-core')`); `SHOTS_DIR` por defecto es `<tmp>/precio-shots`; `PW_CHANNEL` por defecto `msedge`.

## Cómo probar a mano

1. `npm run dev` y abre `http://localhost:5173/?rt=local` → Precio Justo Tech.
2. En otras pestañas del **mismo navegador**, abre `http://localhost:5173/play/precio/<CÓDIGO>?rt=local`. Cada pestaña es un celular distinto.
3. Para probar en celulares reales hacen falta `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`, y que la laptop esté en una URL accesible desde los celulares. Sin eso, el QR solo funciona en modo local.

## Pendiente / a medias

- **Precios por revisar** (marcados `fuente: 'estimado'` en `productos.ts`): cable USB-C, jumpers, mouse básico, pasta térmica, teclado Kumara, cargador Apple 20 W, C920, SSD 1 TB, JBL Tune 520BT, router AX55, monitor 27", Kindle, RTX 5060, silla gamer, Switch 2, laptop gamer, Quest 3 y Galaxy S25 Ultra.
- También hay que revisar los productos convertidos de dólares con ~S/ 3.6 por dólar (ChatGPT Plus, Copilot, Raspberry Pi 5, ruedas Mac Pro) y los que tienen fechas viejas (iPhone 17 Pro Max de 2025-10, paño Apple de 2024-06).
- No hay imágenes de productos: si se agrega `public/precio/<id>.webp`, se usa automáticamente; si no, se muestra el emoji del producto.
- Falta probar con Supabase real y con celulares físicos: latencia, reconexión real y audio en iOS.
- Hecho el 2026-12-17: tutorial de 3 líneas en el lobby (`src/data/precio/textos.ts`), pausa del avance automático (botón ⏸ o tecla P), textos de la laptop ≥ 20 px, alturas del podio corregidas (el 1.º es el más alto), fichas que ya no se cortan en los bordes, recta sin marcas de centavos y modo compacto con más de 6 jugadores.
- Pendiente de pulido: animar mejor el reordenamiento al estirarse la escala.
