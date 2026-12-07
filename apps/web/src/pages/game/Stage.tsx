import { Box, Stack, Typography } from '@mui/material';
import { useAudio } from '../../audio/AudioProvider';
import { BouncingBars } from '../../components/BouncingBars';
import { Eko } from '../../components/eko/Eko';
import { roundFace, roundMove } from '../../components/eko/ekoMood';
import { RoundProgressBar } from '../../components/RoundProgressBar';
import { popIn } from '../../styles/animations';
import { HEAT_THEME, type Heat } from '../../components/heatTheme';
import { EnableSoundButton, VolumeControl } from './SoundControls';

/**
 * The dark "now playing" card with the countdown, equalizer and sound
 * controls, and Eko dancing on the countdown bar.
 */
export function Stage({
  roomCode,
  roundIndex,
  totalRounds,
  timeLeft,
  progress,
  typing,
  question,
  presenter = false,
  lastCall = false,
  heat = 0,
  lockedIn = false,
}: {
  roomCode: string;
  roundIndex: number;
  totalRounds: number;
  timeLeft: number;
  progress: number;
  typing: boolean;
  /** Trivia rounds: what this round asks. */
  question?: string;
  presenter?: boolean;
  /** Final stretch: last call has cut the clock. */
  lastCall?: boolean;
  /** Final-stretch heat, 0 to 3 (see stretchHeat). */
  heat?: Heat;
  /** Speed choice: this player has answered, so the title says so. */
  lockedIn?: boolean;
}) {
  const { enabled: audioEnabled, enableAudio, volume, setVolume, effectsOn, setEffectsOn } = useAudio();
  const seconds = (timeLeft / 1000).toFixed(1);
  const low = lastCall || timeLeft <= 5000;
  const stage = HEAT_THEME[heat];
  // Eko's width, and the gap kept clear for it (the svg is 1.16 times taller than wide).
  // Phones get a tighter card so all four answers fit under it.
  const eko = presenter ? { xs: 110, sm: 200 } : { xs: 68, sm: 140 };
  return (
    <Box
      sx={{
        position: 'relative',
        overflow: 'hidden',
        // In a phone-fitted round the answers give up height, never the stage.
        flexShrink: 0,
        borderRadius: presenter ? '32px' : { xs: '24px', sm: '28px' },
        px: presenter ? { xs: 3, sm: 4.5 } : { xs: 2, sm: 3.5 },
        py: presenter ? { xs: 3, sm: 4.5 } : { xs: 1.75, sm: 3.5 },
        color: '#fff',
        background: stage.stage,
        boxShadow: [stage.stageRing, '0 30px 60px -30px rgba(14,26,60,0.75)'].filter(Boolean).join(', '),
      }}
    >
      {/*
        Eko stands on the countdown bar at the right. From sm up it sits beside
        the timer; on phones the header is too narrow, so it sits under it.
      */}
      <Box sx={{ position: 'relative', pr: { sm: `${eko.sm + 16}px` } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Stack direction="row" alignItems="center" useFlexGap flexWrap="wrap" spacing={1}>
              <Typography
                sx={{
                  opacity: 0.8,
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  fontSize: presenter ? { xs: '1.1rem', sm: '1.5rem' } : { xs: '0.8rem', sm: '1.15rem' },
                }}
              >
                {heat === 3 ? 'Last round' : `Round ${roundIndex + 1} of ${totalRounds}`}
              </Typography>
            </Stack>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5, ml: -0.5 }}>
              {audioEnabled ? (
                <VolumeControl
                  volume={volume}
                  onChange={setVolume}
                  effectsOn={effectsOn}
                  onEffectsChange={setEffectsOn}
                />
              ) : (
                <EnableSoundButton onClick={enableAudio} />
              )}
              <Typography
                variant="h5"
                sx={{
                  color: lockedIn ? '#88F0C8' : '#fff',
                  whiteSpace: 'nowrap',
                  fontSize: presenter ? { xs: '1.8rem', sm: '2.6rem' } : { xs: '1.35rem', sm: '2rem' },
                }}
              >
                {lockedIn ? 'Locked in' : 'Now playing'}
              </Typography>
            </Stack>
          </Box>
          <Box sx={{ textAlign: 'right' }}>
            <Typography
              sx={{
                fontFamily: '"Fredoka", sans-serif',
                fontWeight: 700,
                lineHeight: 1,
                fontSize: presenter
                  ? { xs: '4rem', sm: '6.5rem' }
                  : { xs: '2.75rem', sm: '4.6rem' },
                color: heat === 3 ? '#FFD27A' : low ? '#FFB020' : '#fff',
                transition: 'color 200ms ease',
              }}
            >
              {seconds}
            </Typography>
            <Typography sx={{ opacity: 0.75, fontSize: presenter ? { xs: '1rem', sm: '1.3rem' } : { xs: '0.8rem', sm: '1rem' } }}>
              seconds left
            </Typography>
          </Box>
        </Stack>

        {question && (
          <Typography
            component="h2"
            sx={{
              mt: presenter ? 3 : { xs: 1.25, sm: 2 },
              fontFamily: '"Fredoka", sans-serif',
              fontWeight: 700,
              lineHeight: 1.15,
              fontSize: presenter
                ? { xs: '2rem', sm: '3.2rem' }
                : { xs: '1.35rem', sm: '2.1rem' },
              color: '#fff',
              animation: `${popIn} 0.45s cubic-bezier(0.16,1,0.3,1)`,
            }}
          >
            {question}
          </Typography>
        )}

        <Box
          sx={{
            mt: presenter ? 3.5 : { xs: 1.25, sm: 2.5 },
            mb: presenter ? 2 : { xs: 1.25, sm: 1.5 },
            display: 'flex',
            alignItems: 'flex-end',
            minHeight: { xs: Math.ceil(eko.xs * 1.16), sm: 0 },
            mr: { xs: `${eko.xs + 16}px`, sm: 0 },
          }}
        >
          <BouncingBars variant={presenter ? 'stageLarge' : 'stage'} />
        </Box>

        <Box sx={{ position: 'absolute', right: 0, bottom: 0, width: eko }}>
          <Eko
            face={roundFace({ timeLeft, typing, soundOn: audioEnabled, heat })}
            move={roundMove(roomCode, roundIndex, heat)}
            onDark
          />
        </Box>
      </Box>

      <RoundProgressBar progress={progress} low={low} heat={heat} size={presenter ? 'large' : 'default'} />
    </Box>
  );
}
