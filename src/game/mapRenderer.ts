import { GameMapDef } from './maps';
import { CloudEntity } from './types';

export interface MapBackdropParams {
  width: number;
  playableHeight: number;
  elapsedTime: number;
  cityOffset: number;
  bushOffset: number;
  clouds: CloudEntity[];
  stars: Array<{ x: number; y: number; r: number; phase: number }>;
  meadowSkyOverride?: {
    top: string;
    bottom: string;
    city: string;
    bush: string;
    bushHighlight: string;
    cloudAlpha: number;
    starAlpha: number;
    windowAlpha: number;
  };
}

export function drawMapBackdrop(
  ctx: CanvasRenderingContext2D,
  map: GameMapDef,
  params: MapBackdropParams
): void {
  const { width: w, playableHeight, elapsedTime, cityOffset, bushOffset, clouds, stars } = params;
  const override = map.id === 'meadow' ? params.meadowSkyOverride : undefined;

  const skyTop = override?.top ?? map.skyTop;
  const skyBottom = override?.bottom ?? map.skyBottom;
  const cloudAlpha = override?.cloudAlpha ?? map.cloudAlpha;
  const starAlpha = override?.starAlpha ?? map.starAlpha;
  const silColor = override?.city ?? map.silhouetteColor;
  const bushColor = override?.bush ?? map.foliageColor;
  const bushHighlight = override?.bushHighlight ?? map.foliageHighlight;
  const windowAlpha = override?.windowAlpha ?? 0;

  // 1. Sky gradient
  const grad = ctx.createLinearGradient(0, 0, 0, playableHeight);
  grad.addColorStop(0, skyTop);
  grad.addColorStop(1, skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(-16, -16, w + 32, playableHeight + 24);

  // 2. Twinkling stars
  if (starAlpha > 0.02) {
    for (const s of stars) {
      const twinkle = 0.55 + 0.45 * Math.sin(elapsedTime * 2.2 + s.phase);
      ctx.fillStyle = `rgba(255, 250, 220, ${(starAlpha * twinkle).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * playableHeight, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 2b. Celestial / Atmosphere feature
  drawCelestialLayer(ctx, map, w, playableHeight, elapsedTime);

  // 3. Soft drifting clouds
  if (cloudAlpha > 0.03) {
    ctx.save();
    ctx.globalAlpha = cloudAlpha;
    ctx.fillStyle = map.cloudColor;
    for (const c of clouds) {
      ctx.beginPath();
      ctx.arc(c.x, c.y, 20 * c.scale, 0, Math.PI * 2);
      ctx.arc(c.x + 19 * c.scale, c.y - 7 * c.scale, 23 * c.scale, 0, Math.PI * 2);
      ctx.arc(c.x + 39 * c.scale, c.y, 19 * c.scale, 0, Math.PI * 2);
      ctx.arc(c.x + 20 * c.scale, c.y + 7 * c.scale, 18 * c.scale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 4. Distant parallax silhouette
  drawSilhouetteLayer(ctx, map, w, playableHeight, cityOffset, silColor, windowAlpha, elapsedTime);

  // 5. Midground foliage / terrain details
  drawFoliageLayer(ctx, map, w, playableHeight, bushOffset, bushColor, bushHighlight, elapsedTime);
}

function drawCelestialLayer(
  ctx: CanvasRenderingContext2D,
  map: GameMapDef,
  w: number,
  playableHeight: number,
  elapsedTime: number
): void {
  if (map.celestialKind === 'none') return;

  if (map.celestialKind === 'sun') {
    const sx = w * 0.76;
    const sy = playableHeight * 0.23;
    ctx.save();
    ctx.fillStyle = map.celestialColor;
    ctx.globalAlpha = 0.22;
    ctx.beginPath();
    ctx.arc(sx, sy, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.88;
    ctx.beginPath();
    ctx.arc(sx, sy, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (map.celestialKind === 'moon') {
    const mx = w * 0.78;
    const my = playableHeight * 0.22;
    ctx.save();
    ctx.fillStyle = map.celestialColor;
    ctx.globalAlpha = 0.2;
    ctx.beginPath();
    ctx.arc(mx, my, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(mx, my, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (map.celestialKind === 'synthsun') {
    const sx = w * 0.5;
    const sy = playableHeight * 0.58;
    const r = Math.min(82, w * 0.22);
    ctx.save();
    const g = ctx.createLinearGradient(0, sy - r, 0, sy + r);
    g.addColorStop(0, '#fde047');
    g.addColorStop(0.55, '#fb7185');
    g.addColorStop(1, '#c026d3');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
    // Classic synthwave horizontal scanline cutouts on lower half
    ctx.fillStyle = map.skyBottom;
    for (let i = 0; i < 4; i++) {
      const bandY = sy + 12 + i * 14;
      const bandH = 3 + i * 1.6;
      ctx.fillRect(sx - r - 2, bandY, r * 2 + 4, bandH);
    }
    ctx.restore();
    return;
  }

  if (map.celestialKind === 'aurora') {
    ctx.save();
    const bands = [
      { baseY: playableHeight * 0.2, color: 'rgba(52, 211, 153, 0.26)', phase: 0, amp: 20 },
      { baseY: playableHeight * 0.28, color: 'rgba(56, 189, 248, 0.2)', phase: 1.7, amp: 16 },
      { baseY: playableHeight * 0.16, color: 'rgba(192, 132, 252, 0.16)', phase: 3.1, amp: 14 },
    ];
    for (const band of bands) {
      ctx.fillStyle = band.color;
      ctx.beginPath();
      ctx.moveTo(-16, band.baseY);
      for (let x = -16; x <= w + 24; x += 28) {
        const y =
          band.baseY +
          Math.sin(x * 0.012 + elapsedTime * 0.7 + band.phase) * band.amp +
          Math.cos(x * 0.025 - elapsedTime * 0.4) * 8;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w + 24, band.baseY - 56);
      ctx.lineTo(-16, band.baseY - 56);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (map.celestialKind === 'caustics') {
    ctx.save();
    for (let i = 0; i < 5; i++) {
      const sway = Math.sin(elapsedTime * 0.8 + i * 1.3) * 14;
      const x = (i + 0.4) * (w / 5) + sway;
      ctx.fillStyle = 'rgba(165, 243, 252, 0.12)';
      ctx.beginPath();
      ctx.moveTo(x - 16, -10);
      ctx.lineTo(x + 22, -10);
      ctx.lineTo(x + 68, playableHeight);
      ctx.lineTo(x - 10, playableHeight);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawSilhouetteLayer(
  ctx: CanvasRenderingContext2D,
  map: GameMapDef,
  w: number,
  playableHeight: number,
  cityOffset: number,
  silColor: string,
  windowAlpha: number,
  elapsedTime: number
): void {
  const kind = map.silhouetteKind;

  if (kind === 'city' || kind === 'cyber') {
    const heights = kind === 'cyber' ? [78, 128, 64, 146, 94] : [62, 92, 48, 108, 74];
    const blockW = 32;
    const patternW = heights.length * blockW;
    const startX = (cityOffset % patternW) - patternW;

    for (let x = startX; x < w + patternW; x += patternW) {
      for (let i = 0; i < heights.length; i++) {
        const bx = x + i * blockW;
        const bh = heights[i];
        const by = playableHeight - bh;
        ctx.fillStyle = silColor;
        ctx.fillRect(bx, by, blockW - 3, bh);

        if (kind === 'cyber') {
          ctx.fillStyle = i % 2 === 0 ? '#22d3ee' : '#e879f9';
          ctx.fillRect(bx, by, blockW - 3, 2);
          for (let wy = by + 10; wy < playableHeight - 24; wy += 14) {
            if ((i + wy) % 3 !== 0) {
              ctx.fillStyle = (i + wy) % 2 === 0 ? 'rgba(34,211,238,0.65)' : 'rgba(244,114,182,0.6)';
              ctx.fillRect(bx + 6, wy, 5, 6);
              ctx.fillRect(bx + 17, wy, 5, 6);
            }
          }
        } else if (windowAlpha > 0.05) {
          ctx.fillStyle = `rgba(255, 224, 130, ${windowAlpha.toFixed(2)})`;
          for (let wy = by + 10; wy < playableHeight - 28; wy += 16) {
            if ((i + wy) % 3 !== 0) ctx.fillRect(bx + 6, wy, 5, 7);
            if ((i + wy) % 2 === 0) ctx.fillRect(bx + 16, wy, 5, 7);
          }
        }
      }
    }
    return;
  }

  if (kind === 'fuji') {
    const patternW = 280;
    const startX = (cityOffset % patternW) - patternW;
    for (let x = startX; x < w + patternW; x += patternW) {
      // Distant volcanic cone (Mount Fuji silhouette)
      ctx.fillStyle = silColor;
      ctx.beginPath();
      ctx.moveTo(x + 10, playableHeight);
      ctx.lineTo(x + 108, playableHeight - 134);
      ctx.lineTo(x + 148, playableHeight - 134);
      ctx.lineTo(x + 250, playableHeight);
      ctx.closePath();
      ctx.fill();

      // Snow cap
      ctx.fillStyle = map.silhouetteAccent;
      ctx.beginPath();
      ctx.moveTo(x + 83, playableHeight - 100);
      ctx.lineTo(x + 108, playableHeight - 134);
      ctx.lineTo(x + 148, playableHeight - 134);
      ctx.lineTo(x + 174, playableHeight - 98);
      ctx.lineTo(x + 150, playableHeight - 106);
      ctx.lineTo(x + 128, playableHeight - 96);
      ctx.lineTo(x + 104, playableHeight - 106);
      ctx.closePath();
      ctx.fill();

      // Small pagoda silhouette on right shoulder
      ctx.fillStyle = '#7e5a7b';
      const px = x + 225;
      ctx.fillRect(px - 10, playableHeight - 66, 20, 66);
      for (let tier = 0; tier < 3; tier++) {
        const ty = playableHeight - 36 - tier * 17;
        const tw = 22 - tier * 3;
        ctx.beginPath();
        ctx.moveTo(px - tw, ty);
        ctx.lineTo(px + tw, ty);
        ctx.lineTo(px + tw - 5, ty - 7);
        ctx.lineTo(px - tw + 5, ty - 7);
        ctx.closePath();
        ctx.fill();
      }
    }
    return;
  }

  if (kind === 'alpine' || kind === 'fjord' || kind === 'caldera') {
    const patternW = 220;
    const startX = (cityOffset % patternW) - patternW;
    for (let x = startX; x < w + patternW; x += patternW) {
      ctx.fillStyle = silColor;
      ctx.beginPath();
      ctx.moveTo(x, playableHeight);
      ctx.lineTo(x + 55, playableHeight - 132);
      ctx.lineTo(x + 115, playableHeight - 54);
      ctx.lineTo(x + 165, playableHeight - 148);
      ctx.lineTo(x + 220, playableHeight);
      ctx.closePath();
      ctx.fill();

      if (kind === 'alpine') {
        ctx.fillStyle = map.silhouetteAccent;
        ctx.beginPath();
        ctx.moveTo(x + 55, playableHeight - 132);
        ctx.lineTo(x + 37, playableHeight - 88);
        ctx.lineTo(x + 56, playableHeight - 96);
        ctx.lineTo(x + 73, playableHeight - 88);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(x + 165, playableHeight - 148);
        ctx.lineTo(x + 146, playableHeight - 98);
        ctx.lineTo(x + 165, playableHeight - 108);
        ctx.lineTo(x + 185, playableHeight - 96);
        ctx.closePath();
        ctx.fill();
      } else if (kind === 'fjord') {
        // Warm cabin window lights on fjord shore
        ctx.fillStyle = map.silhouetteAccent;
        ctx.fillRect(x + 98, playableHeight - 28, 6, 7);
        ctx.fillRect(x + 110, playableHeight - 28, 6, 7);
      } else {
        // Glowing lava fissure ribbon down caldera slope
        ctx.strokeStyle = map.silhouetteAccent;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x + 165, playableHeight - 142);
        ctx.lineTo(x + 154, playableHeight - 98);
        ctx.lineTo(x + 166, playableHeight - 60);
        ctx.lineTo(x + 156, playableHeight);
        ctx.stroke();
      }
    }
    return;
  }

  if (kind === 'pyramids') {
    const patternW = 240;
    const startX = (cityOffset % patternW) - patternW;
    for (let x = startX; x < w + patternW; x += patternW) {
      // Large pyramid sunlit + shaded faces
      ctx.fillStyle = map.silhouetteAccent;
      ctx.beginPath();
      ctx.moveTo(x + 20, playableHeight);
      ctx.lineTo(x + 92, playableHeight - 122);
      ctx.lineTo(x + 112, playableHeight);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = silColor;
      ctx.beginPath();
      ctx.moveTo(x + 92, playableHeight - 122);
      ctx.lineTo(x + 164, playableHeight);
      ctx.lineTo(x + 112, playableHeight);
      ctx.closePath();
      ctx.fill();

      // Secondary smaller pyramid
      ctx.fillStyle = map.silhouetteAccent;
      ctx.beginPath();
      ctx.moveTo(x + 148, playableHeight);
      ctx.lineTo(x + 195, playableHeight - 78);
      ctx.lineTo(x + 205, playableHeight);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = silColor;
      ctx.beginPath();
      ctx.moveTo(x + 195, playableHeight - 78);
      ctx.lineTo(x + 236, playableHeight);
      ctx.lineTo(x + 205, playableHeight);
      ctx.closePath();
      ctx.fill();
    }
    return;
  }

  if (kind === 'island') {
    const patternW = 260;
    const startX = (cityOffset % patternW) - patternW;
    for (let x = startX; x < w + patternW; x += patternW) {
      // Calm tropical ocean horizon strip
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(x, playableHeight - 28, patternW + 2, 28);
      // Distant volcanic island silhouette
      ctx.fillStyle = silColor;
      ctx.beginPath();
      ctx.moveTo(x + 28, playableHeight - 26);
      ctx.quadraticCurveTo(x + 112, playableHeight - 120, x + 196, playableHeight - 26);
      ctx.closePath();
      ctx.fill();
    }
    return;
  }

  if (kind === 'kelp') {
    const patternW = 140;
    const startX = (cityOffset % patternW) - patternW;
    for (let x = startX; x < w + patternW; x += patternW) {
      ctx.strokeStyle = silColor;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      for (let k = 0; k < 3; k++) {
        const kx = x + 24 + k * 42;
        const kh = 85 + (k % 2) * 35;
        const sway = Math.sin(elapsedTime * 1.4 + k + x * 0.02) * 8;
        ctx.beginPath();
        ctx.moveTo(kx, playableHeight);
        ctx.quadraticCurveTo(kx + sway, playableHeight - kh * 0.5, kx - sway * 0.6, playableHeight - kh);
        ctx.stroke();
      }
    }
    return;
  }

  if (kind === 'karst') {
    const patternW = 180;
    const startX = (cityOffset % patternW) - patternW;
    for (let x = startX; x < w + patternW; x += patternW) {
      ctx.fillStyle = silColor;
      ctx.beginPath();
      ctx.moveTo(x, playableHeight);
      ctx.quadraticCurveTo(x + 36, playableHeight - 135, x + 76, playableHeight);
      ctx.quadraticCurveTo(x + 124, playableHeight - 155, x + 178, playableHeight);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function drawFoliageLayer(
  ctx: CanvasRenderingContext2D,
  map: GameMapDef,
  w: number,
  playableHeight: number,
  bushOffset: number,
  bushColor: string,
  highlightColor: string,
  elapsedTime: number
): void {
  const kind = map.foliageKind;
  const patternW = 120;
  const startX = (bushOffset % patternW) - patternW;
  const baseY = playableHeight;

  if (kind === 'bushes' || kind === 'sakura') {
    ctx.fillStyle = highlightColor;
    for (let x = startX; x < w + patternW; x += patternW) {
      ctx.beginPath();
      ctx.arc(x + 25, baseY - 12, 24, Math.PI, 0);
      ctx.arc(x + 60, baseY - 18, 28, Math.PI, 0);
      ctx.arc(x + 95, baseY - 10, 22, Math.PI, 0);
      ctx.lineTo(x + 120, baseY);
      ctx.lineTo(x, baseY);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = bushColor;
    for (let x = startX; x < w + patternW; x += patternW) {
      ctx.beginPath();
      ctx.arc(x + 25, baseY - 6, 20, Math.PI, 0);
      ctx.arc(x + 60, baseY - 12, 24, Math.PI, 0);
      ctx.arc(x + 95, baseY - 5, 19, Math.PI, 0);
      ctx.lineTo(x + 120, baseY);
      ctx.lineTo(x, baseY);
      ctx.closePath();
      ctx.fill();
    }
    return;
  }

  if (kind === 'pines') {
    for (let x = startX; x < w + patternW; x += patternW) {
      for (let t = 0; t < 3; t++) {
        const tx = x + 20 + t * 40;
        const th = t === 1 ? 56 : 44;
        ctx.fillStyle = bushColor;
        ctx.beginPath();
        ctx.moveTo(tx, baseY - th);
        ctx.lineTo(tx - 18, baseY);
        ctx.lineTo(tx + 18, baseY);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = highlightColor;
        ctx.beginPath();
        ctx.moveTo(tx, baseY - th);
        ctx.lineTo(tx - 8, baseY - th + 18);
        ctx.lineTo(tx + 8, baseY - th + 18);
        ctx.closePath();
        ctx.fill();
      }
    }
    return;
  }

  if (kind === 'dunes') {
    ctx.fillStyle = highlightColor;
    for (let x = startX; x < w + patternW; x += patternW) {
      ctx.beginPath();
      ctx.moveTo(x, baseY);
      ctx.quadraticCurveTo(x + 60, baseY - 46, x + 120, baseY);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = bushColor;
    for (let x = startX; x < w + patternW; x += patternW) {
      ctx.beginPath();
      ctx.moveTo(x - 30, baseY);
      ctx.quadraticCurveTo(x + 30, baseY - 30, x + 90, baseY);
      ctx.closePath();
      ctx.fill();
    }
    return;
  }

  if (kind === 'palms') {
    for (let x = startX; x < w + patternW; x += patternW) {
      const px = x + 60;
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(px, baseY);
      ctx.quadraticCurveTo(px - 8, baseY - 38, px + 4, baseY - 68);
      ctx.stroke();

      ctx.fillStyle = bushColor;
      for (let a = -2; a <= 2; a++) {
        ctx.save();
        ctx.translate(px + 4, baseY - 68);
        ctx.rotate(a * 0.45 + Math.sin(elapsedTime * 1.5 + a) * 0.04);
        ctx.beginPath();
        ctx.ellipse(14, 0, 16, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    return;
  }

  if (kind === 'corals') {
    for (let x = startX; x < w + patternW; x += patternW) {
      ctx.fillStyle = bushColor;
      ctx.beginPath();
      ctx.arc(x + 28, baseY - 6, 16, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = highlightColor;
      ctx.beginPath();
      ctx.arc(x + 78, baseY - 8, 20, Math.PI, 0);
      ctx.fill();
    }
    return;
  }

  if (kind === 'bamboo') {
    for (let x = startX; x < w + patternW; x += patternW) {
      for (let b = 0; b < 3; b++) {
        const bx = x + 18 + b * 36;
        const bh = 62 + (b % 2) * 22;
        ctx.fillStyle = b % 2 === 0 ? bushColor : highlightColor;
        ctx.fillRect(bx, baseY - bh, 7, bh);
      }
    }
    return;
  }

  if (kind === 'circuit' || kind === 'rocks') {
    ctx.fillStyle = bushColor;
    for (let x = startX; x < w + patternW; x += patternW) {
      ctx.beginPath();
      ctx.moveTo(x, baseY);
      ctx.lineTo(x + 22, baseY - 28);
      ctx.lineTo(x + 48, baseY - 14);
      ctx.lineTo(x + 76, baseY - 36);
      ctx.lineTo(x + 104, baseY - 12);
      ctx.lineTo(x + 120, baseY);
      ctx.closePath();
      ctx.fill();

      if (kind === 'circuit') {
        ctx.fillStyle = highlightColor;
        ctx.fillRect(x + 20, baseY - 28, 4, 2);
        ctx.fillRect(x + 74, baseY - 36, 4, 2);
        ctx.fillStyle = bushColor;
      }
    }
  }
}

export function drawMapPipe(
  ctx: CanvasRenderingContext2D,
  map: GameMapDef,
  x: number,
  y: number,
  w: number,
  h: number,
  isTop: boolean,
  oscillates: boolean
): void {
  if (h <= 0) return;

  // Main tube
  ctx.fillStyle = map.pipeBody;
  ctx.fillRect(x, y, w, h);

  // Specular highlights
  ctx.fillStyle = map.pipeHighlight;
  ctx.fillRect(x + 5, y, 9, h);
  ctx.fillRect(x + 17, y, 3, h);

  // Deep shadow edge
  ctx.fillStyle = map.pipeShadow;
  ctx.fillRect(x + w - 12, y, 12, h);

  // Style-specific details on tube
  if (map.pipeStyle === 'bamboo') {
    ctx.fillStyle = map.pipeShadow;
    for (let jy = y + 28; jy < y + h - 18; jy += 44) {
      ctx.fillRect(x, jy, w, 3);
    }
  } else if (map.pipeStyle === 'sandstone') {
    ctx.strokeStyle = map.pipeShadow;
    ctx.lineWidth = 1.5;
    for (let jy = y + 32; jy < y + h - 16; jy += 32) {
      ctx.beginPath();
      ctx.moveTo(x + 2, jy);
      ctx.lineTo(x + w - 2, jy);
      ctx.stroke();
    }
  } else if (map.pipeStyle === 'obsidian') {
    ctx.strokeStyle = map.pipeAccent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.45, y + 8);
    ctx.lineTo(x + w * 0.35, y + h * 0.5);
    ctx.lineTo(x + w * 0.55, y + h - 8);
    ctx.stroke();
  } else if (map.pipeStyle === 'neon') {
    ctx.fillStyle = map.pipeHighlight;
    ctx.fillRect(x + 2, y, 2, h);
    ctx.fillStyle = map.pipeAccent;
    ctx.fillRect(x + w - 4, y, 2, h);
  }

  // Ink outline
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#543847';
  ctx.strokeRect(x, y, w, h);

  // Pipe collar / rim
  const rimH = 26;
  const rimY = isTop ? y + h - rimH : y;
  ctx.fillStyle = map.pipeBody;
  ctx.fillRect(x - 4, rimY, w + 8, rimH);

  ctx.fillStyle = map.pipeHighlight;
  ctx.fillRect(x + 1, rimY + 2, 10, rimH - 4);
  ctx.fillRect(x + 14, rimY + 2, 3, rimH - 4);

  ctx.fillStyle = map.pipeShadow;
  ctx.fillRect(x + w - 9, rimY + 2, 11, rimH - 4);

  if (map.pipeStyle === 'neon') {
    ctx.fillStyle = map.pipeAccent;
    ctx.fillRect(x - 3, isTop ? rimY + rimH - 4 : rimY + 2, w + 6, 3);
  } else if (map.pipeStyle === 'coral') {
    ctx.fillStyle = map.pipeAccent;
    ctx.beginPath();
    ctx.arc(x + 8, rimY + rimH * 0.5, 4, 0, Math.PI * 2);
    ctx.arc(x + w - 8, rimY + rimH * 0.5, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeRect(x - 4, rimY, w + 8, rimH);

  // Telegraph diamond badge for oscillating pipes
  if (oscillates) {
    const cx = x + w * 0.5;
    const cy = rimY + rimH * 0.5;
    ctx.fillStyle = map.pipeAccent;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 5);
    ctx.lineTo(cx + 5, cy);
    ctx.lineTo(cx, cy + 5);
    ctx.lineTo(cx - 5, cy);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#543847';
    ctx.stroke();
  }
}

export function drawMapGround(
  ctx: CanvasRenderingContext2D,
  map: GameMapDef,
  w: number,
  playableHeight: number,
  groundHeight: number,
  groundOffset: number
): void {
  const groundY = playableHeight;

  // Base earth/sand/stone fill
  ctx.fillStyle = map.groundBody;
  ctx.fillRect(-16, groundY, w + 32, groundHeight + 24);

  // Shadow strip under lip
  ctx.fillStyle = map.groundShadow;
  ctx.fillRect(-16, groundY + 18, w + 32, 7);

  // Top terrain band
  ctx.fillStyle = map.groundTop;
  ctx.fillRect(-16, groundY, w + 32, 18);

  if (map.groundStyle === 'grid') {
    ctx.strokeStyle = map.groundStripe;
    ctx.lineWidth = 2;
    for (let x = groundOffset - 24; x < w + 32; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x + 14, groundY);
      ctx.lineTo(x - 10, groundY + groundHeight + 16);
      ctx.stroke();
    }
    ctx.fillStyle = map.groundTop;
    ctx.fillRect(-16, groundY, w + 32, 4);
  } else if (map.groundStyle === 'magma') {
    ctx.fillStyle = map.groundStripe;
    for (let x = groundOffset - 24; x < w + 32; x += 36) {
      ctx.fillRect(x, groundY + 6, 14, 4);
      ctx.fillRect(x + 18, groundY + 32, 10, 3);
    }
  } else {
    // Classic angled turf / surf / snow / sand chevrons
    ctx.fillStyle = map.groundStripe;
    for (let x = groundOffset - 24; x < w + 32; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, groundY);
      ctx.lineTo(x + 12, groundY);
      ctx.lineTo(x + 4, groundY + 18);
      ctx.lineTo(x - 8, groundY + 18);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Crisp espresso-ink borders
  ctx.strokeStyle = '#543847';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-16, groundY);
  ctx.lineTo(w + 32, groundY);
  ctx.moveTo(-16, groundY + 18);
  ctx.lineTo(w + 32, groundY + 18);
  ctx.stroke();
}
