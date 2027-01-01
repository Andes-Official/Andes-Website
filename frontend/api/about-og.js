const CANONICAL_ORIGIN = 'https://andes.co.in';

const DEFAULT_META = {
  title: 'The People Behind Andes | Andes Laundry',
  description:
    'Our leadership team in Pune running daily store operations, logistics, experience, and engineering.',
  ogImage: `${CANONICAL_ORIGIN}/og/about-team.jpg?v=2`,
  ogImageAlt: 'The leadership team behind Andes Laundry in Pune',
  url: `${CANONICAL_ORIGIN}/about`,
  ogType: 'website',
};

const INTERNS_META = {
  title: 'Software Interns | Andes Laundry',
  description:
    'Meet our software interns in Pune, Satya Siba Nayak and Saichandan Gorli, building web, mobile, and dark-store systems at Andes.',
  ogImage: `${CANONICAL_ORIGIN}/og/about-interns.jpg?v=2`,
  ogImageAlt: 'Software Interns at Andes Laundry in Pune',
  url: `${CANONICAL_ORIGIN}/about/interns`,
  ogType: 'website',
};

const TEAM = [
  {
    slug: 'aryan',
    name: 'Aryan Gupta',
    role: 'Chief Executive Officer',
    shortRole: 'CEO',
    aliases: ['aryan', 'aryan-gupta', 'aryangupta', 'ceo'],
    ogImage: `${CANONICAL_ORIGIN}/og/team-aryan.jpg?v=2`,
    description: 'Aryan Gupta, Chief Executive Officer at Andes Laundry in Pune.',
  },
  {
    slug: 'gaurav',
    name: 'Gaurav Bind',
    role: 'Chief Technology Officer',
    shortRole: 'CTO',
    aliases: ['gaurav', 'gaurav-bind', 'gauravbind', 'cto'],
    ogImage: `${CANONICAL_ORIGIN}/og/team-gaurav.jpg?v=2`,
    description: 'Gaurav Bind, Chief Technology Officer at Andes Laundry in Pune.',
  },
  {
    slug: 'prathamesh',
    name: 'Prathamesh Birajdar',
    role: 'Chief Operating Officer',
    shortRole: 'COO',
    aliases: [
      'prathamesh',
      'prathmesh',
      'prathamesh-birajdar',
      'prathmesh-birajdar',
      'coo',
    ],
    ogImage: `${CANONICAL_ORIGIN}/og/team-prathamesh.jpg?v=2`,
    description: 'Prathamesh Birajdar, Chief Operating Officer at Andes Laundry in Pune.',
  },
  {
    slug: 'pranay',
    name: 'Pranay Singh',
    role: 'Chief Financial Officer',
    shortRole: 'CFO',
    aliases: ['pranay', 'pranay-singh', 'pranaysingh', 'cfo'],
    ogImage: `${CANONICAL_ORIGIN}/og/team-pranay.jpg?v=2`,
    description: 'Pranay Singh, Chief Financial Officer at Andes Laundry in Pune.',
  },
  {
    slug: 'tanishq',
    name: 'Tanishq Desale',
    role: 'Chief Experience Officer',
    shortRole: 'CXO',
    aliases: ['tanishq', 'tanishq-desale', 'tanishqdesale', 'cxo'],
    ogImage: `${CANONICAL_ORIGIN}/og/team-tanishq.jpg?v=2`,
    description: 'Tanishq Desale, Chief Experience Officer at Andes Laundry in Pune.',
  },
  {
    slug: 'satya',
    name: 'Satya Siba Nayak',
    role: 'Software Intern',
    shortRole: 'Software Intern',
    aliases: ['satya', 'satya-nayak', 'satya-siba-nayak'],
    ogImage: `${CANONICAL_ORIGIN}/og/team-satya.jpg?v=2`,
    description: 'Satya Siba Nayak, Software Intern at Andes Laundry in Pune.',
  },
  {
    slug: 'saichandan',
    name: 'Saichandan Gorli',
    role: 'Software Intern',
    shortRole: 'Software Intern',
    aliases: ['saichandan', 'chandan', 'saichandan-gorli', 'sai-chandan'],
    ogImage: `${CANONICAL_ORIGIN}/og/team-saichandan.jpg?v=2`,
    description: 'Saichandan Gorli, Software Intern at Andes Laundry in Pune.',
  },
];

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

function findPerson(raw) {
  const clean = String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!clean) return null;

  const exact = TEAM.find(
    (m) => m.slug === clean || m.aliases.includes(clean)
  );
  if (exact) return exact;

  const compact = clean.replace(/-/g, '');
  return (
    TEAM.find(
      (m) =>
        m.slug === compact ||
        m.aliases.some((a) => a.replace(/-/g, '') === compact) ||
        clean.startsWith(`${m.slug}-`)
    ) || null
  );
}

function resolveSafeHost(req) {
  const raw = String(
    req.headers['x-forwarded-host'] || req.headers.host || ''
  )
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
  out = replaceMeta(out, 'name', 'theme-color', '#081B33');
  out = replaceMeta(out, 'property', 'og:type', meta.ogType);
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
  out = replaceCanonical(out, meta.url);
  return out;
}

function buildFallbackHtml(meta) {
  const safeUrl = escHtml(meta.url);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title data-rh="true">${escHtml(meta.title)}</title>
  <meta name="title" content="${escHtml(meta.title)}" data-rh="true" />
  <meta name="description" content="${escHtml(meta.description)}" data-rh="true" />
  <meta name="theme-color" content="#081B33" data-rh="true" />
  <meta property="og:site_name" content="Andes Laundry" />
  <meta property="og:type" content="${escHtml(meta.ogType)}" data-rh="true" />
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
  <link rel="canonical" href="${safeUrl}" data-rh="true" />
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
  const rawCandidate = query.slug || query.person || query.name || '';
  const member = findPerson(rawCandidate);
  const isInternsSection =
    !member &&
    (String(query.section || '').toLowerCase() === 'interns' ||
      ['interns', 'software-interns', 'engineering'].includes(
        String(rawCandidate || '').trim().toLowerCase()
      ));

  const meta = member
    ? {
        title: `${member.name} — ${member.role} | Andes Laundry`,
        description: member.description,
        ogImage: member.ogImage,
        ogImageAlt: `${member.name}, ${member.role} at Andes Laundry`,
        url: `${CANONICAL_ORIGIN}/about/${member.slug}`,
        ogType: 'profile',
      }
    : isInternsSection
    ? INTERNS_META
    : DEFAULT_META;

  const host = resolveSafeHost(req);
  let html;
  try {
    const baseHtml = await fetchIndexHtml(host);
    html = injectOgMeta(baseHtml, meta);
  } catch {
    html = buildFallbackHtml(meta);
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader(
    'Cache-Control',
    'public, s-maxage=300, stale-while-revalidate=86400'
  );
  res.status(200).send(html);
}
