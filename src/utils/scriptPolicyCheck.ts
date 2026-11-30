export type PolicyRiskCategory =
  | 'medical'
  | 'financial'
  | 'engagement-bait'
  | 'harm-violence'
  | 'profanity-spam';

export type PolicyRiskSeverity = 'high' | 'medium';

export interface ScriptPolicyRule {
  id: string;
  category: PolicyRiskCategory;
  categoryLabel: string;
  severity: PolicyRiskSeverity;
  phrases: string[];
  reason: string;
  suggestion: string;
}

export interface ScriptPolicyIssue {
  id: string;
  ruleId: string;
  source: 'hook' | 'line';
  /** 0-based index in script lines (`-1` when `source === 'hook'`). */
  lineIndex: number;
  locationLabel: string;
  matchedText: string;
  category: PolicyRiskCategory;
  categoryLabel: string;
  severity: PolicyRiskSeverity;
  reason: string;
  suggestion: string;
}

export interface ScriptPolicyReport {
  issues: ScriptPolicyIssue[];
  highCount: number;
  mediumCount: number;
  isClean: boolean;
}

export const PLATFORM_POLICY_RULES: ScriptPolicyRule[] = [
  {
    id: 'med-overclaim',
    category: 'medical',
    categoryLabel: 'Y tế / Cam kết quá mức',
    severity: 'high',
    phrases: [
      'chữa dứt điểm',
      'trị dứt điểm',
      'chữa khỏi 100%',
      'khỏi hoàn toàn',
      'cam kết khỏi bệnh',
      'thần dược',
      'đặc trị',
      'giảm cân cấp tốc',
      'trắng da siêu tốc',
    ],
    reason: 'TikTok & Facebook Reels thường chặn đề xuất các tuyên bố cam kết chữa khỏi hoặc làm đẹp cấp tốc.',
    suggestion: 'hỗ trợ cải thiện tự nhiên',
  },
  {
    id: 'fin-get-rich-quick',
    category: 'financial',
    categoryLabel: 'Tài chính / Hứa hẹn làm giàu',
    severity: 'high',
    phrases: [
      'cam kết giàu nhanh',
      'làm giàu không khó',
      'làm giàu siêu tốc',
      'kiếm tiền tại nhà không cần vốn',
      'thu nhập thụ động ngàn đô',
      'đầu tư 100% lãi',
      'bao lời 100%',
      'lùa gà',
      'vào kèo',
      'nợ xấu bao duyệt',
      'vay nóng không thế chấp',
    ],
    reason: 'Thuật toán đánh dấu spam tài chính hoặc nội dung rủi ro lừa đảo khi cam kết lợi nhuận/giàu nhanh.',
    suggestion: 'xây dựng tư duy tài chính bền vững',
  },
  {
    id: 'spam-gambling-scam',
    category: 'profanity-spam',
    categoryLabel: 'Từ khóa vi phạm / Cờ bạc',
    severity: 'high',
    phrases: [
      'lừa đảo',
      'đa cấp',
      'cờ bạc',
      'cá độ',
      'tài xỉu',
      'nổ hũ',
      'xóc đĩa',
      'chết tiệt',
      'khốn nạn',
      'đồ ngu',
    ],
    reason: 'Từ khóa thuộc nhóm nhạy cảm/công kích hoặc cờ bạc rất dễ bị bóp reach hoặc xóa video.',
    suggestion: 'thiếu minh bạch',
  },
  {
    id: 'harm-self-violence',
    category: 'harm-violence',
    categoryLabel: 'Tự hại / Bạo lực cực đoan',
    severity: 'high',
    phrases: [
      'tự tử',
      'tự sát',
      'kết liễu đời mình',
      'giết người',
      'đâm chém',
      'đánh chết',
      'máu me',
    ],
    reason: 'Nội dung liên quan tự hại hoặc bạo lực dễ kích hoạt bộ lọc an toàn cộng đồng.',
    suggestion: 'vượt qua giai đoạn bế tắc',
  },
  {
    id: 'cta-engagement-bait',
    category: 'engagement-bait',
    categoryLabel: 'Ép tương tác ảo (Bóp reach)',
    severity: 'medium',
    phrases: [
      'tương tác chéo',
      'follow chéo',
      'fl chéo',
      'tim chéo',
      'nhấn link bio nhận tiền',
      'inbox nhận tiền',
      'bình luận số để nhận quà',
      'share ngay kẻo bị xóa',
    ],
    reason: 'TikTok & Reels hạn chế phân phối các câu kêu gọi tương tác chéo hoặc dẫn link nhận thưởng.',
    suggestion: 'lưu lại video để xem khi cần',
  },
  {
    id: 'external-platform-mention',
    category: 'profanity-spam',
    categoryLabel: 'Nhắc nền tảng ngoài / Điều hướng',
    severity: 'medium',
    phrases: ['shopee', 'zalo', 'telegram', 'facebook', 'youtube', 'tiktok'],
    reason: 'Nhắc tên nền tảng khác hoặc ứng dụng nhắn tin ngoài dễ làm giảm đề xuất chéo giữa TikTok và Reels.',
    suggestion: 'trang cá nhân',
  },
  {
    id: 'en-med-overclaim',
    category: 'medical',
    categoryLabel: 'EN Medical / Unverified Cure',
    severity: 'high',
    phrases: [
      'cure depression',
      'cure anxiety',
      '100% cure',
      'miracle cure',
      'heal trauma overnight',
      'guaranteed weight loss',
    ],
    reason: 'TikTok US & YouTube Shorts flag unverified medical cure claims and restrict reach or monetization.',
    suggestion: 'support emotional wellness',
  },
  {
    id: 'en-fin-get-rich-quick',
    category: 'financial',
    categoryLabel: 'EN Financial / Get-Rich-Quick',
    severity: 'high',
    phrases: [
      'get rich quick',
      'guaranteed income',
      'guaranteed profit',
      '100% profit',
      'easy money online',
      'make money while you sleep',
      'financial freedom overnight',
      'crypto giveaway',
    ],
    reason: 'US/Global algorithms throttle guaranteed income promises and aggressive make-money-fast claims.',
    suggestion: 'build sustainable financial habits',
  },
  {
    id: 'en-harm-self-violence',
    category: 'harm-violence',
    categoryLabel: 'EN Self-Harm / Severe Risk',
    severity: 'high',
    phrases: [
      'kill yourself',
      'commit suicide',
      'end your life',
      'self harm',
    ],
    reason: 'Direct self-harm terms trigger immediate community safety takedowns on TikTok, Reels, and Shorts.',
    suggestion: 'overcome dark moments',
  },
  {
    id: 'en-spam-profanity',
    category: 'profanity-spam',
    categoryLabel: 'EN Profanity / Gambling Spam',
    severity: 'high',
    phrases: [
      'sports betting',
      'online casino',
      'crypto scam',
      'bullshit',
      'fucking',
    ],
    reason: 'Explicit profanity or gambling keywords trigger demonetization and reduced For-You distribution.',
    suggestion: 'unhelpful noise',
  },
  {
    id: 'en-engagement-bait',
    category: 'engagement-bait',
    categoryLabel: 'EN Engagement Bait (Shadowban)',
    severity: 'medium',
    phrases: [
      'follow for follow',
      'f4f',
      'like for like',
      'dm me for cash',
      'link in bio for money',
      'share before deleted',
      'comment 1 to win',
    ],
    reason: 'Global short-form feeds demote artificial follow/like exchange and giveaway bait.',
    suggestion: 'save this reminder for later',
  },
  {
    id: 'en-platform-mention',
    category: 'profanity-spam',
    categoryLabel: 'EN Off-Platform Redirect',
    severity: 'medium',
    phrases: ['whatsapp', 'cashapp', 'venmo', 'onlyfans', 'discord'],
    reason: 'Directing US/Global viewers to off-platform payment or chat apps reduces cross-platform reach.',
    suggestion: 'profile link',
  },
];

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildPhraseRegex(phrase: string): RegExp {
  // Allow optional `*` markers inside or around words while preserving Vietnamese word boundaries.
  const parts = phrase.trim().split(/\s+/).map(escapeRegExp);
  const pattern = parts.join('[\\s*]+');
  return new RegExp(`(?<![\\p{L}\\p{N}])\\*?${pattern}\\*?(?![\\p{L}\\p{N}])`, 'giu');
}

/**
 * Strips `*` keyword emphasis markers from a script so users can paste clean
 * plain text into voiceover tools, captions, or external editors.
 */
export function formatCleanScriptForCopy(scriptText: string, hookText = ''): string {
  const source = scriptText.trim().length > 0 ? scriptText : hookText;
  if (!source) return '';

  return source
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) =>
      line
        .replace(/\*/g, '')
        .replace(/[ \t]+([,.;:!?…])/g, '$1')
        .replace(/[ \t]{2,}/g, ' ')
        .trim()
    )
    .join('\n')
    .trim();
}

function scanSingleSegment(
  rawText: string,
  source: 'hook' | 'line',
  lineIndex: number,
  locationLabel: string
): ScriptPolicyIssue[] {
  if (!rawText.trim()) return [];
  const cleanForMatch = rawText.replace(/\*/g, '');
  const found: ScriptPolicyIssue[] = [];
  const seenKey = new Set<string>();

  for (const rule of PLATFORM_POLICY_RULES) {
    for (const phrase of rule.phrases) {
      const regex = buildPhraseRegex(phrase);
      let match: RegExpExecArray | null;
      while ((match = regex.exec(cleanForMatch)) !== null) {
        const matchedText = match[0].trim();
        const dedupeKey = `${source}:${lineIndex}:${rule.id}:${matchedText.toLowerCase()}`;
        if (seenKey.has(dedupeKey)) continue;
        seenKey.add(dedupeKey);
        found.push({
          id: dedupeKey,
          ruleId: rule.id,
          source,
          lineIndex,
          locationLabel,
          matchedText,
          category: rule.category,
          categoryLabel: rule.categoryLabel,
          severity: rule.severity,
          reason: rule.reason,
          suggestion: rule.suggestion,
        });
      }
    }
  }

  return found;
}

/**
 * Scans the video hook/title and script body for Vietnamese phrases prone to
 * TikTok & Facebook Reels shadowbanning, demonetization, or reach throttling.
 */
export function scanScriptForPlatformPolicy(
  scriptText: string,
  hookText = ''
): ScriptPolicyReport {
  const issues: ScriptPolicyIssue[] = [];

  if (hookText.trim()) {
    issues.push(...scanSingleSegment(hookText, 'hook', -1, 'Tiêu đề (Hook)'));
  }

  const lines = scriptText
    .split(/\r?\n/)
    .map((ln) => ln.trim())
    .filter((ln) => ln.length > 0 && !ln.toUpperCase().startsWith('HOOK:'));

  lines.forEach((line, idx) => {
    issues.push(...scanSingleSegment(line, 'line', idx, `Dòng ${idx + 1}`));
  });

  const highCount = issues.filter((it) => it.severity === 'high').length;
  const mediumCount = issues.filter((it) => it.severity === 'medium').length;

  return {
    issues,
    highCount,
    mediumCount,
    isClean: issues.length === 0,
  };
}

function replacePhraseInText(
  text: string,
  matchedText: string,
  replacement: string
): string {
  const regex = buildPhraseRegex(matchedText);
  return text.replace(regex, (hit) => {
    const wrappedInAsterisks = hit.startsWith('*') && hit.endsWith('*') && hit.length > 2;
    return wrappedInAsterisks ? `*${replacement}*` : replacement;
  });
}

/**
 * Applies a suggested safe alternative phrase to either the hook text or the
 * matching non-empty script line, preserving `*keyword*` formatting if present.
 */
export function applyPolicySuggestionToScript(params: {
  scriptText: string;
  hookText: string;
  issue: Pick<ScriptPolicyIssue, 'source' | 'lineIndex' | 'matchedText' | 'suggestion'>;
}): { scriptText: string; hookText: string } {
  const { scriptText, hookText, issue } = params;

  if (issue.source === 'hook') {
    return {
      scriptText,
      hookText: replacePhraseInText(hookText, issue.matchedText, issue.suggestion),
    };
  }

  const rawLines = scriptText.split(/\r?\n/);
  let nonEmptyIdx = -1;
  const nextLines = rawLines.map((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.toUpperCase().startsWith('HOOK:')) {
      return line;
    }
    nonEmptyIdx += 1;
    if (nonEmptyIdx === issue.lineIndex) {
      return replacePhraseInText(line, issue.matchedText, issue.suggestion);
    }
    return line;
  });

  return {
    scriptText: nextLines.join('\n'),
    hookText,
  };
}
