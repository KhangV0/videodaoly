import type {
  AspectRatioKey,
  PhotoComposeMode,
  PhotoExportFormat,
  SceneItem,
  SceneMediaAsset,
  WordTiming,
} from '../types/studio';
import {
  cleanPlainSubtitle,
  parseTaggedSubtitleWords,
  splitBilingualLine,
} from './sceneEngine';

export interface BuildPhotoPostSlidesParams {
  lines: string[];
  images: SceneMediaAsset[];
  mediaOverrides?: Record<number, SceneMediaAsset>;
  bilingualEnabled?: boolean;
  composeMode?: PhotoComposeMode;
}

function buildStaticWordsForText(rawViText: string): WordTiming[] {
  const tagged = parseTaggedSubtitleWords(rawViText);
  if (tagged.length === 0) return [];
  return tagged.map((w, idx) => ({
    word: w.word,
    isKeyword: w.isKeyword,
    start: idx * 0.25,
    end: idx * 0.25 + 0.25,
  }));
}

/**
 * Builds still-image slides from script lines and background media assets
 * for Facebook & YouTube Community photo posts (no audio/timeline needed).
 */
export function buildPhotoPostSlides(params: BuildPhotoPostSlidesParams): SceneItem[] {
  const {
    lines,
    images,
    mediaOverrides = {},
    bilingualEnabled = false,
    composeMode = 'per-line',
  } = params;

  const nonEmptyLines = lines.map((l) => l.trim()).filter(Boolean);
  if (nonEmptyLines.length === 0 || images.length === 0) {
    return [];
  }

  if (composeMode === 'combined') {
    const viParts: string[] = [];
    const enParts: string[] = [];
    const combinedWords: WordTiming[] = [];
    let wordCursor = 0;

    nonEmptyLines.forEach((rawLine, idx) => {
      const { vi, en } = splitBilingualLine(rawLine, bilingualEnabled);
      const cleanVi = cleanPlainSubtitle(vi);
      if (cleanVi) {
        viParts.push(cleanVi);
        const lineWords = parseTaggedSubtitleWords(vi);
        if (idx > 0 && combinedWords.length > 0 && lineWords.length > 0) {
          combinedWords.push({
            word: '\n',
            isKeyword: false,
            start: wordCursor,
            end: wordCursor,
          });
        }
        for (const lw of lineWords) {
          combinedWords.push({
            word: lw.word,
            isKeyword: lw.isKeyword,
            start: wordCursor,
            end: wordCursor + 0.25,
          });
          wordCursor += 0.25;
        }
      }
      if (bilingualEnabled && en) {
        enParts.push(en);
      }
    });

    const media = mediaOverrides[0] ?? images[0];
    return [
      {
        index: 0,
        sourceIndex: 0,
        rawText: nonEmptyLines.join('\n'),
        text: viParts.join('\n'),
        englishText: enParts.join(' · '),
        media,
        audioStartOffset: 0,
        audioDuration: 3,
        startTime: 0,
        endTime: 3,
        duration: 3,
        kenBurnsMode: 0,
        words: combinedWords,
      },
    ];
  }

  return nonEmptyLines.map((rawLine, idx) => {
    const { vi, en } = splitBilingualLine(rawLine, bilingualEnabled);
    const media = mediaOverrides[idx] ?? images[idx % images.length];
    return {
      index: idx,
      sourceIndex: idx,
      rawText: rawLine,
      text: cleanPlainSubtitle(vi),
      englishText: en,
      media,
      audioStartOffset: 0,
      audioDuration: 3,
      startTime: idx * 3,
      endTime: (idx + 1) * 3,
      duration: 3,
      kenBurnsMode: idx % 4,
      words: buildStaticWordsForText(vi),
    };
  });
}

export function buildPhotoExportFilename(options: {
  slideIndex: number;
  totalSlides: number;
  format: PhotoExportFormat;
  aspectRatio: AspectRatioKey;
}): string {
  const ratioTag = options.aspectRatio.replace(':', 'x');
  const ext = options.format === 'jpeg' ? 'jpg' : 'png';
  if (options.totalSlides <= 1) {
    return `DaoLy_Anh_${ratioTag}.${ext}`;
  }
  const padded = String(options.slideIndex + 1).padStart(2, '0');
  return `DaoLy_Anh_${ratioTag}_${padded}.${ext}`;
}

export function buildPhotoZipFilename(aspectRatio: AspectRatioKey): string {
  return `DaoLy_BoAnh_${aspectRatio.replace(':', 'x')}.zip`;
}
