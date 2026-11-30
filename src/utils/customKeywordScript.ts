import {
  getFirstPersonPronounMeta,
  highlightEnglishKeywordIfMissing,
  transformEnglishHookToFirstPerson,
  transformEnglishLineToFirstPerson,
  transformVietnameseHookToFirstPerson,
  transformVietnameseLineToFirstPerson,
  type FirstPersonPronounKey,
  type ScriptLanguageKey,
} from './scriptPerspective.ts';

export type InferredTopicKey =
  | 'mindset'
  | 'letting-go'
  | 'discipline'
  | 'relationships'
  | 'wealth'
  | 'self-worth'
  | 'love'
  | 'family'
  | 'loneliness'
  | 'karma'
  | 'youth'
  | 'overthinking'
  | 'introvert'
  | 'workplace'
  | 'psychology'
  | 'friendship'
  | 'peer-pressure'
  | 'breakup'
  | 'study'
  | 'silent-pain'
  | 'unrequited'
  | 'nostalgia'
  | 'mood-storytelling'
  | 'unfinished-love'
  | 'quiet-letting-go'
  | 'time-nostalgia'
  | 'two-person-confession'
  | 'stoicism'
  | 'dark-psychology'
  | 'late-night-pov'
  | 'quiet-wealth'
  | 'unspoken-rules';

export function foldVietnameseForSearch(input: string): string {
  return input
    .toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function slugifyKeywordForId(keyword: string): string {
  const folded = foldVietnameseForSearch(keyword).replace(/\s+/g, '-');
  return folded.slice(0, 32) || 'custom';
}

const KEYWORD_TOPIC_RULES: Array<{
  topicKey: InferredTopicKey;
  patterns: RegExp[];
}> = [
  {
    topicKey: 'two-person-confession',
    patterns: [
      /\banh va em\b/i,
      /\bem a\b/i,
      /\banh a\b/i,
      /\bhai dua\b/i,
      /\btam su 2 nguoi\b/i,
      /\btwo hearts\b/i,
    ],
  },
  {
    topicKey: 'peer-pressure',
    patterns: [
      /\bap luc tuoi\b/i,
      /\btuoi 2[0-9]\b/i,
      /\btuoi 3[0-5]\b/i,
      /\bdong trang lua\b/i,
      /\bpeer pressure\b/i,
      /\bso sanh ban than\b/i,
      /\bbehind in life\b/i,
    ],
  },
  {
    topicKey: 'overthinking',
    patterns: [
      /\bmat ngu\b/i,
      /\boverthinking\b/i,
      /\bnghi nhieu\b/i,
      /\b2 gio sang\b/i,
      /\b3 gio sang\b/i,
      /\b2am\b|\b2 am\b|\b3am\b|\b3 am\b/i,
      /\binsomnia\b/i,
      /\bsuy nghi dem khuya\b/i,
    ],
  },
  {
    topicKey: 'late-night-pov',
    patterns: [
      /\bdem muon\b/i,
      /\bnua dem\b/i,
      /\blate night\b/i,
      /\bmidnight\b/i,
      /\bpov\b/i,
    ],
  },
  {
    topicKey: 'unfinished-love',
    patterns: [
      /\bdang do\b/i,
      /\bunfinished\b/i,
      /\bkhong thanh\b/i,
      /\blo hen\b/i,
    ],
  },
  {
    topicKey: 'unrequited',
    patterns: [
      /\bdon phuong\b/i,
      /\bcrush\b/i,
      /\btham thuong\b/i,
      /\bunrequited\b/i,
      /\bchi coi la ban\b/i,
    ],
  },
  {
    topicKey: 'breakup',
    patterns: [
      /\bchia tay\b/i,
      /\bnguoi cu\b/i,
      /\btan vo\b/i,
      /\bbreakup\b/i,
      /\bheartbreak\b/i,
      /\bmoving on\b/i,
      /\bex\b/i,
    ],
  },
  {
    topicKey: 'silent-pain',
    patterns: [
      /\bco to ra on\b/i,
      /\btuoi than\b/i,
      /\bsuy\b/i,
      /\bmet moi\b/i,
      /\bchong chenh\b/i,
      /\bquiet pain\b/i,
      /\bhiding pain\b/i,
    ],
  },
  {
    topicKey: 'workplace',
    patterns: [
      /\bcong so\b/i,
      /\bdi lam\b/i,
      /\bburnout\b/i,
      /\bvan phong\b/i,
      /\bsep\b/i,
      /\bdong nghiep\b/i,
      /\btang ca\b/i,
      /\bworkplace\b/i,
      /\bcareer\b/i,
    ],
  },
  {
    topicKey: 'quiet-wealth',
    patterns: [
      /\bquiet wealth\b/i,
      /\bgiau ngam\b/i,
      /\btiet kiem\b/i,
      /\bkhong khoe\b/i,
    ],
  },
  {
    topicKey: 'wealth',
    patterns: [
      /\btien bac\b/i,
      /\bkiem tien\b/i,
      /\btai chinh\b/i,
      /\bno nan\b/i,
      /\bkinh te\b/i,
      /\bsu nghiep\b/i,
      /\bmoney\b/i,
      /\bfinancial\b/i,
      /\bbroke\b/i,
    ],
  },
  {
    topicKey: 'study',
    patterns: [
      /\bhoc tap\b/i,
      /\bon thi\b/i,
      /\bthi cu\b/i,
      /\btri hoan\b/i,
      /\bprocrastination\b/i,
      /\bstudy\b/i,
      /\bfocus\b/i,
    ],
  },
  {
    topicKey: 'discipline',
    patterns: [
      /\bky luat\b/i,
      /\bkien tri\b/i,
      /\bno luc\b/i,
      /\bdiscipline\b/i,
      /\bconsistent\b/i,
      /\bconsistency\b/i,
    ],
  },
  {
    topicKey: 'family',
    patterns: [
      /\bgia dinh\b/i,
      /\bbo me\b/i,
      /\bcha me\b/i,
      /\bba me\b/i,
      /\bchu hieu\b/i,
      /\bfamily\b/i,
      /\bparents\b/i,
      /\bmom\b|\bdad\b/i,
    ],
  },
  {
    topicKey: 'introvert',
    patterns: [
      /\bhuong noi\b/i,
      /\bintrovert\b/i,
      /\bit noi\b/i,
      /\bsocial battery\b/i,
    ],
  },
  {
    topicKey: 'loneliness',
    patterns: [
      /\bco don\b/i,
      /\bmot minh\b/i,
      /\blonely\b/i,
      /\bloneliness\b/i,
      /\bsolitude\b/i,
      /\bwalking alone\b/i,
    ],
  },
  {
    topicKey: 'dark-psychology',
    patterns: [
      /\bdark psychology\b/i,
      /\bthao tung\b/i,
      /\bmanipulat/i,
      /\bnarcissist\b/i,
    ],
  },
  {
    topicKey: 'psychology',
    patterns: [
      /\btam ly\b/i,
      /\bdoc vi\b/i,
      /\bpsychology\b/i,
      /\bhuman nature\b/i,
    ],
  },
  {
    topicKey: 'stoicism',
    patterns: [
      /\bstoic\b/i,
      /\bstoicism\b/i,
      /\bkhac ky\b/i,
      /\bbinh tam\b/i,
      /\btinh thuc\b/i,
    ],
  },
  {
    topicKey: 'quiet-letting-go',
    patterns: [
      /\blang le roi di\b/i,
      /\bkhong chan so\b/i,
      /\bquiet goodbye\b/i,
      /\bwalk away in silence\b/i,
    ],
  },
  {
    topicKey: 'letting-go',
    patterns: [
      /\bbuong bo\b/i,
      /\bchua lanh\b/i,
      /\bhealing\b/i,
      /\blet go\b/i,
      /\bletting go\b/i,
    ],
  },
  {
    topicKey: 'love',
    patterns: [
      /\btinh yeu\b/i,
      /\byeu xa\b/i,
      /\bduyen phan\b/i,
      /\bhon nhan\b/i,
      /\blove\b/i,
      /\brelationship\b/i,
    ],
  },
  {
    topicKey: 'friendship',
    patterns: [
      /\btinh ban\b/i,
      /\bban be\b/i,
      /\bban than\b/i,
      /\bfriendship\b/i,
      /\bfriends\b/i,
    ],
  },
  {
    topicKey: 'time-nostalgia',
    patterns: [
      /\bthoi gian troi\b/i,
      /\btuoi tho\b/i,
      /\bnostalgia\b/i,
      /\bky uc\b/i,
      /\bhoa nguoi dung\b/i,
    ],
  },
  {
    topicKey: 'self-worth',
    patterns: [
      /\bgia tri ban than\b/i,
      /\byeu ban than\b/i,
      /\btu trong\b/i,
      /\bself worth\b|\bself-worth\b|\bself respect\b/i,
    ],
  },
  {
    topicKey: 'karma',
    patterns: [
      /\bnhan qua\b/i,
      /\bthien luong\b/i,
      /\btu te\b/i,
      /\bkarma\b/i,
    ],
  },
  {
    topicKey: 'unspoken-rules',
    patterns: [
      /\bquy luat ngam\b/i,
      /\bunspoken rules\b/i,
    ],
  },
  {
    topicKey: 'youth',
    patterns: [
      /\btuoi tre\b/i,
      /\bthanh xuan\b/i,
      /\byouth\b/i,
      /\byour twenties\b/i,
    ],
  },
];

export function inferTopicFromCustomKeyword(
  keyword: string
): InferredTopicKey | null {
  const clean = keyword.trim();
  if (!clean) return null;
  const folded = foldVietnameseForSearch(clean);
  if (!folded) return null;

  for (const rule of KEYWORD_TOPIC_RULES) {
    if (rule.patterns.some((re) => re.test(folded))) {
      return rule.topicKey;
    }
  }
  return null;
}

function cleanKeywordPhrase(raw: string): string {
  return raw
    .replace(/[*[\]|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isEnglishKeywordInput(keyword: string): boolean {
  const clean = keyword.trim();
  if (!clean) return false;
  const hasViDiacritic =
    /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i.test(
      clean
    );
  if (hasViDiacritic) return false;
  const words = clean.match(/[A-Za-z]{2,}/g) ?? [];
  return words.length > 0;
}

export interface CustomKeywordScriptCraft {
  cleanKeyword: string;
  hookVi: string;
  hookEn: string;
  openerLine: { vi: string; en: string };
  closerLine: { vi: string; en: string };
}

export function buildCustomKeywordScriptCraft(params: {
  keyword: string;
  scriptLanguage: ScriptLanguageKey;
  firstPersonEnabled?: boolean;
  firstPersonPronoun?: FirstPersonPronounKey;
  isTopList?: boolean;
  lineCount?: number;
  topicKey?: string;
  variantIndex?: number;
}): CustomKeywordScriptCraft {
  const cleanKeyword = cleanKeywordPhrase(params.keyword);
  const kwLower = cleanKeyword.toLowerCase();
  const kwUpper = cleanKeyword.toUpperCase();
  const countN = params.lineCount ?? 5;
  const vIdx = Math.abs(params.variantIndex ?? 0);
  const enKeyword = isEnglishKeywordInput(cleanKeyword) ? cleanKeyword : 'silent pressure';
  const enKeywordUpper = enKeyword.toUpperCase();

  const viHookTemplates = params.isTopList
    ? [
        `${countN} SỰ THẬT VỀ ${kwUpper} KHÔNG PHẢI AI CŨNG HIỂU`,
        `${countN} DẤU HIỆU CỦA NGƯỜI ĐANG TRẢI QUA ${kwUpper}`,
        `${countN} ĐIỀU CHỈ AI TỪNG CHẠM VÀO ${kwUpper} MỚI THẤU`,
      ]
    : [
        `CHUYỆN ${kwUpper}: ĐỌC CHẬM LẠI 10 GIÂY ĐỂ NHẸ LÒNG HƠN`,
        `SỰ THẬT PHÍA SAU ${kwUpper} MÀ ÍT AI DÁM NÓI THÀNH LỜI`,
        `NẾU BẠN ĐANG CHÔNG CHÊNH VÌ ${kwUpper}, HÃY NGHE CÂU NÀY`,
      ];

  const enHookTemplates = params.isTopList
    ? [
        `${countN} QUIET TRUTHS ABOUT ${enKeywordUpper} NOBODY MENTIONS`,
        `${countN} SIGNS YOU ARE CARRYING ${enKeywordUpper} IN SILENCE`,
        `${countN} REALIZATIONS ABOUT ${enKeywordUpper} AT 2 AM`,
      ]
    : [
        `NOBODY TELLS YOU THIS ABOUT ${enKeywordUpper}`,
        `THE QUIET TRUTH ABOUT ${enKeywordUpper} AT 2 AM`,
        `STOP CARRYING ${enKeywordUpper} ALL BY YOURSELF`,
      ];

  const viOpeners = [
    `Có những ngày đối diện với *${kwLower}* [ngừng 0.5s] chỉ mong bản thân đủ bình tĩnh để không gục ngã.`,
    `Người ngoài nhìn vào tưởng mọi thứ nhẹ nhàng, nhưng chỉ bạn mới hiểu sức nặng của *${kwLower}*.`,
    `Đằng sau hai chữ *${kwLower}* là rất nhiều đêm thức trắng tự hỏi mình đã đi đúng hướng chưa.`,
  ];

  const enOpeners = [
    `Nobody talks about how *${enKeyword.toLowerCase()}* feels when the room goes quiet at night.`,
    `Carry *${enKeyword.toLowerCase()}* long enough [pause 0.5s] and you learn to hide how heavy it gets.`,
    `Behind *${enKeyword.toLowerCase()}* are a hundred quiet battles nobody else ever sees.`,
  ];

  const viClosers = [
    `Rồi *${kwLower}* cũng sẽ qua đi [ngừng 0.5s] như một phép thử giúp lòng bạn vững vàng hơn trước.`,
    `Đừng quá khắt khe với chính mình giữa những ngày *${kwLower}*, bình yên rồi sẽ quay lại thôi.`,
    `Sau cùng, điều giữ bạn đứng vững qua *${kwLower}* chính là sự dịu dàng dành cho bản thân.`,
  ];

  const enClosers = [
    `Even *${enKeyword.toLowerCase()}* will pass quietly once you give yourself room to breathe.`,
    `Be gentler with yourself through *${enKeyword.toLowerCase()}*—strength grows slowly in silence.`,
    `Someday *${enKeyword.toLowerCase()}* will simply be the chapter that taught you deeper peace.`,
  ];

  let hookVi = viHookTemplates[vIdx % viHookTemplates.length];
  let hookEn = enHookTemplates[vIdx % enHookTemplates.length];
  let openerVi = viOpeners[vIdx % viOpeners.length];
  let openerEn = enOpeners[vIdx % enOpeners.length];
  let closerVi = viClosers[vIdx % viClosers.length];
  let closerEn = enClosers[vIdx % enClosers.length];

  if (params.firstPersonEnabled && params.firstPersonPronoun) {
    const pKey = params.firstPersonPronoun;
    if (pKey === 'anh' || pKey === 'em') {
      const selfLower = pKey === 'anh' ? 'anh' : 'em';
      const selfCap = pKey === 'anh' ? 'Anh' : 'Em';
      const otherCap = pKey === 'anh' ? 'Em' : 'Anh';
      const otherLower = pKey === 'anh' ? 'em' : 'anh';
      const otherUpper = pKey === 'anh' ? 'EM' : 'ANH';
      const selfUpper = pKey === 'anh' ? 'ANH' : 'EM';
      if (!params.isTopList) {
        hookVi = `${otherUpper} À, NHỮNG ĐÊM ${selfUpper} CHÔNG CHÊNH VÌ ${kwUpper}`;
        openerVi = `${otherCap} à, có những đêm ${selfLower} đối diện với *${kwLower}* [ngừng 0.5s] chỉ muốn có ${otherLower} ngồi nghe một chút.`;
        closerVi = `Dù *${kwLower}* còn nhiều áp lực, ${selfCap.toLowerCase()} vẫn mong hai đứa đủ kiên nhẫn đi cùng nhau.`;
      }
    } else {
      hookVi = transformVietnameseHookToFirstPerson(hookVi, pKey, {
        topicKey: params.topicKey,
      });
      openerVi = transformVietnameseLineToFirstPerson(openerVi, pKey, {
        index: 0,
        isTopList: params.isTopList,
        topicKey: params.topicKey,
      });
      closerVi = transformVietnameseLineToFirstPerson(closerVi, pKey, {
        index: 5,
        isTopList: params.isTopList,
        topicKey: params.topicKey,
      });
    }

    const meta = getFirstPersonPronounMeta(pKey);
    if (!meta.isAudienceAddress) {
      hookEn = transformEnglishHookToFirstPerson(hookEn, pKey);
      openerEn = transformEnglishLineToFirstPerson(openerEn, pKey, {
        index: 0,
        isTopList: params.isTopList,
      });
      closerEn = transformEnglishLineToFirstPerson(closerEn, pKey, {
        index: 5,
        isTopList: params.isTopList,
      });
    }
  }

  return {
    cleanKeyword,
    hookVi,
    hookEn,
    openerLine: {
      vi: openerVi,
      en: highlightEnglishKeywordIfMissing(openerEn),
    },
    closerLine: {
      vi: closerVi,
      en: highlightEnglishKeywordIfMissing(closerEn),
    },
  };
}
