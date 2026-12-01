import { BirdSkin } from './types';

export interface BirdRenderOptions {
  wingOffset: number;
  isBlinking?: boolean;
  radius?: number;
}

const INK = '#543847';

function traceClassicBody(ctx: CanvasRenderingContext2D, r: number): void {
  ctx.beginPath();
  ctx.ellipse(0, 0, r + 1.5, r - 0.5, 0, 0, Math.PI * 2);
}

function drawTail(ctx: CanvasRenderingContext2D, skin: BirdSkin, r: number): void {
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.lineJoin = 'round';

  switch (skin.id) {
    case 'eagle': {
      // Iconic fanned white tail feathers
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-r + 3, -4);
      ctx.lineTo(-r - 11, -7);
      ctx.lineTo(-r - 9, -1);
      ctx.lineTo(-r - 12, 3);
      ctx.lineTo(-r - 8, 7);
      ctx.lineTo(-r + 3, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'toucan': {
      // Sleek squared black tail
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.moveTo(-r + 3, -3);
      ctx.lineTo(-r - 11, -5);
      ctx.lineTo(-r - 11, 5);
      ctx.lineTo(-r + 3, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'sparrow':
    case 'robin': {
      // Slender notched songbird tail
      ctx.fillStyle = skin.wingColor;
      ctx.beginPath();
      ctx.moveTo(-r + 3, -2);
      ctx.lineTo(-r - 10, -5);
      ctx.lineTo(-r - 7, 1);
      ctx.lineTo(-r - 10, 5);
      ctx.lineTo(-r + 3, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'kingfisher': {
      // Compact stubby cobalt-teal tail
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.moveTo(-r + 3, -2);
      ctx.lineTo(-r - 7, -3);
      ctx.lineTo(-r - 6, 4);
      ctx.lineTo(-r + 3, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'owl': {
      // Soft rounded buff tail
      ctx.fillStyle = '#e6ccb2';
      ctx.beginPath();
      ctx.moveTo(-r + 3, -3);
      ctx.quadraticCurveTo(-r - 11, 0, -r - 8, 6);
      ctx.lineTo(-r + 3, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    default:
      break;
  }
}

function drawPlumage(ctx: CanvasRenderingContext2D, skin: BirdSkin, r: number): void {
  // Base body fill
  ctx.fillStyle = skin.bodyColor;
  traceClassicBody(ctx, r);
  ctx.fill();

  // Clip interior markings cleanly inside the silhouette
  ctx.save();
  traceClassicBody(ctx, r);
  ctx.clip();

  switch (skin.id) {
    case 'sparrow': {
      // Cream-buff underside & cheek
      ctx.fillStyle = '#f3ead8';
      ctx.beginPath();
      ctx.ellipse(2, 6, r - 1, r * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();

      // Chestnut-brown cap
      ctx.fillStyle = '#7c3f23';
      ctx.beginPath();
      ctx.ellipse(3, -11, r * 0.85, 7, 0.08, 0, Math.PI * 2);
      ctx.fill();

      // Pale gray-white cheek patch
      ctx.fillStyle = '#faf5eb';
      ctx.beginPath();
      ctx.ellipse(7, 0, 7.5, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Classic male House Sparrow black throat bib
      ctx.fillStyle = '#2b211b';
      ctx.beginPath();
      ctx.moveTo(8, 3);
      ctx.quadraticCurveTo(15, 7, 10, 14);
      ctx.quadraticCurveTo(2, 14, 1, 7);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'kingfisher': {
      // Bright rufous-orange breast & cheek
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.ellipse(3, 6.5, r - 1.5, r * 0.56, -0.08, 0, Math.PI * 2);
      ctx.fill();

      // Crisp white throat & neck flash
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(4, 1.5, 6.2, 4.2, -0.25, 0, Math.PI * 2);
      ctx.fill();

      // Iridescent cyan crown & back highlight
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.ellipse(-2, -10.5, 11, 4, -0.1, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'robin': {
      // Soft cream lower belly
      ctx.fillStyle = '#f5efe6';
      ctx.beginPath();
      ctx.ellipse(-2, 10, r * 0.72, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Unmistakable warm orange-red breast & face patch
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.ellipse(9, 2, 10.5, 11, -0.15, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.ellipse(10, 2, 6, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'toucan': {
      // Crisp white throat & chest bib
      ctx.fillStyle = '#fafafa';
      ctx.beginPath();
      ctx.ellipse(9, 1, 9.5, 10.5, 0.1, 0, Math.PI * 2);
      ctx.fill();

      // Subtle golden rim at bottom of white bib
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(8, 1, 9.8, 0.25, 2.2);
      ctx.stroke();
      break;
    }

    case 'owl': {
      // Snow-white speckled chest
      ctx.fillStyle = '#fdfaf4';
      ctx.beginPath();
      ctx.ellipse(3, 7, r * 0.78, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Subtle cinnamon speckles along back
      ctx.fillStyle = '#a47148';
      for (const [sx, sy] of [
        [-10, -6],
        [-5, -9],
        [-12, 1],
        [-7, -2],
      ]) {
        ctx.beginPath();
        ctx.arc(sx, sy, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Heart-shaped white Barn Owl facial disc
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#a47148';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(7, -11);
      ctx.bezierCurveTo(15, -11, 16, -2, 10, 5);
      ctx.quadraticCurveTo(5, 7, 1, 2);
      ctx.bezierCurveTo(-2, -5, 1, -11, 7, -11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'eagle': {
      // Pure snow-white feathered head & neck collar
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-3, -r);
      ctx.lineTo(r + 4, -r);
      ctx.lineTo(r + 4, 5);
      ctx.lineTo(10, 3);
      ctx.lineTo(7, 7);
      ctx.lineTo(3, 2);
      ctx.lineTo(-1, 5);
      ctx.lineTo(-4, -1);
      ctx.closePath();
      ctx.fill();

      // Subtle dark-brown breast shadow
      ctx.fillStyle = '#3b271a';
      ctx.beginPath();
      ctx.ellipse(-2, 10, r - 2, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    default: {
      // Classic belly shading
      ctx.fillStyle = skin.bellyColor;
      ctx.beginPath();
      ctx.ellipse(-1, 6, r - 3, r * 0.48, 0, 0, Math.PI);
      ctx.fill();
      break;
    }
  }

  ctx.restore();

  // Outer body ink outline
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = INK;
  traceClassicBody(ctx, r);
  ctx.stroke();
}

function drawWing(ctx: CanvasRenderingContext2D, skin: BirdSkin, wingOffset: number): void {
  ctx.save();
  ctx.translate(-5, 1 + wingOffset * 0.5);
  ctx.rotate(wingOffset * 0.07);

  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;

  if (skin.category === 'real') {
    // Layered feathered real-bird wing
    ctx.fillStyle = skin.wingColor;
    ctx.beginPath();
    ctx.moveTo(7, -2);
    ctx.quadraticCurveTo(2, -7, -7, -4);
    ctx.quadraticCurveTo(-13, 0, -9, 5);
    ctx.quadraticCurveTo(-2, 8, 6, 4);
    ctx.quadraticCurveTo(9, 1, 7, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Species wing detail
    if (skin.id === 'sparrow') {
      ctx.strokeStyle = '#f3ead8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-4, -2);
      ctx.lineTo(3, -1);
      ctx.stroke();
    } else if (skin.id === 'kingfisher') {
      ctx.fillStyle = '#67e8f9';
      for (const [fx, fy] of [
        [-4, -1],
        [0, 0],
        [-2, 2.5],
      ]) {
        ctx.beginPath();
        ctx.arc(fx, fy, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (skin.id === 'owl') {
      ctx.strokeStyle = '#8c5a32';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(2, -1);
      ctx.moveTo(-5, 3);
      ctx.lineTo(3, 2);
      ctx.stroke();
    } else if (skin.id === 'eagle') {
      ctx.strokeStyle = '#26170e';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-8, 1);
      ctx.lineTo(-1, 1);
      ctx.moveTo(-7, 3.5);
      ctx.lineTo(1, 3);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = skin.wingColor;
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawEye(ctx: CanvasRenderingContext2D, skin: BirdSkin, isBlinking: boolean): void {
  const ex = skin.id === 'owl' ? 8 : 7;
  const ey = skin.id === 'owl' ? -4.5 : -5;

  if (isBlinking) {
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = INK;
    ctx.beginPath();
    ctx.moveTo(ex - 3, ey);
    ctx.lineTo(ex + 4, ey);
    ctx.stroke();
    return;
  }

  ctx.lineWidth = 1.8;
  ctx.strokeStyle = INK;

  if (skin.id === 'toucan') {
    // Vivid sky-blue eye ring
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(ex, ey, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.arc(ex + 0.6, ey, 2.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex + 1.5, ey - 1, 1, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (skin.id === 'eagle') {
    // Fierce golden-yellow raptor eye + brow ridge
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(ex, ey + 0.5, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1f171b';
    ctx.beginPath();
    ctx.arc(ex + 0.8, ey + 0.5, 2.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex + 1.5, ey - 0.3, 0.85, 0, Math.PI * 2);
    ctx.fill();

    // Fierce white brow ridge
    ctx.fillStyle = '#ffffff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(ex - 5, ey - 2.5);
    ctx.lineTo(ex + 5, ey - 4.2);
    ctx.lineTo(ex + 4, ey - 1.5);
    ctx.lineTo(ex - 4, ey - 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    return;
  }

  if (skin.id === 'sparrow' || skin.id === 'kingfisher' || skin.id === 'robin' || skin.id === 'owl') {
    // Glossy real-bird dark eye with crisp catchlight
    const eyeRadius = skin.id === 'owl' ? 3.8 : 3.5;
    ctx.fillStyle = '#1f171b';
    ctx.beginPath();
    ctx.arc(ex, ey, eyeRadius, 0, Math.PI * 2);
    ctx.fill();

    // Subtle rim highlight
    ctx.strokeStyle = skin.id === 'robin' ? '#f5efe6' : INK;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex + 1.1, ey - 1.1, 1.2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // Classic cartoon eye
  ctx.fillStyle = skin.eyeColor ?? '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(ex, ey, 5.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#1f171b';
  ctx.beginPath();
  ctx.arc(ex + 2, ey, 2.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(ex + 2.8, ey - 1, 0.9, 0, Math.PI * 2);
  ctx.fill();
}

function drawBeak(ctx: CanvasRenderingContext2D, skin: BirdSkin): void {
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.lineJoin = 'round';

  switch (skin.id) {
    case 'toucan': {
      // Iconic oversized curved golden-orange bill with black tip
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(12, -7);
      ctx.quadraticCurveTo(27, -7, 30, 3);
      ctx.quadraticCurveTo(22, 6, 12, 4);
      ctx.closePath();

      const grad = ctx.createLinearGradient(12, 0, 30, 0);
      grad.addColorStop(0, '#facc15');
      grad.addColorStop(0.65, '#fb923c');
      grad.addColorStop(1, '#ea580c');
      ctx.fillStyle = grad;
      ctx.fill();

      // Black bill tip clipped cleanly inside bill path
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.ellipse(29, 0, 4.5, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.stroke();

      // Smile/bill split line
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(12.5, 0.5);
      ctx.quadraticCurveTo(21, 1.5, 28.5, 2.5);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'kingfisher': {
      // Long sharp diving dagger bill
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.moveTo(12, -3.5);
      ctx.lineTo(29, 0);
      ctx.lineTo(12, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.moveTo(12, 1.5);
      ctx.lineTo(25, 0.5);
      ctx.lineTo(12, 4.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'eagle': {
      // Bold hooked yellow raptor beak
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(12, -4);
      ctx.quadraticCurveTo(23, -4, 24, 4);
      ctx.quadraticCurveTo(21.5, 2, 19, 2);
      ctx.lineTo(12, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ca8a04';
      ctx.beginPath();
      ctx.moveTo(12, 2);
      ctx.lineTo(20, 2);
      ctx.lineTo(12, 5.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'owl': {
      // Compact hooked pale horn raptor beak
      ctx.fillStyle = '#e7d8c9';
      ctx.beginPath();
      ctx.moveTo(13, -2.5);
      ctx.quadraticCurveTo(20, -2, 19.5, 4);
      ctx.lineTo(16.5, 2.5);
      ctx.lineTo(13, 3.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'sparrow': {
      // Short stout conical seed-eating beak
      ctx.fillStyle = skin.beakTop;
      ctx.beginPath();
      ctx.moveTo(12, -3);
      ctx.lineTo(21.5, 0.5);
      ctx.lineTo(12, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = skin.beakBottom;
      ctx.beginPath();
      ctx.moveTo(12, 1.5);
      ctx.lineTo(20, 1.5);
      ctx.lineTo(12, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'robin': {
      // Delicate slender pointed songbird beak
      ctx.fillStyle = skin.beakTop;
      ctx.beginPath();
      ctx.moveTo(13, -2);
      ctx.lineTo(23, 0.5);
      ctx.lineTo(13, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = skin.beakBottom;
      ctx.beginPath();
      ctx.moveTo(13, 1.5);
      ctx.lineTo(21, 1.5);
      ctx.lineTo(13, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    default: {
      // Classic two-part arcade beak
      ctx.fillStyle = skin.beakTop;
      ctx.beginPath();
      ctx.moveTo(12, -1);
      ctx.lineTo(24, 2.5);
      ctx.lineTo(12, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = skin.beakBottom;
      ctx.beginPath();
      ctx.moveTo(12, 4.5);
      ctx.lineTo(21, 5.5);
      ctx.lineTo(12, 8.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
  }
}

export function drawBirdSprite(
  ctx: CanvasRenderingContext2D,
  skin: BirdSkin,
  opts: BirdRenderOptions
): void {
  const r = opts.radius ?? 16;
  const isBlinking = opts.isBlinking ?? false;

  // Tail behind body
  drawTail(ctx, skin, r);

  // Optional classic crest tuft (Cardinal, Jay, Phoenix)
  if (skin.crestColor) {
    ctx.fillStyle = skin.crestColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -r + 2);
    ctx.lineTo(-10, -r - 7);
    ctx.lineTo(1, -r - 3);
    ctx.lineTo(5, -r - 8);
    ctx.lineTo(7, -r + 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Body & species plumage
  drawPlumage(ctx, skin, r);

  // Expressive species beak
  drawBeak(ctx, skin);

  // Animated wing
  drawWing(ctx, skin, opts.wingOffset);

  // Species eye
  drawEye(ctx, skin, isBlinking);
}
