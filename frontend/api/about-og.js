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

const REZONNA_META = {
  title: 'AI Communications Powered by Rezonna | Andes Laundry',
  description:
    "Shreya, Andes's 24/7 voice and web AI assistant in Pune, is powered by Rezonna, built with co-founders Shubham Gupta and Shlok Sawant.",
  ogImage: `${CANONICAL_ORIGIN}/og/about-rezonna.jpg?v=1`,
  ogImageAlt: 'AI communications powered by Rezonna, built with Shubham Gupta and Shlok Sawant',
  url: `${CANONICAL_ORIGIN}/about/rezonna`,
  ogType: 'website',
};

const TEAM = [
  {
    slug: 'aryan',
    group: 'leadership',
    name: 'Aryan Gupta',
    role: 'Chief Executive Officer',
    shortRole: 'CEO',
    bio: 'Leading vision, partnerships, and daily execution across Pune.',
    linkedin: 'https://www.linkedin.com/in/aryangupta164/',
    x: 'https://x.com/aryangupta_2505',
    aliases: ['aryan', 'aryan-gupta', 'aryangupta', 'ceo'],
    ogImage: `${CANONICAL_ORIGIN}/og/team-aryan.jpg?v=2`,
    description: 'Aryan Gupta, Chief Executive Officer at Andes Laundry in Pune.',
  },
  {
    slug: 'gaurav',
    group: 'leadership',
    name: 'Gaurav Bind',
    role: 'Chief Technology Officer',
    shortRole: 'CTO',
    bio: 'Building the apps, web platform, and store systems behind Andes.',
    linkedin: 'https://www.linkedin.com/in/gauravbind/',
    aliases: ['gaurav', 'gaurav-bind', 'gauravbind', 'cto'],
    ogImage: `${CANONICAL_ORIGIN}/og/team-gaurav.jpg?v=2`,
    description: 'Gaurav Bind, Chief Technology Officer at Andes Laundry in Pune.',
  },
  {
    slug: 'prathamesh',
    group: 'leadership',
    name: 'Prathamesh Birajdar',
    role: 'Chief Operating Officer',
    shortRole: 'COO',
    bio: 'Running dark-store operations, quality control, and Pune logistics.',
    linkedin: 'https://www.linkedin.com/in/prathmesh-birajdar-96a763249/',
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
    group: 'leadership',
    name: 'Pranay Singh',
    role: 'Chief Financial Officer',
    shortRole: 'CFO',
    bio: 'Steering unit economics, pricing discipline, and sustainable growth.',
    linkedin: 'https://www.linkedin.com/in/pranay-singh-aa381a249/',
    aliases: ['pranay', 'pranay-singh', 'pranaysingh', 'cfo'],
    ogImage: `${CANONICAL_ORIGIN}/og/team-pranay.jpg?v=2`,
    description: 'Pranay Singh, Chief Financial Officer at Andes Laundry in Pune.',
  },
  {
    slug: 'tanishq',
    group: 'leadership',
    name: 'Tanishq Desale',
    role: 'Chief Experience Officer',
    shortRole: 'CXO',
    bio: 'Shaping doorstep service, customer care, and every touchpoint.',
    aliases: ['tanishq', 'tanishq-desale', 'tanishqdesale', 'cxo'],
    ogImage: `${CANONICAL_ORIGIN}/og/team-tanishq.jpg?v=2`,
    description: 'Tanishq Desale, Chief Experience Officer at Andes Laundry in Pune.',
  },
  {
    slug: 'satya',
    group: 'interns',
    name: 'Satya Siba Nayak',
    role: 'Software Intern',
    shortRole: 'Software Intern',
    bio: 'Building web, mobile, and dark-store engineering systems at Andes.',
    linkedin: 'https://www.linkedin.com/in/nayak-satya/',
    x: 'https://x.com/SatyaNayak_dev',
    aliases: ['satya', 'satya-nayak', 'satya-siba-nayak'],
    ogImage: `${CANONICAL_ORIGIN}/og/team-satya.jpg?v=2`,
    description: 'Satya Siba Nayak, Software Intern at Andes Laundry in Pune.',
  },
  {
    slug: 'saichandan',
    group: 'interns',
    name: 'Saichandan Gorli',
    role: 'Software Intern',
    shortRole: 'Software Intern',
    bio: 'Shipping Android, iOS, and backend features across Andes apps.',
    linkedin: 'https://www.linkedin.com/in/saichandan-gorli-5ba638374/',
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

function getSocialLinks(person) {
  return [person.linkedin, person.x].filter(Boolean);
}

function buildPersonSchema(person) {
  const url = `${CANONICAL_ORIGIN}/about/${person.slug}`;
  const sameAs = getSocialLinks(person);
  const schema = {
    '@type': 'Person',
    '@id': `${url}#person`,
    name: person.name,
    jobTitle: person.role,
    description: person.bio || person.description,
    url,
    image: person.ogImage,
    worksFor: {
      '@type': 'Organization',
      '@id': `${CANONICAL_ORIGIN}/#organization`,
      name: 'Andes Laundry',
      url: `${CANONICAL_ORIGIN}/`,
    },
  };
  if (sameAs.length > 0) {
    schema.sameAs = sameAs;
  }
  return schema;
}

function buildBreadcrumbSchema(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

function buildJsonLd(member, isInternsSection, isRezonnaSection) {
  if (member) {
    const crumbs = [
      { name: 'Home', url: `${CANONICAL_ORIGIN}/` },
      { name: 'About Us', url: `${CANONICAL_ORIGIN}/about` },
    ];
    if (member.group === 'interns') {
      crumbs.push({ name: 'Software Interns', url: `${CANONICAL_ORIGIN}/about/interns` });
    }
    crumbs.push({ name: member.name, url: `${CANONICAL_ORIGIN}/about/${member.slug}` });
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'ProfilePage',
          '@id': `${CANONICAL_ORIGIN}/about/${member.slug}#profilepage`,
          url: `${CANONICAL_ORIGIN}/about/${member.slug}`,
          name: `${member.name} - ${member.role} | Andes Laundry`,
          description: member.description,
          mainEntity: { '@id': `${CANONICAL_ORIGIN}/about/${member.slug}#person` },
        },
        buildPersonSchema(member),
        buildBreadcrumbSchema(crumbs),
      ],
    };
  }

  if (isInternsSection) {
    const interns = TEAM.filter((m) => m.group === 'interns');
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          '@id': `${CANONICAL_ORIGIN}/about/interns#page`,
          url: `${CANONICAL_ORIGIN}/about/interns`,
          name: INTERNS_META.title,
          description: INTERNS_META.description,
          hasPart: interns.map((m) => ({ '@id': `${CANONICAL_ORIGIN}/about/${m.slug}#person` })),
        },
        ...interns.map(buildPersonSchema),
        buildBreadcrumbSchema([
          { name: 'Home', url: `${CANONICAL_ORIGIN}/` },
          { name: 'About Us', url: `${CANONICAL_ORIGIN}/about` },
          { name: 'Software Interns', url: `${CANONICAL_ORIGIN}/about/interns` },
        ]),
      ],
    };
  }

  if (isRezonnaSection) {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': `${CANONICAL_ORIGIN}/about/rezonna#page`,
          url: `${CANONICAL_ORIGIN}/about/rezonna`,
          name: REZONNA_META.title,
          description: REZONNA_META.description,
          about: { '@id': 'https://rezonna.com/#organization' },
        },
        {
          '@type': 'Organization',
          '@id': 'https://rezonna.com/#organization',
          name: 'Rezonna',
          legalName: 'BitB Labs LLP',
          url: 'https://rezonna.com',
          founder: [
            {
              '@type': 'Person',
              name: 'Shubham Gupta',
              jobTitle: 'Co-founder & CEO',
              sameAs: ['https://www.linkedin.com/in/gshubham533'],
            },
            {
              '@type': 'Person',
              name: 'Shlok Sawant',
              jobTitle: 'Co-founder & CTO',
              sameAs: ['https://www.linkedin.com/in/shlok-sawant/'],
            },
          ],
        },
        buildBreadcrumbSchema([
          { name: 'Home', url: `${CANONICAL_ORIGIN}/` },
          { name: 'About Us', url: `${CANONICAL_ORIGIN}/about` },
          { name: 'AI Communications Partner (Rezonna)', url: `${CANONICAL_ORIGIN}/about/rezonna` },
        ]),
      ],
    };
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'AboutPage',
        '@id': `${CANONICAL_ORIGIN}/about#page`,
        url: `${CANONICAL_ORIGIN}/about`,
        name: DEFAULT_META.title,
        description: DEFAULT_META.description,
        mainEntity: { '@id': `${CANONICAL_ORIGIN}/#organization` },
        hasPart: [{ '@id': `${CANONICAL_ORIGIN}/about/rezonna#page` }],
      },
      {
        '@type': 'Organization',
        '@id': `${CANONICAL_ORIGIN}/#organization`,
        name: 'Andes Laundry',
        url: `${CANONICAL_ORIGIN}/`,
        member: TEAM.map((m) => ({ '@id': `${CANONICAL_ORIGIN}/about/${m.slug}#person` })),
      },
      ...TEAM.map(buildPersonSchema),
      buildBreadcrumbSchema([
        { name: 'Home', url: `${CANONICAL_ORIGIN}/` },
        { name: 'About Us', url: `${CANONICAL_ORIGIN}/about` },
      ]),
    ],
  };
}

function buildPrerenderBody(member, isInternsSection, isRezonnaSection) {
  const nav = `      <header>
        <nav aria-label="Primary">
          <a href="/">Home</a>
          <a href="/services">Services &amp; Pricing</a>
          <a href="/how-it-works">How It Works</a>
          <a href="/andes-assured">Andes Assured</a>
          <a href="/pass">Andes Pass</a>
          <a href="/about">About Us</a>
          <a href="/contact">Contact</a>
          <a href="/download">Download App</a>
        </nav>
      </header>`;

  if (member) {
    const socialLinks = getSocialLinks(member)
      .map((href) => {
        const label = href.includes('linkedin.com') ? 'LinkedIn' : href.includes('x.com') ? 'X' : 'Profile';
        return `<li><a href="${escHtml(href)}">${label}</a></li>`;
      })
      .join('');
    const groupCrumb =
      member.group === 'interns'
        ? `<a href="/about/interns">Software Interns</a>`
        : `<a href="/about">Leadership Team</a>`;
    return `    <div style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;">
${nav}
      <main>
        <p>${groupCrumb}</p>
        <h1>${escHtml(member.name)} - ${escHtml(member.role)} at Andes Laundry</h1>
        <p>${escHtml(member.bio || member.description)}</p>
        ${socialLinks ? `<ul>${socialLinks}</ul>` : ''}
        <p><a href="/about">Meet the full Andes team in Pune</a></p>
      </main>
    </div>`;
  }

  if (isRezonnaSection) {
    return `    <div style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;">
${nav}
      <main>
        <p><a href="/about">About Andes</a></p>
        <h1>AI Communications Powered by Rezonna</h1>
        <p>${escHtml(REZONNA_META.description)}</p>
        <p><a href="https://rezonna.com">Visit rezonna.com</a></p>
        <ul>
          <li><a href="https://www.linkedin.com/in/gshubham533"><strong>Shubham Gupta</strong> - Co-founder &amp; CEO, Rezonna</a></li>
          <li><a href="https://www.linkedin.com/in/shlok-sawant/"><strong>Shlok Sawant</strong> - Co-founder &amp; CTO, Rezonna</a></li>
        </ul>
      </main>
    </div>`;
  }

  const listPeople = isInternsSection ? TEAM.filter((m) => m.group === 'interns') : TEAM;
  const heading = isInternsSection
    ? 'Software Interns at Andes Laundry Pune'
    : 'The People Behind Andes Laundry Pune';
  const summary = isInternsSection ? INTERNS_META.description : DEFAULT_META.description;
  const itemsHtml = listPeople
    .map(
      (m) =>
        `<li><a href="/about/${escHtml(m.slug)}"><strong>${escHtml(m.name)}</strong> - ${escHtml(m.role)}</a>: ${escHtml(m.bio)}</li>`
    )
    .join('');

  return `    <div style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;">
${nav}
      <main>
        <h1>${escHtml(heading)}</h1>
        <p>${escHtml(summary)}</p>
        <ul>${itemsHtml}</ul>
        ${isInternsSection ? '<p><a href="/about">Back to About Andes</a></p>' : '<p><a href="/about/interns">Meet our Software Interns</a></p><p><a href="/about/rezonna">AI Communications Partner: Rezonna</a></p>'}
      </main>
    </div>`;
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

function replaceJsonLd(html, jsonLdObj) {
  const re = /<script\s+type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/i;
  const serialized = JSON.stringify(jsonLdObj, null, 2).replace(/<\//g, '<\\/');
  const tag = `<script type="application/ld+json" id="andes-route-schema" data-rh="true">\n${serialized}\n  </script>`;
  if (re.test(html)) {
    return html.replace(re, tag);
  }
  return html.replace('</head>', `  ${tag}\n</head>`);
}

function replacePrerenderBody(html, innerHtml) {
  const re = /<!-- ANDES_PRERENDER_START -->[\s\S]*?<!-- ANDES_PRERENDER_END -->/;
  if (!re.test(html)) return html;
  return html.replace(
    re,
    `<!-- ANDES_PRERENDER_START -->\n${innerHtml}\n    <!-- ANDES_PRERENDER_END -->`
  );
}

function injectOgMeta(html, meta, jsonLdObj, prerenderBody) {
  let out = html;
  const titleSafe = escHtml(meta.title);
  if (/<title[^>]*>[\s\S]*?<\/title>/i.test(out)) {
    out = out.replace(/<title[^>]*>[\s\S]*?<\/title>/i, `<title data-rh="true">${titleSafe}</title>`);
  } else {
    out = out.replace('</head>', `  <title data-rh="true">${titleSafe}</title>\n</head>`);
  }

  out = replaceMeta(out, 'name', 'title', meta.title);
  out = replaceMeta(out, 'name', 'description', meta.description);
  out = replaceMeta(
    out,
    'name',
    'robots',
    'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1'
  );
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
  if (jsonLdObj) {
    out = replaceJsonLd(out, jsonLdObj);
  }
  if (prerenderBody) {
    out = replacePrerenderBody(out, prerenderBody);
  }
  return out;
}

function buildFallbackHtml(meta, jsonLdObj, prerenderBody) {
  const safeUrl = escHtml(meta.url);
  const schemaTag = jsonLdObj
    ? `<script type="application/ld+json" id="andes-route-schema" data-rh="true">${JSON.stringify(jsonLdObj).replace(/<\//g, '<\\/')}</script>`
    : '';
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title data-rh="true">${escHtml(meta.title)}</title>
  <meta name="title" content="${escHtml(meta.title)}" data-rh="true" />
  <meta name="description" content="${escHtml(meta.description)}" data-rh="true" />
  <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" data-rh="true" />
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
  ${schemaTag}
</head>
<body>
  ${prerenderBody || `<h1>${escHtml(meta.title)}</h1><p>${escHtml(meta.description)}</p>`}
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
  const isRezonnaSection =
    !member &&
    !isInternsSection &&
    [
      'rezonna',
      'ai-partner',
      'partner',
      'ai-communications',
      'shreya-ai',
      'shubham',
      'shlok',
      'shubham-gupta',
      'shlok-sawant',
    ].includes(String(rawCandidate || '').trim().toLowerCase());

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
    : isRezonnaSection
    ? REZONNA_META
    : DEFAULT_META;

  const jsonLdObj = buildJsonLd(member, isInternsSection, isRezonnaSection);
  const prerenderBody = buildPrerenderBody(member, isInternsSection, isRezonnaSection);

  const host = resolveSafeHost(req);
  let html;
  try {
    const baseHtml = await fetchIndexHtml(host);
    html = injectOgMeta(baseHtml, meta, jsonLdObj, prerenderBody);
  } catch {
    html = buildFallbackHtml(meta, jsonLdObj, prerenderBody);
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader(
    'Cache-Control',
    'public, s-maxage=300, stale-while-revalidate=86400'
  );
  res.status(200).send(html);
}
