import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyPolicySuggestionToScript,
  formatCleanScriptForCopy,
  scanScriptForPlatformPolicy,
} from './scriptPolicyCheck';
import { FREE_VIRAL_SCRIPT_SETS } from './freeScriptGenerator';
import { OFFLINE_QUOTE_TEMPLATES } from './offlineStudioExtras';

test('formatCleanScriptForCopy strips * * emphasis markers while preserving line structure', () => {
  const generatedScript = [
    'Đừng bao giờ *giải thích* bản thân với người không muốn hiểu bạn.',
    'Sự *im lặng* đúng lúc [ngừng 0.6s] chính là *câu trả lời* mạnh mẽ nhất.',
  ].join('\n');

  const copied = formatCleanScriptForCopy(generatedScript);
  assert.equal(copied.includes('*'), false);
  assert.equal(
    copied,
    [
      'Đừng bao giờ giải thích bản thân với người không muốn hiểu bạn.',
      'Sự im lặng đúng lúc [ngừng 0.6s] chính là câu trả lời mạnh mẽ nhất.',
    ].join('\n')
  );
});

test('formatCleanScriptForCopy falls back to hookText when script body is empty', () => {
  assert.equal(formatCleanScriptForCopy('   ', 'TIÊU ĐỀ *HAY*'), 'TIÊU ĐỀ HAY');
});

test('scanScriptForPlatformPolicy detects sensitive TikTok/Reels phrases across hook and lines', () => {
  const hook = 'BÍ QUYẾT LÀM GIÀU KHÔNG KHÓ TẠI NHÀ';
  const script = [
    'Sản phẩm này *chữa dứt điểm* mất ngủ chỉ sau ba ngày.',
    'Hãy *tương tác chéo* và nhắn qua zalo để nhận quà.',
  ].join('\n');

  const report = scanScriptForPlatformPolicy(script, hook);
  assert.equal(report.isClean, false);
  assert.ok(report.highCount >= 2);
  assert.ok(report.mediumCount >= 2);

  assert.ok(report.issues.some((it) => it.source === 'hook' && /làm giàu không khó/i.test(it.matchedText)));
  assert.ok(report.issues.some((it) => it.source === 'line' && it.lineIndex === 0 && /chữa dứt điểm/i.test(it.matchedText)));
  assert.ok(report.issues.some((it) => it.source === 'line' && it.lineIndex === 1 && /tương tác chéo/i.test(it.matchedText)));
  assert.ok(report.issues.some((it) => it.source === 'line' && it.lineIndex === 1 && /zalo/i.test(it.matchedText)));
});

test('applyPolicySuggestionToScript replaces flagged phrase cleanly and preserves *keyword* wrapping', () => {
  const hook = 'ĐỪNG TIN LỜI LỪA ĐẢO';
  const script = 'Giải pháp *chữa dứt điểm* căng thẳng mỗi đêm.';

  const report = scanScriptForPlatformPolicy(script, hook);
  const medIssue = report.issues.find((it) => it.ruleId === 'med-overclaim');
  assert.ok(medIssue);

  const afterLineFix = applyPolicySuggestionToScript({
    scriptText: script,
    hookText: hook,
    issue: medIssue,
  });
  assert.equal(
    afterLineFix.scriptText,
    'Giải pháp *hỗ trợ cải thiện tự nhiên* căng thẳng mỗi đêm.'
  );

  const hookIssue = report.issues.find((it) => it.source === 'hook');
  assert.ok(hookIssue);
  const afterHookFix = applyPolicySuggestionToScript({
    scriptText: afterLineFix.scriptText,
    hookText: afterLineFix.hookText,
    issue: hookIssue,
  });
  const finalReport = scanScriptForPlatformPolicy(
    afterHookFix.scriptText,
    afterHookFix.hookText
  );
  assert.equal(finalReport.isClean, true);
});

test('scanScriptForPlatformPolicy produces zero false positives across built-in clean quote templates', () => {
  for (const tpl of OFFLINE_QUOTE_TEMPLATES) {
    const rep = scanScriptForPlatformPolicy(tpl.lines.join('\n'), tpl.hook);
    assert.equal(rep.isClean, true, `Unexpected policy hit in offline template ${tpl.id}`);
  }
  for (const entry of FREE_VIRAL_SCRIPT_SETS) {
    const rep = scanScriptForPlatformPolicy(
      entry.lines.map((l) => l.vi).join('\n'),
      entry.hook
    );
    assert.equal(rep.isClean, true, `Unexpected policy hit in free script ${entry.id}`);
  }
});

test('scanScriptForPlatformPolicy detects English US/Global policy risks and provides safe replacements', () => {
  const hook = 'GUARANTEED INCOME AND GET RICH QUICK ON WHATSAPP';
  const script = [
    'This morning ritual can *cure depression* and guaranteed weight loss.',
    'Follow for follow and click discord right now.',
  ].join('\n');

  const report = scanScriptForPlatformPolicy(script, hook);
  assert.equal(report.isClean, false);
  assert.ok(report.issues.some((it) => it.ruleId === 'en-fin-get-rich-quick'));
  assert.ok(report.issues.some((it) => it.ruleId === 'en-platform-mention'));
  assert.ok(report.issues.some((it) => it.ruleId === 'en-med-overclaim'));
  assert.ok(report.issues.some((it) => it.ruleId === 'en-engagement-bait'));

  const firstIssue = report.issues[0];
  const fixed = applyPolicySuggestionToScript({
    scriptText: script,
    hookText: hook,
    issue: firstIssue,
  });
  assert.ok(fixed.hookText !== hook || fixed.scriptText !== script);
});

