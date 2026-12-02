import { describe, expect, it } from 'vitest';
import { stretchHeat } from './stretchHeat';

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
