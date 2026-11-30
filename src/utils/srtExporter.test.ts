import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSrtFromScenes, formatSrtTimestamp } from './srtExporter.ts';
import type { SceneItem } from '../types/studio.ts';

function makeScene(partial: Partial<SceneItem> & Pick<SceneItem, 'index' | 'text' | 'startTime' | 'endTime'>): SceneItem {
  return {
    rawText: partial.text,
    englishText: '',
    media: {
      id: `m-${partial.index}`,
      name: `img-${partial.index}.jpg`,
      url: `blob:m-${partial.index}`,
      kind: 'image',
    },
    audioStartOffset: 0,
    audioDuration: partial.endTime - partial.startTime,
    duration: partial.endTime - partial.startTime,
    kenBurnsMode: 0,
    words: [],
    ...partial,
  };
}

test('formatSrtTimestamp handles zero, sub-second, and millisecond rollover cleanly', () => {
  assert.equal(formatSrtTimestamp(-3), '00:00:00,000');
  assert.equal(formatSrtTimestamp(0), '00:00:00,000');
  assert.equal(formatSrtTimestamp(12.345), '00:00:12,345');
  assert.equal(formatSrtTimestamp(59.9999), '00:01:00,000');
  assert.equal(formatSrtTimestamp(3661.05), '01:01:01,050');
});

test('buildSrtFromScenes generates valid numbered SRT blocks with optional bilingual English lines', () => {
  const scenes: SceneItem[] = [
    makeScene({
      index: 0,
      text: 'Đừng giải thích bản thân.',
      englishText: 'Never explain yourself.',
      startTime: 0,
      endTime: 3.45,
    }),
    makeScene({
      index: 1,
      text: '   ',
      englishText: '',
      startTime: 3.45,
      endTime: 4.0,
    }),
    makeScene({
      index: 2,
      text: 'Sự im lặng đúng lúc.',
      englishText: 'Silence at the right time.',
      startTime: 3.45,
      endTime: 7.2,
    }),
  ];

  const mono = buildSrtFromScenes(scenes, { bilingual: false });
  assert.ok(mono.includes('1\n00:00:00,000 --> 00:00:03,450\nĐừng giải thích bản thân.'));
  assert.ok(mono.includes('2\n00:00:03,450 --> 00:00:07,200\nSự im lặng đúng lúc.'));
  assert.ok(!mono.includes('Never explain yourself.'));

  const bilingual = buildSrtFromScenes(scenes, { bilingual: true });
  assert.ok(
    bilingual.includes(
      '1\n00:00:00,000 --> 00:00:03,450\nĐừng giải thích bản thân.\nNever explain yourself.'
    )
  );
});
