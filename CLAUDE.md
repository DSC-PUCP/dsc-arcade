# DSC Arcade — guía para Claude Code

Arcade web para los stands de DSC PUCP. Vite + React 19 + TypeScript, build estático en Vercel.
Lee también `ALCANCE.md` (qué es y qué no) e `IDENTIDAD.md` (estética "Sticker Pop" y voz).

## Comandos

- `npm run dev` — servidor de desarrollo (puerto 5173, ver `.claude/launch.json`).
- `npm run build` — `tsc -b` + `vite build`. Tiene que pasar sin errores antes de cada commit.
- `npm run lint` — oxlint. Cero errores (hay warnings viejos en DebugChallenge/Speedrun).
- `npm test` — pruebas con el runner nativo de Node (`node --test`, TypeScript por type stripping, sin dependencias extra).

## Estructura

- `src/App.tsx` — hub, lista `GAMES`, enrutado por estado (`screen`), `toPrize` → ruleta.
- `src/games/*.tsx` — un juego por archivo; reciben `onPrize(ctx: PrizeCtx)`.
- `src/games/catering/` — "¿Y EL CATERING?": `engine.ts` (lógica pura, sin React), `CateringGame.tsx` y `components/`.
- `src/data/*` — contenido editable. `src/data/catering/` tiene tarjetas, personajes, locaciones, interrupciones, notificaciones y frases del reporte.
- `src/data/snippets/<nivel>/<nombre>.<ext>` — un archivo por snippet del Debug Challenge; formato y lenguajes en `src/data/debugSnippets.ts`.
- `src/config/arcade.json` — juegos activos, umbrales y tiempos. `src/lib/config.ts` tipa `GameId`.
- `src/lib/sfx.ts` (sonidos sintetizados), `src/lib/fx.ts` (confetti, `shuffle`), `src/lib/bugle/*` (Bugle en vivo; los juegos emiten eventos con `emitBugle`).
- `src/games/precio/` y `src/games/batalla/` — juegos grupales con celulares (QR → `/play/<juego>/<código>`, `src/PhoneApp.tsx`), sala en tiempo real en `src/lib/realtime.ts` (Supabase Realtime o BroadcastChannel con `?rt=local`). Ver `docs/JUEGOS_GRUPALES.md`.
- `public/catering/personajes/<id>-neutral.png`, `<id>-reaccion.png` y `public/catering/locaciones/<id>.png` — arte opcional; si falta, se dibuja un placeholder.

## Reglas para agregar un juego

1. Componente en `src/games/`, registrado en `GAMES` de `App.tsx`, en `GameId` y en `arcade.json` (`enabled` + umbral de premio).
2. Pantalla final con botón "🎡 Girar la ruleta" solo si supera el umbral (patrón de `QuizResult`).
3. Agregar insignias en `BADGES` (`src/lib/prize.ts`) y la etiqueta del juego en `GAME_LABEL` (`src/lib/bugle/orchestrator.ts`).
4. Contenido en `src/data/`, nunca dentro del componente.

## Estilo

- Clases globales de `src/index.css`: `card`, `btn` (`big`, `sun`, `white`, `coral`, `lilac`, `indigo`, `sm`), `pill`, `row`, `col`, `center`, `pop`, `shake`, `bounce`, `wiggle`, `banner ok|bad`, `timer`.
- Colores por variables CSS (`--ink`, `--lime`, `--sun`, `--coral`, `--lilac`, `--mint`). Bordes 3 px tinta y sombra dura.
- Texto legible a 1–2 m: cuerpo ≥ 20 px. Todo jugable con mouse **y** teclado.
- `tsconfig` usa `erasableSyntaxOnly`: nada de `enum` ni `namespace`; usa uniones de strings.
- Archivos que corren en las pruebas de Node (motor y datos del catering) importan con extensión `.ts` y solo con `import type` para tipos.

## Contenido y tono

- Español informal y peruano ("causa", "bacán", "chamba", "al toque"). Chistes cortos: globo ≤ 15 palabras, opción ≤ 8, resultado ≤ 12.
- **Nombres reales de personas y áreas de la PUCP: nunca.** Se usan los nombres parodia de la spec del juego, §7.0 (Ing. Rodado, DOES, Alberto Cawama, FECI, Luis Florido, Beltrón, Bartola, Solario, Yoana, DCO). La PUCP como lugar sí se puede mencionar.
- Sponsors siempre como arquetipos inventados, sin marcas reales.
- El humor va contra la burocracia y el organizador, nunca contra el físico o la vida privada de nadie.
