import { GAMES } from './seed';

/**
 * Certificates are rendered onto a high-resolution canvas (1600×1130) and
 * exported as a PNG. Canvas rendering keeps the download pixel-perfect and
 * independent of the visitor's CSS environment (html2canvas-equivalent, but
 * with full control over fonts, gradients and shadows).
 */

const W = 1600;
const H = 1130;

const COLORS = {
  baby: '#FFE4EF',
  blush: '#FFC4D6',
  cherry: '#F28FB5',
  dark: '#642D46',
  mauve: '#9C6B84',
  white: '#FFFFFF',
  cream: '#FFF7FB',
};

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function heartPath(ctx, x, y, size) {
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.62);
  ctx.bezierCurveTo(x - size * 1.15, y - size * 0.15, x - size * 0.42, y - size * 0.9, x, y - size * 0.38);
  ctx.bezierCurveTo(x + size * 0.42, y - size * 0.9, x + size * 1.15, y - size * 0.15, x, y + size * 0.62);
  ctx.closePath();
}

function drawHeart(ctx, x, y, size, color, rotation = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  heartPath(ctx, 0, 0, size);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawSparkle(ctx, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 4; i += 1) {
    ctx.rotate(Math.PI / 2);
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(size * 0.16, -size * 0.16, 0, -size);
    ctx.quadraticCurveTo(-size * 0.16, -size * 0.16, 0, 0);
  }
  ctx.fill();
  ctx.restore();
}

function drawBow(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = COLORS.cherry;
  ctx.beginPath();
  ctx.ellipse(-size * 0.55, 0, size * 0.55, size * 0.4, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(size * 0.55, 0, size * 0.55, size * 0.4, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.24, 0, Math.PI * 2);
  ctx.fillStyle = '#FFD8E6';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.7)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

/** A little cat, drawn with the certificate's palette. */
function drawCat(ctx, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // tail
  ctx.strokeStyle = COLORS.blush;
  ctx.lineWidth = 26;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(58, 46);
  ctx.bezierCurveTo(110, 40, 112, -12, 82, -22);
  ctx.stroke();

  // body
  ctx.beginPath();
  ctx.ellipse(0, 32, 74, 54, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = COLORS.blush;
  ctx.lineWidth = 4;
  ctx.stroke();

  // head
  ctx.beginPath();
  ctx.ellipse(0, -34, 66, 58, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = COLORS.blush;
  ctx.stroke();

  // ears
  const ear = (sign) => {
    ctx.beginPath();
    ctx.moveTo(sign * 20 - 6, -82);
    ctx.quadraticCurveTo(sign * 46, -124, sign * 56, -74);
    ctx.quadraticCurveTo(sign * 34, -64, sign * 20, -60);
    ctx.closePath();
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = COLORS.blush;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(sign * 30 - 2, -82);
    ctx.quadraticCurveTo(sign * 44, -104, sign * 48, -78);
    ctx.quadraticCurveTo(sign * 36, -74, sign * 30, -70);
    ctx.closePath();
    ctx.fillStyle = COLORS.blush;
    ctx.fill();
  };
  ear(-1);
  ear(1);

  // eyes
  ctx.fillStyle = COLORS.dark;
  ctx.beginPath();
  ctx.ellipse(-24, -36, 7.5, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(24, -36, 7.5, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(-21, -40, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(27, -40, 2.4, 0, Math.PI * 2);
  ctx.fill();

  // blush
  ctx.fillStyle = 'rgba(242,143,181,.45)';
  ctx.beginPath();
  ctx.ellipse(-42, -18, 12, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(42, -18, 12, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // nose + mouth
  ctx.fillStyle = COLORS.cherry;
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(-5, -24);
  ctx.lineTo(5, -24);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = COLORS.dark;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, -17);
  ctx.quadraticCurveTo(0, -8, -9, -9);
  ctx.moveTo(0, -17);
  ctx.quadraticCurveTo(0, -8, 9, -9);
  ctx.stroke();

  // whiskers
  ctx.strokeStyle = 'rgba(100,45,70,.45)';
  ctx.lineWidth = 2.4;
  [-1, 1].forEach((sign) => {
    [0, 1].forEach((i) => {
      ctx.beginPath();
      ctx.moveTo(sign * 46, -24 + i * 10);
      ctx.quadraticCurveTo(sign * 70, -28 + i * 12, sign * 82, -22 + i * 14);
      ctx.stroke();
    });
  });

  drawBow(ctx, -34, -90, 20);
  drawHeart(ctx, 74, -50, 15, COLORS.blush, 0.2);
  drawSparkle(ctx, 92, -92, 12, '#FFD8E6');
  ctx.restore();
}

function drawSeal(ctx, cx, cy, code) {
  ctx.save();
  // ribbon tails
  ctx.fillStyle = COLORS.cherry;
  ctx.beginPath();
  ctx.moveTo(cx - 46, cy + 52);
  ctx.lineTo(cx - 6, cy + 52);
  ctx.lineTo(cx - 26, cy + 132);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx + 46, cy + 52);
  ctx.lineTo(cx + 6, cy + 52);
  ctx.lineTo(cx + 26, cy + 132);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, 76, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = COLORS.cherry;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 62, 0, Math.PI * 2);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(242,143,181,.5)';
  ctx.stroke();

  drawSparkle(ctx, cx, cy - 34, 16, COLORS.cherry);
  ctx.fillStyle = COLORS.dark;
  ctx.font = '700 30px Quicksand, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(code, cx, cy + 4);
  ctx.font = '600 13px Quicksand, sans-serif';
  ctx.fillStyle = COLORS.mauve;
  ctx.fillText('LITTLE WORLD', cx, cy + 36);
  ctx.restore();
}

function wrapText(ctx, text, maxWidth) {
  const words = String(text).split(' ');
  const lines = [];
  let line = '';
  words.forEach((word) => {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  });
  if (line) lines.push(line);
  return lines;
}

const formatDate = (iso) => {
  const date = iso ? new Date(iso) : new Date();
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
};

export async function buildCertificateCanvas(cert) {
  if (document.fonts?.load) {
    try {
      await Promise.all([
        document.fonts.load('700 40px Quicksand'),
        document.fonts.load('600 40px Quicksand'),
        document.fonts.load('40px "Gochi Hand"'),
      ]);
      await document.fonts.ready;
    } catch {
      /* fall back to system fonts */
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Background wash
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#FFFFFF');
  bg.addColorStop(0.45, '#FFF5FA');
  bg.addColorStop(1, '#FFD9E7');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glow = (x, y, r, color) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  glow(230, 180, 420, 'rgba(255,255,255,0.95)');
  glow(W - 220, H - 150, 520, 'rgba(255,196,214,0.55)');
  glow(120, H - 80, 360, 'rgba(255,255,255,0.75)');

  // soft dot texture
  ctx.fillStyle = 'rgba(242,143,181,.16)';
  for (let x = 80; x < W - 60; x += 34) {
    for (let y = 90; y < H - 60; y += 34) {
      ctx.beginPath();
      ctx.arc(x, y, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Borders
  ctx.save();
  ctx.strokeStyle = COLORS.cherry;
  ctx.lineWidth = 12;
  roundRect(ctx, 34, 34, W - 68, H - 68, 46);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(100,45,70,.22)';
  ctx.lineWidth = 2;
  roundRect(ctx, 64, 64, W - 128, H - 128, 32);
  ctx.stroke();
  ctx.restore();

  // corner decorations
  [
    [104, 110],
    [W - 104, 110],
    [104, H - 116],
    [W - 104, H - 116],
  ].forEach(([x, y], i) => {
    drawHeart(ctx, x, y, 16, 'rgba(242,143,181,.55)', i % 2 ? -0.3 : 0.3);
    drawSparkle(ctx, x + (i % 2 ? -38 : 38), y + 8, 9, 'rgba(255,196,214,.9)');
  });

  const centered = (text, y, font, color, spacing) => {
    ctx.save();
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (spacing && 'letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`;
    ctx.fillText(text, W / 2, y);
    ctx.restore();
  };

  centered("✦  ARADHYA'S LITTLE WORLD  ✦", 128, '600 24px Quicksand, sans-serif', COLORS.mauve, 5);

  // title
  const titleFont = '700 68px Quicksand, sans-serif';
  ctx.save();
  ctx.font = titleFont;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const titleText = cert.title || 'Certificate of Friendship';
  const titleSize = Math.min(68, ctx.measureText(titleText).width > 1240 ? 1240 / (ctx.measureText(titleText).width / 68) : 68);
  ctx.font = `700 ${titleSize}px Quicksand, sans-serif`;
  ctx.fillStyle = COLORS.dark;
  ctx.fillText(titleText, W / 2, 246);
  ctx.restore();

  centered('THIS CERTIFICATE IS PROUDLY PRESENTED TO', 318, '600 19px Quicksand, sans-serif', COLORS.mauve, 4);

  // visitor name
  ctx.save();
  ctx.font = '104px "Gochi Hand", cursive';
  ctx.fillStyle = COLORS.cherry;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const name = cert.visitorName || 'A lovely visitor';
  const nameWidth = Math.min(ctx.measureText(name).width, 1180);
  ctx.fillText(name, W / 2, 432);

  // flourish under the name
  ctx.strokeStyle = 'rgba(242,143,181,.8)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(W / 2 - nameWidth / 2 - 20, 492);
  ctx.bezierCurveTo(W / 2 - nameWidth / 4, 508, W / 2 + nameWidth / 4, 476, W / 2 + nameWidth / 2 + 20, 492);
  ctx.stroke();
  drawHeart(ctx, W / 2, 498, 9, COLORS.cherry);
  ctx.restore();

  const game = GAMES[cert.gameId];
  const eventTitle = cert.gameTitle || game?.title || 'a game in Aradhya’s little world';
  centered(`for completing “${eventTitle}”`, 552, '500 30px Quicksand, sans-serif', COLORS.dark);

  // stats pills
  const stats = Array.isArray(cert.stats) && cert.stats.length ? cert.stats.slice(0, 3) : [];
  if (stats.length) {
    ctx.save();
    const pillH = 86;
    const gap = 26;
    const metrics = stats.map((stat) => {
      ctx.font = '700 32px Quicksand, sans-serif';
      const valueW = ctx.measureText(String(stat.value)).width;
      ctx.font = '600 15px Quicksand, sans-serif';
      const labelW = ctx.measureText(String(stat.label).toUpperCase()).width;
      return Math.max(valueW, labelW) + 76;
    });
    const totalW = metrics.reduce((a, b) => a + b, 0) + gap * (stats.length - 1);
    let x = W / 2 - totalW / 2;
    const y = 606;
    stats.forEach((stat, index) => {
      const width = metrics[index];
      roundRect(ctx, x, y, width, pillH, 28);
      ctx.fillStyle = 'rgba(255,255,255,.92)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(242,143,181,.55)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '600 14px Quicksand, sans-serif';
      ctx.fillStyle = COLORS.mauve;
      if ('letterSpacing' in ctx) ctx.letterSpacing = '2px';
      ctx.fillText(String(stat.label).toUpperCase(), x + width / 2, y + 28);
      ctx.letterSpacing = '0px';
      ctx.font = '700 31px Quicksand, sans-serif';
      ctx.fillStyle = COLORS.dark;
      ctx.fillText(String(stat.value), x + width / 2, y + 58);
      x += width + gap;
    });
    ctx.restore();
  }

  // flavour line
  const flavour =
    cert.flavour || `${cert.visitorName || 'This visitor'} is officially part of Aradhya’s little world.`;
  ctx.save();
  ctx.font = 'italic 500 26px Quicksand, sans-serif';
  ctx.fillStyle = COLORS.mauve;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const flavourLines = wrapText(ctx, flavour, 1120).slice(0, 2);
  flavourLines.forEach((line, i) => {
    ctx.fillText(line, W / 2, 742 + i * 36);
  });
  ctx.restore();

  drawCat(ctx, 250, 908, 1.02);
  drawSeal(ctx, W - 250, 900, (cert.id || 'AW-EXP-000000').split('-')[1] || 'AW');

  // signature
  ctx.save();
  ctx.strokeStyle = 'rgba(100,45,70,.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 210, 890);
  ctx.lineTo(W / 2 + 210, 890);
  ctx.stroke();
  ctx.font = '54px "Gochi Hand", cursive';
  ctx.fillStyle = COLORS.dark;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Aradhya ♡', W / 2, 940);
  ctx.font = '600 15px Quicksand, sans-serif';
  ctx.fillStyle = COLORS.mauve;
  if ('letterSpacing' in ctx) ctx.letterSpacing = '3px';
  ctx.fillText('FOUNDER OF THIS LITTLE WORLD', W / 2, 986);
  ctx.restore();

  // footer
  ctx.save();
  ctx.font = '600 20px Quicksand, sans-serif';
  ctx.fillStyle = COLORS.mauve;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(`Certificate ID · ${cert.id || 'AW-EXP-000000'}`, 118, 1058);
  ctx.textAlign = 'right';
  ctx.fillText(`Issued ${formatDate(cert.issuedAt)}`, W - 118, 1058);
  ctx.restore();

  // sparkle confetti
  const sparkles = [
    [330, 300, 14],
    [1270, 286, 12],
    [420, 700, 10],
    [1180, 700, 11],
    [122, 610, 12],
    [1480, 560, 13],
    [880, 148, 9],
    [700, 90, 8],
  ];
  sparkles.forEach(([x, y, s], i) => {
    drawSparkle(ctx, x, y, s, i % 2 ? 'rgba(242,143,181,.55)' : 'rgba(255,196,214,.85)');
  });
  [
    [380, 220, 11],
    [1190, 220, 9],
    [250, 760, 8],
    [1350, 760, 10],
  ].forEach(([x, y, s], i) => drawHeart(ctx, x, y, s, 'rgba(242,143,181,.35)', i % 2 ? 0.4 : -0.4));

  return canvas;
}

export async function certificateDataUrl(cert) {
  const canvas = await buildCertificateCanvas(cert);
  return canvas.toDataURL('image/png');
}

export function certificateFileName(cert) {
  const safeName = String(cert.visitorName || 'visitor').replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  const safeGame = String(cert.gameId || 'certificate');
  return `aradhya-certificate-${safeGame}-${safeName}-${cert.id}.png`;
}

export async function downloadCertificate(cert) {
  const canvas = await buildCertificateCanvas(cert);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = certificateFileName(cert);
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
