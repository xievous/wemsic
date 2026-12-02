import RocketLaunchRoundedIcon from '@mui/icons-material/RocketLaunchRounded';
import { Box, Typography } from '@mui/material';
import { COMEBACK_BOOST, FINAL_STRETCH_MULTIPLIER } from '@wemsic/shared';
import { popIn } from '../styles/animations';
import { INK } from '../theme';
import { HEAT_THEME, type Heat } from './heatTheme';

/** Amber is the reward colour: double points and the comeback boost. */
const AMBER = '#FFB020';
const BOOST_PERCENT = Math.round((COMEBACK_BOOST - 1) * 100);

type Size = 'default' | 'large';

/** "×2 points" on a final-stretch round. */
export function DoublePointsTag({ size = 'default' }: { size?: Size }) {
  return (
    <Tag size={size} label={`×${FINAL_STRETCH_MULTIPLIER} points`} />
  );
}

/** Final stretch, speed choice: half the room has answered, so the clock was cut. */
export function LastCallTag({ size = 'default' }: { size?: Size }) {
  return <Tag size={size} label="Last call" />;
}

/** This player's right answers get the comeback boost this round. */
export function ComebackTag({ size = 'default', short = false }: { size?: Size; short?: boolean }) {
  return (
    <Tag
      size={size}
      icon
      label={short ? `+${BOOST_PERCENT}%` : `Comeback boost +${BOOST_PERCENT}%`}
    />
  );
}

/** The boost as a small rocket on an avatar, for the tight 20-player grid. */
export function ComebackBadge() {
  return (
    <Box
      aria-label={`Comeback boost +${BOOST_PERCENT}%`}
      role="img"
      sx={{
        position: 'absolute',
        top: -4,
        left: -4,
        width: 26,
        height: 26,
        borderRadius: '50%',
        bgcolor: AMBER,
        color: INK,
        display: 'grid',
        placeItems: 'center',
        border: '2px solid #fff',
        animation: `${popIn} 0.45s cubic-bezier(0.16,1,0.3,1)`,
      }}
    >
      <RocketLaunchRoundedIcon sx={{ fontSize: 15 }} />
    </Box>
  );
}

function Tag({ label, size, icon = false }: { label: string; size: Size; icon?: boolean }) {
  const large = size === 'large';
  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.5,
        flexShrink: 0,
        px: large ? 1.75 : 1.25,
        py: large ? 0.6 : 0.35,
        borderRadius: 999,
        bgcolor: AMBER,
        color: INK,
        fontFamily: '"Fredoka", sans-serif',
        fontWeight: 700,
        fontSize: large ? { xs: '1.1rem', sm: '1.4rem' } : { xs: '0.95rem', sm: '1.05rem' },
        lineHeight: 1.2,
        whiteSpace: 'nowrap',
        animation: `${popIn} 0.45s cubic-bezier(0.16,1,0.3,1)`,
      }}
    >
      {icon && <RocketLaunchRoundedIcon sx={{ fontSize: '1.1em' }} />}
      {label}
    </Box>
  );
}

/**
 * Between rounds, the round before the final stretch: everyone should know
 * it's coming. A red card that previews the heat ahead: the ×2, what it
 * means, and a meter with one step per stretch round, warming to red.
 */
export function FinalStretchBanner({
  rounds,
  firstRound,
  presenter = false,
  lastCall = false,
}: {
  rounds: number;
  /** The first stretch round's number (1-based), for the meter. */
  firstRound: number;
  presenter?: boolean;
  /** Speed choice: warn that the clock speeds up once half the room has answered. */
  lastCall?: boolean;
}) {
  const roundNumbers = Array.from({ length: rounds }, (_, i) => firstRound + i);
  const lastRound = firstRound + rounds - 1;
  return (
    <Box
      role="status"
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        columnGap: presenter ? 4 : 3,
        rowGap: 2,
        borderRadius: '24px',
        px: { xs: 2.5, sm: presenter ? 4 : 3 },
        py: { xs: 2.5, sm: presenter ? 3.5 : 3 },
        color: '#fff',
        background: HEAT_THEME[3].stage,
        boxShadow: '0 0 0 2px rgba(255,59,78,0.6), 0 24px 50px -28px rgba(216,40,63,0.8)',
        animation: `${popIn} 0.5s cubic-bezier(0.16,1,0.3,1) 0.3s both`,
        '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
      }}
    >
      <Typography
        aria-hidden
        sx={{
          fontFamily: '"Fredoka", sans-serif',
          fontWeight: 600,
          lineHeight: 1,
          color: '#FFD27A',
          fontSize: presenter ? { xs: '3.2rem', sm: '4.5rem' } : { xs: '2.6rem', sm: '3.4rem' },
        }}
      >
        ×{FINAL_STRETCH_MULTIPLIER}
      </Typography>
      <Box sx={{ flex: '1 1 260px', minWidth: 0 }}>
        <Typography
          sx={{
            fontFamily: '"Fredoka", sans-serif',
            fontWeight: 600,
            lineHeight: 1.15,
            fontSize: presenter ? { xs: '1.8rem', sm: '2.4rem' } : { xs: '1.5rem', sm: '1.8rem' },
          }}
        >
          Final stretch
        </Typography>
        <Typography sx={{ mt: 0.5, fontWeight: 500, lineHeight: 1.4, fontSize: presenter ? { xs: '1.15rem', sm: '1.45rem' } : { xs: '1.05rem', sm: '1.2rem' } }}>
          {rounds === 1 ? 'The last round scores double.' : `Rounds ${firstRound} to ${lastRound} score double.`}
        </Typography>
        {lastCall && (
          <Typography sx={{ mt: 0.25, opacity: 0.8, lineHeight: 1.4, fontSize: presenter ? { xs: '1.05rem', sm: '1.3rem' } : { xs: '0.95rem', sm: '1.05rem' } }}>
            Once half of you have answered, the clock speeds up.
          </Typography>
        )}
      </Box>
      <Box aria-hidden sx={{ display: 'flex', gap: 1 }}>
        {roundNumbers.map((n) => {
          const heat = Math.max(1, 3 - (lastRound - n)) as Heat;
          return (
            <Box key={n} sx={{ textAlign: 'center' }}>
              <Box
                sx={{
                  width: presenter ? 56 : 44,
                  height: presenter ? 14 : 10,
                  borderRadius: 999,
                  background: HEAT_THEME[heat].bar,
                }}
              />
              <Typography
                sx={{
                  mt: 0.75,
                  fontFamily: '"Fredoka", sans-serif',
                  fontWeight: 600,
                  fontSize: presenter ? '1.15rem' : '1rem',
                  opacity: 0.85,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {n}
              </Typography>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}

/** Why this round's points were bigger, under the "+points" pill. */
export function bonusNote(multiplier: number, boosted: boolean): string | null {
  const parts = [
    multiplier > 1 ? `×${multiplier} final stretch` : null,
    boosted ? `+${BOOST_PERCENT}% comeback boost` : null,
  ].filter(Boolean);
  return parts.length ? `Includes ${parts.join(' and ')}` : null;
}
