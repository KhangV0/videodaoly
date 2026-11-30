import {
  ASPECT_RATIOS,
  PROGRESS_BAR_STYLES,
  SUBTITLE_PRESETS,
  type ColorMoodKey,
  type PhotoExportFormat,
  type SceneItem,
  type ViralSettings,
} from '../types/studio';
import {
  clampHookY,
  clampSubtitleY,
  computeCenteredCropRect,
  computeKenBurnsTransform,
  computeSubtitleWordRenderState,
  computeWatermarkPlacement,
  groupWordsIntoSubtitlePages,
  resolveHookFontPx,
  resolveSubtitleFontPx,
  resolveSubtitleLineHeightPx,
} from './sceneEngine';
import { computeVisualizerFrameValues } from './offlineStudioExtras';
import { resolveElementFontSpec } from './studioFonts';

export type MediaElement = HTMLImageElement | HTMLVideoElement;

export interface FrameRenderOptions {
  seriesBadge?: string;
  hookTextOverride?: string;
  ctaText?: string;
  ctaDuration?: number;
  forThumbnail?: boolean;
  stillImageMode?: boolean;
  antiShadowbanSeed?: number;
  hasBgm?: boolean;
}

interface DustParticle {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  alpha: number;
  phase: number;
}

const PARTICLES: DustParticle[] = Array.from({ length: 34 }, (_, i) => {
  const seed = (i + 1) * 9301 + 49297;
  const r1 = ((seed * 17) % 1000) / 1000;
  const r2 = ((seed * 31) % 1000) / 1000;
  const r3 = ((seed * 47) % 1000) / 1000;
  const r4 = ((seed * 71) % 1000) / 1000;
  return {
    x: r1,
    y: r2,
    radius: 1.2 + r3 * 2.4,
    speedY: -0.018 - r4 * 0.025,
    speedX: (r1 - 0.5) * 0.012,
    alpha: 0.16 + r3 * 0.34,
    phase: r2 * Math.PI * 2,
  };
});

const RAIN_DROPS = Array.from({ length: 48 }, (_, i) => {
  const seed = (i + 1) * 7919 + 104729;
  const r1 = ((seed * 23) % 1000) / 1000;
  const r2 = ((seed * 41) % 1000) / 1000;
  const r3 = ((seed * 59) % 1000) / 1000;
  return {
    x: r1,
    y: r2,
    len: 0.035 + r3 * 0.055,
    speedY: 0.95 + r3 * 0.55,
    alpha: 0.22 + r3 * 0.28,
  };
});

const HEAVY_RAIN_DROPS = Array.from({ length: 88 }, (_, i) => {
  const seed = (i + 1) * 6133 + 8191;
  const r1 = ((seed * 29) % 1000) / 1000;
  const r2 = ((seed * 47) % 1000) / 1000;
  const r3 = ((seed * 67) % 1000) / 1000;
  return {
    x: r1,
    y: r2,
    len: 0.048 + r3 * 0.075,
    speedY: 1.25 + r3 * 0.75,
    alpha: 0.24 + r3 * 0.36,
  };
});

const SNOW_FLAKES = Array.from({ length: 46 }, (_, i) => {
  const seed = (i + 1) * 5381 + 33131;
  const r1 = ((seed * 19) % 1000) / 1000;
  const r2 = ((seed * 37) % 1000) / 1000;
  const r3 = ((seed * 61) % 1000) / 1000;
  return {
    x: r1,
    y: r2,
    radius: 1.8 + r3 * 3.8,
    speedY: 0.045 + r3 * 0.075,
    swayAmp: 0.008 + r1 * 0.015,
    phase: r2 * Math.PI * 2,
    alpha: 0.35 + r3 * 0.48,
  };
});

const BOKEH_ORBS = Array.from({ length: 16 }, (_, i) => {
  const seed = (i + 1) * 4219 + 19381;
  const r1 = ((seed * 13) % 1000) / 1000;
  const r2 = ((seed * 29) % 1000) / 1000;
  const r3 = ((seed * 53) % 1000) / 1000;
  return {
    x: r1,
    y: r2,
    radiusRatio: 0.022 + r3 * 0.048,
    speedY: -0.008 - r3 * 0.014,
    speedX: (r1 - 0.5) * 0.008,
    alpha: 0.07 + r3 * 0.09,
    warm: i % 3 !== 0,
  };
});

const FIREFLIES = Array.from({ length: 24 }, (_, i) => {
  const seed = (i + 1) * 3571 + 14411;
  const r1 = ((seed * 17) % 1000) / 1000;
  const r2 = ((seed * 43) % 1000) / 1000;
  const r3 = ((seed * 73) % 1000) / 1000;
  return {
    x: r1,
    y: r2,
    radius: 2.0 + r3 * 2.6,
    speedY: -0.012 - r3 * 0.018,
    swayX: (r2 - 0.5) * 0.018,
    phase: r3 * Math.PI * 2,
  };
});

function getMediaDims(el: MediaElement): { width: number; height: number; ready: boolean } {
  if (el instanceof HTMLVideoElement) {
    return {
      width: el.videoWidth,
      height: el.videoHeight,
      ready: el.readyState >= 2 && el.videoWidth > 0,
    };
  }
  return {
    width: el.naturalWidth,
    height: el.naturalHeight,
    ready: el.complete && el.naturalWidth > 0,
  };
}

function getMoodFilterCss(mood: ColorMoodKey): string {
  switch (mood) {
    case 'vintage-amber':
      return 'contrast(1.08) saturate(0.92) sepia(0.18)';
    case 'noir-bw':
      return 'grayscale(1) contrast(1.24) brightness(0.97)';
    case 'moody-teal':
      return 'contrast(1.10) saturate(0.75) hue-rotate(8deg)';
    case 'golden-sunset':
      return 'contrast(1.08) saturate(1.18) sepia(0.14)';
    case 'matte-film':
      return 'contrast(0.94) saturate(0.85) brightness(1.03)';
    case 'sad-rainy-gray':
      return 'grayscale(0.58) contrast(1.12) brightness(0.90)';
    case 'deep-sad-blue':
      return 'contrast(1.14) saturate(0.68) brightness(0.88)';
    case 'old-sepia-fade':
      return 'sepia(0.48) contrast(0.95) brightness(0.96) saturate(0.82)';
    case 'lofi-dream':
      return 'contrast(1.04) saturate(1.12) hue-rotate(-10deg)';
    default:
      return 'none';
  }
}

function drawMoodTintOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  mood: ColorMoodKey
) {
  if (mood === 'vintage-amber') {
    ctx.fillStyle = 'rgba(220, 150, 70, 0.10)';
    ctx.fillRect(0, 0, w, h);
  } else if (mood === 'moody-teal') {
    ctx.fillStyle = 'rgba(20, 95, 130, 0.16)';
    ctx.fillRect(0, 0, w, h);
  } else if (mood === 'golden-sunset') {
    ctx.fillStyle = 'rgba(240, 135, 55, 0.12)';
    ctx.fillRect(0, 0, w, h);
  } else if (mood === 'matte-film') {
    ctx.fillStyle = 'rgba(42, 38, 34, 0.10)';
    ctx.fillRect(0, 0, w, h);
  } else if (mood === 'sad-rainy-gray') {
    ctx.fillStyle = 'rgba(58, 72, 92, 0.18)';
    ctx.fillRect(0, 0, w, h);
  } else if (mood === 'deep-sad-blue') {
    ctx.fillStyle = 'rgba(14, 34, 78, 0.22)';
    ctx.fillRect(0, 0, w, h);
  } else if (mood === 'old-sepia-fade') {
    ctx.fillStyle = 'rgba(195, 145, 85, 0.15)';
    ctx.fillRect(0, 0, w, h);
  } else if (mood === 'lofi-dream') {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, 'rgba(147, 51, 234, 0.12)');
    grad.addColorStop(1, 'rgba(244, 114, 182, 0.10)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }
}

let blurOffscreenCanvas: HTMLCanvasElement | null = null;

interface CachedImageBitmap {
  key: string;
  canvas: HTMLCanvasElement;
}

const filteredImageCache = new WeakMap<HTMLImageElement, CachedImageBitmap>();
const blurredBgCache = new WeakMap<HTMLImageElement, CachedImageBitmap>();
const vignetteOverlayCache = new Map<string, HTMLCanvasElement>();

function getVignetteAndScrimOverlay(w: number, h: number): HTMLCanvasElement | null {
  const key = `${w}x${h}`;
  const hit = vignetteOverlayCache.get(key);
  if (hit) return hit;

  const overlay = document.createElement('canvas');
  overlay.width = w;
  overlay.height = h;
  const oCtx = overlay.getContext('2d');
  if (!oCtx) return null;

  const vignette = oCtx.createRadialGradient(
    w / 2,
    h / 2,
    Math.min(w, h) * 0.25,
    w / 2,
    h / 2,
    Math.max(w, h) * 0.78
  );
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.62)');
  oCtx.fillStyle = vignette;
  oCtx.fillRect(0, 0, w, h);

  const bottomScrim = oCtx.createLinearGradient(0, h * 0.52, 0, h);
  bottomScrim.addColorStop(0, 'rgba(0,0,0,0)');
  bottomScrim.addColorStop(1, 'rgba(5,8,15,0.74)');
  oCtx.fillStyle = bottomScrim;
  oCtx.fillRect(0, h * 0.52, w, h * 0.48);

  vignetteOverlayCache.set(key, overlay);
  return overlay;
}

function getPreFilteredImageSource(
  el: HTMLImageElement,
  cropX: number,
  cropY: number,
  cropW: number,
  cropH: number,
  filterCss: string
): { source: HTMLCanvasElement; sw: number; sh: number } | null {
  const maxDim = 2160;
  const downscale = Math.min(1, maxDim / Math.max(cropW, cropH));
  const targetW = Math.max(20, Math.round(cropW * downscale));
  const targetH = Math.max(20, Math.round(cropH * downscale));
  const key = `${filterCss}|${targetW}x${targetH}|${cropX.toFixed(1)},${cropY.toFixed(1)}:${cropW.toFixed(1)}x${cropH.toFixed(1)}`;
  const cached = filteredImageCache.get(el);
  if (cached && cached.key === key) {
    return { source: cached.canvas, sw: cached.canvas.width, sh: cached.canvas.height };
  }

  const c = document.createElement('canvas');
  c.width = targetW;
  c.height = targetH;
  const cCtx = c.getContext('2d');
  if (!cCtx) return null;

  if (filterCss !== 'none') {
    cCtx.filter = filterCss;
  }
  cCtx.drawImage(el, cropX, cropY, cropW, cropH, 0, 0, targetW, targetH);
  filteredImageCache.set(el, { key, canvas: c });
  return { source: c, sw: targetW, sh: targetH };
}

function drawBlurredBgLayer(
  ctx: CanvasRenderingContext2D,
  el: MediaElement,
  cropX: number,
  cropY: number,
  cropW: number,
  cropH: number,
  w: number,
  h: number,
  filterCss: string
) {
  const smallW = Math.max(90, Math.round(w / 6));
  const smallH = Math.max(90, Math.round(h / 6));

  if (el instanceof HTMLImageElement) {
    const bgKey = `${smallW}x${smallH}|${filterCss}|${cropX.toFixed(1)},${cropY.toFixed(1)}:${cropW.toFixed(1)}x${cropH.toFixed(1)}`;
    const cached = blurredBgCache.get(el);
    if (cached && cached.key === bgKey) {
      ctx.drawImage(cached.canvas, 0, 0, w, h);
      return;
    }
    const c = document.createElement('canvas');
    c.width = smallW;
    c.height = smallH;
    const bCtx = c.getContext('2d');
    if (bCtx) {
      bCtx.filter = `blur(5px) brightness(0.56) ${filterCss === 'none' ? '' : filterCss}`.trim();
      const bgRatio = cropW / cropH;
      const dstRatio = smallW / smallH;
      let bgW = smallW;
      let bgH = smallH;
      if (bgRatio > dstRatio) {
        bgH = smallH * 1.15;
        bgW = bgH * bgRatio;
      } else {
        bgW = smallW * 1.15;
        bgH = bgW / bgRatio;
      }
      bCtx.drawImage(el, cropX, cropY, cropW, cropH, (smallW - bgW) / 2, (smallH - bgH) / 2, bgW, bgH);
      blurredBgCache.set(el, { key: bgKey, canvas: c });
      ctx.drawImage(c, 0, 0, w, h);
      return;
    }
  }

  if (!blurOffscreenCanvas) {
    blurOffscreenCanvas = document.createElement('canvas');
  }
  if (blurOffscreenCanvas.width !== smallW || blurOffscreenCanvas.height !== smallH) {
    blurOffscreenCanvas.width = smallW;
    blurOffscreenCanvas.height = smallH;
  }
  const bCtx = blurOffscreenCanvas.getContext('2d');
  if (bCtx) {
    bCtx.clearRect(0, 0, smallW, smallH);
    bCtx.save();
    bCtx.filter = `blur(5px) brightness(0.56) ${filterCss === 'none' ? '' : filterCss}`.trim();
    const bgRatio = cropW / cropH;
    const dstRatio = smallW / smallH;
    let bgW = smallW;
    let bgH = smallH;
    if (bgRatio > dstRatio) {
      bgH = smallH * 1.15;
      bgW = bgH * bgRatio;
    } else {
      bgW = smallW * 1.15;
      bgH = bgW / bgRatio;
    }
    bCtx.drawImage(el, cropX, cropY, cropW, cropH, (smallW - bgW) / 2, (smallH - bgH) / 2, bgW, bgH);
    bCtx.restore();
    ctx.drawImage(blurOffscreenCanvas, 0, 0, w, h);
  }
}

function drawMediaSceneLayer(
  ctx: CanvasRenderingContext2D,
  el: MediaElement,
  w: number,
  h: number,
  scale: number,
  panX: number,
  panY: number,
  alpha: number,
  settings: ViralSettings
) {
  const { width: srcW, height: srcH, ready } = getMediaDims(el);
  if (!ready) return;

  const { cropX, cropY, cropW, cropH } = computeCenteredCropRect(
    srcW,
    srcH,
    settings.hideFlowWatermark,
    settings.hideFlowWatermarkPct
  );

  ctx.save();
  ctx.globalAlpha = alpha;
  const filterCss = getMoodFilterCss(settings.colorMood);
  const preFiltered =
    el instanceof HTMLImageElement
      ? getPreFilteredImageSource(el, cropX, cropY, cropW, cropH, filterCss)
      : null;

  const drawSrc: CanvasImageSource = preFiltered ? preFiltered.source : el;
  const drawSrcX = preFiltered ? 0 : cropX;
  const drawSrcY = preFiltered ? 0 : cropY;
  const drawSrcW = preFiltered ? preFiltered.sw : cropW;
  const drawSrcH = preFiltered ? preFiltered.sh : cropH;
  const needsLiveFilter = !preFiltered && filterCss !== 'none';

  if (settings.layoutMode === 'quote-card') {
    // 1. Soft blurred backdrop
    drawBlurredBgLayer(ctx, el, cropX, cropY, cropW, cropH, w, h, filterCss);

    // 2. Editorial Magazine / Polaroid Card Frame with crisp photo top & clean dark text lower bed
    const cardW = w * 0.88;
    const cardH = settings.aspectRatio === '16:9' ? h * 0.78 : h * 0.74;
    const cardX = (w - cardW) / 2;
    const cardY = (h - cardH) / 2;
    const cardR = Math.round(22 * (w / 1080));

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.58)';
    ctx.shadowBlur = 32 * (w / 1080);
    ctx.shadowOffsetY = 12 * (w / 1080);
    ctx.fillStyle = 'rgba(11, 15, 23, 0.94)';
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, cardR);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = Math.max(1.5, 2.2 * (w / 1080));
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
    ctx.stroke();
    ctx.restore();

    const pad = Math.round(22 * (w / 1080));
    const mediaX = cardX + pad;
    const mediaY = cardY + pad;
    const mediaW = cardW - pad * 2;
    const mediaH =
      settings.aspectRatio === '16:9' ? cardH * 0.48 : cardH * 0.46;
    const mediaR = Math.round(14 * (w / 1080));

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(mediaX, mediaY, mediaW, mediaH, mediaR);
    ctx.clip();
    if (needsLiveFilter) ctx.filter = filterCss;
    const imgRatio = cropW / cropH;
    const dstRatio = mediaW / mediaH;
    let drawW: number;
    let drawH: number;
    if (imgRatio > dstRatio) {
      drawH = mediaH * scale;
      drawW = drawH * imgRatio;
    } else {
      drawW = mediaW * scale;
      drawH = drawW / imgRatio;
    }
    const mx = mediaX + (mediaW - drawW) / 2 + panX * mediaW;
    const my = mediaY + (mediaH - drawH) / 2 + panY * mediaH;
    ctx.drawImage(drawSrc, drawSrcX, drawSrcY, drawSrcW, drawSrcH, mx, my, drawW, drawH);
    ctx.restore();

    // Subtle editorial quotation mark ornament just below photo
    ctx.save();
    ctx.fillStyle = 'rgba(245, 158, 11, 0.35)';
    const qSize = Math.round(54 * (w / 1080));
    ctx.font = `italic 700 ${qSize}px "Lora", Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('“', w / 2, mediaY + mediaH + qSize * 0.45);
    ctx.restore();
  } else if (settings.layoutMode === 'blur-frame') {
    // 1. Blurred darkened background (cached per image/mood for static images)
    drawBlurredBgLayer(ctx, el, cropX, cropY, cropW, cropH, w, h, filterCss);

    // 2. Centered foreground crisp frame with amber accent border
    const maxFgW = w * 0.86;
    const maxFgH = h * 0.52;
    const fitScale = Math.min(maxFgW / cropW, maxFgH / cropH);
    const fgW = Math.max(40, cropW * fitScale);
    const fgH = Math.max(40, cropH * fitScale);
    const x0 = (w - fgW) / 2;
    const y0 = (h - fgH) / 2 - h * 0.02;

    const borderW = Math.max(2, Math.round(4 * (w / 1080)));
    ctx.fillStyle = 'rgba(245, 158, 11, 0.85)';
    ctx.fillRect(x0 - borderW, y0 - borderW, fgW + borderW * 2, fgH + borderW * 2);

    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, y0, fgW, fgH);
    ctx.clip();
    if (needsLiveFilter) ctx.filter = filterCss;
    const zoomedW = fgW * scale;
    const zoomedH = fgH * scale;
    const zx = x0 + (fgW - zoomedW) / 2 + panX * fgW;
    const zy = y0 + (fgH - zoomedH) / 2 + panY * fgH;
    ctx.drawImage(drawSrc, drawSrcX, drawSrcY, drawSrcW, drawSrcH, zx, zy, zoomedW, zoomedH);
    ctx.restore();
  } else {
    if (needsLiveFilter) ctx.filter = filterCss;
    const imgRatio = cropW / cropH;
    const dstRatio = w / h;
    let drawW: number;
    let drawH: number;
    if (imgRatio > dstRatio) {
      drawH = h * scale;
      drawW = drawH * imgRatio;
    } else {
      drawW = w * scale;
      drawH = drawW / imgRatio;
    }
    const x = (w - drawW) / 2 + panX * w;
    const y = (h - drawH) / 2 + panY * h;
    ctx.drawImage(drawSrc, drawSrcX, drawSrcY, drawSrcW, drawSrcH, x, y, drawW, drawH);
  }

  ctx.restore();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const test = `${current} ${words[i]}`;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

export function renderVideoFrame(
  ctx: CanvasRenderingContext2D,
  scenes: SceneItem[],
  mediaCache: Map<string, MediaElement>,
  currentTime: number,
  totalDuration: number,
  settings: ViralSettings,
  options: FrameRenderOptions = {}
) {
  const baseDim = ASPECT_RATIOS[settings.aspectRatio];
  const w = ctx.canvas.width > 0 ? ctx.canvas.width : baseDim.width;
  const h = ctx.canvas.height > 0 ? ctx.canvas.height : baseDim.height;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#070A10';
  ctx.fillRect(0, 0, w, h);

  if (scenes.length === 0) return;

  const safeTime = Math.max(0, Math.min(totalDuration, currentTime));
  const forThumbnail = Boolean(options.forThumbnail);
  const stillImageMode = Boolean(options.stillImageMode);
  const isStillFrame = forThumbnail || stillImageMode;
  const effectTime = stillImageMode && safeTime === 0 ? 0.98 : safeTime;

  let activeIdx = scenes.findIndex(
    (s) => safeTime >= s.startTime && safeTime < s.endTime
  );
  if (activeIdx === -1) activeIdx = scenes.length - 1;

  const activeScene = scenes[activeIdx];
  const sceneElapsed = safeTime - activeScene.startTime;
  const progress = activeScene.duration > 0 ? sceneElapsed / activeScene.duration : 0;

  const kb =
    !isStillFrame && settings.kenBurnsEnabled && activeScene.media.kind === 'image'
      ? computeKenBurnsTransform(progress, activeScene.kenBurnsMode)
      : { scale: 1.0, panX: 0, panY: 0 };

  const activeEl = mediaCache.get(activeScene.media.url);
  const rawTransDur = Number.isFinite(settings.transitionDurationSec)
    ? settings.transitionDurationSec
    : 0.45;
  const transDur =
    settings.transitionStyle === 'none'
      ? 0
      : Math.max(0.2, Math.min(1.2, rawTransDur));
  const inTransition =
    !isStillFrame &&
    transDur > 0 &&
    activeIdx > 0 &&
    sceneElapsed < transDur;

  if (inTransition) {
    const tProgress = Math.max(0, Math.min(1, sceneElapsed / transDur));
    const eased = 1 - Math.pow(1 - tProgress, 3);
    const prevScene = scenes[activeIdx - 1];
    const prevEl = mediaCache.get(prevScene.media.url);
    const prevKb =
      settings.kenBurnsEnabled && prevScene.media.kind === 'image'
        ? computeKenBurnsTransform(1, prevScene.kenBurnsMode)
        : { scale: 1.0, panX: 0, panY: 0 };

    if (settings.transitionStyle === 'fade') {
      if (activeEl) drawMediaSceneLayer(ctx, activeEl, w, h, kb.scale, kb.panX, kb.panY, 1, settings);
      if (prevEl) {
        drawMediaSceneLayer(ctx, prevEl, w, h, prevKb.scale, prevKb.panX, prevKb.panY, 1 - eased, settings);
      }
    } else if (settings.transitionStyle === 'zoom-dissolve') {
      if (activeEl) {
        const inScale = kb.scale * (1 + (1 - eased) * 0.08);
        drawMediaSceneLayer(ctx, activeEl, w, h, inScale, kb.panX, kb.panY, 1, settings);
      }
      if (prevEl) {
        const outScale = prevKb.scale * (1 + eased * 0.09);
        drawMediaSceneLayer(ctx, prevEl, w, h, outScale, prevKb.panX, prevKb.panY, 1 - eased, settings);
      }
    } else if (settings.transitionStyle === 'fadeblack') {
      if (tProgress < 0.5) {
        if (prevEl) drawMediaSceneLayer(ctx, prevEl, w, h, prevKb.scale, prevKb.panX, prevKb.panY, 1, settings);
        ctx.fillStyle = `rgba(0,0,0,${tProgress * 2})`;
        ctx.fillRect(0, 0, w, h);
      } else {
        if (activeEl) drawMediaSceneLayer(ctx, activeEl, w, h, kb.scale, kb.panX, kb.panY, 1, settings);
        ctx.fillStyle = `rgba(0,0,0,${(1 - tProgress) * 2})`;
        ctx.fillRect(0, 0, w, h);
      }
    } else if (settings.transitionStyle === 'blur-flash') {
      if (tProgress < 0.5) {
        if (prevEl) {
          drawMediaSceneLayer(
            ctx,
            prevEl,
            w,
            h,
            prevKb.scale * (1 + tProgress * 0.06),
            prevKb.panX,
            prevKb.panY,
            1,
            settings
          );
        }
        ctx.fillStyle = `rgba(255,248,230,${Math.min(0.85, tProgress * 1.7)})`;
        ctx.fillRect(0, 0, w, h);
      } else {
        if (activeEl) {
          drawMediaSceneLayer(
            ctx,
            activeEl,
            w,
            h,
            kb.scale * (1 + (1 - tProgress) * 0.06),
            kb.panX,
            kb.panY,
            1,
            settings
          );
        }
        ctx.fillStyle = `rgba(255,248,230,${Math.min(0.85, (1 - tProgress) * 1.7)})`;
        ctx.fillRect(0, 0, w, h);
      }
    } else if (settings.transitionStyle === 'slide-up') {
      if (prevEl) {
        ctx.save();
        ctx.translate(0, -eased * h);
        drawMediaSceneLayer(ctx, prevEl, w, h, prevKb.scale, prevKb.panX, prevKb.panY, 1, settings);
        ctx.restore();
      }
      if (activeEl) {
        ctx.save();
        ctx.translate(0, (1 - eased) * h);
        drawMediaSceneLayer(ctx, activeEl, w, h, kb.scale, kb.panX, kb.panY, 1, settings);
        ctx.restore();
      }
    } else if (settings.transitionStyle === 'smoothleft') {
      if (prevEl) {
        ctx.save();
        ctx.translate(-eased * w, 0);
        drawMediaSceneLayer(ctx, prevEl, w, h, prevKb.scale, prevKb.panX, prevKb.panY, 1, settings);
        ctx.restore();
      }
      if (activeEl) {
        ctx.save();
        ctx.translate((1 - eased) * w, 0);
        drawMediaSceneLayer(ctx, activeEl, w, h, kb.scale, kb.panX, kb.panY, 1, settings);
        ctx.restore();
      }
    } else if (settings.transitionStyle === 'circleopen') {
      if (prevEl) drawMediaSceneLayer(ctx, prevEl, w, h, prevKb.scale, prevKb.panX, prevKb.panY, 1, settings);
      if (activeEl) {
        ctx.save();
        ctx.beginPath();
        const maxR = Math.hypot(w / 2, h / 2);
        ctx.arc(w / 2, h / 2, maxR * eased, 0, Math.PI * 2);
        ctx.clip();
        drawMediaSceneLayer(ctx, activeEl, w, h, kb.scale, kb.panX, kb.panY, 1, settings);
        ctx.restore();
      }
    }
  } else if (activeEl) {
    drawMediaSceneLayer(ctx, activeEl, w, h, kb.scale, kb.panX, kb.panY, 1, settings);
  }

  // Infinite Loop seamless blend back into Scene 1 during final 0.45s
  if (
    !isStillFrame &&
    settings.infiniteLoopEnabled &&
    scenes.length > 1 &&
    totalDuration > 1.2
  ) {
    const loopFade = Math.min(0.45, totalDuration * 0.15);
    if (safeTime >= totalDuration - loopFade) {
      const firstEl = mediaCache.get(scenes[0].media.url);
      if (firstEl) {
        const alpha = (safeTime - (totalDuration - loopFade)) / loopFade;
        const firstKb = settings.kenBurnsEnabled
          ? computeKenBurnsTransform(0, scenes[0].kenBurnsMode)
          : { scale: 1.0, panX: 0, panY: 0 };
        drawMediaSceneLayer(
          ctx,
          firstEl,
          w,
          h,
          firstKb.scale,
          firstKb.panX,
          firstKb.panY,
          Math.max(0, Math.min(1, alpha)),
          settings
        );
      }
    }
  }

  // Color Mood Tint
  drawMoodTintOverlay(ctx, w, h, settings.colorMood);

  // Anti-shadowban subtle micro-variation when rendering
  if (settings.antiShadowbanEnabled && options.antiShadowbanSeed) {
    const shift = ((options.antiShadowbanSeed % 100) / 100 - 0.5) * 0.02;
    if (shift > 0) {
      ctx.fillStyle = `rgba(255,255,255,${shift.toFixed(4)})`;
      ctx.fillRect(0, 0, w, h);
    } else if (shift < 0) {
      ctx.fillStyle = `rgba(0,0,0,${Math.abs(shift).toFixed(4)})`;
      ctx.fillRect(0, 0, w, h);
    }
  }

  // Dark overlay
  if (settings.darkOverlay > 0) {
    ctx.fillStyle = `rgba(5, 8, 15, ${settings.darkOverlay})`;
    ctx.fillRect(0, 0, w, h);
  }

  // Cinematic vignette + bottom readability scrim (cached per resolution)
  const vignetteScrimOverlay = getVignetteAndScrimOverlay(w, h);
  if (vignetteScrimOverlay) {
    ctx.drawImage(vignetteScrimOverlay, 0, 0);
  }

  // Atmosphere Effects (Rain, Storm Rain, Snow, Golden Dust, Bokeh, Fireflies)
  if (!forThumbnail && settings.atmosphereEffect === 'golden-dust') {
    ctx.save();
    for (const p of PARTICLES) {
      const px = (((p.x + effectTime * p.speedX) % 1) + 1) % 1;
      const py = (((p.y + effectTime * p.speedY) % 1) + 1) % 1;
      ctx.beginPath();
      ctx.arc(px * w, py * h, p.radius * (w / 1080), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 215, 110, ${p.alpha})`;
      ctx.fill();
    }
    ctx.restore();
  } else if (!forThumbnail && settings.atmosphereEffect === 'rain') {
    ctx.save();
    ctx.lineWidth = Math.max(1, 1.5 * (w / 1080));
    for (const d of RAIN_DROPS) {
      const rx = (((d.x - effectTime * 0.14) % 1) + 1) % 1;
      const ry = (((d.y + effectTime * d.speedY) % 1) + 1) % 1;
      const x1 = rx * w;
      const y1 = ry * h;
      const dx = -d.len * 0.16 * w;
      const dy = d.len * h;
      ctx.strokeStyle = `rgba(200, 220, 240, ${d.alpha})`;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x1 + dx, y1 + dy);
      ctx.stroke();
    }
    ctx.restore();
  } else if (!forThumbnail && settings.atmosphereEffect === 'heavy-rain') {
    ctx.save();
    const mist = ctx.createLinearGradient(0, h * 0.68, 0, h);
    mist.addColorStop(0, 'rgba(180, 205, 235, 0)');
    mist.addColorStop(1, 'rgba(180, 205, 235, 0.09)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, h * 0.68, w, h * 0.32);

    ctx.lineWidth = Math.max(1.2, 1.9 * (w / 1080));
    for (const d of HEAVY_RAIN_DROPS) {
      const rx = (((d.x - effectTime * 0.22) % 1) + 1) % 1;
      const ry = (((d.y + effectTime * d.speedY) % 1) + 1) % 1;
      const x1 = rx * w;
      const y1 = ry * h;
      const dx = -d.len * 0.22 * w;
      const dy = d.len * h;
      ctx.strokeStyle = `rgba(205, 225, 248, ${d.alpha})`;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x1 + dx, y1 + dy);
      ctx.stroke();
    }
    ctx.restore();
  } else if (!forThumbnail && settings.atmosphereEffect === 'snow') {
    ctx.save();
    for (const f of SNOW_FLAKES) {
      const sx =
        (((f.x + Math.sin(effectTime * 1.4 + f.phase) * f.swayAmp) % 1) + 1) % 1;
      const sy = (((f.y + effectTime * f.speedY) % 1) + 1) % 1;
      ctx.beginPath();
      ctx.arc(sx * w, sy * h, f.radius * (w / 1080), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(241, 248, 255, ${f.alpha})`;
      ctx.fill();
    }
    ctx.restore();
  } else if (!forThumbnail && settings.atmosphereEffect === 'bokeh') {
    ctx.save();
    for (const orb of BOKEH_ORBS) {
      const bx = (((orb.x + effectTime * orb.speedX) % 1) + 1) % 1;
      const by = (((orb.y + effectTime * orb.speedY) % 1) + 1) % 1;
      const cx = bx * w;
      const cy = by * h;
      const rad = orb.radiusRatio * Math.min(w, h);
      const grad = ctx.createRadialGradient(cx, cy, rad * 0.1, cx, cy, rad);
      const col = orb.warm ? '253, 210, 140' : '165, 215, 255';
      grad.addColorStop(0, `rgba(${col}, ${(orb.alpha * 1.15).toFixed(3)})`);
      grad.addColorStop(0.7, `rgba(${col}, ${(orb.alpha * 0.55).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${col}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (!forThumbnail && settings.atmosphereEffect === 'fireflies') {
    ctx.save();
    for (const ff of FIREFLIES) {
      const fx =
        (((ff.x + Math.cos(effectTime * 0.9 + ff.phase) * ff.swayX) % 1) + 1) % 1;
      const fy = (((ff.y + effectTime * ff.speedY) % 1) + 1) % 1;
      const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(effectTime * 2.8 + ff.phase));
      const cx = fx * w;
      const cy = fy * h;
      const r = ff.radius * (w / 1080);
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 3.4);
      glow.addColorStop(0, `rgba(254, 240, 138, ${(0.85 * pulse).toFixed(3)})`);
      glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Film & Trending Overlay Filters (Film Grain, Old Film, VHS 90s, Sad Vignette, Light Leak, Glitch)
  const overlayFilter =
    settings.filmOverlayFilter ?? (settings.filmGrainEnabled ? 'film-grain' : 'none');
  const shouldDrawGrain =
    !forThumbnail &&
    (settings.filmGrainEnabled ||
      overlayFilter === 'film-grain' ||
      overlayFilter === 'old-film');

  if (shouldDrawGrain) {
    ctx.save();
    const frameTick = Math.floor(effectTime * 24);
    const grainCount = overlayFilter === 'old-film' ? 125 : 95;
    for (let g = 0; g < grainCount; g++) {
      const gx = (((g * 173 + frameTick * 97) % 997) / 997) * w;
      const gy = (((g * 313 + frameTick * 53) % 991) / 991) * h;
      ctx.fillStyle =
        g % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)';
      ctx.fillRect(gx, gy, 2 * (w / 1080), 2 * (w / 1080));
    }
    ctx.restore();
  }

  if (overlayFilter === 'sad-vignette') {
    ctx.save();
    const deepVig = ctx.createRadialGradient(
      w / 2,
      h / 2,
      Math.min(w, h) * 0.2,
      w / 2,
      h / 2,
      Math.max(w, h) * 0.68
    );
    deepVig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    deepVig.addColorStop(1, 'rgba(2, 6, 16, 0.56)');
    ctx.fillStyle = deepVig;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  } else if (overlayFilter === 'light-leak') {
    ctx.save();
    const breath = forThumbnail ? 0.22 : 0.16 + 0.08 * Math.sin(effectTime * 1.4);
    const leak = ctx.createRadialGradient(w * 0.92, h * 0.14, 0, w * 0.92, h * 0.14, w * 0.72);
    leak.addColorStop(0, `rgba(255, 165, 85, ${(breath * 1.35).toFixed(3)})`);
    leak.addColorStop(0.45, `rgba(251, 113, 133, ${(breath * 0.7).toFixed(3)})`);
    leak.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = leak;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  } else if (!forThumbnail && overlayFilter === 'old-film') {
    ctx.save();
    // Subtle vintage gate exposure flicker
    const flicker = Math.sin(effectTime * 21.7) * Math.cos(effectTime * 9.3);
    if (flicker > 0.45) {
      ctx.fillStyle = 'rgba(255, 240, 210, 0.035)';
      ctx.fillRect(0, 0, w, h);
    } else if (flicker < -0.5) {
      ctx.fillStyle = 'rgba(15, 10, 5, 0.045)';
      ctx.fillRect(0, 0, w, h);
    }
    // Animated vertical film scratches
    const scratchTick = Math.floor(effectTime * 12);
    ctx.lineWidth = Math.max(1, 1.3 * (w / 1080));
    for (let s = 0; s < 3; s++) {
      const sx = (((scratchTick * 197 + s * 359) % 890) / 1000 + 0.05) * w;
      ctx.strokeStyle =
        s % 2 === 0 ? 'rgba(255, 244, 214, 0.16)' : 'rgba(20, 15, 10, 0.18)';
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx + ((s - 1) * 4 * w) / 1080, h);
      ctx.stroke();
    }
    // Dust specks
    for (let d = 0; d < 6; d++) {
      const dx = (((scratchTick * 271 + d * 431) % 970) / 1000 + 0.015) * w;
      const dy = (((scratchTick * 149 + d * 613) % 960) / 1000 + 0.02) * h;
      ctx.fillStyle = 'rgba(255, 244, 220, 0.18)';
      ctx.beginPath();
      ctx.arc(dx, dy, (1.5 + (d % 3)) * (w / 1080), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (!forThumbnail && overlayFilter === 'vhs-retro') {
    ctx.save();
    // Crisp horizontal scanlines
    const step = Math.max(4, Math.round(7 * (w / 1080)));
    ctx.fillStyle = 'rgba(0, 0, 0, 0.11)';
    for (let sy = 0; sy < h; sy += step) {
      ctx.fillRect(0, sy, w, Math.max(1, Math.round(1.5 * (w / 1080))));
    }
    // Scrolling VHS tracking shimmer band
    const bandY = (((effectTime * 0.24) % 1.15) - 0.08) * h;
    const bandH = Math.max(14, Math.round(h * 0.036));
    ctx.fillStyle = 'rgba(56, 189, 248, 0.07)';
    ctx.fillRect(0, bandY - 2, w, bandH);
    ctx.fillStyle = 'rgba(244, 63, 94, 0.06)';
    ctx.fillRect(0, bandY + 3, w, bandH * 0.75);
    ctx.restore();
  } else if (!forThumbnail && overlayFilter === 'tiktok-glitch') {
    const phase = (effectTime * 1.9) % 1;
    if (phase > 0.84) {
      ctx.save();
      const glitchTick = Math.floor(effectTime * 30);
      for (let b = 0; b < 5; b++) {
        const by = (((glitchTick * 137 + b * 241) % 880) / 1000 + 0.06) * h;
        const bh = Math.max(4, ((b % 3) + 1) * 7 * (w / 1080));
        const shift = ((b % 2 === 0 ? 1 : -1) * 14 * w) / 1080;
        ctx.fillStyle =
          b % 2 === 0 ? 'rgba(34, 211, 238, 0.18)' : 'rgba(244, 63, 94, 0.18)';
        ctx.fillRect(Math.max(0, shift), by, w - Math.abs(shift), bh);
      }
      ctx.restore();
    }
  }

  // Cinema Letterbox bars
  if (settings.letterboxEnabled) {
    const barH = Math.round(h * 0.065);
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, barH);
    ctx.fillRect(0, h - barH, w, barH);
  }

  // Series Badge (Top-Left)
  if (!isStillFrame && options.seriesBadge) {
    ctx.save();
    const bFontSize = Math.round(36 * (w / 1080));
    const chromeFontSpec = resolveElementFontSpec({
      slot: 'chrome',
      settings,
      preferBold: true,
      preferItalic: false,
    });
    ctx.font = chromeFontSpec.fontString(bFontSize);
    const padX = Math.round(24 * (w / 1080));
    const padY = Math.round(12 * (w / 1080));
    const tw = ctx.measureText(options.seriesBadge).width;
    const bx = Math.round(38 * (w / 1080));
    const by = Math.round(h * 0.045);
    ctx.fillStyle = 'rgba(220, 38, 38, 0.92)';
    ctx.beginPath();
    ctx.roundRect(bx, by, tw + padX * 2, bFontSize + padY * 2, 10 * (w / 1080));
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.textBaseline = 'middle';
    ctx.fillText(options.seriesBadge, bx + padX, by + (bFontSize + padY * 2) / 2);
    ctx.restore();
  }

  // CTA Outro bounds (final ctaDuration seconds, skipped on thumbnail, still image & infinite loop)
  const ctaDur =
    options.ctaDuration ??
    (settings.ctaEnabled && !settings.infiniteLoopEnabled ? settings.ctaDuration : 0);
  const ctaText = (options.ctaText ?? settings.ctaText).trim();
  const inCtaOutro =
    !isStillFrame &&
    ctaDur > 0 &&
    Boolean(ctaText) &&
    totalDuration > ctaDur &&
    safeTime >= totalDuration - ctaDur;

  // Hook Title (First N seconds or pinned static across whole video/photo)
  const hookTrimmed = (options.hookTextOverride ?? settings.hookText).trim();
  const showHook = forThumbnail
    ? Boolean(hookTrimmed)
    : stillImageMode
    ? settings.hookEnabled && Boolean(hookTrimmed)
    : settings.hookEnabled &&
      Boolean(hookTrimmed) &&
      !inCtaOutro &&
      (settings.hookAlwaysVisible || safeTime <= settings.hookDuration);

  let hookBoxBottom = 0;

  if (showHook) {
    let hookAlpha = 1;
    if (!isStillFrame && !settings.hookAlwaysVisible && safeTime > settings.hookDuration - 0.4) {
      hookAlpha = Math.max(0, (settings.hookDuration - safeTime) / 0.4);
    }
    const hStyle = settings.hookStyle || 'capcut-dark-gold';
    const hookPxBase = resolveHookFontPx(settings);
    const hScale = hookPxBase / 44;
    const hPos = settings.hookPosition || 'top';

    ctx.save();
    ctx.globalAlpha = hookAlpha;

    const baseHookPx = (forThumbnail ? hookPxBase * (54 / 44) : hookPxBase) * (w / 1080);
    const hookFontSize = Math.round(baseHookPx);
    const hookFontSpec = resolveElementFontSpec({
      slot: 'hook',
      settings,
      preferBold: true,
    });
    ctx.font = hookFontSpec.fontString(hookFontSize);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const hookLines = wrapTextLines(ctx, hookTrimmed, w * 0.82).slice(0, 3);
    const lineHeight = hookFontSize * 1.28;
    const boxPadY = Math.round(20 * hScale * (w / 1080));
    const boxH = hookLines.length * lineHeight + boxPadY * 2;
    const maxLineW = Math.max(...hookLines.map((l) => ctx.measureText(l).width), 40);
    const boxW = Math.min(w * 0.9, maxLineW + 76 * hScale * (w / 1080));
    const boxX = (w - boxW) / 2;

    let boxY: number;
    if (forThumbnail) {
      boxY = (h - boxH) / 2;
    } else {
      const fallbackHookY =
        hPos === 'center'
          ? 0.44
          : hPos === 'upper-mid'
          ? settings.aspectRatio === '16:9'
            ? 0.16
            : 0.22
          : settings.aspectRatio === '16:9'
          ? 0.08
          : 0.11;
      const targetTop = h * clampHookY(settings.hookY, fallbackHookY);
      boxY = Math.max(12 * (w / 1080), Math.min(h - boxH - 12 * (w / 1080), targetTop));
    }
    hookBoxBottom = boxY + boxH;

    const radius = 16 * (w / 1080);

    if (hStyle === 'capcut-yellow-tag') {
      // Slightly tilted bright yellow CapCut sticker card with dark shadow
      ctx.save();
      const cx = boxX + boxW / 2;
      const cy = boxY + boxH / 2;
      ctx.translate(cx, cy);
      ctx.rotate(-0.018);
      ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
      ctx.shadowBlur = 18 * (w / 1080);
      ctx.shadowOffsetY = 6 * (w / 1080);
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.roundRect(-boxW / 2, -boxH / 2, boxW, boxH, 14 * (w / 1080));
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = '#09090B';
      hookLines.forEach((ln, idx) => {
        const ly = -boxH / 2 + boxPadY + lineHeight * (idx + 0.5);
        ctx.fillText(ln, 0, ly);
      });
      ctx.restore();
    } else if (hStyle === 'capcut-red-news') {
      // Bold red breaking/hot CapCut badge
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
      ctx.shadowBlur = 20 * (w / 1080);
      ctx.shadowOffsetY = 6 * (w / 1080);
      const grad = ctx.createLinearGradient(boxX, boxY, boxX + boxW, boxY + boxH);
      grad.addColorStop(0, '#DC2626');
      grad.addColorStop(1, '#991B1B');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, 12 * (w / 1080));
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = 2.5 * (w / 1080);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      hookLines.forEach((ln, idx) => {
        const ly = boxY + boxPadY + lineHeight * (idx + 0.5);
        ctx.fillText(ln, w / 2, ly);
      });
      ctx.restore();
    } else if (hStyle === 'capcut-white-pill') {
      // Crisp white paper card with black typography & warm amber top accent
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
      ctx.shadowBlur = 22 * (w / 1080);
      ctx.shadowOffsetY = 8 * (w / 1080);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, 18 * (w / 1080));
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(
        boxX + boxW * 0.25,
        boxY + 6 * (w / 1080),
        boxW * 0.5,
        4 * (w / 1080)
      );
      ctx.fillStyle = '#0F172A';
      hookLines.forEach((ln, idx) => {
        const ly = boxY + boxPadY + lineHeight * (idx + 0.5);
        ctx.fillText(ln, w / 2, ly);
      });
      ctx.restore();
    } else if (hStyle === 'capcut-gold-3d') {
      // Floating borderless 3D outlined gold text (no box)
      ctx.save();
      const textGrad = ctx.createLinearGradient(0, boxY, 0, boxY + boxH);
      textGrad.addColorStop(0, '#FEF08A');
      textGrad.addColorStop(0.55, '#FACC15');
      textGrad.addColorStop(1, '#D97706');

      hookLines.forEach((ln, idx) => {
        const ly = boxY + boxPadY + lineHeight * (idx + 0.5);
        ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
        ctx.shadowBlur = 6 * (w / 1080);
        ctx.shadowOffsetY = 6 * (w / 1080);
        ctx.lineWidth = Math.max(6, hookFontSize * 0.2);
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#09090B';
        ctx.strokeText(ln, w / 2, ly);

        ctx.shadowColor = 'transparent';
        ctx.fillStyle = textGrad;
        ctx.fillText(ln, w / 2, ly);
      });
      ctx.restore();
    } else if (hStyle === 'capcut-white-shadow') {
      // Borderless & backgroundless crisp white sans text with deep shadow
      ctx.save();
      hookLines.forEach((ln, idx) => {
        const ly = boxY + boxPadY + lineHeight * (idx + 0.5);
        ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
        ctx.shadowBlur = 18 * (w / 1080);
        ctx.shadowOffsetY = 5 * (w / 1080);
        ctx.lineWidth = Math.max(2, hookFontSize * 0.06);
        ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.strokeText(ln, w / 2, ly);

        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(ln, w / 2, ly);
      });
      ctx.restore();
    } else if (hStyle === 'capcut-neon-amber') {
      // Borderless & backgroundless warm golden glow text
      ctx.save();
      hookLines.forEach((ln, idx) => {
        const ly = boxY + boxPadY + lineHeight * (idx + 0.5);
        ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
        ctx.shadowBlur = 8 * (w / 1080);
        ctx.shadowOffsetY = 4 * (w / 1080);
        ctx.fillStyle = '#F59E0B';
        ctx.fillText(ln, w / 2, ly);

        ctx.shadowColor = 'rgba(251, 191, 36, 0.9)';
        ctx.shadowBlur = 24 * (w / 1080);
        ctx.shadowOffsetY = 0;
        ctx.fillStyle = '#FEF3C7';
        ctx.fillText(ln, w / 2, ly);
      });
      ctx.restore();
    } else if (hStyle === 'capcut-red-stroke') {
      // Borderless & backgroundless white text with thick crimson stroke
      ctx.save();
      hookLines.forEach((ln, idx) => {
        const ly = boxY + boxPadY + lineHeight * (idx + 0.5);
        ctx.shadowColor = 'rgba(0, 0, 0, 0.92)';
        ctx.shadowBlur = 10 * (w / 1080);
        ctx.shadowOffsetY = 5 * (w / 1080);
        ctx.lineWidth = Math.max(6, hookFontSize * 0.19);
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#DC2626';
        ctx.strokeText(ln, w / 2, ly);

        ctx.shadowColor = 'transparent';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(ln, w / 2, ly);
      });
      ctx.restore();
    } else if (hStyle === 'capcut-clean-serif') {
      // Borderless & backgroundless editorial serif ivory text
      ctx.save();
      hookLines.forEach((ln, idx) => {
        const ly = boxY + boxPadY + lineHeight * (idx + 0.5);
        ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
        ctx.shadowBlur = 16 * (w / 1080);
        ctx.shadowOffsetY = 4 * (w / 1080);
        ctx.lineWidth = Math.max(2, hookFontSize * 0.05);
        ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.42)';
        ctx.strokeText(ln, w / 2, ly);

        ctx.fillStyle = '#FFFBEB';
        ctx.fillText(ln, w / 2, ly);
      });
      ctx.restore();
    } else if (hStyle === 'capcut-serif-quote') {
      // Frosted editorial frame with top & bottom golden hairlines
      ctx.save();
      ctx.fillStyle = 'rgba(11, 15, 23, 0.66)';
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, 10 * (w / 1080));
      ctx.fill();

      ctx.strokeStyle = 'rgba(251, 191, 36, 0.78)';
      ctx.lineWidth = 2.5 * (w / 1080);
      ctx.beginPath();
      ctx.moveTo(boxX + boxW * 0.14, boxY + 2 * (w / 1080));
      ctx.lineTo(boxX + boxW * 0.86, boxY + 2 * (w / 1080));
      ctx.moveTo(boxX + boxW * 0.14, boxY + boxH - 2 * (w / 1080));
      ctx.lineTo(boxX + boxW * 0.86, boxY + boxH - 2 * (w / 1080));
      ctx.stroke();

      ctx.fillStyle = '#FEF3C7';
      hookLines.forEach((ln, idx) => {
        const ly = boxY + boxPadY + lineHeight * (idx + 0.5);
        ctx.fillText(ln, w / 2, ly);
      });
      ctx.restore();
    } else {
      // Default: capcut-dark-gold
      ctx.fillStyle = 'rgba(11, 15, 23, 0.86)';
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, radius);
      ctx.fill();
      ctx.lineWidth = 2.5 * (w / 1080);
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.8)';
      ctx.stroke();

      ctx.fillStyle = '#FBBF24';
      hookLines.forEach((ln, idx) => {
        const ly = boxY + boxPadY + lineHeight * (idx + 0.5);
        ctx.fillText(ln, w / 2, ly);
      });
    }

    ctx.restore();
  }

  // CTA Outro render
  if (inCtaOutro) {
    const ctaProgress = (safeTime - (totalDuration - ctaDur)) / ctaDur;
    let ctaAlpha = 1;
    if (ctaProgress < 0.15) ctaAlpha = ctaProgress / 0.15;
    else if (ctaProgress > 0.85) ctaAlpha = (1 - ctaProgress) / 0.15;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, ctaAlpha));
    const ctaSize = Math.round(46 * (w / 1080));
    const ctaFontSpec = resolveElementFontSpec({
      slot: 'chrome',
      settings,
      preferBold: true,
      preferItalic: false,
    });
    ctx.font = ctaFontSpec.fontString(ctaSize);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const rawLines = ctaText.split(/\r?\n/).filter(Boolean);
    const wrapped = rawLines.flatMap((l) => wrapTextLines(ctx, l, w * 0.8));
    const lh = ctaSize * 1.38;
    const padY = Math.round(28 * (w / 1080));
    const boxH = wrapped.length * lh + padY * 2;
    const boxW = Math.min(
      w * 0.88,
      Math.max(...wrapped.map((l) => ctx.measureText(l).width)) + 76 * (w / 1080)
    );
    const boxX = (w - boxW) / 2;
    const boxY = (h - boxH) / 2;

    ctx.fillStyle = 'rgba(11, 15, 23, 0.88)';
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 18 * (w / 1080));
    ctx.fill();
    ctx.lineWidth = 2.5 * (w / 1080);
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.82)';
    ctx.stroke();

    ctx.fillStyle = '#FFD700';
    wrapped.forEach((ln, idx) => {
      ctx.fillText(ln, w / 2, boxY + padY + lh * (idx + 0.5));
    });
    ctx.restore();
  }

  // Karaoke / Static Subtitles + Optional Bilingual English Line
  if (!forThumbnail && !inCtaOutro && activeScene.words.length > 0) {
    const preset = SUBTITLE_PRESETS[settings.subtitlePreset];
    const isStaticCaption = stillImageMode || settings.captionMode === 'static';
    const requestedSubPx = resolveSubtitleFontPx(settings);
    const hasExplicitLineHeight =
      stillImageMode &&
      typeof settings.subtitleLineHeightPx === 'number' &&
      Number.isFinite(settings.subtitleLineHeightPx);
    const requestedLineHeightPx = resolveSubtitleLineHeightPx(settings);
    const subFontSpec = resolveElementFontSpec({
      slot: 'subtitle',
      settings,
      preferBold: preset.bold,
      preferItalic: false,
    });

    let effectiveSubPx = requestedSubPx;
    const hasEn = settings.bilingualEnabled && Boolean(activeScene.englishText);
    const minTopY =
      stillImageMode && hookBoxBottom > 0 && settings.hookY < 0.55
        ? hookBoxBottom + 22 * (w / 1080)
        : 36 * (w / 1080);
    const maxBottomY = h - 78 * (w / 1080);
    const availableStillH = Math.max(140 * (w / 1080), maxBottomY - minTopY);

    let currentPage: { lines: typeof activeScene.words[]; start: number; end: number } | undefined;

    if (stillImageMode) {
      const wrapStillWords = (fontPx: number): typeof activeScene.words[] => {
        const pxSize = Math.round(fontPx * (w / 1080));
        ctx.save();
        ctx.font = subFontSpec.fontString(pxSize);
        const spW = ctx.measureText(' ').width * 1.1;
        const maxW = w * 0.86;
        const linesOut: typeof activeScene.words[] = [];
        let curLine: typeof activeScene.words = [];
        let curW = 0;

        for (const wt of activeScene.words) {
          if (wt.word === '\n') {
            if (curLine.length > 0) {
              linesOut.push(curLine);
              curLine = [];
              curW = 0;
            }
            continue;
          }
          const label = preset.uppercase ? wt.word.toUpperCase() : wt.word;
          const wordW = ctx.measureText(label).width;
          const nextW = curLine.length === 0 ? wordW : curW + spW + wordW;
          if (curLine.length > 0 && nextW > maxW) {
            linesOut.push(curLine);
            curLine = [wt];
            curW = wordW;
          } else {
            curLine.push(wt);
            curW = nextW;
          }
        }
        if (curLine.length > 0) {
          linesOut.push(curLine);
        }
        ctx.restore();
        return linesOut;
      };

      const computeStillLineH = (fontPx: number, lineCount: number): number => {
        const pxSize = fontPx * (w / 1080);
        if (hasExplicitLineHeight) {
          return requestedLineHeightPx * (fontPx / Math.max(16, requestedSubPx)) * (w / 1080);
        }
        return pxSize * (lineCount >= 5 ? 1.3 : 1.38);
      };

      let fittedLines = wrapStillWords(effectiveSubPx);
      for (let attempt = 0; attempt < 18 && effectiveSubPx > 16; attempt++) {
        const pxSize = Math.round(effectiveSubPx * (w / 1080));
        const estLinePx = computeStillLineH(effectiveSubPx, fittedLines.length);
        const estEnH = hasEn ? pxSize * 0.56 * 2.8 : 0;
        const estTotalH = fittedLines.length * estLinePx + estEnH;
        if (estTotalH <= availableStillH) break;
        const step = Math.max(1, Math.floor((effectiveSubPx - 16) * (1 - availableStillH / estTotalH) * 0.75) || 1);
        effectiveSubPx = Math.max(16, effectiveSubPx - step);
        fittedLines = wrapStillWords(effectiveSubPx);
      }

      if (fittedLines.length > 0) {
        currentPage = {
          lines: fittedLines,
          start: activeScene.startTime,
          end: activeScene.endTime,
        };
      }
    } else {
      const baseMaxChars =
        settings.aspectRatio === '16:9'
          ? 42
          : settings.aspectRatio === '1:1'
          ? 28
          : 26;
      const scaleAdjustedMaxChars = Math.max(
        14,
        Math.round(baseMaxChars * (preset.fontSizeRatio / Math.max(20, requestedSubPx)))
      );
      const pages = groupWordsIntoSubtitlePages(
        activeScene.words,
        scaleAdjustedMaxChars,
        2
      );
      currentPage = pages[0];
      for (let p = 0; p < pages.length; p++) {
        const pg = pages[p];
        const prevEnd = p > 0 ? pages[p - 1].end : activeScene.startTime;
        const switchAt = p === 0 ? activeScene.startTime : Math.max(prevEnd, pg.start - 0.08);
        if (safeTime >= switchAt) {
          currentPage = pg;
        }
      }
    }

    if (currentPage) {
      ctx.save();
      const baseSize = Math.round(effectiveSubPx * (w / 1080));
      ctx.font = subFontSpec.fontString(baseSize);
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';

      let lineH = hasExplicitLineHeight
        ? requestedLineHeightPx * (effectiveSubPx / Math.max(16, requestedSubPx)) * (w / 1080)
        : baseSize * (stillImageMode && currentPage.lines.length >= 5 ? 1.3 : 1.38);
      if (stillImageMode && hasExplicitLineHeight && currentPage.lines.length > 1) {
        const enAllowance = hasEn ? baseSize * 0.56 * 2.8 : 0;
        const maxSafeLineH = Math.max(
          baseSize * 1.02,
          (availableStillH - enAllowance) / currentPage.lines.length
        );
        lineH = Math.min(lineH, maxSafeLineH);
      }
      const defaultSubY =
        settings.aspectRatio === '16:9'
          ? hasEn
            ? 0.72
            : 0.77
          : hasEn
          ? 0.67
          : 0.72;
      const anchorY = h * clampSubtitleY(settings.subtitleY, defaultSubY);
      let startY = anchorY - ((currentPage.lines.length - 1) * lineH) / 2;

      if (stillImageMode) {
        const halfGlyph = baseSize * 0.62;
        const estEnExtra = hasEn ? baseSize * 0.56 * 2.2 : 0;
        const spanToLastCenter = (currentPage.lines.length - 1) * lineH + estEnExtra;
        const minStartY = minTopY + halfGlyph;
        const maxStartY = Math.max(minStartY, maxBottomY - halfGlyph - spanToLastCenter);
        if (startY > maxStartY) startY = maxStartY;
        if (startY < minStartY) startY = minStartY;
      }

      const spaceW = ctx.measureText(' ').width * 1.1;
      const subAnim = stillImageMode ? 'none' : settings.subtitleAnimation || 'none';
      let wordIndexInPage = 0;
      const computedLines = currentPage.lines.map((lineWords) => {
        const displayWords = lineWords.map((wt) => {
          const label = preset.uppercase ? wt.word.toUpperCase() : wt.word;
          const renderState = computeSubtitleWordRenderState({
            wordStart: wt.start,
            wordEnd: wt.end,
            pageStart: currentPage.start,
            safeTime,
            wordIndexInPage,
            totalChars: label.length,
            isKeyword: wt.isKeyword,
            isStaticCaption,
            animation: subAnim,
          });
          wordIndexInPage += 1;

          const layoutBoost = isStaticCaption
            ? 1.0
            : renderState.isCurrent
            ? wt.isKeyword
              ? 1.14
              : 1.08
            : wt.isKeyword
            ? 1.07
            : 1.0;
          const rawWidth = ctx.measureText(label).width;
          return {
            ...wt,
            label,
            renderState,
            rawWidth,
            effectiveWidth: rawWidth * layoutBoost,
          };
        });
        const totalLineW =
          displayWords.reduce((a, dw) => a + dw.effectiveWidth, 0) +
          spaceW * Math.max(0, displayWords.length - 1);
        return { displayWords, totalLineW };
      });

      const enSize = Math.round(baseSize * 0.56);
      const enFontSpec = resolveElementFontSpec({
        slot: 'english',
        settings,
        preferBold: false,
        preferItalic: true,
      });
      let enLines: string[] = [];
      let enStartY = 0;
      let maxEnW = 0;
      if (hasEn) {
        ctx.save();
        ctx.font = enFontSpec.fontString(enSize);
        enLines = wrapTextLines(ctx, activeScene.englishText, w * 0.84).slice(
          0,
          stillImageMode ? 6 : 2
        );
        enStartY = startY + currentPage.lines.length * lineH + enSize * 0.45;
        maxEnW = enLines.reduce((mx, ln) => Math.max(mx, ctx.measureText(ln).width), 0);
        ctx.restore();
      }

      const subBoxStyle = settings.subtitleBoxStyle || 'none';
      if (subBoxStyle !== 'none') {
        const maxViW = computedLines.reduce((mx, cl) => Math.max(mx, cl.totalLineW), 0);
        const contentW = Math.max(maxViW, maxEnW);
        const padX = Math.round(30 * (w / 1080));
        const padY = Math.round(18 * (w / 1080));
        const topEdge = startY - baseSize * 0.65 - padY;
        const bottomVi = startY + (computedLines.length - 1) * lineH + baseSize * 0.65;
        const bottomEdge =
          enLines.length > 0
            ? Math.max(bottomVi, enStartY + (enLines.length - 1) * (enSize * 1.28) + enSize * 0.65) +
              padY
            : bottomVi + padY;
        const boxW = Math.min(w * 0.92, contentW + padX * 2);
        const boxX = (w - boxW) / 2;
        const boxH = Math.max(baseSize, bottomEdge - topEdge);
        const boxR = 18 * (w / 1080);

        ctx.save();
        ctx.beginPath();
        ctx.roundRect(boxX, topEdge, boxW, boxH, boxR);
        if (subBoxStyle === 'gold-outline') {
          ctx.fillStyle = 'rgba(11, 15, 23, 0.84)';
          ctx.fill();
          ctx.lineWidth = 2.5 * (w / 1080);
          ctx.strokeStyle = 'rgba(245, 158, 11, 0.85)';
          ctx.stroke();
        } else if (subBoxStyle === 'frost-glass') {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.74)';
          ctx.fill();
          ctx.lineWidth = 1.5 * (w / 1080);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
          ctx.stroke();
        } else {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
          ctx.fill();
        }
        ctx.restore();
      }

      computedLines.forEach(({ displayWords, totalLineW }, lIdx) => {
        let cursorX = (w - totalLineW) / 2;
        const lineY = startY + lIdx * lineH;

        displayWords.forEach((dw) => {
          const st = dw.renderState;
          const visibleText =
            st.visibleCharCount === null
              ? dw.label
              : dw.label.slice(0, st.visibleCharCount);

          if (visibleText.length > 0 && st.alpha > 0.01) {
            ctx.save();
            ctx.globalAlpha *= st.alpha;
            ctx.lineWidth = Math.max(4, baseSize * 0.13);
            ctx.lineJoin = 'round';
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.92)';

            const centerX = cursorX + dw.effectiveWidth / 2;
            const centerY = lineY + st.offsetYFrac * baseSize;
            ctx.translate(centerX, centerY);
            if (Math.abs(st.scale - 1.0) > 0.002) {
              ctx.scale(st.scale, st.scale);
            }

            const drawX = -dw.rawWidth / 2;
            ctx.strokeText(visibleText, drawX, 0);

            const targetColor = dw.isKeyword
              ? preset.keywordColor
              : isStaticCaption
              ? preset.baseColor
              : st.isSpoken
              ? preset.activeColor
              : preset.baseColor;

            if (!isStaticCaption && st.isCurrent && st.fillProgress < 0.99) {
              ctx.fillStyle = preset.baseColor;
              ctx.fillText(visibleText, drawX, 0);

              const sweepColor = dw.isKeyword ? preset.keywordColor : preset.activeColor;
              const visibleW =
                visibleText.length === dw.label.length
                  ? dw.rawWidth
                  : ctx.measureText(visibleText).width;
              const clipW = Math.max(0, visibleW * st.fillProgress);
              if (clipW > 0.5) {
                ctx.save();
                ctx.beginPath();
                ctx.rect(drawX - 2, -baseSize * 0.9, clipW + 2, baseSize * 1.8);
                ctx.clip();
                ctx.fillStyle = sweepColor;
                ctx.fillText(visibleText, drawX, 0);
                ctx.restore();
              }
            } else {
              ctx.fillStyle = targetColor;
              ctx.fillText(visibleText, drawX, 0);
            }

            ctx.restore();
          }

          cursorX += dw.effectiveWidth + spaceW;
        });
      });

      // Bilingual English subtitle line
      if (enLines.length > 0) {
        ctx.font = enFontSpec.fontString(enSize);
        ctx.textAlign = 'center';
        enLines.forEach((enLine, eIdx) => {
          const ey = enStartY + eIdx * (enSize * 1.28);
          ctx.lineWidth = Math.max(2.5, enSize * 0.12);
          ctx.strokeStyle = 'rgba(0, 0, 0, 0.88)';
          ctx.strokeText(enLine, w / 2, ey);
          ctx.fillStyle = '#E5E7EB';
          ctx.fillText(enLine, w / 2, ey);
        });
      }

      // Optional Author Attribution below subtitles
      const authorLabel = settings.authorAttributionEnabled ? settings.authorText.trim() : '';
      if (authorLabel) {
        const authorSize = Math.round(baseSize * 0.52);
        const lastSubBottom =
          enLines.length > 0
            ? enStartY + (enLines.length - 1) * (enSize * 1.28) + enSize * 0.8
            : startY + (computedLines.length - 1) * lineH + baseSize * 0.8;
        const authorY = Math.min(h * 0.9, lastSubBottom + authorSize * 0.75);
        const authorFontSpec = resolveElementFontSpec({
          slot: 'author',
          settings,
          preferBold: false,
          preferItalic: true,
        });
        ctx.font = authorFontSpec.fontString(authorSize);
        ctx.textAlign = 'center';
        ctx.lineWidth = Math.max(2, authorSize * 0.12);
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.88)';
        ctx.strokeText(authorLabel, w / 2, authorY);
        ctx.fillStyle = '#FCD34D';
        ctx.fillText(authorLabel, w / 2, authorY);
      }

      ctx.restore();
    }
  }

  // Optional Audio Visualizer Strip (Bars or Smooth Wave)
  if (!isStillFrame && !inCtaOutro && settings.visualizerEnabled) {
    const barCount = settings.visualizerStyle === 'wave' ? 28 : 20;
    const bars = computeVisualizerFrameValues({
      timeSec: safeTime,
      activeScene,
      hasBgm: options.hasBgm ?? true,
      barCount,
    });
    const baseBottom = settings.letterboxEnabled ? h * 0.915 : h * 0.93;
    const maxAmpH = Math.round((settings.aspectRatio === '16:9' ? 38 : 48) * (w / 1080));
    const stripW = Math.round(w * (settings.aspectRatio === '16:9' ? 0.34 : 0.46));
    const startX = (w - stripW) / 2;

    ctx.save();
    if (settings.visualizerStyle === 'wave') {
      ctx.beginPath();
      const stepX = stripW / Math.max(1, bars.length - 1);
      bars.forEach((amp, i) => {
        const px = startX + i * stepX;
        const py = baseBottom - amp * maxAmpH;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.78)';
      ctx.lineWidth = Math.max(2, 3.2 * (w / 1080));
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    } else {
      const slotW = stripW / bars.length;
      const barW = Math.max(2, slotW * 0.56);
      bars.forEach((amp, i) => {
        const bh = Math.max(4 * (w / 1080), amp * maxAmpH);
        const bx = startX + i * slotW + (slotW - barW) / 2;
        const by = baseBottom - bh;
        ctx.fillStyle = `rgba(251, 191, 36, ${(0.45 + amp * 0.45).toFixed(2)})`;
        ctx.beginPath();
        ctx.roundRect(bx, by, barW, bh, barW / 2);
        ctx.fill();
      });
    }
    ctx.restore();
  }

  // Watermark
  const wm = settings.watermarkText.trim();
  if (wm) {
    ctx.save();
    const wmPlacement = computeWatermarkPlacement(
      w,
      h,
      settings.watermarkPosition || 'bottom-center',
      settings.aspectRatio,
      settings.letterboxEnabled,
      settings.watermarkX,
      settings.watermarkY
    );
    const wmSize = Math.round(26 * (w / 1080));
    const wmFontSpec = resolveElementFontSpec({
      slot: 'chrome',
      settings,
      preferBold: false,
      preferItalic: false,
    });
    ctx.font = wmFontSpec.fontString(wmSize);
    ctx.textAlign = wmPlacement.textAlign;
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
    ctx.shadowBlur = 6 * (w / 1080);
    ctx.fillStyle = `rgba(241, 245, 249, ${wmPlacement.alpha})`;
    ctx.fillText(wm, wmPlacement.x, wmPlacement.y);
    ctx.restore();
  }

  // Retention Progress Bar (top / bottom / off)
  if (!isStillFrame && totalDuration > 0) {
    const pbarCfg = PROGRESS_BAR_STYLES.find((p) => p.key === settings.progressBarStyle);
    if (pbarCfg && pbarCfg.position !== 'none') {
      const barH = Math.max(6, Math.round(9 * (w / 1080)));
      const pct = Math.max(0, Math.min(1, safeTime / totalDuration));
      const yPos = pbarCfg.position === 'top' ? 0 : h - barH;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.fillRect(0, yPos, w, barH);
      ctx.fillStyle = pbarCfg.color;
      ctx.fillRect(0, yPos, w * pct, barH);
    }
  }
}

/**
 * Generates a ready-to-upload JPG Thumbnail matching the studio's thumbnail composition.
 */
export async function renderThumbnailBlob(
  scenes: SceneItem[],
  mediaCache: Map<string, MediaElement>,
  settings: ViralSettings,
  hookTextOverride?: string
): Promise<Blob | null> {
  if (scenes.length === 0) return null;
  const { width, height } = ASPECT_RATIOS[settings.aspectRatio];
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  renderVideoFrame(ctx, scenes, mediaCache, 0, scenes[scenes.length - 1].endTime, settings, {
    forThumbnail: true,
    hookTextOverride,
  });

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/jpeg', 0.92);
  });
}

/**
 * Renders a static Photo Post slide (PNG or JPG) with full typography, color filters,
 * atmosphere overlays, film grain/VHS/light leak, hook, author attribution, and watermark.
 */
export async function renderPhotoPostBlob(
  scene: SceneItem,
  mediaCache: Map<string, MediaElement>,
  settings: ViralSettings,
  format: PhotoExportFormat = 'png',
  options: { hookTextOverride?: string } = {}
): Promise<Blob | null> {
  const { width, height } = ASPECT_RATIOS[settings.aspectRatio];
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  renderVideoFrame(ctx, [scene], mediaCache, 0, Math.max(1, scene.duration), settings, {
    stillImageMode: true,
    hookTextOverride: options.hookTextOverride,
  });

  const mimeType = format === 'jpeg' ? 'image/jpeg' : 'image/png';
  const quality = format === 'jpeg' ? 0.94 : undefined;

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}
