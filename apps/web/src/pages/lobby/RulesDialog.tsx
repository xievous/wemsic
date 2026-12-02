import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded';
import RocketLaunchRoundedIcon from '@mui/icons-material/RocketLaunchRounded';
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  COMEBACK_BOOST,
  FINAL_STRETCH_MULTIPLIER,
  SPEED_CHOICE_MAX_POINTS,
  SPEED_CHOICE_MIN_POINTS,
  SPEED_CHOICE_RIGHT_POINTS,
  TYPING_ARTIST_POINTS,
  TYPING_BOTH_POINTS,
  TYPING_TITLE_POINTS,
  comebackStartRound,
  finalStretchStart,
  type LobbyState,
} from '@wemsic/shared';
import { useState } from 'react';
import { INK } from '../../theme';

type RoomSettings = LobbyState['settings'];

const DISPLAY = '"Fredoka", sans-serif';
/** Reward amber, darkened so marks read on the amber tint. */
const AMBER_INK = '#8A5800';
const AMBER_TINT = 'rgba(255,176,32,0.14)';
const NEUTRAL_TINT = 'rgba(20,33,63,0.04)';

/**
 * The rule book button: a small book icon that opens the full rules for this
 * room's settings, so the settings themselves can stay short.
 */
export function RulesButton({ settings, label = 'Game rules' }: { settings: RoomSettings; label?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Tooltip title={label}>
        <IconButton
          aria-label={label}
          onClick={() => setOpen(true)}
          sx={{ color: 'primary.main', p: 0.75, '& svg': { fontSize: 26 } }}
        >
          <MenuBookRoundedIcon />
        </IconButton>
      </Tooltip>
      <RulesDialog open={open} onClose={() => setOpen(false)} settings={settings} />
    </>
  );
}

function RulesDialog({
  open,
  onClose,
  settings,
}: {
  open: boolean;
  onClose: () => void;
  settings: RoomSettings;
}) {
  const typing = settings.gameMode === 'typing';
  const trivia = settings.questionSet === 'trivia';
  const catchUp = settings.catchUpRules ?? true;
  const rounds = settings.roundCount;
  const stretchStart = finalStretchStart(rounds);
  const stretchRounds = rounds - stretchStart;
  const boostPercent = Math.round((COMEBACK_BOOST - 1) * 100);
  const combined = Math.round(FINAL_STRETCH_MULTIPLIER * COMEBACK_BOOST * 10) / 10;

  const answerStep = typing
    ? trivia
      ? 'Type your answer on your phone'
      : 'Type the artist and the song title'
    : 'Tap one of four answers on your phone';

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      scroll="paper"
      aria-labelledby="rules-title"
      PaperProps={{ sx: { borderRadius: '24px' } }}
    >
      <DialogTitle id="rules-title" sx={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: '1.6rem', lineHeight: 1.2, pr: 8 }}>
        How to play
        <IconButton aria-label="Close" onClick={onClose} sx={{ position: 'absolute', right: 12, top: 12 }}>
          <CloseRoundedIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ borderColor: 'divider', py: 3 }}>
        <Stack spacing={4}>
          <Section title="The game">
            <Box
              component="ol"
              sx={{
                m: 0,
                p: 0,
                listStyle: 'none',
                display: 'grid',
                gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(4, minmax(0, 1fr))' },
                gap: 2,
              }}
            >
              <Step n={1} title="Add playlists" text="Everyone in the room adds their own" />
              <Step
                n={2}
                title="Listen"
                text={trivia ? 'A song plays, with a question about it' : 'A song from the playlists plays'}
              />
              <Step n={3} title="Answer" text={answerStep} />
              <Step n={4} title="See the reveal" text="The answer, who added it, and the leaderboard" />
            </Box>
            <Prose>
              {rounds} rounds of {settings.roundDurationSeconds} seconds.{' '}
              {typing ? 'Send as many guesses as you like.' : 'You get one pick.'} Once everyone has answered, the
              round ends right away.
            </Prose>
          </Section>

          <Section title="Points">
            <Box
              sx={{
                display: 'grid',
                gridAutoFlow: { xs: 'row', sm: 'column' },
                gridAutoColumns: 'minmax(0, 1fr)',
                gap: 2,
                p: 2.5,
                borderRadius: '16px',
                bgcolor: NEUTRAL_TINT,
              }}
            >
              {typing ? (
                trivia ? (
                  <Figure value={TYPING_BOTH_POINTS} label="The most for a right answer" />
                ) : (
                  <>
                    <Figure value={TYPING_BOTH_POINTS} label="Artist and title" />
                    <Figure value={TYPING_ARTIST_POINTS} label="Only the artist" />
                    <Figure value={TYPING_TITLE_POINTS} label="Only the title" />
                  </>
                )
              ) : catchUp ? (
                <>
                  <Figure value={SPEED_CHOICE_RIGHT_POINTS} label="For a right answer" />
                  <Figure
                    value={`+${SPEED_CHOICE_MAX_POINTS - SPEED_CHOICE_RIGHT_POINTS}`}
                    label="Up to this on top, for speed"
                  />
                </>
              ) : (
                <Figure value={`${SPEED_CHOICE_MIN_POINTS}–${SPEED_CHOICE_MAX_POINTS}`} label="For a right answer" />
              )}
            </Box>
            <Prose>
              {typing
                ? trivia
                  ? 'The faster you answer, the more you score, and at the last second you still get half. Year and "who added it" questions take one answer only. '
                  : 'Those are the most you can get. The faster you are, the more you score, and at the last second you still get half. '
                : catchUp
                  ? 'Knowing the song matters most, speed is the tiebreaker. '
                  : 'The faster you tap, the more you score. '}
              A wrong answer, or no answer, scores 0.
            </Prose>
          </Section>

          <Section title="Catch-up rules" status={catchUp ? 'On in this game' : 'Off in this game'} statusOn={catchUp}>
            <Prose sx={{ mt: 0, mb: 2 }}>So nobody is out of it by halfway, catch-up rules add two boosts.</Prose>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' },
                gap: 2,
                opacity: catchUp ? 1 : 0.6,
              }}
            >
              <Boost mark={`×${FINAL_STRETCH_MULTIPLIER}`} title="Final stretch">
                {stretchRounds === 1
                  ? `The last round scores ×${FINAL_STRETCH_MULTIPLIER}.`
                  : `The last ${stretchRounds} rounds, ${stretchStart + 1} to ${rounds}, score ×${FINAL_STRETCH_MULTIPLIER}.`}{' '}
                It's announced just before it starts.
                {!typing && ' Once half of you have answered, the rest get a last call.'}
              </Boost>
              <Boost
                mark={
                  <>
                    <RocketLaunchRoundedIcon sx={{ fontSize: 28 }} />+{boostPercent}%
                  </>
                }
                title="Comeback boost"
              >
                From round {comebackStartRound(rounds) + 1}, the bottom half of the leaderboard gets +{boostPercent}% on right
                answers, ties included. Look for the rocket next to their name.
              </Boost>
            </Box>
            <Prose>
              They add up: a boosted right answer in the final stretch is worth ×{combined}.
              {!catchUp && ' The host can turn them on under More options.'}
            </Prose>
          </Section>
        </Stack>
      </DialogContent>
      <Box sx={{ px: 3, py: 2, display: 'flex', justifyContent: 'flex-end' }}>
        <Button variant="contained" onClick={onClose}>
          Got it
        </Button>
      </Box>
    </Dialog>
  );
}

function Section({
  title,
  status,
  statusOn = false,
  children,
}: {
  title: string;
  status?: string;
  statusOn?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Box component="section">
      <Stack direction="row" alignItems="baseline" spacing={1.5} useFlexGap flexWrap="wrap" sx={{ mb: 2 }}>
        <Typography component="h3" sx={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: '1.3rem' }}>
          {title}
        </Typography>
        {status && (
          <Stack
            direction="row"
            alignItems="center"
            spacing={0.75}
            sx={{ color: 'text.secondary', fontSize: '0.95rem', fontWeight: 500 }}
          >
            <Box
              aria-hidden
              sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: statusOn ? 'success.main' : 'rgba(20,33,63,0.24)' }}
            />
            <span>{status}</span>
          </Stack>
        )}
      </Stack>
      {children}
    </Box>
  );
}

/** Running text under a section's visual, the details that don't need their own shape. */
function Prose({ children, sx }: { children: React.ReactNode; sx?: object }) {
  return (
    <Typography sx={{ mt: 2, fontSize: '1.05rem', lineHeight: 1.5, color: INK, maxWidth: '62ch', ...sx }}>
      {children}
    </Typography>
  );
}

/** One beat of a round: a big number, a short name and one line. */
function Step({ n, title, text }: { n: number; title: string; text: string }) {
  return (
    <Box component="li">
      <Typography
        aria-hidden
        sx={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: '2rem', lineHeight: 1, color: 'primary.main', mb: 1 }}
      >
        {n}
      </Typography>
      <Typography sx={{ fontWeight: 600, fontSize: '1.05rem', lineHeight: 1.3, color: INK }}>{title}</Typography>
      <Typography sx={{ mt: 0.5, fontSize: '0.95rem', lineHeight: 1.4, color: 'text.secondary' }}>{text}</Typography>
    </Box>
  );
}

/** A score as a big figure with what earns it underneath. */
function Figure({ value, label }: { value: number | string; label: string }) {
  return (
    <Box>
      <Typography
        sx={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: '2.25rem', lineHeight: 1.1, color: INK, fontVariantNumeric: 'tabular-nums' }}
      >
        {value}
      </Typography>
      <Typography sx={{ mt: 0.5, fontSize: '0.95rem', lineHeight: 1.4, color: 'text.secondary' }}>{label}</Typography>
    </Box>
  );
}

/** One catch-up boost: its in-game mark, big, then what it does. */
function Boost({ mark, title, children }: { mark: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <Box sx={{ p: 2.5, borderRadius: '16px', bgcolor: AMBER_TINT }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.75,
          fontFamily: DISPLAY,
          fontWeight: 600,
          fontSize: '2.25rem',
          lineHeight: 1.1,
          color: AMBER_INK,
        }}
      >
        {mark}
      </Box>
      <Typography sx={{ mt: 1, fontWeight: 600, fontSize: '1.05rem', lineHeight: 1.3, color: INK }}>{title}</Typography>
      <Typography sx={{ mt: 0.5, fontSize: '1rem', lineHeight: 1.45, color: INK }}>{children}</Typography>
    </Box>
  );
}
