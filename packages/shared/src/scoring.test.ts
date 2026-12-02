import { describe, expect, it } from 'vitest';
import {
  SPEED_CHOICE_MAX_POINTS,
  SPEED_CHOICE_MIN_POINTS,
  SPEED_CHOICE_RIGHT_POINTS,
  TYPING_ARTIST_POINTS,
  TYPING_BOTH_POINTS,
  TYPING_TITLE_POINTS,
} from './constants.js';
import type { TypingSpellingLeniency } from './game.js';
import {
  applyCatchUp,
  applyTypingTimeBonus,
  comebackPlayerIds,
  comebackStartRound,
  finalStretchStart,
  lastCallEndsAt,
  lastCallThreshold,
  roundPointsMultiplier,
  evaluateTypingSubmission,
  scoreSpeedChoice,
  scoreTypingProgress,
} from './scoring.js';

describe('scoreSpeedChoice', () => {
  it('gives nothing for a wrong answer', () => {
    expect(scoreSpeedChoice(false, 15_000, 15_000)).toBe(0);
  });

  it('scales with time remaining', () => {
    expect(scoreSpeedChoice(true, 15_000, 15_000)).toBe(SPEED_CHOICE_MAX_POINTS);
    expect(scoreSpeedChoice(true, 7_500, 15_000)).toBe(SPEED_CHOICE_MAX_POINTS / 2);
  });

  it('never drops below the minimum for a correct answer', () => {
    expect(scoreSpeedChoice(true, 0, 15_000)).toBe(SPEED_CHOICE_MIN_POINTS);
  });

  it('clamps time remaining outside the round', () => {
    expect(scoreSpeedChoice(true, 99_000, 15_000)).toBe(SPEED_CHOICE_MAX_POINTS);
    expect(scoreSpeedChoice(true, -5_000, 15_000)).toBe(SPEED_CHOICE_MIN_POINTS);
  });
});

describe('catch-up rules', () => {
  it('makes a right speed-choice answer worth 500, plus up to 500 for speed', () => {
    expect(scoreSpeedChoice(true, 15_000, 15_000, true)).toBe(SPEED_CHOICE_MAX_POINTS);
    expect(scoreSpeedChoice(true, 0, 15_000, true)).toBe(SPEED_CHOICE_RIGHT_POINTS);
    expect(scoreSpeedChoice(true, 7_500, 15_000, true)).toBe(750);
    expect(scoreSpeedChoice(false, 15_000, 15_000, true)).toBe(0);
  });

  it('doubles the last three rounds, or only the last in a short game', () => {
    expect(finalStretchStart(10)).toBe(7);
    expect(finalStretchStart(5)).toBe(4);
    expect([6, 7, 8, 9].map((r) => roundPointsMultiplier(r, 10, true))).toEqual([1, 2, 2, 2]);
    expect(roundPointsMultiplier(9, 10, false)).toBe(1);
  });

  it('starts the boost in the second half, never before round four', () => {
    expect([4, 5, 6, 10, 15, 20].map(comebackStartRound)).toEqual([3, 3, 3, 5, 7, 10]);
    const scores = new Map([['a', 3000], ['b', 0]]);
    expect(comebackPlayerIds(scores, 4, 10, true)).toEqual([]);
    expect(comebackPlayerIds(scores, 5, 10, true)).toEqual(['b']);
  });

  it('boosts the bottom half from the fourth round on in a short game', () => {
    const scores = new Map([['a', 3000], ['b', 2000], ['c', 900], ['d', 0]]);
    expect(comebackPlayerIds(scores, 3, 6, true).sort()).toEqual(['c', 'd']);
    expect(comebackPlayerIds(scores, 2, 6, true)).toEqual([]);
    expect(comebackPlayerIds(scores, 3, 6, false)).toEqual([]);
  });

  it('boosts nobody when everyone is level, and both players tied at the bottom', () => {
    expect(comebackPlayerIds(new Map([['a', 0], ['b', 0]]), 5, 6, true)).toEqual([]);
    const scores = new Map([['a', 3000], ['b', 2000], ['c', 0], ['d', 0], ['e', 0], ['f', 5000]]);
    expect(comebackPlayerIds(scores, 5, 6, true).sort()).toEqual(['c', 'd', 'e']);
  });

  it('boosts a crowd tied on 0 even when fewer than half have scored', () => {
    const scores = new Map<string, number>(Array.from({ length: 20 }, (_, i) => [`p${i}`, i < 8 ? 1000 : 0]));
    expect(comebackPlayerIds(scores, 3, 6, true)).toHaveLength(12);
  });

  it('in an odd-sized room, boosts the bottom two of five', () => {
    const scores = new Map([['a', 5], ['b', 4], ['c', 3], ['d', 2], ['e', 1]]);
    expect(comebackPlayerIds(scores, 3, 6, true).sort()).toEqual(['d', 'e']);
  });

  it('applies the multiplier and the boost to the round points', () => {
    expect(applyCatchUp(800, 1, false)).toBe(800);
    expect(applyCatchUp(800, 2, false)).toBe(1600);
    expect(applyCatchUp(801, 2, true)).toBe(2403);
    expect(applyCatchUp(0, 2, true)).toBe(0);
  });
});

describe('applyTypingTimeBonus', () => {
  it('pays full points at the start and half at the buzzer', () => {
    expect(applyTypingTimeBonus(1000, 30_000, 30_000)).toBe(1000);
    expect(applyTypingTimeBonus(1000, 0, 30_000)).toBe(500);
  });

  it('pays nothing for zero base points', () => {
    expect(applyTypingTimeBonus(0, 30_000, 30_000)).toBe(0);
  });
});

describe('scoreTypingProgress', () => {
  const roundEndsAt = 30_000;
  const duration = 30_000;
  const none = {
    artistCorrect: false,
    titleCorrect: false,
    artistCorrectAt: null,
    titleCorrectAt: null,
    bothCorrectAt: null,
  };

  it('scores nothing without a correct part', () => {
    expect(scoreTypingProgress(none, roundEndsAt, duration)).toBe(0);
  });

  it('scores artist-only and title-only from when they were found', () => {
    expect(
      scoreTypingProgress({ ...none, artistCorrect: true, artistCorrectAt: 0 }, roundEndsAt, duration),
    ).toBe(TYPING_ARTIST_POINTS);
    expect(
      scoreTypingProgress({ ...none, titleCorrect: true, titleCorrectAt: 0 }, roundEndsAt, duration),
    ).toBe(TYPING_TITLE_POINTS);
  });

  it('scores both from when the second part landed', () => {
    const both = {
      artistCorrect: true,
      titleCorrect: true,
      artistCorrectAt: 0,
      titleCorrectAt: 15_000,
      bothCorrectAt: 15_000,
    };
    expect(scoreTypingProgress(both, roundEndsAt, duration)).toBe(TYPING_BOTH_POINTS * 0.75);
  });
});

describe('evaluateTypingSubmission', () => {
  const artists = ['Daft Punk', 'Pharrell Williams'];
  const title = 'Get Lucky (feat. Pharrell Williams) - Radio Edit';

  const cases: Array<[TypingSpellingLeniency, string, boolean, boolean]> = [
    // leniency, guess, artist?, title?
    ['normal', 'daft punk', true, false],
    ['normal', 'Get Lucky', false, true],
    ['normal', 'daft punk get lucky', true, true],
    ['normal', 'get lucky daft punk', true, true],
    ['normal', 'pharrell williams', true, false],
    ['normal', 'daft pank', true, false],
    ['normal', 'get lucy', false, true],
    ['normal', 'lucky', false, false],
    ['normal', 'radio edit', false, false],
    ['normal', 'never gonna give you up', false, false],

    ['hard', 'Daft Punk', true, false],
    ['hard', 'get lucky', false, true],
    ['hard', 'daftpunk', false, false],
    ['hard', 'get lucy', false, false],

    ['lenient', 'daftpunk', true, false],
    ['lenient', 'get lukcy', false, true],
    ['lenient', 'daftpunkgetlucky', true, true],
    ['lenient', 'never gonna give you up', false, false],
  ];

  it.each(cases)('%s: "%s" → artist %s, title %s', (leniency, guess, artist, titleMatch) => {
    expect(evaluateTypingSubmission(artists, title, guess, leniency)).toEqual({
      matchedArtist: artist,
      matchedTitle: titleMatch,
    });
  });

  it('ignores accents', () => {
    expect(evaluateTypingSubmission(['Beyoncé'], 'Halo', 'beyonce')).toEqual({
      matchedArtist: true,
      matchedTitle: false,
    });
  });

  it('treats a blank guess as no match', () => {
    expect(evaluateTypingSubmission(artists, title, '   ')).toEqual({
      matchedArtist: false,
      matchedTitle: false,
    });
  });
});

describe('lastCallEndsAt', () => {
  // A 15s round that started at 0 and still ends at 15s.
  const at = (now: number, duration = 15_000, endsAt = duration) => lastCallEndsAt(now, 0, duration, endsAt);

  it('halves the time left', () => {
    expect(at(1_000, 30_000)).toBe(20_000); // 29s left would give 15.5s, but 2/3 of 30s is 20s
    expect(at(14_000, 30_000)).toBe(22_000);
  });

  it('never ends a round before 2/3 of its length', () => {
    expect(at(1_000)).toBe(10_000);
    expect(at(3_000)).toBe(10_000);
  });

  it('leaves at least 6 seconds', () => {
    expect(at(5_000)).toBe(11_000);
    expect(at(8_000)).toBe(14_000);
  });

  it('never adds time', () => {
    expect(at(10_000)).toBe(15_000);
    expect(at(1_000, 15_000, 9_000)).toBe(9_000);
  });
});

describe('lastCallThreshold', () => {
  it('is half the room, rounded up', () => {
    expect(lastCallThreshold(2)).toBe(1);
    expect(lastCallThreshold(3)).toBe(2);
    expect(lastCallThreshold(4)).toBe(2);
    expect(lastCallThreshold(20)).toBe(10);
  });

  it('never fires for a solo game', () => {
    expect(lastCallThreshold(1)).toBeNull();
    expect(lastCallThreshold(0)).toBeNull();
  });
});
