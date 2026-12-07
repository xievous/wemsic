import { Box, Stack } from '@mui/material';
import { TRIVIA_QUESTIONS } from '@wemsic/shared';
import { RoundPlayers, RoundPlayerStrip } from '../../components/RoundPlayers';
import { AnswerStatus, McqOptions, TypingInput } from './AnswerControls';
import { RoundLayout } from './RoundLayout';
import { RoundReveal } from './RoundReveal';
import { Stage } from './Stage';
import type { GameViewProps } from './types';
import { useRoundAnswers } from './useRoundAnswers';
import { missedPickNote } from './pickNote';
import { CueingUpSpinner } from './Waiting';

/** Online mode: every device gets the stage, sound, and its own answer controls. */
export function PlayerView({
  playerId,
  roomCode,
  gameMode,
  round,
  reveal,
  playerStatuses,
  timeLeft,
  lastCall,
  heat,
  progress,
  revealProgress,
  timerExpired,
  showOthersGuesses,
  myBothCorrect,
  triviaLocked,
  typingHint,
}: GameViewProps) {
  const answers = useRoundAnswers(round?.roundIndex, timerExpired);

  if (reveal) {
    return (
      <RoundReveal
        roomCode={roomCode}
        reveal={reveal}
        playerId={playerId}
        revealProgress={revealProgress}
        speedChoice={gameMode === 'speed_choice'}
        pickNote={missedPickNote(
          gameMode,
          answers.selectedOption,
          reveal.roundScores[playerId] ?? 0,
        )}
      />
    );
  }
  if (!round) return <CueingUpSpinner />;

  const isTyping = round.gameMode === 'typing';
  const isSpeed = round.gameMode === 'speed_choice' && !!round.options;
  return (
    <RoundLayout
      fitPhone={isSpeed}
      game={
        <Stack spacing={{ xs: isSpeed ? 1.5 : 3, sm: 3 }} sx={{ flex: 1, minHeight: 0 }}>
          <Stage
            roomCode={roomCode}
            roundIndex={round.roundIndex}
            totalRounds={round.totalRounds}
            timeLeft={timeLeft}
            progress={progress}
            typing={isTyping}
            question={round.trivia && TRIVIA_QUESTIONS[round.trivia]}
            lastCall={lastCall}
            heat={heat}
            lockedIn={isSpeed && answers.mcqAnswered}
          />

          {/* Speed choice says "Locked in" on the stage, so tapping moves nothing. */}
          {isTyping && (
            <AnswerStatus
              isTyping
              mcqAnswered={false}
              myBothCorrect={myBothCorrect}
              trivia={round.trivia}
              triviaLocked={triviaLocked}
            />
          )}

          {isSpeed && (
            <McqOptions
              options={round.options!}
              selectedOption={answers.selectedOption}
              answered={answers.mcqAnswered}
              onSelect={answers.selectOption}
              fill
            />
          )}
          {isTyping && (
            <TypingInput
              guess={answers.guess}
              onGuessChange={answers.setGuess}
              onSubmit={answers.submitGuess}
              disabled={timerExpired || triviaLocked}
              containerRef={answers.typingChatRef}
              trivia={round.trivia}
              hint={typingHint}
            />
          )}
        </Stack>
      }
      players={
        <>
          {isSpeed && (
            <Box sx={{ display: { xs: 'block', sm: 'none' } }}>
              <RoundPlayerStrip players={playerStatuses} currentPlayerId={playerId} />
            </Box>
          )}
          <Box sx={{ display: { xs: isSpeed ? 'none' : 'block', sm: 'block' } }}>
            <RoundPlayers
              players={playerStatuses}
              currentPlayerId={playerId}
              gameMode={round.gameMode}
              showOthersGuesses={showOthersGuesses}
              roundIndex={round.roundIndex}
              trivia={round.trivia}
            />
          </Box>
        </>
      }
    />
  );
}
