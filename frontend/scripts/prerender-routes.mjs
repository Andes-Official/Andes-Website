import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  ABOUT_TEAM_DIRECTORY,
  BRAND_TAGLINE,
  CANONICAL_ORIGIN,
  CORE_PUBLIC_ROUTES,
  LOCAL_SEO_LINKS,
  LOCAL_SEO_PAGES,
  NOINDEX_ROUTES,
  PUNE_DARK_STORE,
  CORPORATE_OFFICE,
  buildLocalPageJsonLd,
} from "../src/data/seoRoutes.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, "../dist");
const BASE_HTML_PATH = path.join(DIST_DIR, "index.html");

function escHtml(val) {
  return String(val || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function replaceMeta(html, attr, key, content, extraAttrs = ' data-rh="true"') {
  const safe = escHtml(content);
  const re = new RegExp(
    `<meta\\s+${attr}="${key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>`,
    "i"
  );
  const tag = `<meta ${attr}="${key}" content="${safe}"${extraAttrs} />`;
  if (re.test(html)) {
    return html.replace(re, tag);
  }
  return html.replace("</head>", `  ${tag}\n</head>`);
}

function replaceCanonical(html, url) {
  const safe = escHtml(url);
  const re = /<link\s+rel="canonical"[^>]*>/i;
  const tag = `<link rel="canonical" href="${safe}" data-rh="true" />`;
  if (re.test(html)) {
    return html.replace(re, tag);
  }
  return html.replace("</head>", `  ${tag}\n</head>`);
}

function replaceJsonLd(html, jsonLdObj) {
  const re = /<script\s+type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/i;
  if (!jsonLdObj) {
    return html.replace(re, "");
  }
  const serialized = JSON.stringify(jsonLdObj, null, 2).replace(/<\//g, "<\\/");
  const tag = `<script type="application/ld+json" id="andes-route-schema" data-rh="true">\n${serialized}\n  </script>`;
  if (re.test(html)) {
    return html.replace(re, tag);
  }
  return html.replace("</head>", `  ${tag}\n</head>`);
}

function replacePrerenderBody(html, innerHtml) {
  const re = /<!-- ANDES_PRERENDER_START -->[\s\S]*?<!-- ANDES_PRERENDER_END -->/;
  const block = `<!-- ANDES_PRERENDER_START -->\n${innerHtml}\n    <!-- ANDES_PRERENDER_END -->`;
  if (!re.test(html)) {
    throw new Error("Missing ANDES_PRERENDER_START/END markers in dist/index.html");
  }
  return html.replace(re, block);
}

function buildNavHtml() {
  return `      <header>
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
}

function buildFooterHtml() {
  const localLinks = LOCAL_SEO_LINKS.map(
    (l) => `<li><a href="${escHtml(l.path)}">${escHtml(l.shortLabel)}</a></li>`
  ).join("");
  return `      <footer>
        <p><strong>${escHtml(PUNE_DARK_STORE.label)}:</strong> ${escHtml(PUNE_DARK_STORE.fullAddress)}</p>
        <p><strong>${escHtml(CORPORATE_OFFICE.label)}:</strong> ${escHtml(CORPORATE_OFFICE.fullAddress)}</p>
        <ul>${localLinks}</ul>
        <a href="/other">Terms &amp; Conditions</a>
        <a href="/privacypolicy">Privacy Policy</a>
      </footer>`;
}

function buildCoreRouteBody(route) {
  let extraHtml = "";
  if (route.path === "/about") {
    const leaders = ABOUT_TEAM_DIRECTORY.filter((m) => m.group === "leadership");
    const interns = ABOUT_TEAM_DIRECTORY.filter((m) => m.group === "interns");
    const renderMembers = (list) =>
      list
        .map(
          (m) =>
            `<li><a href="/about/${escHtml(m.slug)}"><strong>${escHtml(m.name)}</strong> - ${escHtml(m.role)}</a>: ${escHtml(m.bio)}</li>`
        )
        .join("");
    extraHtml = `
        <section>
          <h2>Leadership Team</h2>
          <ul>${renderMembers(leaders)}</ul>
        </section>
        <section>
          <h2><a href="/about/interns">Software Interns</a></h2>
          <ul>${renderMembers(interns)}</ul>
        </section>
        <section>
          <h2><a href="/about/rezonna">AI Communications Partner: Rezonna</a></h2>
          <p>Shreya, our 24/7 voice and web assistant, is powered by <a href="https://rezonna.com">Rezonna</a> (BitB Labs LLP, Pune), built with co-founders <a href="https://www.linkedin.com/in/gshubham533">Shubham Gupta</a> (Co-founder &amp; CEO) and <a href="https://www.linkedin.com/in/shlok-sawant/">Shlok Sawant</a> (Co-founder &amp; CTO).</p>
        </section>`;
  }
  return `    <div style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;">
${buildNavHtml()}
      <main>
        <h1>${escHtml(route.h1)}</h1>
        <p>${escHtml(route.intro)}</p>
        <p>${escHtml(BRAND_TAGLINE)}</p>${extraHtml}
      </main>
${buildFooterHtml()}
    </div>`;
}

function buildLocalRouteBody(page) {
  const servicesHtml = page.services
    .map((s) => `<li><strong>${escHtml(s.name)} (${escHtml(s.price)}):</strong> ${escHtml(s.detail)}</li>`)
    .join("");
  const landmarksHtml = page.landmarks.map((l) => `<li>${escHtml(l)}</li>`).join("");
  const faqsHtml = page.faqs
    .map((f) => `<div><h3>${escHtml(f.q)}</h3><p>${escHtml(f.a)}</p></div>`)
    .join("");
  return `    <div style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;">
${buildNavHtml()}
      <main>
        <h1>${escHtml(page.h1)} — ${escHtml(page.h1Accent)}</h1>
        <p>${escHtml(page.heroSubtitle)}</p>
        <p>${escHtml(BRAND_TAGLINE)}</p>
        <section>
          <h2>Services &amp; Pune Rates in ${escHtml(page.areaName)}</h2>
          <ul>${servicesHtml}</ul>
        </section>
        <section>
          <h2>Societies &amp; Landmarks Covered</h2>
          <ul>${landmarksHtml}</ul>
        </section>
        <section>
          <h2>Frequently Asked Questions</h2>
          ${faqsHtml}
        </section>
      </main>
${buildFooterHtml()}
    </div>`;
}

function renderRouteHtml(baseHtml, opts) {
  const canonicalUrl = `${CANONICAL_ORIGIN}${opts.path === "/" ? "/" : opts.path}`;
  let out = baseHtml;
  out = out.replace(/<title[^>]*>[\s\S]*?<\/title>/i, `<title data-rh="true">${escHtml(opts.title)}</title>`);
  out = replaceMeta(out, "name", "title", opts.title);
  out = replaceMeta(out, "name", "description", opts.description);
  out = replaceMeta(
    out,
    "name",
    "robots",
    opts.noindex
      ? "noindex, nofollow"
      : "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
    ' data-rh="true"'
  );
  if (opts.themeColor) {
    out = replaceMeta(out, "name", "theme-color", opts.themeColor);
  }
  out = replaceMeta(out, "property", "og:url", canonicalUrl);
  out = replaceMeta(out, "property", "og:title", opts.title);
  out = replaceMeta(out, "property", "og:description", opts.description);
  if (opts.ogImage) {
    out = replaceMeta(out, "property", "og:image", opts.ogImage);
    out = replaceMeta(out, "property", "og:image:secure_url", opts.ogImage);
    out = replaceMeta(out, "name", "twitter:image", opts.ogImage);
  }
  if (opts.ogImageAlt) {
    out = replaceMeta(out, "property", "og:image:alt", opts.ogImageAlt);
  }
  out = replaceMeta(out, "name", "twitter:url", canonicalUrl);
  out = replaceMeta(out, "name", "twitter:title", opts.title);
  out = replaceMeta(out, "name", "twitter:description", opts.description);
  out = replaceCanonical(out, canonicalUrl);
  out = replaceJsonLd(out, opts.jsonLd || null);
  out = replacePrerenderBody(out, opts.bodyHtml);
  return out;
}

function writeRouteFile(routePath, html) {
  if (routePath === "/") {
    fs.writeFileSync(BASE_HTML_PATH, html, "utf8");
    return;
  }
  const clean = routePath.replace(/^\/+|\/+$/g, "");
  const targetDir = path.join(DIST_DIR, clean);
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, "index.html"), html, "utf8");
}

function main() {
  if (!fs.existsSync(BASE_HTML_PATH)) {
    throw new Error(`dist/index.html not found at ${BASE_HTML_PATH}. Run vite build first.`);
  }
  const baseHtml = fs.readFileSync(BASE_HTML_PATH, "utf8");
  let count = 0;

  // 1. Core public routes
  for (const route of CORE_PUBLIC_ROUTES) {
    const html = renderRouteHtml(baseHtml, {
      ...route,
      noindex: false,
      bodyHtml: buildCoreRouteBody(route),
    });
    writeRouteFile(route.path, html);
    count++;
  }

  // 2. All 7 Pune Local SEO landing pages
  for (const page of Object.values(LOCAL_SEO_PAGES)) {
    const html = renderRouteHtml(baseHtml, {
      path: page.path,
      title: page.title,
      description: page.description,
      ogImage: `${CANONICAL_ORIGIN}/og/services.jpg?v=1`,
      ogImageAlt: `${page.h1} — Andes Laundry Pune`,
      themeColor: "#0A6FD8",
      noindex: false,
      jsonLd: buildLocalPageJsonLd(page),
      bodyHtml: buildLocalRouteBody(page),
    });
    writeRouteFile(page.path, html);
    count++;
  }

  // 3. Noindex app/auth routes
  for (const route of NOINDEX_ROUTES) {
    const html = renderRouteHtml(baseHtml, {
      path: route.path,
      title: route.title,
      description: "Andes Laundry account and booking portal.",
      themeColor: "#081B33",
      noindex: true,
      jsonLd: null,
      bodyHtml: `    <div style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;"><main><h1>${escHtml(route.title)}</h1></main></div>`,
    });
    writeRouteFile(route.path, html);
    count++;
  }

  console.log(`[prerender-routes] Generated ${count} route HTML files in dist/.`);
}

main();
