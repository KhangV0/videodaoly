export type StudioThemeMode = 'light' | 'dark';

export const STUDIO_THEME_STORAGE_KEY = 'daoly_studio_theme_v1';
export const DEFAULT_STUDIO_THEME: StudioThemeMode = 'light';

export function isValidStudioTheme(value: unknown): value is StudioThemeMode {
  return value === 'light' || value === 'dark';
}

export function resolveInitialTheme(
  storedValue: string | null | undefined,
  defaultTheme: StudioThemeMode = DEFAULT_STUDIO_THEME
): StudioThemeMode {
  if (isValidStudioTheme(storedValue)) {
    return storedValue;
  }
  return defaultTheme;
}

export function toggleStudioTheme(current: StudioThemeMode): StudioThemeMode {
  return current === 'dark' ? 'light' : 'dark';
}

export function getThemeMetaColor(theme: StudioThemeMode): string {
  return theme === 'dark' ? '#0E1015' : '#FFF9F4';
}

export function applyStudioThemeToDocument(
  theme: StudioThemeMode,
  doc: Document | undefined = typeof document !== 'undefined' ? document : undefined
): void {
  if (!doc) return;
  const root = doc.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  root.setAttribute('data-theme', theme);
  root.style.colorScheme = theme;

  const metaTheme = doc.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', getThemeMetaColor(theme));
  }
}
