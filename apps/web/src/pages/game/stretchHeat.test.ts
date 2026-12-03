import { describe, expect, it } from 'vitest';
import { screenHeat, stretchHeat } from './stretchHeat';

describe('stretchHeat', () => {
  it('is 0 outside the final stretch', () => {
    expect(stretchHeat(6, 10, 1)).toBe(0);
  });

  it('builds to 3 on the last round of a three-round stretch', () => {
    expect([7, 8, 9].map((r) => stretchHeat(r, 10, 2))).toEqual([1, 2, 3]);
  });

  it('goes straight to 3 when the stretch is one round', () => {
    expect(stretchHeat(4, 5, 2)).toBe(3);
  });
});

describe('screenHeat', () => {
  it('keeps a final-stretch reveal as hot as its round', () => {
    expect(screenHeat({ roundIndex: 9, pointsMultiplier: 2 }, 10)).toBe(3);
    expect(screenHeat({ roundIndex: 8, pointsMultiplier: 2 }, 10)).toBe(2);
  });

  it('is 0 between games and before the final stretch', () => {
    expect(screenHeat(null, 10)).toBe(0);
    expect(screenHeat({ roundIndex: 6, pointsMultiplier: 1 }, 10)).toBe(0);
  });
});
