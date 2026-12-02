import type { AvatarLook } from './playerLook.js';

export type GameMode = 'speed_choice' | 'typing';

/**
 * What the rounds ask. `song`: name the song (and artist, when typing).
 * `trivia`: each round asks one question about the song, picked from
 * TriviaKind, answered in the room's game mode.
 */
export type QuestionSet = 'song' | 'trivia';

/** The question a trivia round asks. */
export type TriviaKind = 'title' | 'artist' | 'album' | 'year' | 'added_by';

/** How strictly typed answers are matched in typing mode. */
export type TypingSpellingLeniency = 'normal' | 'hard' | 'lenient';

/**
 * How a room is played.
 * - `online`: every player answers on their own device and hears the preview there.
 * - `host`: a shared-screen party mode. The host device is a presenter (sound +
 *   big question visuals) and does not compete; players answer on their phones
 *   without audio.
 */
export type RoomType = 'online' | 'host';

export type RoomPhase = 'lobby' | 'playing' | 'finished';

export interface NormalizedTrack {
  spotifyTrackId: string;
  title: string;
  artists: string[];
  albumArtUrl: string | null;
  durationMs: number;
  contributedBy: string;
  previewUrl?: string | null;
}

export interface PlayerPlaylist {
  id: string;
  name: string;
  trackCount: number;
  thumbnailUrl: string | null;
}

export interface Player {
  id: string;
  displayName: string;
  isHost: boolean;
  isReady: boolean;
  /** Has an open connection to the room; offline players don't block the start. */
  connected: boolean;
  playlists: PlayerPlaylist[];
  /** Total tracks contributed across all of this player's playlists. */
  trackCount: number;
  score: number;
  /** Their mini-Eko avatar, chosen on Create or Join. */
  avatar: AvatarLook;
}

export interface RoomSettings {
  gameMode: GameMode;
  roundCount: number;
  roundDurationSeconds: number;
  /** Typing mode only — how forgiving answer matching is. */
  typingSpellingLeniency: TypingSpellingLeniency;
  /** When true, other players' live guesses appear during rounds. */
  showOthersGuesses: boolean;
  /** Song-name rounds or a trivia mix; works with either game mode. */
  questionSet: QuestionSet;
  /**
   * Catch-up rules: right answers count most, the final stretch is worth
   * double, and players in the bottom half get a comeback boost.
   */
  catchUpRules: boolean;
  /** Chosen at room creation and immutable afterwards. */
  roomType: RoomType;
}

export interface LobbyState {
  roomCode: string;
  phase: RoomPhase;
  hostPlayerId: string;
  settings: RoomSettings;
  players: Player[];
  canStart: boolean;
  skippedTracksCount?: number;
  /** Unix ms when the cancellable start countdown ends; null when idle */
  startCountdownEndsAt?: number | null;
}

export interface McqOption {
  id: string;
  label: string;
}

export interface RoundPlayerStatus {
  playerId: string;
  displayName: string;
  /** Speed choice: picked an option. Typing: got artist + title */
  done: boolean;
  artistCorrect?: boolean;
  titleCorrect?: boolean;
  bothCorrect?: boolean;
  /** Incorrect guess text only — shown when showOthersGuesses is enabled */
  guessText?: string;
  /** Typing + visible guesses: player matched artist and/or title */
  guessedRight?: boolean;
  /** Catch-up rules: this player's right answers get the comeback boost this round. */
  comeback?: boolean;
}

export interface RoundProgressPayload {
  roundIndex: number;
  roundEndsAt: number;
  roundDurationMs: number;
  players: RoundPlayerStatus[];
  /** Final stretch: last call has cut the clock this round. */
  lastCall?: boolean;
}

export interface RoundStartPayload {
  roundIndex: number;
  totalRounds: number;
  gameMode: GameMode;
  previewUrl: string;
  roundEndsAt: number;
  roundDurationMs: number;
  players: RoundPlayerStatus[];
  options?: McqOption[];
  /** Trivia rounds only: what this round asks. */
  trivia?: TriviaKind;
  /** 2 in the final stretch, otherwise 1. */
  pointsMultiplier: number;
}

export interface RoundRevealPayload {
  roundIndex: number;
  correctTitle: string;
  correctArtists: string[];
  albumArtUrl: string | null;
  /** Who added this song to the room; null when the contributor isn't known. */
  addedBy: { playerId: string; displayName: string } | null;
  roundScores: Record<string, number>;
  leaderboard: LeaderboardEntry[];
  /** Unix ms when the next round begins */
  nextRoundStartsAt: number;
  betweenRoundsDelayMs: number;
  /** Trivia rounds only: the question and its answer as shown to players. */
  trivia?: { kind: TriviaKind; answer: string };
  /** The multiplier this round was played at (2 in the final stretch). */
  pointsMultiplier: number;
  /** Who had the comeback boost this round. */
  comebackPlayerIds: string[];
  /** The next round starts the final stretch: worth announcing now. */
  finalStretchNext: { rounds: number } | null;
}

export interface LeaderboardEntry {
  playerId: string;
  displayName: string;
  score: number;
}

/** `out_of_tracks`: no song left with a playable preview before the last round. */
export type GameEndReason = 'completed' | 'out_of_tracks';

export interface GameEndPayload {
  leaderboard: LeaderboardEntry[];
  winnerId: string | null;
  reason: GameEndReason;
  roundsPlayed: number;
  totalRounds: number;
}

export interface PlaylistImportProgressPayload {
  playerId: string;
  phase: 'opening' | 'loading' | 'finishing';
  loaded: number;
  total: number | null;
  label?: string;
}
