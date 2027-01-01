import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import {
  FaArrowRight,
  FaCheckCircle,
  FaChevronDown,
  FaClock,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaShieldAlt,
  FaStar,
} from "react-icons/fa";
import {
  APP_STORE_URL,
  BRAND_TAGLINE,
  CANONICAL_ORIGIN,
  LOCAL_SEO_LINKS,
  LOCAL_SEO_PAGES,
  PLAY_STORE_URL,
  PUNE_DARK_STORE,
  SUPPORT_PHONE,
  buildLocalPageJsonLd,
} from "../data/seoRoutes";
import { trackEvent } from "../utils/analytics";

const PuneLocalSeoPage = ({ routePath }) => {
  const page = LOCAL_SEO_PAGES[routePath] || LOCAL_SEO_PAGES["/laundry-in-kothrud"];
  const [openFaq, setOpenFaq] = useState(0);

  const canonicalUrl = `${CANONICAL_ORIGIN}${page.path}`;
  const ogImage = `${CANONICAL_ORIGIN}/og/services.jpg?v=1`;
  const jsonLd = buildLocalPageJsonLd(page);

  const relatedLinks = LOCAL_SEO_LINKS.filter((item) =>
    page.relatedPaths.includes(item.path)
  );

  return (
    <div className="bg-white text-[#081B33] font-sans overflow-x-hidden">
      <Helmet>
        <title>{page.title}</title>
        <meta name="description" content={page.description} />
        <meta
          name="robots"
          content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1"
        />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:title" content={page.title} />
        <meta property="og:description" content={page.description} />
        <meta property="og:image" content={ogImage} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content={canonicalUrl} />
        <meta name="twitter:title" content={page.title} />
        <meta name="twitter:description" content={page.description} />
        <meta name="twitter:image" content={ogImage} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      {/* Hero Section */}
      <section className="relative pt-24 pb-16 sm:pt-32 sm:pb-20 bg-[#07172C] text-white overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 80% 20%, rgba(19,144,241,0.22) 0%, rgba(7,23,44,0) 55%)",
          }}
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumbs */}
          <nav aria-label="Breadcrumb" className="mb-6 text-xs text-slate-300/80 flex items-center gap-2 flex-wrap">
            <Link to="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link to="/services" className="hover:text-white transition-colors">
              Services
            </Link>
            <span>/</span>
            <span className="text-[#7CC4FF] font-medium">{page.h1}</span>
          </nav>

          <div className="max-w-3xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-medium text-white/95">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>{page.eyebrow}</span>
              <span className="text-white/35">·</span>
              <span className="inline-flex items-center gap-1 font-semibold">
                <FaStar className="text-amber-400" size={10} /> 4.8 Pune Rating
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.5rem] font-extrabold text-white tracking-[-0.035em] leading-[1.06]">
              {page.h1}.{" "}
              <span className="text-[#7CC4FF]">{page.h1Accent}</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-200/90 leading-relaxed max-w-2xl">
              {page.heroSubtitle}
            </p>

            <p className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#7CC4FF]">
              {BRAND_TAGLINE}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2" data-amp-section="local_seo_hero">
              <Link
                to="/services"
                data-amp-event="CTA Clicked"
                data-amp-tag={`seo_book_${page.slug}`}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#0859B0] hover:bg-[#06478E] text-white font-semibold text-sm shadow-lg transition-all"
              >
                <span>Book Doorstep Pickup</span>
                <FaArrowRight size={12} />
              </Link>
              <a
                href={PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                data-amp-event="App Download Clicked"
                data-amp-tag={`seo_play_${page.slug}`}
                data-amp-value="android"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm transition-all"
              >
                <span>Get the Andes App (Android)</span>
              </a>
              <a
                href={APP_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                data-amp-event="App Download Clicked"
                data-amp-tag={`seo_ios_${page.slug}`}
                data-amp-value="ios"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm transition-all"
              >
                <span>App Store (iOS)</span>
              </a>
            </div>

            {/* Trust Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-white/10 text-xs sm:text-sm text-slate-200">
              <div className="flex items-center gap-2">
                <FaClock className="text-[#7CC4FF] shrink-0" />
                <span>Back in 24 Hours</span>
              </div>
              <div className="flex items-center gap-2">
                <FaShieldAlt className="text-emerald-400 shrink-0" />
                <span>100% Separate RO Wash</span>
              </div>
              <div className="flex items-center gap-2">
                <FaCheckCircle className="text-[#7CC4FF] shrink-0" />
                <span>Min Order ₹149</span>
              </div>
              <div className="flex items-center gap-2">
                <FaPhoneAlt className="text-emerald-400 shrink-0" />
                <span>24×7 AI Support</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Andes Here */}
      <section className="py-16 sm:py-20 bg-[#F8F7F4] border-b border-[#E5E1D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-bold uppercase tracking-wider text-[#0A6FD8] mb-2">
              Why {page.areaName} Trusts Andes
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#081B33] tracking-tight">
              {BRAND_TAGLINE}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {page.highlights.map((item) => (
              <div
                key={item.title}
                className="rounded-3xl bg-white border border-[#E5E1D8] p-6 sm:p-7 space-y-3 shadow-sm"
              >
                <h3 className="font-display text-lg font-bold text-[#081B33]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services & Live Pune Pricing */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#0A6FD8] mb-2">
                Transparent Pune Pricing
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#081B33] tracking-tight">
                Services Available in {page.areaName}
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A6FD8] hover:underline"
            >
              <span>View full Pune rate card</span>
              <FaArrowRight size={11} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {page.services.map((svc) => (
              <div
                key={svc.name}
                className="rounded-2xl bg-[#F8F7F4] border border-[#E5E1D8] p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-bold text-[#081B33]">
                      {svc.name}
                    </h3>
                    <span className="px-3 py-1 rounded-full bg-[#0859B0]/10 text-[#074E9C] text-xs font-bold tabular-nums">
                      {svc.price}
                    </span>
                  </div>
                  <p className="text-sm text-[#475569] leading-relaxed">{svc.detail}</p>
                </div>
                <Link
                  to="/services"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#081B33] hover:text-[#0859B0] transition-colors"
                >
                  <span>Schedule pickup</span>
                  <FaArrowRight size={10} />
                </Link>
              </div>
            ))}
          </div>

          {/* Andes Pass Banner */}
          <div className="mt-10 rounded-3xl bg-[#081B33] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-[#7CC4FF]">
                Andes Pass · ₹49 New Year's Eve Special (Regular ₹99 · 30 Days)
              </p>
              <h3 className="font-display text-xl sm:text-2xl font-bold">
                Free pickup &amp; delivery on orders ₹149+ &amp; priority slots
              </h3>
              <p className="text-sm text-slate-300">
                Built for students, working professionals, and families {page.areaName.toLowerCase() === "pune" ? "across Pune" : `across ${page.areaName} & Pune`} — includes eco-friendly chemicals, separate washing &amp; drying, steam ironing at ₹10/cloth (normally ₹15), 24×7 AI support, and 120-min issue resolution.
              </p>
            </div>
            <Link
              to="/pass"
              className="shrink-0 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#0859B0] hover:bg-[#06478E] text-white font-semibold text-sm transition-colors"
            >
              <span>Explore Andes Pass</span>
              <FaArrowRight size={12} />
            </Link>
          </div>
        </div>
      </section>

      {/* Landmarks & Karvenagar Dark Store Trust Block */}
      <section className="py-16 sm:py-20 bg-[#F8F7F4] border-y border-[#E5E1D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#0A6FD8]">
              Doorstep Pickup Coverage
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#081B33] tracking-tight">
              Societies, Roads &amp; Landmarks We Serve Around {page.areaName}
            </h2>
            <div className="flex flex-wrap gap-2">
              {page.landmarks.map((lm) => (
                <span
                  key={lm}
                  className="px-3.5 py-1.5 rounded-full bg-white border border-[#E5E1D8] text-xs font-semibold text-[#081B33]"
                >
                  {lm}
                </span>
              ))}
            </div>
            <div className="pt-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-2">
                Also serving nearby Pune neighbourhoods within 10 km
              </p>
              <p className="text-sm text-[#475569]">
                {Array.from(
                  new Set(
                    [...page.nearbyAreas, "Paud Road", "Sinhagad Road", "Pashan", "Baner", "Dhayari"]
                      .map((a) => String(a || "").trim())
                      .filter(Boolean)
                  )
                ).filter((item, idx, arr) =>
                  arr.findIndex((x) => x.toLowerCase().replace(/\s+/g, "") === item.toLowerCase().replace(/\s+/g, "")) === idx
                ).join(" · ")}
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-3xl bg-white border border-[#E5E1D8] p-6 sm:p-7 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A6FD8]">
              <FaMapMarkerAlt />
              <span>{PUNE_DARK_STORE.label}</span>
            </div>
            <p className="text-sm font-semibold text-[#081B33] leading-relaxed">
              {PUNE_DARK_STORE.fullAddress}
            </p>
            <p className="text-xs text-[#526071] leading-relaxed">
              Every order is processed in-house at our Karvenagar dark store with separate RO-water drums, eco-friendly detergents, and 5-point garment inspection.
            </p>
            <div className="flex flex-wrap gap-3 pt-1 text-xs font-semibold">
              <a
                href={PUNE_DARK_STORE.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0A6FD8] hover:underline"
              >
                View on Google Maps &rarr;
              </a>
              <a href="tel:+918626076578" className="text-[#081B33] hover:text-[#0A6FD8]">
                Call {SUPPORT_PHONE}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Local FAQs */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-wider text-[#0A6FD8] mb-2">
              Frequently Asked Questions
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#081B33] tracking-tight">
              {page.h1} — FAQs
            </h2>
          </div>

          <div className="space-y-3">
            {page.faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className="rounded-2xl border border-[#E5E1D8] bg-[#F8F7F4] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => {
                      const nextOpen = isOpen ? -1 : idx;
                      setOpenFaq(nextOpen);
                      trackEvent("FAQ Toggled", {
                        seo_locality: page.areaName,
                        faq_index: idx,
                        faq_question: faq.q,
                        opened: nextOpen === idx,
                      });
                    }}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-display font-bold text-sm sm:text-base text-[#081B33]"
                  >
                    <span>{faq.q}</span>
                    <FaChevronDown
                      size={12}
                      className={`shrink-0 text-[#0A6FD8] transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-[#475569] leading-relaxed">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interlinking to Other Pune Local Pages */}
      <section className="py-12 bg-[#F8F7F4] border-t border-[#E5E1D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-4">
            Explore More Pune Areas &amp; Services
          </p>
          <div className="flex flex-wrap gap-2.5" data-amp-section="local_seo_related">
            {relatedLinks.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                data-amp-event="Local SEO Area Switched"
                data-amp-tag={`seo_rel_${item.area.toLowerCase().replace(/\s+/g, "_")}`}
                data-amp-value={item.path}
                className="px-4 py-2 rounded-full bg-white hover:bg-[#081B33] text-xs font-semibold text-[#081B33] hover:text-white border border-[#E5E1D8] transition-colors"
              >
                {item.shortLabel}
              </Link>
            ))}
            <Link
              to="/services"
              className="px-4 py-2 rounded-full bg-white hover:bg-[#081B33] text-xs font-semibold text-[#0A6FD8] hover:text-white border border-[#E5E1D8] transition-colors"
            >
              All Pune Services &amp; Rates &rarr;
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PuneLocalSeoPage;
