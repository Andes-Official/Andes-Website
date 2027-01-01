import React from "react";
import { useLocation, useParams, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import WhoWeAre from "../components/WhoWeAre";
import TeamSection from "../components/TeamSection";
import TechnologyPartner from "../components/TechnologyPartner";
import WorkWithUs from "../components/WorkWithUs";
import TrustedBy from "../components/TrustedBy";
import washFoldPhoto from "../assets/editorial/wash_fold.webp";
import { findTeamMember } from "../data/teamMembers";
import {
  ABOUT_TEAM_DIRECTORY,
  CANONICAL_ORIGIN,
  buildBreadcrumbSchema,
  buildOrganizationSchema,
  buildTeamPersonSchema,
} from "../data/seoRoutes";

const AboutPage = () => {
  const { personSlug } = useParams();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const rawSlug =
    personSlug || searchParams.get("person") || searchParams.get("name") || "";
  const highlightedMember = findTeamMember(rawSlug);
  const normalizedSlug = String(rawSlug || "").trim().toLowerCase();
  const isInternsSection =
    !highlightedMember &&
    (location.pathname.replace(/\/+$/, "").toLowerCase() === "/about/interns" ||
      ["interns", "software-interns", "engineering"].includes(normalizedSlug));
  const isPartnerSection =
    !highlightedMember &&
    !isInternsSection &&
    (location.pathname.replace(/\/+$/, "").toLowerCase() === "/about/rezonna" ||
      [
        "rezonna",
        "ai-partner",
        "partner",
        "ai-communications",
        "shreya-ai",
        "shubham",
        "shlok",
        "shubham-gupta",
        "shlok-sawant",
      ].includes(normalizedSlug));

  const pageTitle = highlightedMember
    ? `${highlightedMember.name} — ${highlightedMember.title} | Andes Laundry`
    : isInternsSection
    ? "Software Interns | Andes Laundry"
    : isPartnerSection
    ? "AI Communications Powered by Rezonna | Andes Laundry"
    : "About Andes — Pune's 24-Hour Doorstep Laundry & Dry Cleaning Team";
  const pageDescription = highlightedMember
    ? `${highlightedMember.name}, ${highlightedMember.title} at Andes Laundry in Pune.`
    : isInternsSection
    ? "Meet our software interns in Pune, Satya Siba Nayak and Saichandan Gorli, building web, mobile, and dark-store systems at Andes."
    : isPartnerSection
    ? "Shreya, Andes's 24/7 voice and web AI assistant in Pune, is powered by Rezonna, built with co-founders Shubham Gupta and Shlok Sawant."
    : "No laundry load with Andes on board. Meet the Pune team running our Karvenagar dark store, doorstep logistics, garment care & engineering across Kothrud, Karve Nagar & Pune.";
  const canonicalUrl = highlightedMember
    ? `https://andes.co.in/about/${highlightedMember.slug}`
    : isInternsSection
    ? "https://andes.co.in/about/interns"
    : isPartnerSection
    ? "https://andes.co.in/about/rezonna"
    : "https://andes.co.in/about";
  const ogImageUrl = highlightedMember
    ? `https://andes.co.in${highlightedMember.ogImage}`
    : isInternsSection
    ? "https://andes.co.in/og/about-interns.jpg?v=2"
    : isPartnerSection
    ? "https://andes.co.in/og/about-rezonna.jpg?v=1"
    : "https://andes.co.in/og/about-team.jpg?v=2";

  const structuredData = (() => {
    if (highlightedMember) {
      const directoryEntry = ABOUT_TEAM_DIRECTORY.find(
        (m) => m.slug === highlightedMember.slug
      );
      const isIntern = directoryEntry?.group === "interns";
      const crumbs = [
        { name: "Home", url: `${CANONICAL_ORIGIN}/` },
        { name: "About Us", url: `${CANONICAL_ORIGIN}/about` },
      ];
      if (isIntern) {
        crumbs.push({ name: "Software Interns", url: `${CANONICAL_ORIGIN}/about/interns` });
      }
      crumbs.push({ name: highlightedMember.name, url: canonicalUrl });
      const personSchema = directoryEntry
        ? buildTeamPersonSchema(directoryEntry)
        : {
            "@type": "Person",
            "@id": `${canonicalUrl}#person`,
            name: highlightedMember.name,
            jobTitle: highlightedMember.title,
            description: highlightedMember.bio,
            url: canonicalUrl,
            image: ogImageUrl,
            worksFor: { "@id": `${CANONICAL_ORIGIN}/#organization` },
          };
      return {
        "@context": "https://schema.org",
        "@graph": [
          buildOrganizationSchema(),
          {
            "@type": "ProfilePage",
            "@id": `${canonicalUrl}#profilepage`,
            url: canonicalUrl,
            name: pageTitle,
            description: pageDescription,
            mainEntity: { "@id": `${canonicalUrl}#person` },
          },
          personSchema,
          buildBreadcrumbSchema(crumbs),
        ],
      };
    }
    if (isInternsSection) {
      const interns = ABOUT_TEAM_DIRECTORY.filter((m) => m.group === "interns");
      return {
        "@context": "https://schema.org",
        "@graph": [
          buildOrganizationSchema(),
          {
            "@type": "CollectionPage",
            "@id": `${CANONICAL_ORIGIN}/about/interns#page`,
            url: `${CANONICAL_ORIGIN}/about/interns`,
            name: pageTitle,
            description: pageDescription,
            hasPart: interns.map((m) => ({
              "@id": `${CANONICAL_ORIGIN}/about/${m.slug}#person`,
            })),
          },
          ...interns.map(buildTeamPersonSchema),
          buildBreadcrumbSchema([
            { name: "Home", url: `${CANONICAL_ORIGIN}/` },
            { name: "About Us", url: `${CANONICAL_ORIGIN}/about` },
            { name: "Software Interns", url: `${CANONICAL_ORIGIN}/about/interns` },
          ]),
        ],
      };
    }
    if (isPartnerSection) {
      return {
        "@context": "https://schema.org",
        "@graph": [
          buildOrganizationSchema(),
          {
            "@type": "WebPage",
            "@id": `${CANONICAL_ORIGIN}/about/rezonna#page`,
            url: `${CANONICAL_ORIGIN}/about/rezonna`,
            name: pageTitle,
            description: pageDescription,
            about: { "@id": "https://rezonna.com/#organization" },
          },
          {
            "@type": "Organization",
            "@id": "https://rezonna.com/#organization",
            name: "Rezonna",
            legalName: "BitB Labs LLP",
            url: "https://rezonna.com",
            founder: [
              {
                "@type": "Person",
                name: "Shubham Gupta",
                jobTitle: "Co-founder & CEO",
                sameAs: ["https://www.linkedin.com/in/gshubham533"],
              },
              {
                "@type": "Person",
                name: "Shlok Sawant",
                jobTitle: "Co-founder & CTO",
                sameAs: ["https://www.linkedin.com/in/shlok-sawant/"],
              },
            ],
          },
          buildBreadcrumbSchema([
            { name: "Home", url: `${CANONICAL_ORIGIN}/` },
            { name: "About Us", url: `${CANONICAL_ORIGIN}/about` },
            { name: "AI Communications Partner (Rezonna)", url: `${CANONICAL_ORIGIN}/about/rezonna` },
          ]),
        ],
      };
    }
    return {
      "@context": "https://schema.org",
      "@graph": [
        {
          ...buildOrganizationSchema(),
          member: ABOUT_TEAM_DIRECTORY.map((m) => ({
            "@id": `${CANONICAL_ORIGIN}/about/${m.slug}#person`,
          })),
        },
        {
          "@type": "AboutPage",
          "@id": `${CANONICAL_ORIGIN}/about#page`,
          url: `${CANONICAL_ORIGIN}/about`,
          name: pageTitle,
          description: pageDescription,
          mainEntity: { "@id": `${CANONICAL_ORIGIN}/#organization` },
          hasPart: [{ "@id": `${CANONICAL_ORIGIN}/about/rezonna#page` }],
        },
        ...ABOUT_TEAM_DIRECTORY.map(buildTeamPersonSchema),
        buildBreadcrumbSchema([
          { name: "Home", url: `${CANONICAL_ORIGIN}/` },
          { name: "About Us", url: `${CANONICAL_ORIGIN}/about` },
        ]),
      ],
    };
  })();

  return (
    <div className="bg-white min-h-screen font-sans text-[#081B33]">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:type" content={highlightedMember ? "profile" : "website"} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:image" content={ogImageUrl} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content={canonicalUrl} />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDescription} />
        <meta name="twitter:image" content={ogImageUrl} />
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      </Helmet>

      {/* Full-Bleed Dark Ink Editorial Hero */}
      <section className="relative pt-24 pb-12 sm:pt-36 sm:pb-20 lg:pt-40 lg:pb-24 bg-[#07172C] text-white overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <img
            src={washFoldPhoto}
            alt="Freshly folded laundry at Andes Pune"
            className="w-full h-full object-cover object-center scale-[1.05]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(6,20,38,0.93) 0%, rgba(6,20,38,0.78) 54%, rgba(6,20,38,0.35) 100%)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(6,20,38,0.45) 0%, rgba(6,20,38,0.12) 45%, rgba(6,20,38,0.86) 100%)",
            }}
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-medium text-white/90">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>Built in Pune</span>
            </div>

            <h1 className="font-display text-[2.35rem] sm:text-5xl lg:text-[3.75rem] font-extrabold text-white tracking-[-0.04em] leading-[1.03]">
              Built in Pune to take laundry day{" "}
              <span className="text-[#7CC4FF]">off your week.</span>
            </h1>

            <p className="text-[15px] sm:text-lg text-slate-200/90 leading-relaxed max-w-xl">
              We started Andes around a simple standard: collect clothes on time, wash every order separately with proper care, and bring them back ready to wear without back-and-forth phone calls.
            </p>

            <div className="grid grid-cols-3 gap-4 pt-3 max-w-md border-t border-white/15">
              <div>
                <p className="font-display text-xl sm:text-2xl font-extrabold text-white tabular-nums">
                  10,000+
                </p>
                <p className="text-[11px] text-slate-300 mt-0.5">Pune households</p>
              </div>
              <div>
                <p className="font-display text-xl sm:text-2xl font-extrabold text-white tabular-nums">
                  1L+
                </p>
                <p className="text-[11px] text-slate-300 mt-0.5">Garments cared for</p>
              </div>
              <div>
                <p className="font-display text-xl sm:text-2xl font-extrabold text-white tabular-nums">
                  4.8★
                </p>
                <p className="text-[11px] text-slate-300 mt-0.5">Customer rating</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {highlightedMember && (
        <section className="bg-[#F6F4EF] border-b border-[#E5E1D8] py-12 sm:py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl bg-white border border-[#E5E1D8] p-6 sm:p-10 shadow-sm flex flex-col sm:flex-row gap-6 sm:gap-8 items-start">
              {highlightedMember?.image && (
                <img
                  src={highlightedMember.image}
                  alt={highlightedMember.name}
                  width="160"
                  height="160"
                  className="w-28 h-28 sm:w-40 sm:h-40 rounded-2xl object-cover object-top shrink-0 border border-[#E5E1D8]"
                />
              )}
              <div className="space-y-3 min-w-0">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#0859B0]">
                  {highlightedMember.isIntern ? "Software Intern" : "Leadership Team"}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#081B33] tracking-tight">
                  {highlightedMember.name}
                </h2>
                <p className="text-sm font-semibold text-[#526071]">{highlightedMember.title}</p>
                <p className="text-sm sm:text-base text-[#334155] leading-relaxed">
                  {highlightedMember?.bio || highlightedMember?.description || highlightedMember.description || highlightedMember.title}
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {(highlightedMember?.linkedin || highlightedMember.linkedin) && (
                    <a
                      href={highlightedMember?.linkedin || highlightedMember.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center px-4 py-2 rounded-full bg-[#0859B0] hover:bg-[#06478E] text-white text-xs font-semibold transition-colors"
                    >
                      LinkedIn Profile
                    </a>
                  )}
                  {(highlightedMember?.x || highlightedMember.x) && (
                    <a
                      href={highlightedMember?.x || highlightedMember.x}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center px-4 py-2 rounded-full bg-[#081B33] hover:bg-[#0859B0] text-white text-xs font-semibold transition-colors"
                    >
                      X Profile
                    </a>
                  )}
                  <a
                    href="#team"
                    className="inline-flex items-center px-4 py-2 rounded-full border border-[#E5E1D8] hover:border-[#0859B0] text-[#081B33] text-xs font-semibold transition-colors"
                  >
                    Meet the full team ↓
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <WhoWeAre />
      <div className="bg-[#F6F4EF] border-y border-[#E5E1D8] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <TrustedBy />
        </div>
      </div>
      <TeamSection
        highlightedSlug={highlightedMember?.slug || null}
        focusSection={isInternsSection ? "interns" : null}
      />
      <TechnologyPartner highlighted={isPartnerSection} />
      <WorkWithUs />
    </div>
  );
};

export default AboutPage;
