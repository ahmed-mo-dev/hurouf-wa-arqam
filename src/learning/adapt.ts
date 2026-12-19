interface AttemptLike {
  correct: number;
  wrong: number;
}

/**
 * The adaptive rule, in one place, so thresholds can be tuned later.
 * - When the last 10 attempts are mostly correct, move the child forward.
 * - When the same item keeps being wrong, repeat with more audio support.
 */
export function shouldAdvance(recent: AttemptLike[]): boolean {
  if (recent.length < 10) return false;
  const last10 = recent.slice(0, 10);
  const correct = last10.reduce((s, a) => s + a.correct, 0);
  const wrong = last10.reduce((s, a) => s + a.wrong, 0);
  return correct > wrong && correct / Math.max(1, correct + wrong) >= 0.7;
}

export function shouldRepeat(currentItemWrongStreak: number): boolean {
  return currentItemWrongStreak >= 2;
}
