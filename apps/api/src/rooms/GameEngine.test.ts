import {
  ALL_ANSWERED_REVEAL_DELAY_MS,
  BETWEEN_ROUNDS_DELAY_MS,
  LAST_CALL_MIN_LEFT_MS,
  SPEED_CHOICE_MAX_POINTS,
  scoreSpeedChoice,
} from '@wemsic/shared';
import type {
  GameEndReason,
  GameMode,
  QuestionSet,
  NormalizedTrack,
  RoundProgressPayload,
  RoundRevealPayload,
  RoundStartPayload,
} from '@wemsic/shared';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { resolvePreviewUrl } from '../deezer/preview.js';
import { makeTrack, makeTracks, previewFor, titleFromPreview } from '../test/fixtures.js';
import { GameEngine } from './GameEngine.js';

vi.mock('../deezer/preview.js', () => ({
  resolvePreviewUrl: vi.fn(async () => null),
}));

vi.mock('../itunes/facts.js', () => ({
  resolveTrackFacts: vi.fn(async () => ({ album: null, year: 1977, otherAlbums: [] })),
}));

const SPEED_MS = 15_000;
const TYPING_MS = 30_000;

type Event =
  | { type: 'start'; payload: RoundStartPayload }
  | { type: 'reveal'; payload: RoundRevealPayload }
  | { type: 'end'; payload: RoundRevealPayload['leaderboard']; reason: GameEndReason };

function setup({
  tracks,
  mode = 'speed_choice',
  rounds = 3,
  durationMs = mode === 'typing' ? TYPING_MS : SPEED_MS,
  players = ['p1', 'p2'],
  questionSet = 'song',
  catchUp = false,
}: {
  tracks: NormalizedTrack[];
  mode?: GameMode;
  rounds?: number;
  durationMs?: number;
  players?: string[];
  questionSet?: QuestionSet;
  catchUp?: boolean;
}) {
  const events: Event[] = [];
  const progress: RoundProgressPayload[] = [];
  const engine = new GameEngine(tracks, mode, rounds, durationMs, players, 'normal', false, {
    onRoundStart: (payload) => events.push({ type: 'start', payload }),
    onRoundProgress: (payload) => progress.push(payload),
    onRoundReveal: (payload) => events.push({ type: 'reveal', payload }),
    onGameEnd: (payload, reason) => events.push({ type: 'end', payload, reason }),
  }, { questionSet, catchUp });
  engine.setDisplayNames(new Map(players.map((id) => [id, id.toUpperCase()])));

  const last = <T extends Event['type']>(type: T) =>
    events.filter((e) => e.type === type).at(-1)?.payload as Extract<Event, { type: T }>['payload'];

  return { engine, events, progress, last };
}

/** The option whose label is the title of the track this round is playing. */
function correctOption(round: RoundStartPayload): string {
  const title = titleFromPreview(round.previewUrl);
  return round.options!.find((o) => o.label === title)!.id;
}

function wrongOption(round: RoundStartPayload): string {
  return round.options!.find((o) => o.id !== correctOption(round))!.id;
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.mocked(resolvePreviewUrl).mockReset().mockResolvedValue(null);
});

describe('GameEngine: round flow', () => {
  it('plays every round, revealing each, then ends', async () => {
    const { engine, events } = setup({ tracks: makeTracks('p1', 10), rounds: 3 });
    await engine.start();
    await vi.advanceTimersByTimeAsync(3 * (SPEED_MS + BETWEEN_ROUNDS_DELAY_MS));

    expect(events.map((e) => e.type)).toEqual([
      'start', 'reveal', 'start', 'reveal', 'start', 'reveal', 'end',
    ]);
    const starts = events.filter((e) => e.type === 'start').map((e) => e.payload.roundIndex);
    expect(starts).toEqual([0, 1, 2]);
  });

  it('reveals at the round timer when nobody answers', async () => {
    const { engine, events } = setup({ tracks: makeTracks('p1', 10) });
    await engine.start();

    await vi.advanceTimersByTimeAsync(SPEED_MS - 1);
    expect(events.map((e) => e.type)).toEqual(['start']);
    await vi.advanceTimersByTimeAsync(1);
    expect(events.map((e) => e.type)).toEqual(['start', 'reveal']);
  });

  it('ends early when the track pool runs out', async () => {
    const { engine, events } = setup({ tracks: makeTracks('p1', 2), rounds: 5 });
    await engine.start();
    await vi.advanceTimersByTimeAsync(5 * (SPEED_MS + BETWEEN_ROUNDS_DELAY_MS));

    expect(events.filter((e) => e.type === 'start')).toHaveLength(2);
    expect(events.at(-1)).toMatchObject({ type: 'end', reason: 'out_of_tracks' });
    expect(engine.roundsPlayed).toBe(2);
  });

  it('falls back to the preview lookup for tracks without a preview', async () => {
    vi.mocked(resolvePreviewUrl).mockResolvedValue(previewFor('Song p1-1'));
    const tracks = [makeTrack('p1-1', 'p1', { previewUrl: null })];
    const { engine, last } = setup({ tracks, mode: 'typing', rounds: 1 });
    await engine.start();

    expect(resolvePreviewUrl).toHaveBeenCalledWith('Artist p1-1', 'Song p1-1');
    expect(last('start').previewUrl).toBe(previewFor('Song p1-1'));
  });

  it('ends immediately when no track has a preview', async () => {
    const tracks = makeTracks('p1', 5).map((t) => ({ ...t, previewUrl: null }));
    const { engine, events } = setup({ tracks });
    await engine.start();

    expect(events).toMatchObject([{ type: 'end', reason: 'out_of_tracks' }]);
    expect(engine.roundsPlayed).toBe(0);
    expect(resolvePreviewUrl).toHaveBeenCalledTimes(5);
  });

  it('stops scheduling rounds once destroyed', async () => {
    const { engine, events } = setup({ tracks: makeTracks('p1', 10) });
    await engine.start();
    await vi.advanceTimersByTimeAsync(SPEED_MS);
    expect(events.at(-1)?.type).toBe('reveal');

    engine.destroy();
    await vi.advanceTimersByTimeAsync(BETWEEN_ROUNDS_DELAY_MS + SPEED_MS);
    expect(events.filter((e) => e.type === 'start')).toHaveLength(1);
  });

  it('cancels a pending early reveal when destroyed', async () => {
    const { engine, events, last } = setup({ tracks: makeTracks('p1', 10) });
    await engine.start();
    await vi.advanceTimersByTimeAsync(1_000);
    engine.submitMcqAnswer('p1', correctOption(last('start')));
    engine.submitMcqAnswer('p2', correctOption(last('start')));

    engine.destroy();
    await vi.advanceTimersByTimeAsync(SPEED_MS + BETWEEN_ROUNDS_DELAY_MS);
    expect(events.map((e) => e.type)).toEqual(['start']);
  });

  it('drops a round whose preview lookup finishes after destroy', async () => {
    let finishLookup!: (url: string) => void;
    vi.mocked(resolvePreviewUrl).mockReturnValue(new Promise((resolve) => (finishLookup = resolve)));
    const tracks = [makeTrack('p1-1', 'p1', { previewUrl: null })];
    const { engine, events } = setup({ tracks });
    const started = engine.start();

    engine.destroy();
    finishLookup(previewFor('Song p1-1'));
    await started;
    expect(events).toEqual([]);
  });
});

describe('GameEngine: speed choice', () => {
  it('offers four options with exactly one correct title', async () => {
    const { engine, last } = setup({ tracks: makeTracks('p1', 10) });
    await engine.start();
    const round = last('start');

    expect(round.options).toHaveLength(4);
    const title = titleFromPreview(round.previewUrl);
    expect(round.options!.filter((o) => o.label === title)).toHaveLength(1);
  });

  it('scores a correct answer and gives nothing for a wrong one', async () => {
    const { engine, last } = setup({ tracks: makeTracks('p1', 10) });
    await engine.start();
    const round = last('start');

    expect(engine.submitMcqAnswer('p1', correctOption(round))).toBe(true);
    expect(engine.submitMcqAnswer('p2', wrongOption(round))).toBe(true);
    await vi.advanceTimersByTimeAsync(ALL_ANSWERED_REVEAL_DELAY_MS);

    const reveal = last('reveal');
    expect(reveal.roundScores.p1).toBeGreaterThan(0);
    expect(reveal.roundScores.p2).toBe(0);
    expect(reveal.leaderboard[0]).toMatchObject({ playerId: 'p1', displayName: 'P1' });
  });

  it('says who added the song', async () => {
    const { engine, last } = setup({ tracks: makeTracks('p2', 10) });
    await engine.start();
    await vi.advanceTimersByTimeAsync(SPEED_MS);

    expect(last('reveal').addedBy).toEqual({ playerId: 'p2', displayName: 'P2' });
  });

  it('leaves out a contributor it has no name for', async () => {
    const { engine, last } = setup({ tracks: makeTracks('someone-else', 10) });
    await engine.start();
    await vi.advanceTimersByTimeAsync(SPEED_MS);

    expect(last('reveal').addedBy).toBeNull();
  });

  it('scores a faster correct answer higher', async () => {
    const { engine, last } = setup({ tracks: makeTracks('p1', 10) });
    await engine.start();
    const round = last('start');

    engine.submitMcqAnswer('p1', correctOption(round));
    await vi.advanceTimersByTimeAsync(3_000);
    engine.submitMcqAnswer('p2', correctOption(round));
    await vi.advanceTimersByTimeAsync(ALL_ANSWERED_REVEAL_DELAY_MS);

    const { roundScores } = last('reveal');
    expect(roundScores.p1).toBeGreaterThan(roundScores.p2!);
  });

  it('accepts only one answer per player per round', async () => {
    const { engine, last } = setup({ tracks: makeTracks('p1', 10) });
    await engine.start();
    const round = last('start');

    expect(engine.submitMcqAnswer('p1', wrongOption(round))).toBe(true);
    expect(engine.submitMcqAnswer('p1', correctOption(round))).toBe(false);
  });

  it('reveals early once everyone has answered', async () => {
    const { engine, events, last } = setup({ tracks: makeTracks('p1', 10) });
    await engine.start();
    const round = last('start');

    engine.submitMcqAnswer('p1', correctOption(round));
    engine.submitMcqAnswer('p2', correctOption(round));
    await vi.advanceTimersByTimeAsync(ALL_ANSWERED_REVEAL_DELAY_MS);

    expect(events.map((e) => e.type)).toEqual(['start', 'reveal']);
  });

  it('scores an instant right answer at full points', async () => {
    const { engine, last } = setup({ tracks: makeTracks('p1', 10) });
    await engine.start();
    const round = last('start');

    engine.submitMcqAnswer('p1', correctOption(round));
    engine.submitMcqAnswer('p2', correctOption(round));
    await vi.advanceTimersByTimeAsync(ALL_ANSWERED_REVEAL_DELAY_MS);

    expect(last('reveal').roundScores).toEqual({ p1: SPEED_CHOICE_MAX_POINTS, p2: SPEED_CHOICE_MAX_POINTS });
  });

  it('keeps the clock steady as players answer outside the final stretch', async () => {
    const { engine, progress, last } = setup({ tracks: makeTracks('p1', 10), players: ['p1', 'p2', 'p3'] });
    await engine.start();
    const round = last('start');

    engine.submitMcqAnswer('p1', correctOption(round));
    engine.submitMcqAnswer('p2', correctOption(round));
    expect(progress.at(-1)).toMatchObject({ roundEndsAt: round.roundEndsAt });
    expect(progress.at(-1)!.lastCall).toBeUndefined();
  });

  it("scores a fast player the same however slowly the others answer", async () => {
    const fastScore = async (othersAfterMs: number) => {
      const { engine, last } = setup({ tracks: makeTracks('p1', 10) });
      await engine.start();
      const round = last('start');
      engine.submitMcqAnswer('p1', correctOption(round));
      await vi.advanceTimersByTimeAsync(othersAfterMs);
      engine.submitMcqAnswer('p2', correctOption(round));
      await vi.advanceTimersByTimeAsync(ALL_ANSWERED_REVEAL_DELAY_MS);
      const { roundScores } = last('reveal');
      engine.destroy();
      return roundScores;
    };

    const quick = await fastScore(1_000);
    const slow = await fastScore(9_000);
    expect(quick.p1).toBe(SPEED_CHOICE_MAX_POINTS);
    expect(slow.p1).toBe(quick.p1);
    expect(quick.p2).toBe(scoreSpeedChoice(true, SPEED_MS - 1_000, SPEED_MS));
  });

  it('rejects answers after the round has ended', async () => {
    const { engine, last } = setup({ tracks: makeTracks('p1', 10) });
    await engine.start();
    const round = last('start');

    await vi.advanceTimersByTimeAsync(SPEED_MS);
    expect(engine.submitMcqAnswer('p1', correctOption(round))).toBe(false);
  });
});

describe('GameEngine: catch-up rules', () => {
  /** Plays every round; `answer` says who answers right at the start of each round. */
  async function playAll(
    s: ReturnType<typeof setup>,
    rounds: number,
    answer: (roundIndex: number) => string[],
    players: string[],
  ) {
    await s.engine.start();
    for (let r = 0; r < rounds; r++) {
      const round = s.last('start');
      const right = answer(r);
      for (const id of players) {
        s.engine.submitMcqAnswer(id, right.includes(id) ? correctOption(round) : wrongOption(round));
      }
      await vi.advanceTimersByTimeAsync(ALL_ANSWERED_REVEAL_DELAY_MS + BETWEEN_ROUNDS_DELAY_MS);
    }
    return s.events.filter((e) => e.type === 'reveal').map((e) => e.payload as RoundRevealPayload);
  }

  it('doubles the final stretch and announces it the round before', async () => {
    const s = setup({ tracks: makeTracks('p1', 10), rounds: 6, catchUp: true });
    const reveals = await playAll(s, 6, () => ['p1'], ['p1', 'p2']);

    // Everyone answers the same way each round, so only the multiplier changes the points.
    const base = reveals[0]!.roundScores.p1!;
    expect(base).toBeGreaterThan(0);
    expect(reveals.map((r) => r.roundScores.p1)).toEqual([base, base, base, base * 2, base * 2, base * 2]);
    expect(reveals.map((r) => r.pointsMultiplier)).toEqual([1, 1, 1, 2, 2, 2]);
    expect(reveals.map((r) => r.finalStretchNext)).toEqual([null, null, { rounds: 3 }, null, null, null]);
    const starts = s.events.filter((e) => e.type === 'start').map((e) => (e.payload as RoundStartPayload).pointsMultiplier);
    expect(starts).toEqual([1, 1, 1, 2, 2, 2]);
  });

  it('boosts the bottom half from the second half of the game, and shows who has it', async () => {
    const players = ['p1', 'p2', 'p3', 'p4'];
    const s = setup({ tracks: makeTracks('p1', 12), rounds: 10, players, catchUp: true });
    const reveals = await playAll(s, 6, (r) => (r < 5 ? ['p1', 'p2'] : players), players);

    // Round 6 of 10 is the first with the boost.
    const fourth = reveals[5]!;
    expect(fourth.comebackPlayerIds.sort()).toEqual(['p3', 'p4']);
    // Everyone answered right at the same moment; only the boost differs.
    expect(fourth.roundScores.p3).toBe(Math.floor(fourth.roundScores.p1! * 1.5));
    expect(fourth.roundScores.p4).toBe(fourth.roundScores.p3);
    expect(fourth.roundScores.p2).toBe(fourth.roundScores.p1);
    const statuses = s.events.filter((e) => e.type === 'start').at(5)!.payload as RoundStartPayload;
    expect(statuses.players.filter((p) => p.comeback).map((p) => p.playerId).sort()).toEqual(['p3', 'p4']);
    expect(reveals.slice(0, 5).every((r) => r.comebackPlayerIds.length === 0)).toBe(true);
  });

  /** Four players, four rounds: the last one is the final stretch. Everyone ties going into it. */
  async function intoFinalStretch() {
    const players = ['p1', 'p2', 'p3', 'p4'];
    const s = setup({ tracks: makeTracks('p1', 12), rounds: 4, players, catchUp: true });
    await playAll(s, 3, () => players, players);
    const round = s.last('start');
    expect(round.pointsMultiplier).toBe(2);
    return { ...s, round };
  }

  it('gives last call once, when half the players have answered in the final stretch', async () => {
    const { engine, progress, round } = await intoFinalStretch();
    const startedAt = round.roundEndsAt - SPEED_MS;

    await vi.advanceTimersByTimeAsync(1_000);
    engine.submitMcqAnswer('p1', correctOption(round));
    expect(progress.at(-1)).toMatchObject({ roundEndsAt: round.roundEndsAt });
    expect(progress.at(-1)!.lastCall).toBeUndefined();

    engine.submitMcqAnswer('p2', correctOption(round));
    // Half of the 14s left is 7s, but the round never gets shorter than 2/3 of 15s.
    expect(progress.at(-1)).toMatchObject({ roundEndsAt: startedAt + 10_000, lastCall: true });

    engine.submitMcqAnswer('p3', correctOption(round));
    expect(progress.at(-1)).toMatchObject({ roundEndsAt: startedAt + 10_000, lastCall: true });
  });

  it('leaves at least the minimum on the clock when last call comes late', async () => {
    const { engine, progress, round } = await intoFinalStretch();
    const startedAt = round.roundEndsAt - SPEED_MS;

    await vi.advanceTimersByTimeAsync(8_000);
    engine.submitMcqAnswer('p1', correctOption(round));
    engine.submitMcqAnswer('p2', correctOption(round));
    expect(progress.at(-1)).toMatchObject({ roundEndsAt: startedAt + 8_000 + LAST_CALL_MIN_LEFT_MS, lastCall: true });
  });

  it('scores from the full round even after last call', async () => {
    const { engine, last, round } = await intoFinalStretch();

    await vi.advanceTimersByTimeAsync(1_000);
    engine.submitMcqAnswer('p1', correctOption(round));
    engine.submitMcqAnswer('p2', correctOption(round));
    await vi.advanceTimersByTimeAsync(SPEED_MS);

    const { roundScores } = last('reveal');
    expect(roundScores.p1).toBe(2 * scoreSpeedChoice(true, SPEED_MS - 1_000, SPEED_MS, true));
    expect(roundScores.p3).toBe(0);
  });

  it('plays classic scoring when off', async () => {
    const players = ['p1', 'p2', 'p3', 'p4'];
    const s = setup({ tracks: makeTracks('p1', 12), rounds: 6, players });
    const reveals = await playAll(s, 6, (r) => (r < 3 ? ['p1'] : players), players);

    const fourth = reveals[3]!;
    expect(fourth.roundScores.p4).toBe(fourth.roundScores.p1);
    expect(reveals.map((r) => r.pointsMultiplier)).toEqual([1, 1, 1, 1, 1, 1]);
    expect(reveals.every((r) => r.comebackPlayerIds.length === 0 && r.finalStretchNext === null)).toBe(true);
  });
});

describe('GameEngine: typing', () => {
  const tracks = [makeTrack('t1', 'p1', { title: 'Get Lucky', artists: ['Daft Punk'] })];

  it('scores both parts above one part, and nothing for no part', async () => {
    const { engine, last } = setup({ tracks, mode: 'typing', rounds: 1, players: ['p1', 'p2', 'p3'] });
    await engine.start();

    expect(engine.submitTypingGuess('p1', 'daft punk get lucky')).toMatchObject({
      incorrect: false,
      bothCorrect: true,
    });
    expect(engine.submitTypingGuess('p2', 'daft punk')).toMatchObject({
      incorrect: false,
      artistCorrect: true,
      titleCorrect: false,
    });
    expect(engine.submitTypingGuess('p3', 'never gonna give you up')).toMatchObject({
      incorrect: true,
    });
    await vi.advanceTimersByTimeAsync(TYPING_MS);

    const { roundScores } = last('reveal');
    expect(roundScores.p1).toBeGreaterThan(roundScores.p2!);
    expect(roundScores.p2).toBeGreaterThan(0);
    expect(roundScores.p3).toBe(0);
  });

  it('keeps earlier correct parts across guesses', async () => {
    const { engine } = setup({ tracks, mode: 'typing', rounds: 1 });
    await engine.start();

    engine.submitTypingGuess('p1', 'daft punk');
    expect(engine.submitTypingGuess('p1', 'get lucky')).toMatchObject({
      artistCorrect: true,
      titleCorrect: true,
      bothCorrect: true,
    });
  });

  it('reveals early once everyone has both parts', async () => {
    const { engine, events } = setup({ tracks, mode: 'typing', rounds: 1 });
    await engine.start();

    engine.submitTypingGuess('p1', 'daft punk get lucky');
    engine.submitTypingGuess('p2', 'get lucky by daft punk');
    await vi.advanceTimersByTimeAsync(ALL_ANSWERED_REVEAL_DELAY_MS);

    expect(events.map((e) => e.type)).toEqual(['start', 'reveal']);
  });

  it('ignores guesses outside a typing round', async () => {
    const { engine } = setup({ tracks: makeTracks('p1', 10) });
    await engine.start();
    expect(engine.submitTypingGuess('p1', 'anything')).toMatchObject({ incorrect: true });
  });
});

describe('GameEngine: trivia', () => {
  /** The answer to this round's question, worked out from the track it plays. */
  function triviaAnswer(round: RoundStartPayload): string {
    const title = titleFromPreview(round.previewUrl);
    if (round.trivia === 'artist') return `Artist ${title.slice('Song '.length)}`;
    if (round.trivia === 'year') return '1977';
    return title;
  }

  it('asks a question each round and scores the right option', async () => {
    const tracks = [...makeTracks('p1', 10), ...makeTracks('p2', 10)];
    const { engine, last } = setup({ tracks, rounds: 1, questionSet: 'trivia' });
    await engine.start();

    const round = last('start');
    expect(['title', 'artist', 'year']).toContain(round.trivia);
    const right = round.options!.find((o) => o.label === triviaAnswer(round))!;
    engine.submitMcqAnswer('p1', right.id);
    engine.submitMcqAnswer('p2', round.options!.find((o) => o !== right)!.id);
    await vi.advanceTimersByTimeAsync(SPEED_MS);

    const reveal = last('reveal');
    expect(reveal.trivia).toEqual({ kind: round.trivia, answer: triviaAnswer(round) });
    expect(reveal.roundScores.p1).toBeGreaterThan(0);
    expect(reveal.roundScores.p2).toBe(0);
  });

  it('never asks who added a song when only two people added songs', async () => {
    const tracks = [...makeTracks('p1', 10), ...makeTracks('p2', 10)];
    const { engine, events } = setup({ tracks, rounds: 12, questionSet: 'trivia' });
    await engine.start();
    await vi.advanceTimersByTimeAsync(12 * (SPEED_MS + BETWEEN_ROUNDS_DELAY_MS));

    const kinds = events.flatMap((e) => (e.type === 'start' ? [e.payload.trivia] : []));
    expect(kinds).toHaveLength(12);
    expect(kinds).not.toContain('added_by');
  });

  describe('typing', () => {
    // With random() = 0 the first question is the artist, and the second
    // (the artist can't come twice, and there's no album) is the year.
    beforeEach(() => {
      vi.spyOn(Math, 'random').mockReturnValue(0);
    });
    afterEach(() => {
      vi.mocked(Math.random).mockRestore();
    });

    async function twoRounds() {
      const tracks = [...makeTracks('p1', 10), ...makeTracks('p2', 10)];
      const game = setup({ tracks, mode: 'typing', rounds: 2, questionSet: 'trivia' });
      await game.engine.start();
      return game;
    }

    it('takes text guesses until one is right', async () => {
      const { engine, last } = await twoRounds();
      const round = last('start');
      expect(round.trivia).toBe('artist');

      expect(engine.submitTypingGuess('p1', 'someone else')).toMatchObject({ incorrect: true });
      expect(engine.submitTypingGuess('p1', triviaAnswer(round))).toMatchObject({
        incorrect: false,
        bothCorrect: true,
        locked: true,
      });
    });

    it('takes one year, scores only the exact one, and keeps the result hidden', async () => {
      const { engine, last } = await twoRounds();
      engine.submitTypingGuess('p1', 'Artist x');
      engine.submitTypingGuess('p2', 'Artist x');
      await vi.advanceTimersByTimeAsync(TYPING_MS + BETWEEN_ROUNDS_DELAY_MS);
      expect(last('start').trivia).toBe('year');

      expect(engine.submitTypingGuess('p1', 'the seventies')).toMatchObject({
        incorrect: true,
        hint: 'Type a year, like 1997',
      });
      expect(engine.submitTypingGuess('p1', '1978')).toMatchObject({
        incorrect: false,
        bothCorrect: false,
        locked: true,
      });
      // The first year counts; trying another changes nothing.
      expect(engine.submitTypingGuess('p1', '1977')).toMatchObject({ locked: true, bothCorrect: false });
      engine.submitTypingGuess('p2', '1977');
      await vi.advanceTimersByTimeAsync(ALL_ANSWERED_REVEAL_DELAY_MS);

      const { roundScores, trivia } = last('reveal');
      expect(trivia).toEqual({ kind: 'year', answer: '1977' });
      // One year off scores nothing.
      expect(roundScores.p1).toBe(0);
      expect(roundScores.p2).toBeGreaterThan(0);
    });
  });
});
