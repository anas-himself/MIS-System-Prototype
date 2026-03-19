import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#00BFA6', light: '#33CCB8', dark: '#008574', contrastText: '#fff' },
    secondary: { main: '#7C4DFF', light: '#A47DFF', dark: '#5635B2' },
    background: { default: '#0A0E1A', paper: '#111827' },
    success: { main: '#10B981' },
    warning: { main: '#F59E0B' },
    error: { main: '#EF4444' },
    info: { main: '#3B82F6' },
    text: { primary: '#F1F5F9', secondary: '#94A3B8' },
    divider: 'rgba(148, 163, 184, 0.12)',
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h4: { fontWeight: 700, letterSpacing: '-0.02em' },
    h5: { fontWeight: 600, letterSpacing: '-0.01em' },
    h6: { fontWeight: 600 },
    subtitle1: { fontWeight: 500 },
    body2: { color: '#94A3B8' },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          background: 'linear-gradient(145deg, rgba(17,24,39,0.9) 0%, rgba(17,24,39,0.7) 100%)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(148,163,184,0.08)',
          transition: 'all 0.3s ease',
          '&:hover': { border: '1px solid rgba(0,191,166,0.2)', transform: 'translateY(-2px)' },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: { textTransform: 'none', fontWeight: 600, borderRadius: 8, padding: '8px 20px' },
        contained: {
          background: 'linear-gradient(135deg, #00BFA6 0%, #00897B 100%)',
          boxShadow: '0 4px 14px rgba(0,191,166,0.3)',
          '&:hover': { background: 'linear-gradient(135deg, #00D4B8 0%, #00A58F 100%)', boxShadow: '0 6px 20px rgba(0,191,166,0.4)' },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: { '& .MuiOutlinedInput-root': { borderRadius: 8, '& fieldset': { borderColor: 'rgba(148,163,184,0.2)' } } },
      },
    },
    MuiChip: {
      styleOverrides: { root: { borderRadius: 6, fontWeight: 500 } },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: 'rgba(148,163,184,0.08)' },
        head: { fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.05em' },
      },
    },
  },
});

export default theme;
