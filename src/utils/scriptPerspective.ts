export type ScriptLanguageKey = 'vi' | 'en' | 'bilingual';

export const SCRIPT_LANGUAGE_OPTIONS: Array<{
  key: ScriptLanguageKey;
  label: string;
  shortLabel: string;
}> = [
  { key: 'vi', label: 'Tiếng Việt', shortLabel: 'Tiếng Việt' },
  { key: 'en', label: 'Tiếng Anh', shortLabel: 'Tiếng Anh' },
  { key: 'bilingual', label: 'Song ngữ (Việt | Anh)', shortLabel: 'Song ngữ' },
];

export function isValidScriptLanguageKey(value: unknown): value is ScriptLanguageKey {
  return value === 'vi' || value === 'en' || value === 'bilingual';
}

export function resolveScriptLanguage(
  scriptLanguage?: ScriptLanguageKey,
  bilingualEnabled?: boolean
): ScriptLanguageKey {
  if (isValidScriptLanguageKey(scriptLanguage)) {
    return scriptLanguage;
  }
  return bilingualEnabled ? 'bilingual' : 'vi';
}

export type FirstPersonPronounKey =
  | 'toi'
  | 'minh'
  | 'anh'
  | 'em'
  | 'anh-em'
  | 'tao'
  | 'ta';

export interface FirstPersonPronounMeta {
  key: FirstPersonPronounKey;
  label: string;
  lower: string;
  capitalized: string;
  upper: string;
  counterpartLower?: string;
  counterpartCapitalized?: string;
  counterpartUpper?: string;
  isAudienceAddress: boolean;
  promptDesc: string;
}

export const FIRST_PERSON_PRONOUNS: FirstPersonPronounMeta[] = [
  {
    key: 'toi',
    label: 'Tôi',
    lower: 'tôi',
    capitalized: 'Tôi',
    upper: 'TÔI',
    isAudienceAddress: false,
    promptDesc: 'ngôi thứ nhất xưng "tôi" (tâm sự trưởng thành, sâu lắng)',
  },
  {
    key: 'minh',
    label: 'Mình',
    lower: 'mình',
    capitalized: 'Mình',
    upper: 'MÌNH',
    isAudienceAddress: false,
    promptDesc: 'ngôi thứ nhất xưng "mình" (gần gũi, nhẹ nhàng, chữa lành)',
  },
  {
    key: 'anh',
    label: 'Anh',
    lower: 'anh',
    capitalized: 'Anh',
    upper: 'ANH',
    counterpartLower: 'em',
    counterpartCapitalized: 'Em',
    counterpartUpper: 'EM',
    isAudienceAddress: false,
    promptDesc:
      'ngôi thứ nhất xưng "anh"; nếu kịch bản nói về 2 người (tình yêu, chia tay, tâm trạng) thì người nói là "anh" và người kia là "em" (ví dụ: "Em à, anh mệt rồi, vì anh mãi là người luôn đi phía sau em...")',
  },
  {
    key: 'em',
    label: 'Em',
    lower: 'em',
    capitalized: 'Em',
    upper: 'EM',
    counterpartLower: 'anh',
    counterpartCapitalized: 'Anh',
    counterpartUpper: 'ANH',
    isAudienceAddress: false,
    promptDesc:
      'ngôi thứ nhất xưng "em"; nếu kịch bản nói về 2 người (tình yêu, chia tay, tâm trạng) thì người nói là "em" và người kia là "anh" (ví dụ: "Anh à, em mệt rồi, vì em mãi là người luôn đi phía sau anh...")',
  },
  {
    key: 'anh-em',
    label: 'Anh em',
    lower: 'anh em',
    capitalized: 'Anh em',
    upper: 'ANH EM',
    isAudienceAddress: true,
    promptDesc:
      'ngôi thứ nhất xưng "tôi" hoặc "mình" tâm sự trực tiếp với "anh em" (đời thực, thẳng thắn)',
  },
  {
    key: 'tao',
    label: 'Tao',
    lower: 'tao',
    capitalized: 'Tao',
    upper: 'TAO',
    isAudienceAddress: false,
    promptDesc: 'ngôi thứ nhất xưng "tao" (bộc trực, đời thực)',
  },
  {
    key: 'ta',
    label: 'Ta',
    lower: 'ta',
    capitalized: 'Ta',
    upper: 'TA',
    isAudienceAddress: false,
    promptDesc: 'ngôi thứ nhất xưng "ta" (chiêm nghiệm, triết lý)',
  },
];

export function isValidFirstPersonPronounKey(
  value: unknown
): value is FirstPersonPronounKey {
  return (
    value === 'toi' ||
    value === 'minh' ||
    value === 'anh' ||
    value === 'em' ||
    value === 'anh-em' ||
    value === 'tao' ||
    value === 'ta'
  );
}

export function getFirstPersonPronounMeta(
  key?: FirstPersonPronounKey
): FirstPersonPronounMeta {
  return (
    FIRST_PERSON_PRONOUNS.find((item) => item.key === key) ??
    FIRST_PERSON_PRONOUNS[0]
  );
}

function preserveCaseMatch(source: string, lowerTarget: string): string {
  if (!source) return lowerTarget;
  if (source === source.toUpperCase() && source !== source.toLowerCase()) {
    return lowerTarget.toUpperCase();
  }
  const firstChar = source.charAt(0);
  if (firstChar === firstChar.toUpperCase() && firstChar !== firstChar.toLowerCase()) {
    return lowerTarget.charAt(0).toUpperCase() + lowerTarget.slice(1);
  }
  return lowerTarget;
}

const VI_WORD_BOUNDARY_LEFT = '(?<![\\p{L}\\p{N}_])';
const VI_WORD_BOUNDARY_RIGHT = '(?![\\p{L}\\p{N}_])';

function protectTokens(
  input: string,
  patterns: RegExp[]
): { masked: string; tokens: string[] } {
  const tokens: string[] = [];
  let masked = input;
  for (const regex of patterns) {
    masked = masked.replace(regex, (match) => {
      const idx = tokens.length;
      tokens.push(match);
      return `__SP_TOKEN_${idx}__`;
    });
  }
  return { masked, tokens };
}

function restoreTokens(masked: string, tokens: string[]): string {
  let out = masked;
  for (let i = 0; i < 3 && /__SP_TOKEN_\d+__/.test(out); i++) {
    out = out.replace(/__SP_TOKEN_(\d+)__/g, (_, rawIdx: string) => {
      const idx = Number(rawIdx);
      return tokens[idx] ?? '';
    });
  }
  return out;
}

const VI_PROTECTED_PATTERNS: RegExp[] = [
  /\[[^\]]+\]/g,
  // Protected phrases containing "bạn" (friend/friendship compounds, NOT 2nd-person pronoun)
  new RegExp(
    `${VI_WORD_BOUNDARY_LEFT}(?:làm\\s+\\*?bạn\\*?\\s+với|chỉ\\s+là\\s+\\*?bạn(?:\\s+thân)?\\*?|(?:kết|tình|nhóm|vòng|ít|nhiều|chọn|đám|hội|mấy)\\s+\\*?bạn(?:\\s+bè)?\\*?|\\*?bạn\\s+(?:bè|thân|đời|học|đồng\\s+hành|cũ|mới|hữu|đường|nhậu|tốt|hiền|cùng\\s+lớp|cùng\\s+phòng)\\*?)${VI_WORD_BOUNDARY_RIGHT}`,
    'giu'
  ),
  // Protected phrases containing "ta", "anh", "em" (3rd-person or family compounds)
  new RegExp(
    `${VI_WORD_BOUNDARY_LEFT}(?:người\\s+\\*?ta\\*?|anh\\s+(?:ta|ấy|chị|em)|cô\\s+ta|chị\\s+ta|ông\\s+ta|bà\\s+ta|hắn\\s+ta|nó\\s+ta|bọn\\s+ta|lũ\\s+ta|em\\s+(?:ấy|bé|gái|trai|út)|trẻ\\s+em|đàn\\s+anh)${VI_WORD_BOUNDARY_RIGHT}`,
    'giu'
  ),
];

function cleanExtraSpaces(text: string): string {
  return text
    .replace(/\s+([,.;:!?…])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function capitalizeSentenceStart(text: string): string {
  if (!text) return text;
  const trimmed = text.trim();
  if (!trimmed) return trimmed;
  if (trimmed.startsWith('*')) {
    const second = trimmed.charAt(1);
    if (!second) return trimmed;
    return '*' + second.toUpperCase() + trimmed.slice(2);
  }
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

const TWO_PERSON_RELATIONSHIP_TOPICS = new Set([
  'love',
  'breakup',
  'unrequited',
  'unfinished-love',
  'quiet-letting-go',
  'nostalgia',
  'two-person-confession',
]);

function hasTwoPersonLineCue(text: string): boolean {
  return new RegExp(
    `${VI_WORD_BOUNDARY_LEFT}(?:người\\s+ấy|đối\\s+phương|nửa\\s+kia|người\\s+(?:mình|bạn|ta)\\s+(?:yêu|thương)|hai\\s+(?:người|đứa)|cả\\s+hai)${VI_WORD_BOUNDARY_RIGHT}`,
    'iu'
  ).test(text);
}

function hasPluralGroupGuardForHo(text: string): boolean {
  return new RegExp(
    `${VI_WORD_BOUNDARY_LEFT}(?:không\\s+phải\\s+ai|ai\\s+cũng|yêu\\s+ai|chỉ\\s+vì\\s+ai|nhiều\\s+người|mọi\\s+người|những\\s+người|người\\s+khác|người\\s+ta|họ\\s+hàng|đám\\s+đông|bọn\\s+họ)${VI_WORD_BOUNDARY_RIGHT}`,
    'iu'
  ).test(text);
}

/**
 * Transforms a Vietnamese script line into natural first-person narration or
 * speaker-to-"anh em" style (and two-person "anh <-> em" dialogue when speaking about two people)
 * while preserving `*keyword*` markers, `[ngừng ...]` tags, and compound nouns.
 */
export function transformVietnameseLineToFirstPerson(
  line: string,
  pronounKey: FirstPersonPronounKey,
  options: { index?: number; isTopList?: boolean; topicKey?: string } = {}
): string {
  const raw = line.trim();
  if (!raw) return raw;

  const meta = getFirstPersonPronounMeta(pronounKey);
  const { masked, tokens } = protectTokens(raw, VI_PROTECTED_PATTERNS);
  let out = masked;

  if (meta.isAudienceAddress) {
    // "Anh em" mode: speaker speaks as "tôi"/"mình" talking directly to "anh em"
    // Clean vocatives and replace standalone 2nd-person "bạn" -> "anh em"
    out = out.replace(
      new RegExp(`${VI_WORD_BOUNDARY_LEFT}(bạn)\\s+(nhé|à|ơi)${VI_WORD_BOUNDARY_RIGHT}`, 'giu'),
      (_, bWord: string, particle: string) =>
        `${preserveCaseMatch(bWord, 'anh em')} ${particle}`
    );

    out = out.replace(
      new RegExp(`${VI_WORD_BOUNDARY_LEFT}chúng\\s+ta${VI_WORD_BOUNDARY_RIGHT}`, 'giu'),
      (m) => preserveCaseMatch(m, 'anh em mình')
    );

    out = out.replace(
      new RegExp(`${VI_WORD_BOUNDARY_LEFT}(\\*?)(bạn)(\\*?)${VI_WORD_BOUNDARY_RIGHT}`, 'giu'),
      (_, s1: string, word: string, s2: string) =>
        `${s1}${preserveCaseMatch(word, 'anh em')}${s2}`
    );

    out = out.replace(
      new RegExp(`${VI_WORD_BOUNDARY_LEFT}(\\*?)(ta)(\\*?)${VI_WORD_BOUNDARY_RIGHT}`, 'giu'),
      (_, s1: string, word: string, s2: string) =>
        `${s1}${preserveCaseMatch(word, 'anh em mình')}${s2}`
    );

    // Gentle imperative framing for direct "anh em" voice when line starts with advice
    if (!options.isTopList) {
      if (/^đừng\s+/iu.test(out)) {
        out = out.replace(/^đừng\s+/iu, 'Anh em đừng ');
      } else if (/^hãy\s+/iu.test(out)) {
        out = out.replace(/^hãy\s+/iu, 'Anh em hãy ');
      } else if (
        options.index === 0 &&
        !/^(?:tôi|mình|nói thật|thật lòng|anh em)/iu.test(out)
      ) {
        const lowerFirst = out.startsWith('*')
          ? '*' + out.charAt(1).toLowerCase() + out.slice(2)
          : out.charAt(0).toLowerCase() + out.slice(1);
        out = /\banh em\b/iu.test(out)
          ? `Tôi nói thật với anh em, ${lowerFirst}`
          : `Nói thật với anh em, ${lowerFirst}`;
      }
    }

    return capitalizeSentenceStart(cleanExtraSpaces(restoreTokens(out, tokens)));
  }

  // Self-referential 1st-person modes: tôi / mình / anh / em / tao / ta
  const selfLower = meta.lower;
  const selfCap = meta.capitalized;
  const isTwoPersonMode =
    (pronounKey === 'anh' || pronounKey === 'em') &&
    (TWO_PERSON_RELATIONSHIP_TOPICS.has(options.topicKey ?? '') ||
      hasTwoPersonLineCue(raw));
  const otherLower = meta.counterpartLower ?? '';
  const otherCap = meta.counterpartCapitalized ?? '';
  const pairLower = pronounKey === 'anh' ? 'anh và em' : 'em và anh';

  // Local tokens keep newly inserted "anh" / "em" safe from subsequent passes
  const localTokens: string[] = [];
  const pushLocal = (replacement: string): string => {
    const idx = localTokens.length;
    localTokens.push(replacement);
    return `__SP_LOCAL_${idx}__`;
  };

  // Handle trailing vocatives like "bạn nhé", "bạn à", "bạn ơi"
  out = out.replace(
    new RegExp(
      `[,\\s]*${VI_WORD_BOUNDARY_LEFT}bạn\\s+(nhé|à|ơi)${VI_WORD_BOUNDARY_RIGHT}`,
      'giu'
    ),
    (_, particle: string) => (particle.toLowerCase() === 'nhé' ? ' nhé' : '')
  );

  // If a two-person script line is already written with explicit "anh" & "em" roles
  // (e.g. from two-person-confession templates), preserve it in 'anh' mode or cleanly swap anh<->em in 'em' mode.
  const hasExplicitAnhAndEm =
    isTwoPersonMode &&
    new RegExp(`${VI_WORD_BOUNDARY_LEFT}anh${VI_WORD_BOUNDARY_RIGHT}`, 'iu').test(out) &&
    new RegExp(`${VI_WORD_BOUNDARY_LEFT}em${VI_WORD_BOUNDARY_RIGHT}`, 'iu').test(out);

  if (hasExplicitAnhAndEm) {
    if (pronounKey === 'em') {
      out = out.replace(
        new RegExp(`${VI_WORD_BOUNDARY_LEFT}(\\*?)(anh|em)(\\*?)${VI_WORD_BOUNDARY_RIGHT}`, 'giu'),
        (_, s1: string, word: string, s2: string) =>
          pushLocal(
            `${s1}${preserveCaseMatch(word, word.toLowerCase() === 'anh' ? 'em' : 'anh')}${s2}`
          )
      );
      const swapped = out.replace(/__SP_LOCAL_(\d+)__/g, (_, idxStr: string) => {
        return localTokens[Number(idxStr)] ?? '';
      });
      return capitalizeSentenceStart(cleanExtraSpaces(restoreTokens(swapped, tokens)));
    }
    return capitalizeSentenceStart(cleanExtraSpaces(restoreTokens(out, tokens)));
  }

  // Two-person relationship conversion: speaker = anh/em, partner = em/anh
  if (isTwoPersonMode && otherLower) {
    out = out.replace(
      new RegExp(`${VI_WORD_BOUNDARY_LEFT}chúng\\s+ta${VI_WORD_BOUNDARY_RIGHT}`, 'giu'),
      (m) => pushLocal(preserveCaseMatch(m, pairLower))
    );

    out = out.replace(
      new RegExp(
        `(?<!một trong )${VI_WORD_BOUNDARY_LEFT}(?:hai\\s+người|hai\\s+đứa|cả\\s+hai)${VI_WORD_BOUNDARY_RIGHT}`,
        'giu'
      ),
      (m) => pushLocal(preserveCaseMatch(m, pairLower))
    );

    out = out.replace(
      new RegExp(
        `${VI_WORD_BOUNDARY_LEFT}(\\*?)(người\\s+ấy|đối\\s+phương|nửa\\s+kia|người\\s+(?:mình|bạn|ta)\\s+(?:yêu|thương))(\\*?)${VI_WORD_BOUNDARY_RIGHT}`,
        'giu'
      ),
      (_, s1: string, phrase: string, s2: string) =>
        pushLocal(`${s1}${preserveCaseMatch(phrase, otherLower)}${s2}`)
    );

    if (!hasPluralGroupGuardForHo(raw)) {
      out = out.replace(
        new RegExp(`${VI_WORD_BOUNDARY_LEFT}(\\*?)(họ)(\\*?)${VI_WORD_BOUNDARY_RIGHT}`, 'giu'),
        (_, s1: string, word: string, s2: string) =>
          pushLocal(`${s1}${preserveCaseMatch(word, otherLower)}${s2}`)
      );
    }
  } else {
    // "chúng ta" -> "chúng tôi" / "chúng mình" / "chúng tao" / "chúng ta"
    const pluralFirstLower =
      pronounKey === 'anh' || pronounKey === 'em'
        ? 'chúng mình'
        : `chúng ${selfLower}`;
    out = out.replace(
      new RegExp(`${VI_WORD_BOUNDARY_LEFT}chúng\\s+ta${VI_WORD_BOUNDARY_RIGHT}`, 'giu'),
      (m) =>
        pronounKey === 'ta' ? m : pushLocal(preserveCaseMatch(m, pluralFirstLower))
    );
  }

  // "chính bạn", "bản thân bạn", "của bạn", etc.
  out = out.replace(
    new RegExp(`${VI_WORD_BOUNDARY_LEFT}(\\*?)(bạn)(\\*?)${VI_WORD_BOUNDARY_RIGHT}`, 'giu'),
    (_, s1: string, word: string, s2: string) =>
      pushLocal(`${s1}${preserveCaseMatch(word, selfLower)}${s2}`)
  );

  // Replace impersonal "ta" with chosen 1st-person pronoun
  if (pronounKey !== 'ta') {
    out = out.replace(
      new RegExp(`${VI_WORD_BOUNDARY_LEFT}(\\*?)(ta)(\\*?)${VI_WORD_BOUNDARY_RIGHT}`, 'giu'),
      (_, s1: string, word: string, s2: string) =>
        pushLocal(`${s1}${preserveCaseMatch(word, selfLower)}${s2}`)
    );
  }

  // Restore local tokens so index===0 checks see final words accurately
  let resolvedOut = out.replace(/__SP_LOCAL_(\d+)__/g, (_, idxStr: string) => {
    return localTokens[Number(idxStr)] ?? '';
  });

  // Rewrite common 2nd-person imperative openings into natural 1st-person reflections
  if (!options.isTopList) {
    const alreadyStartsVocative =
      isTwoPersonMode &&
      otherCap &&
      new RegExp(`^(?:${otherLower}\\s+(?:à|ơi)|${selfLower}\\s+và\\s+${otherLower})`, 'iu').test(
        resolvedOut
      );
    const vocativePrefix =
      isTwoPersonMode && otherCap && options.index === 0 && !alreadyStartsVocative
        ? `${otherCap} à, `
        : '';

    if (/^đừng\s+bao\s+giờ\s+/iu.test(resolvedOut)) {
      const lead =
        pronounKey === 'tao'
          ? `${selfCap} không bao giờ `
          : `${selfCap} tự nhắc mình không bao giờ `;
      resolvedOut = resolvedOut.replace(
        /^đừng\s+bao\s+giờ\s+/iu,
        vocativePrefix
          ? `${vocativePrefix}${lead.charAt(0).toLowerCase() + lead.slice(1)}`
          : lead
      );
    } else if (/^đừng\s+/iu.test(resolvedOut)) {
      const lead = `${selfCap} tự nhắc mình đừng `;
      resolvedOut = resolvedOut.replace(
        /^đừng\s+/iu,
        vocativePrefix
          ? `${vocativePrefix}${lead.charAt(0).toLowerCase() + lead.slice(1)}`
          : lead
      );
    } else if (/^hãy\s+cứ\s+/iu.test(resolvedOut)) {
      const lead = `${selfCap} vẫn cứ `;
      resolvedOut = resolvedOut.replace(
        /^hãy\s+cứ\s+/iu,
        vocativePrefix
          ? `${vocativePrefix}${lead.charAt(0).toLowerCase() + lead.slice(1)}`
          : lead
      );
    } else if (/^hãy\s+/iu.test(resolvedOut)) {
      const lead = `${selfCap} chọn `;
      resolvedOut = resolvedOut.replace(
        /^hãy\s+/iu,
        vocativePrefix
          ? `${vocativePrefix}${lead.charAt(0).toLowerCase() + lead.slice(1)}`
          : lead
      );
    } else if (/^cứ\s+/iu.test(resolvedOut)) {
      const lead = `${selfCap} vẫn cứ `;
      resolvedOut = resolvedOut.replace(
        /^cứ\s+/iu,
        vocativePrefix
          ? `${vocativePrefix}${lead.charAt(0).toLowerCase() + lead.slice(1)}`
          : lead
      );
    } else if (options.index === 0) {
      const hasSelf = new RegExp(
        `${VI_WORD_BOUNDARY_LEFT}${selfLower}${VI_WORD_BOUNDARY_RIGHT}`,
        'iu'
      ).test(resolvedOut);
      if (!hasSelf) {
        const lowerFirst = resolvedOut.startsWith('*')
          ? '*' + resolvedOut.charAt(1).toLowerCase() + resolvedOut.slice(2)
          : resolvedOut.charAt(0).toLowerCase() + resolvedOut.slice(1);
        resolvedOut = vocativePrefix
          ? `${vocativePrefix}${selfLower} nhận ra rằng ${lowerFirst}`
          : `${selfCap} nhận ra rằng ${lowerFirst}`;
      } else if (vocativePrefix) {
        const lowerFirst = resolvedOut.startsWith('*')
          ? '*' + resolvedOut.charAt(1).toLowerCase() + resolvedOut.slice(2)
          : resolvedOut.charAt(0).toLowerCase() + resolvedOut.slice(1);
        resolvedOut = `${vocativePrefix}${lowerFirst}`;
      }
    }
  }

  return capitalizeSentenceStart(cleanExtraSpaces(restoreTokens(resolvedOut, tokens)));
}

export function transformVietnameseHookToFirstPerson(
  hook: string,
  pronounKey: FirstPersonPronounKey,
  options: { topicKey?: string } = {}
): string {
  const raw = hook.trim();
  if (!raw) return raw;
  const meta = getFirstPersonPronounMeta(pronounKey);
  const { masked, tokens } = protectTokens(raw, VI_PROTECTED_PATTERNS);
  let out = masked;

  if (meta.isAudienceAddress) {
    out = out.replace(
      new RegExp(`${VI_WORD_BOUNDARY_LEFT}CHÚNG\\s+TA${VI_WORD_BOUNDARY_RIGHT}`, 'giu'),
      'ANH EM MÌNH'
    );
    out = out.replace(
      new RegExp(`${VI_WORD_BOUNDARY_LEFT}(?:BẠN|TA)${VI_WORD_BOUNDARY_RIGHT}`, 'giu'),
      'ANH EM'
    );
    if (/^ĐỪNG\s+/iu.test(out)) {
      out = out.replace(/^ĐỪNG\s+/iu, 'ANH EM ĐỪNG ');
    } else if (/^HÃY\s+/iu.test(out)) {
      out = out.replace(/^HÃY\s+/iu, 'ANH EM HÃY ');
    }
    return cleanExtraSpaces(restoreTokens(out, tokens)).toUpperCase();
  }

  const upper = meta.upper;
  const isTwoPersonMode =
    (pronounKey === 'anh' || pronounKey === 'em') &&
    (TWO_PERSON_RELATIONSHIP_TOPICS.has(options.topicKey ?? '') ||
      hasTwoPersonLineCue(raw));
  const otherUpper = meta.counterpartUpper ?? '';
  const pairUpper = pronounKey === 'anh' ? 'ANH VÀ EM' : 'EM VÀ ANH';

  const localTokens: string[] = [];
  const pushLocal = (val: string): string => {
    const idx = localTokens.length;
    localTokens.push(val);
    return `__SP_HLOCAL_${idx}__`;
  };

  if (isTwoPersonMode && otherUpper) {
    out = out.replace(
      new RegExp(`${VI_WORD_BOUNDARY_LEFT}CHÚNG\\s+TA${VI_WORD_BOUNDARY_RIGHT}`, 'giu'),
      () => pushLocal(pairUpper)
    );
    out = out.replace(
      new RegExp(
        `${VI_WORD_BOUNDARY_LEFT}(?:HAI\\s+NGƯỜI|HAI\\s+ĐỨA|CẢ\\s+HAI)${VI_WORD_BOUNDARY_RIGHT}`,
        'giu'
      ),
      () => pushLocal(pairUpper)
    );
    out = out.replace(
      new RegExp(
        `${VI_WORD_BOUNDARY_LEFT}(?:NGƯỜI\\s+ẤY|ĐỐI\\s+PHƯƠNG|NỬA\\s+KIA|NGƯỜI\\s+(?:MÌNH|BẠN)\\s+(?:YÊU|THƯƠNG))${VI_WORD_BOUNDARY_RIGHT}`,
        'giu'
      ),
      () => pushLocal(otherUpper)
    );
  } else {
    const pluralUpper =
      pronounKey === 'anh' || pronounKey === 'em' ? 'CHÚNG MÌNH' : `CHÚNG ${upper}`;
    out = out.replace(
      new RegExp(`${VI_WORD_BOUNDARY_LEFT}CHÚNG\\s+TA${VI_WORD_BOUNDARY_RIGHT}`, 'giu'),
      pronounKey === 'ta' ? 'CHÚNG TA' : pushLocal(pluralUpper)
    );
  }

  out = out.replace(
    new RegExp(`${VI_WORD_BOUNDARY_LEFT}BẠN${VI_WORD_BOUNDARY_RIGHT}`, 'giu'),
    () => pushLocal(upper)
  );
  if (pronounKey !== 'ta') {
    out = out.replace(
      new RegExp(`${VI_WORD_BOUNDARY_LEFT}TA${VI_WORD_BOUNDARY_RIGHT}`, 'giu'),
      () => pushLocal(upper)
    );
  }

  out = out.replace(/__SP_HLOCAL_(\d+)__/g, (_, idxStr: string) => {
    return localTokens[Number(idxStr)] ?? '';
  });

  if (/^ĐỪNG\s+/iu.test(out)) {
    out = out.replace(/^ĐỪNG\s+/iu, `${upper} KHÔNG CÒN `);
  } else if (/^HÃY\s+/iu.test(out)) {
    out = out.replace(/^HÃY\s+/iu, `${upper} CHỌN `);
  }

  return cleanExtraSpaces(restoreTokens(out, tokens)).toUpperCase();
}

const EN_OBJECT_BEFORE_YOU = new RegExp(
  `\\b(to|for|with|beside|around|about|behind|inside|toward|towards|against|without|from|near|by|love|loves|loved|loving|hurt|hurts|hurting|see|sees|saw|seeing|understand|understands|leave|leaves|left|leaving|rescue|rescues|find|finds|found|meet|meets|met|reach|reaches|tell|tells|told|remind|reminds|ask|asks|asked|teach|teaches|make|makes|made|let|lets|keep|keeps|kept|hold|holds|held|break|breaks|stop|stops|value|values|valued|ignore|ignores|ignored|miss|misses|missed|replace|replaces|forget|forgets|remember|remembers|protect|protects|choose|chooses|know|knows|knew|respect|respects|give|gives|gave|hand|hands|carry|carries|heal|heals|drain|drains|save|saves|welcome|owe|judge|judges|shock|shocks|show|shows|told|warn|warns|abandon|abandons|compare|compares|treat|treats|call|calls|answer|answers|wait|waits|waiting)\\s+(\\*?)(you)(\\*?)\\b`,
  'gi'
);

export function transformEnglishLineToFirstPerson(
  line: string,
  pronounKey: FirstPersonPronounKey,
  options: { index?: number; isTopList?: boolean } = {}
): string {
  const raw = line.trim();
  if (!raw) return raw;

  const meta = getFirstPersonPronounMeta(pronounKey);
  const { masked, tokens } = protectTokens(raw, [/\[[^\]]+\]/g]);
  let out = masked;

  if (meta.isAudienceAddress) {
    if (!options.isTopList) {
      if (options.index === 0 && !/^(?:my friends|listen|honestly|truth is)/i.test(out)) {
        const lowerFirst = out.startsWith('*')
          ? '*' + out.charAt(1).toLowerCase() + out.slice(2)
          : out.charAt(0).toLowerCase() + out.slice(1);
        out = `Honestly my friends, ${lowerFirst}`;
      }
    }
    return capitalizeSentenceStart(cleanExtraSpaces(restoreTokens(out, tokens)));
  }

  // Convert 2nd-person English pronouns -> 1st-person (I / me / my / mine / myself)
  out = out.replace(/\byourself\b/gi, (m) => preserveCaseMatch(m, 'myself'));
  out = out.replace(/\byours\b/gi, (m) => preserveCaseMatch(m, 'mine'));
  out = out.replace(/\byour\b/gi, (m) => preserveCaseMatch(m, 'my'));

  // Verb agreement with "you"
  out = out.replace(/\bAre you\b/g, 'Am I');
  out = out.replace(/\bare you\b/g, 'am I');
  out = out.replace(/\bWere you\b/g, 'Was I');
  out = out.replace(/\bwere you\b/g, 'was I');
  out = out.replace(/\bYou['’]re\b/g, 'I’m');
  out = out.replace(/\byou['’]re\b/g, 'I’m');
  out = out.replace(/\bYou are\b/g, 'I am');
  out = out.replace(/\byou are\b/g, 'I am');
  out = out.replace(/\bYou were\b/g, 'I was');
  out = out.replace(/\byou were\b/g, 'I was');
  out = out.replace(/\bYou['’]ve\b/g, 'I’ve');
  out = out.replace(/\byou['’]ve\b/g, 'I’ve');

  // Object positions -> "me"
  out = out.replace(
    EN_OBJECT_BEFORE_YOU,
    (_, lead: string, s1: string, _you: string, s2: string) =>
      `${lead} ${s1}me${s2}`
  );
  // Trailing "you" before punctuation when not subject inversion
  out = out.replace(
    /(?<!\b(?:can|could|will|would|shall|should|may|might|must|do|did|does|am|was|have|had)\s)\b(\*?)(you)(\*?)(?=\s*[,.;:!?—]|$)/gi,
    (_, s1: string, _w: string, s2: string) => `${s1}me${s2}`
  );
  // Remaining subject "you" -> "I"
  out = out.replace(/\b(\*?)you(\*?)\b/gi, (_, s1: string, s2: string) => `${s1}I${s2}`);

  // Rewrite common imperative starts into natural 1st-person reflections
  if (!options.isTopList) {
    if (/^Never\s+/i.test(out)) {
      out = out.replace(/^Never\s+/i, 'I never ');
    } else if (/^Do not\s+/i.test(out)) {
      out = out.replace(/^Do not\s+/i, 'I do not ');
    } else if (/^Don['’]t\s+/i.test(out)) {
      out = out.replace(/^Don['’]t\s+/i, 'I don’t ');
    } else if (/^Stop\s+/i.test(out)) {
      out = out.replace(/^Stop\s+/i, 'I stopped ');
    } else if (/^(?:Keep|Trust|Stay|Live|Forgive|Protect|Build|Invest|Choose|Guard|Hold|Step|Walk|Remember|Release)\s+/i.test(out)) {
      out = out.replace(
        /^(Keep|Trust|Stay|Live|Forgive|Protect|Build|Invest|Choose|Guard|Hold|Step|Walk|Remember|Release)\s+/i,
        (_, verb: string) => `I ${verb.toLowerCase()} `
      );
    } else if (options.index === 0 && !/\b(?:I|my|me|myself|we|our)\b/.test(out)) {
      const lowerFirst = out.startsWith('*')
        ? '*' + out.charAt(1).toLowerCase() + out.slice(2)
        : out.charAt(0).toLowerCase() + out.slice(1);
      out = `I learned that ${lowerFirst}`;
    }
  }

  return capitalizeSentenceStart(cleanExtraSpaces(restoreTokens(out, tokens)));
}

export function transformEnglishHookToFirstPerson(
  hook: string,
  pronounKey: FirstPersonPronounKey
): string {
  const raw = hook.trim();
  if (!raw) return raw;
  const meta = getFirstPersonPronounMeta(pronounKey);
  if (meta.isAudienceAddress) {
    return raw
      .replace(/\bYOURSELF\b/g, 'YOURSELVES')
      .replace(/\bSOMEONE\b/g, 'MY FRIENDS');
  }
  let out = raw
    .replace(/\bYOURSELF\b/g, 'MYSELF')
    .replace(/\bYOURS\b/g, 'MINE')
    .replace(/\bYOUR\b/g, 'MY')
    .replace(/\bYOU ARE\b/g, 'I AM')
    .replace(/\bYOU WERE\b/g, 'I WAS')
    .replace(
      EN_OBJECT_BEFORE_YOU,
      (_, lead: string, s1: string, _you: string, s2: string) =>
        `${lead} ${s1}ME${s2}`
    )
    .replace(
      /(?<!\b(?:CAN|COULD|WILL|WOULD|SHALL|SHOULD|MAY|MIGHT|MUST|DO|DID|DOES|AM|WAS|HAVE|HAD)\s)\b(\*?)(YOU)(\*?)(?=\s*[,.;:!?—]|$)/gi,
      (_, s1: string, _w: string, s2: string) => `${s1}ME${s2}`
    )
    .replace(/\bYOU\b/g, 'I');
  if (/^NEVER\s+/i.test(out)) {
    out = out.replace(/^NEVER\s+/i, 'I NEVER ');
  } else if (/^STOP\s+/i.test(out)) {
    out = out.replace(/^STOP\s+/i, 'I STOPPED ');
  }
  return cleanExtraSpaces(out).toUpperCase();
}

const EN_STOPWORDS = new Set([
  'about', 'above', 'after', 'again', 'against', 'almost', 'alone', 'along',
  'already', 'always', 'among', 'another', 'around', 'because', 'become',
  'before', 'behind', 'being', 'below', 'beside', 'between', 'beyond', 'could',
  'during', 'either', 'enough', 'every', 'everyone', 'everything', 'first',
  'inside', 'instead', 'itself', 'later', 'little', 'maybe', 'might', 'myself',
  'never', 'nobody', 'nothing', 'often', 'other', 'others', 'outside', 'people',
  'perhaps', 'quietly', 'rather', 'really', 'should', 'simply', 'since',
  'someone', 'something', 'sometimes', 'still', 'their', 'there', 'these',
  'thing', 'things', 'those', 'though', 'through', 'today', 'together', 'toward',
  'towards', 'under', 'until', 'whatever', 'whenever', 'where', 'whether',
  'which', 'while', 'without', 'would', 'yourself',
]);

/**
 * Ensures an English subtitle line has one impactful `*keyword*` highlight
 * if it does not already contain `*...*` markers.
 */
export function highlightEnglishKeywordIfMissing(enLine: string): string {
  const trimmed = enLine.trim();
  if (!trimmed || /\*[^*]+\*/.test(trimmed)) {
    return trimmed;
  }

  // Strip [pause] tags temporarily while scanning words
  const tokens = trimmed.split(/(\s+)/);
  let bestIdx = -1;
  let bestScore = -1;

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (!tok || /^\s+$/.test(tok) || tok.startsWith('[')) continue;
    const match = tok.match(/^([^A-Za-z]*)([A-Za-z][A-Za-z'’-]*)([^A-Za-z]*)$/);
    if (!match) continue;
    const cleanWord = match[2].toLowerCase().replace(/['’-].*$/, '');
    if (cleanWord.length < 4 || EN_STOPWORDS.has(cleanWord)) continue;
    // Prefer strong nouns/adjectives/verbs slightly later in the sentence
    const positionBonus = i / Math.max(1, tokens.length);
    const score = cleanWord.length + positionBonus * 2;
    if (score > bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }

  if (bestIdx === -1) return trimmed;
  tokens[bestIdx] = tokens[bestIdx].replace(
    /^([^A-Za-z]*)([A-Za-z][A-Za-z'’-]*)([^A-Za-z]*)$/,
    '$1*$2*$3'
  );
  return tokens.join('');
}

export const ENGLISH_TOP_LIST_HOOK_TEMPLATES: Record<string, string> = {
  'top-love-long-distance': '{N} FEELINGS ONLY LONG-DISTANCE LOVERS UNDERSTAND',
  'top-love-true-signs': '{N} SIGNS SOMEONE LOVES YOU GENUINELY',
  'top-love-breakup-mistakes': '{N} MISTAKES THAT QUIETLY BREAK LOVE APART',
  'top-love-smart-rules': '{N} THINGS MATURE HEARTS NEVER DO IN LOVE',
  'top-love-harsh-truths': '{N} HONEST TRUTHS ABOUT REAL LOVE',
  'top-relationships-heart': '{N} TRUTHS ABOUT HUMAN NATURE WORTH LEARNING EARLY',
  'top-wealth-habits': '{N} QUIET HABITS THAT BUILD LASTING WEALTH',
  'top-selfworth-respect': '{N} RULES SO NOBODY EVER TAKES YOU FOR GRANTED',
  'top-mindset-calm': '{N} WAYS TO KEEP INNER PEACE THROUGH ANY STORM',
  'top-discipline-breakthrough': '{N} DISCIPLINE HABITS FOR UNSTOPPABLE GROWTH',
  'top-youth-lessons': '{N} YOUTH LESSONS YOU WILL THANK YOURSELF FOR EARLY',
  'top-letting-go-peace': '{N} THINGS TO LET GO OF FOR A LIGHTER LIFE',
  'top-family-gratitude': '{N} MEANINGFUL TRUTHS ABOUT PARENTS AND HOME',
  'top-karma-kindness': '{N} LAWS OF KARMA EVERYONE EVENTUALLY MEETS',
  'top-loneliness-strong': '{N} TRUTHS WHEN YOU LEARN TO WALK STRONG ALONE',
  'top-overthinking-2am': '{N} 2 AM THOUGHTS EVERY OVERTHINKER KNOWS TOO WELL',
  'top-introvert-feelings': '{N} QUIET FEELINGS ONLY INTROVERTS TRULY UNDERSTAND',
  'top-workplace-truths': '{N} WORKPLACE TRUTHS THAT SAVE YOUR ENERGY EARLY',
  'top-psychology-tricks': '{N} PSYCHOLOGY SIGNS TO READ PEOPLE IN SECONDS',
  'top-friendship-signs': '{N} REALITIES ABOUT FRIENDSHIP AS WE GROW UP',
  'top-peer-pressure-wake': '{N} REMINDERS TO BREAK FREE FROM PEER PRESSURE',
  'top-breakup-signs': '{N} MOMENTS YOU REALIZE YOU HAVE TRULY MOVED ON',
  'top-study-anti-procrastination': '{N} SIMPLE HABITS TO BEAT PROCRASTINATION AND FOCUS',
  'top-suy-pretending-ok': '{N} QUIET HURTS OF ALWAYS PRETENDING TO BE OKAY',
  'top-suy-unrequited-love': '{N} LONELY MOMENTS OF LOVING SOMEONE UNREQUITED',
  'top-suy-nostalgia': '{N} THINGS YOU MISS WHEN CLOSE FRIENDS TURN TO STRANGERS',
  'top-mood-storytelling-night': '{N} LATE-NIGHT MOMENTS THAT QUIETLY TOUCH YOUR HEART',
  'top-unfinished-love-signs': '{N} REASONS UNFINISHED LOVE STAYS UNFORGETTABLE',
  'top-quiet-letting-go': '{N} SIGNS SOMEONE HAS CHOSEN TO LET GO IN SILENCE',
  'top-time-nostalgia': '{N} MOMENTS YOU REALIZE HOW FAST TIME HAS FLOWN',
  'top-two-person-anh-em': '{N} QUIET MOMENTS ONLY TWO HEARTS TRULY UNDERSTAND',
  'top-stoicism-rules': '{N} STOIC PRINCIPLES THAT MAKE YOU UNSHAKABLE',
  'top-dark-psychology-signs': '{N} DARK PSYCHOLOGY SIGNS PEOPLE REVEAL WITHOUT SPEAKING',
  'top-late-night-pov': '{N} LATE-NIGHT THOUGHTS THAT HIT DIFFERENT AT 2 AM',
  'top-quiet-wealth-habits': '{N} QUIET HABITS THAT SEPARATE REAL WEALTH FROM NOISE',
  'top-unspoken-rules': '{N} UNSPOKEN LIFE RULES NOBODY TEACHES IN SCHOOL',
};

export const ENGLISH_TOPIC_HOOKS: Record<string, string[]> = {
  mindset: [
    'THE MORE YOU GROW, THE LESS YOU NEED TO EXPLAIN',
    'QUIET MINDS SEE CLEARER THROUGH EVERY STORM',
    'SILENCE IS OFTEN THE LOUDEST ANSWER',
    'PROTECT YOUR PEACE BEFORE PROVING A POINT',
  ],
  'letting-go': [
    'LET GO OF YESTERDAY SO TODAY CAN BREATHE',
    'HEALING BEGINS WHEN YOU STOP HOLDING PAIN',
    'WALKING AWAY IS SOMETIMES HOW YOU SAVE YOURSELF',
    'AFTER HEAVY RAIN, SUNLIGHT ALWAYS RETURNS',
  ],
  discipline: [
    'MOTIVATION STARTS YOU, DISCIPLINE CARRIES YOU HOME',
    'STAY CONSISTENT IN SILENCE UNTIL RESULTS SPEAK',
    'SMALL DAILY HABITS BUILD UNSTOPPABLE LIVES',
    'DO NOT TRADE YOUR FUTURE FOR EASY HOURS TODAY',
  ],
  relationships: [
    'NOT EVERYONE SMILING BESIDE YOU MEANS YOU WELL',
    'KINDNESS WITHOUT BOUNDARIES INVITES EXHAUSTION',
    'HARD TIMES REVEAL WHO TRULY BELONGS BESIDE YOU',
    'FEWER FRIENDS WITH DEEPER LOYALTY IS REAL WEALTH',
  ],
  wealth: [
    'BUILD SKILLS IN SILENCE SO FREEDOM FOLLOWS LATER',
    'FINANCIAL PEACE IS THE QUIETEST FORM OF CONFIDENCE',
    'MONEY BUYS CHOICES FOR THE PEOPLE YOU LOVE',
    'NEVER CHASE FLASH OVER REAL SOLID ROOTS',
  ],
  'self-worth': [
    'NEVER SHRINK YOURSELF TO KEEP THE WRONG PEOPLE',
    'WHEN YOU HONOR YOUR WORTH, THE WORLD ADJUSTS',
    'SELF-RESPECT IS YOUR STRONGEST QUIET CROWN',
    'BECOME THE PEACEFUL GARDEN YOU KEEP SEEKING',
  ],
  love: [
    'REAL LOVE FEELS LIKE CALM, NOT CONSTANT ANXIETY',
    'LOVE RIGHT AND YOU FINALLY STOP FEELING ALONE',
    'CHEMISTRY SPARKS LOVE, KINDNESS MAKES IT LAST',
    'THE RIGHT HEART NEVER LEAVES YOU GUESSING',
  ],
  family: [
    'NEVER WAIT UNTIL YOU ARE FREE TO CALL HOME',
    'PARENTS GROW OLDER FASTER THAN WE REALIZE',
    'NO OUTSIDE WIN REPLACES A WARM FAMILY DINNER',
    'HAVING PARENTS TO RETURN TO IS LIFE’S RAREST GRACE',
  ],
  loneliness: [
    'WALKING ALONE IS BETTER THAN WRONG COMPANY',
    'QUIET SOLITUDE FORGES YOUR STEADIEST STRENGTH',
    'BECOME YOUR OWN ANCHOR IN EVERY SEASON',
    'SOLITUDE TEACHES WHAT CROWDED ROOMS HIDE',
  ],
  karma: [
    'QUIET KINDNESS NEVER GOES UNNOTICED BY TIME',
    'WALK WITH AN HONEST HEART AND SLEEP IN PEACE',
    'WHAT YOU PLANT TODAY BLOOMS IN YOUR TOMORROW',
    'GENTLE SOULS ARE ALWAYS PROTECTED IN TIME',
  ],
  youth: [
    'EVERYONE BLOOMS ON THEIR OWN UNIQUE TIMELINE',
    'TODAY IS THE YOUNGEST YOU WILL EVER BE AGAIN',
    'KEEP MOVING FORWARD IN YOUR OWN SEASON',
    'YOUTH SHINES BRIGHTEST WHEN YOU DARE TO GROW',
  ],
  overthinking: [
    '2 AM IS WHEN QUIET MINDS HURT THEMSELVES MOST',
    'MOST MIDNIGHT FEARS NEVER SURVIVE THE MORNING',
    'SLOW DOWN YOUR BREATH AND LET YOUR MIND REST',
    'YOU FEEL TOO DEEPLY BECAUSE YOUR HEART CARES',
  ],
  introvert: [
    'INTROVERTS ARE NOT COLD, JUST SELECTIVELY WARM',
    'QUIET EVENINGS ALONE RECHARGE THE DEEPEST SOULS',
    'SPEAKING LESS HELPS YOU NOTICE EVERYTHING MORE',
    'PEACE LIVES INSIDE A SMALL, TRUSTED CIRCLE',
  ],
  workplace: [
    'PROTECT YOUR ENERGY AFTER THE WORKDAY ENDS',
    'WORK HARD FOR CRAFT, NEVER LOSE YOUR HEALTH',
    'SKILLS ARE YOUR REAL SECURITY IN ANY CAREER',
    'DO NOT POUR ALL YOUR PEACE INTO TEMPORARY DESKS',
  ],
  psychology: [
    'SILENCE OFTEN REVEALS MORE THAN LOUD EXCUSES',
    'WATCH CONSISTENT ACTIONS, NOT POLISHED WORDS',
    'UNDERSTANDING HUMAN NATURE PROTECTS YOUR PEACE',
    'CALM OBSERVERS CATCH WHAT RUSHED MINDS MISS',
  ],
  friendship: [
    'GROWING UP TURNS CROWDS INTO A FEW REAL FRIENDS',
    'TRUE FRIENDS SHOW UP WHEN LIGHTS GO DARK',
    'DISTANCE NEVER BREAKS BONDS BUILT ON HONESTY',
    'LOYALTY OUTLASTS A HUNDRED CASUAL HANGOUTS',
  ],
  'peer-pressure': [
    'STOP COMPARING YOUR CHAPTER ONE TO SOMEONE’S TEN',
    'SOCIAL MEDIA SHOWS HIGHLIGHTS, NEVER THE STRUGGLE',
    'RUN YOUR OWN RACE AT YOUR OWN STEADY PACE',
    'YOU ARE NOT BEHIND IN YOUR OWN LIFE',
  ],
  breakup: [
    'TRUE CLOSURE IS WHEN THEIR NAME STOPS HURTING',
    'LOSING THE WRONG PERSON SAVES YOUR FUTURE',
    'SOME GOODBYES ARRIVE TO SET YOUR HEART FREE',
    'LOVE YOURSELF GENTLY AFTER EVERY HEARTBREAK',
  ],
  study: [
    'FIVE HONEST MINUTES BEAT HOURS OF OVERTHINKING',
    'PUT THE SCREEN AWAY AND RECLAIM YOUR FOCUS',
    'CONSISTENCY AT YOUR DESK CHANGES YOUR FUTURE',
    'DISCIPLINE TODAY COSTS LESS THAN REGRET LATER',
  ],
  'silent-pain': [
    'SMILING ALL DAY WHILE CARRYING QUIET STORMS INSIDE',
    'IT IS OKAY TO REST WHEN STRENGTH FEELS HEAVY',
    'TEARS WASH CLEAN WHAT SILENCE HELD TOO LONG',
    'BE GENTLE WITH YOURSELF ON EXHAUSTING NIGHTS',
  ],
  unrequited: [
    'CARING DEEPLY FOR SOMEONE WHO ONLY SEES A FRIEND',
    'SOME DOORS STAY CLOSED NO MATTER HOW SOFT YOU KNOCK',
    'YOU DESERVE TO BE CHOSEN, NEVER KEPT WAITING',
    'CLOSE ONE-SIDED CHAPTERS SO REAL LOVE FINDS YOU',
  ],
  nostalgia: [
    'THE HARDEST PART IS WHEN CLOSE SOULS BECOME STRANGERS',
    'OLD SONGS BRING BACK ENTIRE FORGOTTEN SEASONS',
    'GOOD MEMORIES STAY EVEN AFTER ROADS DIVIDE',
    'THANK YESTERDAY SOFTLY AND KEEP WALKING FORWARD',
  ],
  'mood-storytelling': [
    'LATE NIGHT BUS RIDES AND UNSPOKEN STORIES',
    'RAINY CAFÉS HOLD A HUNDRED QUIET THOUGHTS',
    'SLOW DOWN TONIGHT IF TODAY FELT TOO HEAVY',
    'EVEN GRAY DAYS DESERVE A GENTLE BREATH',
  ],
  'unfinished-love': [
    'UNFINISHED LOVE ECHOES LONGEST IN MEMORY',
    'RIGHT HEARTS SOMETIMES MEET IN THE WRONG SEASON',
    'SOME CHAPTERS END WITHOUT EVER LOSING CARE',
    'FOLD OLD PROMISES GENTLY AND WALK FORWARD',
  ],
  'quiet-letting-go': [
    'REAL LETTING GO HAPPENS WITHOUT A SINGLE WORD',
    'WHEN HOPE FADES, QUIET STEPS SPEAK LOUDEST',
    'WALKING AWAY IN PEACE PROTECTS YOUR DIGNITY',
    'RELEASE WHAT HURTS SO CALM CAN RETURN',
  ],
  'time-nostalgia': [
    'TIME FLIES FASTER THAN HALF OUR GOODBYES',
    'CHILDHOOD SUMMERS NEVER RETURN THE SAME WAY',
    'HOLD FAMILY CLOSE BEFORE TODAY BECOMES MEMORY',
    'SLOW DOWN TODAY SO NOTHING PRICELESS SLIPS BY',
  ],
  'two-person-confession': [
    'REAL PEACE IS WHEN TWO HEARTS BREATHE AS ONE',
    'I AM TIRED OF ALWAYS WALKING ONE STEP BEHIND YOU',
    'QUIET CONFESSIONS ONLY TWO CLOSE HEARTS UNDERSTAND',
    'STAYING TENDER WITH EACH OTHER THROUGH EVERY STORM',
  ],
  stoicism: [
    'CONTROL YOUR REACTION AND NOBODY CAN CONTROL YOU',
    'THE CALMEST PERSON IN THE ROOM ALWAYS HOLDS POWER',
    'SUFFER LESS BY LETTING GO OF WHAT YOU CANNOT CONTROL',
    'STOIC MINDS DO NOT PANIC OVER TEMPORARY STORMS',
  ],
  'dark-psychology': [
    'WATCH WHAT PEOPLE DO WHEN THEY THINK NOBODY IS LOOKING',
    'SILENCE IS THE FASTEST WAY TO READ SOMEONE IN SECONDS',
    'PEOPLE REVEAL THEIR INTENTIONS THROUGH SMALL INCONSISTENCIES',
    'STOP LISTENING TO CHARM AND START OBSERVING PATTERNS',
  ],
  'late-night-pov': [
    'POV: IT IS 2 AM AND EVERYTHING FINALLY MAKES SENSE',
    'MIDNIGHT SILENCE ALWAYS BRINGS OUT THE HONEST VERSION OF YOU',
    'IT HITS DIFFERENT WHEN YOU REALIZE HOW MUCH YOU CHANGED',
    'AT 2 AM YOU EITHER OVERTHINK OR QUIETLY OUTGROW IT ALL',
  ],
  'quiet-wealth': [
    'REAL WEALTH IS QUIET; INSECURITY ALWAYS NEEDS AN AUDIENCE',
    'SILENT HABITS BUILD FREEDOM WHILE LOUD EGOS STAY BROKE',
    'GET RICH IN SILENCE AND LET PEACE BE YOUR LUXURY',
    'OWN YOUR TIME BEFORE CHASING ANYONE ELSE’S APPLAUSE',
  ],
  'unspoken-rules': [
    'UNSPOKEN RULES ABOUT LIFE NOBODY TELLS YOU SOON ENOUGH',
    'ONCE YOU LEARN THESE QUIET TRUTHS, NOTHING SHOCKS YOU',
    'LIFE GETS EASIER WHEN YOU STOP EXPECTING YOURSELF IN OTHERS',
    'HARD LESSONS NOBODY MENTIONS UNTIL YOU LIVE THEM',
  ],
};

export const ENGLISH_TOPIC_AUTHORS: Record<string, string> = {
  mindset: '— Quiet Wisdom',
  'letting-go': '— Healing Notes',
  discipline: '— Daily Mastery',
  relationships: '— Life Lessons',
  wealth: '— Grounded Living',
  'self-worth': '— Inner Poise',
  love: '— Love Notes',
  family: '— Warm Home',
  loneliness: '— Solitude Notes',
  karma: '— Gentle Karma',
  youth: '— Youth Reflections',
  overthinking: '— 2 AM Thoughts',
  introvert: '— Quiet Corner',
  workplace: '— Career Notes',
  psychology: '— Mind Insights',
  friendship: '— True Bonds',
  'peer-pressure': '— Own Your Pace',
  breakup: '— Moving On',
  study: '— Deep Focus',
  'silent-pain': '— Midnight Heart',
  unrequited: '— Unspoken Love',
  nostalgia: '— Memory Lane',
  'mood-storytelling': '— Night Radio',
  'unfinished-love': '— Half-Told Story',
  'quiet-letting-go': '— Silent Closure',
  'time-nostalgia': '— Passing Years',
  'two-person-confession': '— Two Hearts',
  stoicism: '— Daily Stoic',
  'dark-psychology': '— Human Nature',
  'late-night-pov': '— 2 AM POV',
  'quiet-wealth': '— Quiet Wealth',
  'unspoken-rules': '— Unspoken Rules',
};

export function getEnglishAuthorForTopic(topicKey: string): string {
  return ENGLISH_TOPIC_AUTHORS[topicKey] ?? '— Quiet Wisdom';
}

export function getEnglishHookForTopic(
  topicKey: string,
  variantIndex = 0
): string {
  const pool = ENGLISH_TOPIC_HOOKS[topicKey] ?? ENGLISH_TOPIC_HOOKS.mindset;
  const idx = ((variantIndex % pool.length) + pool.length) % pool.length;
  return pool[idx];
}

export function getEnglishTopHook(
  templateId: string,
  topicKey: string,
  countN: number
): string {
  const tpl = ENGLISH_TOP_LIST_HOOK_TEMPLATES[templateId];
  if (tpl) {
    return tpl.replace(/\{N\}/g, String(countN));
  }
  const fallbackMap: Record<string, string> = {
    love: `{N} HONEST TRUTHS ABOUT LOVE`,
    relationships: `{N} QUIET LESSONS ABOUT PEOPLE`,
    'silent-pain': `{N} FEELINGS WHEN YOU KEEP SMILING THROUGH PAIN`,
    overthinking: `{N} MIDNIGHT THOUGHTS OVERTHINKERS KNOW`,
  };
  return (
    fallbackMap[topicKey]?.replace(/\{N\}/g, String(countN)) ??
    `${countN} QUIET TRUTHS WORTH REMEMBERING`
  );
}

export interface TwoPersonPovTemplate {
  id: string;
  topicKey:
    | 'quiet-letting-go'
    | 'unfinished-love'
    | 'unrequited'
    | 'breakup'
    | 'love';
  keywords: string[];
  hookTemplate: string;
  englishHook: string;
  author: string;
  lines: Array<{ vi: string; en: string }>;
}

export const TWO_PERSON_POV_SCRIPT_SETS: TwoPersonPovTemplate[] = [
  {
    id: 'tp-quiet-tired',
    topicKey: 'quiet-letting-go',
    keywords: ['mệt rồi', 'đi phía sau', 'tình yêu', 'buông bỏ', 'lặng lẽ', 'suy'],
    hookTemplate: '{OTHER} À, {SELF} MỆT RỒI, VÌ {SELF} MÃI LÀ NGƯỜI ĐI PHÍA SAU {OTHER}',
    englishHook: 'I AM TIRED OF ALWAYS WALKING ONE STEP BEHIND YOU',
    author: '— Tâm Sự Hai Người',
    lines: [
      {
        vi: '{Other} à, {self} *mệt* rồi, vì {self} mãi là người luôn đi phía sau {other}.',
        en: 'Honestly, I am *exhausted* from always walking silently one step behind you.',
      },
      {
        vi: '{Self} từng chạy theo nhịp bước của {other} [ngừng 0.6s] đến mức quên mất bản thân mình cũng biết *đau*.',
        en: 'I chased your pace for so long that I forgot my own heart could *ache*.',
      },
      {
        vi: 'Có những đêm {self} nhìn màn hình đợi tin nhắn của {other}, chỉ để tự an ủi rằng {other} đang *bận*.',
        en: 'Late at night I stared at my phone waiting for your reply, pretending you were just *busy*.',
      },
      {
        vi: '{Self} chưa từng trách {other} vô tâm, {self} chỉ *giận* mình đã đặt quá nhiều kỳ vọng.',
        en: 'I never blamed your distance; I only *faulted* myself for hoping too deeply.',
      },
      {
        vi: 'Hóa ra cô đơn nhất không phải là một mình, mà là đứng ngay cạnh {other} nhưng lòng *lạc* mất nhau.',
        en: 'The loneliest place was never solitude—it was standing beside you feeling *worlds apart*.',
      },
      {
        vi: 'Từ nay {self} trả lại tự do cho {other}, và cũng *trả lại* bình yên cho trái tim {self}.',
        en: 'Starting tonight I return your freedom, and quietly reclaim my own *peace*.',
      },
      {
        vi: 'Không chặn số, không trách móc, {self} chỉ *lặng lẽ* thu lại mọi quan tâm từng trao.',
        en: 'No blocking and no bitter speeches—I am simply gathering back my quiet *care*.',
      },
      {
        vi: 'Cảm ơn {other} đã từng là thanh xuân, dù từ nay {self} không thể *nắm tay* {other} nữa.',
        en: 'Thank you for being my brightest chapter, even if I can no longer *hold* your hand.',
      },
    ],
  },
  {
    id: 'tp-unfinished-promises',
    topicKey: 'unfinished-love',
    keywords: ['dang dở', 'lời hứa', 'tình cảm', 'tương lai', 'suy'],
    hookTemplate: '{SELF} VÀ {OTHER} ĐÃ HỨA RẤT NHIỀU, CHỈ TIẾC LÀ DỪNG LẠI QUÁ SỚM',
    englishHook: 'WE MADE SO MANY PROMISES YET STOPPED TOO SOON',
    author: '— Góc Dang Dở',
    lines: [
      {
        vi: '{Other} à, đau nhất không phải cãi vã, mà là những lời hứa của {self} và {other} còn *dang dở*.',
        en: 'What hurts sharpest is not fighting—it is every promise we left *unfinished*.',
      },
      {
        vi: '{Self} vẫn nhớ quán cà phê năm ấy [ngừng 0.5s] nơi {other} từng nói sẽ *đi cùng* {self} thật lâu.',
        en: 'I still remember that quiet café where you once promised to *stay* beside me.',
      },
      {
        vi: 'Gặp nhau vào những ngày còn chênh vênh, {self} thương {other} thật lòng nhưng lại *vụng về*.',
        en: 'Meeting during restless years, I loved you earnestly yet stumbled in *clumsy* ways.',
      },
      {
        vi: 'Lời xin lỗi {self} nói ra quá muộn, còn cái ôm cuối cùng với {other} thì lại quá *vội vàng*.',
        en: 'My apology arrived too late, while our final embrace ended far too *fast*.',
      },
      {
        vi: 'Chuyến đi hai đứa từng lên lịch cho mùa thu ấy, cuối cùng chỉ còn {self} tự đi một *nửa đường*.',
        en: 'The autumn trip we planned together now lives only inside faded *drafts*.',
      },
      {
        vi: 'Đi ngang con đường cũ, {self} vẫn bất giác quay nhìn xem có *bóng dáng* {other} không.',
        en: 'Passing our old street, I still instinctively look around hoping to catch your *shadow*.',
      },
      {
        vi: 'Nhưng cuộc đời không có chữ nếu, {self} đành *cất giữ* đoạn ký ức này vào góc dịu dàng nhất.',
        en: 'Life offers no rewind, so I tuck our memories inside the gentlest corner of my *heart*.',
      },
      {
        vi: 'Chúc {other} sau này bình an, tìm được người *nắm tay* {other} chẳng bao giờ buông.',
        en: 'May you walk in peace ahead and find someone who never lets *go*.',
      },
    ],
  },
  {
    id: 'tp-unrequited-shadow',
    topicKey: 'unrequited',
    keywords: ['đơn phương', 'bạn thân', 'đứng sau', 'chờ đợi', 'suy'],
    hookTemplate: 'ĐAU NHẤT LÀ KHI {SELF} THƯƠNG {OTHER} NHƯNG CHỈ ĐƯỢC GỌI LÀ BẠN',
    englishHook: 'LOVING YOU DEEPLY WHILE ONLY BEING CALLED A FRIEND',
    author: '— Chuyện Đơn Phương',
    lines: [
      {
        vi: '{Other} à, cảm giác tệ nhất là {self} thương {other} nhiều hơn một người bạn, nhưng không *dám* nói ra.',
        en: 'Honestly, caring for you beyond friendship while staying *silent* aches every day.',
      },
      {
        vi: '{Self} luôn có mặt mỗi khi {other} buồn [ngừng 0.5s] dù biết người {other} nghĩ tới chẳng phải *là* {self}.',
        en: 'I always show up whenever you hurt, knowing full well someone else owns your *thoughts*.',
      },
      {
        vi: 'Mỗi lần {other} kể về người kia, {self} vẫn mỉm cười lắng nghe dù lòng *thắt* lại.',
        en: 'Every time you talk about someone else, I smile steadily while my chest *tightens*.',
      },
      {
        vi: '{Self} tự nhủ chỉ cần được nhìn {other} vui là đủ, nhưng đêm về lại thấy *chạnh lòng*.',
        en: 'I tell myself seeing you smile is enough, yet midnight silence still *stings*.',
      },
      {
        vi: 'Có những tin nhắn {self} gõ rồi lại xóa, vì sợ nói ra sẽ *mất* luôn tư cách cạnh {other}.',
        en: 'Countless messages stay typed and deleted, out of fear of losing even your *company*.',
      },
      {
        vi: 'Rồi đến một ngày {self} hiểu ra, sự *kiên nhẫn* của {self} không thể thay thế rung động nơi {other}.',
        en: 'Eventually I learned my quiet devotion cannot manufacture feelings inside your *heart*.',
      },
      {
        vi: '{Self} sẽ lùi lại một bước để trả cho {other} khoảng trời riêng thật *thoải mái*.',
        en: 'I am stepping back gently now to give you room without quiet *pressure*.',
      },
      {
        vi: 'Mong {other} luôn rạng rỡ, còn phần *tổn thương* này để {self} tự chữa lành lấy.',
        en: 'Keep shining brightly ahead; I will quietly mend my own bruised *heart*.',
      },
    ],
  },
  {
    id: 'tp-breakup-moving-on',
    topicKey: 'breakup',
    keywords: ['chia tay', 'hết thương', 'buông tay', 'quên', 'suy'],
    hookTemplate: 'TỪ NGÀY KHÔNG CÒN {OTHER} BÊN CẠNH, {SELF} HỌC CÁCH TỰ ÔM LẤY MÌNH',
    englishHook: 'SINCE LOSING YOU, I LEARNED HOW TO HOLD MY OWN HEART',
    author: '— Sau Chia Tay',
    lines: [
      {
        vi: '{Other} à, ngày mình rời đi, {self} cứ ngỡ bản thân sẽ *gục ngã* thật lâu.',
        en: 'When we parted ways, I truly feared my world would *collapse* forever.',
      },
      {
        vi: 'Những tuần đầu không có {other}, căn phòng quen bỗng trở nên *rộng* và lạnh đến lạ.',
        en: 'During the first weeks without you, every familiar room felt strangely *cold*.',
      },
      {
        vi: '{Self} từng cầm điện thoại định gọi cho {other} [ngừng 0.6s] rồi chợt nhớ ra mình *chẳng còn* quyền ấy nữa.',
        en: 'I reached for my phone to call you, only remembering I no longer held that *right*.',
      },
      {
        vi: 'Khoảnh khắc đau nhất không phải lúc {other} quay lưng, mà là khi *thói quen* có {other} vẫn còn.',
        en: 'The sharpest sting was not your goodbye, but old daily *habits* echoing your name.',
      },
      {
        vi: 'Nhưng rồi thời gian dịu dàng dạy {self} cách tự pha trà, tự đi dạo và tự *vỗ về* mình.',
        en: 'Slowly, gentle days taught me to walk alone and soothe my own *mind*.',
      },
      {
        vi: 'Hôm nay nghe lại bài hát cũ từng nghe cùng {other}, lòng {self} cuối cùng đã *phẳng lặng*.',
        en: 'Hearing our old song today, my heart finally stayed completely *calm*.',
      },
      {
        vi: '{Self} không còn hận {other}, cũng chẳng còn trách mình vì những ngày đã *dại khờ*.',
        en: 'No anger remains toward you, nor regret for how earnestly I once *loved*.',
      },
      {
        vi: 'Cảm ơn đoạn đường từng đi cùng {other}, giờ {self} sẵn sàng bước tiếp với *nụ cười* nhẹ tênh.',
        en: 'Thank you for the miles we shared; now I step forward feeling *light* again.',
      },
    ],
  },
  {
    id: 'tp-mature-love',
    topicKey: 'love',
    keywords: ['tình yêu', 'bình yên', 'trưởng thành', 'bên nhau', 'chân thành'],
    hookTemplate: '{OTHER} À, ĐIỀU {SELF} CẦN KHÔNG PHẢI LỜI HỨA XA XÔI, MÀ LÀ BÌNH YÊN CẠNH {OTHER}',
    englishHook: 'ALL I EVER WANTED WAS QUIET PEACE BESIDE YOU',
    author: '— Chuyện Tình Cảm',
    lines: [
      {
        vi: '{Other} à, càng trưởng thành {self} càng không cần một tình yêu *ồn ào* hay phô trương.',
        en: 'Growing older, I stopped wanting noisy fireworks and chose quiet *warmth* beside you.',
      },
      {
        vi: 'Điều {self} mong nhất chỉ là cuối ngày mệt mỏi [ngừng 0.5s] vẫn có {other} ngồi nghe {self} *kể chuyện*.',
        en: 'All I hope for after long days is sitting calmly while we share simple *stories*.',
      },
      {
        vi: 'Khi có hiểu lầm xảy ra, {self} chọn *ôm* lấy {other} trước khi để cái tôi kịp lên tiếng.',
        en: 'Whenever misunderstandings rise, I choose holding you close before *pride* speaks first.',
      },
      {
        vi: '{Self} biết cuộc sống còn nhiều áp lực, nên {self} luôn muốn mình là nơi {other} thấy *an toàn*.',
        en: 'Life brings enough storms outside, so I want my presence to feel *safe* for you.',
      },
      {
        vi: 'Không cần những bó hoa đắt tiền, chỉ cần {other} giữ trọn sự *chân thành* như ngày đầu.',
        en: 'Skip expensive gestures—simply keep the same honest *warmth* from our first day.',
      },
      {
        vi: 'Nếu ngoài kia có làm {other} buồn, cứ về đây tựa vào vai {self} mà *nghỉ ngơi* một chút.',
        en: 'Whenever the world bruises you, lean right here on my shoulder and *rest*.',
      },
      {
        vi: '{Self} không hứa mọi ngày đều nắng đẹp, nhưng hứa sẽ không *buông tay* {other} giữa trời mưa.',
        en: 'I cannot promise endless sunshine, yet I promise never to leave you in the *rain*.',
      },
      {
        vi: 'Cảm ơn {other} đã ở lại cùng {self}, để hai chữ bình yên có một *mái nhà*.',
        en: 'Thank you for staying beside me and giving peace a real *home*.',
      },
    ],
  },
];

export function renderTwoPersonTemplateString(
  template: string,
  pronounKey: 'anh' | 'em'
): string {
  const selfLower = pronounKey === 'anh' ? 'anh' : 'em';
  const selfCap = pronounKey === 'anh' ? 'Anh' : 'Em';
  const selfUpper = pronounKey === 'anh' ? 'ANH' : 'EM';
  const otherLower = pronounKey === 'anh' ? 'em' : 'anh';
  const otherCap = pronounKey === 'anh' ? 'Em' : 'Anh';
  const otherUpper = pronounKey === 'anh' ? 'EM' : 'ANH';

  return template
    .replace(/\{self\}/g, selfLower)
    .replace(/\{Self\}/g, selfCap)
    .replace(/\{SELF\}/g, selfUpper)
    .replace(/\{other\}/g, otherLower)
    .replace(/\{Other\}/g, otherCap)
    .replace(/\{OTHER\}/g, otherUpper);
}

export type EnglishToneKey =
  | 'auto'
  | 'stoic-deep'
  | 'tough-love'
  | 'late-night-raw'
  | 'conversational';

export const ENGLISH_TONE_OPTIONS: Array<{
  key: EnglishToneKey;
  label: string;
  desc: string;
}> = [
  { key: 'auto', label: 'Tự nhiên (Auto)', desc: 'Natural balanced US/UK narration' },
  {
    key: 'stoic-deep',
    label: 'Stoic & Deep',
    desc: 'Calm, philosophical, measured Stoic authority',
  },
  {
    key: 'tough-love',
    label: 'Tough Love',
    desc: 'Direct, blunt, wake-up call US creator tone',
  },
  {
    key: 'late-night-raw',
    label: '2 AM Raw',
    desc: 'Vulnerable, late-night storytelling and intimate honesty',
  },
  {
    key: 'conversational',
    label: 'Modern US/UK',
    desc: 'Crisp everyday spoken English for Reels and Shorts',
  },
];

export function isValidEnglishToneKey(value: unknown): value is EnglishToneKey {
  return (
    value === 'auto' ||
    value === 'stoic-deep' ||
    value === 'tough-love' ||
    value === 'late-night-raw' ||
    value === 'conversational'
  );
}

export type EnglishHookStyleKey =
  | 'auto'
  | 'curiosity-gap'
  | 'unpopular'
  | 'pov'
  | 'silent-signs';

export const ENGLISH_HOOK_STYLE_OPTIONS: Array<{
  key: EnglishHookStyleKey;
  label: string;
  desc: string;
}> = [
  { key: 'auto', label: 'Hook theo chủ đề', desc: 'Balanced topic hook' },
  {
    key: 'curiosity-gap',
    label: 'Curiosity Gap',
    desc: 'NOBODY TELLS YOU THIS...',
  },
  {
    key: 'unpopular',
    label: 'Unpopular Truth',
    desc: 'UNPOPULAR TRUTH ABOUT...',
  },
  {
    key: 'pov',
    label: 'POV / 2 AM',
    desc: 'POV: YOU FINALLY REALIZED...',
  },
  {
    key: 'silent-signs',
    label: 'Quiet Signs',
    desc: 'QUIET SIGNS YOU NEED TO HEAR...',
  },
];

export function isValidEnglishHookStyleKey(
  value: unknown
): value is EnglishHookStyleKey {
  return (
    value === 'auto' ||
    value === 'curiosity-gap' ||
    value === 'unpopular' ||
    value === 'pov' ||
    value === 'silent-signs'
  );
}

export type EnglishEndingStyleKey = 'none' | 'save-cta' | 'infinite-loop';

export const ENGLISH_ENDING_OPTIONS: Array<{
  key: EnglishEndingStyleKey;
  label: string;
  desc: string;
}> = [
  { key: 'none', label: 'Mặc định', desc: 'End naturally on the final insight' },
  {
    key: 'save-cta',
    label: 'Save CTA',
    desc: 'Close with a soft English save/share prompt',
  },
  {
    key: 'infinite-loop',
    label: 'Loop Vô Cực',
    desc: 'Seamless closing bridge back to line 1',
  },
];

export function isValidEnglishEndingStyleKey(
  value: unknown
): value is EnglishEndingStyleKey {
  return value === 'none' || value === 'save-cta' || value === 'infinite-loop';
}

const TOPIC_SHORT_NOUN_EN: Record<string, string> = {
  mindset: 'INNER PEACE',
  'letting-go': 'LETTING GO',
  discipline: 'REAL DISCIPLINE',
  relationships: 'HUMAN NATURE',
  wealth: 'QUIET WEALTH',
  'self-worth': 'SELF-RESPECT',
  love: 'MATURE LOVE',
  family: 'FAMILY & HOME',
  loneliness: 'WALKING ALONE',
  karma: 'LIFE & KARMA',
  youth: 'YOUR TWENTIES',
  overthinking: '2 AM OVERTHINKING',
  introvert: 'INTROVERT ENERGY',
  workplace: 'CAREER & BOUNDARIES',
  psychology: 'READING PEOPLE',
  friendship: 'REAL FRIENDSHIP',
  'peer-pressure': 'COMPARISON',
  breakup: 'MOVING ON',
  study: 'DEEP FOCUS',
  'silent-pain': 'HIDING PAIN',
  unrequited: 'ONE-SIDED LOVE',
  nostalgia: 'OUTGROWING PEOPLE',
  'mood-storytelling': 'LATE NIGHTS',
  'unfinished-love': 'UNFINISHED LOVE',
  'quiet-letting-go': 'SILENT GOODBYES',
  'time-nostalgia': 'PASSING TIME',
  'two-person-confession': 'TWO HEARTS',
  stoicism: 'STOIC PEACE',
  'dark-psychology': 'HUMAN BEHAVIOR',
  'late-night-pov': '2 AM REALIZATIONS',
  'quiet-wealth': 'SILENT WEALTH',
  'unspoken-rules': 'UNSPOKEN RULES',
};

export function formatEnglishHookByStyle(
  baseHook: string,
  hookStyle: EnglishHookStyleKey,
  topicKey: string,
  options: { isTopList?: boolean; countN?: number } = {}
): string {
  const cleanBase = cleanExtraSpaces(baseHook).toUpperCase();
  if (hookStyle === 'auto') {
    return cleanBase;
  }

  const subject = TOPIC_SHORT_NOUN_EN[topicKey] ?? 'LIFE';
  if (options.isTopList && options.countN) {
    const n = options.countN;
    if (hookStyle === 'curiosity-gap') {
      return `NOBODY TELLS YOU THESE ${n} TRUTHS ABOUT ${subject}`;
    }
    if (hookStyle === 'unpopular') {
      return `${n} UNPOPULAR TRUTHS ABOUT ${subject}`;
    }
    if (hookStyle === 'pov') {
      return `POV: ${n} THINGS YOU REALIZE ABOUT ${subject} AT 2 AM`;
    }
    if (hookStyle === 'silent-signs') {
      return `${n} QUIET SIGNS ABOUT ${subject} NOBODY MENTIONS`;
    }
  }

  if (hookStyle === 'curiosity-gap') {
    if (/^(?:NOBODY|NO ONE|WHAT NOBODY)/i.test(cleanBase)) return cleanBase;
    return `NOBODY TELLS YOU THIS ABOUT ${subject}`;
  }
  if (hookStyle === 'unpopular') {
    if (/^(?:UNPOPULAR|HARD TRUTH)/i.test(cleanBase)) return cleanBase;
    return `UNPOPULAR TRUTH ABOUT ${subject}`;
  }
  if (hookStyle === 'pov') {
    if (/^POV:/i.test(cleanBase)) return cleanBase;
    return `POV: YOU FINALLY UNDERSTOOD ${subject} AT 2 AM`;
  }
  if (hookStyle === 'silent-signs') {
    if (/QUIET SIGNS|SILENT SIGNS/i.test(cleanBase)) return cleanBase;
    return `QUIET SIGNS ABOUT ${subject} WORTH READING TWICE`;
  }
  return cleanBase;
}

export function applyEnglishToneToLine(
  line: string,
  tone: EnglishToneKey,
  options: { index?: number; isTopList?: boolean } = {}
): string {
  const trimmed = line.trim();
  if (!trimmed || tone === 'auto') return trimmed;

  const { masked, tokens } = protectTokens(trimmed, [/\[[^\]]+\]/g]);
  let out = masked;

  if (tone === 'stoic-deep') {
    if (!options.isTopList && options.index === 0 && !/^(?:Marcus|Seneca|Silence|A calm|The strongest|True)/i.test(out)) {
      const lc = out.startsWith('*')
        ? '*' + out.charAt(1).toLowerCase() + out.slice(2)
        : out.charAt(0).toLowerCase() + out.slice(1);
      out = `Remember quietly: ${lc}`;
    } else if (options.index === 2 && !/\[(?:ngừng|pause)/i.test(trimmed)) {
      out = out.replace(/,\s+/, ', [pause 0.5s] ');
    }
  } else if (tone === 'tough-love') {
    if (
      !options.isTopList &&
      options.index === 0 &&
      !/^(?:Hard truth|Stop|Listen|Truth is|Nobody)/i.test(out)
    ) {
      const lc = out.startsWith('*')
        ? '*' + out.charAt(1).toLowerCase() + out.slice(2)
        : out.charAt(0).toLowerCase() + out.slice(1);
      out = `Hard truth: ${lc}`;
    }
    out = out.replace(/\bperhaps\b/gi, 'honestly').replace(/\bgently\b/gi, 'quietly');
  } else if (tone === 'late-night-raw') {
    if (
      !options.isTopList &&
      options.index === 0 &&
      !/^(?:At 2 AM|Late at night|Honestly|It hits|Sometimes)/i.test(out)
    ) {
      const lc = out.startsWith('*')
        ? '*' + out.charAt(1).toLowerCase() + out.slice(2)
        : out.charAt(0).toLowerCase() + out.slice(1);
      out = `At 2 AM, you realize ${lc}`;
    }
  } else if (tone === 'conversational') {
    out = out
      .replace(/\bdo not\b/g, "don't")
      .replace(/\bDo not\b/g, "Don't")
      .replace(/\bcannot\b/g, "can't")
      .replace(/\bCannot\b/g, "Can't")
      .replace(/\bwill not\b/g, "won't")
      .replace(/\bis not\b/g, "isn't")
      .replace(/\bare not\b/g, "aren't");
    if (
      !options.isTopList &&
      options.index === 0 &&
      !/^(?:Honestly|Look|Here is|Here's|Real talk)/i.test(out)
    ) {
      const lc = out.startsWith('*')
        ? '*' + out.charAt(1).toLowerCase() + out.slice(2)
        : out.charAt(0).toLowerCase() + out.slice(1);
      out = `Real talk—${lc}`;
    }
  }

  return capitalizeSentenceStart(cleanExtraSpaces(restoreTokens(out, tokens)));
}

export function applyEnglishEndingToLines(
  lines: string[],
  endingStyle: EnglishEndingStyleKey,
  options: { isTopList?: boolean } = {}
): string[] {
  if (lines.length === 0 || endingStyle === 'none') return lines;
  const out = [...lines];
  const lastIdx = out.length - 1;

  if (endingStyle === 'save-cta') {
    const ctaLine = options.isTopList
      ? '*Save* this post for the days you need a quiet reminder.'
      : 'If this found you tonight, *save* it for the days you forget your peace.';
    if (out.length >= 3) {
      out[lastIdx] = ctaLine;
    } else {
      out.push(ctaLine);
    }
    return out;
  }

  if (endingStyle === 'infinite-loop') {
    const firstPlain = out[0].replace(/\[[^\]]+\]/g, '').replace(/\*/g, '').trim();
    const startsWithVerb = /^(?:Never|Stop|Remember|Hard truth|At 2 AM|Real talk|Honestly)/i.test(
      firstPlain
    );
    const loopLine = startsWithVerb
      ? 'And whenever life gets noisy again, come right back to where you *started*—because...'
      : 'And that is exactly why the quietest lesson worth *remembering* is simple...';
    if (out.length >= 3) {
      out[lastIdx] = loopLine;
    } else {
      out.push(loopLine);
    }
    return out;
  }

  return out;
}

const VIETNAMESE_DIACRITIC_REGEX =
  /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i;

/**
 * Returns true when the hook and lines contain Latin script without Vietnamese diacritics,
 * allowing English captions, WPM pacing, and US/Global defaults to adapt automatically.
 */
export function detectScriptIsPredominantlyEnglish(
  hookText: string,
  lines: string[]
): boolean {
  const combined = [hookText, ...lines].join(' ').trim();
  if (!combined) return false;
  if (VIETNAMESE_DIACRITIC_REGEX.test(combined)) return false;
  const asciiWords = combined.match(/\b[A-Za-z]{2,}\b/g) ?? [];
  return asciiWords.length >= 3;
}


