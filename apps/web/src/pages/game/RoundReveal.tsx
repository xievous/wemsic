import { Box, Stack, Typography } from '@mui/material';
import VolumeUpRoundedIcon from '@mui/icons-material/VolumeUpRounded';
import { COMPACT_ROSTER_AFTER, TRIVIA_QUESTIONS, type RoundRevealPayload } from '@wemsic/shared';
import { FinalStretchBanner } from '../../components/CatchUpTags';
import { pointsPress, tagPop, useBoostedPoints, useBoostSound } from '../../components/boostedPoints';
import { Eko } from '../../components/eko/Eko';
import { revealMood } from '../../components/eko/ekoMood';
import { PlayerAvatar } from '../../components/PlayerAvatar';
import { RoundProgressBar } from '../../components/RoundProgressBar';
import { ScoreList } from '../../components/ScoreList';
import { comebackClimbs } from '../../components/comebackClimbs';
import { HEAT_THEME, panelShadow, useHeat } from '../../components/heatTheme';
import { popIn } from '../../styles/animations';

const LABEL_SX = { fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' } as const;

/**
 * Answer card + leaderboard between rounds, shared by online players and the
 * host presenter. The presenter doesn't score, so their card has no points
 * pill. Eko reacts to this player's own points.
 */
export function RoundReveal({
  roomCode,
  reveal,
  playerId,
  revealProgress,
  pickNote = null,
  presenter = false,
  speedChoice = false,
}: {
  roomCode: string;
  reveal: RoundRevealPayload;
  playerId: string;
  revealProgress: number;
  /** Shown under "No points": what this player picked, if anything. */
  pickNote?: string | null;
  presenter?: boolean;
  /** Speed choice: the final stretch brings last call. */
  speedChoice?: boolean;
}) {
  const myScore = reveal.roundScores[playerId] ?? 0;
  const scored = myScore > 0;
  const points = useBoostedPoints(myScore, reveal.pointsMultiplier, reveal.comebackPlayerIds.includes(playerId));
  useBoostSound(points, !presenter);
  const heat = useHeat();
  const theme = HEAT_THEME[heat];
  const mood = revealMood(roomCode, reveal.roundIndex, myScore, presenter);
  const eko = <Eko face={mood.face} move={mood.move} onDark />;
  const cover = presenter ? { xs: 120, sm: 220 } : { xs: 104, sm: 180 };
  const label = presenter ? { xs: '1rem', sm: '1.3rem' } : { xs: '0.95rem', sm: '1.1rem' };
  return (
    <Stack spacing={2.5}>
      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: '28px',
          p: { xs: 2.5, sm: 3.5 },
          color: '#fff',
          background: theme.stage,
          boxShadow: [theme.stageRing, '0 30px 60px -30px rgba(14,26,60,0.75)'].filter(Boolean).join(', '),
        }}
      >
        {reveal.trivia && (
          <Box
            sx={{
              mb: 2.5,
              px: 2,
              py: 1.25,
              borderRadius: '18px',
              bgcolor: 'rgba(22,199,154,0.16)',
              border: '1px solid rgba(22,199,154,0.35)',
              animation: `${popIn} 0.5s cubic-bezier(0.16,1,0.3,1)`,
            }}
          >
            <Typography sx={{ ...LABEL_SX, opacity: 0.8, display: 'block', fontSize: label }}>
              {TRIVIA_QUESTIONS[reveal.trivia.kind]}
            </Typography>
            <Typography
              sx={{
                fontFamily: '"Fredoka", sans-serif',
                fontWeight: 700,
                fontSize: presenter ? { xs: '1.8rem', sm: '2.8rem' } : { xs: '1.6rem', sm: '2.2rem' },
                lineHeight: 1.15,
                color: '#9FF0D4',
              }}
            >
              {reveal.trivia.answer}
            </Typography>
          </Box>
        )}
        <Stack direction="row" spacing={2.5} alignItems="center">
          {reveal.albumArtUrl ? (
            <Box
              component="img"
              src={reveal.albumArtUrl}
              alt={`${reveal.correctTitle} album art`}
              sx={{
                width: cover,
                height: cover,
                borderRadius: '20px',
                flexShrink: 0,
                boxShadow: '0 16px 36px -12px rgba(0,0,0,0.6)',
                animation: `${popIn} 0.5s cubic-bezier(0.16,1,0.3,1)`,
              }}
            />
          ) : (
            <Box
              sx={{
                width: cover,
                height: cover,
                borderRadius: '20px',
                flexShrink: 0,
                display: 'grid',
                placeItems: 'center',
                bgcolor: 'rgba(255,255,255,0.12)',
              }}
            >
              <VolumeUpRoundedIcon sx={{ fontSize: 56 }} />
            </Box>
          )}
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography sx={{ ...LABEL_SX, opacity: 0.75, fontSize: label }}>
              The track was
            </Typography>
            <Typography
              variant="h4"
              sx={{
                color: '#fff',
                lineHeight: 1.1,
                mt: 0.5,
                fontSize: presenter ? { xs: '2rem', sm: '3.2rem' } : { xs: '1.7rem', sm: '2.5rem' },
              }}
            >
              {reveal.correctTitle}
            </Typography>
            <Typography
              sx={{
                opacity: 0.9,
                mt: 0.75,
                fontWeight: 600,
                fontSize: presenter ? { xs: '1.3rem', sm: '1.8rem' } : { xs: '1.2rem', sm: '1.5rem' },
              }}
            >
              {reveal.correctArtists.join(', ')}
            </Typography>
            {reveal.addedBy && (
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1.5 }}>
                <PlayerAvatar id={reveal.addedBy.playerId} size={presenter ? 40 : 32} />
                <Typography
                  sx={{ fontWeight: 600, opacity: 0.9, fontSize: presenter ? { xs: '1.1rem', sm: '1.4rem' } : '1.15rem' }}
                  noWrap
                >
                  Added by{' '}
                  {reveal.addedBy.playerId === playerId ? 'you' : reveal.addedBy.displayName}
                </Typography>
              </Stack>
            )}
          </Box>
          {/* Opposite the album art from sm up; on phones it moves down beside the points. */}
          <Box
            sx={{
              display: { xs: 'none', sm: 'block' },
              width: presenter ? 200 : 150,
              flexShrink: 0,
              alignSelf: 'flex-end',
              mb: -1,
            }}
          >
            {eko}
          </Box>
        </Stack>
        <Box sx={{ mt: 2.5 }}>
          <RoundProgressBar
            progress={revealProgress}
            heat={heat}
            size={presenter ? 'large' : 'default'}
          />
        </Box>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="flex-end"
          sx={{ mt: 2.5, display: { xs: 'flex', sm: presenter ? 'none' : 'flex' } }}
        >
          {!presenter && (
            <Box sx={{ minWidth: 0 }}>
              {scored ? (
                // Each bonus clicks the pill down (the key replays the press) and counts it up.
                <Box
                  key={points.step}
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'baseline',
                    gap: 1,
                    px: 2.5,
                    py: 1.25,
                    borderRadius: 999,
                    bgcolor: '#16C79A',
                    color: '#053D2E',
                    boxShadow: '0 6px 0 #0E9E79',
                    fontFamily: '"Fredoka", sans-serif',
                    fontWeight: 600,
                    fontVariantNumeric: 'tabular-nums',
                    animation: points.pressed
                      ? `${pointsPress} 0.5s cubic-bezier(0.3,0.7,0.4,1) both`
                      : `${popIn} 0.5s cubic-bezier(0.16,1,0.3,1) 0.15s both`,
                    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
                  }}
                >
                  <Box component="span" sx={{ fontSize: { xs: '1.4rem', sm: '2.1rem' }, lineHeight: 1.1 }}>
                    +{points.value}
                  </Box>
                  <Box component="span" sx={{ fontSize: { xs: '1.05rem', sm: '1.4rem' } }}>
                    points
                  </Box>
                  {points.tags.map((tag, i) => (
                    <Box
                      key={tag}
                      component="span"
                      sx={{
                        fontSize: { xs: '1rem', sm: '1.25rem' },
                        ...(i === points.tags.length - 1 && points.pressed && {
                          animation: `${tagPop} 0.35s cubic-bezier(0.2,1.5,0.4,1) 0.3s both`,
                        }),
                      }}
                    >
                      {tag}
                    </Box>
                  ))}
                </Box>
              ) : (
                <Box
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    px: 2.5,
                    py: 1.25,
                    borderRadius: 999,
                    bgcolor: 'rgba(255,255,255,0.1)',
                    animation: `${popIn} 0.5s cubic-bezier(0.16,1,0.3,1) 0.15s both`,
                  }}
                >
                  <Typography variant="h6" sx={{ color: '#fff', fontSize: { xs: '1.2rem', sm: '1.8rem' } }}>
                    No points this round
                  </Typography>
                </Box>
              )}
              {pickNote && (
                <Typography sx={{ mt: 1, ml: 0.5, opacity: 0.85, fontWeight: 600, fontSize: '1.2rem' }}>
                  {pickNote}
                </Typography>
              )}
            </Box>
          )}
          <Box sx={{ display: { xs: 'block', sm: 'none' }, width: 84, ml: 'auto', mb: -1 }}>
            {eko}
          </Box>
        </Stack>
      </Box>

      {reveal.finalStretchNext && (
        <FinalStretchBanner
          rounds={reveal.finalStretchNext.rounds}
          firstRound={reveal.roundIndex + 2}
          presenter={presenter}
          lastCall={speedChoice}
        />
      )}

      <Box
        sx={{
          bgcolor: 'background.paper',
          border: '1px solid rgba(20,33,63,0.06)',
          borderRadius: '24px',
          p: { xs: 2, sm: 2.5 },
          boxShadow: panelShadow(heat, 'none'),
        }}
      >
        <Typography
          sx={{ fontFamily: '"Fredoka", sans-serif', fontWeight: 700, fontSize: { xs: '1.3rem', sm: '1.6rem' }, px: 1 }}
        >
          Leaderboard
        </Typography>
        <ScoreList
          entries={reveal.leaderboard}
          myId={playerId}
          compact={reveal.leaderboard.length > COMPACT_ROSTER_AFTER}
          gains={reveal.roundScores}
          climbs={comebackClimbs(reveal.leaderboard, reveal.roundScores, reveal.comebackPlayerIds)}
          large
        />
      </Box>
    </Stack>
  );
}
