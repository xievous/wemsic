interface Entry {
  playerId: string;
  score: number;
}

/** A player's place: one more than how many have a higher score, so ties share it. */
function place(entries: readonly Entry[], score: number): number {
  return 1 + entries.filter((e) => e.score > score).length;
}

/**
 * Places each boosted player climbed this round, for the reveal's "Comeback"
 * moment. Only players with the boost who scored and moved up are listed.
 */
export function comebackClimbs(
  leaderboard: readonly Entry[],
  roundScores: Readonly<Record<string, number>>,
  boostedIds: readonly string[],
): Record<string, number> {
  const before = leaderboard.map((e) => ({ playerId: e.playerId, score: e.score - (roundScores[e.playerId] ?? 0) }));
  const climbs: Record<string, number> = {};
  for (const id of boostedIds) {
    if ((roundScores[id] ?? 0) <= 0) continue;
    const now = leaderboard.find((e) => e.playerId === id);
    const then = before.find((e) => e.playerId === id);
    if (!now || !then) continue;
    const gained = place(before, then.score) - place(leaderboard, now.score);
    if (gained > 0) climbs[id] = gained;
  }
  return climbs;
}
