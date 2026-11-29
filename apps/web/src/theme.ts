import { createTheme } from '@mui/material/styles';

const display = '"Fredoka", "Outfit", system-ui, sans-serif';
const body = '"Outfit", system-ui, sans-serif';

// Deep navy "ink" used for high-contrast text and the dark stage panels.
export const INK = '#14213F';

/**
 * The answer tile colours, option 0..3 in turn: four clearly different hues
 * so a room can call out "the red one!" and colour-blind players can still
 * tell them apart. In the 2x2 grid red (top right) and green (bottom left)
 * sit diagonally, never side by side, and each tile also has its own shape.
 * The last two are only for rounds with more than four options.
 */
export const TILE_COLORS = [
  { bg: '#3A6BFF', shadow: '#2348C9', text: '#FFFFFF' }, // blue
  { bg: '#F2415F', shadow: '#C42242', text: '#FFFFFF' }, // red
  { bg: '#16C79A', shadow: '#0E9E79', text: '#053D2E' }, // green
  { bg: '#FFB020', shadow: '#D98E00', text: '#14213F' }, // amber
  { bg: '#2DB7FF', shadow: '#1488C9', text: '#04303A' }, // sky
  { bg: '#6C5CE7', shadow: '#4F3FCB', text: '#FFFFFF' }, // indigo
] as const;

/**
 * Avatar colours, in AvatarLook.color order (AVATAR_COLOR_COUNT in shared):
 * nine clearly different hues. `text` is what reads on top of each one.
 */
export const AVATAR_COLORS = [
  { bg: '#3A6BFF', text: '#FFFFFF' }, // blue
  { bg: '#FF5C9E', text: '#FFFFFF' }, // pink
  { bg: '#16C79A', text: INK }, // mint
  { bg: '#FFB020', text: INK }, // amber
  { bg: '#7C4DFF', text: '#FFFFFF' }, // violet
  { bg: '#00BFD8', text: INK }, // cyan
  { bg: '#FF7A45', text: INK }, // orange
  { bg: INK, text: '#FFFFFF' }, // ink
  { bg: '#E5383B', text: '#FFFFFF' }, // red
] as const;

/** A stable colour for anything without an assigned one (cover tiles, players who have left). */
export function colorForId(id: string): string {
  let h = 0;
  for (let i = 0; i < id.length; i += 1) {
    h = (h * 31 + id.charCodeAt(i)) >>> 0;
  }
  return AVATAR_COLORS[h % AVATAR_COLORS.length].bg;
}

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#3A6BFF', contrastText: '#FFFFFF' },
    secondary: { main: '#00BFD8', contrastText: '#04303A' },
    success: { main: '#16C79A', contrastText: '#053D2E' },
    warning: { main: '#FFB020' },
    info: { main: '#2DB7FF' },
    error: { main: '#FF5470' },
    background: {
      default: '#F3F8FF',
      paper: '#FFFFFF',
    },
    text: {
      primary: INK,
      secondary: '#5B6B8C',
    },
    divider: 'rgba(20,33,63,0.08)',
  },
  typography: {
    fontFamily: body,
    h1: { fontFamily: display, fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.02 },
    h2: { fontFamily: display, fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.05 },
    h3: { fontFamily: display, fontWeight: 600, letterSpacing: '-0.01em', lineHeight: 1.1 },
    h4: { fontFamily: display, fontWeight: 600, lineHeight: 1.15 },
    h5: { fontFamily: display, fontWeight: 600 },
    h6: { fontFamily: display, fontWeight: 600 },
    overline: { fontWeight: 700, letterSpacing: '0.14em' },
    button: { textTransform: 'none', fontWeight: 600, fontFamily: body },
  },
  shape: { borderRadius: 18 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: '#F3F8FF',
        },
        '*::selection': {
          background: 'rgba(58,107,255,0.18)',
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 14,
          padding: '11px 26px',
          fontSize: '1rem',
          transition: 'transform 140ms cubic-bezier(0.16,1,0.3,1), box-shadow 140ms ease, background-color 140ms ease',
          '&:active': { transform: 'translateY(1px) scale(0.99)' },
        },
        sizeLarge: { padding: '15px 32px', fontSize: '1.05rem' },
        contained: {
          boxShadow: '0 10px 22px -10px rgba(58,107,255,0.6)',
          '&:hover': { boxShadow: '0 16px 30px -10px rgba(58,107,255,0.7)', transform: 'translateY(-2px)' },
        },
        containedSecondary: {
          boxShadow: '0 10px 22px -10px rgba(0,191,216,0.55)',
          '&:hover': { boxShadow: '0 16px 30px -10px rgba(0,191,216,0.6)', transform: 'translateY(-2px)' },
        },
        outlined: {
          borderWidth: 2,
          '&:hover': { borderWidth: 2, transform: 'translateY(-2px)' },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          borderRadius: 24,
          border: '1px solid rgba(20,33,63,0.06)',
          boxShadow: '0 18px 40px -24px rgba(20,33,63,0.28)',
        },
      },
    },
    MuiPaper: {
      styleOverrides: { root: { backgroundImage: 'none' } },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          backgroundColor: '#FFFFFF',
          '& fieldset': { borderColor: 'rgba(20,33,63,0.14)', borderWidth: 2 },
          '&:hover fieldset': { borderColor: 'rgba(58,107,255,0.5)' },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600, borderRadius: 999 },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: { borderRadius: 999, backgroundColor: 'rgba(20,33,63,0.08)' },
        bar: { borderRadius: 999 },
      },
    },
    MuiAlert: {
      styleOverrides: { root: { borderRadius: 16, fontWeight: 500 } },
    },
  },
});
