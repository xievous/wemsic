import { describe, expect, it } from 'vitest';
import { comebackClimbs } from './comebackClimbs';

// After the round: Leo (boosted) scored 1449 and passed Mia.
const leaderboard = [
  { playerId: 'sam', score: 4120 },
  { playerId: 'leo', score: 3689 },
  { playerId: 'mia', score: 3610 },
  { playerId: 'ava', score: 1980 },
];

describe('comebackClimbs', () => {
  it('lists a boosted player who moved up, with the places gained', () => {
    expect(comebackClimbs(leaderboard, { leo: 1449 }, ['leo', 'ava'])).toEqual({ leo: 1 });
  });

  it('leaves out players without the boost, even when they climbed', () => {
    expect(comebackClimbs(leaderboard, { leo: 1449 }, ['ava'])).toEqual({});
  });

  it('leaves out a boosted player who scored but stayed put', () => {
    expect(comebackClimbs(leaderboard, { ava: 300 }, ['ava'])).toEqual({});
  });

  it('counts passing a tie as a climb past each tied player', () => {
    const board = [
      { playerId: 'a', score: 900 },
      { playerId: 'b', score: 500 },
      { playerId: 'c', score: 500 },
    ];
    // a was on 0 with b and c on 500: third place, now first.
    expect(comebackClimbs(board, { a: 900 }, ['a'])).toEqual({ a: 2 });
  });
});
