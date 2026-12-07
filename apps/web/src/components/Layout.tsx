import { Box, Container, Stack } from '@mui/material';
import { keyframes } from '@mui/system';
import { Link as RouterLink } from 'react-router-dom';
import type { ReactNode } from 'react';
import { BouncingBars } from './BouncingBars';
import { HEAT_THEME, type Heat } from './heatTheme';

const drift = keyframes`
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
  50% { transform: translate3d(4%, -3%, 0) scale(1.12); }
`;

function Blob({
  color,
  size,
  top,
  left,
  right,
  bottom,
  delay,
}: {
  color: string;
  size: number;
  top?: string | number;
  left?: string | number;
  right?: string | number;
  bottom?: string | number;
  delay: number;
}) {
  return (
    <Box
      aria-hidden
      sx={{
        position: 'absolute',
        top,
        left,
        right,
        bottom,
        width: size,
        height: size,
        borderRadius: '50%',
        background: color,
        filter: 'blur(80px)',
        opacity: 0.5,
        animation: `${drift} 18s ease-in-out infinite`,
        animationDelay: `${delay}s`,
        '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
      }}
    />
  );
}

function Wordmark() {
  return (
    <Stack
      component={RouterLink}
      to="/"
      direction="row"
      spacing={1}
      alignItems="center"
      sx={{ textDecoration: 'none', mb: { xs: 3, sm: 4 }, width: 'fit-content' }}
    >
      <Stack
        direction="row"
        spacing={0.4}
        alignItems="flex-end"
        sx={{ height: 24 }}
        aria-hidden
      >
        <BouncingBars variant="wordmark" />
      </Stack>
      <Box
        component="span"
        sx={{
          fontFamily: '"Fredoka", sans-serif',
          fontWeight: 700,
          fontSize: '1.6rem',
          letterSpacing: '-0.02em',
          color: 'text.primary',
        }}
      >
        wemsic
      </Box>
    </Stack>
  );
}

export function Layout({
  children,
  maxWidth = 'sm',
  hideWordmark = false,
  phoneRound = false,
  heat = 0,
}: {
  children: ReactNode;
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  hideWordmark?: boolean;
  /** A round on a phone: no wordmark and less padding, so the round gets the whole screen. */
  phoneRound?: boolean;
  /** Final-stretch heat: the page warms from blue to red. */
  heat?: Heat;
}) {
  const theme = HEAT_THEME[heat];
  return (
    <Box
      sx={{
        position: 'relative',
        minHeight: '100dvh',
        // clip, not hidden: hidden makes this a scroll container, which stops
        // position: sticky children (the lobby Start button) from sticking.
        overflowX: 'clip',
        background: theme.page,
      }}
    >
      <Box
        aria-hidden
        sx={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          pointerEvents: 'none',
        }}
      >
        <Blob color={theme.blobs[0]} size={420} top="-8%" left="-6%" delay={0} />
        <Blob color={theme.blobs[1]} size={360} top="20%" right="-10%" delay={4} />
        <Blob color={theme.blobs[2]} size={340} bottom="-12%" left="10%" delay={8} />
      </Box>

      <Container
        maxWidth={maxWidth}
        sx={{ position: 'relative', zIndex: 1, py: { xs: phoneRound ? 2 : 3, sm: 5 } }}
      >
        {!hideWordmark && (
          <Box sx={{ display: phoneRound ? { xs: 'none', sm: 'block' } : 'block' }}>
            <Wordmark />
          </Box>
        )}
        {children}
      </Container>
    </Box>
  );
}
