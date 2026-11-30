import test from 'node:test';
import assert from 'node:assert/strict';
import {
  collectTrackerExclusions,
  computeTrackerStats,
  createTrackerEntry,
  deleteTrackerEntry,
  filterTrackerEntries,
  findDuplicateContentMatch,
  loadContentTrackerFromStorage,
  parseTrackerJson,
  saveContentTrackerToStorage,
  serializeTrackerJson,
  updateTrackerEntryNote,
  updateTrackerEntryStatus,
  upsertContentTrackerEntry,
  type ContentTrackerEntry,
} from './contentTracker';

test('upsertContentTrackerEntry records new entries and merges identical script on same channel', () => {
  const first = upsertContentTrackerEntry([], {
    hookText: 'ĐỪNG BỎ QUA NẾU BẠN ĐANG MỆT',
    scriptText: 'Sự *im lặng* đúng lúc chính là câu trả lời mạnh mẽ nhất.\nHãy giữ tâm bình an.',
    channelName: '@TramCamXuc',
    topicKey: 'mindset',
    scriptLanguage: 'vi',
    status: 'draft',
    now: 1000,
  });
  assert.equal(first.updatedExisting, false);
  assert.equal(first.entries.length, 1);
  assert.equal(first.entry.status, 'draft');

  // Exporting the exact same script on the same channel promotes status to exported without duplicating rows
  const promoted = upsertContentTrackerEntry(first.entries, {
    hookText: 'ĐỪNG BỎ QUA NẾU BẠN ĐANG MỆT',
    scriptText: 'Sự *im lặng* đúng lúc chính là câu trả lời mạnh mẽ nhất.\nHãy giữ tâm bình an.',
    channelName: '@tramcamxuc',
    topicKey: 'mindset',
    scriptLanguage: 'vi',
    status: 'exported',
    durationSec: 18.4,
    now: 2000,
  });
  assert.equal(promoted.updatedExisting, true);
  assert.equal(promoted.entries.length, 1);
  assert.equal(promoted.entry.status, 'exported');
  assert.equal(promoted.entry.durationSec, 18.4);

  // Exporting the same script for a different channel preserves separate tracking row
  const secondChannel = upsertContentTrackerEntry(promoted.entries, {
    hookText: 'ĐỪNG BỎ QUA NẾU BẠN ĐANG MỆT',
    scriptText: 'Sự *im lặng* đúng lúc chính là câu trả lời mạnh mẽ nhất.\nHãy giữ tâm bình an.',
    channelName: '@GlobalStoic',
    status: 'exported',
    now: 3000,
  });
  assert.equal(secondChannel.updatedExisting, false);
  assert.equal(secondChannel.entries.length, 2);
});

test('findDuplicateContentMatch detects exact-script, same-hook, and high-overlap matches', () => {
  const e1 = createTrackerEntry({
    hookText: 'NOBODY TELLS YOU THIS ABOUT SILENCE',
    scriptText: [
      'Never explain yourself to people committed to misunderstanding you.',
      'Silence at the right moment is stronger than arguing.',
      'Protect your peace quietly every single morning.',
    ].join('\n'),
    channelName: '@DailyStoicUS',
    scriptLanguage: 'en',
    status: 'posted',
    now: 5000,
  });
  const list = [e1];

  const exact = findDuplicateContentMatch(
    list,
    'DIFFERENT HOOK',
    [
      'Never explain yourself to people committed to misunderstanding you.',
      'Silence [pause 0.6s] at the right moment is stronger than arguing.',
      'Protect your *peace* quietly every single morning.',
    ].join('\n')
  );
  assert.equal(exact?.matchType, 'exact-script');
  assert.equal(exact?.similarityPct, 100);

  const hookHit = findDuplicateContentMatch(
    list,
    'Nobody tells you this about silence!',
    'Completely fresh line one.\nCompletely fresh line two.'
  );
  assert.equal(hookHit?.matchType, 'same-hook');
  assert.equal(hookHit?.similarityPct, 95);

  const overlap = findDuplicateContentMatch(
    list,
    'FRESH HOOK HERE',
    [
      'Never explain yourself to people committed to misunderstanding you.',
      'Silence at the right moment is stronger than arguing.',
      'A brand new third ending line.',
    ].join('\n')
  );
  assert.equal(overlap?.matchType, 'high-overlap');
  assert.ok((overlap?.similarityPct ?? 0) >= 60);

  const clean = findDuplicateContentMatch(
    list,
    'TOTALLY NEW HOOK IDEA',
    'Brand new first sentence here.\nBrand new second sentence here.'
  );
  assert.equal(clean, null);
});

test('status transitions, note updates, deletion, filtering, stats, and exclusions work accurately', () => {
  const e1 = createTrackerEntry({
    hookText: 'BÀI HỌC CHO NGƯỜI HAY SUY NGHĨ',
    scriptText: 'Đừng nghĩ quá nhiều về chuyện đã qua.\nHãy bước tiếp nhẹ nhàng.',
    channelName: '@TramCamXuc',
    scriptLanguage: 'vi',
    status: 'exported',
    now: 1000,
  });
  const e2 = createTrackerEntry({
    hookText: '3 QUIET HABITS FOR PEACE',
    scriptText: 'Wake up calmly.\nFocus deeply.',
    channelName: '@GlobalStoic',
    scriptLanguage: 'en',
    status: 'draft',
    now: 2000,
  });

  let entries = [e1, e2];
  entries = updateTrackerEntryStatus(entries, e2.id, 'posted', 3000);
  entries = updateTrackerEntryNote(entries, e2.id, 'Posted on TikTok US #14', 3500);

  const stats = computeTrackerStats(entries);
  assert.equal(stats.total, 2);
  assert.equal(stats.exported, 1);
  assert.equal(stats.posted, 1);
  assert.deepEqual(stats.channels, ['@TramCamXuc', '@GlobalStoic']);

  const filteredEn = filterTrackerEntries(entries, {
    language: 'en',
    status: 'posted',
    query: 'tiktok us',
  });
  assert.equal(filteredEn.length, 1);
  assert.equal(filteredEn[0].id, e2.id);

  const exclusions = collectTrackerExclusions(entries);
  assert.ok(exclusions.excludeHooks.includes('3 QUIET HABITS FOR PEACE'));
  assert.ok(exclusions.excludeSignatures.includes(e1.scriptSignature));

  entries = deleteTrackerEntry(entries, e1.id);
  assert.equal(entries.length, 1);
});

test('JSON backup export/import and localStorage persistence round-trip cleanly', () => {
  const entry = createTrackerEntry({
    hookText: 'EM À ANH MỆT RỒI',
    scriptText: 'Em à, anh mệt rồi.\nVì anh mãi là người đi phía sau em.',
    channelName: '@TamSu2Nguoi',
    topicKey: 'two-person-confession',
    status: 'posted',
    note: 'Viral 120k views',
    now: 4200,
  });

  const json = serializeTrackerJson([entry]);
  const parsed = parseTrackerJson(json);
  assert.ok(parsed && parsed.length === 1);
  assert.equal(parsed[0].hookText, 'EM À ANH MỆT RỒI');
  assert.equal(parsed[0].status, 'posted');
  assert.equal(parsed[0].note, 'Viral 120k views');

  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
  };
  saveContentTrackerToStorage(mockStorage, parsed as ContentTrackerEntry[]);
  const reloaded = loadContentTrackerFromStorage(mockStorage);
  assert.equal(reloaded.length, 1);
  assert.equal(reloaded[0].scriptSignature, entry.scriptSignature);
  assert.equal(parseTrackerJson('{bad-json'), null);
});
