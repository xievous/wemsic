export const MIN_PLAYLIST_TRACKS = 10;
/** Minimum tracks for preset catalog curation and search ranking (not room start validation). */
export const PRESET_MIN_TRACKS = 50;
export const DEFAULT_ROUND_COUNT = 10;
export const DEFAULT_SPEED_CHOICE_SECONDS = 15;
export const DEFAULT_TYPING_SECONDS = 30;
export const DEFAULT_TYPING_SPELLING_LENIENCY = 'normal' as const;
export const ROOM_CODE_LENGTH = 6;
/**
 * Players per room. On one big screen the screen itself doesn't count, so
 * that's this many phones plus the screen.
 */
export const MAX_PLAYERS = 20;
/** Past this many players, lists switch to compact grids and short leaderboards. */
export const COMPACT_ROSTER_AFTER = 8;
/** A player offline this long outside a game is removed, freeing their slot. */
export const AWAY_PLAYER_REMOVAL_MS = 3 * 60_000;

export const SPEED_CHOICE_MAX_POINTS = 1000;
export const SPEED_CHOICE_MIN_POINTS = 100;
/** Catch-up rules: a right speed-choice answer is worth this much before any speed bonus. */
export const SPEED_CHOICE_RIGHT_POINTS = 500;

/** Catch-up rules: the final stretch rounds are worth this many times the points. */
export const FINAL_STRETCH_MULTIPLIER = 2;
/** Catch-up rules: right answers from players in the bottom half are worth this much more. */
export const COMEBACK_BOOST = 1.5;
/** Catch-up rules: the boost never starts before this round (0-based); in longer games it waits for the second half. */
export const COMEBACK_FROM_ROUND = 3;

export const TYPING_ARTIST_POINTS = 400;
export const TYPING_TITLE_POINTS = 400;
export const TYPING_BOTH_POINTS = 1000;

export const MCQ_OPTION_COUNT = 4;

/**
 * Last call (speed choice, final stretch only): once this share of players
 * has answered, the clock jumps once to give the rest less time.
 */
export const LAST_CALL_AT_SHARE = 0.5;
/** Last call leaves at least this long on the clock (ms). */
export const LAST_CALL_MIN_LEFT_MS = 6000;
/** Last call never ends a round before this share of its full length. */
export const LAST_CALL_MIN_ROUND_SHARE = 2 / 3;
export const ALL_ANSWERED_REVEAL_DELAY_MS = 600;
export const BETWEEN_ROUNDS_DELAY_MS = 4500;
/** Host start button countdown before the game begins (seconds) */
export const GAME_START_COUNTDOWN_SECONDS = 3;
