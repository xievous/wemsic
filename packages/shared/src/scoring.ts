import {
  COMEBACK_BOOST,
  COMEBACK_FROM_ROUND,
  FINAL_STRETCH_MULTIPLIER,
  LAST_CALL_AT_SHARE,
  LAST_CALL_MIN_LEFT_MS,
  LAST_CALL_MIN_ROUND_SHARE,
  SPEED_CHOICE_MAX_POINTS,
  SPEED_CHOICE_MIN_POINTS,
  SPEED_CHOICE_RIGHT_POINTS,
  TYPING_ARTIST_POINTS,
  TYPING_BOTH_POINTS,
  TYPING_TITLE_POINTS,
} from './constants.js';
import type { TypingSpellingLeniency } from './game.js';
import {
  hardPhraseMatchesTarget,
  hardTitleMatchesGuess,
  lenientCombinedMatchesGuess,
  lenientPhraseMatchesTarget,
  lenientTitleMatchesGuess,
  normalizeAnswer,
  phraseMatchesTarget,
  removeNormalizedPhrase,
  stripTitleQualifiers,
  titleMatchesGuess,
} from './normalize.js';

/**
 * Points for a speed-choice answer. Classic: 100 to 1000 by speed alone.
 * With catch-up rules, knowing the song counts most: 500 for a right answer
 * plus up to 500 more for speed.
 */
export function scoreSpeedChoice(
  correct: boolean,
  timeRemainingMs: number,
  roundDurationMs: number,
  catchUp = false,
): number {
  if (!correct) return 0;
  const ratio = Math.max(0, Math.min(1, timeRemainingMs / roundDurationMs));
  if (catchUp) {
    const speedPoints = SPEED_CHOICE_MAX_POINTS - SPEED_CHOICE_RIGHT_POINTS;
    return SPEED_CHOICE_RIGHT_POINTS + Math.floor(speedPoints * ratio);
  }
  const points = Math.floor(SPEED_CHOICE_MAX_POINTS * ratio);
  return Math.max(SPEED_CHOICE_MIN_POINTS, points);
}

/**
 * The first round (0-based) of the final stretch, when points are doubled:
 * the last three rounds, or just the last one in a game of five or fewer.
 */
export function finalStretchStart(totalRounds: number): number {
  return totalRounds <= 5 ? totalRounds - 1 : totalRounds - 3;
}

/** How many times the points a round is worth: double in the final stretch. */
export function roundPointsMultiplier(roundIndex: number, totalRounds: number, catchUp: boolean): number {
  return catchUp && roundIndex >= finalStretchStart(totalRounds) ? FINAL_STRETCH_MULTIPLIER : 1;
}

/**
 * The first round (0-based) with the comeback boost: the second half of the
 * game, so the standings mean something, and never before the fourth round.
 */
export function comebackStartRound(totalRounds: number): number {
  return Math.max(COMEBACK_FROM_ROUND, Math.floor(totalRounds / 2));
}

/**
 * Who gets the comeback boost this round: from comebackStartRound on, everyone
 * in the bottom half of the standings going into it. A tie counts at the
 * bottom of its places, so a crowd still on 0 all get it. Nobody gets it
 * when nobody is ahead of them.
 */
export function comebackPlayerIds(
  scores: ReadonlyMap<string, number>,
  roundIndex: number,
  totalRounds: number,
  catchUp: boolean,
): string[] {
  if (!catchUp || roundIndex < comebackStartRound(totalRounds) || scores.size < 2) return [];
  const all = [...scores.values()];
  const topHalf = Math.ceil(scores.size / 2);
  return [...scores.entries()]
    .filter(([, score]) => {
      const someoneAhead = all.some((other) => other > score);
      const lowestPlace = all.filter((other) => other >= score).length;
      return someoneAhead && lowestPlace > topHalf;
    })
    .map(([playerId]) => playerId);
}

/**
 * Last call: the round's new end once enough players have answered, or the
 * current end when it shouldn't move. The rest get half the time that was
 * left, but at least LAST_CALL_MIN_LEFT_MS, and the round never ends before
 * LAST_CALL_MIN_ROUND_SHARE of its full length. It never adds time.
 */
export function lastCallEndsAt(
  now: number,
  roundStartedAt: number,
  roundDurationMs: number,
  currentEndsAt: number,
): number {
  const left = currentEndsAt - now;
  const proposed = now + Math.max(LAST_CALL_MIN_LEFT_MS, left / 2);
  const earliest = roundStartedAt + Math.ceil(roundDurationMs * LAST_CALL_MIN_ROUND_SHARE);
  return Math.min(currentEndsAt, Math.max(proposed, earliest));
}

/** Last call fires once this many of the players have answered (at least 2 players). */
export function lastCallThreshold(players: number): number | null {
  return players < 2 ? null : Math.ceil(players * LAST_CALL_AT_SHARE);
}

/** A round's points after the final-stretch multiplier and any comeback boost. */
export function applyCatchUp(points: number, multiplier: number, boosted: boolean): number {
  return Math.floor(points * multiplier * (boosted ? COMEBACK_BOOST : 1));
}

export interface TypingSubmissionMatch {
  matchedArtist: boolean;
  matchedTitle: boolean;
}

export function matchesArtist(
  artists: string[],
  guess: string,
  leniency: TypingSpellingLeniency,
): boolean {
  if (leniency === 'hard') {
    return artists.some((artist) => hardPhraseMatchesTarget(artist, guess));
  }
  if (leniency === 'lenient') {
    return artists.some((artist) => lenientPhraseMatchesTarget(artist, guess));
  }
  return artists.some((artist) => phraseMatchesTarget(artist, guess));
}

export function matchesTitle(
  title: string,
  guess: string,
  leniency: TypingSpellingLeniency,
): boolean {
  if (leniency === 'hard') {
    return hardTitleMatchesGuess(title, guess);
  }
  if (leniency === 'lenient') {
    return lenientTitleMatchesGuess(title, guess);
  }
  return titleMatchesGuess(title, guess);
}

function evaluateNormalSubmission(
  correctArtists: string[],
  correctTitle: string,
  guess: string,
): TypingSubmissionMatch {
  let matchedTitle = matchesTitle(correctTitle, guess, 'normal');
  let matchedArtist = matchesArtist(correctArtists, guess, 'normal');

  if (!matchedTitle) {
    let withoutArtists = guess;
    for (const artist of correctArtists) {
      withoutArtists = removeNormalizedPhrase(withoutArtists, artist);
    }
    if (normalizeAnswer(withoutArtists) !== normalizeAnswer(guess)) {
      matchedTitle = matchesTitle(correctTitle, withoutArtists, 'normal');
    }
  }

  if (!matchedArtist) {
    const withoutTitle = removeNormalizedPhrase(
      guess,
      stripTitleQualifiers(correctTitle),
    );
    if (normalizeAnswer(withoutTitle) !== normalizeAnswer(guess)) {
      matchedArtist = matchesArtist(correctArtists, withoutTitle, 'normal');
    }
  }

  return { matchedArtist, matchedTitle };
}

/** Evaluate one submitted guess for typing mode. */
export function evaluateTypingSubmission(
  correctArtists: string[],
  correctTitle: string,
  guess: string,
  leniency: TypingSpellingLeniency = 'normal',
): TypingSubmissionMatch {
  const trimmed = guess.trim();
  if (!trimmed) {
    return { matchedArtist: false, matchedTitle: false };
  }

  if (leniency === 'normal') {
    return evaluateNormalSubmission(correctArtists, correctTitle, trimmed);
  }

  if (leniency === 'lenient') {
    if (lenientCombinedMatchesGuess(correctArtists, correctTitle, trimmed)) {
      return { matchedArtist: true, matchedTitle: true };
    }

    return {
      matchedArtist: matchesArtist(correctArtists, trimmed, 'lenient'),
      matchedTitle: matchesTitle(correctTitle, trimmed, 'lenient'),
    };
  }

  return {
    matchedArtist: matchesArtist(correctArtists, trimmed, 'hard'),
    matchedTitle: matchesTitle(correctTitle, trimmed, 'hard'),
  };
}

export interface TypingProgressScoreInput {
  artistCorrect: boolean;
  titleCorrect: boolean;
  artistCorrectAt: number | null;
  titleCorrectAt: number | null;
  bothCorrectAt: number | null;
}

export function scoreTypingProgress(
  progress: TypingProgressScoreInput,
  roundEndsAt: number,
  roundDurationMs: number,
): number {
  if (progress.bothCorrectAt !== null) {
    const timeRemaining = Math.max(0, roundEndsAt - progress.bothCorrectAt);
    return applyTypingTimeBonus(
      TYPING_BOTH_POINTS,
      timeRemaining,
      roundDurationMs,
    );
  }
  if (progress.artistCorrect && progress.artistCorrectAt !== null) {
    const timeRemaining = Math.max(0, roundEndsAt - progress.artistCorrectAt);
    return applyTypingTimeBonus(
      TYPING_ARTIST_POINTS,
      timeRemaining,
      roundDurationMs,
    );
  }
  if (progress.titleCorrect && progress.titleCorrectAt !== null) {
    const timeRemaining = Math.max(0, roundEndsAt - progress.titleCorrectAt);
    return applyTypingTimeBonus(
      TYPING_TITLE_POINTS,
      timeRemaining,
      roundDurationMs,
    );
  }
  return 0;
}

export function applyTypingTimeBonus(
  basePoints: number,
  timeRemainingMs: number,
  roundDurationMs: number,
): number {
  if (basePoints <= 0) return 0;
  const ratio = Math.max(0, Math.min(1, timeRemainingMs / roundDurationMs));
  const multiplier = 0.5 + 0.5 * ratio;
  return Math.floor(basePoints * multiplier);
}

export interface TypingGuessResult {
  incorrect: boolean;
  matchedArtist: boolean;
  matchedTitle: boolean;
  artistCorrect: boolean;
  titleCorrect: boolean;
  bothCorrect: boolean;
  /** Trivia: this answer is final, no more guesses this round. */
  locked?: boolean;
  /** Trivia: why a guess wasn't taken, e.g. it wasn't a year. */
  hint?: string;
}
