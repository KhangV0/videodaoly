export type AspectRatioKey = '9:16' | '4:5' | '1:1' | '16:9';
export type SecondAspectOption = 'none' | AspectRatioKey;
export type StudioMode = 'video' | 'photo';
export type PhotoComposeMode = 'per-line' | 'combined';
export type PhotoExportFormat = 'png' | 'jpeg';

export interface AspectRatioConfig {
  key: AspectRatioKey;
  label: string;
  optionLabel: string;
  platformHint: string;
  width: number;
  height: number;
}

export const ASPECT_RATIOS: Record<AspectRatioKey, AspectRatioConfig> = {
  '9:16': {
    key: '9:16',
    label: '9:16',
    optionLabel: '9:16 (TikTok / Shorts / Reels)',
    platformHint: 'TikTok / Shorts / Reels',
    width: 1080,
    height: 1920,
  },
  '4:5': {
    key: '4:5',
    label: '4:5',
    optionLabel: '4:5 (Facebook Feed Chuẩn)',
    platformHint: 'Facebook Feed Chuẩn',
    width: 1080,
    height: 1350,
  },
  '1:1': {
    key: '1:1',
    label: '1:1',
    optionLabel: '1:1 (YouTube Cộng đồng / FB Vuông)',
    platformHint: 'YT Cộng đồng · FB Vuông',
    width: 1080,
    height: 1080,
  },
  '16:9': {
    key: '16:9',
    label: '16:9',
    optionLabel: '16:9 (YouTube Ngang)',
    platformHint: 'YouTube Ngang',
    width: 1920,
    height: 1080,
  },
};

export type LayoutMode = 'fullscreen' | 'blur-frame' | 'quote-card';

export const LAYOUT_MODES: Array<{ key: LayoutMode; label: string }> = [
  { key: 'fullscreen', label: 'Toàn màn hình (Full Screen)' },
  { key: 'blur-frame', label: 'Khung Điện Ảnh Nền Mờ (Blur BG Frame)' },
  { key: 'quote-card', label: 'Thẻ Trích Dẫn Tạp Chí (Quote Card)' },
];

export type AmbientSoundKey = 'none' | 'rain' | 'vinyl' | 'ocean';

export const AMBIENT_SOUND_OPTIONS: Array<{ key: AmbientSoundKey; label: string }> = [
  { key: 'rain', label: 'Mưa rơi êm dịu' },
  { key: 'vinyl', label: 'Đĩa than Lo-fi' },
  { key: 'ocean', label: 'Sóng biển đêm' },
];

export type VisualizerStyleKey = 'bars' | 'wave';

export type ColorMoodKey =
  | 'natural'
  | 'vintage-amber'
  | 'noir-bw'
  | 'moody-teal'
  | 'golden-sunset'
  | 'matte-film'
  | 'sad-rainy-gray'
  | 'deep-sad-blue'
  | 'old-sepia-fade'
  | 'lofi-dream';

export const COLOR_FILTERS: Array<{ key: ColorMoodKey; label: string }> = [
  { key: 'natural', label: 'Tự nhiên (Gốc)' },
  { key: 'vintage-amber', label: 'Trầm Ấm Hoài Niệm (Vintage Amber)' },
  { key: 'noir-bw', label: 'Đen Trắng Tỉnh Ngộ (Noir B&W)' },
  { key: 'moody-teal', label: 'Lạnh Lẽo Cô Đơn (Moody Teal)' },
  { key: 'golden-sunset', label: 'Ánh Chiều Tà (Golden Sunset)' },
  { key: 'matte-film', label: 'Phim Nhựa 35mm (Matte Film)' },
  { key: 'sad-rainy-gray', label: 'Xám Mưa Buồn (Sad Rainy)' },
  { key: 'deep-sad-blue', label: 'Đêm Khuya Cô Đơn (Deep Sad Blue)' },
  { key: 'old-sepia-fade', label: 'Hoài Niệm Cũ (Old Nostalgia)' },
  { key: 'lofi-dream', label: 'Mộng Mơ Lo-fi (Trending Haze)' },
];

export type AtmosphereEffectKey =
  | 'none'
  | 'rain'
  | 'heavy-rain'
  | 'snow'
  | 'golden-dust'
  | 'bokeh'
  | 'fireflies';

export const ATMOSPHERE_EFFECTS: Array<{
  key: AtmosphereEffectKey;
  label: string;
  shortLabel: string;
}> = [
  { key: 'none', label: 'Không (Tĩnh)', shortLabel: 'Tĩnh' },
  { key: 'rain', label: 'Mưa Rơi Buồn (Cinematic Rain)', shortLabel: 'Mưa nhẹ' },
  { key: 'heavy-rain', label: 'Mưa Nặng Hạt (Sad Storm)', shortLabel: 'Mưa nặng' },
  { key: 'snow', label: 'Tuyết Rơi Lặng Lẽ (Cold Snow)', shortLabel: 'Tuyết rơi' },
  { key: 'golden-dust', label: 'Bụi Vàng Lấp Lánh (Golden Dust)', shortLabel: 'Bụi vàng' },
  { key: 'bokeh', label: 'Ánh Đèn Đêm Mờ (Sad Bokeh)', shortLabel: 'Bokeh đêm' },
  { key: 'fireflies', label: 'Đom Đóm Chữa Lành (Fireflies)', shortLabel: 'Đom đóm' },
];

export type FilmOverlayFilterKey =
  | 'none'
  | 'film-grain'
  | 'old-film'
  | 'vhs-retro'
  | 'light-leak'
  | 'sad-vignette'
  | 'tiktok-glitch';

export const FILM_OVERLAY_FILTERS: Array<{
  key: FilmOverlayFilterKey;
  label: string;
  shortLabel: string;
  description: string;
}> = [
  {
    key: 'none',
    label: 'Không phủ Filter',
    shortLabel: 'Mặc định',
    description: 'Giữ nguyên độ nét ảnh/video gốc',
  },
  {
    key: 'film-grain',
    label: 'Film Grain (Nhiễu hạt 35mm)',
    shortLabel: 'Film Grain',
    description: 'Hạt phim nhựa chuyển động tự nhiên chuẩn điện ảnh',
  },
  {
    key: 'old-film',
    label: 'Old Film (Phim cũ xước & nháy)',
    shortLabel: 'Old Film',
    description: 'Vệt xước phim cũ, bụi cổ điển và ánh nháy hoài niệm',
  },
  {
    key: 'vhs-retro',
    label: 'VHS 90s (Băng từ cổ điển)',
    shortLabel: 'VHS 90s',
    description: 'Đường quét băng từ, lệch màu RGB nhẹ kiểu thập niên 90',
  },
  {
    key: 'sad-vignette',
    label: 'Suy Tối Góc (Sad Mood Vignette)',
    shortLabel: 'Suy Tối Góc',
    description: 'Viền tối sâu lắng kết hợp sương lạnh tạo chiều sâu tâm trạng',
  },
  {
    key: 'light-leak',
    label: 'Vệt Sáng Ấm (Cinematic Light Leak)',
    shortLabel: 'Light Leak',
    description: 'Ánh sáng cam ấm lướt mềm ở góc khung hình cực điện ảnh',
  },
  {
    key: 'tiktok-glitch',
    label: 'Glitch Nhẹ (Trending Beat)',
    shortLabel: 'Glitch Trend',
    description: 'Nháy lệch sắc RGB nhẹ theo nhịp, thu hút sự chú ý TikTok',
  },
];

export type TransitionStyleKey =
  | 'fade'
  | 'zoom-dissolve'
  | 'fadeblack'
  | 'blur-flash'
  | 'slide-up'
  | 'smoothleft'
  | 'circleopen'
  | 'none';

export const TRANSITION_STYLES: Array<{ key: TransitionStyleKey; label: string }> = [
  { key: 'fade', label: 'Mờ dần mượt (Fade)' },
  { key: 'zoom-dissolve', label: 'Phóng thu mờ dần (Zoom Dissolve)' },
  { key: 'fadeblack', label: 'Chớp tối điện ảnh (Fade Black)' },
  { key: 'blur-flash', label: 'Chớp sáng dịu (Soft Flash)' },
  { key: 'slide-up', label: 'Trượt dọc mượt (Slide Up)' },
  { key: 'smoothleft', label: 'Lướt ngang mượt (Smooth Left)' },
  { key: 'circleopen', label: 'Mở vòng tròn (Circle Open)' },
  { key: 'none', label: 'Cắt thẳng (Không chuyển cảnh)' },
];

export const TRANSITION_DURATIONS: Array<{ value: number; label: string }> = [
  { value: 0.3, label: '0.3s (Nhanh)' },
  { value: 0.45, label: '0.45s (Chuẩn)' },
  { value: 0.7, label: '0.7s (Mượt)' },
  { value: 1.0, label: '1.0s (Sâu lắng)' },
];

export type IntroSfxKey = 'none' | 'singing-bowl-528' | 'bass-impact';

export const INTRO_SFX_OPTIONS: Array<{ key: IntroSfxKey; label: string }> = [
  { key: 'none', label: 'Không' },
  { key: 'singing-bowl-528', label: 'Chuông Thiền 528Hz (Chữa lành)' },
  { key: 'bass-impact', label: 'Bass Trầm Impact (Giật gân Hook)' },
];

export type ProgressBarStyleKey = 'gold-bottom' | 'red-top' | 'white-bottom' | 'off';

export const PROGRESS_BAR_STYLES: Array<{
  key: ProgressBarStyleKey;
  label: string;
  color: string;
  position: 'top' | 'bottom' | 'none';
}> = [
  { key: 'gold-bottom', label: 'Vàng Kim dưới đáy', color: '#F59E0B', position: 'bottom' },
  { key: 'red-top', label: 'Đỏ TikTok trên đỉnh', color: '#EF4444', position: 'top' },
  { key: 'white-bottom', label: 'Trắng Tối Giản dưới đáy', color: '#FFFFFF', position: 'bottom' },
  { key: 'off', label: 'Tắt', color: 'transparent', position: 'none' },
];

export type CaptionMode = 'karaoke' | 'static';

export const CAPTION_MODES: Array<{ key: CaptionMode; label: string }> = [
  { key: 'karaoke', label: 'Karaoke chạy từng chữ (Nổi màu theo giọng)' },
  { key: 'static', label: 'Phụ đề Tĩnh (Hiện nguyên câu khớp giọng)' },
];

export type SubtitleAnimationKey = 'none' | 'pop-in' | 'slide-up' | 'typewriter';

export const SUBTITLE_ANIMATIONS: Array<{
  key: SubtitleAnimationKey;
  label: string;
  shortLabel: string;
  description: string;
}> = [
  {
    key: 'none',
    label: 'Mặc định',
    shortLabel: 'Mặc định',
    description: 'Hiển thị rõ nét, không hiệu ứng động',
  },
  {
    key: 'pop-in',
    label: 'Pop-in (Bật nảy)',
    shortLabel: 'Pop-in',
    description: 'Phóng nảy từng từ theo nhịp đọc giữ chân 3s đầu',
  },
  {
    key: 'slide-up',
    label: 'Trượt lên (Slide-up)',
    shortLabel: 'Trượt lên',
    description: 'Chữ trượt mượt từ dưới lên khi vào nhịp',
  },
  {
    key: 'typewriter',
    label: 'Gõ máy chữ',
    shortLabel: 'Gõ máy chữ',
    description: 'Hiện dần từng ký tự khớp thời gian đọc',
  },
];

export interface SpeechSegmentTiming {
  kind: 'text' | 'pause';
  startOffset: number; // seconds relative to clip start
  endOffset: number;
  text?: string;
}

export type SubtitleBoxStyleKey = 'none' | 'dark-pill' | 'frost-glass' | 'gold-outline';

export const SUBTITLE_BOX_STYLES: Array<{ key: SubtitleBoxStyleKey; label: string }> = [
  { key: 'none', label: 'Không hộp nền (Chữ viền đen)' },
  { key: 'dark-pill', label: 'Hộp đen mờ CapCut (Dễ đọc)' },
  { key: 'frost-glass', label: 'Nền tối bo tròn thanh lịch' },
  { key: 'gold-outline', label: 'Hộp đen viền Vàng Kim' },
];

export type ExportQualityKey = '1080p' | '720p';

export const EXPORT_QUALITY_OPTIONS: Array<{ key: ExportQualityKey; label: string }> = [
  { key: '1080p', label: '1080p Sắc nét (Full HD)' },
  { key: '720p', label: '720p Siêu nhanh (Nhanh ~2.2x)' },
];

export type SubtitlePresetKey = 'gold-serif' | 'tiktok-bold' | 'minimal-calm';

export type VideoFontKey =
  | 'auto'
  | 'be-vietnam-pro'
  | 'plus-jakarta-sans'
  | 'montserrat'
  | 'lexend'
  | 'nunito'
  | 'oswald'
  | 'anton'
  | 'bricolage-grotesque'
  | 'dm-sans'
  | 'lora'
  | 'playfair-display'
  | 'merriweather'
  | 'cormorant-garamond'
  | 'eb-garamond'
  | 'roboto-slab'
  | 'dancing-script'
  | 'pacifico'
  | 'patrick-hand'
  | 'jetbrains-mono'
  | `custom:${string}`;

export interface StoredCustomFont {
  id: string;
  displayName: string;
  familyName: string;
  format: 'ttf' | 'otf' | 'woff' | 'woff2';
  blob: Blob;
  sizeBytes: number;
  createdAt: number;
}

export interface SubtitlePreset {
  key: SubtitlePresetKey;
  label: string;
  fontFamily: string;
  activeColor: string;
  baseColor: string;
  keywordColor: string;
  fontSizeRatio: number; // relative to width 1080
  bold: boolean;
  uppercase: boolean;
}

export const SUBTITLE_PRESETS: Record<SubtitlePresetKey, SubtitlePreset> = {
  'gold-serif': {
    key: 'gold-serif',
    label: 'Đạo Lý Vàng Kim (Serif Sang Trọng)',
    fontFamily: '"Lora", Georgia, serif',
    activeColor: '#FFD700',
    baseColor: '#FFFFFF',
    keywordColor: '#FF4D4D',
    fontSizeRatio: 54,
    bold: true,
    uppercase: false,
  },
  'tiktok-bold': {
    key: 'tiktok-bold',
    label: 'TikTok Viral Đậm (Nổi Bật)',
    fontFamily: '"Plus Jakarta Sans", Arial, sans-serif',
    activeColor: '#FDE047',
    baseColor: '#FFFFFF',
    keywordColor: '#FF3838',
    fontSizeRatio: 58,
    bold: true,
    uppercase: true,
  },
  'minimal-calm': {
    key: 'minimal-calm',
    label: 'Trầm Lắng Tối Giản (Reels)',
    fontFamily: '"DM Sans", system-ui, sans-serif',
    activeColor: '#F0E68C',
    baseColor: '#E2E8F0',
    keywordColor: '#F59E0B',
    fontSizeRatio: 48,
    bold: false,
    uppercase: false,
  },
};

export type HookStyleKey =
  | 'capcut-dark-gold'
  | 'capcut-yellow-tag'
  | 'capcut-red-news'
  | 'capcut-white-pill'
  | 'capcut-gold-3d'
  | 'capcut-white-shadow'
  | 'capcut-neon-amber'
  | 'capcut-red-stroke'
  | 'capcut-clean-serif'
  | 'capcut-serif-quote';

export type HookPositionKey = 'top' | 'upper-mid' | 'center';

export const HOOK_STYLES: Array<{
  key: HookStyleKey;
  label: string;
  shortLabel: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
}> = [
  {
    key: 'capcut-dark-gold',
    label: 'CapCut Đen Viền Vàng',
    shortLabel: 'Đen Viền Vàng',
    badgeBg: 'bg-[#0B0F17]',
    badgeText: 'text-amber-400',
    badgeBorder: 'border-amber-500/80',
  },
  {
    key: 'capcut-yellow-tag',
    label: 'CapCut Thẻ Vàng Chữ Đen',
    shortLabel: 'Thẻ Vàng Hot',
    badgeBg: 'bg-yellow-400',
    badgeText: 'text-slate-950',
    badgeBorder: 'border-yellow-300',
  },
  {
    key: 'capcut-red-news',
    label: 'CapCut Thẻ Đỏ Tin Nóng',
    shortLabel: 'Thẻ Đỏ Breaking',
    badgeBg: 'bg-red-600',
    badgeText: 'text-white',
    badgeBorder: 'border-red-300/60',
  },
  {
    key: 'capcut-white-pill',
    label: 'CapCut Nền Trắng Chữ Đen',
    shortLabel: 'Thẻ Trắng Sang',
    badgeBg: 'bg-white',
    badgeText: 'text-slate-900',
    badgeBorder: 'border-slate-200',
  },
  {
    key: 'capcut-serif-quote',
    label: 'Trích Dẫn Serif Điện Ảnh',
    shortLabel: 'Serif Điện Ảnh',
    badgeBg: 'bg-slate-900/80',
    badgeText: 'text-amber-100 font-serif italic',
    badgeBorder: 'border-amber-400/40',
  },
  {
    key: 'capcut-gold-3d',
    label: 'Chữ Vàng Nổi 3D (Không nền)',
    shortLabel: 'Chữ Vàng 3D',
    badgeBg: 'bg-transparent',
    badgeText: 'text-amber-300 drop-shadow-[0_2px_0_#000]',
    badgeBorder: 'border-transparent',
  },
  {
    key: 'capcut-white-shadow',
    label: 'Chữ Trắng Đổ Bóng (Không nền)',
    shortLabel: 'Trắng Đổ Bóng',
    badgeBg: 'bg-transparent',
    badgeText: 'text-white drop-shadow-[0_2px_3px_rgba(0,0,0,0.95)]',
    badgeBorder: 'border-transparent',
  },
  {
    key: 'capcut-neon-amber',
    label: 'Chữ Phát Sáng Vàng (Không nền)',
    shortLabel: 'Phát Sáng Vàng',
    badgeBg: 'bg-transparent',
    badgeText: 'text-amber-200 drop-shadow-[0_0_6px_rgba(251,191,36,0.85)]',
    badgeBorder: 'border-transparent',
  },
  {
    key: 'capcut-red-stroke',
    label: 'Chữ Trắng Viền Đỏ (Không nền)',
    shortLabel: 'Trắng Viền Đỏ',
    badgeBg: 'bg-transparent',
    badgeText:
      'text-white [text-shadow:_-1px_-1px_0_#DC2626,_1px_-1px_0_#DC2626,_-1px_1px_0_#DC2626,_1px_1px_0_#DC2626,_0_2px_3px_#000]',
    badgeBorder: 'border-transparent',
  },
  {
    key: 'capcut-clean-serif',
    label: 'Serif Thanh Lịch (Không nền)',
    shortLabel: 'Serif Không Nền',
    badgeBg: 'bg-transparent',
    badgeText: 'text-amber-50 font-serif italic drop-shadow-[0_2px_3px_rgba(0,0,0,0.9)]',
    badgeBorder: 'border-transparent',
  },
];

export const HOOK_POSITIONS: Array<{ key: HookPositionKey; label: string }> = [
  { key: 'top', label: 'Trên đỉnh (TikTok)' },
  { key: 'upper-mid', label: '1/3 trên (Dễ đọc)' },
  { key: 'center', label: 'Giữa khung hình' },
];

export type WatermarkPositionKey =
  | 'bottom-center'
  | 'above-subtitles'
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'middle-center'
  | 'bottom-left'
  | 'bottom-right'
  | 'custom';

export const WATERMARK_POSITIONS: Array<{ key: WatermarkPositionKey; label: string }> = [
  { key: 'bottom-center', label: 'Dưới giữa (Mặc định)' },
  { key: 'above-subtitles', label: 'Trên phụ đề (An toàn TikTok)' },
  { key: 'top-left', label: 'Góc trên trái' },
  { key: 'top-center', label: 'Trên giữa' },
  { key: 'top-right', label: 'Góc trên phải' },
  { key: 'middle-center', label: 'Giữa khung hình (Mờ chống Reup)' },
  { key: 'bottom-left', label: 'Góc dưới trái' },
  { key: 'bottom-right', label: 'Góc dưới phải' },
  { key: 'custom', label: 'Tự kéo thả trên video' },
];

export type SeriesDurationSec = 30 | 45 | 60;

export const SERIES_DURATION_OPTIONS: Array<{ value: SeriesDurationSec; label: string }> = [
  { value: 30, label: '30 giây / phần' },
  { value: 45, label: '45 giây / phần' },
  { value: 60, label: '60 giây / phần' },
];

export type TrendingMoodKey =
  | 'philosophy'
  | 'chinese-ost'
  | 'chinese-sad'
  | 'hot-vn-chart'
  | 'lofi-sad'
  | 'piano-heal'
  | 'motivational';

export const TRENDING_MOODS: Array<{ key: TrendingMoodKey; label: string; query: string }> = [
  {
    key: 'philosophy',
    label: 'Đạo lý sâu lắng / Triết lý sống',
    query: 'nhạc không lời buồn piano',
  },
  {
    key: 'chinese-ost',
    label: 'Nhạc Trung / Cổ Phong & Sáo Trúc Không Lời',
    query: '古风 纯音乐',
  },
  {
    key: 'chinese-sad',
    label: 'Nhạc Trung Buồn / Cổ Tranh Tâm Trạng (Douyin)',
    query: '古筝 伤感 纯音乐',
  },
  {
    key: 'hot-vn-chart',
    label: 'BXH Top Trending Việt Nam (Live Apple Music)',
    query: 'rss:vn',
  },
  {
    key: 'lofi-sad',
    label: 'Nhạc Chill / Lofi Buồn Tâm Trạng',
    query: 'lofi chill instrumental',
  },
  {
    key: 'piano-heal',
    label: 'Nhạc Piano / Thiền Chữa Lành',
    query: 'relaxing piano meditation',
  },
  {
    key: 'motivational',
    label: 'Hào Hùng / Động Lực Thức Tỉnh',
    query: 'cinematic inspirational instrumental',
  },
];

export type PromptStyleKey =
  | 'healing'
  | 'wake-up'
  | 'bilingual'
  | 'series'
  | 'batch-5';

export const PROMPT_STYLES: Array<{ key: PromptStyleKey; label: string }> = [
  { key: 'healing', label: 'Đạo lý sâu lắng / Chữa lành (1 video ~45s)' },
  { key: 'wake-up', label: 'Tỉnh ngộ / Sự thật phũ phàng (Giữ chân 3s đầu)' },
  { key: 'bilingual', label: 'Song ngữ Việt - Anh (Định dạng: Việt | Anh)' },
  { key: 'series', label: 'Series kể chuyện dài (Tự động chẻ Phần 1, 2, 3)' },
  { key: 'batch-5', label: 'Xuất Hàng Loạt 5 kịch bản (Ngăn cách bằng ===)' },
];

export type VoiceMode = 'piper-onnx' | 'builtin-tts' | 'single-audio' | 'multi-audio';

export interface PiperModelConfig {
  audio?: {
    sample_rate?: number;
    quality?: string;
  };
  espeak?: {
    voice?: string;
  };
  language?: {
    code?: string;
    name_native?: string;
    name_english?: string;
  };
  inference?: {
    noise_scale?: number;
    length_scale?: number;
    noise_w?: number;
  };
  phoneme_type?: 'espeak' | 'text' | string;
  phoneme_map?: Record<string, string[]>;
  phoneme_id_map?: Record<string, number[]>;
  num_speakers?: number;
  speaker_id_map?: Record<string, number>;
}

export interface PiperSpeakerOption {
  name: string;
  id: number;
}

export interface StoredPiperModel {
  id: string;
  name: string;
  onnxBlob: Blob;
  jsonText: string;
  config: PiperModelConfig;
  language: string;
  sampleRate: number;
  speakers: PiperSpeakerOption[];
  sizeBytes: number;
  createdAt: number;
}

export type PiperEmotionKey =
  | 'neutral'
  | 'expressive'
  | 'sad'
  | 'serious'
  | 'gentle'
  | 'custom';

export interface PiperEmotionPreset {
  key: Exclude<PiperEmotionKey, 'custom'>;
  label: string;
  description: string;
  noiseScale: number | null; // null = use model config.inference.noise_scale
  noiseW: number | null; // null = use model config.inference.noise_w
}

export const PIPER_EMOTION_PRESETS: PiperEmotionPreset[] = [
  {
    key: 'neutral',
    label: 'Mặc định (Chuẩn model)',
    description: 'Giữ nguyên noise_scale & noise_w gốc của file .onnx.json',
    noiseScale: null,
    noiseW: null,
  },
  {
    key: 'expressive',
    label: 'Truyền cảm (Ấm áp)',
    description: 'Tăng biến thiên ngữ điệu & nhịp ngắt tự nhiên để kể chuyện cuốn hút',
    noiseScale: 0.88,
    noiseW: 0.98,
  },
  {
    key: 'sad',
    label: 'Buồn (Sâu lắng)',
    description: 'Giảm dao động cao độ, kéo nhả nhịp êm trầm lắng cho video tâm trạng',
    noiseScale: 0.42,
    noiseW: 0.92,
  },
  {
    key: 'serious',
    label: 'Nghiêm túc (Đanh thép)',
    description: 'Giữ giọng chắc gọn, ít dao động, nhịp đọc đều và dứt khoát',
    noiseScale: 0.34,
    noiseW: 0.48,
  },
  {
    key: 'gentle',
    label: 'Nhẹ nhàng (Chữa lành)',
    description: 'Âm sắc mềm mại, cân bằng và thư giãn cho nội dung thiền/đạo lý',
    noiseScale: 0.54,
    noiseW: 0.68,
  },
];

export interface SceneMediaAsset {
  id: string;
  name: string;
  url: string;
  kind: 'image' | 'video';
  thumbUrl?: string;
  isDefault?: boolean;
}

export interface StoredVoiceItem {
  id: string;
  name: string;
  folderName: string;
  mimeType: string;
  duration: number;
  blob: Blob;
  createdAt: number;
}

export interface StoredBgmItem {
  id: string;
  name: string;
  mimeType: string;
  duration: number;
  blob: Blob;
  isBuiltin?: boolean;
  createdAt: number;
}

export interface WordTiming {
  word: string;
  isKeyword: boolean;
  start: number; // absolute video time (sec)
  end: number;   // absolute video time (sec)
}

export interface SceneItem {
  index: number;
  sourceIndex?: number; // original index before visual timeline reordering
  rawText: string;
  text: string;        // cleaned Vietnamese plain text
  englishText: string; // English line when bilingual is active
  media: SceneMediaAsset;
  audioId?: string;
  audioName?: string;
  audioStartOffset: number;
  audioDuration: number;
  startTime: number;
  endTime: number;
  duration: number;
  kenBurnsMode: number;
  words: WordTiming[];
}

export interface ScenePartGroup {
  partNumber: number;
  totalParts: number;
  seriesBadge: string; // e.g. "PHẦN 1/3" or ""
  scenes: SceneItem[]; // re-indexed starting from t=0 for this part
  totalDuration: number;
  ctaDuration: number;
  ctaText: string;
  hookText: string;
}

export type VoiceNormTargetDb = -18 | -16 | -14;

export const VOICE_NORM_TARGETS: Array<{ value: VoiceNormTargetDb; label: string }> = [
  { value: -16, label: '-16 dBFS (Chuẩn)' },
  { value: -14, label: '-14 dBFS (Nổi bật)' },
  { value: -18, label: '-18 dBFS (Dịu nhẹ)' },
];

export interface VoiceLoudnessStats {
  activeDb: number;
  peakDb: number;
  appliedGainDb: number;
  isSilent: boolean;
}

export interface ViralSettings {
  aspectRatio: AspectRatioKey;
  secondAspectRatio: SecondAspectOption;
  layoutMode: LayoutMode;
  colorMood: ColorMoodKey;
  atmosphereEffect: AtmosphereEffectKey;
  transitionStyle: TransitionStyleKey;
  transitionDurationSec: number;
  introSfx: IntroSfxKey;

  // Google Flow watermark crop
  hideFlowWatermark: boolean;
  hideFlowWatermarkPct: number; // 0.05..0.30

  // Algorithm Hacks
  bilingualEnabled: boolean;
  infiniteLoopEnabled: boolean;
  antiShadowbanEnabled: boolean;
  seriesSplitEnabled: boolean;
  seriesMaxDurationSec: SeriesDurationSec;

  // Hook & CTA Outro
  hookEnabled: boolean;
  hookText: string;
  hookDuration: number;
  hookAlwaysVisible: boolean;
  hookStyle: HookStyleKey;
  hookScale: number;
  hookFontSizePx?: number; // px on 1080-wide reference frame (18..100)
  hookPosition: HookPositionKey;
  hookY: number; // 0.06..0.85 fraction of frame height from top
  ctaEnabled: boolean;
  ctaText: string;
  ctaDuration: number;

  // Subtitles & Chrome
  captionMode: CaptionMode;
  subtitleAnimation: SubtitleAnimationKey;
  subtitlePreset: SubtitlePresetKey;
  subtitleBoxStyle: SubtitleBoxStyleKey;
  subtitleScale: number;
  subtitleFontSizePx?: number; // px on 1080-wide reference frame (20..110)
  subtitleLineHeightPx?: number; // px on 1080-wide reference frame (22..160), photo mode
  subtitleY: number; // 0.15..0.90 fraction of frame height from top
  subtitleFont: VideoFontKey;
  englishFont: VideoFontKey;
  hookFont: VideoFontKey;
  authorFont: VideoFontKey;
  chromeFont: VideoFontKey;
  progressBarStyle: ProgressBarStyleKey;
  watermarkText: string;
  watermarkPosition: WatermarkPositionKey;
  watermarkX: number; // 0.06..0.94 fraction of frame width from left
  watermarkY: number; // 0.05..0.95 fraction of frame height from top

  // Motion, Grading, Export & Audio
  darkOverlay: number;
  pauseBetweenScenes: number;
  exportThumbnail: boolean;
  exportQuality: ExportQualityKey;
  filmGrainEnabled: boolean;
  filmOverlayFilter: FilmOverlayFilterKey;
  letterboxEnabled: boolean;
  kenBurnsEnabled: boolean;
  denoiseVoiceEnabled: boolean;
  normalizeVoiceEnabled: boolean;
  normalizeVoiceTargetDb: VoiceNormTargetDb;
  bgmVolume: number;
  bgmStartOffset: number;

  // Free Toggleable Studio Extras
  ambientSoundEnabled: boolean;
  ambientSoundType: AmbientSoundKey;
  ambientSoundVolume: number;
  authorAttributionEnabled: boolean;
  authorText: string;
  visualizerEnabled: boolean;
  visualizerStyle: VisualizerStyleKey;
  readingPaceCheckEnabled: boolean;

  // Photo Post Studio (Facebook / YouTube Community)
  photoComposeMode?: PhotoComposeMode;
  photoExportFormat?: PhotoExportFormat;
}

export interface ChannelPreset {
  name: string;
  settings: ViralSettings;
  ttsRate: number;
  ttsPitch: number;
  selectedBgmId: string;
  updatedAt: number;
}

export interface TrendingMusicItem {
  id: string;
  title: string;
  channel: string;
  views: string;
  duration: string;
  url: string;
  previewUrl?: string;
  source: string;
}
