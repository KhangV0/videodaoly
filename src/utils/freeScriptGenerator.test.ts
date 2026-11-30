import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampFreeScriptLineCount,
  composeFreeTrendingScript,
  computeScriptSignature,
  FREE_SCRIPT_TOPICS,
  parseGoogleSuggestTerms,
  parseRssSearchItems,
  pickDistinctFreeTitle,
} from './freeScriptGenerator';

test('parseRssSearchItems extracts clean titles and safe HTTPS links', () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
  <rss><channel>
    <item>
      <title><![CDATA[Những câu nói chữa lành tâm hồn sau tuổi 25 - VnExpress]]></title>
      <link>https://vnexpress.net/cau-noi-chua-lanh-123.html</link>
    </item>
    <item>
      <title>Bad &amp; unsafe link</title>
      <link>javascript:alert(1)</link>
    </item>
    <item>
      <title>Châm ngôn kỷ luật bản thân &quot;đáng suy ngẫm&quot;</title>
      <link>https://tuoitre.vn/cham-ngon-ky-luat.html</link>
    </item>
  </channel></rss>`;

  const items = parseRssSearchItems(xml);
  assert.equal(items.length, 2);
  assert.equal(items[0].title, 'Những câu nói chữa lành tâm hồn sau tuổi 25');
  assert.equal(items[0].url, 'https://vnexpress.net/cau-noi-chua-lanh-123.html');
  assert.equal(items[1].title, 'Châm ngôn kỷ luật bản thân "đáng suy ngẫm"');
});

test('parseGoogleSuggestTerms extracts search suggestions cleanly', () => {
  const raw = JSON.stringify([
    'châm ngôn sống',
    ['châm ngôn sống hay', 'châm ngôn chữa lành', ''],
  ]);
  assert.deepEqual(parseGoogleSuggestTerms(raw), [
    'châm ngôn sống hay',
    'châm ngôn chữa lành',
  ]);
  assert.deepEqual(parseGoogleSuggestTerms('not-json'), []);
});

test('computeScriptSignature ignores bilingual suffixes and pause/keyword markers', () => {
  const s1 = computeScriptSignature([
    'Sự *im lặng* đúng lúc [ngừng 0.6s]. | Silence is strength.',
  ]);
  const s2 = computeScriptSignature(['Sự im lặng đúng lúc.']);
  assert.equal(s1, s2);
});

test('composeFreeTrendingScript produces 100 strictly unique scripts without repeating', () => {
  const seenIds = new Set<string>();
  const seenSigs = new Set<string>();

  for (let i = 0; i < 100; i++) {
    const res = composeFreeTrendingScript({
      rssItems:
        i === 0
          ? [{ title: 'Nghệ thuật im lặng khi bị hiểu lầm', url: 'https://example.com/1' }]
          : [],
      suggestTerms: [],
      bilingualEnabled: i % 2 === 1,
      excludeIds: Array.from(seenIds),
      excludeSignatures: Array.from(seenSigs),
      rngValue: (i * 0.173) % 1,
    });

    assert.ok(res.scriptText.startsWith('HOOK: '));
    assert.equal(res.lineCount, 8);
    assert.equal(res.scriptText.split('\n').length, 9); // 1 HOOK + 8 lines
    assert.equal(seenIds.has(res.scriptId), false, `Duplicate scriptId at step ${i}`);
    assert.equal(
      seenSigs.has(res.scriptSignature),
      false,
      `Duplicate scriptSignature at step ${i}`
    );

    if (i % 2 === 1) {
      assert.equal(res.scriptText.includes(' | '), true);
    } else {
      assert.equal(res.scriptText.includes(' | '), false);
    }

    seenIds.add(res.scriptId);
    seenSigs.add(res.scriptSignature);
  }

  assert.equal(seenSigs.size, 100);
});

test('composeFreeTrendingScript generates distinct 8-line scripts for every selectable topic', () => {
  const specificTopics = FREE_SCRIPT_TOPICS.filter((t) => t.key !== 'all');
  assert.ok(specificTopics.length >= 26);

  for (const topic of specificTopics) {
    const topicIds: string[] = [];
    const topicSigs: string[] = [];
    for (let k = 0; k < 5; k++) {
      const res = composeFreeTrendingScript({
        topicKey: topic.key,
        bilingualEnabled: false,
        excludeIds: topicIds,
        excludeSignatures: topicSigs,
        rngValue: (k * 0.21) % 1,
      });
      assert.equal(res.topicKey, topic.key);
      assert.equal(res.lineCount, 8);
      assert.equal(topicIds.includes(res.scriptId), false);
      assert.equal(topicSigs.includes(res.scriptSignature), false);
      topicIds.push(res.scriptId);
      topicSigs.push(res.scriptSignature);
    }
  }
});

test('clampFreeScriptLineCount clamps values safely between 3 and 20 with default 8', () => {
  assert.equal(clampFreeScriptLineCount(undefined), 8);
  assert.equal(clampFreeScriptLineCount('not-a-number'), 8);
  assert.equal(clampFreeScriptLineCount(1), 3);
  assert.equal(clampFreeScriptLineCount(5), 5);
  assert.equal(clampFreeScriptLineCount('12'), 12);
  assert.equal(clampFreeScriptLineCount(99), 20);
});

test('composeFreeTrendingScript supports custom sentenceCount (3, 5, 12, 20) with zero intra-script duplicates and zero repeats', () => {
  for (const targetCount of [3, 5, 12, 20]) {
    const seenIds: string[] = [];
    const seenSigs: string[] = [];
    for (let k = 0; k < 6; k++) {
      const res = composeFreeTrendingScript({
        topicKey: 'mindset',
        sentenceCount: targetCount,
        bilingualEnabled: false,
        excludeIds: seenIds,
        excludeSignatures: seenSigs,
        rngValue: (k * 0.19) % 1,
      });

      const bodyLines = res.scriptText
        .split('\n')
        .filter((line) => !line.startsWith('HOOK: '));

      assert.equal(res.lineCount, targetCount);
      assert.equal(bodyLines.length, targetCount);
      // Ensure no duplicate sentences inside the same script
      assert.equal(new Set(bodyLines).size, targetCount);
      // Ensure no duplicate scripts across presses
      assert.equal(seenIds.includes(res.scriptId), false);
      assert.equal(seenSigs.includes(res.scriptSignature), false);

      seenIds.push(res.scriptId);
      seenSigs.push(res.scriptSignature);
    }
  }
});

test('composeFreeTrendingScript always generates a non-empty hookText title and pickDistinctFreeTitle cycles cleanly', () => {
  const generated = composeFreeTrendingScript({
    topicKey: 'wealth',
    sentenceCount: 5,
    bilingualEnabled: false,
    rngValue: 0.25,
  });

  assert.ok(generated.hookText.trim().length > 0);
  assert.equal(generated.scriptText.startsWith(`HOOK: ${generated.hookText}`), true);

  const nextTitle = pickDistinctFreeTitle({
    topicKey: 'wealth',
    currentTitle: generated.hookText,
    rngValue: 0.4,
  });
  assert.ok(nextTitle.trim().length > 0);
  assert.notEqual(nextTitle.toUpperCase(), generated.hookText.toUpperCase());
});

test('composeFreeTrendingScript generates Top 5 through 10 listicles across all 22 topics without numbering prefixes', () => {
  const specificTopics = FREE_SCRIPT_TOPICS.filter((t) => t.key !== 'all');
  for (const topic of specificTopics) {
    for (const count of [5, 6, 7, 8, 9, 10]) {
      const res = composeFreeTrendingScript({
        topicKey: topic.key,
        sentenceCount: count,
        scriptFormat: 'top-list',
        bilingualEnabled: false,
        rngValue: 0.15,
      });

      assert.equal(res.topicKey, topic.key);
      assert.equal(res.lineCount, count);
      assert.ok(res.hookText.includes(String(count)), `Expected ${count} in hook for ${topic.key}: ${res.hookText}`);

      const lines = res.scriptText
        .split('\n')
        .filter((l) => !l.startsWith('HOOK: '));
      assert.equal(lines.length, count);
      for (const line of lines) {
        assert.equal(/^\d+[.)]\s+/.test(line), false, `Line should not have numbering prefix: ${line}`);
      }
    }
  }
});

test('composeFreeTrendingScript supports 20-line generation for all new trending and suy topics without duplicates', () => {
  const newTopicKeys = [
    'overthinking',
    'introvert',
    'workplace',
    'psychology',
    'friendship',
    'peer-pressure',
    'breakup',
    'study',
    'silent-pain',
    'unrequited',
    'nostalgia',
    'mood-storytelling',
    'unfinished-love',
    'quiet-letting-go',
    'time-nostalgia',
    'two-person-confession',
    'stoicism',
    'dark-psychology',
    'late-night-pov',
    'quiet-wealth',
    'unspoken-rules',
  ] as const;

  for (const topicKey of newTopicKeys) {
    const res = composeFreeTrendingScript({
      topicKey,
      sentenceCount: 20,
      scriptFormat: 'quote',
      bilingualEnabled: false,
      rngValue: 0.3,
    });
    const bodyLines = res.scriptText.split('\n').filter((l) => !l.startsWith('HOOK: '));
    assert.equal(res.topicKey, topicKey);
    assert.equal(res.lineCount, 20);
    assert.equal(bodyLines.length, 20);
    assert.equal(new Set(bodyLines).size, 20, `Duplicate lines in 20-line script for ${topicKey}`);
  }
});


