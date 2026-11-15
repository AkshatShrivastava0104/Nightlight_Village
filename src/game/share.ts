/**
 * Generates spoiler-free share text for Daily mode completion.
 * Format: "Nightlight Village #<dayNumber> <stars as star emojis> <moves> moves (par <par>) 🔥<streak>"
 */
export function formatShareText(
  dayNumber: number,
  stars: number,
  moves: number,
  par: number,
  streak: number
): string {
  const starEmojis = '⭐'.repeat(Math.max(1, Math.min(3, stars)));
  return `Nightlight Village #${dayNumber} ${starEmojis} ${moves} moves (par ${par}) 🔥${streak}`;
}
