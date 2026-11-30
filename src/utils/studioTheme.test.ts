import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_STUDIO_THEME,
  applyStudioThemeToDocument,
  getThemeMetaColor,
  isValidStudioTheme,
  resolveInitialTheme,
  toggleStudioTheme,
} from './studioTheme';

test('isValidStudioTheme accepts light and dark only', () => {
  assert.equal(isValidStudioTheme('light'), true);
  assert.equal(isValidStudioTheme('dark'), true);
  assert.equal(isValidStudioTheme('sepia'), false);
  assert.equal(isValidStudioTheme(null), false);
});

test('resolveInitialTheme respects saved value and falls back cleanly', () => {
  assert.equal(resolveInitialTheme('dark'), 'dark');
  assert.equal(resolveInitialTheme('light'), 'light');
  assert.equal(resolveInitialTheme('invalid'), DEFAULT_STUDIO_THEME);
  assert.equal(resolveInitialTheme(null), DEFAULT_STUDIO_THEME);
});

test('toggleStudioTheme switches between light and dark', () => {
  assert.equal(toggleStudioTheme('light'), 'dark');
  assert.equal(toggleStudioTheme('dark'), 'light');
});

test('getThemeMetaColor returns light warm cream and dark charcoal hex', () => {
  assert.equal(getThemeMetaColor('light'), '#FFF9F4');
  assert.equal(getThemeMetaColor('dark'), '#0E1015');
});

test('applyStudioThemeToDocument syncs html.dark class, data-theme, and meta theme-color', () => {
  const classes = new Set<string>();
  const attrs: Record<string, string> = {};
  let metaColor = '';
  const fakeDoc = {
    documentElement: {
      classList: {
        add: (c: string) => classes.add(c),
        remove: (c: string) => classes.delete(c),
      },
      setAttribute: (k: string, v: string) => {
        attrs[k] = v;
      },
      style: { colorScheme: '' },
    },
    querySelector: (selector: string) =>
      selector === 'meta[name="theme-color"]'
        ? {
            setAttribute: (_k: string, v: string) => {
              metaColor = v;
            },
          }
        : null,
  } as unknown as Document;

  applyStudioThemeToDocument('dark', fakeDoc);
  assert.equal(classes.has('dark'), true);
  assert.equal(attrs['data-theme'], 'dark');
  assert.equal(metaColor, '#0E1015');

  applyStudioThemeToDocument('light', fakeDoc);
  assert.equal(classes.has('dark'), false);
  assert.equal(attrs['data-theme'], 'light');
  assert.equal(metaColor, '#FFF9F4');
});
