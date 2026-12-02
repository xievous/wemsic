import RocketLaunchRoundedIcon from '@mui/icons-material/RocketLaunchRounded';
import { Box, Typography } from '@mui/material';
import { COMEBACK_BOOST, FINAL_STRETCH_MULTIPLIER } from '@wemsic/shared';
import { popIn } from '../styles/animations';
import { INK } from '../theme';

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

/** Between rounds, the round before the final stretch: everyone should know it's coming. */
export function FinalStretchBanner({
  rounds,
  presenter = false,
  lastCall = false,
}: {
  rounds: number;
  presenter?: boolean;
  /** Speed choice: warn that the clock speeds up once half the room has answered. */
  lastCall?: boolean;
}) {
  return (
    <Box
      role="status"
      sx={{
        borderRadius: '24px',
        px: { xs: 2.5, sm: 3.5 },
        py: { xs: 2, sm: presenter ? 3 : 2.5 },
        bgcolor: AMBER,
        color: INK,
        boxShadow: '0 6px 0 #D98E00',
        animation: `${popIn} 0.5s cubic-bezier(0.16,1,0.3,1) 0.3s both`,
      }}
    >
      <Typography
        sx={{
          fontFamily: '"Fredoka", sans-serif',
          fontWeight: 700,
          lineHeight: 1.1,
          fontSize: presenter ? { xs: '2rem', sm: '3rem' } : { xs: '1.6rem', sm: '2.1rem' },
        }}
      >
        Final stretch!
      </Typography>
      <Typography
        sx={{ fontWeight: 600, mt: 0.5, fontSize: presenter ? { xs: '1.2rem', sm: '1.6rem' } : { xs: '1.05rem', sm: '1.25rem' } }}
      >
        {rounds === 1 ? 'The last round is worth double points.' : `The last ${rounds} rounds are worth double points.`}
        {lastCall && ' Once half of you have answered, the clock speeds up.'}
      </Typography>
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
