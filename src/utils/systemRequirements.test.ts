import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SYSTEM_SPEC_ROWS,
  inspectBrowserCapabilities,
} from './systemRequirements';

test('SYSTEM_SPEC_ROWS defines minimum and recommended values for every hardware/software category', () => {
  assert.ok(SYSTEM_SPEC_ROWS.length >= 6);
  const ids = new Set(SYSTEM_SPEC_ROWS.map((row) => row.id));
  assert.equal(ids.size, SYSTEM_SPEC_ROWS.length);

  for (const row of SYSTEM_SPEC_ROWS) {
    assert.ok(row.component.trim().length > 0);
    assert.ok(row.minimum.trim().length > 0);
    assert.ok(row.recommended.trim().length > 0);
    assert.ok(row.impactNote.trim().length > 0);
  }
});

test('inspectBrowserCapabilities detects full WebCodecs + WASM readiness', () => {
  const summary = inspectBrowserCapabilities({
    hasVideoEncoder: true,
    hasAudioEncoder: true,
    hasWebAssembly: true,
    hasIndexedDb: true,
    hasAudioContext: true,
    hardwareConcurrency: 8,
    deviceMemoryGb: 8,
  });

  assert.equal(summary.supportedCount, 4);
  assert.equal(summary.totalCount, 4);
  assert.equal(summary.meetsMinimum, true);
  assert.equal(summary.meetsRecommendedExport, true);
  assert.equal(summary.cpuThreads, 8);
  assert.equal(summary.deviceMemoryGb, 8);
  assert.equal(summary.checks[0]?.statusText, 'Sẵn sàng (MP4)');
});

test('inspectBrowserCapabilities marks missing WebCodecs as WebM fallback while still meeting minimum', () => {
  const summary = inspectBrowserCapabilities({
    hasVideoEncoder: false,
    hasAudioEncoder: false,
    hasWebAssembly: true,
    hasIndexedDb: true,
    hasAudioContext: true,
    hardwareConcurrency: 4,
    deviceMemoryGb: null,
  });

  assert.equal(summary.supportedCount, 3);
  assert.equal(summary.meetsMinimum, true);
  assert.equal(summary.meetsRecommendedExport, false);
  assert.equal(summary.checks[0]?.supported, false);
  assert.equal(summary.checks[0]?.statusText, 'Dự phòng WebM');
  assert.equal(summary.deviceMemoryGb, null);
});
