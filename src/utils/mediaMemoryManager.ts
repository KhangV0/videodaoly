export const MEDIA_CACHE_CLEANUP_INTERVAL_MS = 30 * 60 * 1000;

export interface TrackedMediaAssetLike {
  url: string;
  thumbUrl?: string;
}

export interface MediaLifecycleStats {
  activeCount: number;
  weakCount: number;
  trackedBlobUrlCount: number;
  revokedCount: number;
}

export interface WeakMediaLifecycleOptions {
  revokeObjectUrl?: (url: string) => void;
  disposeElement?: (element: unknown) => void;
  onAutoFinalize?: (url: string) => void;
  objectUrlRegistry?: ObjectUrlRegistry;
}

const defaultRevokeObjectUrl = (url: string): void => {
  if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // ignore invalid or already-revoked object URLs
    }
  }
};

export function isBlobObjectUrl(url?: string | null): url is string {
  return typeof url === 'string' && url.startsWith('blob:');
}

export function collectActiveMediaUrls(
  images: readonly TrackedMediaAssetLike[],
  mediaOverrides: Record<number, TrackedMediaAssetLike | undefined>
): Set<string> {
  const urls = new Set<string>();
  for (const item of images) {
    if (item?.url) urls.add(item.url);
    if (isBlobObjectUrl(item?.thumbUrl)) urls.add(item.thumbUrl);
  }
  for (const item of Object.values(mediaOverrides)) {
    if (!item) continue;
    if (item.url) urls.add(item.url);
    if (isBlobObjectUrl(item.thumbUrl)) urls.add(item.thumbUrl);
  }
  return urls;
}

export function disposeMediaElement(element: unknown): void {
  if (!element || typeof element !== 'object') return;
  const el = element as {
    tagName?: string;
    pause?: () => void;
    load?: () => void;
    removeAttribute?: (name: string) => void;
    src?: string;
    onload?: unknown;
    onerror?: unknown;
    onloadeddata?: unknown;
    onended?: unknown;
  };

  try {
    el.onload = null;
    el.onerror = null;
    el.onloadeddata = null;
    el.onended = null;
  } catch {
    // ignore readonly properties on mocked elements
  }

  const isVideoOrAudio =
    el.tagName === 'VIDEO' ||
    el.tagName === 'AUDIO' ||
    (typeof el.pause === 'function' && typeof el.load === 'function');

  if (isVideoOrAudio) {
    try {
      el.pause?.();
    } catch {
      // ignore pause errors
    }
    try {
      el.removeAttribute?.('src');
    } catch {
      // ignore
    }
    try {
      if ('src' in el) el.src = '';
    } catch {
      // ignore
    }
    try {
      el.load?.();
    } catch {
      // ignore load reset errors
    }
    return;
  }

  try {
    el.removeAttribute?.('src');
  } catch {
    // ignore
  }
  try {
    if ('src' in el) el.src = '';
  } catch {
    // ignore
  }
}

export class ObjectUrlRegistry {
  private readonly urls = new Set<string>();
  private readonly revokeFn: (url: string) => void;
  private revokedCountValue = 0;

  constructor(revokeObjectUrl: (url: string) => void = defaultRevokeObjectUrl) {
    this.revokeFn = revokeObjectUrl;
  }

  register(url?: string | null): string | null {
    if (!isBlobObjectUrl(url)) return null;
    this.urls.add(url);
    return url;
  }

  has(url: string): boolean {
    return this.urls.has(url);
  }

  reconcile(activeUrls: ReadonlySet<string>): string[] {
    const revoked: string[] = [];
    for (const url of Array.from(this.urls)) {
      if (!activeUrls.has(url)) {
        this.urls.delete(url);
        this.revokeFn(url);
        this.revokedCountValue += 1;
        revoked.push(url);
      }
    }
    return revoked;
  }

  revoke(url?: string | null): boolean {
    if (!isBlobObjectUrl(url)) return false;
    const existed = this.urls.delete(url);
    this.revokeFn(url);
    this.revokedCountValue += 1;
    return existed;
  }

  revokeAll(): string[] {
    const revoked = Array.from(this.urls);
    this.urls.clear();
    for (const url of revoked) {
      this.revokeFn(url);
      this.revokedCountValue += 1;
    }
    return revoked;
  }

  getManagedUrls(): string[] {
    return Array.from(this.urls);
  }

  get size(): number {
    return this.urls.size;
  }

  get revokedCount(): number {
    return this.revokedCountValue;
  }
}

export class WeakMediaLifecycleManager<T extends object> {
  private readonly activeElements = new Map<string, T>();
  private readonly weakElements = new Map<string, WeakRef<T>>();
  private readonly finalizationTokens = new Map<string, object>();
  private readonly trackedBlobUrls = new Set<string>();
  private readonly revokeFn: (url: string) => void;
  private readonly disposeFn: (element: unknown) => void;
  private readonly registry: FinalizationRegistry<{ url: string }> | null;
  private revokedCountValue = 0;

  private readonly objectUrlRegistry?: ObjectUrlRegistry;

  constructor(options: WeakMediaLifecycleOptions = {}) {
    this.objectUrlRegistry = options.objectUrlRegistry;
    this.revokeFn =
      options.revokeObjectUrl ??
      (options.objectUrlRegistry
        ? (url: string) => {
            options.objectUrlRegistry!.revoke(url);
          }
        : defaultRevokeObjectUrl);
    this.disposeFn = options.disposeElement ?? disposeMediaElement;
    if (typeof FinalizationRegistry !== 'undefined') {
      this.registry = new FinalizationRegistry<{ url: string }>((held) => {
        const currentRef = this.weakElements.get(held.url);
        if (currentRef && currentRef.deref() === undefined) {
          this.weakElements.delete(held.url);
          this.finalizationTokens.delete(held.url);
        }
        if (
          isBlobObjectUrl(held.url) &&
          this.trackedBlobUrls.has(held.url) &&
          !this.activeElements.has(held.url)
        ) {
          this.trackedBlobUrls.delete(held.url);
          this.revokeFn(held.url);
          this.revokedCountValue += 1;
          options.onAutoFinalize?.(held.url);
        }
      });
    } else {
      this.registry = null;
    }
  }

  trackBlobUrl(url?: string | null): void {
    if (isBlobObjectUrl(url)) {
      this.trackedBlobUrls.add(url);
      this.objectUrlRegistry?.register(url);
    }
  }

  hasTrackedBlobUrl(url: string): boolean {
    return this.trackedBlobUrls.has(url);
  }

  set(url: string, element: T, pinStrong = true): void {
    if (isBlobObjectUrl(url)) {
      this.trackedBlobUrls.add(url);
      this.objectUrlRegistry?.register(url);
    }
    const prevToken = this.finalizationTokens.get(url);
    if (prevToken && this.registry) {
      this.registry.unregister(prevToken);
      this.finalizationTokens.delete(url);
    }

    if (pinStrong) {
      this.activeElements.set(url, element);
    } else {
      this.activeElements.delete(url);
    }

    this.weakElements.set(url, new WeakRef(element));
    if (this.registry) {
      const token = {};
      this.finalizationTokens.set(url, token);
      this.registry.register(element, { url }, token);
    }
  }

  get(url: string, pinIfAlive = true): T | undefined {
    const active = this.activeElements.get(url);
    if (active) return active;

    const weak = this.weakElements.get(url);
    if (!weak) return undefined;

    const deref = weak.deref();
    if (!deref) {
      this.weakElements.delete(url);
      this.finalizationTokens.delete(url);
      return undefined;
    }

    if (pinIfAlive) {
      this.activeElements.set(url, deref);
    }
    return deref;
  }

  hasActive(url: string): boolean {
    return this.activeElements.has(url);
  }

  getWeakRef(url: string): WeakRef<T> | undefined {
    return this.weakElements.get(url);
  }

  reconcileActiveUrls(activeUrls: ReadonlySet<string>): {
    revokedUrls: string[];
    disposedUrls: string[];
    demotedToWeakUrls: string[];
  } {
    const revokedUrls: string[] = [];
    const disposedUrls: string[] = [];
    const demotedToWeakUrls: string[] = [];

    for (const url of Array.from(this.activeElements.keys())) {
      if (activeUrls.has(url)) continue;
      const el = this.activeElements.get(url);
      this.activeElements.delete(url);

      if (isBlobObjectUrl(url)) {
        const token = this.finalizationTokens.get(url);
        if (token && this.registry) {
          this.registry.unregister(token);
        }
        this.finalizationTokens.delete(url);
        this.weakElements.delete(url);
        if (el) {
          this.disposeFn(el);
          disposedUrls.push(url);
        }
      } else {
        // Non-blob static URL: release strong reference so GC can reclaim via WeakRef when under memory pressure
        demotedToWeakUrls.push(url);
      }
    }

    for (const url of Array.from(this.trackedBlobUrls)) {
      if (activeUrls.has(url)) continue;
      this.trackedBlobUrls.delete(url);
      const token = this.finalizationTokens.get(url);
      if (token && this.registry) {
        this.registry.unregister(token);
      }
      this.finalizationTokens.delete(url);
      const weakEl = this.weakElements.get(url)?.deref();
      if (weakEl) {
        this.disposeFn(weakEl);
        if (!disposedUrls.includes(url)) {
          disposedUrls.push(url);
        }
      }
      this.weakElements.delete(url);
      this.revokeFn(url);
      this.revokedCountValue += 1;
      revokedUrls.push(url);
    }

    // Opportunistically prune dead WeakRefs
    for (const [url, ref] of Array.from(this.weakElements.entries())) {
      if (ref.deref() === undefined) {
        this.weakElements.delete(url);
        this.finalizationTokens.delete(url);
      }
    }

    return { revokedUrls, disposedUrls, demotedToWeakUrls };
  }

  syncIntoMap(targetMap: Map<string, T>): void {
    for (const existingUrl of Array.from(targetMap.keys())) {
      if (!this.activeElements.has(existingUrl)) {
        targetMap.delete(existingUrl);
      }
    }
    for (const [url, el] of this.activeElements.entries()) {
      targetMap.set(url, el);
    }
  }

  disposeAll(): { revokedUrls: string[]; disposedCount: number } {
    const disposedElements = new Set<T>();
    for (const el of this.activeElements.values()) {
      if (!disposedElements.has(el)) {
        disposedElements.add(el);
        this.disposeFn(el);
      }
    }
    for (const ref of this.weakElements.values()) {
      const el = ref.deref();
      if (el && !disposedElements.has(el)) {
        disposedElements.add(el);
        this.disposeFn(el);
      }
    }
    for (const token of this.finalizationTokens.values()) {
      this.registry?.unregister(token);
    }

    const revokedUrls = Array.from(this.trackedBlobUrls);
    for (const url of revokedUrls) {
      this.revokeFn(url);
      this.revokedCountValue += 1;
    }

    this.activeElements.clear();
    this.weakElements.clear();
    this.finalizationTokens.clear();
    this.trackedBlobUrls.clear();

    return { revokedUrls, disposedCount: disposedElements.size };
  }

  getStats(): MediaLifecycleStats {
    let aliveWeakCount = 0;
    for (const ref of this.weakElements.values()) {
      if (ref.deref() !== undefined) aliveWeakCount += 1;
    }
    return {
      activeCount: this.activeElements.size,
      weakCount: aliveWeakCount,
      trackedBlobUrlCount: this.trackedBlobUrls.size,
      revokedCount: this.revokedCountValue,
    };
  }
}

export function pruneMapByAllowedKeys<V>(
  source: ReadonlyMap<string, V>,
  allowedKeys: Iterable<string>
): { map: Map<string, V>; removedKeys: string[] } {
  const allowed = allowedKeys instanceof Set ? allowedKeys : new Set(allowedKeys);
  const next = new Map<string, V>();
  const removedKeys: string[] = [];

  for (const [k, v] of source.entries()) {
    if (allowed.has(k)) {
      next.set(k, v);
    } else {
      removedKeys.push(k);
    }
  }

  return { map: next, removedKeys };
}

export function pruneOrphanMediaOverrides<T extends TrackedMediaAssetLike>(
  overrides: Record<number, T>,
  activeSceneCount: number
): { next: Record<number, T>; removed: T[] } {
  if (activeSceneCount <= 0) {
    return { next: overrides, removed: [] };
  }
  const next: Record<number, T> = {};
  const removed: T[] = [];
  let changed = false;

  for (const [rawIdx, asset] of Object.entries(overrides)) {
    const idx = Number(rawIdx);
    if (Number.isInteger(idx) && idx >= 0 && idx < activeSceneCount) {
      next[idx] = asset;
    } else {
      changed = true;
      if (asset) removed.push(asset);
    }
  }

  return changed ? { next, removed } : { next: overrides, removed: [] };
}

export interface ClearExpiredMediaCacheParams<T extends object> {
  mediaLifecycle: WeakMediaLifecycleManager<T>;
  mediaCache: Map<string, T>;
  activeMediaUrls: ReadonlySet<string>;
  objectUrlRegistry?: ObjectUrlRegistry;
  activeExportUrls?: ReadonlySet<string>;
  revokeObjectUrl?: (url: string) => void;
  nowMs?: number;
}

export interface ClearExpiredMediaCacheResult {
  revokedUrls: string[];
  removedCacheKeys: string[];
  demotedToWeakUrls: string[];
  prunedRegistryUrls: string[];
  checkedAt: number;
}

export function clearExpiredMediaCache<T extends object>({
  mediaLifecycle,
  mediaCache,
  activeMediaUrls,
  objectUrlRegistry,
  activeExportUrls,
  revokeObjectUrl = defaultRevokeObjectUrl,
  nowMs = Date.now(),
}: ClearExpiredMediaCacheParams<T>): ClearExpiredMediaCacheResult {
  const revokedSet = new Set<string>();
  const removedCacheKeys: string[] = [];

  for (const [url, element] of Array.from(mediaCache.entries())) {
    const stillReferenced =
      mediaLifecycle.hasActive(url) && activeMediaUrls.has(url);
    if (stillReferenced) continue;

    disposeMediaElement(element);
    mediaCache.delete(url);
    removedCacheKeys.push(url);

    if (isBlobObjectUrl(url) && !mediaLifecycle.hasTrackedBlobUrl(url)) {
      if (objectUrlRegistry) {
        objectUrlRegistry.revoke(url);
      } else {
        revokeObjectUrl(url);
      }
      revokedSet.add(url);
    }
  }

  const reconciled = mediaLifecycle.reconcileActiveUrls(activeMediaUrls);
  for (const url of reconciled.revokedUrls) {
    revokedSet.add(url);
  }

  mediaLifecycle.syncIntoMap(mediaCache);

  const prunedRegistryUrls: string[] = [];
  if (objectUrlRegistry) {
    const allowedRegistryUrls = new Set<string>();
    for (const url of activeMediaUrls) {
      if (
        isBlobObjectUrl(url) &&
        (mediaLifecycle.hasActive(url) || mediaLifecycle.hasTrackedBlobUrl(url))
      ) {
        allowedRegistryUrls.add(url);
      }
    }
    if (activeExportUrls) {
      for (const url of activeExportUrls) {
        if (isBlobObjectUrl(url)) {
          allowedRegistryUrls.add(url);
        }
      }
    }
    const pruned = objectUrlRegistry.reconcile(allowedRegistryUrls);
    for (const url of pruned) {
      prunedRegistryUrls.push(url);
      revokedSet.add(url);
    }
  }

  return {
    revokedUrls: Array.from(revokedSet),
    removedCacheKeys,
    demotedToWeakUrls: reconciled.demotedToWeakUrls,
    prunedRegistryUrls,
    checkedAt: nowMs,
  };
}

export type MediaElementCacheStatus =
  | 'ready'
  | 'playing'
  | 'loading'
  | 'ended'
  | 'error';

export interface MediaCacheElementDebugItem {
  url: string;
  kind: 'image' | 'video' | 'other';
  status: MediaElementCacheStatus;
  statusLabel: string;
  detail: string;
  isBlob: boolean;
  inLifecycleActive: boolean;
  weakRefAlive: boolean;
}

export interface MediaMemoryDebugSnapshot {
  managedObjectUrlCount: number;
  revokedObjectUrlCount: number;
  managedObjectUrls: string[];
  cachedElementCount: number;
  lifecycleActiveCount: number;
  lifecycleWeakAliveCount: number;
  elements: MediaCacheElementDebugItem[];
  capturedAt: number;
}

interface InspectableMediaLike {
  tagName?: string;
  complete?: boolean;
  naturalWidth?: number;
  naturalHeight?: number;
  readyState?: number;
  videoWidth?: number;
  videoHeight?: number;
  duration?: number;
  paused?: boolean;
  ended?: boolean;
  error?: unknown;
}

export function inspectMediaMemoryDebugSnapshot<T extends object>(params: {
  objectUrlRegistry: ObjectUrlRegistry;
  mediaCache: ReadonlyMap<string, T>;
  mediaLifecycle: WeakMediaLifecycleManager<T>;
  nowMs?: number;
}): MediaMemoryDebugSnapshot {
  const { objectUrlRegistry, mediaCache, mediaLifecycle, nowMs = Date.now() } = params;
  const stats = mediaLifecycle.getStats();
  const elements: MediaCacheElementDebugItem[] = [];

  for (const [url, rawEl] of mediaCache.entries()) {
    const el = rawEl as unknown as InspectableMediaLike;
    const isVideo =
      el?.tagName === 'VIDEO' ||
      (typeof el?.readyState === 'number' && !('naturalWidth' in el)) ||
      'videoWidth' in (el ?? {});
    const isImage =
      !isVideo &&
      (el?.tagName === 'IMG' ||
        'complete' in (el ?? {}) ||
        'naturalWidth' in (el ?? {}));

    let kind: 'image' | 'video' | 'other' = 'other';
    let status: MediaElementCacheStatus = 'ready';
    let statusLabel = 'Sẵn sàng';
    let detail = '';

    if (isVideo) {
      kind = 'video';
      const readyState = el.readyState ?? 0;
      const w = el.videoWidth ?? 0;
      const h = el.videoHeight ?? 0;
      const durText =
        typeof el.duration === 'number' && Number.isFinite(el.duration) && el.duration > 0
          ? ` · ${el.duration.toFixed(1)}s`
          : '';
      if (el.error) {
        status = 'error';
        statusLabel = 'Lỗi tải';
      } else if (el.ended) {
        status = 'ended';
        statusLabel = 'Đã phát xong';
      } else if (readyState >= 2) {
        status = el.paused === false ? 'playing' : 'ready';
        statusLabel = el.paused === false ? 'Đang phát' : 'Sẵn sàng';
      } else {
        status = 'loading';
        statusLabel = 'Đang nạp buffer';
      }
      detail = `${w}×${h} · readyState=${readyState}${durText}`;
    } else if (isImage) {
      kind = 'image';
      const w = el.naturalWidth ?? 0;
      const h = el.naturalHeight ?? 0;
      const complete = Boolean(el.complete);
      if (complete && w > 0) {
        status = 'ready';
        statusLabel = 'Sẵn sàng';
      } else if (complete && w === 0) {
        status = 'error';
        statusLabel = 'Lỗi ảnh';
      } else {
        status = 'loading';
        statusLabel = 'Đang tải';
      }
      detail = `${w}×${h} · complete=${complete}`;
    } else {
      status = 'ready';
      statusLabel = 'Đã lưu cache';
      detail = 'MediaElement';
    }

    elements.push({
      url,
      kind,
      status,
      statusLabel,
      detail,
      isBlob: isBlobObjectUrl(url),
      inLifecycleActive: mediaLifecycle.hasActive(url),
      weakRefAlive: mediaLifecycle.getWeakRef(url)?.deref() !== undefined,
    });
  }

  return {
    managedObjectUrlCount: objectUrlRegistry.size,
    revokedObjectUrlCount: objectUrlRegistry.revokedCount,
    managedObjectUrls: objectUrlRegistry.getManagedUrls(),
    cachedElementCount: mediaCache.size,
    lifecycleActiveCount: stats.activeCount,
    lifecycleWeakAliveCount: stats.weakCount,
    elements,
    capturedAt: nowMs,
  };
}
