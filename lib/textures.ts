'use client';

import * as THREE from 'three';
import type { TimelineStop } from './timelineData';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawDaVinciTriad(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number
) {
  const angles = [-Math.PI / 2, -Math.PI / 2 + (2 * Math.PI) / 3, -Math.PI / 2 + (4 * Math.PI) / 3];
  const colors = ['#00E5FF', '#FBBF24', '#FF6B6B'];
  const glowColors = ['rgba(0,229,255,0.45)', 'rgba(251,191,36,0.45)', 'rgba(255,107,107,0.45)'];

  ctx.save();
  // Outer crisp ring
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.48, 0, Math.PI * 2);
  ctx.stroke();

  angles.forEach((angle, idx) => {
    const lx = cx + Math.cos(angle) * (radius * 0.72);
    const ly = cy + Math.sin(angle) * (radius * 0.72);

    // Outer ambient bloom
    const grad = ctx.createRadialGradient(lx, ly, radius * 0.08, lx, ly, radius * 0.78);
    grad.addColorStop(0, colors[idx]);
    grad.addColorStop(0.58, colors[idx]);
    grad.addColorStop(0.66, glowColors[idx]);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(lx, ly, radius * 0.78, 0, Math.PI * 2);
    ctx.fill();

    // Inner lens dot
    ctx.fillStyle = colors[idx];
    ctx.beginPath();
    ctx.arc(lx, ly, radius * 0.49, 0, Math.PI * 2);
    ctx.fill();

    // Specular highlight
    const spec = ctx.createRadialGradient(
      lx - radius * 0.16,
      ly - radius * 0.16,
      2,
      lx,
      ly,
      radius * 0.45
    );
    spec.addColorStop(0, 'rgba(255,255,255,0.65)');
    spec.addColorStop(0.4, 'rgba(255,255,255,0.12)');
    spec.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = spec;
    ctx.beginPath();
    ctx.arc(lx, ly, radius * 0.49, 0, Math.PI * 2);
    ctx.fill();
  });

  // Center aperture triangle void
  ctx.fillStyle = '#090B12';
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawAvidGlyph(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number
) {
  ctx.save();
  const barCount = 5;
  const barW = size * 0.15;
  const gap = size * 0.09;
  const totalW = barCount * barW + (barCount - 1) * gap;
  const startX = cx - totalW / 2;
  const heights = [0.46, 0.78, 1.0, 0.74, 0.5];

  heights.forEach((h, i) => {
    const bh = size * h * 0.76;
    const x = startX + i * (barW + gap);
    const y = cy - bh / 2;
    const grad = ctx.createLinearGradient(x, y, x, y + bh);
    if (i === 2) {
      grad.addColorStop(0, '#F5D0FE');
      grad.addColorStop(0.45, '#C084FC');
      grad.addColorStop(1, '#7E22CE');
    } else {
      grad.addColorStop(0, '#E9D5FF');
      grad.addColorStop(0.6, '#A855F7');
      grad.addColorStop(1, '#581C87');
    }
    ctx.fillStyle = grad;
    drawRoundedRect(ctx, x, y, barW, bh, barW * 0.45);
    ctx.fill();
  });

  ctx.restore();
}

/**
 * Generates a crisp, high-DPI procedural CanvasTexture for each 3D glassmorphic
 * software badge. Zero external asset dependencies.
 */
export function createLogoBadgeTexture(stop: TimelineStop): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Clear transparent edges for rounded card mask
  ctx.clearRect(0, 0, size, size);

  const pad = 28;
  const cardW = size - pad * 2;
  const cardH = size - pad * 2;
  const radius = 148;

  // Clip to rounded badge
  ctx.save();
  drawRoundedRect(ctx, pad, pad, cardW, cardH, radius);
  ctx.clip();

  // Deep obsidian glass base
  const baseGrad = ctx.createLinearGradient(0, 0, size, size);
  baseGrad.addColorStop(0, '#141523');
  baseGrad.addColorStop(0.5, '#090A12');
  baseGrad.addColorStop(1, '#05060B');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, size, size);

  // Colored radial atmosphere inside the badge
  const glowA = ctx.createRadialGradient(
    size * 0.25,
    size * 0.22,
    30,
    size * 0.35,
    size * 0.35,
    size * 0.72
  );
  glowA.addColorStop(0, `${stop.accentHex}55`);
  glowA.addColorStop(0.48, `${stop.secondaryHex}28`);
  glowA.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glowA;
  ctx.fillRect(0, 0, size, size);

  if (stop.tertiaryHex) {
    const glowB = ctx.createRadialGradient(
      size * 0.78,
      size * 0.76,
      20,
      size * 0.72,
      size * 0.72,
      size * 0.56
    );
    glowB.addColorStop(0, `${stop.tertiaryHex}48`);
    glowB.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glowB;
    ctx.fillRect(0, 0, size, size);
  }

  // Subtle technical micro-grid
  ctx.strokeStyle = 'rgba(255,255,255,0.045)';
  ctx.lineWidth = 2;
  const step = 64;
  for (let x = step; x < size; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, pad);
    ctx.lineTo(x, size - pad);
    ctx.stroke();
  }
  for (let y = step; y < size; y += step) {
    ctx.beginPath();
    ctx.moveTo(pad, y);
    ctx.lineTo(size - pad, y);
    ctx.stroke();
  }

  // Top-left specular glass sheen sweep
  const sheen = ctx.createLinearGradient(0, 0, size * 0.85, size * 0.65);
  sheen.addColorStop(0, 'rgba(255,255,255,0.16)');
  sheen.addColorStop(0.28, 'rgba(255,255,255,0.04)');
  sheen.addColorStop(0.55, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, size, size);

  // Inner chamfered frame
  ctx.strokeStyle = `${stop.accentHex}70`;
  ctx.lineWidth = 6;
  drawRoundedRect(ctx, pad + 34, pad + 34, cardW - 68, cardH - 68, radius - 26);
  ctx.stroke();

  // Top micro status bar
  ctx.fillStyle = 'rgba(255,255,255,0.58)';
  ctx.font = '600 28px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(stop.timecode, pad + 82, pad + 92);

  // Active status dot
  ctx.fillStyle = stop.accentHex;
  ctx.beginPath();
  ctx.arc(size - pad - 156, pad + 92, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.textAlign = 'right';
  ctx.fillText('LIVE', size - pad - 82, pad + 92);

  // Centerpiece emblem / monogram
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (stop.id === 'pr' || stop.id === 'ae') {
    const label = stop.id === 'pr' ? 'Pr' : 'Ae';
    // Deep halo behind glyphs
    ctx.save();
    ctx.shadowColor = stop.accentHex;
    ctx.shadowBlur = 46;
    const textGrad = ctx.createLinearGradient(0, size * 0.25, 0, size * 0.72);
    if (stop.id === 'pr') {
      textGrad.addColorStop(0, '#E4E4FF');
      textGrad.addColorStop(0.55, '#9999FF');
      textGrad.addColorStop(1, '#7000FF');
    } else {
      textGrad.addColorStop(0, '#DBEAFE');
      textGrad.addColorStop(0.5, '#60A5FA');
      textGrad.addColorStop(1, '#3B82F6');
    }
    ctx.fillStyle = textGrad;
    ctx.font = '800 390px "Inter", "Segoe UI", system-ui, sans-serif';
    ctx.fillText(label, size / 2, size * 0.49);
    ctx.restore();

    // Decorative timeline track line under monogram
    const barY = size * 0.73;
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    drawRoundedRect(ctx, size * 0.22, barY, size * 0.56, 14, 7);
    ctx.fill();
    const fillGrad = ctx.createLinearGradient(size * 0.22, 0, size * 0.78, 0);
    fillGrad.addColorStop(0, stop.accentHex);
    fillGrad.addColorStop(1, stop.secondaryHex);
    ctx.fillStyle = fillGrad;
    drawRoundedRect(ctx, size * 0.22, barY, size * 0.36, 14, 7);
    ctx.fill();
  } else if (stop.id === 'davinci') {
    drawDaVinciTriad(ctx, size / 2, size * 0.44, 152);
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '700 84px "Inter", "Segoe UI", system-ui, sans-serif';
    ctx.fillText('DaVinci', size / 2, size * 0.72);
  } else if (stop.id === 'avid') {
    drawAvidGlyph(ctx, size / 2, size * 0.41, 290);
    ctx.save();
    ctx.shadowColor = stop.accentHex;
    ctx.shadowBlur = 32;
    const textGrad = ctx.createLinearGradient(0, size * 0.62, 0, size * 0.78);
    textGrad.addColorStop(0, '#FAF5FF');
    textGrad.addColorStop(0.55, '#C084FC');
    textGrad.addColorStop(1, '#9333EA');
    ctx.fillStyle = textGrad;
    ctx.font = '800 132px "Inter", "Segoe UI", system-ui, sans-serif';
    ctx.fillText('AVID', size / 2, size * 0.68);
    ctx.restore();
  }

  // Bottom micro-metadata caption
  ctx.fillStyle = 'rgba(255,255,255,0.52)';
  ctx.font = '500 26px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(stop.textureMeta, size / 2, size - pad - 86);

  // Subtle corner viewfinder ticks
  ctx.strokeStyle = 'rgba(255,255,255,0.34)';
  ctx.lineWidth = 4;
  const t = 28;
  const o = pad + 56;
  const corners: [number, number, number, number][] = [
    [o, o, 1, 1],
    [size - o, o, -1, 1],
    [o, size - o, 1, -1],
    [size - o, size - o, -1, -1],
  ];
  corners.forEach(([x, y, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(x + dx * t, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + dy * t);
    ctx.stroke();
  });

  ctx.restore();

  // Crisp glowing outer rim border
  ctx.save();
  const rimGrad = ctx.createLinearGradient(0, 0, size, size);
  rimGrad.addColorStop(0, '#FFFFFF');
  rimGrad.addColorStop(0.35, stop.accentHex);
  rimGrad.addColorStop(0.75, stop.secondaryHex);
  rimGrad.addColorStop(1, stop.tertiaryHex ?? stop.accentHex);
  ctx.strokeStyle = rimGrad;
  ctx.lineWidth = 10;
  drawRoundedRect(ctx, pad + 5, pad + 5, cardW - 10, cardH - 10, radius);
  ctx.stroke();
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Draws the animated beat-rhythm waveform strip + sweeping red playhead.
 * Extracted so it can run smoothly at 60fps over the cached base portrait canvas.
 */
function paintAnimatedWaveform(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  scrollOffset = 0
) {
  const waveY = h * 0.895;
  const boxX = 76;
  const boxY = waveY - 46;
  const boxW = w - 152;
  const boxH = 92;

  ctx.save();
  ctx.fillStyle = 'rgba(8,10,18,0.68)';
  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Musical 124 BPM beat pulse (kick envelope + hi-hat shimmer)
  const bpm = 124;
  const beatPos = (time * bpm) / 60;
  const beatFrac = beatPos - Math.floor(beatPos);
  const kickEnv = Math.exp(-beatFrac * 5.2); // sharp attack, smooth decay every beat
  const halfBeatFrac = (beatPos * 2) % 1;
  const snareEnv = Math.exp(-halfBeatFrac * 7.5) * 0.55;

  // Sweeping playhead loops smoothly across the waveform bar
  const playheadNorm = ((time * 0.16 + scrollOffset * 0.65) % 1 + 1) % 1;
  const playheadX = 110 + playheadNorm * (w - 220);

  const barCount = 52;
  for (let i = 0; i < barCount; i++) {
    const t = i / (barCount - 1);
    const bx = 110 + t * (w - 220);

    // Proximity to sweeping playhead creates a glowing live-scrub crest
    const distToHead = Math.abs(t - playheadNorm);
    const headBoost = Math.exp(-(distToHead * distToHead) * 62);

    // Multi-harmonic beat equalizer motion
    const waveA = Math.abs(Math.sin(i * 0.42 - time * 5.4));
    const waveB = Math.abs(Math.cos(i * 0.88 + time * 3.8));
    const centerBias = 1 - Math.abs(t - 0.5) * 0.7;

    const amp = Math.min(
      68,
      10 +
        waveA * 22 +
        waveB * 14 +
        kickEnv * (18 * centerBias + 10) +
        snareEnv * 10 * (i % 2 === 0 ? 1 : 0.35) +
        headBoost * 24
    );

    const baseColor =
      t < 0.32
        ? [153, 153, 255] // Pr violet
        : t < 0.56
          ? [0, 229, 255] // DaVinci cyan
          : t < 0.78
            ? [59, 130, 246] // Ae blue
            : [192, 132, 252]; // Avid magenta

    // Brighten bar color as playhead crosses or on strong kick transients
    const brightness = Math.min(1, 0.72 + headBoost * 0.48 + kickEnv * 0.22);
    const r = Math.min(255, Math.round(baseColor[0] + (255 - baseColor[0]) * headBoost * 0.65));
    const g = Math.min(255, Math.round(baseColor[1] + (255 - baseColor[1]) * headBoost * 0.65));
    const b = Math.min(255, Math.round(baseColor[2] + (255 - baseColor[2]) * headBoost * 0.65));

    if (headBoost > 0.35) {
      ctx.shadowColor = `rgba(${baseColor[0]},${baseColor[1]},${baseColor[2]},0.9)`;
      ctx.shadowBlur = 14 * headBoost;
    } else {
      ctx.shadowBlur = 0;
    }

    ctx.fillStyle = `rgba(${r},${g},${b},${brightness.toFixed(2)})`;
    drawRoundedRect(ctx, bx - 3.2, waveY - amp / 2, 6.4, amp, 3.2);
    ctx.fill();
  }

  // Crisp glowing sweeping playhead indicator
  ctx.shadowColor = '#FF6B6B';
  ctx.shadowBlur = 12 + kickEnv * 10;
  ctx.strokeStyle = '#FF6B6B';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(playheadX, waveY - 36);
  ctx.lineTo(playheadX, waveY + 36);
  ctx.stroke();

  ctx.fillStyle = '#FF6B6B';
  ctx.beginPath();
  ctx.moveTo(playheadX - 8, waveY - 45);
  ctx.lineTo(playheadX + 8, waveY - 45);
  ctx.lineTo(playheadX, waveY - 31);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Paints the static cinema viewfinder overlay, bottom fade, and editor label
 * onto the cached portrait base canvas (without the animated waveform).
 */
function paintPortraitStaticOverlay(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Bottom readability vignette for waveform + name badge
  const bottomFade = ctx.createLinearGradient(0, h * 0.62, 0, h);
  bottomFade.addColorStop(0, 'rgba(6,6,12,0)');
  bottomFade.addColorStop(0.68, 'rgba(6,6,12,0.58)');
  bottomFade.addColorStop(1, 'rgba(5,5,10,0.92)');
  ctx.fillStyle = bottomFade;
  ctx.fillRect(0, h * 0.62, w, h * 0.38);

  // Subtle top vignette for metadata readability
  const topFade = ctx.createLinearGradient(0, 0, 0, h * 0.16);
  topFade.addColorStop(0, 'rgba(5,5,10,0.68)');
  topFade.addColorStop(1, 'rgba(5,5,10,0)');
  ctx.fillStyle = topFade;
  ctx.fillRect(0, 0, w, h * 0.16);

  // Subtle editor name caption right above waveform
  ctx.save();
  ctx.font = '800 44px "Inter", "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#FFFFFF';
  ctx.shadowColor = 'rgba(0,0,0,0.75)';
  ctx.shadowBlur = 16;
  ctx.fillText('DILUX ANTANY', 80, h * 0.785);
  ctx.font = '600 22px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillStyle = '#00E5FF';
  ctx.fillText('EDITOR · COLORIST', 82, h * 0.812);
  ctx.restore();

  // Cinema viewfinder framing overlay
  ctx.strokeStyle = 'rgba(255,255,255,0.48)';
  ctx.lineWidth = 4;
  const f = 52;
  const m = 54;
  const frameCorners: [number, number, number, number][] = [
    [m, m, 1, 1],
    [w - m, m, -1, 1],
    [m, h - m, 1, -1],
    [w - m, h - m, -1, -1],
  ];
  frameCorners.forEach(([x, y, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(x + dx * f, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + dy * f);
    ctx.stroke();
  });

  // Top metadata labels
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.font = '600 25px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText('● REC  00:00:00:00', 84, 88);
  ctx.textAlign = 'right';
  ctx.fillText('24.000 FPS  ·  RAW 4K', w - 84, 88);

  // Outer edge vignette
  const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.34, w / 2, h / 2, h * 0.72);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(3,3,8,0.48)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}

/**
 * Generates an editorial 3D cinema portrait texture with a cached base layer
 * and a fast 60fps `updateWaveform(time, scrollOffset)` beat-rhythm animator.
 */
export function createEditorPortraitTexture(photo?: HTMLImageElement): {
  texture: THREE.CanvasTexture;
  drawPhoto: (img: HTMLImageElement) => void;
  updateWaveform: (time: number, scrollOffset?: number) => void;
} {
  const w = 1024;
  const h = 1280;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Offscreen static layer cache so per-frame waveform animation only blits a thin strip
  const baseCanvas = document.createElement('canvas');
  baseCanvas.width = w;
  baseCanvas.height = h;
  const baseCtx = baseCanvas.getContext('2d')!;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const waveStripY = Math.floor(h * 0.895 - 58);
  const waveStripH = 116;

  const flushBase = () => {
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(baseCanvas, 0, 0);
    paintAnimatedWaveform(ctx, w, h, 0, 0);
    texture.needsUpdate = true;
  };

  const drawFallback = () => {
    const bg = baseCtx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#101122');
    bg.addColorStop(0.45, '#090910');
    bg.addColorStop(1, '#050508');
    baseCtx.fillStyle = bg;
    baseCtx.fillRect(0, 0, w, h);

    const leftRim = baseCtx.createRadialGradient(w * 0.22, h * 0.42, 40, w * 0.25, h * 0.45, w * 0.65);
    leftRim.addColorStop(0, 'rgba(0, 229, 255, 0.28)');
    leftRim.addColorStop(1, 'rgba(0,0,0,0)');
    baseCtx.fillStyle = leftRim;
    baseCtx.fillRect(0, 0, w, h);

    const rightRim = baseCtx.createRadialGradient(w * 0.82, h * 0.36, 40, w * 0.78, h * 0.42, w * 0.65);
    rightRim.addColorStop(0, 'rgba(192, 132, 252, 0.32)');
    rightRim.addColorStop(1, 'rgba(0,0,0,0)');
    baseCtx.fillStyle = rightRim;
    baseCtx.fillRect(0, 0, w, h);

    paintPortraitStaticOverlay(baseCtx, w, h);
    flushBase();
  };

  const drawPhoto = (img: HTMLImageElement) => {
    baseCtx.clearRect(0, 0, w, h);
    const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
    const canvasRatio = w / h;
    let drawW = w;
    let drawH = h;
    let offsetX = 0;
    let offsetY = 0;

    if (imgRatio > canvasRatio) {
      drawH = h;
      drawW = h * imgRatio;
      offsetX = (w - drawW) / 2;
    } else {
      drawW = w;
      drawH = w / imgRatio;
      offsetY = (h - drawH) * 0.22;
    }

    baseCtx.drawImage(img, offsetX, offsetY, drawW, drawH);

    // Subtle film scanline texture
    baseCtx.fillStyle = 'rgba(255,255,255,0.015)';
    for (let y = 0; y < h; y += 6) {
      baseCtx.fillRect(0, y, w, 1);
    }

    paintPortraitStaticOverlay(baseCtx, w, h);
    flushBase();
  };

  const updateWaveform = (time: number, scrollOffset = 0) => {
    // Only restore and redraw the horizontal waveform region for ultra-low CPU cost
    ctx.drawImage(
      baseCanvas,
      0,
      waveStripY,
      w,
      waveStripH,
      0,
      waveStripY,
      w,
      waveStripH
    );
    paintAnimatedWaveform(ctx, w, h, time, scrollOffset);
    texture.needsUpdate = true;
  };

  if (photo && photo.complete && photo.naturalWidth > 0) {
    drawPhoto(photo);
  } else {
    drawFallback();
  }

  return { texture, drawPhoto, updateWaveform };
}

/**
 * Generates a soft circular radial glow sprite texture for volumetric halos
 * around the active 3D logo badge without needing postprocessing bloom passes.
 */
export function createGlowSpriteTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255,255,255,0.9)');
  grad.addColorStop(0.28, 'rgba(255,255,255,0.42)');
  grad.addColorStop(0.6, 'rgba(255,255,255,0.09)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}
