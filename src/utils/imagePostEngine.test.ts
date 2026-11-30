import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPhotoExportFilename,
  buildPhotoPostSlides,
  buildPhotoZipFilename,
} from './imagePostEngine';
import { groupWordsIntoSubtitlePages } from './sceneEngine';
import type { SceneMediaAsset } from '../types/studio';

const SAMPLE_IMAGES: SceneMediaAsset[] = [
  { id: 'img-1', name: '01.jpg', url: '/a.jpg', kind: 'image' },
  { id: 'img-2', name: '02.jpg', url: '/b.jpg', kind: 'image' },
];

test('buildPhotoPostSlides builds 1 slide per script line in per-line carousel mode and strips pause tags', () => {
  const slides = buildPhotoPostSlides({
    lines: [
      'Đừng *giải thích* với người không muốn hiểu. | Never explain yourself.',
      'Sự *im lặng* [ngừng 0.6s] là câu trả lời mạnh mẽ nhất. | Silence is loud.',
    ],
    images: SAMPLE_IMAGES,
    bilingualEnabled: true,
    composeMode: 'per-line',
  });

  assert.equal(slides.length, 2);
  assert.equal(slides[0].media.id, 'img-1');
  assert.equal(slides[1].media.id, 'img-2');
  assert.equal(slides[0].englishText, 'Never explain yourself.');
  assert.ok(!slides[1].text.includes('ngừng'));
  assert.equal(slides[0].words.some((w) => w.isKeyword && w.word === 'giải'), true);
});

test('buildPhotoPostSlides combines all lines with explicit newline markers in combined mode', () => {
  const slides = buildPhotoPostSlides({
    lines: ['Dòng một *sâu sắc*.', 'Dòng hai *tỉnh thức*.'],
    images: SAMPLE_IMAGES,
    composeMode: 'combined',
  });

  assert.equal(slides.length, 1);
  assert.equal(slides[0].text, 'Dòng một sâu sắc.\nDòng hai tỉnh thức.');
  const pages = groupWordsIntoSubtitlePages(slides[0].words, 40, 10);
  assert.equal(pages.length, 1);
  assert.equal(pages[0].lines.length, 2);
  assert.equal(pages[0].lines[0].map((w) => w.word).join(' '), 'Dòng một sâu sắc.');
  assert.equal(pages[0].lines[1].map((w) => w.word).join(' '), 'Dòng hai tỉnh thức.');
});

test('buildPhotoExportFilename and buildPhotoZipFilename format clean names for single and multi-slide exports', () => {
  assert.equal(
    buildPhotoExportFilename({
      slideIndex: 0,
      totalSlides: 1,
      format: 'png',
      aspectRatio: '1:1',
    }),
    'DaoLy_Anh_1x1.png'
  );
  assert.equal(
    buildPhotoExportFilename({
      slideIndex: 2,
      totalSlides: 5,
      format: 'jpeg',
      aspectRatio: '4:5',
    }),
    'DaoLy_Anh_4x5_03.jpg'
  );
  assert.equal(buildPhotoZipFilename('1:1'), 'DaoLy_BoAnh_1x1.zip');
});

test('buildPhotoPostSlides keeps 15 lines in a single photo slide and single subtitle page when combined', () => {
  const manyLines = Array.from({ length: 15 }, (_, idx) => `Câu đạo lý thứ ${idx + 1} rất ngắn gọn.`);
  const slides = buildPhotoPostSlides({
    lines: manyLines,
    images: SAMPLE_IMAGES,
    composeMode: 'combined',
  });

  assert.equal(slides.length, 1);
  assert.equal(slides[0].text.split('\n').length, 15);
  const pages = groupWordsIntoSubtitlePages(slides[0].words, 48, 200);
  assert.equal(pages.length, 1);
  assert.equal(pages[0].lines.length, 15);
  assert.equal(pages[0].lines[14].map((w) => w.word).join(' '), 'Câu đạo lý thứ 15 rất ngắn gọn.');
});

