import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded';
import { Box, Stack, Typography } from '@mui/material';
import { keyframes } from '@mui/system';
import { PlayerAvatar } from './PlayerAvatar';
import { shortBoard, type Ranked } from './shortBoard';

interface ScoreEntry {
  playerId: string;
  displayName: string;
  score: number;
}

/** Rows are one step apart: their own height plus the list's 8px gap. */
const climb = (places: number) => keyframes`
  from { transform: translateY(calc(${places} * (100% + 8px))); }
  to { transform: none; }
`;
const chipPop = keyframes`
  from { transform: scale(0.4); opacity: 0; }
  to { transform: none; opacity: 1; }
`;
const EASE_OUT_BACK = 'cubic-bezier(0.2, 1.3, 0.4, 1)';

/** A dotted rule with a few words in the middle: "your place", "and 14 more". */
function Gap({ label, large = false }: { label: string; large?: boolean }) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={1}
      sx={{
        px: 1,
        color: 'text.secondary',
        fontWeight: 600,
        fontSize: large ? '1.1rem' : '0.9rem',
        '&::before, &::after': { content: '""', flex: 1, borderTop: '2px dotted rgba(20,33,63,0.12)' },
      }}
    >
      <span>{label}</span>
    </Stack>
  );
}

/**
 * Scores in order, one row each. With `compact` (a big room) it shows the
 * top five, your own place and how many more, unless `showAll`. `large` sizes
 * it to read across a room, and `gains` adds the points each player just won.
 * `climbs` marks comeback-boosted players who moved up: their row rises from
 * its old place and gets an amber "Comeback" chip.
 */
export function ScoreList({
  entries,
  myId,
  compact,
  showAll = false,
  firstPosition = 1,
  show = 5,
  large = false,
  gains,
  climbs,
}: {
  entries: ScoreEntry[];
  myId: string | null | undefined;
  compact: boolean;
  showAll?: boolean;
  firstPosition?: number;
  show?: number;
  large?: boolean;
  /** Points won this round, by player id. */
  gains?: Record<string, number>;
  /** Comeback boost: places climbed this round, by player id. */
  climbs?: Record<string, number>;
}) {
  const board = shortBoard(entries, myId, { compact: compact && !showAll, show, firstPosition });

  const row = ({ entry, position }: Ranked<ScoreEntry>) => {
    const isMe = entry.playerId === myId;
    const gain = gains?.[entry.playerId] ?? 0;
    const text = large ? { xs: '1.1rem', sm: '1.3rem' } : undefined;
    const climbed = climbs?.[entry.playerId] ?? 0;
    const meRing = large && isMe ? 'inset 0 0 0 3px #3A6BFF' : null;
    return (
      <Stack
        key={entry.playerId}
        direction="row"
        spacing={1.5}
        alignItems="center"
        sx={{
          p: 1,
          borderRadius: '16px',
          bgcolor: climbed ? '#FFB020' : isMe ? 'rgba(58,107,255,0.08)' : 'transparent',
          boxShadow: [meRing, climbed ? '0 4px 0 #D98E00' : null].filter(Boolean).join(', ') || 'none',
          ...(climbed > 0 && {
            position: 'relative',
            zIndex: 1,
            animation: `${climb(climbed)} 0.7s ${EASE_OUT_BACK} 0.3s both`,
            '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
          }),
        }}
      >
        <Typography
          sx={{
            width: large ? 36 : 28,
            textAlign: 'center',
            fontWeight: 700,
            fontSize: text,
            color: climbed ? 'text.primary' : position === 1 ? 'warning.main' : 'text.secondary',
            fontFamily: '"Fredoka", sans-serif',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {position}
        </Typography>
        <PlayerAvatar id={entry.playerId} size={large ? 48 : 36} />
        <Typography fontWeight={700} sx={{ flex: 1, fontSize: text }} noWrap>
          {entry.displayName}
          {isMe && <Box component="span" sx={{ color: 'primary.main' }}> · you</Box>}
        </Typography>
        {climbed > 0 && (
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.5,
              px: 1.25,
              py: 0.25,
              borderRadius: 999,
              bgcolor: 'text.primary',
              color: '#FFB020',
              fontFamily: '"Fredoka", sans-serif',
              fontWeight: 600,
              fontSize: large ? { xs: '0.95rem', sm: '1.1rem' } : '0.85rem',
              flexShrink: 0,
              animation: `${chipPop} 0.4s ${EASE_OUT_BACK} 0.9s both`,
              '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
            }}
          >
            <ArrowUpwardRoundedIcon sx={{ fontSize: '1.1em' }} />
            Comeback
          </Box>
        )}
        {gain > 0 && (
          <Box
            sx={{
              px: 1.25,
              py: 0.25,
              borderRadius: 999,
              bgcolor: climbed ? 'rgba(20,33,63,0.12)' : 'rgba(22,199,154,0.16)',
              color: climbed ? 'text.primary' : '#0B7A5C',
              fontWeight: 700,
              fontSize: large ? { xs: '0.95rem', sm: '1.1rem' } : '0.85rem',
              fontVariantNumeric: 'tabular-nums',
              flexShrink: 0,
            }}
          >
            +{gain}
          </Box>
        )}
        <Typography
          fontWeight={700}
          sx={{ fontSize: text, fontVariantNumeric: 'tabular-nums', minWidth: large ? 64 : 0, textAlign: 'right' }}
        >
          {entry.score}
        </Typography>
      </Stack>
    );
  };

  return (
    <Stack spacing={1} sx={{ mt: 1 }}>
      {board.top.map(row)}
      {board.mine && (
        <>
          <Gap label="your place" large={large} />
          {row(board.mine)}
        </>
      )}
      {board.more > 0 && <Gap label={`and ${board.more} more`} large={large} />}
    </Stack>
  );
}
