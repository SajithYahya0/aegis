import { createContext, useContext, useMemo, type ReactElement, type ReactNode } from 'react';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider, createTheme, type PaletteMode, type Theme } from '@mui/material/styles';
import { useLocalStorage } from './hooks';

export type ThemeMode = 'light' | 'dark';

const THEME_KEY = 'aegis.theme';
const FONT_SANS =
  "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

export function createAegisTheme(mode: PaletteMode): Theme {
  const dark = mode === 'dark';

  return createTheme({
    palette: {
      mode,
      primary: {
        main: dark ? '#6aa5f0' : '#1f4f8f',
        light: dark ? '#1b2c44' : '#e7eefa',
        dark: dark ? '#8dbcf7' : '#1a4177',
      },
      background: {
        default: dark ? '#12151a' : '#f4f5f7',
        paper: dark ? '#1a1e25' : '#ffffff',
      },
      text: {
        primary: dark ? '#e6e9ee' : '#16191d',
        secondary: dark ? '#a3acba' : '#5b626d',
      },
      divider: dark ? '#2f3640' : '#d8dce2',
    },
    typography: {
      fontFamily: FONT_SANS,
      h1: { fontSize: '24px', fontWeight: 600, letterSpacing: '-0.01em', lineHeight: 1.25 },
      h2: { fontSize: '18px', fontWeight: 600, lineHeight: 1.3 },
      body1: { fontSize: '13px', lineHeight: 1.45 },
      body2: { fontSize: '12px', lineHeight: 1.45 },
      button: { textTransform: 'none', fontWeight: 600 },
    },
    shape: { borderRadius: 6 },
    components: {
      MuiButton: { defaultProps: { disableElevation: true } },
      MuiCard: { defaultProps: { variant: 'outlined' } },
      MuiTextField: { defaultProps: { size: 'small' } },
    },
  });
}

interface ThemeModeValue {
  mode: ThemeMode;
  toggleMode: () => void;
}

const ThemeModeContext = createContext<ThemeModeValue | null>(null);

export function useThemeMode(): ThemeModeValue {
  const value = useContext(ThemeModeContext);
  if (!value) throw new Error('useThemeMode must be used inside <ThemeModeProvider>.');
  return value;
}

export function ThemeModeProvider({ children }: { children: ReactNode }): ReactElement {
  const [stored, setMode] = useLocalStorage<ThemeMode>(THEME_KEY, 'light');

  const mode: ThemeMode = stored === 'dark' ? 'dark' : 'light';
  const theme = useMemo(() => createAegisTheme(mode), [mode]);
  const value = useMemo(
    () => ({ mode, toggleMode: () => setMode(mode === 'dark' ? 'light' : 'dark') }),
    [mode, setMode],
  );

  return (
    <ThemeModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline enableColorScheme />
        {children}
      </ThemeProvider>
    </ThemeModeContext.Provider>
  );
}
