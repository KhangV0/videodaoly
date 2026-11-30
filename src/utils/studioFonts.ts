import {
  SUBTITLE_PRESETS,
  type StoredCustomFont,
  type VideoFontKey,
  type ViralSettings,
} from '../types/studio';

export const OFFLINE_BUNDLED_FONT_KEYS = new Set<string>([
  'be-vietnam-pro',
  'plus-jakarta-sans',
  'montserrat',
  'lora',
  'dancing-script',
]);

export const CUSTOM_FONT_PREFIX = 'custom:';

export interface CustomFontMeta {
  id: string;
  displayName: string;
  familyName: string;
}

const activeCustomFontRegistry = new Map<string, CustomFontMeta>();

export function setActiveCustomFontsRegistry(fonts: CustomFontMeta[]): void {
  activeCustomFontRegistry.clear();
  for (const f of fonts) {
    activeCustomFontRegistry.set(f.id, f);
  }
}

export function toCustomFontKey(id: string): `custom:${string}` {
  return `${CUSTOM_FONT_PREFIX}${id}`;
}

export function isCustomFontKey(value: unknown): value is `custom:${string}` {
  return typeof value === 'string' && value.startsWith(CUSTOM_FONT_PREFIX) && value.length > CUSTOM_FONT_PREFIX.length;
}

export function extractCustomFontId(key: string): string | null {
  return isCustomFontKey(key) ? key.slice(CUSTOM_FONT_PREFIX.length) : null;
}

export function sanitizeCustomFontFamilyName(rawName: string, idSuffix: string): string {
  const stem = rawName
    .replace(/\.(ttf|otf|woff2?)$/i, '')
    .replace(/[^a-zA-Z0-9_-]+/g, ' ')
    .trim()
    .slice(0, 32);
  const safeStem = stem || 'CustomFont';
  const shortHash = idSuffix.replace(/[^a-zA-Z0-9]/g, '').slice(-6) || 'local';
  return `DaoLyCustom_${safeStem.replace(/\s+/g, '_')}_${shortHash}`;
}

export function detectCustomFontFormat(
  fileName: string
): StoredCustomFont['format'] | null {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.woff2')) return 'woff2';
  if (lower.endsWith('.woff')) return 'woff';
  if (lower.endsWith('.otf')) return 'otf';
  if (lower.endsWith('.ttf')) return 'ttf';
  return null;
}

const loadedCustomFontIds = new Set<string>();

export async function registerCustomFontFace(font: StoredCustomFont): Promise<boolean> {
  activeCustomFontRegistry.set(font.id, {
    id: font.id,
    displayName: font.displayName,
    familyName: font.familyName,
  });
  if (typeof window === 'undefined' || typeof FontFace === 'undefined' || !('fonts' in document)) {
    return false;
  }
  if (loadedCustomFontIds.has(font.id)) {
    return true;
  }
  try {
    const buf = await font.blob.arrayBuffer();
    const face = new FontFace(font.familyName, buf, { weight: 'normal', style: 'normal' });
    const loaded = await face.load();
    document.fonts.add(loaded);
    loadedCustomFontIds.add(font.id);
    return true;
  } catch {
    return false;
  }
}

export type FontCategoryKey = 'sans' | 'serif' | 'handwriting';

export interface StudioFontDefinition {
  key: Exclude<VideoFontKey, 'auto'>;
  label: string;
  cssFamily: string;
  category: FontCategoryKey;
  description: string;
  regularWeight: string;
  boldWeight: string;
  supportsItalic: boolean;
  /** Some display fonts like Anton/Pacifico only exist in 400 weight */
  singleWeight400?: boolean;
}

export const STUDIO_FONT_CATEGORY_LABELS: Record<FontCategoryKey, string> = {
  sans: 'Hiện đại & Viral (Sans-Serif)',
  serif: 'Cổ điển & Đạo lý (Serif)',
  handwriting: 'Viết tay, Thư pháp & Đánh máy',
};

export const STUDIO_FONT_CATALOG: StudioFontDefinition[] = [
  // Sans-Serif (Vietnamese + English verified)
  {
    key: 'be-vietnam-pro',
    label: 'Be Vietnam Pro — Chuẩn Việt hiện đại',
    cssFamily: '"Be Vietnam Pro", "Plus Jakarta Sans", sans-serif',
    category: 'sans',
    description: 'Thiết kế tối ưu dấu tiếng Việt & tiếng Anh sắc nét',
    regularWeight: '500',
    boldWeight: '800',
    supportsItalic: true,
  },
  {
    key: 'plus-jakarta-sans',
    label: 'Plus Jakarta Sans — Sắc nét TikTok',
    cssFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
    category: 'sans',
    description: 'Hiện đại, rõ chữ trên màn hình điện thoại nhỏ',
    regularWeight: '500',
    boldWeight: '800',
    supportsItalic: true,
  },
  {
    key: 'montserrat',
    label: 'Montserrat — Đậm Viral Shorts',
    cssFamily: '"Montserrat", "Be Vietnam Pro", sans-serif',
    category: 'sans',
    description: 'Nét khỏe, cực nổi cho Hook & Phụ đề bắt mắt',
    regularWeight: '500',
    boldWeight: '800',
    supportsItalic: true,
  },
  {
    key: 'lexend',
    label: 'Lexend — Siêu dễ đọc lướt nhanh',
    cssFamily: '"Lexend", "Be Vietnam Pro", sans-serif',
    category: 'sans',
    description: 'Giãn nét thoáng, giúp mắt đọc nhanh câu dài không mỏi',
    regularWeight: '500',
    boldWeight: '700',
    supportsItalic: false,
  },
  {
    key: 'nunito',
    label: 'Nunito — Bo tròn Chữa lành',
    cssFamily: '"Nunito", "Be Vietnam Pro", sans-serif',
    category: 'sans',
    description: 'Mềm mại, gần gũi cho chủ đề tâm sự & chữa lành',
    regularWeight: '600',
    boldWeight: '800',
    supportsItalic: true,
  },
  {
    key: 'oswald',
    label: 'Oswald — Cao gọn Giật tít Hook',
    cssFamily: '"Oswald", "Montserrat", sans-serif',
    category: 'sans',
    description: 'Dáng chữ cao hẹp, nhồi vừa câu tiêu đề lớn',
    regularWeight: '600',
    boldWeight: '700',
    supportsItalic: false,
  },
  {
    key: 'anton',
    label: 'Anton — Poster Đậm Lực',
    cssFamily: '"Anton", "Oswald", sans-serif',
    category: 'sans',
    description: 'Cỡ nét cực dày chuẩn bìa viral & Hook in hoa',
    regularWeight: '400',
    boldWeight: '400',
    supportsItalic: false,
    singleWeight400: true,
  },
  {
    key: 'bricolage-grotesque',
    label: 'Bricolage Grotesque — Cá tính Editorial',
    cssFamily: '"Bricolage Grotesque", "Plus Jakarta Sans", sans-serif',
    category: 'sans',
    description: 'Hiện đại pha chút nghệ thuật cho kênh storytelling',
    regularWeight: '600',
    boldWeight: '800',
    supportsItalic: false,
  },
  {
    key: 'dm-sans',
    label: 'DM Sans — Tối giản Reels',
    cssFamily: '"DM Sans", system-ui, sans-serif',
    category: 'sans',
    description: 'Thanh thoát, gọn gàng cho phụ đề song ngữ tối giản',
    regularWeight: '500',
    boldWeight: '700',
    supportsItalic: true,
  },

  // Serif (Vietnamese + English verified)
  {
    key: 'lora',
    label: 'Lora — Văn học Đạo lý',
    cssFamily: '"Lora", Georgia, serif',
    category: 'serif',
    description: 'Có chân mềm mại, chuẩn phong cách châm ngôn & triết lý',
    regularWeight: '500',
    boldWeight: '700',
    supportsItalic: true,
  },
  {
    key: 'playfair-display',
    label: 'Playfair Display — Sang trọng Hoàng gia',
    cssFamily: '"Playfair Display", "Lora", serif',
    category: 'serif',
    description: 'Tương phản nét đậm-mảnh cao, chữ nghiêng tiếng Anh cực đẹp',
    regularWeight: '600',
    boldWeight: '800',
    supportsItalic: true,
  },
  {
    key: 'merriweather',
    label: 'Merriweather — Ấm áp Sách nói',
    cssFamily: '"Merriweather", "Lora", serif',
    category: 'serif',
    description: 'Chữ dày vừa, cực rõ nét trên nền tối & video mờ',
    regularWeight: '400',
    boldWeight: '700',
    supportsItalic: true,
  },
  {
    key: 'cormorant-garamond',
    label: 'Cormorant Garamond — Thơ mộng Cổ điển',
    cssFamily: '"Cormorant Garamond", "Lora", serif',
    category: 'serif',
    description: 'Thanh tao, hợp trích dẫn tiếng Anh & tên tác giả',
    regularWeight: '600',
    boldWeight: '700',
    supportsItalic: true,
  },
  {
    key: 'eb-garamond',
    label: 'EB Garamond — Kinh điển Triết học',
    cssFamily: '"EB Garamond", "Lora", serif',
    category: 'serif',
    description: 'Phong vị sách cổ điển châu Âu, hỗ trợ dấu tiếng Việt đẹp',
    regularWeight: '500',
    boldWeight: '700',
    supportsItalic: true,
  },
  {
    key: 'roboto-slab',
    label: 'Roboto Slab — Chắc khỏe Khẳng định',
    cssFamily: '"Roboto Slab", "Lora", serif',
    category: 'serif',
    description: 'Serif chân vuông vững chãi cho bài học cuộc sống',
    regularWeight: '500',
    boldWeight: '700',
    supportsItalic: false,
  },

  // Handwriting / Script & Monospace
  {
    key: 'dancing-script',
    label: 'Dancing Script — Viết tay Mềm mại',
    cssFamily: '"Dancing Script", "Lora", cursive',
    category: 'handwriting',
    description: 'Nét bút bay bổng cho chữ ký tác giả, trích dẫn & watermark',
    regularWeight: '600',
    boldWeight: '700',
    supportsItalic: false,
  },
  {
    key: 'pacifico',
    label: 'Pacifico — Cọ nét Bay bổng',
    cssFamily: '"Pacifico", "Dancing Script", cursive',
    category: 'handwriting',
    description: 'Nét cọ đậm cá tính cho tên kênh & lời kết',
    regularWeight: '400',
    boldWeight: '400',
    supportsItalic: false,
    singleWeight400: true,
  },
  {
    key: 'patrick-hand',
    label: 'Patrick Hand — Viết tay Nhật ký',
    cssFamily: '"Patrick Hand", "Nunito", cursive',
    category: 'handwriting',
    description: 'Chữ viết tay rõ từng nét, cực dễ đọc ở cỡ chữ vừa',
    regularWeight: '400',
    boldWeight: '400',
    supportsItalic: false,
    singleWeight400: true,
  },
  {
    key: 'jetbrains-mono',
    label: 'JetBrains Mono — Đánh máy Hiện đại',
    cssFamily: '"JetBrains Mono", monospace',
    category: 'handwriting',
    description: 'Phong cách máy đánh chữ / code cho kênh tối giản & watermark',
    regularWeight: '500',
    boldWeight: '700',
    supportsItalic: true,
  },
];

const FONT_MAP = new Map<string, StudioFontDefinition>(
  STUDIO_FONT_CATALOG.map((font) => [font.key, font])
);

export const VALID_VIDEO_FONT_KEYS = new Set<string>([
  'auto',
  ...STUDIO_FONT_CATALOG.map((f) => f.key),
]);

export function isValidVideoFontKey(value: unknown): value is VideoFontKey {
  if (typeof value !== 'string') return false;
  if (VALID_VIDEO_FONT_KEYS.has(value)) return true;
  return isCustomFontKey(value);
}

export function getFontDefinition(
  key: VideoFontKey | undefined | null
): StudioFontDefinition | null {
  if (!key || key === 'auto') return null;
  return FONT_MAP.get(key) ?? null;
}

export type VideoFontSlotKey = 'subtitle' | 'english' | 'hook' | 'author' | 'chrome';

export interface ResolvedCanvasFont {
  fontFamily: string;
  weight: string;
  style: 'normal' | 'italic';
  fontString: (sizePx: number) => string;
  loadSpec: string;
}

export function resolveElementFontSpec(options: {
  slot: VideoFontSlotKey;
  settings: Pick<
    ViralSettings,
    | 'subtitlePreset'
    | 'hookStyle'
    | 'subtitleFont'
    | 'englishFont'
    | 'hookFont'
    | 'authorFont'
    | 'chromeFont'
  >;
  preferBold?: boolean;
  preferItalic?: boolean;
  customFonts?: CustomFontMeta[];
}): ResolvedCanvasFont {
  const { slot, settings } = options;

  let selectedKey: VideoFontKey = 'auto';
  if (slot === 'subtitle') selectedKey = settings.subtitleFont || 'auto';
  else if (slot === 'english') selectedKey = settings.englishFont || 'auto';
  else if (slot === 'hook') selectedKey = settings.hookFont || 'auto';
  else if (slot === 'author') selectedKey = settings.authorFont || 'auto';
  else selectedKey = settings.chromeFont || 'auto';

  if (isCustomFontKey(selectedKey)) {
    const customId = extractCustomFontId(selectedKey);
    const hit =
      (customId && options.customFonts?.find((f) => f.id === customId)) ||
      (customId ? activeCustomFontRegistry.get(customId) : undefined);
    if (hit) {
      const cssFamily = `"${hit.familyName}", "Plus Jakarta Sans", sans-serif`;
      const weight = '700';
      return {
        fontFamily: cssFamily,
        weight,
        style: 'normal',
        fontString: (sizePx: number) => `${weight} ${Math.round(sizePx)}px ${cssFamily}`,
        loadSpec: `${weight} 48px "${hit.familyName}"`,
      };
    }
  }

  const customDef = getFontDefinition(selectedKey);
  if (customDef) {
    const defaultBold =
      slot === 'hook' ||
      slot === 'chrome' ||
      (slot === 'subtitle' && SUBTITLE_PRESETS[settings.subtitlePreset]?.bold);
    const useBold = options.preferBold ?? defaultBold;
    const defaultItalic = slot === 'english' || slot === 'author';
    const wantItalic = options.preferItalic ?? defaultItalic;

    const style: 'normal' | 'italic' =
      wantItalic && customDef.supportsItalic ? 'italic' : 'normal';
    const weight = customDef.singleWeight400
      ? '400'
      : useBold
      ? customDef.boldWeight
      : customDef.regularWeight;

    const primaryFamily = customDef.cssFamily.split(',')[0].trim();
    const prefix = style === 'italic' ? `italic ${weight}` : weight;

    return {
      fontFamily: customDef.cssFamily,
      weight,
      style,
      fontString: (sizePx: number) => `${prefix} ${Math.round(sizePx)}px ${customDef.cssFamily}`,
      loadSpec: `${prefix} 48px ${primaryFamily}`,
    };
  }

  // Fallback 'auto' preserving each preset / hook style's native typography
  if (slot === 'subtitle') {
    const preset = SUBTITLE_PRESETS[settings.subtitlePreset] ?? SUBTITLE_PRESETS['gold-serif'];
    const weight = preset.bold ? '700' : '500';
    const primaryFamily = preset.fontFamily.split(',')[0].trim();
    return {
      fontFamily: preset.fontFamily,
      weight,
      style: 'normal',
      fontString: (sizePx: number) => `${weight} ${Math.round(sizePx)}px ${preset.fontFamily}`,
      loadSpec: `${weight} 48px ${primaryFamily}`,
    };
  }

  if (slot === 'english') {
    return {
      fontFamily: '"Lora", Georgia, serif',
      weight: '500',
      style: 'italic',
      fontString: (sizePx: number) =>
        `italic 500 ${Math.round(sizePx)}px "Lora", Georgia, serif`,
      loadSpec: 'italic 500 32px "Lora"',
    };
  }

  if (slot === 'author') {
    return {
      fontFamily: '"Lora", Georgia, serif',
      weight: '600',
      style: 'italic',
      fontString: (sizePx: number) =>
        `italic 600 ${Math.round(sizePx)}px "Lora", Georgia, serif`,
      loadSpec: 'italic 600 32px "Lora"',
    };
  }

  if (slot === 'hook') {
    const isSerifHook =
      settings.hookStyle === 'capcut-serif-quote' ||
      settings.hookStyle === 'capcut-clean-serif';
    if (isSerifHook) {
      return {
        fontFamily: '"Lora", Georgia, serif',
        weight: '700',
        style: 'italic',
        fontString: (sizePx: number) =>
          `italic 700 ${Math.round(sizePx)}px "Lora", Georgia, serif`,
        loadSpec: 'italic 700 44px "Lora"',
      };
    }
    return {
      fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
      weight: '800',
      style: 'normal',
      fontString: (sizePx: number) =>
        `800 ${Math.round(sizePx)}px "Plus Jakarta Sans", system-ui, sans-serif`,
      loadSpec: '800 44px "Plus Jakarta Sans"',
    };
  }

  // slot === 'chrome' (Watermark, CTA, Series Badge)
  const weight = options.preferBold ? '700' : '600';
  return {
    fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
    weight,
    style: 'normal',
    fontString: (sizePx: number) =>
      `${weight} ${Math.round(sizePx)}px "Plus Jakarta Sans", system-ui, sans-serif`,
    loadSpec: `${weight} 36px "Plus Jakarta Sans"`,
  };
}

export function collectActiveFontLoadSpecs(
  settings: Pick<
    ViralSettings,
    | 'subtitlePreset'
    | 'hookStyle'
    | 'subtitleFont'
    | 'englishFont'
    | 'hookFont'
    | 'authorFont'
    | 'chromeFont'
  >
): string[] {
  const specs = new Set<string>();
  const slots: VideoFontSlotKey[] = ['subtitle', 'english', 'hook', 'author', 'chrome'];
  for (const slot of slots) {
    specs.add(resolveElementFontSpec({ slot, settings }).loadSpec);
  }
  return Array.from(specs);
}

export async function ensureStudioFontsLoaded(
  settings: Pick<
    ViralSettings,
    | 'subtitlePreset'
    | 'hookStyle'
    | 'subtitleFont'
    | 'englishFont'
    | 'hookFont'
    | 'authorFont'
    | 'chromeFont'
  >,
  timeoutMs = 1800
): Promise<boolean> {
  if (typeof document === 'undefined' || !('fonts' in document)) {
    return false;
  }
  const specs = collectActiveFontLoadSpecs(settings);
  if (specs.length === 0) return false;
  try {
    await Promise.race([
      Promise.allSettled(
        specs.map((spec) =>
          document.fonts.load(spec, 'Đạo lý cuộc sống ABCD Tiếng Việt')
        )
      ),
      new Promise((resolve) => setTimeout(resolve, timeoutMs)),
    ]);
    return true;
  } catch {
    return false;
  }
}

export function getGroupedFontCatalog(): Array<{
  category: FontCategoryKey;
  label: string;
  fonts: StudioFontDefinition[];
}> {
  const order: FontCategoryKey[] = ['sans', 'serif', 'handwriting'];
  return order.map((cat) => ({
    category: cat,
    label: STUDIO_FONT_CATEGORY_LABELS[cat],
    fonts: STUDIO_FONT_CATALOG.filter((f) => f.category === cat),
  }));
}

export function getSlotSamplePreview(slot: VideoFontSlotKey): {
  shortText: string;
  bilingualText: string;
} {
  switch (slot) {
    case 'subtitle':
      return {
        shortText: 'Tâm bình an',
        bilingualText: 'Tâm bình an · Calm mind',
      };
    case 'english':
      return {
        shortText: 'Silent Wisdom',
        bilingualText: 'Silent Wisdom · Đạo lý',
      };
    case 'hook':
      return {
        shortText: 'HÃY NHỚ KỸ',
        bilingualText: 'HÃY NHỚ KỸ · MUST WATCH',
      };
    case 'author':
      return {
        shortText: '— Cổ nhân',
        bilingualText: '— Cổ nhân · Ancient Sage',
      };
    case 'chrome':
      return {
        shortText: '@TenKenh',
        bilingualText: '@TenKenh · PHẦN 1/3',
      };
  }
}

export async function ensureAllCatalogFontsLoaded(timeoutMs = 2500): Promise<boolean> {
  if (typeof document === 'undefined' || !('fonts' in document)) {
    return false;
  }
  const specs = STUDIO_FONT_CATALOG.map((font) => {
    const primaryFamily = font.cssFamily.split(',')[0].trim();
    return `${font.boldWeight} 18px ${primaryFamily}`;
  });
  try {
    await Promise.race([
      Promise.allSettled(
        specs.map((spec) =>
          document.fonts.load(spec, 'Tâm bình an Calm mind ĐỪNG BỎ QUA')
        )
      ),
      new Promise((resolve) => setTimeout(resolve, timeoutMs)),
    ]);
    return true;
  } catch {
    return false;
  }
}

