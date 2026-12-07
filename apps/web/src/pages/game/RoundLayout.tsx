import { Box } from '@mui/material';
import type { ReactNode } from 'react';

/** Phone height a fitted round fills: the screen minus the page's top and bottom padding. */
export const PHONE_FIT_HEIGHT = 'calc(100dvh - 32px)';

/**
 * A round's page: the game, with the players right beside it (below it on phones).
 * With `fitPhone`, a phone gets exactly one screen: the game grows to fill it
 * and the players sit at the bottom, so nothing scrolls.
 */
export function RoundLayout({
  game,
  players,
  presenter = false,
  fitPhone = false,
}: {
  game: ReactNode;
  players: ReactNode;
  presenter?: boolean;
  fitPhone?: boolean;
}) {
  const sideWidth = presenter ? 380 : 300;
  return (
    <Box
      sx={{
        display: { xs: fitPhone ? 'flex' : 'grid', sm: 'grid' },
        flexDirection: 'column',
        alignItems: { xs: fitPhone ? 'stretch' : 'start', sm: 'start' },
        gap: { xs: fitPhone ? 1.5 : 3, md: presenter ? 5 : 4 },
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: `minmax(0, 1fr) ${sideWidth}px` },
        ...(fitPhone && { height: { xs: PHONE_FIT_HEIGHT, sm: 'auto' } }),
      }}
    >
      <Box
        sx={{
          minWidth: 0,
          ...(fitPhone && {
            flex: { xs: 1 },
            minHeight: 0,
            display: { xs: 'flex', sm: 'block' },
            flexDirection: 'column',
          }),
        }}
      >
        {game}
      </Box>
      <Box sx={{ minWidth: 0, flexShrink: 0 }}>{players}</Box>
    </Box>
  );
}
