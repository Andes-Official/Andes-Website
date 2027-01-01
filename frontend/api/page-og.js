const CANONICAL_ORIGIN = 'https://andes.co.in';

const PAGES = {
  pass: {
    title: 'Andes Pass — VIP Laundry Perks for ₹49 | Andes Laundry',
    description:
      "Get Andes Pass for ₹49 with the New Year's Eve Special (regular ₹99) for 30 days: free pickup & delivery on ₹149+, 100% separate wash, ₹10 steam ironing, priority slots, and 120-min issue resolution.",
    imagePath: '/og/pass.jpg?v=2',
    imageAlt: 'Andes Pass — VIP laundry perks on every order in Pune',
    path: '/pass',
    themeColor: '#C5B089',
  },
  services: {
    title: 'Services & Live Pune Rates | Andes Laundry',
    description:
      'Browse live doorstep laundry, steam ironing, dry cleaning, shoe care, and 4-hour instant pricing across Pune. Wash & Fold ₹59/kg, Wash & Iron ₹89/kg, Steam Iron ₹10/pc, Dry Clean ₹49+.',
    imagePath: '/og/services.jpg?v=1',
    imageAlt: 'Andes Laundry Pune services and live pricing',
    path: '/services',
    themeColor: '#0A6FD8',
  },
  'how-it-works': {
    title: 'How It Works — 4 Steps from Doorstep to Crisp | Andes Laundry',
    description:
      'Schedule a 4-hour slot, hand over with your private 6-digit OTP, get 100% separate RO-water washing, and receive neatly packed laundry back in 24h Standard or 4h Instant.',
    imagePath: '/og/how-it-works.jpg?v=1',
    imageAlt: 'How Andes doorstep laundry works in Pune',
    path: '/how-it-works',
    themeColor: '#0A6FD8',
  },
  'andes-assured': {
    title: 'Andes Assured — Our Garment Care Guarantee | Andes Laundry',
    description:
      'Every order is protected by Andes Assured: up to 10× garment damage cover, free 24-hour re-wash guarantee, 5-point inspection, and 100% separate RO-water drums.',
    imagePath: '/og/andes-assured.jpg?v=1',
    imageAlt: 'Andes Assured garment care and 10x protection guarantee',
    path: '/andes-assured',
    themeColor: '#10B981',
  },
  contact: {
    title: 'Contact Andes & 24/7 Shreya AI | Andes Laundry Pune',
    description:
      'Call Shreya, our 24/7 AI voice assistant on +91 86260 76578, or reach our Pune team (8 AM – 10 PM) on WhatsApp and care@andes.co.in.',
    imagePath: '/og/contact.jpg?v=1',
    imageAlt: 'Contact Andes Laundry Pune and 24/7 Shreya AI support',
    path: '/contact',
    themeColor: '#0A6FD8',
  },
  download: {
    title: 'Download the Andes App (iOS & Android) | Andes Laundry',
    description:
      'Book 24h Standard or 4h Instant pickups, track your rider live, view doorstep OTPs, and sync your Andes Wallet, Pass, and monthly subscriptions across web and mobile.',
    imagePath: '/og/download.jpg?v=1',
    imageAlt: 'Download the Andes Laundry mobile app for iOS and Android',
    path: '/download',
    themeColor: '#0A6FD8',
  },
  other: {
    title: 'Terms & Conditions | Andes Laundry',
    description:
      'Read the Terms & Conditions for ANDES Services Pvt. Ltd. doorstep laundry, dry cleaning, and garment care services in Pune.',
    imagePath: '/og/andes-assured.jpg?v=1',
    imageAlt: 'Andes Laundry Terms and Conditions',
    path: '/other',
    themeColor: '#081B33',
  },
  privacypolicy: {
    title: 'Privacy Policy | Andes Laundry',
    description:
      'Read the Privacy Policy for ANDES Services Pvt. Ltd. — how we collect, use, and protect your personal and order information.',
    imagePath: '/og/andes-assured.jpg?v=1',
    imageAlt: 'Andes Laundry Privacy Policy',
    path: '/privacypolicy',
    themeColor: '#081B33',
  },
};

const indexCache = new Map();
const CACHE_TTL_MS = 60 * 1000;

function escHtml(val) {
  return String(val || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveSafeHost(req) {
  const raw = String(req.headers['x-forwarded-host'] || req.headers.host || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  if (
    raw === 'andes.co.in' ||
    raw === 'www.andes.co.in' ||
    raw === 'preview.andes.co.in' ||
    /^[a-z0-9-]+\.vercel\.app$/.test(raw)
  ) {
    return raw;
  }
  return 'andes.co.in';
}

function replaceMeta(html, attr, key, content) {
  const safe = escHtml(content);
  const re = new RegExp(
    `<meta\\s+${attr}="${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>`,
    'i'
  );
  const tag = `<meta ${attr}="${key}" content="${safe}" data-rh="true" />`;
  if (re.test(html)) {
    return html.replace(re, tag);
  }
  return html.replace('</head>', `  ${tag}\n</head>`);
}

function replaceCanonical(html, url) {
  const safe = escHtml(url);
  const re = /<link\s+rel="canonical"[^>]*>/i;
  const tag = `<link rel="canonical" href="${safe}" data-rh="true" />`;
  if (re.test(html)) {
    return html.replace(re, tag);
  }
  return html.replace('</head>', `  ${tag}\n</head>`);
}

function injectOgMeta(html, meta) {
  let out = html;
  const titleSafe = escHtml(meta.title);
  if (/<title[^>]*>[\s\S]*?<\/title>/i.test(out)) {
    out = out.replace(/<title[^>]*>[\s\S]*?<\/title>/i, `<title data-rh="true">${titleSafe}</title>`);
  } else {
    out = out.replace('</head>', `  <title data-rh="true">${titleSafe}</title>\n</head>`);
  }

  out = replaceMeta(out, 'name', 'title', meta.title);
  out = replaceMeta(out, 'name', 'description', meta.description);
  out = replaceMeta(out, 'name', 'theme-color', meta.themeColor);
  out = replaceMeta(out, 'property', 'og:type', 'website');
  out = replaceMeta(out, 'property', 'og:url', meta.url);
  out = replaceMeta(out, 'property', 'og:title', meta.title);
  out = replaceMeta(out, 'property', 'og:description', meta.description);
  out = replaceMeta(out, 'property', 'og:image', meta.ogImage);
  out = replaceMeta(out, 'property', 'og:image:secure_url', meta.ogImage);
  out = replaceMeta(out, 'property', 'og:image:type', 'image/jpeg');
  out = replaceMeta(out, 'property', 'og:image:width', '1200');
  out = replaceMeta(out, 'property', 'og:image:height', '630');
  out = replaceMeta(out, 'property', 'og:image:alt', meta.ogImageAlt);
  out = replaceMeta(out, 'name', 'twitter:card', 'summary_large_image');
  out = replaceMeta(out, 'name', 'twitter:url', meta.url);
  out = replaceMeta(out, 'name', 'twitter:title', meta.title);
  out = replaceMeta(out, 'name', 'twitter:description', meta.description);
  out = replaceMeta(out, 'name', 'twitter:image', meta.ogImage);
  out = replaceCanonical(out, meta.canonicalUrl);
  return out;
}

function buildFallbackHtml(meta) {
  const safeUrl = escHtml(meta.url);
  const safeCanonical = escHtml(meta.canonicalUrl);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title data-rh="true">${escHtml(meta.title)}</title>
  <meta name="title" content="${escHtml(meta.title)}" data-rh="true" />
  <meta name="description" content="${escHtml(meta.description)}" data-rh="true" />
  <meta name="theme-color" content="${escHtml(meta.themeColor)}" data-rh="true" />
  <meta property="og:site_name" content="Andes Laundry" />
  <meta property="og:type" content="website" data-rh="true" />
  <meta property="og:url" content="${safeUrl}" data-rh="true" />
  <meta property="og:title" content="${escHtml(meta.title)}" data-rh="true" />
  <meta property="og:description" content="${escHtml(meta.description)}" data-rh="true" />
  <meta property="og:image" content="${escHtml(meta.ogImage)}" data-rh="true" />
  <meta property="og:image:secure_url" content="${escHtml(meta.ogImage)}" data-rh="true" />
  <meta property="og:image:type" content="image/jpeg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="${escHtml(meta.ogImageAlt)}" data-rh="true" />
  <meta name="twitter:card" content="summary_large_image" data-rh="true" />
  <meta name="twitter:site" content="@just_andes" />
  <meta name="twitter:url" content="${safeUrl}" data-rh="true" />
  <meta name="twitter:title" content="${escHtml(meta.title)}" data-rh="true" />
  <meta name="twitter:description" content="${escHtml(meta.description)}" data-rh="true" />
  <meta name="twitter:image" content="${escHtml(meta.ogImage)}" data-rh="true" />
  <link rel="canonical" href="${safeCanonical}" data-rh="true" />
</head>
<body>
  <h1>${escHtml(meta.title)}</h1>
  <p>${escHtml(meta.description)}</p>
</body>
</html>`;
}

async function fetchIndexHtml(host) {
  const now = Date.now();
  const cached = indexCache.get(host);
  if (cached && now - cached.at < CACHE_TTL_MS) {
    return cached.html;
  }
  const resp = await fetch(`https://${host}/index.html`, {
    headers: { Accept: 'text/html' },
  });
  if (!resp.ok) {
    throw new Error(`index fetch failed: ${resp.status}`);
  }
  const html = await resp.text();
  indexCache.set(host, { html, at: now });
  return html;
}

export default async function handler(req, res) {
  const query = req.query || {};
  const rawPage = String(query.page || '')
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, '');

  const pageMeta = PAGES[rawPage];
  const host = resolveSafeHost(req);
  const assetOrigin =
    host === 'preview.andes.co.in' || host.endsWith('.vercel.app')
      ? `https://${host}`
      : CANONICAL_ORIGIN;

  let html;
  if (!pageMeta) {
    try {
      html = await fetchIndexHtml(host);
    } catch {
      html = buildFallbackHtml({
        title: 'Andes Laundry — The smartest way to do laundry in Pune',
        description:
          'Doorstep laundry, steam press & dry cleaning in Pune. 24h Standard or 4h Instant, separate RO wash drums, and free pickup & delivery on ₹149+.',
        ogImage: `${assetOrigin}/og-image.jpg`,
        ogImageAlt: 'Andes Laundry — Pune Doorstep Laundry & Dry Cleaning',
        url: `${assetOrigin}/`,
        canonicalUrl: `${CANONICAL_ORIGIN}/`,
        themeColor: '#0A6FD8',
      });
    }
  } else {
    const meta = {
      title: pageMeta.title,
      description: pageMeta.description,
      ogImage: `${assetOrigin}${pageMeta.imagePath}`,
      ogImageAlt: pageMeta.imageAlt,
      url: `${assetOrigin}${pageMeta.path}`,
      canonicalUrl: `${CANONICAL_ORIGIN}${pageMeta.path}`,
      themeColor: pageMeta.themeColor,
    };
    try {
      const baseHtml = await fetchIndexHtml(host);
      html = injectOgMeta(baseHtml, meta);
    } catch {
      html = buildFallbackHtml(meta);
    }
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=86400');
  res.status(200).send(html);
}
