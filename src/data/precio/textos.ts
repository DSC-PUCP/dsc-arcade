// Textos de la laptop de "Precio Justo Tech". Contenido editable.
// Se leen a 1–2 m: frases cortas. El tutorial tiene máximo 3 líneas (lo prueba engine.test.ts).

export interface LineaTutorial {
  emoji: string
  texto: string
}

/** Tutorial del lobby: cómo se juega y cómo se gana. */
export const TUTORIAL: LineaTutorial[] = [
  { emoji: '📱', texto: 'Escanea el QR y entra con tu nombre, causa.' },
  { emoji: '🤫', texto: 'Sale un producto tech: apuesta su precio en secreto.' },
  { emoji: '👑', texto: 'Gana el más cerca sin pasarse. ¿Te pasas? Cero.' },
]

/** Bono por clavar el precio (va al pie del lobby, junto a las rondas). */
export const bonoExacto = (pct: number, bonus: number) => `🎯 a ${pct} %: ¡+${bonus} de yapa!`
