import { describe, expect, it } from 'vitest';
import { pointSteps } from './boostedPoints';

describe('pointSteps', () => {
  it('is just the points when there is no bonus', () => {
    expect(pointSteps(933, 1, false)).toEqual([{ total: 933, tag: null }]);
  });

  it('doubles in the final stretch', () => {
    expect(pointSteps(1866, 2, false)).toEqual([
      { total: 933, tag: null },
      { total: 1866, tag: '×2' },
    ]);
  });

  it('adds the comeback boost on its own', () => {
    expect(pointSteps(1399, 1, true)).toEqual([
      { total: 933, tag: null },
      { total: 1399, tag: '+50%' },
    ]);
  });

  it('doubles, then boosts, ending on the exact score', () => {
    expect(pointSteps(2799, 2, true)).toEqual([
      { total: 933, tag: null },
      { total: 1866, tag: '×2' },
      { total: 2799, tag: '+50%' },
    ]);
  });
});
