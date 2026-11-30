import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeChannelsLoudness,
  normalizePcmChannels,
  summarizeVoiceBankLoudness,
} from './audioNormalization';

function makeToneWithSilence(
  amp: number,
  speechSec: number,
  silenceTailSec: number,
  sampleRate = 16000,
  dcOffset = 0
): Float32Array {
  const totalSamples = Math.round((speechSec + silenceTailSec) * sampleRate);
  const speechSamples = Math.round(speechSec * sampleRate);
  const out = new Float32Array(totalSamples);
  for (let i = 0; i < totalSamples; i++) {
    if (i < speechSamples) {
      out[i] = dcOffset + amp * Math.sin((2 * Math.PI * 240 * i) / sampleRate);
    } else {
      out[i] = dcOffset;
    }
  }
  return out;
}

test('equalizes quiet and loud voice clips regardless of trailing silence length', () => {
  const sr = 16000;
  // Quiet voice (amp 0.04) with 2.5s trailing silence
  const quiet = makeToneWithSilence(0.04, 1.0, 2.5, sr);
  // Loud voice (amp 0.72) with 0.2s trailing silence
  const loud = makeToneWithSilence(0.72, 1.0, 0.2, sr);

  const normQuiet = normalizePcmChannels([quiet], sr, { targetDb: -16 });
  const normLoud = normalizePcmChannels([loud], sr, { targetDb: -16 });

  // Active loudness measurements after normalization should closely match -16 dBFS
  const afterQuiet = analyzeChannelsLoudness(normQuiet.channels, sr, -16);
  const afterLoud = analyzeChannelsLoudness(normLoud.channels, sr, -16);

  assert.ok(normQuiet.stats.appliedGainDb > 10, 'Quiet clip should receive significant positive gain');
  assert.ok(normLoud.stats.appliedGainDb < -5, 'Loud clip should be attenuated cleanly');
  assert.ok(
    Math.abs(afterQuiet.stats.activeDb - afterLoud.stats.activeDb) < 0.8,
    `Normalized clips should match within 0.8 dB (got ${afterQuiet.stats.activeDb} vs ${afterLoud.stats.activeDb})`
  );
  assert.ok(
    Math.abs(afterQuiet.stats.activeDb - -16) < 0.8,
    `Expected ~ -16 dBFS target, got ${afterQuiet.stats.activeDb}`
  );
});

test('soft-knee limiter keeps boosted transient peaks strictly below ceiling', () => {
  const sr = 16000;
  const sig = makeToneWithSilence(0.05, 1.0, 0.2, sr);
  // Inject a sudden transient spike that would otherwise clip > 1.0 when gained up
  sig[2000] = 0.25;
  sig[2001] = -0.25;

  const { channels } = normalizePcmChannels([sig], sr, {
    targetDb: -14,
    peakCeiling: 0.891,
  });

  let peak = 0;
  for (let i = 0; i < channels[0].length; i++) {
    const a = Math.abs(channels[0][i]);
    if (a > peak) peak = a;
  }
  assert.ok(peak <= 0.891, `Expected peak <= 0.891, got ${peak}`);
});

test('removes DC offset and leaves pure silence unamplified', () => {
  const sr = 16000;
  const silentWithDc = new Float32Array(sr).fill(0.02);
  // Wait: pure constant DC has zero AC deviation after DC removal!
  const res = normalizePcmChannels([silentWithDc], sr, { targetDb: -16 });
  assert.equal(res.stats.isSilent, true);
  assert.equal(res.stats.appliedGainDb, 0);

  const quietWithDc = makeToneWithSilence(0.05, 0.8, 0.2, sr, 0.08);
  const norm = normalizePcmChannels([quietWithDc], sr, { targetDb: -16 });
  let tailSum = 0;
  const tailStart = Math.round(0.85 * sr);
  for (let i = tailStart; i < norm.channels[0].length; i++) {
    tailSum += Math.abs(norm.channels[0][i]);
  }
  assert.ok(tailSum / (norm.channels[0].length - tailStart) < 0.02, 'DC offset should be stripped cleanly');
});

test('summarizeVoiceBankLoudness computes min, max, and dB spread across active clips', () => {
  const summary = summarizeVoiceBankLoudness([
    { activeDb: -26.4, peakDb: -18.0, appliedGainDb: 10.4, isSilent: false },
    { activeDb: -10.2, peakDb: -3.5, appliedGainDb: -5.8, isSilent: false },
    { activeDb: -120, peakDb: -120, appliedGainDb: 0, isSilent: true },
  ]);
  assert.equal(summary.count, 2);
  assert.equal(summary.minDb, -26.4);
  assert.equal(summary.maxDb, -10.2);
  assert.equal(summary.spreadDb, 16.2);
});
