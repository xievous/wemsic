/**
 * How hot the final stretch is this round, 0 to 3: 0 outside it, then it
 * builds so the very last round is always 3 (red alert). A one-round
 * stretch goes straight to 3.
 */
import type { Heat } from '../../components/heatTheme';

export function stretchHeat(roundIndex: number, totalRounds: number, pointsMultiplier: number): Heat {
  if (pointsMultiplier <= 1) return 0;
  const roundsAfter = totalRounds - 1 - roundIndex;
  return Math.max(1, Math.min(3, 3 - roundsAfter)) as 1 | 2 | 3;
}

/** Song speed per heat, a little faster each step; 1.06 is about a semitone up, like a final lap. */
export const HEAT_PLAYBACK_RATE = [1, 1, 1.03, 1.06] as const;
