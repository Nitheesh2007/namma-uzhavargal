import QRCode from 'qrcode';

export const WEBSITE_URL = 'https://namma-uzhavargal26.vercel.app/';

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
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

function wrapText(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Renders a crisp scannable QR code badge onto the poster canvas.
 */
async function drawWebsiteQrCode(ctx, { x, y, boxSize, url }) {
  const padding = 8;
  const qrSize = boxSize - padding * 2;
  const qrCanvas = document.createElement('canvas');

  await QRCode.toCanvas(qrCanvas, url, {
    width: qrSize,
    margin: 1,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#0f3622',
      light: '#ffffff',
    },
  });

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.25)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#ffffff';
  drawRoundedRect(ctx, x, y, boxSize, boxSize, 16);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = '#d9ad4e';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, x, y, boxSize, boxSize, 16);
  ctx.stroke();

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(qrCanvas, x + padding, y + padding, qrSize, qrSize);
  ctx.restore();
}

/**
 * Generates a 1080x1350 PNG registration poster data URL with the user's details,
 * official logo, scannable website QR code, and website link.
 */
export async function generateRegistrationPoster({
  full_name,
  district,
  village,
  memberNumber,
  createdAt,
  lang = 'en',
  websiteUrl = WEBSITE_URL,
}) {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Deep forest green background
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#0f3622');
  bg.addColorStop(0.5, '#194d32');
  bg.addColorStop(1, '#0e301e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle ambient glow
  const glow = ctx.createRadialGradient(540, 290, 40, 540, 290, 520);
  glow.addColorStop(0, 'rgba(214, 168, 72, 0.22)');
  glow.addColorStop(1, 'rgba(214, 168, 72, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Outer gold frame
  ctx.strokeStyle = 'rgba(217, 173, 78, 0.65)';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, 36, 36, width - 72, height - 72, 34);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 50, 50, width - 100, height - 100, 26);
  ctx.stroke();

  // Top badge
  const isTa = lang === 'ta';
  const topBadgeText = isTa
    ? 'அதிகாரப்பூர்வ சமூக பதிவு சான்று'
    : 'OFFICIAL COMMUNITY REGISTRATION';
  ctx.font = '700 22px "DM Sans", "Noto Sans Tamil", sans-serif';
  const badgeW = Math.min(ctx.measureText(topBadgeText).width + 68, 740);
  ctx.fillStyle = 'rgba(217, 173, 78, 0.16)';
  drawRoundedRect(ctx, (width - badgeW) / 2, 78, badgeW, 48, 24);
  ctx.fill();
  ctx.strokeStyle = 'rgba(217, 173, 78, 0.7)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#f2d084';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(topBadgeText, width / 2, 103);

  // Circular logo emblem
  const logoCenterX = width / 2;
  const logoCenterY = 264;
  const logoRadius = 112;

  ctx.save();
  ctx.beginPath();
  ctx.arc(logoCenterX, logoCenterY, logoRadius + 8, 0, Math.PI * 2);
  ctx.fillStyle = '#d9ad4e';
  ctx.fill();
  ctx.restore();

  try {
    const logoImg = await loadImage('/logo.jpg');
    ctx.save();
    ctx.beginPath();
    ctx.arc(logoCenterX, logoCenterY, logoRadius, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(
      logoCenterX - logoRadius,
      logoCenterY - logoRadius,
      logoRadius * 2,
      logoRadius * 2
    );
    ctx.drawImage(
      logoImg,
      logoCenterX - logoRadius,
      logoCenterY - logoRadius,
      logoRadius * 2,
      logoRadius * 2
    );
    ctx.restore();
  } catch {
    ctx.beginPath();
    ctx.arc(logoCenterX, logoCenterY, logoRadius, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }

  // Brand title
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 54px "Noto Sans Tamil", "DM Sans", sans-serif';
  ctx.fillText('நம்ம உழவர்கள்', width / 2, 434);

  ctx.fillStyle = '#d8e8d9';
  ctx.font = '700 22px "DM Sans", sans-serif';
  ctx.fillText('NAMMA UZHAVARGAL', width / 2, 482);

  // Main certificate card
  const cardX = 88;
  const cardY = 524;
  const cardW = width - 176;
  const cardH = 516;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = '#fbfcf8';
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 30);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = '#d9ad4e';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 30);
  ctx.stroke();

  // Member ribbon inside card
  const memberBadge = memberNumber
    ? isTa
      ? `உறுப்பினர் எண் #${memberNumber}`
      : `SUPPORTER #${memberNumber}`
    : isTa
      ? 'உறுப்பினர் சான்று'
      : 'PROUD SUPPORTER';

  ctx.fillStyle = '#184e31';
  drawRoundedRect(ctx, width / 2 - 140, cardY + 32, 280, 44, 22);
  ctx.fill();
  ctx.fillStyle = '#f8e6b4';
  ctx.font = '700 20px "DM Sans", "Noto Sans Tamil", sans-serif';
  ctx.fillText(memberBadge, width / 2, cardY + 55);

  // Subtitle
  ctx.fillStyle = '#536c5d';
  ctx.font = '600 24px "DM Sans", "Noto Sans Tamil", sans-serif';
  ctx.fillText(
    isTa ? 'இணையத்தில் இணைந்தமைக்கு நன்றி' : 'Thank you for standing with our farmers',
    width / 2,
    cardY + 114
  );

  // Registrant Name (wrapped if long)
  ctx.fillStyle = '#123925';
  ctx.font = '800 46px "DM Sans", "Noto Sans Tamil", sans-serif';
  const nameLines = wrapText(ctx, full_name, cardW - 110).slice(0, 2);
  let yCursor = cardY + (nameLines.length > 1 ? 174 : 192);
  for (const line of nameLines) {
    ctx.fillText(line, width / 2, yCursor);
    yCursor += 56;
  }

  // Divider line
  const divY = cardY + 276;
  ctx.strokeStyle = 'rgba(24, 78, 49, 0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cardX + 80, divY);
  ctx.lineTo(cardX + cardW - 80, divY);
  ctx.stroke();

  // Location & Date columns
  const colLeftX = width / 2 - 190;
  const colRightX = width / 2 + 190;

  ctx.fillStyle = '#6c8273';
  ctx.font = '700 18px "DM Sans", "Noto Sans Tamil", sans-serif';
  ctx.fillText(isTa ? 'இடம் / மாவட்டம்' : 'VILLAGE & DISTRICT', colLeftX, divY + 42);
  ctx.fillText(isTa ? 'பதிவு தேதி' : 'JOINED ON', colRightX, divY + 42);

  ctx.fillStyle = '#17402b';
  ctx.font = '700 25px "DM Sans", "Noto Sans Tamil", sans-serif';
  const locationText = `${village}, ${district}`;
  const locLines = wrapText(ctx, locationText, 340).slice(0, 2);
  locLines.forEach((line, idx) => {
    ctx.fillText(line, colLeftX, divY + 82 + idx * 32);
  });

  const parsedDate = createdAt ? new Date(createdAt) : new Date();
  const dateObj = Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate;
  const dateStr = dateObj.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  ctx.fillText(dateStr, colRightX, divY + 82);

  // Motto banner at bottom of card
  ctx.fillStyle = '#edf5e9';
  drawRoundedRect(ctx, cardX + 44, cardY + cardH - 88, cardW - 88, 58, 16);
  ctx.fill();
  ctx.fillStyle = '#1c5a37';
  ctx.font = '700 23px "Noto Sans Tamil", "DM Sans", sans-serif';
  ctx.fillText('விவசாயம் காப்போம்! விவசாயிகளை உயர்த்துவோம்!', width / 2, cardY + cardH - 59);

  // Poster Footer Band with Website Link + Scannable QR Code
  const footerX = cardX;
  const footerY = 1064;
  const footerW = cardW;
  const footerH = 212;

  ctx.fillStyle = 'rgba(8, 28, 17, 0.55)';
  drawRoundedRect(ctx, footerX, footerY, footerW, footerH, 24);
  ctx.fill();
  ctx.strokeStyle = 'rgba(217, 173, 78, 0.45)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, footerX, footerY, footerW, footerH, 24);
  ctx.stroke();

  const qrBoxSize = 148;
  const qrBoxX = footerX + footerW - qrBoxSize - 28;
  const qrBoxY = footerY + 18;

  try {
    await drawWebsiteQrCode(ctx, {
      x: qrBoxX,
      y: qrBoxY,
      boxSize: qrBoxSize,
      url: websiteUrl,
    });
  } catch {
    // Keep footer text legible even if QR rendering unexpectedly fails
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2d084';
  ctx.font = '700 14px "DM Sans", "Noto Sans Tamil", sans-serif';
  ctx.fillText(
    isTa ? 'QR ஸ்கேன் செய்க' : 'SCAN TO VISIT',
    qrBoxX + qrBoxSize / 2,
    qrBoxY + qrBoxSize + 20
  );

  // Left-aligned footer info & visible website link
  const infoX = footerX + 34;
  ctx.textAlign = 'left';

  ctx.fillStyle = '#f2d084';
  ctx.font = '700 24px "Noto Sans Tamil", "DM Sans", sans-serif';
  ctx.fillText('ஒற்றுமை  •  உரிமை  •  முன்னேற்றம்', infoX, footerY + 42);

  ctx.fillStyle = '#a9ceb7';
  ctx.font = '700 17px "DM Sans", "Noto Sans Tamil", sans-serif';
  ctx.fillText(
    isTa ? 'அதிகாரப்பூர்வ இணையதள முகவரி:' : 'OFFICIAL WEBSITE LINK:',
    infoX,
    footerY + 84
  );

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 23px "DM Sans", sans-serif';
  ctx.fillText(websiteUrl, infoX, footerY + 118);

  ctx.fillStyle = '#d3e5d6';
  ctx.font = '600 18px "DM Sans", "Noto Sans Tamil", sans-serif';
  ctx.fillText('Instagram: @namma_uzhavargal', infoX, footerY + 156);
  ctx.fillText(
    isTa
      ? 'தொடர்பு: நித்தீஷ் யுவராஜ் (9344828072)'
      : 'Contact: Nitheesh Yuvaraj (9344828072)',
    infoX,
    footerY + 186
  );

  return canvas.toDataURL('image/png');
}
