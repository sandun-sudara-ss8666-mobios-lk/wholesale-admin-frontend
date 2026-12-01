import { createTheme } from '@mui/material/styles';

export const components = (theme) => ({
  MuiButton: {
    styleOverrides: {
      root: {
        borderRadius: 8,
        textTransform: 'none',
        fontWeight: 600,
      },
      contained: {
        boxShadow: 'none',
        '&:hover': {
          boxShadow: 'none',
        },
      },
    },
  },
  MuiAppBar: {
    styleOverrides: {
      root: {
        backgroundColor: theme.palette.custom.topbar.background,
        color: theme.palette.custom.topbar.textColor,
        boxShadow: theme.palette.mode === 'light'
          ? '0 1px 3px 0 rgb(0 0 0 / 0.1)' 
          : '0 1px 3px 0 rgb(0 0 0 / 0.5)',
      },
    },
  },
  MuiDrawer: {
    styleOverrides: {
      paper: {
        backgroundColor: theme.palette.custom.sidebar.background,
        color: theme.palette.custom.sidebar.textColor,
        borderRight: `1px solid ${theme.palette.custom.card.borderColor}`,
      },
    },
  },
  MuiListItemButton: {
    styleOverrides: {
      root: {
        borderRadius: 8,
        margin: '4px 8px',
        '&.Mui-selected': {
          backgroundColor: theme.palette.custom.sidebar.activeBg,
          '&:hover': {
            backgroundColor: theme.palette.custom.sidebar.activeBg,
          },
        },
        '&:hover': {
          backgroundColor: theme.palette.custom.sidebar.hoverBg,
        },
      },
    },
  },
  MuiListItemIcon: {
    styleOverrides: {
      root: {
        color: theme.palette.custom.sidebar.iconColor,
      },
    },
  },
  MuiCard: {
    styleOverrides: {
      root: {
        borderRadius: 12,
        boxShadow: theme.palette.mode === 'light'
          ? '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)'
          : '0 1px 3px 0 rgb(0 0 0 / 0.5)',
      },
    },
  },
});

// Example of using `components` in a theme
const theme = createTheme({
  components: components,
  palette: {
    custom: {
      topbar: {
        background: '#ffffff',
        textColor: '#000000',
      },
      sidebar: {
        background: '#2c3e50',
        textColor: '#ecf0f1',
        activeBg: '#34495e',
        hoverBg: '#2c3e50',
        iconColor: '#ecf0f1',
      },
      card: {
        borderColor: '#bdc3c7',
      },
    },
  },
});

export default theme;
