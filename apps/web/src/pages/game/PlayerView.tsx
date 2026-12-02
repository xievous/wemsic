import { Stack } from '@mui/material';
import { TRIVIA_QUESTIONS } from '@wemsic/shared';
import { RoundPlayers } from '../../components/RoundPlayers';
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
  return (
    <RoundLayout
      game={
        <Stack spacing={3}>
          <Stage
            roomCode={roomCode}
            roundIndex={round.roundIndex}
            totalRounds={round.totalRounds}
            timeLeft={timeLeft}
            progress={progress}
            typing={isTyping}
            question={round.trivia && TRIVIA_QUESTIONS[round.trivia]}
            doublePoints={round.pointsMultiplier > 1}
            lastCall={lastCall}
            heat={heat}
            boosted={!!playerStatuses.find((p) => p.playerId === playerId)?.comeback}
          />

          <AnswerStatus
            isTyping={isTyping}
            mcqAnswered={answers.mcqAnswered}
            myBothCorrect={myBothCorrect}
            trivia={round.trivia}
            triviaLocked={triviaLocked}
          />

          {round.gameMode === 'speed_choice' && round.options && (
            <McqOptions
              options={round.options}
              selectedOption={answers.selectedOption}
              answered={answers.mcqAnswered}
              onSelect={answers.selectOption}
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
        <RoundPlayers
          players={playerStatuses}
          currentPlayerId={playerId}
          gameMode={round.gameMode}
          showOthersGuesses={showOthersGuesses}
          roundIndex={round.roundIndex}
          trivia={round.trivia}
        />
      }
    />
  );
}
