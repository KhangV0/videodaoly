export interface GroundingSourceLink {
  title: string;
  url: string;
}

export interface FormattedAiScript {
  hookText: string;
  scriptText: string;
  lineCount: number;
}

export interface FormatAiScriptOptions {
  maxLines?: number;
  preserveNumbering?: boolean;
}

/**
 * Normalizes Gemini text output into the studio's clean 1-line-per-scene script format,
 * stripping markdown fences, bullets, and empty filler lines while preserving HOOK:.
 */
export function formatAiScriptOutput(
  rawText: string,
  options?: FormatAiScriptOptions
): FormattedAiScript {
  const maxLines = Math.max(1, Math.min(20, Math.round(options?.maxLines ?? 20)));
  const preserveNumbering = Boolean(options?.preserveNumbering);

  const cleaned = rawText
    .replace(/```[a-zA-Z]*\n?/g, '')
    .replace(/```/g, '')
    .trim();

  const rawLines = cleaned
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  let hookText = '';
  const bodyLines: string[] = [];

  for (const rawLine of rawLines) {
    const line = preserveNumbering
      ? rawLine.replace(/^[-*•]+\s+/, '').trim()
      : rawLine.replace(/^(?:[-*•]+|\d+[.)])\s+/, '').trim();
    if (!line) continue;

    // Detect HOOK: prefix (case-insensitive)
    const hookMatch = line.match(/^HOOK\s*:\s*(.+)$/i);
    if (hookMatch && !hookText) {
      hookText = hookMatch[1].replace(/^["'“”]|["'“”]$/g, '').trim();
      continue;
    }

    // Skip markdown headings or source headers
    if (/^(?:#+|nguồn|source|tham khảo)\b/i.test(line)) continue;

    const cleanScene = line.replace(/^["“]|["”]$/g, '').trim();
    if (cleanScene.length >= 6) {
      bodyLines.push(cleanScene);
    }
  }

  const finalBody = bodyLines.slice(0, maxLines);
  const fullText = hookText
    ? [`HOOK: ${hookText}`, ...finalBody].join('\n')
    : finalBody.join('\n');

  return {
    hookText,
    scriptText: fullText,
    lineCount: finalBody.length,
  };
}

/**
 * Extracts unique, safe HTTP(S) web source links from Gemini Search groundingChunks.
 */
export function extractGroundingSources(
  chunks: Array<{ web?: { uri?: string; title?: string } }> | undefined | null
): GroundingSourceLink[] {
  if (!Array.isArray(chunks)) return [];
  const seen = new Set<string>();
  const out: GroundingSourceLink[] = [];

  for (const chunk of chunks) {
    const uri = chunk?.web?.uri?.trim();
    if (!uri) continue;
    try {
      const parsed = new URL(uri);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') continue;
    } catch {
      continue;
    }
    if (seen.has(uri)) continue;
    seen.add(uri);
    const title = (chunk?.web?.title || '').trim() || new URL(uri).hostname;
    out.push({ title, url: uri });
    if (out.length >= 5) break;
  }

  return out;
}
