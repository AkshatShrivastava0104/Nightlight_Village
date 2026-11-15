/**
 * Calculates star rating for a completed puzzle.
 * - moves <= par: 3 stars
 * - moves <= par + 3: 2 stars
 * - otherwise: 1 star
 * - If any hint was used (hintsUsed > 0), rating is capped at 2 stars.
 */
export function calculateStars(moves: number, par: number, hintsUsed: number): number {
  let stars = 1;
  if (moves <= par) {
    stars = 3;
  } else if (moves <= par + 3) {
    stars = 2;
  } else {
    stars = 1;
  }

  if (hintsUsed > 0 && stars > 2) {
    stars = 2;
  }

  return stars;
}
