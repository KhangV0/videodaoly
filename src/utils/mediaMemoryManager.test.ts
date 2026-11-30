import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MEDIA_CACHE_CLEANUP_INTERVAL_MS,
  ObjectUrlRegistry,
  WeakMediaLifecycleManager,
  clearExpiredMediaCache,
  collectActiveMediaUrls,
  disposeMediaElement,
  inspectMediaMemoryDebugSnapshot,
  isBlobObjectUrl,
  pruneMapByAllowedKeys,
  pruneOrphanMediaOverrides,
} from './mediaMemoryManager';

test('isBlobObjectUrl identifies blob URLs safely', () => {
  assert.equal(isBlobObjectUrl('blob:http://localhost:3000/abc-123'), true);
  assert.equal(isBlobObjectUrl('/src/assets/images/sample.jpg'), false);
  assert.equal(isBlobObjectUrl('data:image/jpeg;base64,abc'), false);
  assert.equal(isBlobObjectUrl(undefined), false);
  assert.equal(isBlobObjectUrl(null), false);
});

test('collectActiveMediaUrls merges gallery images and per-scene overrides cleanly', () => {
  const active = collectActiveMediaUrls(
    [
      { url: 'blob:http://localhost/img-1' },
      { url: 'blob:http://localhost/vid-1', thumbUrl: 'data:image/jpeg;base64,xxx' },
      { url: '/src/assets/default.jpg' },
    ],
    {
      0: { url: 'blob:http://localhost/override-0' },
      2: { url: 'blob:http://localhost/img-1' }, // shared across slot
    }
  );

  assert.equal(active.has('blob:http://localhost/img-1'), true);
  assert.equal(active.has('blob:http://localhost/vid-1'), true);
  assert.equal(active.has('blob:http://localhost/override-0'), true);
  assert.equal(active.has('/src/assets/default.jpg'), true);
  // data: URI is not tracked as a blob URL in active set for thumbUrl
  assert.equal(active.has('data:image/jpeg;base64,xxx'), false);
});

test('disposeMediaElement pauses video, clears src, removes attribute, and calls load()', () => {
  let paused = false;
  let loaded = false;
  let removedAttr: string | null = null;
  const mockVideo = {
    tagName: 'VIDEO',
    src: 'blob:http://localhost/video-1',
    onload: () => {},
    onloadeddata: () => {},
    onerror: () => {},
    pause: () => {
      paused = true;
    },
    removeAttribute: (attr: string) => {
      removedAttr = attr;
    },
    load: () => {
      loaded = true;
    },
  };

  disposeMediaElement(mockVideo);

  assert.equal(paused, true);
  assert.equal(loaded, true);
  assert.equal(removedAttr, 'src');
  assert.equal(mockVideo.src, '');
  assert.equal(mockVideo.onloadeddata, null);
  assert.equal(mockVideo.onerror, null);
});

test('WeakMediaLifecycleManager revokes unreferenced blob URLs, disposes elements, and respects shared URLs', () => {
  const revoked: string[] = [];
  const disposed: unknown[] = [];
  const manager = new WeakMediaLifecycleManager<{ tagName: string; src: string }>({
    revokeObjectUrl: (url) => revoked.push(url),
    disposeElement: (el) => disposed.push(el),
  });

  const blobA = 'blob:http://localhost/a';
  const blobB = 'blob:http://localhost/b';
  const staticUrl = '/src/assets/images/static.jpg';

  const elA = { tagName: 'IMG', src: blobA };
  const elB = { tagName: 'VIDEO', src: blobB };
  const elStatic = { tagName: 'IMG', src: staticUrl };

  manager.set(blobA, elA);
  manager.set(blobB, elB);
  manager.set(staticUrl, elStatic);

  // WeakRef retains access while referenced
  assert.equal(manager.getWeakRef(blobA)?.deref(), elA);
  assert.equal(manager.get(blobA), elA);

  // Scene still references blobA (shared override), removes blobB and staticUrl
  const active = collectActiveMediaUrls([], { 0: { url: blobA } });
  const result = manager.reconcileActiveUrls(active);

  assert.deepEqual(result.revokedUrls, [blobB]);
  assert.deepEqual(revoked, [blobB]);
  assert.deepEqual(disposed, [elB]);
  assert.deepEqual(result.demotedToWeakUrls, [staticUrl]);

  // Static element was demoted out of active strong map, but remains accessible via WeakRef if still alive
  assert.equal(manager.hasActive(staticUrl), false);
  assert.equal(manager.getWeakRef(staticUrl)?.deref(), elStatic);
  assert.equal(manager.get(staticUrl), elStatic);
  assert.equal(manager.hasActive(staticUrl), true);

  // blobB was completely removed and revoked
  assert.equal(manager.get(blobB), undefined);

  // Unmount disposeAll revokes remaining blobA
  const allResult = manager.disposeAll();
  assert.deepEqual(allResult.revokedUrls, [blobA]);
  assert.equal(manager.getStats().trackedBlobUrlCount, 0);
  assert.equal(manager.getStats().activeCount, 0);
});

test('WeakMediaLifecycleManager keeps cache map in sync via syncIntoMap', () => {
  const manager = new WeakMediaLifecycleManager<{ id: string }>({
    revokeObjectUrl: () => {},
    disposeElement: () => {},
  });
  const cacheMap = new Map<string, { id: string }>();

  const el1 = { id: '1' };
  const el2 = { id: '2' };
  manager.set('blob:http://localhost/1', el1);
  manager.set('blob:http://localhost/2', el2);
  manager.syncIntoMap(cacheMap);
  assert.equal(cacheMap.size, 2);

  manager.reconcileActiveUrls(new Set(['blob:http://localhost/1']));
  manager.syncIntoMap(cacheMap);
  assert.equal(cacheMap.size, 1);
  assert.equal(cacheMap.get('blob:http://localhost/1'), el1);
  assert.equal(cacheMap.has('blob:http://localhost/2'), false);
});

test('ObjectUrlRegistry tracks export artifacts and revokes replaced/unmounted blob URLs', () => {
  const revoked: string[] = [];
  const registry = new ObjectUrlRegistry((u) => revoked.push(u));

  registry.register('blob:http://localhost/export-1');
  registry.register('blob:http://localhost/export-2');
  registry.register('/static/ignore-me.mp4'); // non-blob ignored

  assert.equal(registry.size, 2);
  registry.reconcile(new Set(['blob:http://localhost/export-2']));
  assert.deepEqual(revoked, ['blob:http://localhost/export-1']);
  assert.equal(registry.size, 1);

  registry.revokeAll();
  assert.deepEqual(revoked, [
    'blob:http://localhost/export-1',
    'blob:http://localhost/export-2',
  ]);
  assert.equal(registry.size, 0);
});

test('pruneMapByAllowedKeys drops deleted voice and BGM audio buffers', () => {
  const audioMap = new Map<string, string>([
    ['voice-1', 'buf-1'],
    ['voice-2', 'buf-2'],
    ['voice-3', 'buf-3'],
  ]);

  const { map: pruned, removedKeys } = pruneMapByAllowedKeys(audioMap, [
    'voice-1',
    'voice-3',
  ]);

  assert.deepEqual(removedKeys, ['voice-2']);
  assert.equal(pruned.has('voice-1'), true);
  assert.equal(pruned.has('voice-2'), false);
  assert.equal(pruned.has('voice-3'), true);
});

test('pruneOrphanMediaOverrides removes overrides beyond current scene count without wiping empty transient state', () => {
  const overrides = {
    0: { url: 'blob:http://localhost/s0' },
    2: { url: 'blob:http://localhost/s2' },
    4: { url: 'blob:http://localhost/s4' },
  };

  // Shrink from 5 scenes to 3 scenes -> index 4 becomes orphaned
  const shrunk = pruneOrphanMediaOverrides(overrides, 3);
  assert.deepEqual(Object.keys(shrunk.next), ['0', '2']);
  assert.deepEqual(
    shrunk.removed.map((r) => r.url),
    ['blob:http://localhost/s4']
  );

  // Empty transient count preserves overrides safely until cleared explicitly
  const transientEmpty = pruneOrphanMediaOverrides(overrides, 0);
  assert.equal(transientEmpty.next, overrides);
  assert.equal(transientEmpty.removed.length, 0);
});

test('clearExpiredMediaCache sweeps orphan Object URLs unreferenced by mediaLifecycleRef and keeps active URLs', () => {
  assert.equal(MEDIA_CACHE_CLEANUP_INTERVAL_MS, 30 * 60 * 1000);

  const revoked: string[] = [];
  const registry = new ObjectUrlRegistry((u) => revoked.push(u));
  const lifecycle = new WeakMediaLifecycleManager<{ tagName: string; src: string }>({
    objectUrlRegistry: registry,
    disposeElement: (el) => disposeMediaElement(el),
  });
  const mediaCache = new Map<string, { tagName: string; src: string }>();

  const activeBlob = 'blob:http://localhost/active-scene';
  const expiredCacheBlob = 'blob:http://localhost/expired-cache-scene';
  const danglingRegistryBlob = 'blob:http://localhost/dangling-registry';
  const activeExportBlob = 'blob:http://localhost/active-export';

  const activeEl = { tagName: 'IMG', src: activeBlob };
  const expiredEl = { tagName: 'VIDEO', src: expiredCacheBlob };

  // Active asset properly referenced by lifecycle & cache
  lifecycle.set(activeBlob, activeEl, true);
  mediaCache.set(activeBlob, activeEl);

  // Stale asset sitting in mediaCache & registry without active lifecycle reference
  mediaCache.set(expiredCacheBlob, expiredEl);
  registry.register(expiredCacheBlob);

  // Dangling URL registered in ObjectUrlRegistry without any reference in lifecycle
  registry.register(danglingRegistryBlob);

  // Active export artifact URL
  registry.register(activeExportBlob);

  const result = clearExpiredMediaCache({
    mediaLifecycle: lifecycle,
    mediaCache,
    activeMediaUrls: new Set([activeBlob]),
    objectUrlRegistry: registry,
    activeExportUrls: new Set([activeExportBlob]),
  });

  assert.equal(mediaCache.has(activeBlob), true);
  assert.equal(mediaCache.has(expiredCacheBlob), false);
  assert.equal(result.removedCacheKeys.includes(expiredCacheBlob), true);
  assert.equal(result.revokedUrls.includes(expiredCacheBlob), true);
  assert.equal(result.revokedUrls.includes(danglingRegistryBlob), true);
  assert.equal(registry.has(activeBlob), true);
  assert.equal(registry.has(activeExportBlob), true);
  assert.equal(registry.has(expiredCacheBlob), false);
  assert.equal(registry.has(danglingRegistryBlob), false);
  assert.deepEqual(new Set(revoked), new Set([expiredCacheBlob, danglingRegistryBlob]));
});

test('inspectMediaMemoryDebugSnapshot reports ObjectUrlRegistry count and MediaElement states in mediaCacheRef', () => {
  const registry = new ObjectUrlRegistry(() => {});
  const lifecycle = new WeakMediaLifecycleManager<Record<string, unknown>>({
    objectUrlRegistry: registry,
    disposeElement: () => {},
  });
  const mediaCache = new Map<string, Record<string, unknown>>();

  const imgUrl = 'blob:http://localhost/img-ready';
  const vidUrl = 'blob:http://localhost/vid-playing';
  const errImgUrl = '/assets/broken.jpg';

  const imgEl = { tagName: 'IMG', complete: true, naturalWidth: 1080, naturalHeight: 1920 };
  const vidEl = {
    tagName: 'VIDEO',
    readyState: 4,
    videoWidth: 1920,
    videoHeight: 1080,
    duration: 12.5,
    paused: false,
    ended: false,
    error: null,
  };
  const errEl = { tagName: 'IMG', complete: true, naturalWidth: 0, naturalHeight: 0 };

  lifecycle.set(imgUrl, imgEl, true);
  lifecycle.set(vidUrl, vidEl, true);
  lifecycle.set(errImgUrl, errEl, true);
  mediaCache.set(imgUrl, imgEl);
  mediaCache.set(vidUrl, vidEl);
  mediaCache.set(errImgUrl, errEl);

  const snapshot = inspectMediaMemoryDebugSnapshot({
    objectUrlRegistry: registry,
    mediaCache,
    mediaLifecycle: lifecycle,
  });

  assert.equal(snapshot.managedObjectUrlCount, 2);
  assert.equal(snapshot.cachedElementCount, 3);
  assert.equal(snapshot.lifecycleActiveCount, 3);
  assert.equal(snapshot.elements.length, 3);

  const imgEntry = snapshot.elements.find((e) => e.url === imgUrl);
  const vidEntry = snapshot.elements.find((e) => e.url === vidUrl);
  const errEntry = snapshot.elements.find((e) => e.url === errImgUrl);

  assert.equal(imgEntry?.kind, 'image');
  assert.equal(imgEntry?.status, 'ready');
  assert.equal(imgEntry?.detail.includes('1080×1920'), true);

  assert.equal(vidEntry?.kind, 'video');
  assert.equal(vidEntry?.status, 'playing');
  assert.equal(vidEntry?.detail.includes('1920×1080'), true);

  assert.equal(errEntry?.kind, 'image');
  assert.equal(errEntry?.status, 'error');
});
