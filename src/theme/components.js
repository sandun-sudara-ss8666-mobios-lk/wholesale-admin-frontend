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
  MuiTabs: {
    defaultProps: {
      // Scrollable tabs only show scroll buttons when the tabs overflow (i.e. on small screens).
      variant: 'scrollable',
      scrollButtons: 'auto',
      allowScrollButtonsMobile: true,
    },
  },
  MuiTableContainer: {
    styleOverrides: {
      root: {
        maxWidth: '100%',
        overflowX: 'auto',
        WebkitOverflowScrolling: 'touch',
      },
    },
  },
  MuiDialog: {
    styleOverrides: {
      paper: {
        [theme.breakpoints.down('sm')]: {
          margin: 12,
          width: 'calc(100% - 24px)',
          maxWidth: 'calc(100% - 24px)',
          maxHeight: 'calc(100% - 24px)',
        },
      },
      paperFullScreen: {
        [theme.breakpoints.down('sm')]: {
          margin: 0,
          width: '100%',
          maxWidth: '100%',
          maxHeight: '100%',
        },
      },
    },
  },
  MuiDialogActions: {
    styleOverrides: {
      root: {
        [theme.breakpoints.down('sm')]: {
          flexWrap: 'wrap',
          gap: 8,
        },
      },
    },
  },
  MuiDialogContent: {
    styleOverrides: {
      root: {
        [theme.breakpoints.down('sm')]: {
          paddingLeft: 16,
          paddingRight: 16,
        },
      },
    },
  },
  MuiPopover: {
    styleOverrides: {
      paper: {
        maxWidth: 'calc(100% - 16px)',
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
