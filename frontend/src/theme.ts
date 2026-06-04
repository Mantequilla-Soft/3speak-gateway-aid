import { createTheme, alpha } from '@mui/material/styles';

const CYAN    = '#22d3ee';
const GREEN   = '#10b981';
const AMBER   = '#f59e0b';
const RED     = '#f43f5e';
const BG      = '#060a12';
const SURFACE = '#0c1525';
const RAISED  = '#111e30';
const BORDER  = '#1a2d45';
const TEXT    = '#e2eaf4';
const MUTED   = '#4a6180';

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary:   { main: CYAN,  contrastText: '#000' },
    secondary: { main: GREEN, contrastText: '#000' },
    error:     { main: RED },
    warning:   { main: AMBER },
    success:   { main: GREEN },
    background: { default: BG, paper: SURFACE },
    text: { primary: TEXT, secondary: MUTED },
    divider: BORDER,
  },
  typography: {
    fontFamily: "'Syne', sans-serif",
    h4: { fontWeight: 700, letterSpacing: '-0.02em' },
    h5: { fontWeight: 700, letterSpacing: '-0.01em' },
    h6: { fontWeight: 600 },
    overline: { fontFamily: "'JetBrains Mono', monospace", fontSize: '0.7rem', letterSpacing: '0.12em' },
    caption: { color: MUTED },
  },
  shape: { borderRadius: 8 },
  components: {
    MuiCssBaseline: {
      styleOverrides: { body: { backgroundColor: BG } },
    },

    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: alpha(SURFACE, 0.92),
          backdropFilter: 'blur(12px)',
          borderBottom: `1px solid ${BORDER}`,
          boxShadow: 'none',
        },
      },
    },

    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: '#070d1a',
          borderRight: `1px solid ${BORDER}`,
          backgroundImage: 'none',
        },
      },
    },

    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: SURFACE,
          border: `1px solid ${BORDER}`,
        },
      },
    },

    MuiCard: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: RAISED,
          border: `1px solid ${BORDER}`,
          boxShadow: 'none',
          transition: 'border-color 0.2s',
          '&:hover': { borderColor: alpha(CYAN, 0.35) },
        },
      },
    },

    MuiCardContent: {
      styleOverrides: {
        root: { padding: '20px 24px', '&:last-child': { paddingBottom: 20 } },
      },
    },

    MuiTableContainer: {
      styleOverrides: {
        root: { backgroundColor: SURFACE },
      },
    },

    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-head': {
            backgroundColor: RAISED,
            color: MUTED,
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: '0.68rem',
            fontWeight: 500,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            borderBottom: `1px solid ${BORDER}`,
            paddingTop: 12,
            paddingBottom: 12,
          },
        },
      },
    },

    MuiTableBody: {
      styleOverrides: {
        root: {
          '& .MuiTableRow-root': {
            transition: 'background-color 0.15s',
            '&:hover': { backgroundColor: alpha(CYAN, 0.04) },
            '& .MuiTableCell-root': {
              borderBottom: `1px solid ${alpha(BORDER, 0.6)}`,
              color: TEXT,
              fontSize: '0.82rem',
            },
          },
        },
      },
    },

    MuiChip: {
      styleOverrides: {
        root: {
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: '0.72rem',
          fontWeight: 500,
          height: 24,
          borderRadius: 4,
        },
        colorSuccess: {
          backgroundColor: alpha(GREEN, 0.15),
          color: GREEN,
          border: `1px solid ${alpha(GREEN, 0.3)}`,
        },
        colorError: {
          backgroundColor: alpha(RED, 0.15),
          color: RED,
          border: `1px solid ${alpha(RED, 0.3)}`,
        },
        colorWarning: {
          backgroundColor: alpha(AMBER, 0.15),
          color: AMBER,
          border: `1px solid ${alpha(AMBER, 0.3)}`,
        },
        colorInfo: {
          backgroundColor: alpha(CYAN, 0.15),
          color: CYAN,
          border: `1px solid ${alpha(CYAN, 0.3)}`,
        },
        filled: {
          '&:not([class*="MuiChip-color"])': {
            backgroundColor: alpha(MUTED, 0.15),
            color: MUTED,
            border: `1px solid ${alpha(MUTED, 0.2)}`,
          },
        },
      },
    },

    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontFamily: "'Syne', sans-serif",
          fontWeight: 600,
          letterSpacing: '0.01em',
        },
        outlined: {
          borderColor: BORDER,
          color: MUTED,
          '&:hover': { borderColor: CYAN, color: CYAN, backgroundColor: alpha(CYAN, 0.06) },
        },
        contained: {
          backgroundColor: CYAN,
          color: '#000',
          '&:hover': { backgroundColor: alpha(CYAN, 0.85) },
        },
      },
    },

    MuiToggleButton: {
      styleOverrides: {
        root: {
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: '0.72rem',
          fontWeight: 500,
          color: MUTED,
          borderColor: BORDER,
          textTransform: 'none',
          padding: '4px 14px',
          '&.Mui-selected': {
            color: CYAN,
            backgroundColor: alpha(CYAN, 0.1),
            borderColor: alpha(CYAN, 0.4),
          },
          '&:hover': { backgroundColor: alpha(CYAN, 0.06), color: CYAN },
        },
      },
    },

    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          fontFamily: "'Syne', sans-serif",
          fontSize: '0.82rem',
        },
        standardInfo: {
          backgroundColor: alpha(CYAN, 0.08),
          border: `1px solid ${alpha(CYAN, 0.2)}`,
          color: alpha(CYAN, 0.9),
          '& .MuiAlert-icon': { color: CYAN },
        },
        standardError: {
          backgroundColor: alpha(RED, 0.08),
          border: `1px solid ${alpha(RED, 0.25)}`,
          color: RED,
        },
      },
    },

    MuiLinearProgress: {
      styleOverrides: {
        root: {
          backgroundColor: alpha(CYAN, 0.12),
          borderRadius: 2,
          height: 4,
        },
        bar: { backgroundColor: CYAN, borderRadius: 2 },
      },
    },

    MuiDivider: {
      styleOverrides: {
        root: { borderColor: BORDER },
      },
    },

    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: RAISED,
          border: `1px solid ${BORDER}`,
          fontFamily: "'Syne', sans-serif",
          fontSize: '0.75rem',
          color: TEXT,
        },
        arrow: { color: RAISED },
      },
    },

    MuiIconButton: {
      styleOverrides: {
        root: {
          color: MUTED,
          '&:hover': { color: CYAN, backgroundColor: alpha(CYAN, 0.08) },
        },
      },
    },

    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          margin: '2px 0',
          '&.Mui-selected': {
            backgroundColor: alpha(CYAN, 0.08),
            borderLeft: `3px solid ${CYAN}`,
            '& .MuiListItemIcon-root': { color: CYAN },
            '& .MuiListItemText-primary': { color: CYAN, fontWeight: 600 },
          },
          '&:hover': {
            backgroundColor: alpha(CYAN, 0.05),
          },
        },
      },
    },

    MuiListItemIcon: {
      styleOverrides: {
        root: { color: MUTED, minWidth: 40 },
      },
    },

    MuiListItemText: {
      styleOverrides: {
        primary: { fontFamily: "'Syne', sans-serif", fontSize: '0.875rem', fontWeight: 500, color: MUTED },
      },
    },

    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundColor: RAISED,
          border: `1px solid ${BORDER}`,
        },
      },
    },

    MuiSnackbar: {
      styleOverrides: {
        root: {},
      },
    },
  },
});
