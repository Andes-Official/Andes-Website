import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FRONTEND_DIR = path.resolve(__dirname, '..');
const EDITORIAL_DIR = path.join(FRONTEND_DIR, 'src', 'assets', 'editorial');
const LOGO_SVG_PATH = path.join(FRONTEND_DIR, 'public', 'media', 'logo.svg');
const OUT_DIR = path.join(FRONTEND_DIR, 'public', 'og');

const W = 1200;
const H = 630;
const FONT_FAMILY = 'Segoe UI, Arial, sans-serif';

function escXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function loadLogoPaths() {
  const raw = fs.readFileSync(LOGO_SVG_PATH, 'utf8');
  const match = raw.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);
  if (!match) throw new Error('Could not parse logo.svg');
  return match[1].replace(/<!--[\s\S]*?-->/g, '').trim();
}

const CARDS = [
  {
    out: 'pass.jpg',
    photo: 'cell_dry_clean.webp',
    photoWidth: 860,
    photoLeft: 340,
    photoPos: 'centre',
    cropRightPct: 0.06,
    cropBottomPct: 0.07,
    vip: true,
    pillDot: '#E8D5B0',
    pillText: 'Andes Pass · Christmas Week ₹49',
    pillWidth: 314,
    headlineLines: [
      { text: 'Every order,', color: '#FFFFFF' },
      { text: 'treated like VIP.', color: '#7CC4FF' },
    ],
    subtitle: 'Free pickup ₹149+ · 100% separate RO wash · 120-min guarantee',
    cols: [
      {
        label: '30-day Pass',
        valueHtml:
          '<tspan fill="#E8D5B0">₹49</tspan><tspan dx="10" font-size="18" font-weight="500" fill="#94A3B8" text-decoration="line-through">₹99</tspan>',
        valueSize: 25,
      },
      { label: 'Steam Iron', value: '₹10/cloth', valueSize: 24 },
      { label: 'Free Pickup', value: 'Orders ₹149+', valueSize: 24 },
      { label: 'Unlock Pass', value: 'andes.co.in/pass', color: '#7CC4FF', valueSize: 22 },
    ],
  },
  {
    out: 'services.jpg',
    photo: 'iron.webp',
    photoWidth: 900,
    photoLeft: 300,
    photoPos: 'centre',
    cropRightPct: 0.06,
    cropBottomPct: 0.08,
    vip: false,
    pillDot: '#60B0FF',
    pillText: 'Live Pune Store Pricing · Free Pickup ₹149+',
    pillWidth: 382,
    headlineLines: [
      { text: 'Services & live', color: '#FFFFFF' },
      { text: 'Pune rates.', color: '#60B0FF' },
    ],
    subtitle: '48h Standard & 4h Instant · Wash, Steam Iron, Dry Clean & Shoes',
    cols: [
      { label: 'Wash & Fold', value: '₹59/kg', valueSize: 25 },
      { label: 'Wash & Iron', value: '₹89/kg', valueSize: 25 },
      { label: 'Steam Iron', value: '₹10/pc', valueSize: 25 },
      { label: 'Browse rates', value: 'andes.co.in/services', color: '#60B0FF', valueSize: 20 },
    ],
  },
  {
    out: 'how-it-works.jpg',
    photo: 'wash_fold.webp',
    photoWidth: 900,
    photoLeft: 300,
    photoPos: 'centre',
    cropRightPct: 0.06,
    cropBottomPct: 0.08,
    vip: false,
    pillDot: '#34D399',
    pillText: 'Four Simple Steps · Doorstep to Doorstep',
    pillWidth: 364,
    headlineLines: [
      { text: 'From your door', color: '#FFFFFF' },
      { text: 'back crisp', color: '#FFFFFF' },
      { text: 'in 48 hours.', color: '#60B0FF' },
    ],
    subtitle: '3h pickup slot · OTP handover · Separate RO wash · Live tracking',
    cols: [
      { label: 'Step 01', value: '3h Pickup Slot', valueSize: 23 },
      { label: 'Step 02', value: 'OTP Handover', valueSize: 23 },
      { label: 'Step 03', value: 'Separate Wash', valueSize: 23 },
      { label: 'See process', value: 'andes.co.in/how-it-works', color: '#60B0FF', valueSize: 18 },
    ],
  },
  {
    out: 'andes-assured.jpg',
    photo: 'wash_iron.webp',
    photoWidth: 900,
    photoLeft: 300,
    photoPos: 'right',
    cropRightPct: 0.06,
    cropBottomPct: 0.08,
    vip: false,
    pillDot: '#34D399',
    pillText: 'Andes Assured · Garment Care Guarantee',
    pillWidth: 368,
    headlineLines: [
      { text: 'Every garment,', color: '#FFFFFF' },
      { text: 'washed separate', color: '#FFFFFF' },
      { text: '& protected.', color: '#60B0FF' },
    ],
    subtitle: '5-point inspection · RO-filtered water · Free 24h re-wash',
    cols: [
      { label: 'Damage Cover', value: 'Up to 10×', valueSize: 24 },
      { label: 'Re-Wash', value: 'Free in 24h', valueSize: 24 },
      { label: 'Wash Drum', value: '100% Separate', valueSize: 22 },
      { label: 'Our promise', value: 'andes.co.in/andes-assured', color: '#60B0FF', valueSize: 17.5 },
    ],
  },
  {
    out: 'contact.jpg',
    photo: 'cell_wash_iron.webp',
    photoWidth: 860,
    photoLeft: 340,
    photoPos: 'centre',
    cropRightPct: 0.06,
    cropBottomPct: 0.08,
    vip: false,
    pillDot: '#34D399',
    pillText: 'Shreya 24/7 AI · Pune Team 8 AM – 10 PM',
    pillWidth: 374,
    headlineLines: [
      { text: 'Talk to Andes,', color: '#FFFFFF' },
      { text: 'day or night', color: '#FFFFFF' },
      { text: 'in Pune.', color: '#60B0FF' },
    ],
    subtitle: 'Call Shreya AI anytime or WhatsApp our local store team directly',
    cols: [
      { label: '24/7 Voice AI', value: '+91 86260 76578', valueSize: 20 },
      { label: 'Store Hours', value: '8 AM – 10 PM', valueSize: 22 },
      { label: 'Email', value: 'care@andes.co.in', valueSize: 20 },
      { label: 'Reach us', value: 'andes.co.in/contact', color: '#60B0FF', valueSize: 20 },
    ],
  },
  {
    out: 'download.jpg',
    photo: 'cell_wash_fold.webp',
    photoWidth: 860,
    photoLeft: 340,
    photoPos: 'centre',
    cropRightPct: 0.06,
    cropBottomPct: 0.08,
    vip: false,
    pillDot: '#60B0FF',
    pillText: 'Andes Mobile App · iOS & Android',
    pillWidth: 310,
    headlineLines: [
      { text: 'Laundry day,', color: '#FFFFFF' },
      { text: 'handled from', color: '#FFFFFF' },
      { text: 'your phone.', color: '#60B0FF' },
    ],
    subtitle: 'Live rider tracking · Doorstep OTPs · Wallet & monthly passes',
    cols: [
      { label: 'Platforms', value: 'iOS & Android', valueSize: 22 },
      { label: 'Account', value: 'Web + App Sync', valueSize: 22 },
      { label: 'Turnaround', value: '48h & 4h', valueSize: 23 },
      { label: 'Get the app', value: 'andes.co.in/download', color: '#60B0FF', valueSize: 19.5 },
    ],
  },
];

function buildOverlaySvg(card, logoPaths) {
  const isThreeLine = card.headlineLines.length === 3;
  const headlineFontSize = isThreeLine ? 60 : 68;
  const lineStep = isThreeLine ? 70 : 80;
  const firstLineY = isThreeLine ? 250 : 272;
  const subtitleY = isThreeLine ? 450 : 412;

  const pillFill = card.vip ? 'rgba(197,176,137,0.14)' : 'rgba(255,255,255,0.08)';
  const pillStroke = card.vip ? 'rgba(232,213,176,0.45)' : 'rgba(255,255,255,0.24)';
  const pillTextFill = card.vip ? '#F2E2C4' : '#E2E8F0';

  const vipGlow = card.vip
    ? `<radialGradient id="vipGlow" cx="84%" cy="18%" r="48%">
        <stop offset="0%" stop-color="#C5B089" stop-opacity="0.18"/>
        <stop offset="100%" stop-color="#C5B089" stop-opacity="0"/>
      </radialGradient>`
    : '';

  const headlineSvg = card.headlineLines
    .map(
      (line, idx) =>
        `<text x="72" y="${firstLineY + idx * lineStep}" font-family="${FONT_FAMILY}" font-size="${headlineFontSize}" font-weight="700" fill="${line.color}" letter-spacing="-1.6">${escXml(line.text)}</text>`
    )
    .join('\n  ');

  const colAnchors = [72, 348, 628, 908];
  const dividerXs = [320, 600, 880];

  const dividersSvg = dividerXs
    .map(
      (x) =>
        `<line x1="${x}" y1="546" x2="${x}" y2="608" stroke="rgba(255,255,255,0.20)" stroke-width="1"/>`
    )
    .join('\n  ');

  const colsSvg = card.cols
    .map((col, idx) => {
      const x = colAnchors[idx];
      const fill = col.color || '#FFFFFF';
      const valContent = col.valueHtml ? col.valueHtml : escXml(col.value);
      return `<text x="${x}" y="564" font-family="${FONT_FAMILY}" font-size="16" font-weight="400" fill="#94A3B8">${escXml(col.label)}</text>
  <text x="${x}" y="598" font-family="${FONT_FAMILY}" font-size="${col.valueSize || 24}" font-weight="700" fill="${fill}" letter-spacing="-0.2">${valContent}</text>`;
    })
    .join('\n  ');

  const extraStrike = card.vip
    ? `<line x1="125" y1="592" x2="156" y2="592" stroke="#94A3B8" stroke-width="1.8" opacity="0.9"/>`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="navyFade" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#07172C" stop-opacity="1"/>
      <stop offset="30%" stop-color="#07172C" stop-opacity="1"/>
      <stop offset="44%" stop-color="#07172C" stop-opacity="0.92"/>
      <stop offset="60%" stop-color="#07172C" stop-opacity="0.62"/>
      <stop offset="78%" stop-color="#07172C" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#07172C" stop-opacity="0.10"/>
    </linearGradient>
    <linearGradient id="edgeVignette" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#040D1A" stop-opacity="0.34"/>
      <stop offset="18%" stop-color="#040D1A" stop-opacity="0"/>
      <stop offset="76%" stop-color="#040D1A" stop-opacity="0"/>
      <stop offset="100%" stop-color="#040D1A" stop-opacity="0.38"/>
    </linearGradient>
    <radialGradient id="blueGlow" cx="16%" cy="22%" r="48%">
      <stop offset="0%" stop-color="#0A6FD8" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#0A6FD8" stop-opacity="0"/>
    </radialGradient>
    ${vipGlow}
  </defs>

  <rect width="${W}" height="${H}" fill="url(#navyFade)"/>
  <rect width="${W}" height="${H}" fill="url(#edgeVignette)"/>
  <rect width="${W}" height="${H}" fill="url(#blueGlow)"/>
  ${card.vip ? `<rect width="${W}" height="${H}" fill="url(#vipGlow)"/>` : ''}

  <!-- Brand Lockup -->
  <rect x="72" y="50" width="56" height="56" rx="14" fill="#FFFFFF"/>
  <svg x="80" y="58" width="40" height="40" viewBox="240 280 1568 1500">
    ${logoPaths}
  </svg>
  <text x="144" y="89" font-family="${FONT_FAMILY}" font-size="32" font-weight="700" fill="#FFFFFF" letter-spacing="-0.4">Andes</text>

  <!-- Status Pill -->
  <rect x="72" y="132" width="${card.pillWidth}" height="40" rx="20" fill="${pillFill}" stroke="${pillStroke}" stroke-width="1.2"/>
  <circle cx="94" cy="152" r="5.5" fill="${card.pillDot}"/>
  <text x="110" y="158" font-family="${FONT_FAMILY}" font-size="17" font-weight="500" fill="${pillTextFill}">${escXml(card.pillText)}</text>

  <!-- Headline & Subtitle -->
  ${headlineSvg}
  <text x="72" y="${subtitleY}" font-family="${FONT_FAMILY}" font-size="22" font-weight="400" fill="#CBD5E1">${escXml(card.subtitle)}</text>

  <!-- Bottom 4-Column Metric Bar -->
  <rect x="0" y="524" width="${W}" height="106" fill="rgba(6,16,32,0.88)"/>
  <line x1="0" y1="524" x2="${W}" y2="524" stroke="rgba(255,255,255,0.14)" stroke-width="1"/>
  ${dividersSvg}
  ${colsSvg}
  ${extraStrike}
</svg>`;
}

async function generateCard(card, logoPaths) {
  const srcPath = path.join(EDITORIAL_DIR, card.photo);
  const meta = await sharp(srcPath).metadata();
  const extractWidth = Math.round(meta.width * (1 - (card.cropRightPct || 0)));
  const extractHeight = Math.round(meta.height * (1 - (card.cropBottomPct || 0)));

  const photoBuf = await sharp(srcPath)
    .extract({ left: 0, top: 0, width: extractWidth, height: extractHeight })
    .resize(card.photoWidth, H, {
      fit: 'cover',
      position: card.photoPos || 'centre',
    })
    .modulate({ saturation: 0.92, brightness: 0.94 })
    .toBuffer();

  const overlayBuf = Buffer.from(buildOverlaySvg(card, logoPaths), 'utf8');
  const outPath = path.join(OUT_DIR, card.out);

  await sharp({
    create: {
      width: W,
      height: H,
      channels: 4,
      background: { r: 7, g: 23, b: 44, alpha: 1 },
    },
  })
    .composite([
      { input: photoBuf, left: card.photoLeft, top: 0 },
      { input: overlayBuf, left: 0, top: 0 },
    ])
    .jpeg({ quality: 90, mozjpeg: true })
    .toFile(outPath);

  const stat = fs.statSync(outPath);
  const outMeta = await sharp(outPath).metadata();
  console.log(`${card.out}: ${outMeta.width}x${outMeta.height}, ${(stat.size / 1024).toFixed(1)} KB`);
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const logoPaths = loadLogoPaths();
  for (const card of CARDS) {
    await generateCard(card, logoPaths);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
