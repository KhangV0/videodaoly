import test from 'node:test';
import assert from 'node:assert/strict';
import { extractGroundingSources, formatAiScriptOutput } from './aiScriptParser';

test('formatAiScriptOutput extracts HOOK: and strips markdown bullets cleanly', () => {
  const raw = [
    '```text',
    'HOOK: ĐỪNG CHẠY THEO NGƯỜI KHÔNG CHỌN BẠN',
    '1. Đừng bao giờ *giải thích* quá nhiều với người cố tình không hiểu.',
    '- Sự *im lặng* [ngừng 0.6s] đôi khi là câu trả lời sâu sắc nhất.',
    '2. Hãy giữ lòng *tử tế* nhưng đừng quên đặt giới hạn cho mình.',
    '```',
  ].join('\n');

  const res = formatAiScriptOutput(raw);
  assert.equal(res.hookText, 'ĐỪNG CHẠY THEO NGƯỜI KHÔNG CHỌN BẠN');
  assert.equal(res.lineCount, 3);
  assert.ok(res.scriptText.startsWith('HOOK: ĐỪNG CHẠY THEO NGƯỜI KHÔNG CHỌN BẠN\n'));
  assert.ok(res.scriptText.includes('Đừng bao giờ *giải thích* quá nhiều'));
});

test('extractGroundingSources deduplicates links and blocks non-http URLs', () => {
  const links = extractGroundingSources([
    { web: { uri: 'https://example.com/a', title: 'Châm ngôn TikTok 2026' } },
    { web: { uri: 'https://example.com/a', title: 'Duplicate' } },
    { web: { uri: 'javascript:alert(1)', title: 'Bad' } },
    { web: { uri: 'https://vnexpress.net/quote', title: 'VnExpress' } },
  ]);

  assert.equal(links.length, 2);
  assert.deepEqual(links[0], {
    title: 'Châm ngôn TikTok 2026',
    url: 'https://example.com/a',
  });
  assert.deepEqual(links[1], {
    title: 'VnExpress',
    url: 'https://vnexpress.net/quote',
  });
});

test('formatAiScriptOutput preserves Top-10 numbering when preserveNumbering is enabled', () => {
  const lines = Array.from({ length: 10 }, (_, idx) => `${idx + 1}. Điều thứ ${idx + 1} trong *tình yêu* là tôn trọng.`);
  const raw = ['HOOK: TOP 10 SỰ THẬT TRONG TÌNH YÊU', ...lines].join('\n');
  const res = formatAiScriptOutput(raw, { maxLines: 10, preserveNumbering: true });
  assert.equal(res.lineCount, 10);
  assert.ok(res.scriptText.includes('10. Điều thứ 10 trong *tình yêu*'));
});
