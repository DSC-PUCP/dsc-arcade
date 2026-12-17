# Batalla de Equipos: estado (2026-12-17)

Batalla naval tech por equipos: **☀️ Modo Claro vs 🌙 Modo Oscuro**. La laptop es el host; los celulares entran escaneando el QR.

## Reglas y tiempos actuales (`src/config/arcade.json` → `games.batalla`)

- **Lobby**: QR, código y dos columnas que se llenan en vivo. Al entrar, cada jugador va al equipo con menos gente. El facilitador puede cambiar a alguien de equipo (⇄) o quitarlo (✕). Mínimo 1 vs 1, máximo 4 vs 4. Se empieza con el botón o con **Enter**. Quien pasa más de 15 s desconectado en el lobby sale solo.
- **Colocación (20 s)**: cada jugador esconde su servidor de 2 celdas en el datacenter de 6×6 de su equipo, con botón para girarlo. Ve los servidores de sus compañeros. Si todos colocan, el tiempo baja a 3 s. Al terminar, se coloca al azar el servidor de quien no colocó y **bots 🤖 completan la flota hasta 4 servidores** por equipo.
- **Reloj global de 4:00** desde la colocación. Máximo 7 rondas. Cada ronda tiene cuatro fases:
  1. **Pregunta** (12 s, 4 opciones). Cierra antes si todos los conectados respondieron. La respuesta correcta no viaja en el snapshot hasta la revelación.
  2. **Revelación** (3 s). Cada equipo recibe `bombsPerRound(6) × aciertos / jugadores presentes` bombas. La parte decimal se guarda para la ronda siguiente (`carry`), y todo el que acierta recibe al menos 1. Si al equipo le sobra al menos 1 bomba extra, **la paga para que el más rápido del equipo tire una bomba en cruz ⚡** (5 celdas). Las demás bombas extra van primero a los más rápidos.
  3. **Bombardeo** (10 s). Cada jugador con bombas toca celdas del datacenter rival. Todos ven en vivo las miras de su equipo, y no se puede apuntar a una celda que ya apuntó un compañero ni a una ya disparada. Si todos apuntaron, quedan 1,2 s. Las bombas que no se usan se pierden. Si nadie acertó, no hay bombardeo.
  4. **Resolución** (2,5–6 s según cuántas bombas cayeron). En la laptop las explosiones caen en secuencia, intercalando equipos, con ¡TOCADO! / Agua / 💀 ¡CAYÓ EL SERVER DE ANA!, sonido y sacudida.
- **Fin**: gana quien tumba toda la flota rival. Si no, con el máximo de rondas, el reloj o el botón 🏁 se desempata así: más celdas rivales tumbadas → mejor puntería (impactos/disparos) → menor tiempo promedio de respuestas correctas → empate. Si las dos flotas caen en la misma ronda, decide la puntería.
- **MVP**: más impactos; empates por servers tumbados, aciertos y rapidez.
- **Premio**: el equipo ganador ve el botón 🎡 que llama `onPrize({ game:'batalla', gameLabel, player: equipo, score: 'A–B celdas' })`; en empate figuran ambos equipos. **🔁 Revancha** vuelve al lobby con la misma sala y los mismos jugadores.
- **Un jugador hundido sigue respondiendo y bombardeando.** Quien entra a mitad de partida va al equipo más chico y **adopta un servidor bot** que siga en pie.
- **Desconexiones**: se cuentan como desconectados los celulares sin señal por más de 8 s (envían un `hello` cada 2,5 s). Un desconectado no bloquea el cierre de la pregunta ni del bombardeo.

## Balance (simulador con el motor real, `src/games/batalla/simulador.ts`)

Configuración elegida: tablero 6×6, flota de 4 servidores de largo 2 (8 celdas), 6 bombas por ronda con todo el equipo acertando, cruz con costo 1, 7 rondas. Tabla con 1000 partidas por fila:

| Caso | Rondas (p10/p50/p90) | Termina con flota hundida | ≤ 2 rondas | Gana A |
|---|---|---|---|---|
| 4v4, 50 % de acierto, puntería floja | 5 / 7 / 7 | 55 % | 0 % | 50 % |
| 4v4, 65 % | 4 / 6 / 7 | 94 % | 0 % | 52 % |
| 4v4, 80 % | 4 / 5 / 6 | 99,9 % | 0,4 % | 50 % |
| 1v1, 2v2, 3v3 al 65 % | 4 / 6 / 7 | 85–93 % | ≤ 0,4 % | 49–52 % |
| 3v4 / 2v4 / 1v4 / 1v2 / 2v3 (A es el chico) | 4 / 6 / 7 | 88–94 % | ≤ 0,3 % | 51 / 46 / 45 / 44 / 47 % |
| 4v4, A al 80 % vs B al 50 % | 4 / 5 / 7 | 99 % | 0,1 % | **81 %** (la habilidad pesa) |

La partida simulada dura unos 125–155 s desde la colocación, con bots que tardan entre 1,5 y 8,5 s en responder. En total, con el lobby, debería quedar en unos 3–4 min.

Cómo se llegó aquí:
- La primera versión daba la cruz al más rápido de toda la sala y redondeaba las bombas. Así el equipo chico ganaba solo el 27 % en 1v4.
- La causa fue doble. El redondeo favorecía al equipo grande. Y la cruz gratis salía el 98 % de las rondas en un equipo de 4 contra el 65 % en uno de 1.
- Se arregló guardando la fracción de bomba (`carry`) y haciendo que la cruz se pague con bombas extra.
- El 44–46 % que queda en 1vN se debe a la varianza: el que juega solo tiene todo o nada en cada ronda.
- Para reproducir la tabla: `node <scratchpad>/batalla/final.ts`, con el scratchpad indicado en "Cómo probar".

## Archivos

- `src/games/batalla/engine.ts`: motor puro con estado mutable y `now` inyectado. Incluye: join, seen, move, remove, place, answer, aim, tick, advance, finish, toLobby, snapshot y computeResult.
- `src/games/batalla/simulador.ts`: bots y `resumir()` para el balance. **`CFG_SIM` tiene que ser igual a arcade.json**, y una prueba lo verifica.
- `src/games/batalla/engine.test.ts`: 23 pruebas (colocación, disparos, cruz, hundido, desempates, rondas y reloj, entra/sale tarde, snapshot, simulaciones, contenido).
- `src/games/batalla/Batalla.tsx`: host con lobby, partida (3 columnas: tablero A | centro | tablero B) y final. Atajos: Enter, ⏭ Saltar y 🏁 Terminar.
- `src/games/batalla/BatallaPhone.tsx`: celular. Fases: unirse, lobby, colocar, pregunta con 4 botones gigantes, revelación, bombardeo, resultado y final. Vibra y suena.
- `src/games/batalla/Tablero.tsx`, `vista.ts`, `sonidos.ts` (sintetizador propio de explosión y agua; respeta el mute), `batalla.css` (prefijo `bt-`).
- `src/data/batalla/preguntas.ts`: 86 preguntas en las que `opts[0]` es la correcta. `textos.ts` tiene los equipos, colores de opción y frases.

## Qué funciona

- Pasan `npm run build` y `npm test` (71 pruebas en total, 23 de batalla). `npm run lint` da 0 errores y algunos warnings en los archivos de batalla (refs en render, `Date.now` en render, deps de un effect).
- El motor está probado a fondo, y el host y el celular compilan. El protocolo es así: los celulares envían `hello`, `join`, `place`, `answer` y `aim`; el host responde con `state` (con throttle de ~90 ms y latido cada 2 s) y `reject` (`{to, reason}`).

## Qué falta o está a medias

- **No se hizo el E2E con navegador.** La UI nunca se probó en vivo ni se revisó con screenshots. Lo primero es jugar una partida con `?rt=local` y corregir el diseño: tamaños a 1–2 m, desbordes, contraste de los servidores del equipo Oscuro (el selector `.bt-board[style*='3f3797'] .bt-ship` es un parche frágil y conviene pasar el color de texto como variable CSS `--team-ink` en `Tablero`) y la altura total a 1280×800.
- Limpiar los warnings de lint en `Batalla.tsx` y `BatallaPhone.tsx`.
- Sin verificar en vivo: la animación de resolución (`vista.eventTime` y `maskShots`), el shake del tablero, que la recarga del celular vuelva a su equipo (por código sí lo hace: clientId en sessionStorage más el nombre por sala en localStorage) y el layout del celular a 390×844.
- No hay Supabase de verdad probado, solo el modo BroadcastChannel.
- Ideas que no se hicieron: un indicador de quién se desconectó a mitad de partida en la laptop, y un sonido de cuenta regresiva.

## Cómo probar

1. `npx vite --port 5175 --strictPort`
2. Laptop: `http://localhost:5175/?rt=local` → tarjeta "Batalla de Equipos".
3. Celulares: en **otras pestañas del mismo navegador**, `http://localhost:5175/play/batalla/<CÓDIGO>?rt=local`. Cada pestaña es un jugador distinto. Con dos pestañas ya se puede jugar 1 vs 1.
4. Para el E2E con script hay playwright-core en `C:/Users/sebas/AppData/Local/Temp/claude/s/800286129686/scratchpad/pw` (con `chromium.launch({ channel: 'msedge' })`; ver `smoke.mjs`). Hay que abrir la laptop (1280×800) y de 4 a 6 páginas de 390×844 **en el mismo context** para que compartan el BroadcastChannel. **El script de la partida completa todavía no está escrito.** Los barridos de balance (`sweep*.ts`, `final.ts`, `final.txt`) están en `.../scratchpad/batalla/`.

## Archivos compartidos

No se tocó ninguno salvo el bloque `games.batalla` de `src/config/arcade.json`.
