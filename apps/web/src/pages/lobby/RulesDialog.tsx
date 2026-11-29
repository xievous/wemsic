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
  COMEBACK_FROM_ROUND,
  FINAL_STRETCH_MULTIPLIER,
  SPEED_CHOICE_MAX_POINTS,
  SPEED_CHOICE_MIN_POINTS,
  SPEED_CHOICE_RIGHT_POINTS,
  TYPING_ARTIST_POINTS,
  TYPING_BOTH_POINTS,
  TYPING_TITLE_POINTS,
  finalStretchStart,
  type LobbyState,
} from '@wemsic/shared';
import { useState } from 'react';
import { INK } from '../../theme';

type RoomSettings = LobbyState['settings'];

const AMBER = '#FFB020';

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

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      scroll="paper"
      aria-labelledby="rules-title"
      PaperProps={{ sx: { borderRadius: '24px' } }}
    >
      <DialogTitle id="rules-title" sx={{ display: 'flex', alignItems: 'center', gap: 1.25, pr: 7 }}>
        <MenuBookRoundedIcon sx={{ color: 'primary.main', fontSize: 30 }} />
        <Box component="span" sx={{ fontFamily: '"Fredoka", sans-serif', fontWeight: 700, fontSize: '1.6rem' }}>
          How to play
        </Box>
        <IconButton aria-label="Close" onClick={onClose} sx={{ position: 'absolute', right: 12, top: 12 }}>
          <CloseRoundedIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ borderColor: 'rgba(20,33,63,0.08)' }}>
        <Stack spacing={3}>
          <Section title="The game">
            <Rule>
              Everyone adds playlists, then a song from them plays each round. {rounds} rounds, {settings.roundDurationSeconds}{' '}
              seconds each.
            </Rule>
            <Rule>
              {typing
                ? trivia
                  ? 'Each round asks a question about the song. Type your answer on your phone.'
                  : 'Type the artist and the song title. You can send as many guesses as you like.'
                : trivia
                  ? 'Each round asks a question about the song. Tap one of the four answers. You get one pick.'
                  : 'Tap the song you hear from four answers. You get one pick.'}
            </Rule>
            <Rule>Once players start answering, the clock speeds up, so don't wait too long.</Rule>
            <Rule>After each round you see the answer, who added the song, and the leaderboard.</Rule>
          </Section>

          <Section title="Points">
            {typing ? (
              trivia ? (
                <Rule>
                  A right answer is worth up to {TYPING_BOTH_POINTS}. Answer at the last second and you still get half. Year
                  and "who added it" questions take one answer only.
                </Rule>
              ) : (
                <>
                  <Rule>
                    Artist and title: up to {TYPING_BOTH_POINTS}. Only the artist: up to {TYPING_ARTIST_POINTS}. Only the
                    title: up to {TYPING_TITLE_POINTS}.
                  </Rule>
                  <Rule>The faster you get it, the more you score. At the last second you still get half.</Rule>
                </>
              )
            ) : catchUp ? (
              <Rule>
                A right answer is worth {SPEED_CHOICE_RIGHT_POINTS}, plus up to {SPEED_CHOICE_MAX_POINTS - SPEED_CHOICE_RIGHT_POINTS}{' '}
                more the faster you are. Knowing the song matters most.
              </Rule>
            ) : (
              <Rule>
                A right answer is worth {SPEED_CHOICE_MIN_POINTS} to {SPEED_CHOICE_MAX_POINTS}: the faster you tap, the more
                you score.
              </Rule>
            )}
            <Rule>A wrong answer, or no answer, scores 0.</Rule>
          </Section>

          <Section
            title="Catch-up rules"
            badge={catchUp ? 'On in this game' : 'Off in this game'}
            badgeOn={catchUp}
          >
            <Rule>So nobody is out of it by halfway, catch-up rules add two boosts.</Rule>
            <Rule highlight>
              <strong>Final stretch:</strong>{' '}
              {stretchRounds === 1
                ? `the last round is worth ×${FINAL_STRETCH_MULTIPLIER} points.`
                : `the last ${stretchRounds} rounds (${stretchStart + 1} to ${rounds}) are worth ×${FINAL_STRETCH_MULTIPLIER} points.`}{' '}
              It's announced just before it starts.
            </Rule>
            <Rule highlight icon>
              <strong>Comeback boost:</strong> from round {COMEBACK_FROM_ROUND + 1}, players in the bottom half of the
              leaderboard get +{boostPercent}% on right answers. Players tied at the bottom all get it. You'll see a rocket
              next to everyone who has it.
            </Rule>
            <Rule>The boost and the final stretch add up: a boosted right answer in the final stretch is worth three times as much.</Rule>
            {!catchUp && <Rule>The host can turn them on under More options.</Rule>}
          </Section>
        </Stack>
      </DialogContent>
      <Box sx={{ px: 3, py: 2, display: 'flex', justifyContent: 'flex-end' }}>
        <Button variant="contained" onClick={onClose} sx={{ borderRadius: 999, px: 3, fontWeight: 700 }}>
          Got it
        </Button>
      </Box>
    </Dialog>
  );
}

function Section({
  title,
  badge,
  badgeOn = false,
  children,
}: {
  title: string;
  badge?: string;
  badgeOn?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Box component="section">
      <Stack direction="row" alignItems="center" spacing={1} useFlexGap flexWrap="wrap" sx={{ mb: 1 }}>
        <Typography component="h3" sx={{ fontFamily: '"Fredoka", sans-serif', fontWeight: 700, fontSize: '1.3rem' }}>
          {title}
        </Typography>
        {badge && (
          <Box
            sx={{
              px: 1.25,
              py: 0.25,
              borderRadius: 999,
              fontWeight: 700,
              fontSize: '0.85rem',
              bgcolor: badgeOn ? 'rgba(22,199,154,0.16)' : 'rgba(20,33,63,0.06)',
              color: badgeOn ? '#0E7A5B' : 'text.secondary',
            }}
          >
            {badge}
          </Box>
        )}
      </Stack>
      <Stack component="ul" spacing={1} sx={{ m: 0, p: 0, listStyle: 'none' }}>
        {children}
      </Stack>
    </Box>
  );
}

function Rule({ children, highlight = false, icon = false }: { children: React.ReactNode; highlight?: boolean; icon?: boolean }) {
  return (
    <Box
      component="li"
      sx={{
        display: 'flex',
        gap: 1,
        alignItems: 'flex-start',
        fontSize: '1.05rem',
        lineHeight: 1.45,
        color: INK,
        ...(highlight && {
          px: 1.5,
          py: 1,
          borderRadius: '12px',
          bgcolor: 'rgba(255,176,32,0.14)',
        }),
      }}
    >
      {icon ? (
        <RocketLaunchRoundedIcon sx={{ fontSize: 20, mt: '3px', color: '#B57400', flexShrink: 0 }} />
      ) : (
        <Box
          aria-hidden
          sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: highlight ? AMBER : 'primary.main', mt: '10px', flexShrink: 0 }}
        />
      )}
      <Box sx={{ minWidth: 0 }}>{children}</Box>
    </Box>
  );
}
