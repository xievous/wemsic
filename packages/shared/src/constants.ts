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

/** MCQ: share of the round's full time cut once everyone has answered (scaled by the share answered) */
export const TIMER_SHRINK_PER_SUBMISSION_RATIO = 0.45;
export const MIN_ROUND_REMAINING_MS = 2000;
/** Minimum time a preview plays before early round end (ms) */
export const MIN_ROUND_PLAY_MS = 10000;
export const MIN_ROUND_PLAY_FRACTION = 0.45;
export const ALL_ANSWERED_REVEAL_DELAY_MS = 600;
export const BETWEEN_ROUNDS_DELAY_MS = 4500;
/** Host start button countdown before the game begins (seconds) */
export const GAME_START_COUNTDOWN_SECONDS = 3;
