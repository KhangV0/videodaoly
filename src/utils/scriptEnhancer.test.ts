import assert from 'node:assert/strict';
import test from 'node:test';
import {
  inferTopicFromCustomKeyword,
  buildCustomKeywordScriptCraft,
} from './customKeywordScript';
import { composeFreeTrendingScript } from './freeScriptGenerator';
import {
  autoPolishScriptForEngagement,
  evaluateScriptEngagementScore,
  generateThreeHookAngles,
  highlightVietnameseKeywordIfMissing,
  rewriteSingleScriptLine,
} from './scriptEnhancer';

test('Feature #2: inferTopicFromCustomKeyword maps Vietnamese & English ideas accurately', () => {
  assert.equal(inferTopicFromCustomKeyword('áp lực tuổi 27'), 'peer-pressure');
  assert.equal(inferTopicFromCustomKeyword('mất ngủ 2 giờ sáng'), 'overthinking');
  assert.equal(inferTopicFromCustomKeyword('nỗi buồn người cũ'), 'breakup');
  assert.equal(inferTopicFromCustomKeyword('tâm sự anh và em'), 'two-person-confession');
  assert.equal(inferTopicFromCustomKeyword('late night burnout'), 'late-night-pov');
  assert.equal(inferTopicFromCustomKeyword('stoic silence at work'), 'stoicism');
});

test('Feature #2: composeFreeTrendingScript weaves custom topicHint into Hook & script lines and stays unique', () => {
  const first = composeFreeTrendingScript({
    bilingualEnabled: false,
    scriptLanguage: 'vi',
    topicKey: 'all',
    topicHint: 'áp lực tuổi 27',
    sentenceCount: 5,
    rngValue: 0.25,
  });

  assert.equal(first.topicKey, 'peer-pressure');
  assert.equal(first.lineCount, 5);
  assert.match(first.hookText.toUpperCase(), /ÁP LỰC TUỔI 27/);
  assert.match(first.scriptText.toLowerCase(), /\*áp lực tuổi 27\*/);
  assert.match(first.trendingTopicLabel, /áp lực tuổi 27/i);

  const second = composeFreeTrendingScript({
    bilingualEnabled: false,
    scriptLanguage: 'vi',
    topicKey: 'all',
    topicHint: 'áp lực tuổi 27',
    sentenceCount: 5,
    excludeIds: [first.scriptId],
    excludeSignatures: [first.scriptSignature],
    rngValue: 0.25,
  });

  assert.notEqual(second.scriptId, first.scriptId);
  assert.notEqual(second.scriptSignature, first.scriptSignature);

  const enRes = composeFreeTrendingScript({
    bilingualEnabled: false,
    scriptLanguage: 'en',
    topicKey: 'all',
    topicHint: 'late night burnout',
    sentenceCount: 4,
    rngValue: 0.1,
  });
  assert.match(enRes.hookText.toUpperCase(), /LATE NIGHT BURNOUT/);
  assert.match(enRes.scriptText.toLowerCase(), /\*late night burnout\*/);
});

test('Feature #2: buildCustomKeywordScriptCraft adapts cleanly to 2-person anh POV', () => {
  const craft = buildCustomKeywordScriptCraft({
    keyword: 'khoảng cách',
    scriptLanguage: 'vi',
    firstPersonEnabled: true,
    firstPersonPronoun: 'anh',
    lineCount: 5,
  });
  assert.match(craft.hookVi, /^EM À,/);
  assert.match(craft.openerLine.vi, /^Em à,/);
  assert.match(craft.openerLine.vi, /\*khoảng cách\*/);
});

test('Feature #3A: generateThreeHookAngles returns 3 unique labeled angles in VI, EN, and Anh POV', () => {
  const viAngles = generateThreeHookAngles({
    scriptText: 'Đôi khi *im lặng* là cách bảo vệ bình yên.\nHãy *buông bỏ* chuyện đã qua.',
    currentHook: 'CÀNG LỚN CÀNG CÔ ĐƠN',
    topicKey: 'mindset',
    customKeyword: 'áp lực tuổi 27',
    scriptLanguage: 'vi',
  });

  assert.equal(viAngles.length, 3);
  assert.deepEqual(
    viAngles.map((a) => a.angle),
    ['curiosity', 'pain', 'direct']
  );
  const uniqueViHooks = new Set(viAngles.map((a) => a.hookText));
  assert.equal(uniqueViHooks.size, 3);
  assert.equal(uniqueViHooks.has('CÀNG LỚN CÀNG CÔ ĐƠN'), false);
  assert.match(viAngles[0].hookText, /ÁP LỰC TUỔI 27/);

  const anhAngles = generateThreeHookAngles({
    scriptText: 'Em à, anh mệt rồi vì mãi chạy theo *hư vô*.',
    topicKey: 'two-person-confession',
    customKeyword: 'nỗi nhớ',
    scriptLanguage: 'vi',
    firstPersonEnabled: true,
    firstPersonPronoun: 'anh',
  });
  assert.match(anhAngles[1].hookText, /EM À/);

  const enAngles = generateThreeHookAngles({
    scriptText: 'Protect your *peace* in quiet rooms.',
    topicKey: 'stoicism',
    customKeyword: '2 am thoughts',
    scriptLanguage: 'en',
  });
  assert.equal(enAngles.length, 3);
  assert.equal(new Set(enAngles.map((a) => a.hookText)).size, 3);
  assert.equal(enAngles[0].angleLabel, 'Curiosity Gap');
});

test('Feature #3B: rewriteSingleScriptLine changes only target scene line and preserves bilingual & neighbors', () => {
  const initialScript = [
    'Đừng giải thích bản thân với người không muốn *hiểu*.',
    'Sự *im lặng* đúng lúc chính là câu trả lời mạnh mẽ nhất.',
    'Cuối ngày hãy giữ cho lòng một chút *bình yên*.',
  ].join('\n');

  const res = rewriteSingleScriptLine({
    scriptText: initialScript,
    lineIndex: 1,
    topicKey: 'mindset',
    scriptLanguage: 'vi',
    variantSeed: 1,
  });

  const resultLines = res.updatedScriptText.split('\n');
  assert.equal(resultLines.length, 3);
  assert.equal(resultLines[0], 'Đừng giải thích bản thân với người không muốn *hiểu*.');
  assert.equal(resultLines[2], 'Cuối ngày hãy giữ cho lòng một chút *bình yên*.');
  assert.notEqual(res.nextLine, res.previousLine);
  assert.ok(res.nextLine.length > 8);

  const bilingualScript = [
    'Đừng tự làm khổ mình | Never hurt your own *peace*.',
    'Cứ bước tiếp nhẹ nhàng | Keep walking forward in *silence*.',
  ].join('\n');
  const biRes = rewriteSingleScriptLine({
    scriptText: bilingualScript,
    lineIndex: 0,
    topicKey: 'letting-go',
    scriptLanguage: 'bilingual',
    bilingualEnabled: true,
    variantSeed: 2,
  });
  assert.match(biRes.nextLine, /\|/);
  assert.notEqual(biRes.nextLine, bilingualScript.split('\n')[0]);
});

test('Feature #4: evaluateScriptEngagementScore & autoPolishScriptForEngagement boost weak scripts', () => {
  const weakScript = [
    'Đừng buồn vì chuyện hôm qua nữa',
    'Ai rồi cũng phải tự đứng lên thôi',
    'Cứ cố gắng từng ngày nhé bạn',
  ].join('\n');

  const before = evaluateScriptEngagementScore({
    hookText: 'Cố lên',
    scriptText: weakScript,
    scriptLanguage: 'vi',
  });

  assert.equal(before.canAutoPolish, true);
  assert.equal(before.missingHighlightLines, 3);
  assert.equal(before.hasPauseTag, false);

  const polished = autoPolishScriptForEngagement({
    scriptText: weakScript,
    scriptLanguage: 'vi',
  });
  assert.equal(polished.highlightsAdded, 3);
  assert.equal(polished.pauseAdded, true);
  assert.match(polished.nextScriptText, /\[ngừng 0\.6s\]/);
  assert.match(polished.nextScriptText, /\*[^*]+\*/);

  const after = evaluateScriptEngagementScore({
    hookText: 'SỰ THẬT PHŨ PHÀNG SAU TUỔI 25 MÀ ÍT AI DÁM NÓI',
    scriptText: polished.nextScriptText,
    scriptLanguage: 'vi',
  });
  assert.ok(after.totalScore > before.totalScore);
  assert.equal(after.missingHighlightLines, 0);
  assert.equal(after.hasPauseTag, true);
});

test('highlightVietnameseKeywordIfMissing skips existing stars and pause tags cleanly', () => {
  assert.equal(
    highlightVietnameseKeywordIfMissing('Đã có *từ khóa* rồi'),
    'Đã có *từ khóa* rồi'
  );
  const accented = highlightVietnameseKeywordIfMissing('Cuối ngày chỉ mong giữ được bình yên [ngừng 0.6s]');
  assert.match(accented, /\*[^*]+\*/);
  assert.match(accented, /\[ngừng 0\.6s\]/);
});
