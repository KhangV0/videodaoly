export interface SystemSpecRow {
  id: 'cpu' | 'ram' | 'gpu' | 'storage' | 'browser' | 'os-network';
  component: string;
  minimum: string;
  recommended: string;
  impactNote: string;
}

export const SYSTEM_SPEC_ROWS: SystemSpecRow[] = [
  {
    id: 'cpu',
    component: 'Vi xử lý (CPU)',
    minimum: '2 nhân / 4 luồng (x86_64 hoặc ARM64 hỗ trợ WebAssembly)',
    recommended: '4 nhân / 8 luồng trở lên (Core i5, Ryzen 5, Apple M1+)',
    impactNote: 'Quyết định tốc độ tổng hợp giọng Piper .ONNX và mã hóa từng khung hình video.',
  },
  {
    id: 'ram',
    component: 'Bộ nhớ (RAM)',
    minimum: '4 GB RAM (xuất 720p, video ngắn dưới 60 giây)',
    recommended: '8 GB – 16 GB RAM (xuất Full HD 1080p, Xuất Hàng Loạt)',
    impactNote: 'Giữ bộ đệm khung hình Canvas, dữ liệu giải mã âm thanh 48kHz và cache giọng đọc.',
  },
  {
    id: 'gpu',
    component: 'Đồ họa & Tăng tốc (GPU)',
    minimum: 'GPU tích hợp hỗ trợ tăng tốc phần cứng Canvas 2D',
    recommended: 'GPU hỗ trợ mã hóa phần cứng H.264 / AAC qua WebCodecs',
    impactNote: 'Rút ngắn thời gian xuất video MP4 2–4 lần và xem trước hiệu ứng mượt 30 FPS.',
  },
  {
    id: 'storage',
    component: 'Dung lượng trống (Ổ cứng / Trình duyệt)',
    minimum: '500 MB trống (lưu tệp xuất, ảnh nền và nháp kịch bản)',
    recommended: '2 GB trống trở lên (lưu model .ONNX, nhạc nền & clip HD)',
    impactNote: 'Mỗi gói model giọng Piper .ONNX chiếm khoảng 60–120 MB trong IndexedDB.',
  },
  {
    id: 'browser',
    component: 'Trình duyệt & API nền tảng',
    minimum: 'Chrome / Edge 94+, Cốc Cốc hoặc Safari / Firefox mới nhất',
    recommended: 'Google Chrome hoặc Microsoft Edge bản mới (bật WebCodecs MP4)',
    impactNote: 'Chrome/Edge hỗ trợ xuất thẳng MP4 sắc nét; trình duyệt thiếu WebCodecs dùng WebM.',
  },
  {
    id: 'os-network',
    component: 'Hệ điều hành & Kết nối mạng',
    minimum: 'Windows 10 (64-bit), macOS 12+, Linux · Chạy Offline sau khi tải',
    recommended: 'Windows 11 / macOS 13+ (64-bit) · Có mạng khi dùng Nhạc Trend / Gemini',
    impactNote: 'Dựng video, đọc .ONNX và xuất file xử lý hoàn toàn trên máy người dùng.',
  },
];

export interface BrowserEnvironmentInput {
  hasVideoEncoder: boolean;
  hasAudioEncoder: boolean;
  hasWebAssembly: boolean;
  hasIndexedDb: boolean;
  hasAudioContext: boolean;
  hardwareConcurrency?: number | null;
  deviceMemoryGb?: number | null;
}

export interface BrowserCapabilityCheck {
  id: 'webcodecs' | 'wasm' | 'indexeddb' | 'webaudio';
  label: string;
  supported: boolean;
  statusText: string;
}

export interface BrowserCompatibilitySummary {
  checks: BrowserCapabilityCheck[];
  supportedCount: number;
  totalCount: number;
  meetsMinimum: boolean;
  meetsRecommendedExport: boolean;
  cpuThreads: number | null;
  deviceMemoryGb: number | null;
}

export function inspectBrowserCapabilities(
  env: BrowserEnvironmentInput
): BrowserCompatibilitySummary {
  const hasWebCodecs = env.hasVideoEncoder && env.hasAudioEncoder;

  const checks: BrowserCapabilityCheck[] = [
    {
      id: 'webcodecs',
      label: 'WebCodecs (Xuất MP4 trực tiếp)',
      supported: hasWebCodecs,
      statusText: hasWebCodecs ? 'Sẵn sàng (MP4)' : 'Dự phòng WebM',
    },
    {
      id: 'wasm',
      label: 'WebAssembly (Giọng AI .ONNX)',
      supported: env.hasWebAssembly,
      statusText: env.hasWebAssembly ? 'Hỗ trợ' : 'Không hỗ trợ',
    },
    {
      id: 'indexeddb',
      label: 'IndexedDB (Kho lưu Offline)',
      supported: env.hasIndexedDb,
      statusText: env.hasIndexedDb ? 'Sẵn sàng' : 'Bị hạn chế',
    },
    {
      id: 'webaudio',
      label: 'Web Audio API (Xử lý & chuẩn hóa)',
      supported: env.hasAudioContext,
      statusText: env.hasAudioContext ? 'Sẵn sàng' : 'Không hỗ trợ',
    },
  ];

  const supportedCount = checks.filter((item) => item.supported).length;
  const cpuThreads =
    typeof env.hardwareConcurrency === 'number' && env.hardwareConcurrency > 0
      ? Math.round(env.hardwareConcurrency)
      : null;
  const deviceMemoryGb =
    typeof env.deviceMemoryGb === 'number' && env.deviceMemoryGb > 0
      ? env.deviceMemoryGb
      : null;

  return {
    checks,
    supportedCount,
    totalCount: checks.length,
    meetsMinimum: env.hasWebAssembly && env.hasAudioContext,
    meetsRecommendedExport:
      hasWebCodecs && env.hasWebAssembly && env.hasIndexedDb && env.hasAudioContext,
    cpuThreads,
    deviceMemoryGb,
  };
}

export function readCurrentBrowserEnvironment(): BrowserEnvironmentInput {
  const g = globalThis as Record<string, unknown>;
  const nav =
    typeof navigator !== 'undefined'
      ? (navigator as Navigator & { deviceMemory?: number })
      : undefined;

  return {
    hasVideoEncoder: typeof g.VideoEncoder === 'function',
    hasAudioEncoder: typeof g.AudioEncoder === 'function',
    hasWebAssembly: typeof WebAssembly === 'object' && WebAssembly !== null,
    hasIndexedDb: typeof g.indexedDB !== 'undefined',
    hasAudioContext:
      typeof g.AudioContext === 'function' || typeof g.webkitAudioContext === 'function',
    hardwareConcurrency: nav?.hardwareConcurrency ?? null,
    deviceMemoryGb: nav?.deviceMemory ?? null,
  };
}
