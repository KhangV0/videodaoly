import type { SceneItem } from '../types/studio';

/**
 * Formats seconds into standard SubRip (SRT) timestamp: `HH:MM:SS,mmm`.
 * Handles millisecond rounding rollover safely (e.g. 59.9999 -> 00:01:00,000).
 */
export function formatSrtTimestamp(seconds: number): string {
  const safeSec = Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
  const totalMs = Math.round(safeSec * 1000);

  const ms = totalMs % 1000;
  const totalWholeSec = Math.floor(totalMs / 1000);
  const secs = totalWholeSec % 60;
  const totalMins = Math.floor(totalWholeSec / 60);
  const mins = totalMins % 60;
  const hours = Math.floor(totalMins / 60);

  return (
    `${String(hours).padStart(2, '0')}:` +
    `${String(mins).padStart(2, '0')}:` +
    `${String(secs).padStart(2, '0')},` +
    `${String(ms).padStart(3, '0')}`
  );
}

/**
 * Builds a clean UTF-8 SubRip (.srt) subtitle file from active timeline scenes.
 */
export function buildSrtFromScenes(
  scenes: SceneItem[],
  options: { bilingual?: boolean } = {}
): string {
  const includeEnglish = Boolean(options.bilingual);
  const blocks: string[] = [];
  let cueIndex = 1;

  for (const sc of scenes) {
    const vi = sc.text.trim();
    const en = includeEnglish ? sc.englishText.trim() : '';
    if (!vi && !en) continue;

    const start = Math.max(0, Number.isFinite(sc.startTime) ? sc.startTime : 0);
    const rawEnd = Number.isFinite(sc.endTime) ? sc.endTime : start + Math.max(0.5, sc.duration || 1);
    const end = Math.max(start + 0.3, rawEnd);

    const lines = [vi, en].filter(Boolean);
    blocks.push(
      `${cueIndex}\n` +
        `${formatSrtTimestamp(start)} --> ${formatSrtTimestamp(end)}\n` +
        `${lines.join('\n')}`
    );
    cueIndex += 1;
  }

  return blocks.join('\n\n') + (blocks.length > 0 ? '\n' : '');
}
