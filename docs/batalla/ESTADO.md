# Batalla de Equipos: estado (2026-12-17, tras el E2E)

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

- `npm run build`, `npm test` (24 pruebas de batalla) y `npm run lint` con 0 errores y 0 avisos en los archivos de batalla.
- **E2E en navegador pasa completo** (`scripts/e2e/batalla-e2e.mjs`): lobby con ⇄ y ✕, Enter para empezar, colocación (uno no coloca → al azar, bots completan), preguntas con aciertos y fallos, cruz ⚡, bombardeo, animación de resolución (máscara de disparos, sacudida, carteles), recarga de un celular, 📵 de un celular sin señal en la laptop, alguien que entra tarde y adopta un bot, final por flota hundida, 🔁 Revancha y segunda partida cortada con 🏁 → 🎡. Laptop 1280×800 sin scroll en todas las fases; celular 390×844 sin desborde. 0 errores de consola.
- Arreglos de esta pasada: el ✕ ya no se deshace con el `hello` automático (`kickPlayer` + `g.kicked`; si el jugador vuelve a tocar "¡Entrar!" sí entra); el nombre guardado por sala ahora es por `clientId` (antes dos pestañas compartían nombre); `--team-ink` en `Tablero` reemplaza el selector frágil; Bugle se avisa desde el host (no desde efectos); textos de la laptop ≥ 20 px (salvo coordenadas del tablero, 18 px); nombres verticales en servidores verticales; pitido de cuenta regresiva (3-2-1) en la laptop.

## Qué falta o está a medias

- Probar con Supabase real y celulares físicos en la red del stand.
- Decisión humana: hoy el botón 🎡 sale también en un empate 0–0 (p. ej. si el facilitador corta con 🏁 al toque).
- Pulido visual pendiente (no bloquea): los emojis 💥/🎯 dentro de las celdas se ven chicos (su `font-size` en % es del texto, no de la celda; se arregla con `container-type: inline-size` en `.bt-grid` y `cqw`), y en los tableros chicos del final algunos nombres horizontales se cortan.

## Cómo probar

1. `npx vite --port 5175 --strictPort`
2. Laptop: `http://localhost:5175/?rt=local` → "Batalla de Equipos". Celulares: otras pestañas del mismo navegador en `http://localhost:5175/play/batalla/<CÓDIGO>?rt=local`.
3. E2E: `PW_DIR=<carpeta con node_modules/playwright-core> node scripts/e2e/batalla-e2e.mjs http://localhost:5175`. Opcionales: `SHOTS_DIR` (capturas; por defecto `<tmp>/batalla-shots`), `PW_CHANNEL` (`msedge` por defecto; `''` = Chromium de Playwright), `HEADED=1`. Sale con código 1 si hay errores de consola o un paso falla. Tarda ~80 s.

## Archivos compartidos

No se tocó ninguno salvo el bloque `games.batalla` de `src/config/arcade.json`.
