import { createTheme } from '@mui/material/styles';

export const PLUM = '#340029';
export const PAPER = '#CECDC8';

const theme = createTheme({
  palette: {
    primary: { main: PLUM },
    background: { default: PAPER, paper: PAPER },
    text: { primary: '#1c1b1a' },
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: '"Roboto", "Helvetica Neue", Arial, sans-serif',
    // Texte du récit : empattement, taille confortable sur téléphone.
    story: {
      fontFamily: 'Georgia, "Times New Roman", serif',
      fontSize: '1.125rem',
      lineHeight: 1.65,
    },
  },
  components: {
    MuiButtonBase: { defaultProps: { disableRipple: false } },
    MuiButton: {
      styleOverrides: { root: { minHeight: 48, textTransform: 'none' } },
    },
  },
});

export default theme;
