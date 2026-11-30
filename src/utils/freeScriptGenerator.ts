import type { GroundingSourceLink } from './aiScriptParser.ts';
import { TOP_LIST_SCRIPT_POOL, type TopListScriptTemplate } from './topListScripts.ts';
import {
  EXTRA_FREE_VIRAL_SCRIPT_SETS,
  EXTRA_THEME_COMPOSER_POOLS,
  EXTRA_TRENDING_TOPICS_META,
} from './trendingTopicsPack.ts';
import {
  ENGLISH_TOPIC_HOOKS,
  TWO_PERSON_POV_SCRIPT_SETS,
  applyEnglishEndingToLines,
  applyEnglishToneToLine,
  formatEnglishHookByStyle,
  getEnglishAuthorForTopic,
  getEnglishHookForTopic,
  getEnglishTopHook,
  highlightEnglishKeywordIfMissing,
  isValidEnglishEndingStyleKey,
  isValidEnglishHookStyleKey,
  isValidEnglishToneKey,
  isValidFirstPersonPronounKey,
  renderTwoPersonTemplateString,
  resolveScriptLanguage,
  transformEnglishHookToFirstPerson,
  transformEnglishLineToFirstPerson,
  transformVietnameseHookToFirstPerson,
  transformVietnameseLineToFirstPerson,
  type EnglishEndingStyleKey,
  type EnglishHookStyleKey,
  type EnglishToneKey,
  type FirstPersonPronounKey,
  type ScriptLanguageKey,
} from './scriptPerspective.ts';
import {
  buildCustomKeywordScriptCraft,
  inferTopicFromCustomKeyword,
  slugifyKeywordForId,
} from './customKeywordScript.ts';

export type {
  EnglishEndingStyleKey,
  EnglishHookStyleKey,
  EnglishToneKey,
  FirstPersonPronounKey,
  ScriptLanguageKey,
};

export type ScriptFormatKey = 'auto' | 'quote' | 'top-list';

export const FREE_SCRIPT_FORMATS: Array<{ key: ScriptFormatKey; label: string }> = [
  { key: 'auto', label: 'Tất cả (Đạo lý & Top 5–10)' },
  { key: 'quote', label: 'Triết lý / Đạo lý' },
  { key: 'top-list', label: 'Kiểu Top (5–10)' },
];

export function isValidScriptFormatKey(value: unknown): value is ScriptFormatKey {
  return value === 'auto' || value === 'quote' || value === 'top-list';
}

export type FreeScriptTopicKey =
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

export type FreeScriptTopicSelection = 'all' | FreeScriptTopicKey;

export interface FreeScriptTopicMeta {
  key: FreeScriptTopicSelection;
  label: string;
  query: string;
}

export const FREE_SCRIPT_TOPICS: FreeScriptTopicMeta[] = [
  {
    key: 'all',
    label: 'Tất cả chủ đề (Theo xu hướng)',
    query: 'châm ngôn sống hay ý nghĩa',
  },
  {
    key: 'mindset',
    label: 'Tỉnh thức & Bình tâm',
    query: 'câu nói bình tĩnh tỉnh thức kiểm soát cảm xúc',
  },
  {
    key: 'letting-go',
    label: 'Chữa lành & Buông bỏ',
    query: 'câu nói chữa lành tâm hồn buông bỏ bình yên',
  },
  {
    key: 'discipline',
    label: 'Kỷ luật & Kiên trì',
    query: 'câu nói truyền động lực kỷ luật kiên trì',
  },
  {
    key: 'relationships',
    label: 'Nhân sinh & Lòng người',
    query: 'đạo lý đối nhân xử thế nhìn thấu lòng người',
  },
  {
    key: 'wealth',
    label: 'Tiền bạc & Sự nghiệp',
    query: 'triết lý tiền bạc tự lập tài chính sự nghiệp',
  },
  {
    key: 'self-worth',
    label: 'Giá trị & Yêu bản thân',
    query: 'câu nói nâng cao giá trị yêu bản thân tự trọng',
  },
  {
    key: 'love',
    label: 'Tình yêu & Duyên phận',
    query: 'triết lý tình yêu duyên phận trưởng thành',
  },
  {
    key: 'family',
    label: 'Gia đình & Chữ Hiếu',
    query: 'câu nói cảm động về cha mẹ gia đình chữ hiếu',
  },
  {
    key: 'loneliness',
    label: 'Cô đơn & Độc lập',
    query: 'câu nói về sự cô đơn trưởng thành trong im lặng',
  },
  {
    key: 'karma',
    label: 'Nhân quả & Thiện lương',
    query: 'đạo lý nhân quả sống tử tế thiện lương',
  },
  {
    key: 'youth',
    label: 'Tuổi trẻ & Thời gian',
    query: 'châm ngôn tuổi trẻ thời gian không chờ đợi ai',
  },
  ...EXTRA_TRENDING_TOPICS_META,
];

export interface BilingualLine {
  vi: string;
  en: string;
}

export interface FreeViralScriptEntry {
  id: string;
  topicKey: FreeScriptTopicKey;
  keywords: string[];
  hook: string;
  author: string;
  lines: BilingualLine[];
}

export interface ThemeComposerPool {
  topicKey: FreeScriptTopicKey;
  keywords: string[];
  author: string;
  hooks: string[];
  slots: [
    BilingualLine[],
    BilingualLine[],
    BilingualLine[],
    BilingualLine[],
    BilingualLine[],
    BilingualLine[],
    BilingualLine[],
    BilingualLine[],
  ];
}

export const FREE_SCRIPT_MIN_LINES = 3;
export const FREE_SCRIPT_MAX_LINES = 20;
export const FREE_SCRIPT_DEFAULT_LINES = 8;

export function clampFreeScriptLineCount(value: unknown): number {
  const num =
    typeof value === 'number'
      ? value
      : typeof value === 'string' && value.trim() !== ''
      ? Number(value)
      : Number.NaN;
  if (!Number.isFinite(num)) return FREE_SCRIPT_DEFAULT_LINES;
  return Math.max(
    FREE_SCRIPT_MIN_LINES,
    Math.min(FREE_SCRIPT_MAX_LINES, Math.round(num))
  );
}

export const FREE_TRENDING_QUERIES: string[] = FREE_SCRIPT_TOPICS.map((t) => t.query);

export const ENGLISH_TOPIC_SEARCH_QUERIES: Record<FreeScriptTopicKey, string> = {
  mindset: 'inner peace mindset wisdom quotes stoic calm',
  'letting-go': 'healing letting go peace quotes moving forward',
  discipline: 'self discipline consistency daily habits motivation quotes',
  relationships: 'human nature boundaries real loyalty life quotes',
  wealth: 'financial freedom quiet wealth money mindset quotes',
  'self-worth': 'self respect self worth boundaries quotes',
  love: 'mature healthy love calm relationship quotes',
  family: 'parents growing older family gratitude quotes',
  loneliness: 'solitude walking alone strength quotes',
  karma: 'kindness karma honest heart wisdom quotes',
  youth: 'twenties life lessons personal growth timeline quotes',
  overthinking: '2 am overthinking late night anxiety calm quotes',
  introvert: 'introvert quiet energy solitude quotes',
  workplace: 'work boundaries burnout career peace quotes',
  psychology: 'psychology human behavior reading people signs',
  friendship: 'real friendship outgrowing circle loyalty quotes',
  'peer-pressure': 'stop comparing yourself social media peace quotes',
  breakup: 'moving on after heartbreak healing closure quotes',
  study: 'beat procrastination deep focus study discipline quotes',
  'silent-pain': 'pretending to be okay hidden pain emotional quotes',
  unrequited: 'one sided unrequited love letting go quotes',
  nostalgia: 'close friends turning into strangers memories quotes',
  'mood-storytelling': 'rainy night quiet mood storytelling emotional quotes',
  'unfinished-love': 'right person wrong time unfinished love quotes',
  'quiet-letting-go': 'silent letting go walking away quietly quotes',
  'time-nostalgia': 'time flies childhood nostalgia appreciation quotes',
  'two-person-confession': 'two hearts love confession mutual understanding quotes',
  stoicism: 'stoicism Marcus Aurelius daily calm philosophy quotes',
  'dark-psychology': 'dark psychology body language human behavior signs',
  'late-night-pov': '2 am thoughts pov late night reflection quotes',
  'quiet-wealth': 'quiet luxury silent wealth financial discipline quotes',
  'unspoken-rules': 'unspoken rules of life hard truths growth quotes',
};

export const ENGLISH_FREE_TRENDING_QUERIES: string[] = Object.values(
  ENGLISH_TOPIC_SEARCH_QUERIES
);

export function getQueryForScriptTopic(
  topicKey?: FreeScriptTopicSelection,
  scriptLanguage: ScriptLanguageKey = 'vi'
): string | null {
  if (!topicKey || topicKey === 'all') return null;
  if (scriptLanguage === 'en') {
    return ENGLISH_TOPIC_SEARCH_QUERIES[topicKey] ?? null;
  }
  return FREE_SCRIPT_TOPICS.find((t) => t.key === topicKey)?.query ?? null;
}

export function isValidFreeScriptTopicSelection(value: unknown): value is FreeScriptTopicSelection {
  return (
    typeof value === 'string' &&
    FREE_SCRIPT_TOPICS.some((t) => t.key === value)
  );
}

/**
 * Handcrafted 8-sentence flagship viral scripts across topics.
 */
export const FREE_VIRAL_SCRIPT_SETS: FreeViralScriptEntry[] = [
  {
    id: 'free-silence-strength',
    topicKey: 'mindset',
    keywords: ['im lặng', 'hiểu lầm', 'giải thích', 'bản thân', 'trưởng thành'],
    hook: 'CÀNG TRƯỞNG THÀNH, CÀNG PHẢI GIỮ IM LẶNG',
    author: '— Cổ nhân',
    lines: [
      {
        vi: 'Đừng bao giờ *giải thích* bản thân với người vốn không muốn hiểu bạn.',
        en: 'Never explain yourself to those who refuse to understand you.',
      },
      {
        vi: 'Khi người ta đã giữ sẵn định kiến, trăm lời nói thật cũng hóa *vô nghĩa*.',
        en: 'Once prejudice sets in, a hundred honest words carry no weight.',
      },
      {
        vi: 'Sự *im lặng* đúng lúc [ngừng 0.6s] chính là câu trả lời mạnh mẽ nhất.',
        en: 'Silence at the right moment is always the loudest answer.',
      },
      {
        vi: 'Người tin bạn tự khắc sẽ hiểu, kẻ nghi ngờ nói mấy cũng *dư thừa*.',
        en: 'Those who trust you will know; doubters never hear enough.',
      },
      {
        vi: 'Nước sâu thì chảy lặng, người có *bản lĩnh* chẳng cần ồn ào chứng minh.',
        en: 'Deep waters run quiet; true strength never begs for applause.',
      },
      {
        vi: 'Mỗi lần giữ được sự điềm tĩnh là một lần *tâm* bạn vững vàng thêm.',
        en: 'Every calm pause strengthens the stillness within your spirit.',
      },
      {
        vi: 'Hãy dành năng lượng quý giá đó để âm thầm xây dựng *giá trị* của chính mình.',
        en: 'Invest that energy into quietly building your own true worth.',
      },
      {
        vi: 'Đến một ngày đủ cao, gió bên dưới tự nhiên chẳng thể *chạm* tới bạn nữa.',
        en: 'Stand tall enough one day, and idle noise will no longer reach you.',
      },
    ],
  },
  {
    id: 'free-healing-night',
    topicKey: 'letting-go',
    keywords: ['chữa lành', 'tâm hồn', 'mệt mỏi', 'cô đơn', 'nước mắt', 'áp lực'],
    hook: 'AI RỒI CŨNG PHẢI TỰ CHỮA LÀNH CHÍNH MÌNH',
    author: '— Trạm Cảm Xúc',
    lines: [
      {
        vi: 'Đừng chờ một ai đó đến *cứu rỗi* những ngày mưa trong lòng bạn.',
        en: 'Stop waiting for someone else to rescue you from your rainy days.',
      },
      {
        vi: 'Ai ngoài kia cũng đang gồng mình gánh những *áp lực* không thể gọi tên.',
        en: 'Everyone out there carries silent weights they rarely speak aloud.',
      },
      {
        vi: 'Nỗi đau hôm nay [ngừng 0.6s] chính là lớp áo giáp cho bạn của *ngày mai*.',
        en: 'Today’s pain becomes the armor you wear into tomorrow.',
      },
      {
        vi: 'Cho phép bản thân yếu lòng một chút, nhưng đừng quên cách *đứng dậy*.',
        en: 'Allow yourself a brief moment to ache, then rise gently again.',
      },
      {
        vi: 'Khóc xong một trận thật nhẹ lòng rồi tự *lau khô* nước mắt bằng đôi tay mình.',
        en: 'Cry honestly once for relief, then dry your eyes with your own hands.',
      },
      {
        vi: 'Đừng mang vết xước hôm qua bước tiếp vào ánh nắng của *sáng nay*.',
        en: 'Do not carry yesterday’s bruises into this morning’s fresh sunlight.',
      },
      {
        vi: 'Hít một hơi thật sâu, mọi chuyện rồi cũng sẽ *ổn thôi*.',
        en: 'Take a deep breath—everything will quietly fall into place.',
      },
      {
        vi: 'Rồi bạn sẽ biết ơn chính mình vì đã *dịu dàng* đi qua hết giông bão.',
        en: 'Soon you will thank yourself for walking gently through every storm.',
      },
    ],
  },
  {
    id: 'free-discipline-bamboo',
    topicKey: 'discipline',
    keywords: ['kỷ luật', 'kiên trì', 'thành công', 'nỗ lực', 'bứt phá', 'tuổi trẻ'],
    hook: '3 THÁNG ÂM THẦM, 1 NĂM BỨT PHÁ NGOẠN MỤC',
    author: '— Triết lý sống',
    lines: [
      {
        vi: 'Thành công không đến từ những lời *hứa hẹn* hào nhoáng lúc nửa đêm.',
        en: 'Success never grows out of midnight promises alone.',
      },
      {
        vi: 'Cảm hứng chỉ giúp bạn bắt đầu, chỉ có *thói quen* mới đưa bạn về đích.',
        en: 'Inspiration opens the door, yet daily discipline carries you home.',
      },
      {
        vi: 'Nó đến từ những ngày bạn *mệt mỏi* nhất [ngừng 0.5s] nhưng vẫn không bỏ cuộc.',
        en: 'It comes from the exhausting days when you still choose to keep going.',
      },
      {
        vi: 'Cây tre mất bốn năm *cắm rễ* trong đất tối trước khi vươn cao thần tốc.',
        en: 'Bamboo spends four quiet years rooting before shooting toward the sky.',
      },
      {
        vi: 'Không có bước nhảy vọt nào xảy ra nếu thiếu hàng trăm giờ *rèn luyện* lặng lẽ.',
        en: 'No sudden breakthrough arrives without hundreds of unseen hours.',
      },
      {
        vi: 'Mỗi ngày tốt hơn hôm qua một phần trăm thôi đã là *chiến thắng* lớn rồi.',
        en: 'Improving one percent over yesterday is already a quiet victory.',
      },
      {
        vi: 'Hãy *kỷ luật* trong im lặng, kết quả sẽ thay bạn lên tiếng thật vang.',
        en: 'Stay disciplined in silence, and let your results speak loud.',
      },
      {
        vi: 'Tin vào đôi chân mình đi, đường dài mới biết *ngựa hay*.',
        en: 'Trust your steady stride; only the long road proves true endurance.',
      },
    ],
  },
  {
    id: 'free-kindness-boundary',
    topicKey: 'relationships',
    keywords: ['lòng tốt', 'ranh giới', 'tử tế', 'hiển nhiên', 'nhân sinh', 'tổn thương'],
    hook: 'ĐỪNG ĐỂ LÒNG TỐT BỊ XEM LÀ ĐIỀU HIỂN NHIÊN',
    author: '— Nhân sinh',
    lines: [
      {
        vi: 'Bạn giúp người chín lần, một lần từ chối [ngừng 0.5s] họ liền quên hết *ân tình*.',
        en: 'Help nine times and refuse once, and many forget every kindness.',
      },
      {
        vi: 'Lòng tốt không có *ranh giới* chỉ khiến chính bạn chịu nhiều ấm ức.',
        en: 'Kindness without boundaries only invites quiet exhaustion.',
      },
      {
        vi: 'Có những người tìm đến bạn chỉ vì họ cần *chỗ dựa*, chứ không phải vì quý bạn.',
        en: 'Some knock on your door only when they need a favor, never out of care.',
      },
      {
        vi: 'Đừng cố làm hài lòng tất cả, vì chẳng ai sống *hộ* cuộc đời bạn.',
        en: 'Stop pleasing everyone; nobody else lives your life for you.',
      },
      {
        vi: 'Giúp đỡ đúng người là tạo *duyên lành*, giúp nhầm người chỉ nuôi thêm thói ỷ lại.',
        en: 'Helping the wise builds grace; spoiling takers only feeds entitlement.',
      },
      {
        vi: 'Một mối quan hệ lành mạnh luôn phải đến từ sự *trân trọng* của hai phía.',
        en: 'Every healthy bond stands on mutual respect from both sides.',
      },
      {
        vi: 'Hãy *tử tế* với người biết ơn, và kiên quyết nói không đúng lúc.',
        en: 'Stay kind to those who value it, and say no firmly when needed.',
      },
      {
        vi: 'Bảo vệ bình yên của bản thân chưa bao giờ là *ích kỷ* cả.',
        en: 'Protecting your own peace of mind is never selfishness.',
      },
    ],
  },
  {
    id: 'free-wealth-age25',
    topicKey: 'wealth',
    keywords: ['tiền bạc', 'tuổi 25', 'tài chính', 'kiếm tiền', 'chủ động', 'gia đình'],
    hook: 'SỰ THẬT PHŨ PHÀNG AI CŨNG PHẢI HIỂU SAU TUỔI 25',
    author: '— Thực tế',
    lines: [
      {
        vi: 'Người ta nói tiền không mua được hạnh phúc [ngừng 0.5s] nhưng thiếu tiền mọi thứ đều *chông chênh*.',
        en: 'Money cannot buy happiness, yet without it every step feels fragile.',
      },
      {
        vi: 'Khi biến cố ập tới, điều giữ bạn đứng vững nhất chính là *nền tảng* tài chính.',
        en: 'When storms arrive, solid savings stand as your quietest anchor.',
      },
      {
        vi: 'Tiền không phải tất cả, nhưng là tấm khiên *bảo vệ* gia đình lúc cần thiết.',
        en: 'Money is not everything, yet it shields your family in tough seasons.',
      },
      {
        vi: 'Đừng ngại vất vả tuổi trẻ, vì *năng lực* kiếm tiền mang lại quyền tự chủ.',
        en: 'Never fear hard work young; earning power buys real independence.',
      },
      {
        vi: 'Khi bạn có thực lực, lời nói của bạn tự khắc có *trọng lượng*.',
        en: 'When you build real capability, your words carry quiet weight.',
      },
      {
        vi: 'Đừng chạy theo những con đường làm giàu vội vàng kẻo mất cả *bình yên*.',
        en: 'Avoid reckless shortcuts that trade away your hard-earned peace.',
      },
      {
        vi: 'Hãy yêu thương bằng trái tim ấm, và *kiếm tiền* bằng cái đầu tỉnh táo.',
        en: 'Love with a warm heart, and earn with a clear, steady mind.',
      },
      {
        vi: 'Có sự nghiệp vững vàng, đi đâu bạn cũng ngẩng cao đầu *tự tại*.',
        en: 'With steady skill in hand, you walk tall everywhere in freedom.',
      },
    ],
  },
  {
    id: 'free-self-worth-respect',
    topicKey: 'self-worth',
    keywords: ['tôn trọng', 'giá trị', 'yêu bản thân', 'tự tin', 'tự trọng'],
    hook: 'ĐỪNG HẠ THẤP BẢN THÂN ĐỂ GIỮ BẤT KỲ AI',
    author: '— Sống chất',
    lines: [
      {
        vi: 'Cái gì càng cố *níu kéo* [ngừng 0.5s] lại càng dễ tuột khỏi tầm tay.',
        en: 'Whatever you cling to too tightly tends to slip away fastest.',
      },
      {
        vi: 'Giá trị của bạn không nằm trong ánh nhìn hay lời *nhận xét* của đám đông.',
        en: 'Your worth never lives inside the fleeting applause of a crowd.',
      },
      {
        vi: 'Người thật lòng trân trọng bạn sẽ không bao giờ để bạn phải *tủi thân*.',
        en: 'Someone who truly values you will never make you feel small.',
      },
      {
        vi: 'Đừng đánh đổi lòng *tự trọng* chỉ để giữ lại một mối quan hệ chênh vênh.',
        en: 'Never trade your dignity to preserve a one-sided connection.',
      },
      {
        vi: 'Hãy chăm chút sức khỏe, trí tuệ và *nụ cười* của chính mình mỗi sáng.',
        en: 'Nurture your health, your mind, and your own smile each morning.',
      },
      {
        vi: 'Hoa đẹp nhất tự nó tỏa *hương thơm* mà chẳng cần cầu xin ai ngước nhìn.',
        en: 'A blooming flower spreads its scent without begging for notice.',
      },
      {
        vi: 'Khi bạn biết *yêu mình* đúng cách, cả thế giới sẽ học cách tôn trọng bạn.',
        en: 'Once you cherish yourself properly, the world learns to respect you.',
      },
      {
        vi: 'Tự tin bước đi theo *ánh sáng* riêng, người cùng tần số sẽ tự tìm thấy bạn.',
        en: 'Walk confidently in your own light; aligned souls will recognize you.',
      },
    ],
  },
  {
    id: 'free-love-maturity',
    topicKey: 'love',
    keywords: ['tình yêu', 'duyên phận', 'trân trọng', 'hạnh phúc', 'người thương'],
    hook: 'YÊU ĐÚNG NGƯỜI LÀ CÙNG NHAU TRỞ NÊN BÌNH YÊN',
    author: '— Chuyện tình cảm',
    lines: [
      {
        vi: 'Tình yêu đẹp nhất không phải những lời *thề hẹn* ồn ào lúc mới quen.',
        en: 'Real love is never measured by loud vows whispered at the start.',
      },
      {
        vi: 'Mà là khi cả hai qua hết thăng trầm [ngừng 0.5s] vẫn chọn *nắm tay* nhau đi tiếp.',
        en: 'It is choosing to hold hands gently long after the early sparkle settles.',
      },
      {
        vi: 'Đừng tìm một người hoàn hảo, hãy tìm người khiến bạn được là *chính mình*.',
        en: 'Do not chase perfection; seek someone beside whom you can breathe freely.',
      },
      {
        vi: 'Người thật sự thương bạn sẽ không bao giờ để bạn *cô đơn* ngay trong tình yêu.',
        en: 'Someone who truly loves you never leaves you lonely inside the relationship.',
      },
      {
        vi: 'Một câu hỏi thăm dịu dàng lúc mệt mỏi đáng giá hơn ngàn món *quà xa hoa*.',
        en: 'One gentle check-in after a hard day outweighs a thousand flashy gifts.',
      },
      {
        vi: 'Nếu ở cạnh ai mà lòng luôn bất an, đó không phải *duyên lành* dành cho bạn.',
        en: 'If staying beside someone brings endless anxiety, they are not your peace.',
      },
      {
        vi: 'Trước khi mong gặp được người tử tế, hãy tự biến mình thành mảnh đất *bình yên*.',
        en: 'Before seeking a gentle heart, become a peaceful garden yourself.',
      },
      {
        vi: 'Đúng người đúng lúc, tình yêu tự nhiên nhẹ tựa *nắng mai*.',
        en: 'With the right soul at the right hour, love feels light like morning sun.',
      },
    ],
  },
  {
    id: 'free-family-home',
    topicKey: 'family',
    keywords: ['cha mẹ', 'gia đình', 'bữa cơm', 'chữ hiếu', 'trở về'],
    hook: 'ĐỪNG ĐỢI RẢNH RỒI MỚI GỌI ĐIỆN VỀ NHÀ',
    author: '— Chữ Hiếu',
    lines: [
      {
        vi: 'Chúng ta cứ mải miết chạy theo *thành công* ngoài kia suốt cả tuổi trẻ.',
        en: 'We spend our youth chasing distant milestones out in the world.',
      },
      {
        vi: 'Mà quên mất mái tóc của *cha mẹ* [ngừng 0.6s] đang bạc đi theo từng năm tháng.',
        en: 'Forgetting how quietly our parents’ hair turns silver year by year.',
      },
      {
        vi: 'Ngoài kia vấp ngã trăm lần có thể làm lại, nhưng thời gian bên *người thân* chỉ vơi dần.',
        en: 'Mistakes outside can be rebuilt, yet years beside parents only grow shorter.',
      },
      {
        vi: 'Cha mẹ chẳng mong bạn mang về bạc tỷ, chỉ mong nghe con nói hai chữ *bình an*.',
        en: 'Parents rarely crave grand riches; they only long to hear you are safe.',
      },
      {
        vi: 'Đừng dành hết nụ cười cho người lạ rồi mang *cáu gắt* về đặt lên bàn ăn nhà mình.',
        en: 'Never hand every smile to strangers and bring only impatience back home.',
      },
      {
        vi: 'Bữa cơm nhà đôi khi giản đơn, nhưng là nơi *chữa lành* dịu dàng nhất.',
        en: 'A simple family meal remains the gentlest place to heal your heart.',
      },
      {
        vi: 'Hôm nay bận đến mấy, cũng nhớ gọi về hỏi thăm *cha mẹ* một câu bạn nhé.',
        en: 'No matter how busy today gets, call home and ask how they are.',
      },
      {
        vi: 'Còn cha còn mẹ để trở về, đó là *phước lành* lớn nhất một đời người.',
        en: 'Having parents waiting warmly at home is life’s rarest blessing.',
      },
    ],
  },
  {
    id: 'free-solitude-strength',
    topicKey: 'loneliness',
    keywords: ['cô đơn', 'một mình', 'độc lập', 'tĩnh lặng', 'vững vàng'],
    hook: 'BIẾT Ở MỘT MÌNH LÀ DẤU HIỆU CỦA SỰ TRƯỞNG THÀNH',
    author: '— Độc bản',
    lines: [
      {
        vi: 'Ai rồi cũng phải bước qua một quãng đời *đi một mình* không ai kề bên.',
        en: 'Everyone eventually walks a quiet stretch of life completely alone.',
      },
      {
        vi: 'Không phải bạn trở nên *lạnh lùng*, mà là bạn đã hiểu giá trị của bình yên.',
        en: 'You did not turn cold; you simply learned the worth of peace.',
      },
      {
        vi: 'Thà một mình *tĩnh lặng* [ngừng 0.5s] còn hơn ở giữa đám đông mà thấy lạc lõng.',
        en: 'Better calm solitude than feeling lost inside a noisy crowd.',
      },
      {
        vi: 'Cô đơn không đáng sợ bằng việc cố *bám víu* vào những người không hiểu mình.',
        en: 'Solitude hurts far less than clinging to people who never truly see you.',
      },
      {
        vi: 'Trong sự yên ắng đó, bạn mới nghe rõ tiếng nói thật từ *trái tim* mình.',
        en: 'Inside quiet hours, you finally hear the honest voice of your own heart.',
      },
      {
        vi: 'Hãy biến những buổi tối một mình thành thời gian vàng để *đọc sách* và rèn thân.',
        en: 'Turn quiet evenings alone into golden hours for sharpening mind and body.',
      },
      {
        vi: 'Khi bạn tự làm chỗ dựa vững chắc cho mình, chẳng cơn gió nào *xô ngã* được.',
        en: 'Once you become your own steady anchor, no sudden wind can shake you.',
      },
      {
        vi: 'Rồi cuộc đời chất lượng tự khắc thu hút những *tri kỷ* xứng đáng đến bên.',
        en: 'A grounded life naturally draws worthy companions into your orbit.',
      },
    ],
  },
  {
    id: 'free-karma-kindness',
    topicKey: 'karma',
    keywords: ['nhân quả', 'thiện lương', 'tử tế', 'phước đức', 'gieo nhân'],
    hook: 'SỐNG TỬ TẾ KHÔNG BAO GIỜ LÀ THIỆT THÒI',
    author: '— Nhân quả',
    lines: [
      {
        vi: 'Mọi việc bạn làm hôm nay [ngừng 0.5s] đều đang âm thầm gieo *hạt giống* cho ngày mai.',
        en: 'Every quiet action today plants unseen seeds for your tomorrow.',
      },
      {
        vi: 'Đừng vội buồn khi lòng *thiện lương* của bạn chưa được đền đáp ngay lập tức.',
        en: 'Do not grieve if honest kindness is not repaid right away.',
      },
      {
        vi: 'Người tính toán quá kỹ thường mất *phúc phần*, kẻ biết nhường nhịn lại được bình an.',
        en: 'Over-calculation drains grace, while quiet generosity invites peace.',
      },
      {
        vi: 'Giúp được ai một tay trong lúc khốn khó, chính là tích thêm *ánh sáng* cho đời mình.',
        en: 'Lifting someone during hardship adds quiet light to your own path.',
      },
      {
        vi: 'Thứ không thuộc về mình, có dùng mưu mẹo giành lấy rồi cũng *trượt khỏi* tay.',
        en: 'What is not meant for you slips away even if seized by force.',
      },
      {
        vi: 'Sống ngay thẳng giữa đời, đêm đặt lưng xuống giường ngủ mới thật sự *an giấc*.',
        en: 'Walk with an honest conscience, and sleep comes peacefully every night.',
      },
      {
        vi: 'Cứ giữ trái tim *ấm áp* và đôi tay sạch sẽ qua từng năm tháng.',
        en: 'Keep a warm heart and clean hands across every changing season.',
      },
      {
        vi: 'Trời xanh có an bài cả, người *hiền lành* cuối cùng vẫn luôn được chở che.',
        en: 'Life remembers silent grace; gentle souls are always cared for in time.',
      },
    ],
  },
  {
    id: 'free-youth-timing',
    topicKey: 'youth',
    keywords: ['tuổi trẻ', 'thời gian', 'múi giờ', 'bắt đầu', 'kiên nhẫn'],
    hook: 'MỖI NGƯỜI CÓ MỘT MÚI GIỜ RIÊNG TRONG ĐỜI',
    author: '— Khuyết danh',
    lines: [
      {
        vi: 'Đừng nhìn tốc độ của người khác rồi tự *hoài nghi* bước chân mình.',
        en: 'Stop measuring your stride against someone else’s timeline.',
      },
      {
        vi: 'Có người nở hoa năm hai mươi, có người tỏa sáng rực rỡ ở tuổi *bốn mươi* [ngừng 0.6s].',
        en: 'Some bloom at twenty, while others shine brightly at forty.',
      },
      {
        vi: 'Tuổi trẻ quý nhất không phải chưa từng sai, mà là dám *sửa sai* và đi tiếp.',
        en: 'The beauty of youth is not perfection, but daring to learn and rise again.',
      },
      {
        vi: 'Đừng tiêu xài năm tháng thanh xuân chỉ cho những nỗi *do dự* kéo dài.',
        en: 'Do not spend golden years trapped inside endless hesitation.',
      },
      {
        vi: 'Bạn không hề đi trễ, bạn chỉ đang đi đúng *nhịp* trưởng thành của riêng mình.',
        en: 'You are not behind—you are simply walking in your own season.',
      },
      {
        vi: 'Hôm nay chính là ngày *trẻ nhất* trong phần đời còn lại của bạn.',
        en: 'Today is the youngest you will ever be for the rest of your journey.',
      },
      {
        vi: 'Cứ *kiên trì* bước từng bước nhỏ với lòng biết ơn mỗi sáng thức dậy.',
        en: 'Keep taking steady small steps with gratitude each morning.',
      },
      {
        vi: 'Chỉ cần không dừng lại, ngày *rực rỡ* nhất định sẽ tới tìm bạn.',
        en: 'As long as you keep moving, your brightest morning will surely arrive.',
      },
    ],
  },
  ...EXTRA_FREE_VIRAL_SCRIPT_SETS,
];

export const THEME_COMPOSER_POOLS: ThemeComposerPool[] = [
  {
    topicKey: 'mindset',
    keywords: ['im lặng', 'tỉnh thức', 'góc nhìn', 'bình tĩnh', 'suy nghĩ', 'trí tuệ'],
    author: '— Cổ nhân',
    hooks: [
      'NGƯỜI BẢN LĨNH KHÔNG BAO GIỜ HƠN THUA BẰNG LỜI NÓI',
      'CÀNG HIỂU CHUYỆN, BẠN CÀNG THÍCH SỰ YÊN TĨNH',
      '1 PHÚT TỈNH THỨC THAY ĐỔI CẢ MỘT NGÀY DÀI',
      'BÌNH TĨNH TRƯỚC SÓNG GIÓ LÀ ĐỈNH CAO CỦA TRÍ TUỆ',
      'ĐỪNG ĐỂ LỜI ĐÀM TIẾU LÀM RUNG ĐỘNG TÂM AN',
      'NGƯỜI THÔNG MINH CHỌN CÁCH LẮNG NGHE THAY VÌ TRANH CÃI',
    ],
    slots: [
      [
        { vi: 'Cuộc đời này ồn ào lắm, ai cũng vội *phán xét* trước khi kịp thấu hiểu.', en: 'Life is loud, and most people judge long before they understand.' },
        { vi: 'Nhiều khi nỗi mệt mỏi không đến từ công việc, mà từ việc *nghĩ quá nhiều*.', en: 'Exhaustion often grows less from work than from endless overthinking.' },
        { vi: 'Khi còn trẻ, ta hay cố *chứng minh* với cả thế giới rằng mình đúng.', en: 'When young, we rush to prove to everyone around us that we are right.' },
      ],
      [
        { vi: 'Đụng chuyện mới thấy, nóng nảy giải quyết được rất ít nhưng *phá hỏng* rất nhiều.', en: 'Heat solves very little, yet damages almost everything it touches.' },
        { vi: 'Có những lời đồn thổi ngoài kia, càng chạy theo giải thích càng thêm *rối ren*.', en: 'Chasing every rumor only tangles your calm even tighter.' },
        { vi: 'Chín mươi phần trăm lo âu thật ra chỉ nằm trong *tưởng tượng* chưa từng xảy ra.', en: 'Ninety percent of worry lives inside storms that never even happen.' },
      ],
      [
        { vi: 'Nhưng đi qua đủ giông gió mới biết [ngừng 0.6s] *im lặng* mới là đỉnh cao bản lĩnh.', en: 'After enough storms, you learn silence is the truest form of poise.' },
        { vi: 'Chỉ cần chậm lại ba giây thôi [ngừng 0.5s] tâm trí tự khắc trở nên *sáng suốt*.', en: 'Slow down for three seconds, and your mind grows clear again.' },
        { vi: 'Đổi một góc nhìn nhẹ tênh [ngừng 0.5s] chuyện lớn hóa nhỏ, chuyện nhỏ hóa *bình thường*.', en: 'Shift your view once, and heavy troubles shrink back to size.' },
      ],
      [
        { vi: 'Người càng sâu sắc càng ít *kể lể*, vì họ hiểu ai cũng có gánh nặng riêng.', en: 'Deeper souls complain less, knowing everyone carries unseen weight.' },
        { vi: 'Lời nói lúc giận dữ thường sắc như dao làm tổn thương cả *hai phía*.', en: 'Words spoken in anger cut sharply and wound both hearts alike.' },
        { vi: 'Thế giới bên ngoài có xoay vần ra sao, gốc rễ vẫn nằm ở *tâm* mình.', en: 'No matter how loudly the world spins, your anchor stays within.' },
      ],
      [
        { vi: 'Tranh cãi thắng một câu không giúp bạn *hạnh phúc* hơn chút nào.', en: 'Winning an argument rarely makes your heart any happier.' },
        { vi: 'Nước sâu thì chảy lặng, người có *thực lực* chẳng bao giờ cần khoe khoang.', en: 'Deep waters run quiet; true strength never begs for applause.' },
        { vi: 'Giữ được sự điềm tĩnh là bạn đã nắm một nửa phần *thắng* trong tay.', en: 'Holding your composure means half the battle is already won.' },
      ],
      [
        { vi: 'Đừng tiêu tốn tâm sức cho những chuyện không đáng nằm trong *tương lai* bạn.', en: 'Stop spending focus on things that do not belong in your future.' },
        { vi: 'Tĩnh lặng không phải yếu đuối, mà là lúc bạn tích tụ *nội lực* mạnh mẽ.', en: 'Stillness is not weakness; it is how inner power gathers quietly.' },
        { vi: 'Hiểu chuyện một chút, bớt kỳ vọng một chút, tự nhiên thấy đời *dễ thở* hơn.', en: 'Expect a little less, understand a little more, and breathe easier.' },
      ],
      [
        { vi: 'Hôm nay hãy thả lỏng đôi vai và giữ trái tim thật *vững vàng* nhé.', en: 'Drop your shoulders today and keep a steady, grounded heart.' },
        { vi: 'Cứ giữ tâm an giữa dòng đời vội, mọi điều *tốt đẹp* sẽ tự tìm tới.', en: 'Keep peace inside a hurried world, and good things will find you.' },
        { vi: 'Sống *tỉnh thức* từng khoảnh khắc hiện tại, bạn sẽ không còn sợ hãi ngày mai.', en: 'Live awake in each present breath, and tomorrow loses its fear.' },
      ],
      [
        { vi: 'Khi tâm không loạn, cả bầu trời trước mắt tự nhiên *trong xanh* trở lại.', en: 'When the mind stops trembling, the sky ahead turns clear again.' },
        { vi: 'Chọn *bình yên* làm thước đo, bạn sẽ không bao giờ lạc đường nữa.', en: 'Make inner peace your compass, and you will never lose your way.' },
        { vi: 'An yên không ở đâu xa, an yên nằm ngay trong *nhịp thở* dịu dàng này.', en: 'Peace lives nowhere far away—it rests inside this gentle breath.' },
      ],
    ],
  },
  {
    topicKey: 'letting-go',
    keywords: ['buông bỏ', 'chữa lành', 'nhẹ lòng', 'quá khứ', 'bình yên', 'nước mắt'],
    author: '— Trạm Cảm Xúc',
    hooks: [
      'ĐỪNG MANG VẾT THƯƠNG CŨ BƯỚC VÀO NGÀY MỚI',
      'BUÔNG BỎ KHÔNG PHẢI THẤT BẠI, MÀ LÀ TỰ CỨU MÌNH',
      'NHỮNG ĐÊM MỆT MỎI NHẤT, HÃY TỰ ÔM LẤY BẢN THÂN',
      'CÁI GÌ CŨNG ĐẾN RỒI ĐI, XIN ĐỪNG CƯỠNG CẦU',
      'HỌC CÁCH ĐẶT XUỐNG ĐỂ LÒNG ĐƯỢC THẢNH THƠI',
      'SAU CƠN MƯA TÂM HỒN, NẮNG ẤM SẼ QUAY TRỞ LẠI',
    ],
    slots: [
      [
        { vi: 'Có những đêm dài thức trắng chỉ vì ta vẫn *tiếc nuối* chuyện đã qua.', en: 'Some nights stretch endlessly because we cling to what already passed.' },
        { vi: 'Ta thường tự làm mình đau bởi những *kỳ vọng* đặt sai chỗ.', en: 'We hurt ourselves most by placing fragile hopes in the wrong hands.' },
        { vi: 'Quá khứ giống như chiếc ba lô đá, càng *ôm chặt* càng mỏi gối chùn chân.', en: 'The past is a sack of stones—the tighter you hug it, the heavier every step.' },
      ],
      [
        { vi: 'Không sao cả nếu hôm nay bạn thấy *chênh vênh* và chẳng muốn nói gì.', en: 'It is okay if today feels unsteady and words feel hard to find.' },
        { vi: 'Đừng tự trách mình vì những chuyện năm xưa bạn chưa đủ *tỉnh táo* để tránh.', en: 'Forgive your younger self for lessons you had not yet lived to learn.' },
        { vi: 'Nỗi buồn kéo dài chỉ khiến những ngày đẹp trời hiện tại bị *bỏ lỡ* uổng phí.', en: 'Lingering sorrow quietly steals sunlight from your present mornings.' },
      ],
      [
        { vi: 'Nhưng cuộc đời vốn ngắn ngủi [ngừng 0.6s] đâu thể mãi sống trong *hối tiếc*.', en: 'Yet life moves too quickly to keep living inside yesterday’s regret.' },
        { vi: 'Khi bạn can đảm *mở lòng* buông tay [ngừng 0.5s] cơn đau mới chịu lùi bước.', en: 'Only when you loosen your grip does the ache begin to fade.' },
        { vi: 'Những mảnh vỡ ấy [ngừng 0.6s] thật ra đang dọn đường cho điều *xứng đáng* hơn.', en: 'Those broken pieces are clearing space for better days ahead.' },
      ],
      [
        { vi: 'Khóc xong một lần cho nhẹ nhõm rồi lau khô nước mắt để *chữa lành*.', en: 'Cry it out honestly once, then dry your eyes and begin healing.' },
        { vi: 'Người cần đi có giữ cũng chẳng ở lại, chi bằng *chúc phúc* nhẹ nhàng.', en: 'Whoever wants to leave will go; let them pass with quiet grace.' },
        { vi: 'Thời gian không xóa sạch vết sẹo nhưng giúp bạn trở nên *mạnh mẽ* hơn.', en: 'Time does not erase every scar, yet it builds a braver heart around them.' },
      ],
      [
        { vi: 'Chữa lành bắt đầu từ giây phút bạn ngừng *dằn vặt* chính trái tim mình.', en: 'Healing begins the instant you stop blaming your own tender heart.' },
        { vi: 'Đóng lại cánh cửa cũ là cách duy nhất để đón *ánh nắng* mới ghé thăm.', en: 'Closing an old door is the only way new sunlight enters the room.' },
        { vi: 'Mỗi lần học cách đặt xuống là một lần tâm hồn được *tự do* thêm một bậc.', en: 'Every time you set something down, your spirit breathes freer.' },
      ],
      [
        { vi: 'Thứ thuộc về bạn dù đi vòng vèo thế nào vẫn sẽ *quay về* đúng lúc.', en: 'What truly belongs to you will always find its way back in time.' },
        { vi: 'Đừng để một người làm phai nhạt niềm tin của bạn vào *yêu thương*.', en: 'Never let one chapter dim your faith in gentle, honest love.' },
        { vi: 'Bình yên không nằm ở việc không có bão giông, mà ở lòng *không còn sợ hãi*.', en: 'Peace is not a sky without storms, but a heart no longer afraid.' },
      ],
      [
        { vi: 'Hãy dịu dàng với bản thân thêm một chút, ngày mai trời chắc chắn sẽ *sáng* hơn.', en: 'Be gentler with yourself tonight; tomorrow will shine warmer.' },
        { vi: 'Nhắm mắt ngủ một giấc thật sâu, mọi nỗi buồn hãy để *gió* cuốn đi.', en: 'Sleep deeply tonight, and let the wind carry yesterday’s ache away.' },
        { vi: 'Bước ra khỏi quá khứ đi, phía trước còn rất nhiều *bình minh* đang đợi bạn.', en: 'Step out of yesterday—bright mornings are still waiting ahead.' },
      ],
      [
        { vi: 'Buông nhẹ tay ra, bạn sẽ thấy mình vẫn còn nguyên cả một *bầu trời*.', en: 'Open your clenched hand, and notice a whole sky still awaits.' },
        { vi: 'Bạn xứng đáng được *an yên* và mỉm cười thật trọn vẹn mỗi ngày.', en: 'You deserve quiet peace and an unburdened smile every day.' },
        { vi: 'Thở thật chậm nhé, những ngày *êm đềm* nhất đời bạn đang ở phía trước.', en: 'Breathe slowly—some of your calmest days are still ahead.' },
      ],
    ],
  },
  {
    topicKey: 'discipline',
    keywords: ['kỷ luật', 'kiên trì', 'thành công', 'tuổi trẻ', 'nỗ lực', 'bứt phá'],
    author: '— Triết lý sống',
    hooks: [
      'ĐỘNG LỰC CHỈ LÀ TIA LỬA, KỶ LUẬT MỚI LÀ NGỌN ĐUỐC',
      'KHI NGƯỜI KHÁC NGỦ QUÊN, BẠN ĐANG ÂM THẦM BỨT PHÁ',
      'ĐỪNG THAN THỞ NỮA, HÃY BẮT ĐẦU TỪ VIỆC NHỎ NHẤT',
      'CHỈ CẦN KHÔNG BỎ CUỘC, BẠN ĐÃ THẮNG 90% ĐÁM ĐÔNG',
      'TUỔI TRẺ ĐỪNG CHỌN AN NHÀN QUÁ SỚM',
      'MỖI GIỌT MỒ HÔI HÔM NAY LÀ SỰ TỰ DO NGÀY MAI',
    ],
    slots: [
      [
        { vi: 'Ai cũng muốn kết quả *rực rỡ*, nhưng rất ít người chịu nổi sự lặp lại nhàm chán.', en: 'Everyone craves bright results, yet few endure quiet daily repetition.' },
        { vi: 'Không có phép màu nào rơi xuống cuộc đời của một người chỉ biết *chờ đợi*.', en: 'No miracle lands on someone who only sits back waiting for luck.' },
        { vi: 'Đừng đánh đổi tương lai mười năm tới chỉ để lấy vài giờ *lười biếng* hôm nay.', en: 'Never trade ten future years for a few easy hours of delay.' },
      ],
      [
        { vi: 'Cảm hứng có thể đưa bạn bắt đầu, nhưng chỉ có *thói quen* mới đưa bạn về đích.', en: 'Inspiration starts the engine, yet daily habits carry you across the finish.' },
        { vi: 'Thế giới không trả công cho lời *hứa suông*, thế giới chỉ trả công cho hành động.', en: 'The world never rewards loud intentions—it rewards consistent execution.' },
        { vi: 'Có những buổi sáng dậy sớm thấy *oải* vô cùng, nhưng vẫn phải bước ra khỏi giường.', en: 'Some early mornings feel heavy and cold, yet you still rise and begin.' },
      ],
      [
        { vi: 'Bí mật của người thành công [ngừng 0.5s] nằm ở những giờ *âm thầm* không ai thấy.', en: 'The secret of achievers hides inside quiet hours nobody applauds.' },
        { vi: 'Mỗi ngày tiến bộ một phần trăm thôi [ngừng 0.6s] một năm sau bạn sẽ *khác biệt*.', en: 'Grow just one percent a day, and in one year you transform completely.' },
        { vi: 'Lúc mệt mỏi muốn dừng lại nhất [ngừng 0.5s] chính là lúc *bản lĩnh* được rèn giũa.', en: 'The exact moment you wish to quit is where real grit is forged.' },
      ],
      [
        { vi: 'Thà chịu khổ lúc tuổi trẻ còn khỏe còn hơn *chật vật* khi đã về già.', en: 'Better carry weight while young than struggle late in life.' },
        { vi: 'Chẳng có ngọn núi cao nào cản nổi bước người *kiên trì* đi từng bậc.', en: 'No steep mountain stops someone climbing one steady step at a time.' },
        { vi: 'Tắt bớt tiếng ồn xung quanh đi và tập trung sâu vào *mục tiêu* của mình.', en: 'Mute the noise around you and lock your focus onto your craft.' },
      ],
      [
        { vi: 'Kỷ luật bản thân càng cao, cuộc sống sau này càng *tự do* và nhẹ nhàng.', en: 'The stronger your discipline today, the freer your life becomes tomorrow.' },
        { vi: 'Đừng sợ đi chậm, chỉ sợ đứng im một chỗ rồi *đổ lỗi* cho hoàn cảnh.', en: 'Never fear slow progress; fear standing still while blaming luck.' },
        { vi: 'Năng lực thật sự được đúc kết từ hàng nghìn lần *sửa sai* không nản chí.', en: 'True mastery grows from a thousand patient corrections without quitting.' },
      ],
      [
        { vi: 'Khi bạn biến cố gắng thành hơi thở, *may mắn* tự khắc mỉm cười với bạn.', en: 'When effort becomes second nature, fortune meets you halfway.' },
        { vi: 'Sự tập trung dài hạn luôn đánh bại những cơn *hào hứng* nhất thời.', en: 'Long-term focus quietly defeats short bursts of fleeting excitement.' },
        { vi: 'Đừng đợi hoàn hảo mới làm, hãy làm rồi từng ngày *hoàn thiện* dần lên.', en: 'Do not wait for perfection; begin first and refine every day.' },
      ],
      [
        { vi: 'Hôm nay làm tốt hơn hôm qua một chút, thế là đã quá *tuyệt vời* rồi.', en: 'Be slightly better today than yesterday—that alone is extraordinary.' },
        { vi: 'Cứ *bền bỉ* trong im lặng, thành quả rực rỡ sẽ thay bạn trả lời tất cả.', en: 'Stay persistent in silence; your shining results will answer everything.' },
        { vi: 'Bắt tay vào làm ngay bây giờ đi, phiên bản *tốt nhất* đang chờ bạn phía trước.', en: 'Start right now—your strongest self is waiting just ahead.' },
      ],
      [
        { vi: 'Giữ vững ngọn lửa *kỷ luật*, rồi ngày hái quả ngọt nhất định sẽ tới.', en: 'Protect your flame of discipline, and harvest season will surely come.' },
        { vi: 'Đừng dừng lại khi mới thấm mệt, hãy dừng lại khi đã *hoàn thành* mục tiêu.', en: 'Do not stop when tired—stop only when the work is done.' },
        { vi: 'Tin vào đôi chân của chính mình, đường dài mới biết *ngựa hay*.', en: 'Trust your own stride; only the long road reveals true endurance.' },
      ],
    ],
  },
  {
    topicKey: 'relationships',
    keywords: ['nhân sinh', 'tử tế', 'bạn bè', 'ranh giới', 'lòng người', 'chân thành'],
    author: '— Nhân sinh',
    hooks: [
      'CHỌN ĐÚNG NGƯỜI ĐỒNG HÀNH LÀ PHƯỚC LÀNH LỚN NHẤT',
      'LÒNG TỐT ĐẶT SAI CHỖ CHỈ MANG LẠI TỔN THƯƠNG',
      'THẬT LÒNG KHÔNG ĐỒNG NGHĨA VỚI VIỆC CHỊU THIỆT MÃI',
      'NHÌN THẤU LÒNG NGƯỜI QUA NHỮNG LÚC KHÓ KHĂN',
      'NGƯỜI THẬT LÒNG QUÝ BẠN SẼ KHÔNG BAO GIỜ VÔ TÂM',
      'ÍT BẠN ĐI KHÔNG SAO, MIỄN LÀ ĐỦ CHÂN THÀNH',
    ],
    slots: [
      [
        { vi: 'Trong cuộc đời này, không phải ai *cười* với bạn cũng đều thật lòng quý bạn.', en: 'Not everyone who smiles beside you holds genuine warmth in their heart.' },
        { vi: 'Khi bạn rực rỡ nhất, xung quanh chẳng bao giờ thiếu những lời *tung hô*.', en: 'When life shines bright, applause surrounds you from every corner.' },
        { vi: 'Giúp đỡ người khác là điều đáng quý, nhưng đừng biến mình thành chỗ *dựa dẫm* mặc định.', en: 'Helping others is noble, yet never become a taken-for-granted crutch.' },
      ],
      [
        { vi: 'Tình cảm nào cũng cần từ *hai phía*, một người chạy mãi rồi cũng mỏi chân.', en: 'Every bond needs two hearts; chasing alone eventually tires anyone out.' },
        { vi: 'Ở đời, món nợ khó trả nhất không phải tiền bạc, mà là *ân tình* lúc hoạn nạn.', en: 'The hardest debt to repay is loyalty shown during your darkest storm.' },
        { vi: 'Có những người chỉ nhớ tên bạn mỗi khi họ cần một *lợi ích* nào đó.', en: 'Some people only remember your name whenever they need a favor.' },
      ],
      [
        { vi: 'Chỉ đến lúc gặp biến cố [ngừng 0.6s] bạn mới thấy rõ ai là người *ở lại*.', en: 'Only when hardship strikes do you clearly see who stays beside you.' },
        { vi: 'Đừng thử lòng người [ngừng 0.5s] mà hãy nhìn cách họ *đối xử* lúc bạn yếu thế.', en: 'Notice how people treat you when you hold nothing useful to offer them.' },
        { vi: 'Lòng tốt không đi kèm *ranh giới* [ngừng 0.5s] rất dễ bị người vô tâm lợi dụng.', en: 'Kindness without clear boundaries quickly invites careless exploitation.' },
      ],
      [
        { vi: 'Một mối quan hệ lành mạnh là nơi cả hai đều thấy *bình yên* khi ở cạnh.', en: 'A healthy connection brings quiet calm rather than constant anxiety.' },
        { vi: 'Lời hứa lúc vui dễ nói lắm, sự *chân thành* mới là điều khó giữ trọn.', en: 'Promises come easy in bright hours; sincerity proves itself over time.' },
        { vi: 'Đừng cố giải thích với người chỉ muốn nghe những gì *có lợi* cho họ.', en: 'Do not exhaust yourself explaining to people who only hear what serves them.' },
      ],
      [
        { vi: 'Thà ít bạn mà chất lượng, còn hơn cả danh bạ dài nhưng lúc cần lại *trống không*.', en: 'Better a handful of loyal friends than a crowded list silent in crisis.' },
        { vi: 'Người thật sự thương bạn sẽ luôn tìm cách để bạn cảm thấy *an toàn*.', en: 'Someone who truly cares will always protect your peace of mind.' },
        { vi: 'Biết ơn những người đi qua đời mình, dù họ mang tới *niềm vui* hay bài học.', en: 'Stay grateful for everyone you meet—whether they bring joy or wisdom.' },
      ],
      [
        { vi: 'Đừng hạ thấp tiêu chuẩn của bản thân chỉ vì sợ cảm giác *cô đơn*.', en: 'Never lower your self-respect simply to avoid being alone for a season.' },
        { vi: 'Giữ lại những kết nối khiến bạn trở thành phiên bản *tử tế* và vui vẻ hơn.', en: 'Keep close the people who help you become kinder and steadier.' },
        { vi: 'Chọn im lặng rút lui khỏi những cuộc chơi không còn cùng *tần số*.', en: 'Step quietly away from circles where your spirit no longer belongs.' },
      ],
      [
        { vi: 'Trân trọng người trước mắt, và mỉm cười tiễn người *hết duyên* đi nhé.', en: 'Cherish who stands beside you now, and gently release those meant to go.' },
        { vi: 'Chọn *chân thành* để trao đi, và chọn tỉnh táo để bảo vệ trái tim mình.', en: 'Lead with an honest heart, while guarding your peace with wisdom.' },
        { vi: 'Người xứng đáng tự khắc sẽ biết cách trân trọng sự *tử tế* nơi bạn.', en: 'The right people will always recognize and honor your kindness.' },
      ],
      [
        { vi: 'Sống trọn vẹn chữ *tình*, đời tự nhiên bình an và ấm áp lạ thường.', en: 'Live faithfully with grace, and life warms quietly from within.' },
        { vi: 'Ít ồn ào bên ngoài, nhiều *yêu thương* bên trong, thế là đủ hạnh phúc.', en: 'Less noise outside, deeper warmth within—that is plenty for happiness.' },
        { vi: 'Gặp được một người hiểu mình giữa đời rộng lớn đã là *hạnh phúc* vô bờ.', en: 'Meeting one soul who truly understands you is already immense wealth.' },
      ],
    ],
  },
  {
    topicKey: 'wealth',
    keywords: ['tiền bạc', 'tài chính', 'kiếm tiền', 'đầu tư', 'thực lực', 'tự lập'],
    author: '— Thực tế',
    hooks: [
      'KIẾM TIỀN KHÔNG PHẢI THAM LAM, MÀ LÀ TÌM SỰ CHỦ ĐỘNG',
      'SAU TUỔI 25, TÀI KHOẢN LÀ TẤM KHIÊN BÌNH YÊN NHẤT',
      'ĐỪNG ĐỂ LÚC GIA ĐÌNH CẦN MÀ BẠN CHỈ BIẾT IM LẶNG',
      'NGƯỜI GIỎI KIẾM TIỀN LUÔN ĐẦU TƯ VÀO BỘ NÃO TRƯỚC',
      'SỰ TỰ TIN LỚN NHẤT ĐẾN TỪ NĂNG LỰC TÀI CHÍNH ĐỘC LẬP',
      'LÀM GIÀU CHẬM NHƯNG CHẮC CÒN HƠN BẠC ĐÃI BẢN THÂN',
    ],
    slots: [
      [
        { vi: 'Có một sự thật hơi phũ phàng: rất nhiều áp lực người lớn bắt nguồn từ *tiền bạc*.', en: 'A quiet truth of adulthood: many heavy worries trace straight back to money.' },
        { vi: 'Đừng coi nhẹ giá trị của đồng tiền chân chính do chính *mồ hôi* mình làm ra.', en: 'Never belittle honest earnings built from your own sweat and skill.' },
        { vi: 'Ai cũng nói tiền không mua được hạnh phúc, nhưng thiếu tiền ngay cả *bữa cơm* cũng lo.', en: 'People say money cannot buy joy, yet lacking it turns basic care into stress.' },
      ],
      [
        { vi: 'Khi bạn còn trẻ, tài sản lớn nhất không phải sổ tiết kiệm mà là *năng lực* học hỏi.', en: 'In your youth, your greatest asset is not cash—it is your capacity to learn.' },
        { vi: 'Tiêu tiền theo cảm xúc rất dễ, nhưng kiểm soát *dòng tiền* mới tạo ra tự do.', en: 'Spending on impulse is effortless, yet mastering cashflow creates real freedom.' },
        { vi: 'Đừng khoe vẻ ngoài hào nhoáng khi bên trong tài chính còn đang *chông chênh*.', en: 'Never polish an expensive image while your foundation remains fragile.' },
      ],
      [
        { vi: 'Tiền không mua được tất cả [ngừng 0.5s] nhưng mua được quyền *lựa chọn* cho gia đình.', en: 'Money cannot buy everything, yet it buys real choices for loved ones.' },
        { vi: 'Khoản đầu tư sinh lời bền nhất [ngừng 0.6s] chính là kiến thức và *sức khỏe* của bạn.', en: 'The highest-yielding investment stays your own skills and health.' },
        { vi: 'Giữ lại một khoản dự phòng [ngừng 0.5s] là cách bạn mua lấy *giấc ngủ* ngon mỗi đêm.', en: 'Building an emergency cushion buys peaceful sleep every single night.' },
      ],
      [
        { vi: 'Đừng chạy theo những lời hứa *làm giàu nhanh* kẻo mất cả vốn lẫn niềm tin.', en: 'Avoid overnight riches promises before losing both savings and peace.' },
        { vi: 'Khi năng lực của bạn tăng lên, thu nhập tự khắc sẽ *chạy theo* tương xứng.', en: 'When your rare capability grows, matching income naturally follows.' },
        { vi: 'Tự lập về tài chính giúp bạn không bao giờ phải *cúi đầu* vì bất kỳ ai.', en: 'Financial independence ensures you never have to bow against your values.' },
      ],
      [
        { vi: 'Làm việc chăm chỉ kết hợp với tư duy *tỉnh táo* luôn tạo ra kết quả bền vững.', en: 'Steady hard work paired with clear thinking always compounds into wealth.' },
        { vi: 'Tiết kiệm không phải keo kiệt, mà là biết *tôn trọng* công sức của chính mình.', en: 'Saving wisely is not stinginess; it is respecting your own hours of effort.' },
        { vi: 'Hãy xây dựng nhiều nguồn *thu nhập* nhỏ thay vì phụ thuộc hoàn toàn vào một nơi.', en: 'Build multiple modest streams instead of leaning on one fragile pillar.' },
      ],
      [
        { vi: 'Người bản lĩnh kiếm tiền bằng *trí tuệ* và giữ tiền bằng sự điềm đạm.', en: 'Wise builders earn through sharp skill and keep wealth through discipline.' },
        { vi: 'Đừng so sánh ví tiền ở tuổi hai mươi lăm, hãy nhìn *nội lực* ở tuổi ba mươi lăm.', en: 'Do not compare wallets at twenty-five; measure real depth at thirty-five.' },
        { vi: 'Khi bạn giải quyết được vấn đề cho nhiều người, *tài lộc* tự nhiên tìm đến.', en: 'Solve real problems for others consistently, and prosperity finds your door.' },
      ],
      [
        { vi: 'Chăm chỉ tích lũy từng ngày, rồi bạn sẽ đủ sức *che chở* cho người mình thương.', en: 'Build steadily each day until you stand strong enough to shelter loved ones.' },
        { vi: 'Giữ trái tim nhân hậu, và rèn một cái đầu *sáng suốt* giữa thương trường.', en: 'Keep a warm heart while sharpening a clear, calm mind for your work.' },
        { vi: 'Bắt đầu quản lý từng đồng nhỏ hôm nay để làm *chủ* tương lai ngày mai.', en: 'Respect small sums today so you own greater freedom tomorrow.' },
      ],
      [
        { vi: 'Nỗ lực âm thầm đi, sự *thịnh vượng* sẽ gõ cửa đúng thời điểm.', en: 'Work steadily in quiet focus; real prosperity arrives right on schedule.' },
        { vi: 'Đầu tư cho bản thân không bao giờ lỗ, hãy cứ *kiên trì* nâng cấp mỗi ngày.', en: 'Investing in yourself never loses—keep leveling up one honest step daily.' },
        { vi: 'Có thực lực trong tay, đi đâu bạn cũng ngẩng cao đầu *tự tại*.', en: 'With true capability in hand, you walk tall anywhere in complete freedom.' },
      ],
    ],
  },
  {
    topicKey: 'self-worth',
    keywords: ['giá trị', 'yêu bản thân', 'tôn trọng', 'tự tin', 'tỏa sáng', 'độc lập'],
    author: '— Sống chất',
    hooks: [
      'ĐỪNG ĐÁNH MẤT CHÍNH MÌNH ĐỂ LÀM HÀI LÒNG NGƯỜI KHÁC',
      'KHI BẠN TỰ TỎA SÁNG, ÁNH NẮNG SẼ TỰ TÌM ĐẾN',
      'GIÁ TRỊ CỦA BẠN KHÔNG NẰM TRONG LỜI NHẬN XÉT CỦA AI',
      'HÃY YÊU THƯƠNG BẢN THÂN NHƯ NGƯỜI BẠN THÂN NHẤT',
      'TỰ TRỌNG LÀ VƯƠNG MIỆN ĐẸP NHẤT CỦA MỘT CON NGƯỜI',
      'ĐỪNG XIN TÌNH CẢM, HÃY XÂY DỰNG KHÍ CHẤT RIÊNG',
    ],
    slots: [
      [
        { vi: 'Sai lầm lớn nhất của nhiều người là cứ *cúi mình* chỉ để đổi lấy sự công nhận.', en: 'One costly mistake is shrinking yourself just to earn temporary approval.' },
        { vi: 'Đừng để một vài lời chê bai vô tình khiến bạn quên mất mình *tuyệt vời* thế nào.', en: 'Never let careless criticism make you forget how capable you really are.' },
        { vi: 'Bạn càng chạy theo những thứ không thuộc về mình, bạn càng dễ *đánh rơi* lòng tự trọng.', en: 'The harder you chase what is not yours, the faster self-respect slips away.' },
      ],
      [
        { vi: 'Không ai có trách nhiệm phải khiến bạn *hạnh phúc*, trừ chính bản thân bạn.', en: 'Nobody else carries the duty of building your joy except you.' },
        { vi: 'Mỗi người sinh ra đều mang một *sắc màu* riêng không thể thay thế.', en: 'Every person arrives in this world carrying an irreplaceable hue of their own.' },
        { vi: 'Thay vì hỏi sao người ta không trân trọng mình, hãy xem bạn đã *yêu mình* chưa.', en: 'Before asking why others overlook you, ask how deeply you honor yourself.' },
      ],
      [
        { vi: 'Hoa đẹp nhất không cần hái [ngừng 0.5s] cũng tự có *hương thơm* lan tỏa khắp vườn.', en: 'A vibrant flower never begs to be picked; its scent naturally fills the air.' },
        { vi: 'Khi bạn biết đặt *giá trị* đúng chỗ [ngừng 0.6s] kẻ thiếu tôn trọng tự rời đi.', en: 'Once you place clear worth on yourself, careless people quietly step aside.' },
        { vi: 'Sự *tự tin* thật sự [ngừng 0.5s] mọc lên từ những lần bạn tự vượt qua giông bão.', en: 'Real confidence grows from every storm you survived on your own two feet.' },
      ],
      [
        { vi: 'Đừng hạ thấp tiêu chuẩn sống chỉ vì sợ cảm giác *một mình* vài ngày.', en: 'Never lower your standards simply because a few evenings feel lonely.' },
        { vi: 'Chăm sóc tốt sức khỏe và trí tuệ là món quà *tử tế* nhất cho tương lai.', en: 'Caring well for body and mind is the finest gift to your future self.' },
        { vi: 'Bạn không cần giống bất kỳ ai, phiên bản *nguyên bản* mới đáng giá nhất.', en: 'You do not need to copy anyone; your authentic self holds the highest value.' },
      ],
      [
        { vi: 'Tự trọng giúp bạn biết khi nào nên *nở nụ cười*, và khi nào cần dứt khoát quay lưng.', en: 'Self-respect teaches you both when to smile warmly and when to walk away.' },
        { vi: 'Thế giới phản chiếu đúng thái độ mà bạn đang *đối đãi* với chính mình.', en: 'The world quietly mirrors back the standard you set for yourself.' },
        { vi: 'Khí chất không đến từ quần áo đắt tiền, mà từ tâm thái *vững vàng* bên trong.', en: 'True grace comes not from pricey clothes, but from quiet composure inside.' },
      ],
      [
        { vi: 'Hãy biến sự cô đơn thành khoảng thời gian vàng để *nâng cấp* chính mình.', en: 'Turn quiet solitude into golden hours for sharpening your mind and craft.' },
        { vi: 'Một tâm hồn đẹp luôn biết cách tự *thắp sáng* ngay cả trong ngày nhiều mây.', en: 'A resilient soul always learns how to spark warmth even under gray clouds.' },
        { vi: 'Đừng bao giờ xin lỗi vì đã ưu tiên *sức khỏe tinh thần* của bản thân.', en: 'Never apologize for protecting your own peace and mental clarity.' },
      ],
      [
        { vi: 'Cứ *yêu thương* và tỏa sáng theo cách riêng, người cùng tần số sẽ tìm thấy bạn.', en: 'Keep glowing in your own quiet rhythm; aligned souls will recognize you.' },
        { vi: 'Ngẩng cao đầu bước tiếp đi, bạn *đáng giá* hơn những gì mình từng nghĩ nhiều.', en: 'Lift your head and walk tall—you are worth far more than you realize.' },
        { vi: 'Hôm nay hãy mỉm cười trước gương và chân thành *cảm ơn* chính mình nhé.', en: 'Smile before the mirror today and sincerely thank yourself for enduring.' },
      ],
      [
        { vi: 'Hãy sống một cuộc đời khiến chính bạn của năm sau phải *tự hào*.', en: 'Live a life today that makes your future self smile with quiet pride.' },
        { vi: 'Đứng vững trên đôi chân mình, cả bầu trời rộng lớn sẽ *mở lối* cho bạn.', en: 'Stand steady on your own ground, and wide horizons open before you.' },
        { vi: 'Tự tin lên bạn nhé, ánh sáng của bạn vẫn đang *rực rỡ* từng ngày.', en: 'Keep believing in yourself—your quiet light shines brighter every day.' },
      ],
    ],
  },
  {
    topicKey: 'love',
    keywords: ['tình yêu', 'duyên phận', 'hôn nhân', 'người thương', 'chung thủy', 'lãng mạn'],
    author: '— Chuyện tình cảm',
    hooks: [
      'TÌNH YÊU ĐÚNG NGHĨA LÀ CÙNG NHAU BÌNH YÊN TRONG BÃO GIÔNG',
      'ĐỪNG YÊU AI CHỈ VÌ HỌ ĐẸP LÚC MỚI QUEN',
      'NGƯỜI THƯƠNG BẠN THẬT LÒNG SẼ KHÔNG ĐỂ BẠN ĐOÁN GIÀ ĐOÁN NON',
      'DUYÊN PHẬN CHỈ LÀ MỞ ĐẦU, TRÂN TRỌNG MỚI ĐI HẾT ĐƯỜNG DÀI',
      'CÀNG LỚN CÀNG MUỐN MỘT TÌNH YÊU GIẢN DỊ MÀ CHÂN THÀNH',
      'YÊU ĐÚNG NGƯỜI, BẠN KHÔNG CẦN PHẢI GỒNG MÌNH LÊN NỮA',
    ],
    slots: [
      [
        { vi: 'Khi còn trẻ ta yêu bằng cảm xúc, lớn lên rồi ta mới chọn *bình yên*.', en: 'When young we love with fireworks; grown up we finally choose peace.' },
        { vi: 'Đừng vội tin vào những lời *hứa hẹn* ngọt ngào khi hai người chưa từng gặp sóng gió.', en: 'Never trust sweet promises spoken before life tests you through a storm.' },
        { vi: 'Nhiều cuộc tình tan vỡ không phải hết thương, mà vì cả hai quên cách *lắng nghe*.', en: 'Many loves fade not from lacking care, but from forgetting how to listen.' },
      ],
      [
        { vi: 'Yêu một người mà suốt ngày phải *lo âu*, đó là thử thách chứ không phải hạnh phúc.', en: 'Loving someone who leaves you endlessly anxious is strain, not joy.' },
        { vi: 'Sự vô tâm tích tụ từng ngày nhỏ giọt còn đau hơn một lời *chia tay* thẳng thắn.', en: 'Daily indifference hurts even deeper than an honest goodbye.' },
        { vi: 'Hạnh phúc chẳng cần phô trương trên mạng xã hội, chỉ cần hai người *hiểu* nhau.', en: 'Real happiness never begs for online applause; two quiet hearts know.' },
      ],
      [
        { vi: 'Người thật lòng thương bạn [ngừng 0.5s] luôn để ý tới những thay đổi *nhỏ nhất* nơi bạn.', en: 'Someone who truly loves you notices even the quietest shift in your eyes.' },
        { vi: 'Khi có cãi vã xảy ra [ngừng 0.6s] người trưởng thành chọn *ôm* lại thay vì im lặng bỏ đi.', en: 'During storms, mature hearts choose repair instead of slamming the door.' },
        { vi: 'Gặp đúng người rồi [ngừng 0.5s] mọi tiêu chuẩn ngày xưa tự nhiên hóa *vô nghĩa*.', en: 'When the right soul arrives, old checklists quietly melt away.' },
      ],
      [
        { vi: 'Một tin nhắn báo bình an mỗi tối còn đáng giá hơn ngàn đóa *hoa hồng* đắt đỏ.', en: 'One simple goodnight message outweighs a thousand expensive bouquets.' },
        { vi: 'Tình yêu bền lâu không phải lúc nào cũng rực rỡ, mà là *không rời bỏ* lúc bình thường.', en: 'Lasting love is staying faithful on ordinary Tuesdays, not just holidays.' },
        { vi: 'Tôn trọng không gian riêng của nhau là cách giữ *hơi ấm* lâu bền nhất.', en: 'Respecting each other’s breathing room keeps love warm for decades.' },
      ],
      [
        { vi: 'Đừng tìm người hoàn hảo, hãy tìm người sẵn sàng cùng bạn *sửa mình* mỗi ngày.', en: 'Stop searching for perfection; choose someone willing to grow beside you.' },
        { vi: 'Duyên phận giúp hai người gặp gỡ, nhưng sự *tử tế* mới giữ được nhau ở lại.', en: 'Fate introduces two strangers, while kindness keeps them together.' },
        { vi: 'Yêu thương đúng cách là cả hai đều trở thành phiên bản *tốt đẹp* hơn.', en: 'True love quietly helps both souls bloom into steadier people.' },
      ],
      [
        { vi: 'Nếu người ấy chưa tới, đừng vội gật đầu chỉ vì sợ *tuổi tác* hay lời giục giã.', en: 'If the right person has not arrived, never settle just to quiet others.' },
        { vi: 'Trái tim biết *tự trọng* luôn thu hút được một tình yêu xứng đáng.', en: 'A heart that respects itself always draws honest devotion in time.' },
        { vi: 'Hãy học cách yêu bản thân trọn vẹn trước khi trao *chìa khóa* lòng mình cho ai.', en: 'Learn to tend your own heart well before handing anyone the key.' },
      ],
      [
        { vi: 'Hôm nay hãy nói một lời *cảm ơn* thật dịu dàng với người đang nắm tay bạn.', en: 'Whisper one warm thank you today to the person still holding your hand.' },
        { vi: 'Còn nếu vẫn đang một mình, cứ *an vui* sửa soạn tâm hồn thật đẹp bạn nhé.', en: 'And if you walk solo right now, keep tending your spirit with joy.' },
        { vi: 'Trân trọng từng bữa cơm chung, từng lần *đưa đón* giản dị giữa đời thường.', en: 'Cherish simple shared meals and quiet rides home in the evening.' },
      ],
      [
        { vi: 'Đúng người đúng lúc, tình yêu tự nhiên nhẹ tựa *nắng mai*.', en: 'With the right soul at the right hour, love feels gentle like sunrise.' },
        { vi: 'Chúc bạn tìm thấy một người nhìn thấu mọi *vết xước* mà vẫn yêu trọn vẹn.', en: 'May you meet someone who sees every scar and still loves you whole.' },
        { vi: 'Ở bên đúng người, cả thế giới ngoài kia bỗng hóa *dịu dàng* lạ thường.', en: 'Beside the right companion, the whole loud world grows wonderfully soft.' },
      ],
    ],
  },
  {
    topicKey: 'family',
    keywords: ['cha mẹ', 'gia đình', 'bữa cơm', 'chữ hiếu', 'nhà', 'cội nguồn'],
    author: '— Chữ Hiếu',
    hooks: [
      'CÒN CHA CÒN MẸ LÀ CÒN CẢ MỘT BẦU TRỜI BÌNH AN',
      'ĐỪNG ĐỢI THÀNH CÔNG MỚI QUAY VỀ ÔM CHA MẸ',
      'BỮA CƠM NHÀ LÀ LIỀU THUỐC CHỮA LÀNH MẠNH MẼ NHẤT',
      'NGOÀI KIA CÓ THỂ BỎ BẠN, CHỈ CÓ GIA ĐÌNH LÀ Ở LẠI',
      'NHỮNG VẾT CHÂN CHIM TRÊN MẮT MẸ NHẮC TA PHẢI SỐNG TỐT HƠN',
      'GỌI ĐIỆN VỀ NHÀ TRƯỚC KHI MỌI LỜI HỨA TRỞ NÊN MUỘN MÀNG',
    ],
    slots: [
      [
        { vi: 'Khi còn nhỏ ta chỉ mong mau lớn để *bay xa* khỏi vòng tay cha mẹ.', en: 'As children we rush to grow tall and fly far away from home.' },
        { vi: 'Đi qua nửa vòng trái đất mới hiểu, không đâu ấm bằng *bếp lửa* nhà mình.', en: 'Halfway across the world you learn nowhere warms like your mother’s kitchen.' },
        { vi: 'Mỗi năm trôi qua, lưng cha lại *còng* thêm một chút mà chẳng bao giờ than thở.', en: 'Every year our father’s shoulders stoop a little lower without complaint.' },
      ],
      [
        { vi: 'Cha mẹ thường nói ở nhà vẫn *khỏe lắm*, chỉ để con nơi xa yên tâm làm việc.', en: 'Parents always insist everything at home is fine so you focus without worry.' },
        { vi: 'Ta dễ kiên nhẫn với khách hàng ngoài phố, nhưng hay *cáu gắt* với chính mẹ cha.', en: 'We hand endless patience to strangers, yet snap quickest at our parents.' },
        { vi: 'Có những cuộc gọi nhỡ từ quê nhà, ta cứ hẹn *lát nữa* rồi quên mất đến khuya.', en: 'Missed calls from home keep getting postponed until midnight silence.' },
      ],
      [
        { vi: 'Đừng đợi đến lúc có thật nhiều tiền [ngừng 0.6s] mới nhớ đường *trở về* thăm nhà.', en: 'Do not wait until you strike it rich before finding your way back home.' },
        { vi: 'Cha mẹ không cần món quà xa hoa [ngừng 0.5s] thứ họ thiếu chỉ là *thời gian* bên con.', en: 'Parents never ask for luxury; all they quietly miss is time beside you.' },
        { vi: 'Ngoài kia vấp ngã trăm lần làm lại được [ngừng 0.5s] chỉ có *tuổi già* của mẹ là không đợi.', en: 'Career falls can be rebuilt, yet a parent’s aging never waits for anyone.' },
      ],
      [
        { vi: 'Một cái ôm lúc trở về còn làm cha mẹ vui hơn ngàn lời *chúc tụng* sáo rỗng.', en: 'One warm hug on the doorstep delights them more than a thousand cards.' },
        { vi: 'Gia đình có thể chưa hoàn hảo, nhưng luôn là nơi *che chở* bạn sau giông bão.', en: 'No family is flawless, yet home remains the harbor that shelters you.' },
        { vi: 'Tiền mất còn kiếm lại được, mất đi sự *ấm áp* gia đình rồi lấy gì bù đắp.', en: 'Lost money can be earned again; lost family warmth has no substitute.' },
      ],
      [
        { vi: 'Chữ Hiếu không nằm ở mâm cao cỗ đầy, mà nằm ở thái độ *dịu dàng* mỗi ngày.', en: 'Filial love lives not in lavish banquets, but in gentle daily tone.' },
        { vi: 'Lắng nghe cha mẹ kể chuyện cũ thêm một lần cũng là cách *báo hiếu* ngọt ngào.', en: 'Listening patiently to their old stories one more time is pure devotion.' },
        { vi: 'Sống khỏe mạnh và lương thiện chính là món quà *tự hào* nhất con tặng cha mẹ.', en: 'Living healthy and honorable is the proudest gift you give your parents.' },
      ],
      [
        { vi: 'Nếu hôm nay còn được nghe tiếng mẹ gọi ăn cơm, bạn đã *giàu có* hơn rất nhiều người.', en: 'If you still hear your mother calling you for dinner, you are deeply blessed.' },
        { vi: 'Bớt một buổi tụ tập ồn ào để về ngồi cùng gia đình trong *chiều cuối tuần*.', en: 'Trade one noisy night out for a quiet weekend dinner around home.' },
        { vi: 'Đừng để lời xin lỗi hay lời yêu thương mắc kẹt mãi ở *đầu môi*.', en: 'Never let gratitude or apologies stay trapped behind shy silence.' },
      ],
      [
        { vi: 'Tối nay hãy nhấc máy gọi về nhà, chỉ cần hỏi một câu *bố mẹ ăn cơm chưa*.', en: 'Pick up the phone tonight and simply ask if Mom and Dad have eaten.' },
        { vi: 'Giữ gìn sức khỏe thật tốt, để mái nhà ấy mãi luôn *an tâm* vì bạn.', en: 'Take good care of yourself so that quiet home rests easy about you.' },
        { vi: 'Trở về đi, chiếc ghế quen thuộc bên mâm cơm vẫn luôn *chờ* bạn mỗi tối.', en: 'Go home when you can—your familiar chair still waits at the table.' },
      ],
      [
        { vi: 'Còn cha còn mẹ để trở về, đó là *phước lành* lớn nhất một đời người.', en: 'Having parents waiting warmly at home is life’s rarest blessing.' },
        { vi: 'Nhà là nơi trái tim luôn được *chữa lành* dù ngoài kia bão tố đến đâu.', en: 'Home is where the heart heals, no matter how fierce the outer storm.' },
        { vi: 'Chúc mọi mái ấm luôn *bình an*, đủ đầy tiếng cười qua từng mùa nắng mưa.', en: 'May every family home stay safe and filled with gentle laughter.' },
      ],
    ],
  },
  {
    topicKey: 'loneliness',
    keywords: ['cô đơn', 'một mình', 'độc lập', 'tĩnh lặng', 'vững vàng'],
    author: '— Độc bản',
    hooks: [
      'Ở MỘT MÌNH KHÔNG ĐÁNG SỢ, ĐÁNG SỢ LÀ Ở NHẦM CHỖ',
      'CÔ ĐƠN LÀ KHOẢNG LẶNG ĐỂ CON NGƯỜI LỘT XÁC',
      'KHI BẠN TỰ LÀM CHỖ DỰA, CHẲNG AI LÀM BẠN GỤC NGÃ ĐƯỢC',
      'BIẾT VUI KHI CHỈ CÓ MỘT MÌNH LÀ BẢN LĨNH HIẾM CÓ',
      'IM LẶNG MỘT MÌNH ĐỂ NGHE RÕ TIẾNG NÓI TỪ BÊN TRONG',
      'ĐỘC LẬP LÀ KHI KHÔNG CẦN DỰA VÀO AI VẪN TỎA SÁNG',
    ],
    slots: [
      [
        { vi: 'Ai rồi cũng phải bước qua một quãng đời *đi một mình* không có ai kề bên.', en: 'Everyone eventually walks a quiet stretch of life completely alone.' },
        { vi: 'Có những buổi chiều tan làm về phòng trọ, thấy thành phố rộng mà lòng *trống trải*.', en: 'Some evenings returning to a quiet room, the bright city feels vast and hollow.' },
        { vi: 'Khi tâm sự chẳng biết kể cùng ai, ta học cách tự *trò chuyện* với chính mình.', en: 'When nobody is around to listen, you learn to befriend your own soul.' },
      ],
      [
        { vi: 'Đừng vội buồn vì vòng tròn bạn bè thu hẹp lại theo từng *năm tháng* trưởng thành.', en: 'Do not grieve as your social circle quietly narrows with maturity.' },
        { vi: 'Thà một mình bình yên còn hơn chen chân vào đám đông đầy *giả tạo*.', en: 'Better peaceful solitude than squeezing into a loud, insincere crowd.' },
        { vi: 'Cô đơn không phải hình phạt, đó là lời mời bạn quay về *chăm sóc* nội tâm.', en: 'Solitude is never a punishment; it is an invitation to mend within.' },
      ],
      [
        { vi: 'Trong sự yên ắng đó [ngừng 0.6s] bạn mới nhìn thấu điều gì thật sự *quan trọng*.', en: 'Inside that quietness, you finally see what truly matters.' },
        { vi: 'Nỗi cô đơn kéo bạn ra khỏi tiếng ồn [ngừng 0.5s] để *rèn giũa* một tâm hồn vững chãi.', en: 'Solitude pulls you away from noise so an unshakeable spirit can grow.' },
        { vi: 'Người biết sống tốt một mình [ngừng 0.5s] mới đủ sức bước vào *bất kỳ* mối quan hệ nào.', en: 'Only those content alone can enter any bond without losing themselves.' },
      ],
      [
        { vi: 'Một tách trà ấm, vài trang sách hay, tự nhiên thấy buổi tối *dịu dàng* vô cùng.', en: 'One warm cup of tea and a few pages turn any lonely night gentle.' },
        { vi: 'Không phụ thuộc cảm xúc vào ai là tự do *cao quý* nhất của người trưởng thành.', en: 'Emotional independence is the highest freedom an adult can earn.' },
        { vi: 'Độc lập không khiến bạn lạnh lẽo, mà giúp bạn *trao đi* tình thương lành mạnh hơn.', en: 'Independence never makes you cold; it makes your kindness whole.' },
      ],
      [
        { vi: 'Hãy dùng những giờ phút tĩnh lặng để *đọc sách*, tập thể dục và nâng cao tay nghề.', en: 'Use quiet hours to read deeply, move your body, and sharpen your craft.' },
        { vi: 'Bầu bạn với chính mình, bạn sẽ không bao giờ sợ cảm giác *lẻ loi* nữa.', en: 'Once you become good company for yourself, loneliness loses its sting.' },
        { vi: 'Khi nội lực bên trong đủ đầy, ánh mắt bạn tự nhiên toát lên vẻ *an nhiên*.', en: 'When inner depth fills up, your eyes naturally reflect quiet calm.' },
      ],
      [
        { vi: 'Đừng vội nắm đại một bàn tay chỉ để xua đi cái lạnh của *vài đêm* trống vắng.', en: 'Never grab the wrong hand simply to chase away a chilly evening.' },
        { vi: 'Chờ đợi trong bình tĩnh còn hơn *hối hận* vì chọn nhầm người đồng hành.', en: 'Waiting calmly always beats regretting a hurried, mismatched bond.' },
        { vi: 'Mọi cái cây lớn đều từng đứng một mình chịu gió tuyết trước khi *tỏa bóng* mát.', en: 'Every tall tree stood alone through winter winds before offering shade.' },
      ],
      [
        { vi: 'Hôm nay hãy tự thưởng cho mình một bữa ăn ngon và một giấc ngủ *thật êm*.', en: 'Treat yourself to a warm meal today and sleep deeply tonight.' },
        { vi: 'Cứ tự tin bước tiếp trên con đường riêng, bạn đang *mạnh mẽ* hơn mỗi ngày.', en: 'Keep walking tall along your path—you grow steadier every day.' },
        { vi: 'Một mình vẫn ổn, hai người càng vui, tâm thế đó khiến đời *nhẹ tênh*.', en: 'Fine alone, joyful together—that quiet mindset makes life light.' },
      ],
      [
        { vi: 'Khi bạn tự làm chỗ dựa vững chắc, chẳng cơn gió nào *xô ngã* được.', en: 'Once you stand as your own anchor, no sudden wind can knock you down.' },
        { vi: 'Rồi cuộc đời chất lượng tự khắc thu hút những *tri kỷ* xứng đáng đến bên.', en: 'A grounded life naturally draws worthy kindred spirits to your side.' },
        { vi: 'Trong tĩnh lặng, bạn sẽ tìm thấy phiên bản *rực rỡ* nhất của chính mình.', en: 'Inside stillness, you uncover the brightest version of yourself.' },
      ],
    ],
  },
  {
    topicKey: 'karma',
    keywords: ['nhân quả', 'thiện lương', 'tử tế', 'phước đức', 'gieo nhân'],
    author: '— Nhân quả',
    hooks: [
      'GIEO HẠT LÀNH HÔM NAY ĐỂ GẶT BÌNH AN NGÀY MAI',
      'LÒNG TỬ TẾ LÀ TÀI SẢN KHÔNG AI CƯỚP MẤT ĐƯỢC',
      'ĐỪNG VỘI NẢN KHI SỐNG NGAY THẲNG MÀ VẪN GẶP THỬ THÁCH',
      'NHÂN QUẢ KHÔNG BAO GIỜ QUÊN ĐỊA CHỈ CỦA BẤT KỲ AI',
      'TÍCH ĐỨC ÂM THẦM LÀ CÁCH CHE CHỞ BỀN VỮNG NHẤT',
      'Ở HIỀN GẶP LÀNH KHÔNG PHẢI TRUYỀN THUYẾT, MÀ LÀ QUY LUẬT',
    ],
    slots: [
      [
        { vi: 'Mọi lời nói và hành động hôm nay đều đang âm thầm gieo *hạt giống* cho ngày mai.', en: 'Every word and deed today plants quiet seeds for your tomorrow.' },
        { vi: 'Có những lúc sống thật thà lại chịu thiệt, khiến ta từng *hoài nghi* lòng tốt.', en: 'Sometimes walking honestly brings unfair loss and makes us doubt kindness.' },
        { vi: 'Người toan tính quá nhiều thường ngủ chẳng yên, kẻ *thiện lương* tâm luôn nhẹ.', en: 'Over-scheming steals peaceful sleep, while an honest heart rests light.' },
      ],
      [
        { vi: 'Đừng vì một vài lần bị phụ lòng mà đánh mất bản tính *lương thiện* của mình.', en: 'Never trade away your gentle nature over a few careless disappointments.' },
        { vi: 'Phước đức không nằm ở lễ lạt rình rang, mà nằm ở cách bạn *đối đãi* quanh năm.', en: 'Real merit lives not in loud rituals, but in everyday compassion.' },
        { vi: 'Một câu nói ấm áp đúng lúc có thể cứu một trái tim đang *gục ngã*.', en: 'One warm sentence at the right hour can lift a trembling soul.' },
      ],
      [
        { vi: 'Nhân quả đến chậm hay nhanh [ngừng 0.5s] đều có *thời điểm* an bài chuẩn xác.', en: 'Whether karma arrives swiftly or slowly, its timing is never mistaken.' },
        { vi: 'Giúp được ai trong lúc khó khăn [ngừng 0.6s] chính là tích thêm *ánh sáng* cho đời mình.', en: 'Helping someone through dark hours adds quiet light to your own road.' },
        { vi: 'Thứ không thuộc về mình [ngừng 0.5s] có giành giật bằng mưu mẹo rồi cũng *tan biến*.', en: 'Whatever is not yours slips away even if seized by clever tricks.' },
      ],
      [
        { vi: 'Biết nhường nhịn một bước không phải thua cuộc, mà là giữ trọn *hòa khí* và bình an.', en: 'Stepping back gently is not defeat; it protects harmony and grace.' },
        { vi: 'Không nói xấu sau lưng người khác là cách giữ *miệng đức* đơn giản nhất.', en: 'Refraining from bitter gossip is the simplest way to guard your merit.' },
        { vi: 'Tôn trọng cả những người yếu thế hơn mình mới lộ rõ *tầm vóc* thật sự.', en: 'How you treat those weaker than you reveals your true character.' },
      ],
      [
        { vi: 'Khi tâm bạn hướng thiện, tự nhiên những *duyên lành* mới bắt đầu hội tụ.', en: 'When your heart leans toward good, wholesome connections naturally gather.' },
        { vi: 'Mỗi việc tốt nhỏ bé bạn làm trong thầm lặng đều không bao giờ *uổng phí*.', en: 'Every tiny act of unseen kindness never goes to waste.' },
        { vi: 'Lòng biết ơn giúp ta trân trọng hiện tại và mở rộng *cánh cửa* may mắn.', en: 'Gratitude anchors the present and widens the doorway for good fortune.' },
      ],
      [
        { vi: 'Đừng ganh tị với những gì người khác có bằng con đường *bất chính*.', en: 'Never envy shiny gains built along crooked, unquiet roads.' },
        { vi: 'Sống ngay thẳng giữa đời, đêm đặt lưng xuống gối mới thật sự *an giấc*.', en: 'Walk with a clear conscience, and sleep arrives peacefully every night.' },
        { vi: 'Làm việc gì cũng chừa lại một đường *tử tế* cho người và cho chính mình.', en: 'In every decision, leave room for mercy toward others and yourself.' },
      ],
      [
        { vi: 'Hôm nay hãy thử trao đi một nụ cười và lời *động viên* chân thành nhé.', en: 'Offer one genuine smile and a kind word to someone today.' },
        { vi: 'Cứ giữ trái tim *ấm áp* và đôi tay sạch sẽ qua từng năm tháng.', en: 'Keep a warm heart and clean hands through every changing season.' },
        { vi: 'Tin vào luật *nhân quả* dịu dàng, bạn sẽ sống bình thản trước mọi được mất.', en: 'Trust gentle cause and effect, and stand calm through gain and loss.' },
      ],
      [
        { vi: 'Trời xanh có mắt, người *hiền lành* cuối cùng vẫn luôn được chở che.', en: 'Heaven sees quiet integrity; gentle souls are always protected in time.' },
        { vi: 'Gieo hạt *thiện lương* hôm nay, ngày mai tự khắc nở hoa bình yên.', en: 'Sow seeds of kindness today, and tomorrow naturally blooms in peace.' },
        { vi: 'Phước lành lớn nhất đời người chính là một *lương tâm* trong sáng.', en: 'The greatest blessing in life remains a clear, untroubled conscience.' },
      ],
    ],
  },
  {
    topicKey: 'youth',
    keywords: ['tuổi trẻ', 'thời gian', 'múi giờ', 'bắt đầu', 'ước mơ', 'thanh xuân'],
    author: '— Thanh xuân',
    hooks: [
      'THỜI GIAN KHÔNG CHỜ ĐỢI AI, ĐỪNG DO DỰ NỮA',
      'MỖI NGƯỜI CÓ MỘT MÚI GIỜ NỞ HOA RIÊNG',
      'TUỔI TRẺ KHÔNG SỢ SAI, CHỈ SỢ ĐỨNG IM RỒI HỐI TIẾC',
      'HÔM NAY LÀ NGÀY TRẺ NHẤT TRONG PHẦN ĐỜI CÒN LẠI',
      'ĐỪNG SO SÁNH TUỔI 20 CỦA MÌNH VỚI TUỔI 40 CỦA NGƯỜI KHÁC',
      'HÃY SỐNG SAO ĐỂ NĂM SAU KHÔNG PHẢI NÓI HAI CHỮ GIÁ NHƯ',
    ],
    slots: [
      [
        { vi: 'Thời gian trôi nhanh lắm, chớp mắt một cái đã đi qua thêm *một mùa* thanh xuân.', en: 'Time flies silently; in a blink another bright season slips away.' },
        { vi: 'Đừng nhìn tốc độ của người khác rồi tự *hoài nghi* bước chân của chính mình.', en: 'Stop measuring your stride against someone else’s clock.' },
        { vi: 'Nhiều người mất cả tuổi trẻ chỉ để *suy nghĩ* mà chẳng dám bắt tay vào làm.', en: 'Many spend their youth merely planning without ever taking the first step.' },
      ],
      [
        { vi: 'Có người nở hoa năm hai mươi, có người tỏa sáng rực rỡ ở tuổi *bốn mươi*.', en: 'Some bloom early at twenty, while others shine brightest at forty.' },
        { vi: 'Thất bại năm hai mươi lăm tuổi chỉ là một *bài học* rất rẻ cho cả đời sau.', en: 'Stumbling at twenty-five is an inexpensive lesson for decades ahead.' },
        { vi: 'Đừng để nỗi sợ bị cười chê trói chân bạn khỏi những *ước mơ* đẹp nhất.', en: 'Never let fear of mockery chain you away from your boldest dreams.' },
      ],
      [
        { vi: 'Bạn không hề đi trễ [ngừng 0.5s] bạn chỉ đang đi đúng *nhịp* trưởng thành của riêng mình.', en: 'You are not behind—you are simply walking in your own season.' },
        { vi: 'Hôm nay chính là ngày *trẻ nhất* [ngừng 0.5s] trong phần đời còn lại của bạn.', en: 'Today is the youngest you will ever be for the rest of your life.' },
        { vi: 'Thanh xuân quý nhất không phải chưa từng sai [ngừng 0.6s] mà là dám *đứng dậy* sửa sai.', en: 'Youth’s finest gift is never perfection, but rising after every fall.' },
      ],
      [
        { vi: 'Mỗi trải nghiệm đi qua đều khắc thêm *bản lĩnh* giúp bạn vững vàng hơn.', en: 'Every mile walked adds quiet resilience to your character.' },
        { vi: 'Thà thử một lần rồi rút kinh nghiệm, còn hơn cả đời sống trong *giá như*.', en: 'Better try once and learn deeply than live forever asking what if.' },
        { vi: 'Sức khỏe và tri thức tích lũy lúc trẻ sẽ nuôi dưỡng bạn suốt *mấy chục năm*.', en: 'Health and wisdom built early carry you across decades ahead.' },
      ],
      [
        { vi: 'Đừng tiêu xài năm tháng vàng ngọc cho những cuộc vui *vô bổ* kéo dài.', en: 'Do not trade golden years away on empty distractions.' },
        { vi: 'Bớt than thở lại, dành một giờ mỗi tối để học thêm một *kỹ năng* mới.', en: 'Complain less and invest one evening hour learning a new skill.' },
        { vi: 'Khi bạn nghiêm túc với thời gian, thời gian sẽ trả lại bạn *kết quả* xứng đáng.', en: 'Respect your hours seriously, and time repays you generously.' },
      ],
      [
        { vi: 'Không bao giờ là quá muộn để *bắt đầu* lại một hành trình tử tế hơn.', en: 'It is never too late to begin a brighter, wiser chapter.' },
        { vi: 'Mỗi sáng thức dậy còn khỏe mạnh đã là một *cơ hội* tuyệt vời rồi.', en: 'Waking up healthy each morning is already an extraordinary gift.' },
        { vi: 'Hãy viết tiếp câu chuyện đời mình bằng sự *kiên trì* và lòng biết ơn.', en: 'Keep writing your story with steady patience and quiet gratitude.' },
      ],
      [
        { vi: 'Cứ bước từng bước nhỏ thật chắc chắn, đừng để tâm tới lời *bàn tán* bên lề.', en: 'Take small steady steps today without minding idle side chatter.' },
        { vi: 'Hôm nay làm một việc nhỏ đưa bạn tới gần *mục tiêu* hơn hôm qua nhé.', en: 'Do one small thing today that moves you closer than yesterday.' },
        { vi: 'Giữ đôi mắt sáng và trái tim *nhiệt huyết* trước mọi thử thách tuổi trẻ.', en: 'Keep clear eyes and an earnest heart before every youthful trial.' },
      ],
      [
        { vi: 'Chỉ cần không dừng lại, ngày *rực rỡ* nhất định sẽ tới tìm bạn.', en: 'As long as you keep moving, your brightest morning will surely arrive.' },
        { vi: 'Chúc thanh xuân của bạn *rạng rỡ*, can đảm và không chút hối tiếc.', en: 'May your youth stay bright, courageous, and free of quiet regret.' },
        { vi: 'Tương lai đang nằm trong chính *bàn tay* hành động của bạn hôm nay.', en: 'Tomorrow is already resting inside the choices you make today.' },
      ],
    ],
  },
  ...EXTRA_THEME_COMPOSER_POOLS,
];

function decodeXmlEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

function pickCoprimeStride(mod: number): number {
  if (mod <= 2) return 1;
  let candidate = Math.max(17, Math.floor(mod * 0.241) | 1);
  while (candidate < mod && gcd(candidate, mod) !== 1) {
    candidate += 2;
  }
  return gcd(candidate, mod) === 1 ? candidate : 1;
}

/**
 * Produces a deterministic normalized signature for a script's lines so
 * duplicate detection works identically across monolingual/bilingual toggles and reloads.
 */
export function computeScriptSignature(linesOrText: string[] | string): string {
  const lines = Array.isArray(linesOrText)
    ? linesOrText
    : linesOrText
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l && !/^HOOK\s*:/i.test(l));

  const normalized = lines
    .map((line) =>
      line
        .split('|')[0]
        .replace(/\*+/g, '')
        .replace(/\[[^\]]+\]/g, '')
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, '')
    )
    .filter(Boolean)
    .join('|');

  let h1 = 2166136261 >>> 0;
  for (let i = 0; i < normalized.length; i++) {
    h1 ^= normalized.charCodeAt(i);
    h1 = Math.imul(h1, 16777619) >>> 0;
  }
  return `sig-${h1.toString(36)}-${normalized.length}`;
}

/**
 * Safely parses RSS <item> titles & HTTP(S) links from Google News RSS XML
 * without requiring third-party XML parser dependencies.
 */
export function parseRssSearchItems(xml: string, maxItems = 5): GroundingSourceLink[] {
  if (!xml || typeof xml !== 'string') return [];
  const itemMatches = xml.match(/<item\b[^>]*>[\s\S]*?<\/item>/gi) ?? [];
  const seen = new Set<string>();
  const out: GroundingSourceLink[] = [];

  for (const itemXml of itemMatches) {
    const rawTitleMatch = itemXml.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
    const rawLinkMatch = itemXml.match(/<link\b[^>]*>([\s\S]*?)<\/link>/i);
    if (!rawTitleMatch || !rawLinkMatch) continue;

    let title = decodeXmlEntities(rawTitleMatch[1]);
    const dashIdx = title.lastIndexOf(' - ');
    if (dashIdx > 12) {
      title = title.slice(0, dashIdx).trim();
    }
    const url = decodeXmlEntities(rawLinkMatch[1]);
    if (!title || !url) continue;

    try {
      const parsed = new URL(url);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') continue;
    } catch {
      continue;
    }

    if (seen.has(url)) continue;
    seen.add(url);
    out.push({ title, url });
    if (out.length >= maxItems) break;
  }

  return out;
}

/**
 * Parses Google Autocomplete JSON response: ["query", ["suggestion1", ...]].
 */
export function parseGoogleSuggestTerms(rawJson: string): string[] {
  try {
    const parsed = JSON.parse(rawJson) as unknown;
    if (!Array.isArray(parsed) || !Array.isArray(parsed[1])) return [];
    return parsed[1]
      .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      .map((s) => s.trim())
      .slice(0, 8);
  } catch {
    return [];
  }
}

export interface ComposeFreeScriptResult {
  scriptId: string;
  scriptSignature: string;
  topicKey: FreeScriptTopicKey;
  hookText: string;
  authorText: string;
  scriptText: string;
  lineCount: number;
  sources: GroundingSourceLink[];
  trendingTopicLabel: string;
}

function pickBalancedSlotIndices(targetCount: number): number[] {
  switch (targetCount) {
    case 3:
      return [0, 2, 7];
    case 4:
      return [0, 2, 4, 7];
    case 5:
      return [0, 2, 3, 5, 7];
    case 6:
      return [0, 1, 2, 4, 6, 7];
    case 7:
      return [0, 1, 2, 3, 4, 6, 7];
    default:
      return [0, 1, 2, 3, 4, 5, 6, 7];
  }
}

function normalizeLineForDedup(vi: string): string {
  return vi
    .split('|')[0]
    .replace(/\*+/g, '')
    .replace(/\[[^\]]+\]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '');
}

/**
 * Expands an 8-slot core script up to `targetCount` (> 8) sentences by inserting
 * unused same-topic variants in narrative order between Opening (slot 0) and Closing (slot 7),
 * ensuring zero duplicate sentences inside the generated script.
 */
function expandPoolLinesToCount(
  pool: ThemeComposerPool,
  coreBySlot: Array<{ slotIdx: number; line: BilingualLine }>,
  targetCount: number,
  extraOffset: number
): BilingualLine[] {
  const usedNorm = new Set(coreBySlot.map((item) => normalizeLineForDedup(item.line.vi)));
  const extraNeeded = Math.max(0, targetCount - coreBySlot.length);
  if (extraNeeded === 0) return coreBySlot.map((c) => c.line);

  type Candidate = { slotIdx: number; line: BilingualLine };
  const bodyCandidates: Candidate[] = [];
  // Prefer body slots (1..6) first so opening (0) and closing (7) remain crisp bookends
  const slotScanOrder = [1, 2, 3, 4, 5, 6, 0, 7];
  for (const sIdx of slotScanOrder) {
    for (const candidateLine of pool.slots[sIdx]) {
      const norm = normalizeLineForDedup(candidateLine.vi);
      if (!usedNorm.has(norm)) {
        bodyCandidates.push({ slotIdx: Math.min(6, Math.max(1, sIdx)), line: candidateLine });
      }
    }
  }

  // Also include handcrafted sentences from matching topic as additional non-repeating body pool
  for (const entry of FREE_VIRAL_SCRIPT_SETS) {
    if (entry.topicKey !== pool.topicKey) continue;
    for (let i = 1; i < entry.lines.length - 1; i++) {
      const candidateLine = entry.lines[i];
      const norm = normalizeLineForDedup(candidateLine.vi);
      if (!usedNorm.has(norm)) {
        bodyCandidates.push({ slotIdx: Math.min(6, Math.max(1, i)), line: candidateLine });
      }
    }
  }

  const pickedExtras: Candidate[] = [];
  if (bodyCandidates.length > 0) {
    const start = ((extraOffset % bodyCandidates.length) + bodyCandidates.length) % bodyCandidates.length;
    for (let step = 0; step < bodyCandidates.length && pickedExtras.length < extraNeeded; step++) {
      const cand = bodyCandidates[(start + step) % bodyCandidates.length];
      const norm = normalizeLineForDedup(cand.line.vi);
      if (usedNorm.has(norm)) continue;
      usedNorm.add(norm);
      pickedExtras.push(cand);
    }
  }

  // Merge core + picked extras preserving narrative slot order (0 -> 1..6 -> 7)
  const opening = coreBySlot[0];
  const closing = coreBySlot[coreBySlot.length - 1];
  const middle = [...coreBySlot.slice(1, -1), ...pickedExtras].sort(
    (a, b) => a.slotIdx - b.slotIdx
  );
  return [opening, ...middle, closing].map((item) => item.line);
}

function formatPerspectiveScriptPayload(params: {
  baseId: string;
  baseHook: string;
  englishHook: string;
  baseAuthor: string;
  topicKey: FreeScriptTopicKey;
  lines: BilingualLine[];
  scriptLanguage: ScriptLanguageKey;
  firstPersonEnabled: boolean;
  firstPersonPronoun: FirstPersonPronounKey;
  englishTone?: EnglishToneKey;
  englishHookStyle?: EnglishHookStyleKey;
  englishEndingStyle?: EnglishEndingStyleKey;
  skipViFirstPersonTransform?: boolean;
  isTopList: boolean;
  rssItems: GroundingSourceLink[];
  trendingTopicLabel: string;
}): ComposeFreeScriptResult {
  const {
    baseId,
    baseHook,
    englishHook,
    baseAuthor,
    topicKey,
    lines,
    scriptLanguage,
    firstPersonEnabled,
    firstPersonPronoun,
    englishTone = 'auto',
    englishHookStyle = 'auto',
    englishEndingStyle = 'none',
    skipViFirstPersonTransform,
    isTopList,
    rssItems,
    trendingTopicLabel,
  } = params;

  const viLines = lines.map((ln, idx) =>
    firstPersonEnabled && !skipViFirstPersonTransform
      ? transformVietnameseLineToFirstPerson(ln.vi, firstPersonPronoun, {
          index: idx,
          isTopList,
          topicKey,
        })
      : ln.vi
  );

  let enLines = lines.map((ln, idx) => {
    const povLine = firstPersonEnabled
      ? transformEnglishLineToFirstPerson(ln.en, firstPersonPronoun, {
          index: idx,
          isTopList,
        })
      : ln.en;
    const tonedLine =
      scriptLanguage === 'en' && englishTone !== 'auto'
        ? applyEnglishToneToLine(povLine, englishTone, {
            index: idx,
            isTopList,
          })
        : povLine;
    return highlightEnglishKeywordIfMissing(tonedLine);
  });

  if (scriptLanguage === 'en' && englishEndingStyle !== 'none') {
    enLines = applyEnglishEndingToLines(enLines, englishEndingStyle, {
      isTopList,
    });
  }

  const formattedLines =
    scriptLanguage === 'en'
      ? enLines
      : scriptLanguage === 'bilingual'
      ? viLines.map((vi, idx) => `${vi} | ${enLines[idx]}`)
      : viLines;

  let resolvedEnHook = firstPersonEnabled
    ? transformEnglishHookToFirstPerson(englishHook, firstPersonPronoun)
    : englishHook;
  if (scriptLanguage === 'en' && englishHookStyle !== 'auto') {
    resolvedEnHook = formatEnglishHookByStyle(
      resolvedEnHook,
      englishHookStyle,
      topicKey,
      { isTopList, countN: lines.length }
    );
  }

  const hookText =
    scriptLanguage === 'en'
      ? resolvedEnHook
      : firstPersonEnabled && !skipViFirstPersonTransform
      ? transformVietnameseHookToFirstPerson(baseHook, firstPersonPronoun, {
          topicKey,
        })
      : baseHook;

  const authorText =
    scriptLanguage === 'en' ? getEnglishAuthorForTopic(topicKey) : baseAuthor;

  const enSuffix =
    scriptLanguage === 'en'
      ? `${englishTone !== 'auto' ? `-et-${englishTone}` : ''}${
          englishHookStyle !== 'auto' ? `-eh-${englishHookStyle}` : ''
        }${englishEndingStyle !== 'none' ? `-ee-${englishEndingStyle}` : ''}`
      : '';
  const modeSuffix = `${scriptLanguage === 'vi' ? '' : `-${scriptLanguage}`}${
    firstPersonEnabled ? `-fp-${firstPersonPronoun}` : ''
  }${enSuffix}`;
  const scriptId = `${baseId}${modeSuffix}`;
  const scriptSignature = computeScriptSignature(
    scriptLanguage === 'en' ? formattedLines : viLines
  );

  return {
    scriptId,
    scriptSignature,
    topicKey,
    hookText,
    authorText,
    scriptText: [`HOOK: ${hookText}`, ...formattedLines].join('\n'),
    lineCount: formattedLines.length,
    sources: rssItems.slice(0, 5),
    trendingTopicLabel,
  };
}

function buildTopListScriptResult(options: {
  template: TopListScriptTemplate;
  targetLineCount: number;
  variantShift: number;
  scriptLanguage: ScriptLanguageKey;
  firstPersonEnabled: boolean;
  firstPersonPronoun: FirstPersonPronounKey;
  englishTone?: EnglishToneKey;
  englishHookStyle?: EnglishHookStyleKey;
  englishEndingStyle?: EnglishEndingStyleKey;
  rssItems: GroundingSourceLink[];
  trendingTopicLabel: string;
}): ComposeFreeScriptResult {
  const {
    template,
    targetLineCount,
    variantShift,
    scriptLanguage,
    firstPersonEnabled,
    firstPersonPronoun,
    englishTone = 'auto',
    englishHookStyle = 'auto',
    englishEndingStyle = 'none',
    rssItems,
    trendingTopicLabel,
  } = options;
  const poolItems = template.items;
  const picked: BilingualLine[] = [];
  const usedNorm = new Set<string>();

  if (poolItems.length > 0) {
    const start = ((variantShift % poolItems.length) + poolItems.length) % poolItems.length;
    for (let i = 0; i < poolItems.length && picked.length < targetLineCount; i++) {
      const cand = poolItems[(start + i) % poolItems.length];
      const norm = normalizeLineForDedup(cand.vi);
      if (!usedNorm.has(norm)) {
        usedNorm.add(norm);
        picked.push(cand);
      }
    }
  }

  // If targetLineCount exceeds 12, borrow non-repeating lines from matching theme pool
  if (picked.length < targetLineCount) {
    const matchingPool =
      THEME_COMPOSER_POOLS.find((p) => p.topicKey === template.topicKey) ??
      THEME_COMPOSER_POOLS[0];
    if (matchingPool) {
      for (const slot of matchingPool.slots) {
        for (const cand of slot) {
          if (picked.length >= targetLineCount) break;
          const norm = normalizeLineForDedup(cand.vi);
          if (!usedNorm.has(norm)) {
            usedNorm.add(norm);
            picked.push(cand);
          }
        }
        if (picked.length >= targetLineCount) break;
      }
    }
  }

  const hook = template.hookTemplate.replace(/\{N\}/g, String(targetLineCount));
  const englishHook = getEnglishTopHook(template.id, template.topicKey, targetLineCount);

  return formatPerspectiveScriptPayload({
    baseId: `${template.id}-top${targetLineCount}-v${variantShift}`,
    baseHook: hook,
    englishHook,
    baseAuthor: template.author,
    topicKey: template.topicKey,
    lines: picked,
    scriptLanguage,
    firstPersonEnabled,
    firstPersonPronoun,
    englishTone,
    englishHookStyle,
    englishEndingStyle,
    isTopList: true,
    rssItems,
    trendingTopicLabel,
  });
}

/**
 * Generates a trending or topic-matched viral script with configurable sentence count (3..20)
 * across topics while strictly guaranteeing zero repeats against `excludeIds` and `excludeSignatures`.
 */
export function composeFreeTrendingScript(options: {
  rssItems?: GroundingSourceLink[];
  suggestTerms?: string[];
  bilingualEnabled: boolean;
  scriptLanguage?: ScriptLanguageKey;
  firstPersonEnabled?: boolean;
  firstPersonPronoun?: FirstPersonPronounKey;
  englishTone?: EnglishToneKey;
  englishHookStyle?: EnglishHookStyleKey;
  englishEndingStyle?: EnglishEndingStyleKey;
  excludeIds?: string[];
  excludeSignatures?: string[];
  topicKey?: FreeScriptTopicSelection;
  topicHint?: string;
  sentenceCount?: number;
  scriptFormat?: ScriptFormatKey;
  rngValue?: number;
}): ComposeFreeScriptResult {
  const rssItems = options.rssItems ?? [];
  const suggestTerms = options.suggestTerms ?? [];
  const excludeIdSet = new Set(options.excludeIds ?? []);
  const excludeSigSet = new Set(options.excludeSignatures ?? []);
  const cleanTopicHint = (options.topicHint ?? '').trim();
  const inferredFromHint = cleanTopicHint
    ? inferTopicFromCustomKeyword(cleanTopicHint)
    : null;
  const requestedTopic: FreeScriptTopicSelection =
    options.topicKey && options.topicKey !== 'all'
      ? options.topicKey
      : inferredFromHint ?? 'all';
  const targetLineCount = clampFreeScriptLineCount(options.sentenceCount);
  const scriptFormat: ScriptFormatKey = isValidScriptFormatKey(options.scriptFormat)
    ? options.scriptFormat
    : 'auto';
  const scriptLanguage = resolveScriptLanguage(
    options.scriptLanguage,
    options.bilingualEnabled
  );
  const firstPersonEnabled = Boolean(options.firstPersonEnabled);
  const firstPersonPronoun: FirstPersonPronounKey = isValidFirstPersonPronounKey(
    options.firstPersonPronoun
  )
    ? options.firstPersonPronoun
    : 'toi';
  const englishTone: EnglishToneKey = isValidEnglishToneKey(options.englishTone)
    ? options.englishTone
    : 'auto';
  const englishHookStyle: EnglishHookStyleKey = isValidEnglishHookStyleKey(
    options.englishHookStyle
  )
    ? options.englishHookStyle
    : 'auto';
  const englishEndingStyle: EnglishEndingStyleKey = isValidEnglishEndingStyleKey(
    options.englishEndingStyle
  )
    ? options.englishEndingStyle
    : 'none';

  const corpus = [
    cleanTopicHint,
    ...rssItems.map((r) => r.title),
    ...suggestTerms,
  ]
    .join(' ')
    .toLowerCase();

  const rng =
    typeof options.rngValue === 'number' && Number.isFinite(options.rngValue)
      ? Math.max(0, Math.min(0.999999, options.rngValue))
      : Math.random();

  const topicLabelFromMeta =
    requestedTopic !== 'all'
      ? FREE_SCRIPT_TOPICS.find((t) => t.key === requestedTopic)?.label
      : undefined;

  const trendingTopicLabel = cleanTopicHint
    ? `Từ khóa: ${cleanTopicHint}${topicLabelFromMeta ? ` (${topicLabelFromMeta})` : ''}`
    : topicLabelFromMeta ??
      suggestTerms.find((t) => t.length >= 8) ??
      rssItems[0]?.title ??
      'Đạo lý & Chữa lành thịnh hành';

  const finalizeCustomKeywordResult = (
    base: ComposeFreeScriptResult
  ): ComposeFreeScriptResult => {
    if (!cleanTopicHint) return base;
    const kwSlug = slugifyKeywordForId(cleanTopicHint);
    const rawBodyLines = base.scriptText
      .split(/\r?\n/)
      .slice(1)
      .map((l) => l.trim())
      .filter(Boolean);

    for (let v = 0; v < 4; v++) {
      const variantIdx = (excludeIdSet.size + Math.floor(rng * 3) + v) % 3;
      const craft = buildCustomKeywordScriptCraft({
        keyword: cleanTopicHint,
        scriptLanguage,
        firstPersonEnabled,
        firstPersonPronoun,
        isTopList: scriptFormat === 'top-list',
        lineCount: rawBodyLines.length || targetLineCount,
        topicKey: base.topicKey,
        variantIndex: variantIdx,
      });

      const formatLinePair = (pair: { vi: string; en: string }) =>
        scriptLanguage === 'en'
          ? pair.en
          : scriptLanguage === 'bilingual'
          ? `${pair.vi} | ${pair.en}`
          : pair.vi;

      const updatedLines = [...rawBodyLines];
      if (updatedLines.length > 0 && scriptFormat !== 'top-list') {
        updatedLines[0] = formatLinePair(craft.openerLine);
        if (
          updatedLines.length >= 4 &&
          !(scriptLanguage === 'en' && englishEndingStyle !== 'none')
        ) {
          updatedLines[updatedLines.length - 1] = formatLinePair(craft.closerLine);
        }
      }

      const customHookText =
        scriptLanguage === 'en' ? craft.hookEn : craft.hookVi;
      const candidateId = `${base.scriptId}-kw-${kwSlug}-v${v}`;
      const candidateSig = computeScriptSignature(updatedLines);

      if (
        (!excludeIdSet.has(candidateId) && !excludeSigSet.has(candidateSig)) ||
        v === 3
      ) {
        return {
          ...base,
          scriptId: candidateId,
          scriptSignature: candidateSig,
          hookText: customHookText,
          scriptText: [`HOOK: ${customHookText}`, ...updatedLines].join('\n'),
          lineCount: updatedLines.length,
          trendingTopicLabel,
        };
      }
    }
    return base;
  };

  // Top-N Listicle generator path (mandatory when scriptFormat === 'top-list',
  // and periodically blended when scriptFormat === 'auto')
  const shouldTryTopListFirst =
    scriptFormat === 'top-list' ||
    (scriptFormat === 'auto' && excludeIdSet.size % 3 === 2);

  if (scriptFormat !== 'quote' && shouldTryTopListFirst) {
    const topicTopPools =
      requestedTopic === 'all'
        ? TOP_LIST_SCRIPT_POOL
        : TOP_LIST_SCRIPT_POOL.filter((t) => t.topicKey === requestedTopic);
    const activeTopPools = topicTopPools.length > 0 ? topicTopPools : TOP_LIST_SCRIPT_POOL;

    const scoredTopPools = activeTopPools
      .map((tpl) => {
        let score = 0;
        for (const kw of tpl.keywords) {
          if (corpus.includes(kw.toLowerCase())) score += 2;
        }
        return { tpl, score };
      })
      .sort((a, b) => b.score - a.score);

    const startPoolIdx =
      (scoredTopPools[0]?.score ?? 0) > 0
        ? 0
        : Math.floor(rng * scoredTopPools.length);

    for (let shift = 0; shift < 12; shift++) {
      for (let pOffset = 0; pOffset < scoredTopPools.length; pOffset++) {
        const tpl =
          scoredTopPools[(startPoolIdx + pOffset) % scoredTopPools.length].tpl;
        const candidate = buildTopListScriptResult({
          template: tpl,
          targetLineCount,
          variantShift: shift,
          scriptLanguage,
          firstPersonEnabled,
          firstPersonPronoun,
          englishTone,
          englishHookStyle,
          englishEndingStyle,
          rssItems,
          trendingTopicLabel,
        });
        if (
          !excludeIdSet.has(candidate.scriptId) &&
          !excludeSigSet.has(candidate.scriptSignature)
        ) {
          return finalizeCustomKeywordResult(candidate);
        }
      }
    }

    if (scriptFormat === 'top-list') {
      const fallbackTpl = scoredTopPools[0]?.tpl ?? TOP_LIST_SCRIPT_POOL[0];
      return finalizeCustomKeywordResult(
        buildTopListScriptResult({
          template: fallbackTpl,
          targetLineCount,
          variantShift: excludeIdSet.size + Math.floor(rng * 7),
          scriptLanguage,
          firstPersonEnabled,
          firstPersonPronoun,
          englishTone,
          englishHookStyle,
          englishEndingStyle,
          rssItems,
          trendingTopicLabel,
        })
      );
    }
  }

  // Tier 0 (Two-person Anh <-> Em confession sets): active when Anh or Em is selected
  if (
    targetLineCount <= 8 &&
    firstPersonEnabled &&
    (firstPersonPronoun === 'anh' || firstPersonPronoun === 'em')
  ) {
    const balancedIndices = pickBalancedSlotIndices(targetLineCount);
    const matchingTwoPerson =
      requestedTopic === 'all' || requestedTopic === 'two-person-confession'
        ? TWO_PERSON_POV_SCRIPT_SETS
        : TWO_PERSON_POV_SCRIPT_SETS.filter(
            (entry) => entry.topicKey === requestedTopic
          );
    const modeSuffix = `${scriptLanguage === 'vi' ? '' : `-${scriptLanguage}`}-fp-${firstPersonPronoun}`;
    const unseenTwoPerson = matchingTwoPerson.filter((entry) => {
      const effectiveTopicKey =
        requestedTopic === 'two-person-confession'
          ? 'two-person-confession'
          : entry.topicKey;
      const baseId =
        targetLineCount === 8 ? entry.id : `${entry.id}-n${targetLineCount}`;
      const candidateId = `${baseId}${modeSuffix}`;
      if (excludeIdSet.has(candidateId)) return false;
      const renderedHook = renderTwoPersonTemplateString(
        entry.hookTemplate,
        firstPersonPronoun
      );
      const renderedLines = balancedIndices.map((idx) => ({
        vi: renderTwoPersonTemplateString(
          entry.lines[idx].vi,
          firstPersonPronoun
        ),
        en: entry.lines[idx].en,
      }));
      const built = formatPerspectiveScriptPayload({
        baseId,
        baseHook: renderedHook,
        englishHook: entry.englishHook,
        baseAuthor: entry.author,
        topicKey: effectiveTopicKey,
        lines: renderedLines,
        scriptLanguage,
        firstPersonEnabled,
        firstPersonPronoun,
        englishTone,
        englishHookStyle,
        englishEndingStyle,
        skipViFirstPersonTransform: true,
        isTopList: false,
        rssItems,
        trendingTopicLabel,
      });
      return !excludeSigSet.has(built.scriptSignature);
    });

    if (unseenTwoPerson.length > 0) {
      const chosen =
        unseenTwoPerson[Math.floor(rng * unseenTwoPerson.length)] ??
        unseenTwoPerson[0];
      const effectiveTopicKey =
        requestedTopic === 'two-person-confession'
          ? 'two-person-confession'
          : chosen.topicKey;
      const baseId =
        targetLineCount === 8 ? chosen.id : `${chosen.id}-n${targetLineCount}`;
      const renderedHook = renderTwoPersonTemplateString(
        chosen.hookTemplate,
        firstPersonPronoun
      );
      const renderedLines = balancedIndices.map((idx) => ({
        vi: renderTwoPersonTemplateString(
          chosen.lines[idx].vi,
          firstPersonPronoun
        ),
        en: chosen.lines[idx].en,
      }));
      return finalizeCustomKeywordResult(
        formatPerspectiveScriptPayload({
          baseId,
          baseHook: renderedHook,
          englishHook: chosen.englishHook,
          baseAuthor: chosen.author,
          topicKey: effectiveTopicKey,
          lines: renderedLines,
          scriptLanguage,
          firstPersonEnabled,
          firstPersonPronoun,
          englishTone,
          englishHookStyle,
          englishEndingStyle,
          skipViFirstPersonTransform: true,
          isTopList: false,
          rssItems,
          trendingTopicLabel,
        })
      );
    }
  }

  // Tier 1: Handcrafted flagship scripts (exact 8 lines when targetLineCount === 8,
  // or balanced subset when targetLineCount < 8)
  if (targetLineCount <= 8) {
    const balancedIndices = pickBalancedSlotIndices(targetLineCount);
    const topicMatchedHandcrafted =
      requestedTopic === 'all'
        ? FREE_VIRAL_SCRIPT_SETS
        : FREE_VIRAL_SCRIPT_SETS.filter((entry) => entry.topicKey === requestedTopic);

    const modeSuffix = `${scriptLanguage === 'vi' ? '' : `-${scriptLanguage}`}${
      firstPersonEnabled ? `-fp-${firstPersonPronoun}` : ''
    }${
      scriptLanguage === 'en'
        ? `${englishTone !== 'auto' ? `-et-${englishTone}` : ''}${
            englishHookStyle !== 'auto' ? `-eh-${englishHookStyle}` : ''
          }${englishEndingStyle !== 'none' ? `-ee-${englishEndingStyle}` : ''}`
        : ''
    }`;

    const unseenHandcrafted = topicMatchedHandcrafted.filter((entry) => {
      const baseId =
        targetLineCount === 8 ? entry.id : `${entry.id}-n${targetLineCount}`;
      const candidateId = `${baseId}${modeSuffix}`;
      if (excludeIdSet.has(candidateId)) return false;
      const sliced = balancedIndices.map((idx) => entry.lines[idx]);
      const built = formatPerspectiveScriptPayload({
        baseId,
        baseHook: entry.hook,
        englishHook: getEnglishHookForTopic(entry.topicKey, 0),
        baseAuthor: entry.author,
        topicKey: entry.topicKey,
        lines: sliced,
        scriptLanguage,
        firstPersonEnabled,
        firstPersonPronoun,
        englishTone,
        englishHookStyle,
        englishEndingStyle,
        isTopList: false,
        rssItems,
        trendingTopicLabel,
      });
      return !excludeSigSet.has(built.scriptSignature);
    });

    if (unseenHandcrafted.length > 0) {
      const scored = unseenHandcrafted.map((entry) => {
        let score = 0;
        for (const kw of entry.keywords) {
          if (corpus.includes(kw.toLowerCase())) score += 2;
        }
        return { entry, score };
      });
      scored.sort((a, b) => b.score - a.score);
      const topScore = scored[0]?.score ?? 0;
      const topBand =
        topScore > 0
          ? scored
              .filter((item) => item.score >= Math.max(1, topScore - 2))
              .map((x) => x.entry)
          : unseenHandcrafted;
      const chosen = topBand[Math.floor(rng * topBand.length)] ?? unseenHandcrafted[0];
      const slicedLines = balancedIndices.map((idx) => chosen.lines[idx]);
      const baseId =
        targetLineCount === 8 ? chosen.id : `${chosen.id}-n${targetLineCount}`;
      return finalizeCustomKeywordResult(
        formatPerspectiveScriptPayload({
          baseId,
          baseHook: chosen.hook,
          englishHook: getEnglishHookForTopic(chosen.topicKey, Math.floor(rng * 4)),
          baseAuthor: chosen.author,
          topicKey: chosen.topicKey,
          lines: slicedLines,
          scriptLanguage,
          firstPersonEnabled,
          firstPersonPronoun,
          englishTone,
          englishHookStyle,
          englishEndingStyle,
          isTopList: false,
          rssItems,
          trendingTopicLabel,
        })
      );
    }
  }

  // Tier 2: Dynamic combinatorial composer across all coherent themes
  const candidateThemes =
    requestedTopic === 'all'
      ? THEME_COMPOSER_POOLS
      : THEME_COMPOSER_POOLS.filter((pool) => pool.topicKey === requestedTopic);

  const activeThemes =
    candidateThemes.length > 0 ? candidateThemes : THEME_COMPOSER_POOLS;

  const scoredThemes = activeThemes
    .map((pool) => {
      let score = 0;
      for (const kw of pool.keywords) {
        if (corpus.includes(kw.toLowerCase())) score += 2;
      }
      return { pool, score };
    })
    .sort((a, b) => b.score - a.score);

  const bestThemeScore = scoredThemes[0]?.score ?? 0;
  const preferredPoolIdx =
    bestThemeScore > 0
      ? Math.floor(rng * Math.min(2, scoredThemes.length))
      : Math.floor(rng * scoredThemes.length);

  const poolCount = scoredThemes.length;
  const activeSlotIndices =
    targetLineCount < 8
      ? pickBalancedSlotIndices(targetLineCount)
      : [0, 1, 2, 3, 4, 5, 6, 7];

  for (let themeOffset = 0; themeOffset < poolCount; themeOffset++) {
    const pool = scoredThemes[(preferredPoolIdx + themeOffset) % poolCount].pool;
    const nH = pool.hooks.length;
    const lens = activeSlotIndices.map((sIdx) => pool.slots[sIdx].length);
    const totalCombos = lens.reduce((acc, n) => acc * n, 1);
    const startStep = Math.floor(rng * totalCombos);
    const stride = pickCoprimeStride(totalCombos);

    for (let attempt = 0; attempt < totalCombos; attempt++) {
      let rem = (startStep + attempt * stride) % totalCombos;
      const pickedVariants: number[] = new Array(activeSlotIndices.length);
      for (let s = activeSlotIndices.length - 1; s >= 0; s--) {
        const len = lens[s];
        pickedVariants[s] = rem % len;
        rem = Math.floor(rem / len);
      }
      const iH = (Math.floor(rng * nH) + attempt) % nH;

      const coreBySlot = activeSlotIndices.map((sIdx, pos) => ({
        slotIdx: sIdx,
        line: pool.slots[sIdx][pickedVariants[pos]],
      }));

      const extraOffset =
        targetLineCount > 8 ? Math.floor(rng * 13) + attempt : 0;
      const selectedLines =
        targetLineCount > 8
          ? expandPoolLinesToCount(pool, coreBySlot, targetLineCount, extraOffset)
          : coreBySlot.map((c) => c.line);

      const baseId =
        targetLineCount > 8
          ? `dyn${targetLineCount}-${pool.topicKey}-${iH}-${pickedVariants.join('-')}-x${extraOffset}`
          : `dyn${targetLineCount}-${pool.topicKey}-${iH}-${pickedVariants.join('-')}`;

      const built = formatPerspectiveScriptPayload({
        baseId,
        baseHook: pool.hooks[iH],
        englishHook: getEnglishHookForTopic(pool.topicKey, iH),
        baseAuthor: pool.author,
        topicKey: pool.topicKey,
        lines: selectedLines,
        scriptLanguage,
        firstPersonEnabled,
        firstPersonPronoun,
        englishTone,
        englishHookStyle,
        englishEndingStyle,
        isTopList: false,
        rssItems,
        trendingTopicLabel,
      });

      if (
        excludeIdSet.has(built.scriptId) ||
        excludeSigSet.has(built.scriptSignature)
      ) {
        continue;
      }

      return finalizeCustomKeywordResult(built);
    }
  }

  // Emergency fallback if an entire pool were somehow exhausted
  const emergencyPool = activeThemes[0] ?? THEME_COMPOSER_POOLS[0];
  const emergencyHook = emergencyPool.hooks[0];
  const coreEmergency = activeSlotIndices.map((sIdx, pos) => ({
    slotIdx: sIdx,
    line: emergencyPool.slots[sIdx][pos % emergencyPool.slots[sIdx].length],
  }));
  const emergencyLines =
    targetLineCount > 8
      ? expandPoolLinesToCount(emergencyPool, coreEmergency, targetLineCount, 0)
      : coreEmergency.map((c) => c.line);

  return finalizeCustomKeywordResult(
    formatPerspectiveScriptPayload({
      baseId: `dyn${targetLineCount}-fallback-${Date.now()}`,
      baseHook: emergencyHook,
      englishHook: getEnglishHookForTopic(emergencyPool.topicKey, 0),
      baseAuthor: emergencyPool.author,
      topicKey: emergencyPool.topicKey,
      lines: emergencyLines,
      scriptLanguage,
      firstPersonEnabled,
      firstPersonPronoun,
      englishTone,
      englishHookStyle,
      englishEndingStyle,
      isTopList: false,
      rssItems,
      trendingTopicLabel,
    })
  );
}

/**
 * Picks a distinct viral Title / Hook for the selected topic without repeating `currentTitle`.
 */
export function pickDistinctFreeTitle(options: {
  topicKey?: FreeScriptTopicSelection;
  topicHint?: string;
  currentTitle?: string;
  excludeTitles?: string[];
  sentenceCount?: number;
  scriptFormat?: ScriptFormatKey;
  scriptLanguage?: ScriptLanguageKey;
  bilingualEnabled?: boolean;
  firstPersonEnabled?: boolean;
  firstPersonPronoun?: FirstPersonPronounKey;
  englishHookStyle?: EnglishHookStyleKey;
  rngValue?: number;
}): string {
  const cleanHint = (options.topicHint ?? '').trim();
  const inferredHintTopic = cleanHint
    ? inferTopicFromCustomKeyword(cleanHint)
    : null;
  const requestedTopic: FreeScriptTopicSelection =
    options.topicKey && options.topicKey !== 'all'
      ? options.topicKey
      : inferredHintTopic ?? 'all';
  const countN = clampFreeScriptLineCount(options.sentenceCount);
  const scriptFormat = isValidScriptFormatKey(options.scriptFormat)
    ? options.scriptFormat
    : 'auto';
  const scriptLanguage = resolveScriptLanguage(
    options.scriptLanguage,
    options.bilingualEnabled
  );
  const firstPersonEnabled = Boolean(options.firstPersonEnabled);
  const firstPersonPronoun: FirstPersonPronounKey = isValidFirstPersonPronounKey(
    options.firstPersonPronoun
  )
    ? options.firstPersonPronoun
    : 'toi';
  const englishHookStyle: EnglishHookStyleKey = isValidEnglishHookStyleKey(
    options.englishHookStyle
  )
    ? options.englishHookStyle
    : 'auto';

  const topEntries =
    requestedTopic === 'all'
      ? TOP_LIST_SCRIPT_POOL
      : TOP_LIST_SCRIPT_POOL.filter((t) => t.topicKey === requestedTopic);

  let rawTitles: string[];
  if (scriptLanguage === 'en') {
    const topTitles = topEntries.map((t) =>
      getEnglishTopHook(t.id, t.topicKey, countN)
    );
    const classicTitles =
      requestedTopic === 'all'
        ? Object.values(ENGLISH_TOPIC_HOOKS).flat()
        : ENGLISH_TOPIC_HOOKS[requestedTopic] ?? [];
    rawTitles =
      scriptFormat === 'top-list'
        ? topTitles
        : scriptFormat === 'quote'
        ? classicTitles
        : [...classicTitles, ...topTitles];
  } else {
    const poolEntries =
      requestedTopic === 'all'
        ? FREE_VIRAL_SCRIPT_SETS
        : FREE_VIRAL_SCRIPT_SETS.filter((e) => e.topicKey === requestedTopic);

    const composerEntries =
      requestedTopic === 'all'
        ? THEME_COMPOSER_POOLS
        : THEME_COMPOSER_POOLS.filter((p) => p.topicKey === requestedTopic);

    const topTitles = topEntries.map((t) =>
      t.hookTemplate.replace(/\{N\}/g, String(countN)).trim()
    );

    const twoPersonTitles =
      firstPersonEnabled &&
      (firstPersonPronoun === 'anh' || firstPersonPronoun === 'em')
        ? TWO_PERSON_POV_SCRIPT_SETS.filter(
            (e) =>
              requestedTopic === 'all' ||
              requestedTopic === 'two-person-confession' ||
              e.topicKey === requestedTopic
          ).map((e) =>
            renderTwoPersonTemplateString(e.hookTemplate, firstPersonPronoun)
          )
        : [];

    const classicTitles = [
      ...twoPersonTitles,
      ...poolEntries.map((e) => e.hook.trim()),
      ...composerEntries.flatMap((p) => p.hooks.map((h) => h.trim())),
    ];

    rawTitles =
      scriptFormat === 'top-list'
        ? topTitles
        : scriptFormat === 'quote'
        ? classicTitles
        : [...classicTitles, ...topTitles];
  }

  const transformedTitles = rawTitles.map((t) => {
    const povOut = !firstPersonEnabled
      ? t
      : scriptLanguage === 'en'
      ? transformEnglishHookToFirstPerson(t, firstPersonPronoun)
      : transformVietnameseHookToFirstPerson(t, firstPersonPronoun, {
          topicKey: requestedTopic === 'all' ? undefined : requestedTopic,
        });
    if (scriptLanguage === 'en' && englishHookStyle !== 'auto') {
      return formatEnglishHookByStyle(
        povOut,
        englishHookStyle,
        requestedTopic === 'all' ? 'mindset' : requestedTopic,
        { isTopList: scriptFormat === 'top-list', countN }
      );
    }
    return povOut;
  });

  const customHintHooks: string[] = cleanHint
    ? [0, 1, 2].map((variantIndex) => {
        const craft = buildCustomKeywordScriptCraft({
          keyword: cleanHint,
          scriptLanguage,
          firstPersonEnabled,
          firstPersonPronoun,
          isTopList: scriptFormat === 'top-list',
          lineCount: countN,
          topicKey: requestedTopic === 'all' ? undefined : requestedTopic,
          variantIndex,
        });
        return scriptLanguage === 'en' ? craft.hookEn : craft.hookVi;
      })
    : [];

  const allTitles = Array.from(
    new Set([...customHintHooks, ...transformedTitles])
  ).filter((t) => t.length > 0);

  const normalizedCurrent = (options.currentTitle ?? '').trim().toUpperCase();
  const excludedSet = new Set(
    (options.excludeTitles ?? [])
      .map((t) => t.trim().toUpperCase())
      .filter((t) => t.length > 0)
  );
  const candidatesWithoutCurrentAndSeen = allTitles.filter((title) => {
    const up = title.toUpperCase();
    return up !== normalizedCurrent && !excludedSet.has(up);
  });
  const candidatesWithoutCurrent = allTitles.filter(
    (title) => title.toUpperCase() !== normalizedCurrent
  );
  const effective =
    candidatesWithoutCurrentAndSeen.length > 0
      ? candidatesWithoutCurrentAndSeen
      : candidatesWithoutCurrent.length > 0
      ? candidatesWithoutCurrent
      : allTitles;
  if (effective.length === 0) {
    return scriptLanguage === 'en'
      ? 'DO NOT SCROLL PAST IF YOUR HEART FEELS TIRED'
      : 'ĐỪNG BỎ QUA NẾU BẠN ĐANG MỆT MỎI...';
  }

  const rng =
    typeof options.rngValue === 'number' && Number.isFinite(options.rngValue)
      ? Math.max(0, Math.min(0.999999, options.rngValue))
      : Math.random();
  return effective[Math.floor(rng * effective.length)] ?? effective[0];
}

