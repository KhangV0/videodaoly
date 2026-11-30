import { computeScriptSignature } from './freeScriptGenerator';
import type { ScriptLanguageKey } from './scriptPerspective';

export type ContentTrackerStatus = 'draft' | 'exported' | 'posted';

export interface ContentTrackerEntry {
  id: string;
  hookText: string;
  scriptText: string;
  hookSignature: string;
  scriptSignature: string;
  lineSignatures: string[];
  topicKey: string;
  scriptLanguage: ScriptLanguageKey;
  channelName: string;
  aspectRatio?: string;
  lineCount: number;
  durationSec: number;
  status: ContentTrackerStatus;
  note: string;
  createdAt: number;
  updatedAt: number;
  exportedAt?: number;
  postedAt?: number;
}

export interface CreateTrackerEntryInput {
  hookText: string;
  scriptText: string;
  topicKey?: string;
  scriptLanguage?: ScriptLanguageKey;
  channelName?: string;
  aspectRatio?: string;
  lineCount?: number;
  durationSec?: number;
  status?: ContentTrackerStatus;
  note?: string;
  now?: number;
}

export interface DuplicateMatchResult {
  matchedEntry: ContentTrackerEntry;
  matchType: 'exact-script' | 'same-hook' | 'high-overlap';
  similarityPct: number;
  reasonLabel: string;
}

export interface ContentTrackerFilter {
  query?: string;
  status?: 'all' | ContentTrackerStatus;
  language?: 'all' | ScriptLanguageKey;
  channel?: string;
}

export interface ContentTrackerStats {
  total: number;
  draft: number;
  exported: number;
  posted: number;
  channels: string[];
}

export const CONTENT_TRACKER_STORAGE_KEY = 'daoly_content_tracker_v1';
export const CONTENT_TRACKER_MAX_ENTRIES = 1500;

export function isValidContentTrackerStatus(
  value: unknown
): value is ContentTrackerStatus {
  return value === 'draft' || value === 'exported' || value === 'posted';
}

export function normalizeHookSignature(hookText: string): string {
  return hookText
    .replace(/\*+/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

export function normalizeTrackerLine(line: string): string {
  return line
    .replace(/\[(?:ngừng|ngung|pause)\s*\d+(?:[.,]\d+)?s?\]/gi, ' ')
    .replace(/\[(?:thở\s*dài|tho\s*dai|sigh)\]/gi, ' ')
    .replace(/^\s*(?:HOOK|TIÊU ĐỀ)\s*[:：\-–]\s*/i, '')
    .replace(/\*+/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

export function computeTrackerLineSignatures(scriptText: string): string[] {
  const lines = scriptText
    .split(/\r?\n/)
    .map((l) => normalizeTrackerLine(l))
    .filter((l) => l.length >= 6);
  return Array.from(new Set(lines));
}

function countEffectiveScriptLines(scriptText: string): number {
  return scriptText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !/^(?:HOOK|TIÊU ĐỀ)\s*[:：\-–]/i.test(l)).length;
}

export function createTrackerEntry(
  input: CreateTrackerEntryInput
): ContentTrackerEntry {
  const now = typeof input.now === 'number' && Number.isFinite(input.now) ? input.now : Date.now();
  const status: ContentTrackerStatus = isValidContentTrackerStatus(input.status)
    ? input.status
    : 'draft';
  const hookText = input.hookText.trim();
  const scriptText = input.scriptText.trim();
  const lineCount =
    typeof input.lineCount === 'number' && Number.isFinite(input.lineCount) && input.lineCount > 0
      ? Math.round(input.lineCount)
      : countEffectiveScriptLines(scriptText);
  const durationSec =
    typeof input.durationSec === 'number' && Number.isFinite(input.durationSec) && input.durationSec >= 0
      ? Math.round(input.durationSec * 10) / 10
      : 0;
  const channelName = (input.channelName ?? '').trim() || 'Kênh mặc định';

  return {
    id: `ct-${now}-${Math.random().toString(36).slice(2, 7)}`,
    hookText,
    scriptText,
    hookSignature: normalizeHookSignature(hookText),
    scriptSignature: computeScriptSignature(scriptText),
    lineSignatures: computeTrackerLineSignatures(scriptText),
    topicKey: (input.topicKey ?? 'all').trim() || 'all',
    scriptLanguage:
      input.scriptLanguage === 'en' || input.scriptLanguage === 'bilingual'
        ? input.scriptLanguage
        : 'vi',
    channelName,
    aspectRatio: input.aspectRatio,
    lineCount,
    durationSec,
    status,
    note: (input.note ?? '').trim(),
    createdAt: now,
    updatedAt: now,
    ...(status === 'exported' || status === 'posted' ? { exportedAt: now } : {}),
    ...(status === 'posted' ? { postedAt: now } : {}),
  };
}

export function upsertContentTrackerEntry(
  entries: ContentTrackerEntry[],
  input: CreateTrackerEntryInput,
  options?: { forceNew?: boolean }
): {
  entries: ContentTrackerEntry[];
  entry: ContentTrackerEntry;
  updatedExisting: boolean;
} {
  const fresh = createTrackerEntry(input);
  const normalizedChannel = fresh.channelName.toLowerCase();

  if (!options?.forceNew && fresh.scriptSignature) {
    const existingIdx = entries.findIndex(
      (item) =>
        item.scriptSignature === fresh.scriptSignature &&
        item.channelName.trim().toLowerCase() === normalizedChannel
    );
    if (existingIdx !== -1) {
      const prev = entries[existingIdx];
      const nextStatus: ContentTrackerStatus =
        fresh.status === 'posted' || prev.status === 'posted'
          ? 'posted'
          : fresh.status === 'exported' || prev.status === 'exported'
          ? 'exported'
          : 'draft';

      const merged: ContentTrackerEntry = {
        ...prev,
        hookText: fresh.hookText || prev.hookText,
        hookSignature: fresh.hookSignature || prev.hookSignature,
        scriptText: fresh.scriptText || prev.scriptText,
        lineSignatures:
          fresh.lineSignatures.length > 0 ? fresh.lineSignatures : prev.lineSignatures,
        topicKey: fresh.topicKey || prev.topicKey,
        scriptLanguage: fresh.scriptLanguage,
        aspectRatio: fresh.aspectRatio ?? prev.aspectRatio,
        lineCount: fresh.lineCount || prev.lineCount,
        durationSec: fresh.durationSec > 0 ? fresh.durationSec : prev.durationSec,
        status: nextStatus,
        note: fresh.note || prev.note,
        updatedAt: fresh.updatedAt,
        exportedAt:
          nextStatus === 'exported' || nextStatus === 'posted'
            ? fresh.exportedAt ?? prev.exportedAt ?? fresh.updatedAt
            : prev.exportedAt,
        postedAt:
          nextStatus === 'posted'
            ? fresh.postedAt ?? prev.postedAt ?? fresh.updatedAt
            : prev.postedAt,
      };
      const rest = entries.filter((_, idx) => idx !== existingIdx);
      return {
        entries: [merged, ...rest].slice(0, CONTENT_TRACKER_MAX_ENTRIES),
        entry: merged,
        updatedExisting: true,
      };
    }
  }

  return {
    entries: [fresh, ...entries].slice(0, CONTENT_TRACKER_MAX_ENTRIES),
    entry: fresh,
    updatedExisting: false,
  };
}

export function updateTrackerEntryStatus(
  entries: ContentTrackerEntry[],
  id: string,
  status: ContentTrackerStatus,
  now = Date.now()
): ContentTrackerEntry[] {
  return entries.map((item) => {
    if (item.id !== id) return item;
    return {
      ...item,
      status,
      updatedAt: now,
      exportedAt:
        status === 'exported' || status === 'posted'
          ? item.exportedAt ?? now
          : item.exportedAt,
      postedAt: status === 'posted' ? item.postedAt ?? now : undefined,
    };
  });
}

export function updateTrackerEntryNote(
  entries: ContentTrackerEntry[],
  id: string,
  note: string,
  now = Date.now()
): ContentTrackerEntry[] {
  const cleaned = note.slice(0, 300);
  return entries.map((item) =>
    item.id === id ? { ...item, note: cleaned, updatedAt: now } : item
  );
}

export function deleteTrackerEntry(
  entries: ContentTrackerEntry[],
  id: string
): ContentTrackerEntry[] {
  return entries.filter((item) => item.id !== id);
}

export function findDuplicateContentMatch(
  entries: ContentTrackerEntry[],
  hookText: string,
  scriptText: string
): DuplicateMatchResult | null {
  if (entries.length === 0) return null;
  const curScriptSig = scriptText.trim() ? computeScriptSignature(scriptText) : '';
  const curHookSig = normalizeHookSignature(hookText);
  const curLineSigs = computeTrackerLineSignatures(scriptText);

  if (curScriptSig) {
    const exact = entries.find((e) => e.scriptSignature === curScriptSig);
    if (exact) {
      return {
        matchedEntry: exact,
        matchType: 'exact-script',
        similarityPct: 100,
        reasonLabel: 'Trùng 100% nội dung kịch bản',
      };
    }
  }

  if (curHookSig.length >= 8) {
    const hookHit = entries.find((e) => e.hookSignature === curHookSig);
    if (hookHit) {
      return {
        matchedEntry: hookHit,
        matchType: 'same-hook',
        similarityPct: 95,
        reasonLabel: 'Trùng Tiêu đề Hook mở đầu',
      };
    }
  }

  if (curLineSigs.length >= 2) {
    const curSet = new Set(curLineSigs);
    let bestMatch: DuplicateMatchResult | null = null;
    for (const entry of entries) {
      if (entry.lineSignatures.length < 2) continue;
      let shared = 0;
      for (const ln of entry.lineSignatures) {
        if (curSet.has(ln)) shared += 1;
      }
      if (shared < 2) continue;
      const denom = Math.max(curLineSigs.length, entry.lineSignatures.length);
      const ratio = shared / Math.max(1, denom);
      if (ratio >= 0.5) {
        const pct = Math.min(99, Math.round(ratio * 100));
        if (!bestMatch || pct > bestMatch.similarityPct) {
          bestMatch = {
            matchedEntry: entry,
            matchType: 'high-overlap',
            similarityPct: pct,
            reasonLabel: `Trùng ${shared}/${denom} câu (${pct}%)`,
          };
        }
      }
    }
    if (bestMatch) return bestMatch;
  }

  return null;
}

export function collectTrackerExclusions(entries: ContentTrackerEntry[]): {
  excludeSignatures: string[];
  excludeHooks: string[];
} {
  const sigSet = new Set<string>();
  const hookSet = new Set<string>();
  for (const e of entries) {
    if (e.scriptSignature) sigSet.add(e.scriptSignature);
    if (e.hookText.trim()) hookSet.add(e.hookText.trim());
  }
  return {
    excludeSignatures: Array.from(sigSet),
    excludeHooks: Array.from(hookSet),
  };
}

export function filterTrackerEntries(
  entries: ContentTrackerEntry[],
  filter: ContentTrackerFilter
): ContentTrackerEntry[] {
  const query = (filter.query ?? '').trim().toLowerCase();
  const status = filter.status ?? 'all';
  const language = filter.language ?? 'all';
  const channel = (filter.channel ?? '').trim();

  return entries.filter((item) => {
    if (status !== 'all' && item.status !== status) return false;
    if (language !== 'all' && item.scriptLanguage !== language) return false;
    if (channel && channel !== 'all' && item.channelName !== channel) return false;
    if (query) {
      const haystack = [
        item.hookText,
        item.scriptText,
        item.channelName,
        item.note,
        item.topicKey,
      ]
        .join('\n')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

export function computeTrackerStats(
  entries: ContentTrackerEntry[]
): ContentTrackerStats {
  let draft = 0;
  let exported = 0;
  let posted = 0;
  const channelSet = new Set<string>();

  for (const item of entries) {
    if (item.status === 'posted') posted += 1;
    else if (item.status === 'exported') exported += 1;
    else draft += 1;
    if (item.channelName.trim()) {
      channelSet.add(item.channelName.trim());
    }
  }

  return {
    total: entries.length,
    draft,
    exported,
    posted,
    channels: Array.from(channelSet),
  };
}

export function formatTrackerStatusLabel(status: ContentTrackerStatus): string {
  if (status === 'posted') return 'Đã đăng';
  if (status === 'exported') return 'Đã xuất';
  return 'Nháp';
}

function sanitizeParsedTrackerEntry(raw: unknown): ContentTrackerEntry | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const hookText = typeof obj.hookText === 'string' ? obj.hookText.trim() : '';
  const scriptText = typeof obj.scriptText === 'string' ? obj.scriptText.trim() : '';
  if (!hookText && !scriptText) return null;

  const createdAt =
    typeof obj.createdAt === 'number' && Number.isFinite(obj.createdAt)
      ? obj.createdAt
      : Date.now();
  const updatedAt =
    typeof obj.updatedAt === 'number' && Number.isFinite(obj.updatedAt)
      ? obj.updatedAt
      : createdAt;
  const status: ContentTrackerStatus = isValidContentTrackerStatus(obj.status)
    ? obj.status
    : 'draft';

  return {
    id:
      typeof obj.id === 'string' && obj.id.trim()
        ? obj.id.trim()
        : `ct-${createdAt}-${Math.random().toString(36).slice(2, 7)}`,
    hookText,
    scriptText,
    hookSignature:
      typeof obj.hookSignature === 'string' && obj.hookSignature
        ? obj.hookSignature
        : normalizeHookSignature(hookText),
    scriptSignature:
      typeof obj.scriptSignature === 'string' && obj.scriptSignature
        ? obj.scriptSignature
        : computeScriptSignature(scriptText),
    lineSignatures: Array.isArray(obj.lineSignatures)
      ? obj.lineSignatures.filter((x): x is string => typeof x === 'string')
      : computeTrackerLineSignatures(scriptText),
    topicKey: typeof obj.topicKey === 'string' && obj.topicKey ? obj.topicKey : 'all',
    scriptLanguage:
      obj.scriptLanguage === 'en' || obj.scriptLanguage === 'bilingual'
        ? obj.scriptLanguage
        : 'vi',
    channelName:
      typeof obj.channelName === 'string' && obj.channelName.trim()
        ? obj.channelName.trim()
        : 'Kênh mặc định',
    aspectRatio: typeof obj.aspectRatio === 'string' ? obj.aspectRatio : undefined,
    lineCount:
      typeof obj.lineCount === 'number' && Number.isFinite(obj.lineCount) && obj.lineCount > 0
        ? Math.round(obj.lineCount)
        : countEffectiveScriptLines(scriptText),
    durationSec:
      typeof obj.durationSec === 'number' && Number.isFinite(obj.durationSec) && obj.durationSec >= 0
        ? Math.round(obj.durationSec * 10) / 10
        : 0,
    status,
    note: typeof obj.note === 'string' ? obj.note.slice(0, 300) : '',
    createdAt,
    updatedAt,
    exportedAt:
      typeof obj.exportedAt === 'number' && Number.isFinite(obj.exportedAt)
        ? obj.exportedAt
        : undefined,
    postedAt:
      typeof obj.postedAt === 'number' && Number.isFinite(obj.postedAt)
        ? obj.postedAt
        : undefined,
  };
}

export function serializeTrackerJson(entries: ContentTrackerEntry[]): string {
  return JSON.stringify(
    {
      schema: 'daoly-content-tracker-v1',
      exportedAt: Date.now(),
      entries,
    },
    null,
    2
  );
}

export function parseTrackerJson(raw: string): ContentTrackerEntry[] | null {
  try {
    const parsed = JSON.parse(raw) as unknown;
    const list = Array.isArray(parsed)
      ? parsed
      : parsed &&
        typeof parsed === 'object' &&
        Array.isArray((parsed as { entries?: unknown }).entries)
      ? (parsed as { entries: unknown[] }).entries
      : null;
    if (!list) return null;
    const valid = list
      .map((item) => sanitizeParsedTrackerEntry(item))
      .filter((x): x is ContentTrackerEntry => x !== null)
      .slice(0, CONTENT_TRACKER_MAX_ENTRIES);
    return valid;
  } catch {
    return null;
  }
}

export function loadContentTrackerFromStorage(
  storage: Pick<Storage, 'getItem'> | null | undefined
): ContentTrackerEntry[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(CONTENT_TRACKER_STORAGE_KEY);
    if (!raw) return [];
    return parseTrackerJson(raw) ?? [];
  } catch {
    return [];
  }
}

export function saveContentTrackerToStorage(
  storage: Pick<Storage, 'setItem'> | null | undefined,
  entries: ContentTrackerEntry[]
): void {
  if (!storage) return;
  try {
    storage.setItem(
      CONTENT_TRACKER_STORAGE_KEY,
      JSON.stringify(entries.slice(0, CONTENT_TRACKER_MAX_ENTRIES))
    );
  } catch {
    // ignore storage quota errors
  }
}
