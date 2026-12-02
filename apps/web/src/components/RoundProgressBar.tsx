import { Box } from '@mui/material';

/** The bar's fill per final-stretch heat (1 to 3): amber, orange, then fire. */
const HEAT_FILL = ['', '#FFB020', '#FF7849', 'linear-gradient(90deg, #FF3B4E, #FF7849 60%, #FFD23F)'];

export function RoundProgressBar({
  progress,
  low = false,
  size = 'default',
  heat = 0,
}: {
  progress: number;
  low?: boolean;
  size?: 'default' | 'large';
  /** Final-stretch heat, 0 to 3. */
  heat?: number;
}) {
  const height = size === 'large' ? 20 : 14;
  const fill = heat > 0
    ? HEAT_FILL[heat]
    : low
      ? 'linear-gradient(90deg, #FF7849, #FFB020)'
      : 'linear-gradient(90deg, #16C79A, #2DB7FF)';

  return (
    <Box
      sx={{
        height,
        borderRadius: 999,
        bgcolor: 'rgba(255,255,255,0.18)',
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          height: '100%',
          width: `${progress}%`,
          borderRadius: 999,
          background: fill,
          transition: 'width 100ms linear',
        }}
      />
    </Box>
  );
}
