import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyEnglishEndingToLines,
  applyEnglishToneToLine,
  detectScriptIsPredominantlyEnglish,
  formatEnglishHookByStyle,
  highlightEnglishKeywordIfMissing,
  transformEnglishHookToFirstPerson,
  transformEnglishLineToFirstPerson,
  transformVietnameseHookToFirstPerson,
  transformVietnameseLineToFirstPerson,
} from './scriptPerspective';
import {
  composeFreeTrendingScript,
  FREE_SCRIPT_TOPICS,
  getQueryForScriptTopic,
  pickDistinctFreeTitle,
} from './freeScriptGenerator';
import { buildViralAiPrompt } from './sceneEngine';

test('transformVietnameseLineToFirstPerson converts 2nd-person bạn while protecting friend compounds and tags', () => {
  const line =
    'Đừng bao giờ *giải thích* với bạn bè khi họ chỉ làm bạn [ngừng 0.6s] tổn thương bạn thêm.';
  const asToi = transformVietnameseLineToFirstPerson(line, 'toi', { index: 0 });
  assert.ok(asToi.includes('tôi'), `Expected tôi in: ${asToi}`);
  assert.ok(asToi.includes('bạn bè'), `Expected friend compound bạn bè preserved in: ${asToi}`);
  assert.ok(asToi.includes('[ngừng 0.6s]'), `Expected pause tag preserved in: ${asToi}`);
  assert.ok(asToi.includes('*giải thích*'), `Expected keyword preserved in: ${asToi}`);
  assert.equal(/\btổn thương bạn\b/i.test(asToi), false);

  const asAnhEm = transformVietnameseLineToFirstPerson(
    'Đừng tin lời hứa hẹn rồi làm *tổn thương* bạn.',
    'anh-em',
    { index: 0 }
  );
  assert.ok(asAnhEm.startsWith('Anh em đừng'), `Expected Anh em opening in: ${asAnhEm}`);
  assert.ok(asAnhEm.includes('anh em.'), `Expected anh em object replacement in: ${asAnhEm}`);

  const compoundSafe = transformVietnameseLineToFirstPerson(
    'Ít *bạn thân* mà chất lượng vẫn tốt hơn kết bạn xã giao.',
    'minh',
    { index: 1 }
  );
  assert.ok(compoundSafe.includes('*bạn thân*'));
  assert.ok(compoundSafe.includes('kết bạn'));
  assert.equal(/\bmình thân\b/i.test(compoundSafe), false);
});

test('transformVietnameseLineToFirstPerson supports all 7 pronouns cleanly', () => {
  const sample = 'Khi bạn giữ được bình tĩnh [ngừng 0.5s] cả thế giới sẽ tôn trọng bạn.';
  const expectedWords: Record<
    'toi' | 'minh' | 'anh' | 'em' | 'anh-em' | 'tao' | 'ta',
    string
  > = {
    toi: 'tôi',
    minh: 'mình',
    anh: 'anh',
    em: 'em',
    'anh-em': 'anh em',
    tao: 'tao',
    ta: 'ta',
  };

  (Object.keys(expectedWords) as Array<keyof typeof expectedWords>).forEach((key) => {
    const out = transformVietnameseLineToFirstPerson(sample, key, { index: 0 });
    assert.ok(
      out.toLowerCase().includes(expectedWords[key]),
      `Expected ${expectedWords[key]} in output for ${key}: ${out}`
    );
    assert.ok(out.includes('[ngừng 0.5s]'));
  });

  const pluralEm = transformVietnameseLineToFirstPerson(
    'Chúng ta rồi sẽ ổn khi bạn biết thương lấy chính mình.',
    'em',
    { index: 1 }
  );
  assert.ok(pluralEm.includes('Chúng mình'), `Expected Chúng mình in: ${pluralEm}`);
  assert.ok(pluralEm.includes('em biết'), `Expected em biết in: ${pluralEm}`);

  const anhLove = transformVietnameseLineToFirstPerson(
    'Đừng để người khác xem nhẹ bạn thêm một lần nào nữa.',
    'anh',
    { index: 0 }
  );
  assert.ok(anhLove.startsWith('Anh tự nhắc mình đừng'));
  assert.ok(anhLove.includes('xem nhẹ anh'));
});

test('transformVietnameseHookToFirstPerson preserves uppercase formatting and compound nouns', () => {
  const hook = 'ĐỪNG ĐÁNH MẤT BẠN BÈ VÌ BẠN QUÁ NÓNG NẢY';
  const out = transformVietnameseHookToFirstPerson(hook, 'toi');
  assert.equal(out, out.toUpperCase());
  assert.ok(out.includes('BẠN BÈ'));
  assert.ok(out.includes('TÔI'));
});

test('transformVietnameseLineToFirstPerson handles two-person anh <-> em dialogue naturally', () => {
  const line = 'Khi bạn còn thương người ấy, cả hai người đều từng cố gắng rất nhiều.';
  const asAnh = transformVietnameseLineToFirstPerson(line, 'anh', {
    index: 0,
    topicKey: 'love',
  });
  assert.ok(asAnh.startsWith('Em à,'), `Expected Em à vocative in: ${asAnh}`);
  assert.ok(asAnh.includes('khi anh còn thương em'), `Expected anh/em pairing in: ${asAnh}`);
  assert.ok(asAnh.includes('anh và em'), `Expected anh và em in: ${asAnh}`);

  const asEm = transformVietnameseLineToFirstPerson(
    'Thế giới của người ấy vẫn ồn ào tiếp tục, chỉ vắng đi bước chân bạn.',
    'em',
    { index: 1, topicKey: 'quiet-letting-go' }
  );
  assert.ok(asEm.includes('của anh'), `Expected của anh in: ${asEm}`);
  assert.ok(asEm.includes('bước chân em'), `Expected bước chân em in: ${asEm}`);

  const pluralHoGuarded = transformVietnameseLineToFirstPerson(
    'Đừng yêu ai chỉ vì họ đẹp lúc mới quen.',
    'anh',
    { index: 1, topicKey: 'love' }
  );
  assert.ok(pluralHoGuarded.includes('họ đẹp'), `Expected plural guard on họ in: ${pluralHoGuarded}`);

  const twoPersonHook = transformVietnameseHookToFirstPerson(
    'CHÚNG TA ĐÃ TỪNG HỨA RẤT NHIỀU KHI NGƯỜI ẤY CÒN Ở LẠI',
    'anh',
    { topicKey: 'unfinished-love' }
  );
  assert.equal(
    twoPersonHook,
    'ANH VÀ EM ĐÃ TỪNG HỨA RẤT NHIỀU KHI EM CÒN Ở LẠI'
  );

  const composedAnh = composeFreeTrendingScript({
    topicKey: 'quiet-letting-go',
    sentenceCount: 6,
    scriptFormat: 'quote',
    bilingualEnabled: false,
    scriptLanguage: 'vi',
    firstPersonEnabled: true,
    firstPersonPronoun: 'anh',
    rngValue: 0.1,
  });
  assert.ok(
    composedAnh.scriptText.includes('Em à, anh *mệt* rồi'),
    `Expected Anh <-> Em confession script in: ${composedAnh.scriptText}`
  );

  const composedEm = composeFreeTrendingScript({
    topicKey: 'quiet-letting-go',
    sentenceCount: 6,
    scriptFormat: 'quote',
    bilingualEnabled: false,
    scriptLanguage: 'vi',
    firstPersonEnabled: true,
    firstPersonPronoun: 'em',
    rngValue: 0.1,
  });
  assert.ok(
    composedEm.scriptText.includes('Anh à, em *mệt* rồi'),
    `Expected Em <-> Anh confession script in: ${composedEm.scriptText}`
  );
});

test('transformEnglishLineToFirstPerson handles subject/object pronouns, verb agreement, and imperatives', () => {
  const line = 'Never explain yourself to those who hurt you when you are *alone*.';
  const out = transformEnglishLineToFirstPerson(line, 'toi', { index: 0 });
  assert.equal(
    out,
    'I never explain myself to those who hurt me when I am *alone*.'
  );

  const hook = transformEnglishHookToFirstPerson(
    'NEVER SHRINK YOURSELF TO PLEASE PEOPLE AROUND YOU',
    'minh'
  );
  assert.equal(hook, 'I NEVER SHRINK MYSELF TO PLEASE PEOPLE AROUND ME');

  const anhEmEn = transformEnglishLineToFirstPerson(
    'Silence at the right time is the loudest answer.',
    'anh-em',
    { index: 0 }
  );
  assert.ok(anhEmEn.startsWith('Honestly my friends,'));
});

test('highlightEnglishKeywordIfMissing wraps one impactful keyword cleanly when missing', () => {
  const plain = 'Deep waters run quiet; true strength never begs for applause.';
  const highlighted = highlightEnglishKeywordIfMissing(plain);
  assert.ok(/\*[A-Za-z'’-]+\*/.test(highlighted), `Expected *keyword* in: ${highlighted}`);

  const already = 'Choose *silence* over loud excuses.';
  assert.equal(highlightEnglishKeywordIfMissing(already), already);
});

test('composeFreeTrendingScript generates pure English scripts with English HOOKs and keywords across all topics', () => {
  const viDiacritics =
    /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i;

  for (const topic of FREE_SCRIPT_TOPICS.filter((t) => t.key !== 'all').slice(0, 10)) {
    const quoteRes = composeFreeTrendingScript({
      topicKey: topic.key,
      sentenceCount: 6,
      scriptFormat: 'quote',
      bilingualEnabled: false,
      scriptLanguage: 'en',
      firstPersonEnabled: true,
      firstPersonPronoun: 'toi',
      rngValue: 0.25,
    });

    assert.equal(quoteRes.lineCount, 6);
    assert.equal(quoteRes.scriptText.includes(' | '), false);
    assert.equal(viDiacritics.test(quoteRes.hookText), false, `Vietnamese leak in hook: ${quoteRes.hookText}`);
    assert.equal(viDiacritics.test(quoteRes.scriptText), false, `Vietnamese leak in English script: ${quoteRes.scriptText}`);
    assert.ok(/\*[A-Za-z'’-]+\*/.test(quoteRes.scriptText));

    const topRes = composeFreeTrendingScript({
      topicKey: topic.key,
      sentenceCount: 7,
      scriptFormat: 'top-list',
      bilingualEnabled: false,
      scriptLanguage: 'en',
      firstPersonEnabled: false,
      rngValue: 0.4,
    });

    assert.equal(topRes.lineCount, 7);
    assert.ok(topRes.hookText.includes('7'), `Expected 7 in English Top hook: ${topRes.hookText}`);
    assert.equal(viDiacritics.test(topRes.hookText), false);
    assert.equal(viDiacritics.test(topRes.scriptText), false);
  }
});

test('pickDistinctFreeTitle respects English and first-person POV options', () => {
  const enTitle = pickDistinctFreeTitle({
    topicKey: 'love',
    sentenceCount: 6,
    scriptFormat: 'top-list',
    scriptLanguage: 'en',
    rngValue: 0.2,
  });
  assert.ok(enTitle.includes('6'));
  assert.equal(/[àáảãạđ]/i.test(enTitle), false);

  const viFpTitle = pickDistinctFreeTitle({
    topicKey: 'self-worth',
    scriptFormat: 'quote',
    scriptLanguage: 'vi',
    firstPersonEnabled: true,
    firstPersonPronoun: 'anh-em',
    rngValue: 0.1,
  });
  assert.ok(viFpTitle.length > 0);
});

test('buildViralAiPrompt includes English and First-Person directives when enabled', () => {
  const enPrompt = buildViralAiPrompt('healing', 'overthinking at 2am', false, {
    scriptLanguage: 'en',
    firstPersonEnabled: true,
    firstPersonPronoun: 'toi',
  });
  assert.ok(enPrompt.includes('Write an English script'));
  assert.ok(enPrompt.includes('FIRST-PERSON POV'));

  const viPrompt = buildViralAiPrompt('healing', 'buông bỏ', false, {
    scriptLanguage: 'vi',
    firstPersonEnabled: true,
    firstPersonPronoun: 'anh-em',
  });
  assert.ok(viPrompt.includes('anh em'));

  const tonedEnPrompt = buildViralAiPrompt('healing', 'stoic detachment', false, {
    scriptLanguage: 'en',
    englishTone: 'tough-love',
    englishHookStyle: 'unpopular',
    englishEndingStyle: 'save-cta',
  });
  assert.ok(tonedEnPrompt.includes('Tough Love'));
  assert.ok(tonedEnPrompt.includes('Unpopular Truth'));
  assert.ok(tonedEnPrompt.includes('SAVE CTA'));
});

test('English market tones, hook formulas, endings, queries, and language detection work cleanly', () => {
  assert.equal(detectScriptIsPredominantlyEnglish('SILENCE IS POWER', ['Never explain your peace.']), true);
  assert.equal(detectScriptIsPredominantlyEnglish('IM LẶNG', ['Sự im lặng là vàng.']), false);

  const enQuery = getQueryForScriptTopic('stoicism', 'en');
  assert.ok(enQuery && /stoic/i.test(enQuery));
  const viQuery = getQueryForScriptTopic('stoicism', 'vi');
  assert.ok(viQuery && viQuery.length > 0);

  const hookCuriosity = formatEnglishHookByStyle('INNER PEACE', 'curiosity-gap', 'stoicism');
  assert.ok(hookCuriosity.startsWith('NOBODY TELLS YOU'));

  const hookTopPov = formatEnglishHookByStyle('5 THINGS', 'pov', 'late-night-pov', {
    isTopList: true,
    countN: 5,
  });
  assert.ok(hookTopPov.startsWith('POV: 5 THINGS'));

  const toned = applyEnglishToneToLine('Never explain your peace to them.', 'tough-love', { index: 0 });
  assert.ok(toned.startsWith('Hard truth:'));

  const withSave = applyEnglishEndingToLines(['Line 1', 'Line 2', 'Line 3'], 'save-cta');
  assert.equal(withSave.length, 3);
  assert.ok(/\*Save\*|\*save\*/.test(withSave[2]));

  const withLoop = applyEnglishEndingToLines(['Never chase noise.', 'Line 2', 'Line 3'], 'infinite-loop');
  assert.equal(withLoop.length, 3);
  assert.ok(withLoop[2].endsWith('...'));

  const stoicEn = composeFreeTrendingScript({
    topicKey: 'stoicism',
    sentenceCount: 6,
    scriptFormat: 'quote',
    bilingualEnabled: false,
    scriptLanguage: 'en',
    englishTone: 'stoic-deep',
    englishHookStyle: 'curiosity-gap',
    englishEndingStyle: 'save-cta',
    rngValue: 0.2,
  });
  assert.equal(stoicEn.lineCount, 6);
  assert.ok(stoicEn.hookText.startsWith('NOBODY TELLS YOU'));
  assert.ok(/save/i.test(stoicEn.scriptText));
});

