import test from 'node:test';
import assert from 'node:assert/strict';
import type { ViralSettings } from '../types/studio';
import {
  STUDIO_FONT_CATALOG,
  collectActiveFontLoadSpecs,
  getFontDefinition,
  getGroupedFontCatalog,
  getSlotSamplePreview,
  isValidVideoFontKey,
  resolveElementFontSpec,
} from './studioFonts';

const SAMPLE_SETTINGS: Pick<
  ViralSettings,
  | 'subtitlePreset'
  | 'hookStyle'
  | 'subtitleFont'
  | 'englishFont'
  | 'hookFont'
  | 'authorFont'
  | 'chromeFont'
> = {
  subtitlePreset: 'gold-serif',
  hookStyle: 'capcut-dark-gold',
  subtitleFont: 'auto',
  englishFont: 'auto',
  hookFont: 'auto',
  authorFont: 'auto',
  chromeFont: 'auto',
};

test('STUDIO_FONT_CATALOG covers Sans, Serif, and Handwriting/Mono fonts with valid keys', () => {
  assert.ok(STUDIO_FONT_CATALOG.length >= 18);
  const grouped = getGroupedFontCatalog();
  assert.equal(grouped.length, 3);
  for (const group of grouped) {
    assert.ok(group.fonts.length >= 4, `Expected >=4 fonts in ${group.category}`);
  }

  assert.equal(isValidVideoFontKey('auto'), true);
  assert.equal(isValidVideoFontKey('be-vietnam-pro'), true);
  assert.equal(isValidVideoFontKey('playfair-display'), true);
  assert.equal(isValidVideoFontKey('dancing-script'), true);
  assert.equal(isValidVideoFontKey('non-existent-font'), false);
  assert.equal(getFontDefinition('auto'), null);
  assert.ok(getFontDefinition('oswald'));
});

test('resolveElementFontSpec preserves preset auto defaults when set to auto', () => {
  const subAuto = resolveElementFontSpec({ slot: 'subtitle', settings: SAMPLE_SETTINGS });
  assert.match(subAuto.fontString(54), /54px "Lora"/);

  const hookAutoSans = resolveElementFontSpec({ slot: 'hook', settings: SAMPLE_SETTINGS });
  assert.match(hookAutoSans.fontString(44), /800 44px "Plus Jakarta Sans"/);

  const hookAutoSerif = resolveElementFontSpec({
    slot: 'hook',
    settings: { ...SAMPLE_SETTINGS, hookStyle: 'capcut-serif-quote' },
  });
  assert.match(hookAutoSerif.fontString(44), /italic 700 44px "Lora"/);

  const enAuto = resolveElementFontSpec({ slot: 'english', settings: SAMPLE_SETTINGS });
  assert.match(enAuto.fontString(28), /italic 500 28px "Lora"/);

  const authorAuto = resolveElementFontSpec({ slot: 'author', settings: SAMPLE_SETTINGS });
  assert.match(authorAuto.fontString(26), /italic 600 26px "Lora"/);

  const chromeAuto = resolveElementFontSpec({ slot: 'chrome', settings: SAMPLE_SETTINGS });
  assert.match(chromeAuto.fontString(26), /600 26px "Plus Jakarta Sans"/);
});

test('resolveElementFontSpec applies independent fonts per video element and normalizes weight/italic constraints', () => {
  const customSettings = {
    ...SAMPLE_SETTINGS,
    subtitleFont: 'be-vietnam-pro' as const,
    englishFont: 'cormorant-garamond' as const,
    hookFont: 'anton' as const,
    authorFont: 'dancing-script' as const,
    chromeFont: 'jetbrains-mono' as const,
  };

  const sub = resolveElementFontSpec({ slot: 'subtitle', settings: customSettings });
  assert.match(sub.fontString(50), /800 50px "Be Vietnam Pro"/);

  const en = resolveElementFontSpec({ slot: 'english', settings: customSettings });
  assert.match(en.fontString(30), /italic 600 30px "Cormorant Garamond"/);

  // Anton only supports weight 400 and no true italic
  const hook = resolveElementFontSpec({ slot: 'hook', settings: customSettings });
  assert.match(hook.fontString(48), /^400 48px "Anton"/);

  // Dancing Script has no italic face, falls back cleanly to normal weight
  const author = resolveElementFontSpec({ slot: 'author', settings: customSettings });
  assert.match(author.fontString(28), /^600 28px "Dancing Script"/);

  const chrome = resolveElementFontSpec({ slot: 'chrome', settings: customSettings });
  assert.match(chrome.fontString(26), /700 26px "JetBrains Mono"/);

  const loadSpecs = collectActiveFontLoadSpecs(customSettings);
  assert.equal(loadSpecs.length, 5);
  assert.ok(loadSpecs.some((s) => s.includes('"Be Vietnam Pro"')));
  assert.ok(loadSpecs.some((s) => s.includes('"Cormorant Garamond"')));
  assert.ok(loadSpecs.some((s) => s.includes('"Anton"')));
  assert.ok(loadSpecs.some((s) => s.includes('"Dancing Script"')));
  assert.ok(loadSpecs.some((s) => s.includes('"JetBrains Mono"')));
});

test('getSlotSamplePreview returns Vietnamese and English sample text for every video slot', () => {
  const slots = ['subtitle', 'english', 'hook', 'author', 'chrome'] as const;
  for (const slot of slots) {
    const sample = getSlotSamplePreview(slot);
    assert.ok(sample.shortText.length > 0);
    assert.ok(sample.bilingualText.length > 0);
  }
});

test('custom uploaded font keys validate cleanly and resolve for canvas rendering', async () => {
  const mod = await import('./studioFonts.ts');
  const customMeta = {
    id: 'font-123',
    displayName: 'UTM Avo Bold',
    familyName: mod.sanitizeCustomFontFamilyName('UTM Avo Bold.ttf', 'font-123'),
  };
  const customKey = mod.toCustomFontKey(customMeta.id);
  assert.equal(mod.isValidVideoFontKey(customKey), true);
  assert.equal(mod.detectCustomFontFormat('my-font.TTF'), 'ttf');
  assert.equal(mod.detectCustomFontFormat('readme.txt'), null);
  assert.ok(mod.OFFLINE_BUNDLED_FONT_KEYS.has('lora'));

  const resolved = mod.resolveElementFontSpec({
    slot: 'subtitle',
    settings: {
      subtitlePreset: 'gold-serif',
      hookStyle: 'capcut-dark-gold',
      subtitleFont: customKey,
      englishFont: 'auto',
      hookFont: 'auto',
      authorFont: 'auto',
      chromeFont: 'auto',
    },
    customFonts: [customMeta],
  });
  assert.ok(resolved.fontFamily.includes(customMeta.familyName));
  assert.ok(resolved.fontString(54).includes('54px'));
});

