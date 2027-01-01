// Centralized SEO metadata, Schema.org JSON-LD builders, and Pune local SEO landing page data.
// Pure ES module so both React pages and build-time prerendering (scripts/prerender-routes.mjs) share one source of truth.

export const CANONICAL_ORIGIN = "https://andes.co.in";
export const BRAND_NAME = "Andes Laundry";
export const BRAND_TAGLINE = "No laundry load with Andes on board";
export const SUPPORT_PHONE = "+91 86260 76578";
export const SUPPORT_PHONE_SCHEMA = "+91-8626076578";
export const SUPPORT_EMAIL = "care@andes.co.in";
export const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.andes.laundry";
export const APP_STORE_URL = "https://apps.apple.com/in/app/andes/id6747010488";

export const PUNE_DARK_STORE = {
  label: "Pune Dark Store & Operations Hub",
  streetAddress: "7/1/A/28, Dnydeep Colony, Wanawari, Hingne Budrukh, Karvenagar",
  addressLocality: "Pune",
  addressRegion: "Maharashtra",
  postalCode: "411052",
  addressCountry: "IN",
  fullAddress:
    "7/1/A/28, Dnydeep Colony, Wanawari, Hingne Budrukh, Karvenagar, Pune, Maharashtra 411052",
  latitude: 18.49,
  longitude: 73.8165,
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=7%2F1%2FA%2F28%2C%20Dnydeep%20Colony%2C%20Hingne%20Budrukh%2C%20Karvenagar%2C%20Pune%2C%20Maharashtra%20411052",
};

export const CORPORATE_OFFICE = {
  label: "Registered Corporate Office",
  streetAddress: "Lodha Supremus, Tower II, B-603, Wagle Industrial Estate",
  addressLocality: "Thane West",
  addressRegion: "Maharashtra",
  postalCode: "400604",
  addressCountry: "IN",
  fullAddress:
    "Lodha Supremus, Tower II, B-603, Wagle Industrial Estate, Thane West, Maharashtra 400604",
  mapsUrl:
    "https://maps.google.com/?q=Lodha+Supremus+Tower+II+Wagle+Industrial+Estate+Thane+West+400604",
};

export const SAME_AS_LINKS = [
  "https://www.instagram.com/andes.now/",
  "https://www.linkedin.com/company/andesnow/",
  "https://www.facebook.com/profile.php?id=61589305306868",
  "https://x.com/just_andes",
  APP_STORE_URL,
  PLAY_STORE_URL,
  "https://maps.app.goo.gl/vyhuTfA5ZEgF4wi48?g_st=iw",
];

export const TARGET_PUNE_AREAS = [
  "Kothrud",
  "Karve Nagar",
  "Karvenagar",
  "Hingne Budrukh",
  "Shivaji Nagar",
  "Bavdhan",
  "Nanded City",
  "Warje",
  "Paud Road",
  "Erandwane",
  "Deccan Gymkhana",
  "Sinhagad Road",
  "Pashan",
  "Baner",
  "Dhayari",
  "Pune",
];

export const LOCAL_SEO_LINKS = [
  { path: "/laundry-in-kothrud", shortLabel: "Laundry in Kothrud", area: "Kothrud", pincode: "411038" },
  { path: "/laundry-in-karve-nagar", shortLabel: "Laundry in Karve Nagar", area: "Karve Nagar", pincode: "411052" },
  { path: "/laundry-in-bavdhan", shortLabel: "Laundry in Bavdhan", area: "Bavdhan", pincode: "411021" },
  { path: "/laundry-in-shivaji-nagar", shortLabel: "Laundry in Shivaji Nagar", area: "Shivaji Nagar", pincode: "411005" },
  { path: "/laundry-in-nanded-city", shortLabel: "Laundry in Nanded City", area: "Nanded City", pincode: "411041" },
  { path: "/dry-cleaning-in-pune", shortLabel: "Dry Cleaning in Pune", area: "Pune", pincode: "411038" },
  { path: "/shoe-care-in-pune", shortLabel: "Shoe Care in Pune", area: "Pune", pincode: "411052" },
];

// Map homepage area chip names to their dedicated local SEO landing pages
export const AREA_NAME_TO_SEO_PATH = {
  Kothrud: "/laundry-in-kothrud",
  "Karve Nagar": "/laundry-in-karve-nagar",
  Bavdhan: "/laundry-in-bavdhan",
  Shivajinagar: "/laundry-in-shivaji-nagar",
  "Shivaji Nagar": "/laundry-in-shivaji-nagar",
  Nanded: "/laundry-in-nanded-city",
  "Nanded City": "/laundry-in-nanded-city",
};

export function buildOrganizationSchema() {
  return {
    "@type": "Organization",
    "@id": `${CANONICAL_ORIGIN}/#organization`,
    name: BRAND_NAME,
    legalName: "ANDES Services Private Limited",
    slogan: BRAND_TAGLINE,
    url: `${CANONICAL_ORIGIN}/`,
    logo: {
      "@type": "ImageObject",
      url: `${CANONICAL_ORIGIN}/apple-touch-icon.png`,
    },
    email: SUPPORT_EMAIL,
    telephone: SUPPORT_PHONE_SCHEMA,
    address: {
      "@type": "PostalAddress",
      streetAddress: CORPORATE_OFFICE.streetAddress,
      addressLocality: CORPORATE_OFFICE.addressLocality,
      addressRegion: "MH",
      postalCode: CORPORATE_OFFICE.postalCode,
      addressCountry: CORPORATE_OFFICE.addressCountry,
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: SUPPORT_PHONE_SCHEMA,
      contactType: "customer service",
      email: SUPPORT_EMAIL,
      areaServed: "IN",
      availableLanguage: ["en", "hi", "mr"],
    },
    sameAs: SAME_AS_LINKS,
  };
}

export function buildLocalBusinessSchema(overrides = {}) {
  return {
    "@type": ["LocalBusiness", "DryCleaningOrLaundry"],
    "@id": `${CANONICAL_ORIGIN}/#localbusiness`,
    name: BRAND_NAME,
    slogan: BRAND_TAGLINE,
    description:
      overrides.description ||
      "No laundry load with Andes on board. Doorstep laundry, wash & fold, steam press, dry cleaning, and shoe care across Kothrud, Karve Nagar, Bavdhan, Shivaji Nagar, Nanded City, and nearby Pune within 10 km. Back in 24 hours (or 4-hour Andes Instant), 100% separate RO-water wash drums, minimum order ₹149.",
    image: `${CANONICAL_ORIGIN}/og-image.jpg`,
    url: overrides.url || `${CANONICAL_ORIGIN}/`,
    telephone: SUPPORT_PHONE_SCHEMA,
    email: SUPPORT_EMAIL,
    priceRange: "₹9 - ₹999",
    parentOrganization: { "@id": `${CANONICAL_ORIGIN}/#organization` },
    address: {
      "@type": "PostalAddress",
      streetAddress: PUNE_DARK_STORE.streetAddress,
      addressLocality: PUNE_DARK_STORE.addressLocality,
      addressRegion: "MH",
      postalCode: PUNE_DARK_STORE.postalCode,
      addressCountry: PUNE_DARK_STORE.addressCountry,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: PUNE_DARK_STORE.latitude,
      longitude: PUNE_DARK_STORE.longitude,
    },
    areaServed: [
      { "@type": "City", name: "Pune" },
      ...TARGET_PUNE_AREAS.filter((a) => a !== "Pune").map((name) => ({
        "@type": "Place",
        name: `${name}, Pune`,
      })),
    ],
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      opens: "08:00",
      closes: "22:00",
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Andes Pune Laundry, Dry Cleaning & Shoe Care Services",
      itemListElement: [
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "Wash & Fold (per kg)" }, price: "59", priceCurrency: "INR" },
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "Wash & Iron (per kg)" }, price: "89", priceCurrency: "INR" },
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "Steam Ironing (per piece)" }, price: "10", priceCurrency: "INR" },
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "Dry Cleaning in Pune" }, price: "49", priceCurrency: "INR" },
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "Shoe & Sneaker Care in Pune" }, price: "199", priceCurrency: "INR" },
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "Andes Pass (30 days)" }, price: "49", priceCurrency: "INR" },
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "Plus Subscription (30 days)" }, price: "499", priceCurrency: "INR" },
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "Premium Subscription (30 days)" }, price: "999", priceCurrency: "INR" },
      ],
    },
    sameAs: SAME_AS_LINKS,
  };
}

export function buildSoftwareAppSchema() {
  return {
    "@type": "SoftwareApplication",
    "@id": `${CANONICAL_ORIGIN}/#app`,
    name: "Andes — Pune Laundry, Dry Cleaning & Shoe Care App",
    operatingSystem: "Android, iOS",
    applicationCategory: "LifestyleApplication",
    description:
      "Book 24-hour doorstep laundry, steam ironing, dry cleaning, and shoe care across Kothrud, Karve Nagar, Bavdhan, Shivaji Nagar, Nanded City & Pune. No laundry load with Andes on board.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
    },
    installUrl: [PLAY_STORE_URL, APP_STORE_URL],
    publisher: { "@id": `${CANONICAL_ORIGIN}/#organization` },
  };
}

export function buildBreadcrumbSchema(items) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export const ABOUT_TEAM_DIRECTORY = [
  {
    slug: "aryan",
    group: "leadership",
    name: "Aryan Gupta",
    role: "Chief Executive Officer",
    bio: "Leading vision, partnerships, and daily execution across Pune.",
    ogImage: `${CANONICAL_ORIGIN}/og/team-aryan.jpg?v=2`,
    sameAs: [
      "https://www.linkedin.com/in/aryangupta164/",
      "https://x.com/aryangupta_2505",
    ],
  },
  {
    slug: "gaurav",
    group: "leadership",
    name: "Gaurav Bind",
    role: "Chief Technology Officer",
    bio: "Building the apps, web platform, and store systems behind Andes.",
    ogImage: `${CANONICAL_ORIGIN}/og/team-gaurav.jpg?v=2`,
    sameAs: ["https://www.linkedin.com/in/gauravbind/"],
  },
  {
    slug: "prathamesh",
    group: "leadership",
    name: "Prathamesh Birajdar",
    role: "Chief Operating Officer",
    bio: "Running dark-store operations, quality control, and Pune logistics.",
    ogImage: `${CANONICAL_ORIGIN}/og/team-prathamesh.jpg?v=2`,
    sameAs: ["https://www.linkedin.com/in/prathmesh-birajdar-96a763249/"],
  },
  {
    slug: "pranay",
    group: "leadership",
    name: "Pranay Singh",
    role: "Chief Financial Officer",
    bio: "Steering unit economics, pricing discipline, and sustainable growth.",
    ogImage: `${CANONICAL_ORIGIN}/og/team-pranay.jpg?v=2`,
    sameAs: ["https://www.linkedin.com/in/pranay-singh-aa381a249/"],
  },
  {
    slug: "tanishq",
    group: "leadership",
    name: "Tanishq Desale",
    role: "Chief Experience Officer",
    bio: "Shaping doorstep service, customer care, and every touchpoint.",
    ogImage: `${CANONICAL_ORIGIN}/og/team-tanishq.jpg?v=2`,
    sameAs: [],
  },
  {
    slug: "satya",
    group: "interns",
    name: "Satya Siba Nayak",
    role: "Software Intern",
    bio: "Building web, mobile, and dark-store engineering systems at Andes.",
    ogImage: `${CANONICAL_ORIGIN}/og/team-satya.jpg?v=2`,
    sameAs: [
      "https://www.linkedin.com/in/nayak-satya/",
      "https://x.com/SatyaNayak_dev",
    ],
  },
  {
    slug: "saichandan",
    group: "interns",
    name: "Saichandan Gorli",
    role: "Software Intern",
    bio: "Shipping Android, iOS, and backend features across Andes apps.",
    ogImage: `${CANONICAL_ORIGIN}/og/team-saichandan.jpg?v=2`,
    sameAs: ["https://www.linkedin.com/in/saichandan-gorli-5ba638374/"],
  },
];

export function buildTeamPersonSchema(member) {
  const url = `${CANONICAL_ORIGIN}/about/${member.slug}`;
  const person = {
    "@type": "Person",
    "@id": `${url}#person`,
    name: member.name,
    jobTitle: member.role,
    description: member.bio,
    url,
    image: member.ogImage,
    worksFor: { "@id": `${CANONICAL_ORIGIN}/#organization` },
  };
  if (Array.isArray(member.sameAs) && member.sameAs.length > 0) {
    person.sameAs = member.sameAs;
  }
  return person;
}

export function buildFaqSchema(faqs) {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  };
}

export const LOCAL_SEO_PAGES = {
  "/laundry-in-kothrud": {
    slug: "laundry-in-kothrud",
    path: "/laundry-in-kothrud",
    areaName: "Kothrud",
    pincode: "411038",
    eyebrow: "Kothrud, Pune · 411038 · Back in 24 Hours",
    title: "Laundry & Dry Cleaning in Kothrud, Pune — Back in 24 Hours | Andes",
    description:
      "No laundry load with Andes on board. Doorstep laundry, wash & fold (₹59/kg), steam press (₹10/pc), dry cleaning & shoe care in Kothrud, Paud Road & Vanaz. Back in 24 hours, min order ₹149.",
    h1: "Laundry & Dry Cleaning in Kothrud, Pune",
    h1Accent: "Back at your door in 24 hours.",
    heroSubtitle:
      "Serving Paud Road, Vanaz, Mayur Colony, Dahanukar Colony, MIT College, Karve Putala, and Bhusari Colony directly from our nearby Karvenagar dark store. 100% separate RO-water drums, eco-friendly detergents, and OTP-verified doorstep handovers.",
    landmarks: [
      "Paud Road",
      "Vanaz & Vanaz Metro",
      "Mayur Colony",
      "Dahanukar Colony",
      "MIT World Peace University",
      "Karve Putala",
      "Bhusari Colony",
      "Kothrud Depot & Stand",
      "Rambaug Colony",
      "Ideal Colony",
    ],
    nearbyAreas: ["Karve Nagar", "Bavdhan", "Erandwane", "Warje", "Deccan Gymkhana", "Pashan"],
    highlights: [
      {
        title: "5-Minute Rider Dispatch from Karvenagar",
        body: "Because our Pune dark store is located right next door in Hingne Budrukh, Karvenagar (411052), Kothrud pickups and 24-hour returns stay punctual even during peak evening traffic.",
      },
      {
        title: "Built for Kothrud Families & MIT Students",
        body: "From weekly family wash-and-fold loads to hostel beds, crisp office shirts, ethnic sarees, and white sneakers — order from ₹149 minimum with zero bucket hassle.",
      },
      {
        title: "100% Separate Wash & Steam Ironing",
        body: "Your clothes never share a drum with another household. Every Kothrud order is washed separately in RO water with eco-friendly chemicals and returned folded or steam-pressed.",
      },
    ],
    services: [
      { name: "Wash & Fold", price: "₹59/kg", detail: "Separate RO-water wash, gentle tumble dry & crisp fold. Back in 24 hours (or 4h Instant)." },
      { name: "Wash & Iron", price: "₹89/kg", detail: "Complete wash + commercial steam press for daily office & college wear." },
      { name: "Steam Ironing", price: "₹10/piece", detail: "Zero-shine garment-safe steam press for cottons, linens, kurtas & formals." },
      { name: "Dry Cleaning", price: "From ₹49", detail: "Blazers ₹249, Sarees ₹149, suits, lehengas & winter jackets with solvent-safe stain care." },
      { name: "Shoe & Sneaker Care", price: "From ₹199", detail: "Deep cleaning, deodorising & whitening for sneakers, sports shoes, suede & leather." },
      { name: "Household & Curtains", price: "From ₹35", detail: "Bedsheets, blankets, quilts & heavy curtains cleaned fresh for Pune homes." },
    ],
    faqs: [
      {
        q: "How fast is laundry pickup and delivery in Kothrud, Pune?",
        a: "Standard doorstep laundry and steam ironing in Kothrud is returned within 24 hours. Need urgent clothes the same day? Choose 4-hour Andes Instant for Wash & Fold, Wash & Iron, and Steam Press.",
      },
      {
        q: "Which areas of Kothrud does Andes cover?",
        a: "We cover all of Kothrud (411038) including Paud Road, Vanaz, Mayur Colony, Dahanukar Colony, MIT College, Karve Putala, Ideal Colony, Rambaug Colony, and Bhusari Colony.",
      },
      {
        q: "What is the minimum order value for Kothrud laundry pickup?",
        a: "The minimum order value is ₹149. With an active Andes Pass (₹49 New Year's Eve Special, regular ₹99 for 30 days), you get free pickup & delivery on all orders above ₹149, plus priority slots and free steam-iron upgrade perks.",
      },
      {
        q: "Are my clothes washed separately from other Kothrud orders?",
        a: "Yes — 100% separate washing and drying in dedicated RO-water drums with eco-friendly chemicals, verified with a 6-digit OTP at pickup and delivery.",
      },
    ],
    relatedPaths: [
      "/laundry-in-karve-nagar",
      "/laundry-in-bavdhan",
      "/dry-cleaning-in-pune",
      "/shoe-care-in-pune",
    ],
  },

  "/laundry-in-karve-nagar": {
    slug: "laundry-in-karve-nagar",
    path: "/laundry-in-karve-nagar",
    areaName: "Karve Nagar",
    pincode: "411052",
    eyebrow: "Karve Nagar & Hingne Budrukh · 411052 · Home of Andes Pune Dark Store",
    title: "Laundry & Dry Cleaning in Karve Nagar, Pune — Back in 24 Hours | Andes",
    description:
      "Doorstep laundry, dry cleaning, steam ironing & shoe care in Karve Nagar & Hingne Budrukh (411052), Pune. Operated directly from our Karvenagar dark store — back in 24 hours, min order ₹149.",
    h1: "Laundry & Dry Cleaning in Karve Nagar, Pune",
    h1Accent: "Right from our Karvenagar dark store in 24 hours.",
    heroSubtitle:
      "Our Pune operations hub sits right in Hingne Budrukh, Karvenagar (Dnydeep Colony, 411052). Whether you live near Cummins College, Karve Putala, Burhani Colony, or Warje border, enjoy the fastest doorstep pickups and 24-hour returns in Pune.",
    landmarks: [
      "Hingne Budrukh",
      "Dnydeep Colony",
      "Cummins College of Engineering",
      "Karve Putala",
      "Burhani Colony",
      "Kakade City",
      "Sahu Colony",
      "Stilt & Canal Road",
      "Warje Malwadi Border",
      "Erandwane Link",
    ],
    nearbyAreas: ["Kothrud", "Warje", "Erandwane", "Sinhagad Road", "Bavdhan", "Nanded City"],
    highlights: [
      {
        title: "Our Own Karvenagar Dark Store (411052)",
        body: "Located at 7/1/A/28, Dnydeep Colony, Wanawari, Hingne Budrukh, Karvenagar — zero third-party dhobi outsourcing. Every garment is processed in-house under 5-point quality checks.",
      },
      {
        title: "24-Hour Standard & 4-Hour Instant Turnaround",
        body: "Schedule a doorstep pickup in seconds on the Andes App or website. Regular loads return crisp within 24 hours, and urgent campus/office outfits qualify for 4-hour Andes Instant.",
      },
      {
        title: "Loved by Karve Nagar Families & Cummins Students",
        body: "Separate RO-water washing, transparent per-kg & per-piece pricing starting at ₹10 steam press, and ₹149 minimum order value.",
      },
    ],
    services: [
      { name: "Wash & Fold", price: "₹59/kg", detail: "Dedicated drum per order with RO water and eco-friendly detergents. Back in 24h." },
      { name: "Wash & Iron", price: "₹89/kg", detail: "Clean, fresh & steam-pressed ready for work, college, or family events." },
      { name: "Steam Ironing", price: "₹10/piece", detail: "Gentle high-pressure steam press for crisp collars, pleats & delicates." },
      { name: "Dry Cleaning", price: "From ₹49", detail: "Specialist solvent-safe care for sarees, blazers, suits, woollens & wedding wear." },
      { name: "Shoe & Sneaker Cleaning", price: "From ₹199", detail: "Restore white sneakers, running shoes, suede loafers & formal leather shoes." },
      { name: "Bedding & Curtains", price: "From ₹35", detail: "Hygienic cleaning for bedsheets, comforters, blankets & door/window curtains." },
    ],
    faqs: [
      {
        q: "Where is the Andes laundry dark store in Karve Nagar located?",
        a: "Our Pune dark store is at 7/1/A/28, Dnydeep Colony, Wanawari, Hingne Budrukh, Karvenagar, Pune, Maharashtra 411052 — enabling rapid doorstep pickup and 24-hour delivery across Karve Nagar, Kothrud, and a 10 km Pune radius.",
      },
      {
        q: "Do you pick up from hostels and PGs near Cummins College in Karve Nagar?",
        a: "Yes! We serve all hostels, PGs, apartments, and societies around Cummins College, Hingne Budrukh, Sahu Colony, Kakade City, and Burhani Colony with OTP-verified doorstep pickup.",
      },
      {
        q: "How much does laundry cost in Karve Nagar with Andes?",
        a: "Wash & Fold starts at ₹59/kg, Wash & Iron at ₹89/kg, Steam Ironing at ₹10/piece, and Dry Cleaning from ₹49. Minimum order is ₹149, and Andes Pass (₹49 New Year's Eve Special) unlocks free pickup & delivery above ₹149.",
      },
      {
        q: "How long does standard laundry delivery take in Karve Nagar?",
        a: "Standard orders are delivered back to your doorstep within 24 hours. For urgent needs, choose 4-hour Andes Instant.",
      },
    ],
    relatedPaths: [
      "/laundry-in-kothrud",
      "/laundry-in-nanded-city",
      "/dry-cleaning-in-pune",
      "/shoe-care-in-pune",
    ],
  },

  "/laundry-in-bavdhan": {
    slug: "laundry-in-bavdhan",
    path: "/laundry-in-bavdhan",
    areaName: "Bavdhan",
    pincode: "411021",
    eyebrow: "Bavdhan & Chandani Chowk · 411021 · Back in 24 Hours",
    title: "Laundry & Dry Cleaning in Bavdhan, Pune — Back in 24 Hours | Andes",
    description:
      "Doorstep laundry, wash & fold, steam press, dry cleaning & shoe care in Bavdhan, NDA Road & Chandani Chowk, Pune (411021). 100% separate RO wash, back in 24 hours, min order ₹149.",
    h1: "Laundry & Dry Cleaning in Bavdhan, Pune",
    h1Accent: "Doorstep pickup, back crisp in 24 hours.",
    heroSubtitle:
      "Serving Bavdhan Khurd, Bavdhan Budruk, NDA Road, Chandani Chowk, Pashan-Sus border, and high-rise gated societies near Baner with reliable 24-hour doorstep laundry, dry cleaning, and sneaker care.",
    landmarks: [
      "NDA Road",
      "Chandani Chowk",
      "Bavdhan Khurd & Budruk",
      "Pashan-NDA Link Road",
      "LMD Chowk",
      "Pebbles & Windermere Belt",
      "Pashan Border",
      "Baner Connectivity",
    ],
    nearbyAreas: ["Kothrud", "Pashan", "Baner", "Warje", "Karve Nagar", "Paud Road"],
    highlights: [
      {
        title: "Seamless Society Gate & Doorstep Pickups",
        body: "Whether you live in a high-rise tower along NDA Road or a quiet lane near Chandani Chowk, our trained riders complete OTP-verified pickups and returns right at your door.",
      },
      {
        title: "Ideal for Working Professionals & Families",
        body: "No laundry load with Andes on board — skip weekend washing and ironing. Get office formals, gym wear, kids' uniforms, and delicate sarees returned within 24 hours.",
      },
      {
        title: "RO-Water Wash & Andes Assured Care",
        body: "Hard water fades fabrics. Every Bavdhan order is washed separately in filtered RO water with eco-friendly chemicals and backed by Andes Assured 10x protection.",
      },
    ],
    services: [
      { name: "Wash & Fold", price: "₹59/kg", detail: "Separate RO-water wash & neat fold for everyday family and professional wear." },
      { name: "Wash & Iron", price: "₹89/kg", detail: "Washed, dried & steam-pressed ready to hang straight in your wardrobe." },
      { name: "Steam Ironing", price: "₹10/piece", detail: "Crisp, fabric-safe steam press for formal shirts, trousers & ethnic wear." },
      { name: "Dry Cleaning", price: "From ₹49", detail: "Expert stain removal and solvent-safe dry cleaning for blazers, suits & silk sarees." },
      { name: "Shoe & Sneaker Care", price: "From ₹199", detail: "Deep restoration for white sneakers, running shoes & premium leather footwear." },
      { name: "Curtains & Blankets", price: "From ₹35", detail: "Heavy drapes, quilts, duvets & bedsheets cleaned and returned fresh." },
    ],
    faqs: [
      {
        q: "Does Andes offer doorstep laundry pickup in Bavdhan and Chandani Chowk?",
        a: "Yes! We provide daily doorstep pickup and 24-hour delivery across Bavdhan (411021), NDA Road, LMD Chowk, Chandani Chowk, and nearby Pashan & Baner borders.",
      },
      {
        q: "What is the turnaround time for laundry in Bavdhan?",
        a: "Standard laundry and steam ironing orders in Bavdhan are returned within 24 hours. Same-day 4-hour Andes Instant is also available for eligible wash & press orders.",
      },
      {
        q: "Can I get blazers, silk sarees, and curtains dry cleaned in Bavdhan?",
        a: "Absolutely. Our Karvenagar dark store handles specialist dry cleaning for blazers (₹249), sarees (₹149), suits, lehengas, winter wear, and household curtains with doorstep pickup.",
      },
      {
        q: "How do I book a pickup in Bavdhan?",
        a: "Book in 30 seconds on the Andes App (iOS & Android) or right here on andes.co.in. Minimum order is ₹149.",
      },
    ],
    relatedPaths: [
      "/laundry-in-kothrud",
      "/laundry-in-karve-nagar",
      "/dry-cleaning-in-pune",
      "/shoe-care-in-pune",
    ],
  },

  "/laundry-in-shivaji-nagar": {
    slug: "laundry-in-shivaji-nagar",
    path: "/laundry-in-shivaji-nagar",
    areaName: "Shivaji Nagar",
    pincode: "411005",
    eyebrow: "Shivaji Nagar, FC Road & Deccan · 411005 · Back in 24 Hours",
    title: "Laundry & Dry Cleaning in Shivaji Nagar, Pune — Back in 24 Hours | Andes",
    description:
      "Fast 24-hour doorstep laundry, dry cleaning, steam ironing & sneaker care in Shivaji Nagar, FC Road, JM Road, Model Colony, Deccan & Erandwane, Pune. Min order ₹149.",
    h1: "Laundry & Dry Cleaning in Shivaji Nagar, Pune",
    h1Accent: "Fresh clothes across Central Pune in 24 hours.",
    heroSubtitle:
      "Serving Shivaji Nagar, FC Road, JM Road, Model Colony, Gokhale Nagar, SB Road, BMCC, Deccan Gymkhana, and Erandwane with 100% separate RO-water washing, crisp steam press, and specialist dry cleaning.",
    landmarks: [
      "Fergusson College (FC) Road",
      "Jangli Maharaj (JM) Road",
      "Model Colony",
      "Deccan Gymkhana",
      "Erandwane & Law College Road",
      "Senapati Bapat (SB) Road",
      "Gokhale Nagar",
      "BMCC & Shivajinagar Metro",
    ],
    nearbyAreas: ["Deccan Gymkhana", "Erandwane", "Kothrud", "Karve Nagar", "Pashan", "Baner"],
    highlights: [
      {
        title: "Central Pune Coverage Without Leaving Home",
        body: "Skip carrying heavy laundry bags through FC Road or JM Road traffic. Book a doorstep slot and hand over with your private 6-digit OTP.",
      },
      {
        title: "Tailored for Students, Corporates & Families",
        body: "From Fergusson & BMCC hostel wardrobes to SB Road office formals and Model Colony family loads — transparent rates starting at ₹59/kg and ₹10 steam press.",
      },
      {
        title: "24-Hour Delivery & 24×7 AI Support",
        body: "Your clothes come back clean, folded, or steam-pressed in 24 hours (or 4h Instant), backed by Shreya AI and our Pune care team.",
      },
    ],
    services: [
      { name: "Wash & Fold", price: "₹59/kg", detail: "Hygienic separate-drum wash & neat fold for daily wear, denim & hostel loads." },
      { name: "Wash & Iron", price: "₹89/kg", detail: "Complete wash and commercial steam ironing for crisp office & college outfits." },
      { name: "Steam Ironing", price: "₹10/piece", detail: "Wrinkle-free steam press without scorch marks or shine on dark fabrics." },
      { name: "Dry Cleaning", price: "From ₹49", detail: "Specialist care for corporate suits, blazers, silk sarees, kurtas & jackets." },
      { name: "Shoe & Sneaker Care", price: "From ₹199", detail: "Deep sneaker cleaning, sole brightening & odour removal with doorstep pickup." },
      { name: "Household Linens", price: "From ₹35", detail: "Bedsheets, pillow covers, blankets & curtains washed fresh in RO water." },
    ],
    faqs: [
      {
        q: "Does Andes serve FC Road, JM Road, Model Colony, and Deccan Gymkhana?",
        a: "Yes! Our Shivaji Nagar & Central Pune route covers Shivaji Nagar (411005), FC Road, JM Road, Model Colony, Gokhale Nagar, SB Road, Deccan Gymkhana (411004), and Erandwane.",
      },
      {
        q: "How fast will I get my clothes back in Shivaji Nagar?",
        a: "Standard doorstep laundry and steam press orders return within 24 hours. For urgent requirements, 4-hour Andes Instant is available.",
      },
      {
        q: "Is there a monthly plan for frequent laundry users in Shivaji Nagar?",
        a: "Yes — choose Andes Pass (₹49 New Year's Eve Special, regular ₹99 for 30 days) for free pickup & delivery above ₹149, or Plus (₹499) and Premium (₹999) monthly subscriptions.",
      },
      {
        q: "How do OTP handovers work for apartment or hostel pickups?",
        a: "Once a rider is assigned, a private 6-digit OTP appears in the Andes App, website My Orders, and WhatsApp so every pickup and delivery is securely verified.",
      },
    ],
    relatedPaths: [
      "/laundry-in-kothrud",
      "/laundry-in-karve-nagar",
      "/dry-cleaning-in-pune",
      "/shoe-care-in-pune",
    ],
  },

  "/laundry-in-nanded-city": {
    slug: "laundry-in-nanded-city",
    path: "/laundry-in-nanded-city",
    areaName: "Nanded City",
    pincode: "411041",
    eyebrow: "Nanded City & Sinhagad Road · 411041 / 411068 · Back in 24 Hours",
    title: "Laundry & Dry Cleaning in Nanded City, Pune — Back in 24 Hours | Andes",
    description:
      "Doorstep laundry, wash & fold, steam ironing, dry cleaning & shoe care in Nanded City, Sinhagad Road & Dhayari, Pune (411041 / 411068). Separate RO wash, back in 24 hours, min order ₹149.",
    h1: "Laundry & Dry Cleaning in Nanded City, Pune",
    h1Accent: "Township doorstep pickup, back in 24 hours.",
    heroSubtitle:
      "Serving every Nanded City tower — Sargam, Lalit, Pancham, Asavari, Bageshree, Mangal Bhairav, Destination Centre — plus Sinhagad Road, Dhayari, and Nanded Phata directly from our nearby Karvenagar dark store.",
    landmarks: [
      "Nanded City Township (411068)",
      "Sargam & Lalit Towers",
      "Pancham, Asavari & Bageshree",
      "Destination Centre",
      "Sinhagad Road",
      "Dhayari & Nanded Phata",
      "Sun City & Anand Nagar",
      "Manik Baug & Hingne Khurd",
    ],
    nearbyAreas: ["Sinhagad Road", "Dhayari", "Karve Nagar", "Warje", "Kothrud", "Bavdhan"],
    highlights: [
      {
        title: "Dedicated Nanded City & Sinhagad Road Route",
        body: "Regular daily pickup slots across Nanded City societies and Sinhagad Road apartments, powered by our nearby Hingne Budrukh, Karvenagar dark store.",
      },
      {
        title: "Built for Township Families & Busy Weekdays",
        body: "No laundry load with Andes on board — hand over weekly wash-and-fold, school uniforms, festive sarees, curtains, and sneakers from ₹149 minimum order.",
      },
      {
        title: "100% Separate Wash & Eco-Friendly Chemicals",
        body: "Every family's laundry is washed and dried separately in RO water with fabric-safe, eco-friendly detergents and returned neatly packed within 24 hours.",
      },
    ],
    services: [
      { name: "Wash & Fold", price: "₹59/kg", detail: "Separate RO-water wash & crisp fold — perfect for weekly family loads." },
      { name: "Wash & Iron", price: "₹89/kg", detail: "Washed & steam-pressed ready for office, school, and everyday wear." },
      { name: "Steam Ironing", price: "₹10/piece", detail: "Commercial steam press for wrinkle-free shirts, kurtis, trousers & sarees." },
      { name: "Dry Cleaning", price: "From ₹49", detail: "Blazers, silk sarees, wedding wear, suits & winter jackets handled with care." },
      { name: "Shoe & Sneaker Cleaning", price: "From ₹199", detail: "Deep cleaning & stain removal for sports shoes, white sneakers & formal footwear." },
      { name: "Blankets & Curtains", price: "From ₹35", detail: "Bedsheets, quilts, heavy curtains & sofa covers cleaned hygienically." },
    ],
    faqs: [
      {
        q: "Does Andes pick up inside Nanded City township societies?",
        a: "Yes! We provide doorstep pickup and 24-hour delivery across Nanded City (411068 / 411041) including Sargam, Lalit, Pancham, Asavari, Bageshree, Mangal Bhairav, Destination Centre, and nearby Sinhagad Road & Dhayari.",
      },
      {
        q: "How fast is laundry delivery in Nanded City?",
        a: "Standard doorstep laundry and steam ironing orders in Nanded City are returned within 24 hours. 4-hour Andes Instant is also available for urgent wash & press needs.",
      },
      {
        q: "What is the minimum order value for Nanded City?",
        a: "Minimum order value is ₹149. Activate Andes Pass (₹49 New Year's Eve Special, regular ₹99/30 days) for free pickup & delivery on all orders above ₹149 and priority slots.",
      },
      {
        q: "Do you clean heavy curtains and blankets for Nanded City apartments?",
        a: "Yes — we clean single/double bedsheets (from ₹35), blankets and quilts (from ₹80), and light/heavy door & window curtains (from ₹149) with doorstep pickup and return.",
      },
    ],
    relatedPaths: [
      "/laundry-in-karve-nagar",
      "/laundry-in-kothrud",
      "/dry-cleaning-in-pune",
      "/shoe-care-in-pune",
    ],
  },

  "/dry-cleaning-in-pune": {
    slug: "dry-cleaning-in-pune",
    path: "/dry-cleaning-in-pune",
    areaName: "Pune",
    pincode: "411052",
    eyebrow: "Specialist Dry Cleaning · Kothrud, Karve Nagar & 10 km Pune Radius",
    title: "Dry Cleaning in Pune — Doorstep Pickup in Kothrud & Karve Nagar | Andes",
    description:
      "Premium doorstep dry cleaning in Pune for silk sarees (₹149), blazers (₹249), suits, ethnic & winter wear. Serving Kothrud, Karve Nagar, Bavdhan, Shivaji Nagar & Nanded City. Min order ₹149.",
    h1: "Dry Cleaning in Pune",
    h1Accent: "Doorstep pickup in Kothrud, Karve Nagar & nearby Pune.",
    heroSubtitle:
      "Solvent-safe stain removal, fabric-specific care, and commercial steam finishing for silk sarees, wedding lehengas, office blazers, woollen coats, and heavy curtains — processed in-house at our Karvenagar dark store and backed by Andes Assured 10x protection.",
    landmarks: [
      "Kothrud & Paud Road",
      "Karve Nagar & Hingne Budrukh",
      "Bavdhan & Chandani Chowk",
      "Shivaji Nagar, FC & JM Road",
      "Nanded City & Sinhagad Road",
      "Erandwane & Deccan Gymkhana",
      "Warje & Pashan",
      "Baner & Dhayari",
    ],
    nearbyAreas: ["Kothrud", "Karve Nagar", "Bavdhan", "Shivaji Nagar", "Nanded City", "Warje"],
    highlights: [
      {
        title: "Solvent-Safe Care for Delicates & Silks",
        body: "Zero harsh bleach or aggressive scrubbing. Every saree, blazer, zari border, and designer kurta is pre-inspected, spot-treated, and finished with temperature-controlled steam.",
      },
      {
        title: "In-House Processing at Our Karvenagar Hub",
        body: "Your treasured garments are tagged at your doorstep with OTP verification and processed at our Pune dark store (Hingne Budrukh, Karvenagar 411052) under 5-point quality inspection.",
      },
      {
        title: "Andes Assured 10x Garment Protection",
        body: "Every dry-cleaning order includes up to 10x garment damage cover, free 24-hour re-wash guarantee, and eco-friendly chemicals.",
      },
    ],
    services: [
      { name: "Shirts & Tops Dry Clean", price: "From ₹49", detail: "Crisp collars, cuffs & colour-safe stain treatment for formal & party wear." },
      { name: "Saree Dry Cleaning", price: "From ₹149", detail: "Gentle care for Paithani, Kanjeevaram, silk, organza & embroidered sarees." },
      { name: "Blazer & Suit Dry Clean", price: "₹249", detail: "Structured shoulder pressing and odour/stain removal for corporate & wedding suits." },
      { name: "Ethnic & Wedding Wear", price: "From ₹199", detail: "Lehengas, sherwanis, anarkalis & heavy dupattas cleaned and packed safely." },
      { name: "Winter Jackets & Coats", price: "From ₹199", detail: "Puffers, woollen overcoats, hoodies & suede/leather jacket care." },
      { name: "Blankets & Curtains", price: "Blankets ₹80 · Curtains ₹149", detail: "Deep dust & allergen removal for heavy drapes, quilts & comforters." },
    ],
    faqs: [
      {
        q: "How much does dry cleaning cost in Pune with Andes?",
        a: "Dry cleaning starts at ₹49 for everyday garments, ₹149 for sarees, and ₹249 for blazers. Minimum order value is ₹149, with free pickup & delivery above ₹149 for Andes Pass holders.",
      },
      {
        q: "Which Pune areas do you offer doorstep dry cleaning pickup in?",
        a: "We offer doorstep dry cleaning pickup across Kothrud, Karve Nagar, Hingne Budrukh, Bavdhan, Shivaji Nagar, Nanded City, Warje, Paud Road, Erandwane, Deccan Gymkhana, Sinhagad Road, Pashan, Baner, and Dhayari.",
      },
      {
        q: "Is it safe to dry clean silk sarees, Paithanis, and embroidered lehengas with Andes?",
        a: "Yes. Every delicate garment undergoes fabric inspection, gentle solvent-safe spot treatment, and temperature-controlled steam finishing, backed by Andes Assured up to 10x protection.",
      },
      {
        q: "How quickly are dry-cleaned clothes returned in Pune?",
        a: "Standard doorstep turnaround is 24 hours for most dry-cleaning items, with extra care time communicated upfront for heavy bridal or multi-layer couture pieces.",
      },
    ],
    relatedPaths: [
      "/laundry-in-kothrud",
      "/laundry-in-karve-nagar",
      "/laundry-in-bavdhan",
      "/shoe-care-in-pune",
    ],
  },

  "/shoe-care-in-pune": {
    slug: "shoe-care-in-pune",
    path: "/shoe-care-in-pune",
    areaName: "Pune",
    pincode: "411052",
    eyebrow: "Shoe & Sneaker Spa · Kothrud, Karve Nagar & Pune",
    title: "Shoe & Sneaker Cleaning in Pune — Doorstep Pickup | Andes",
    description:
      "Professional doorstep shoe & sneaker cleaning in Pune. Restore white sneakers, sports shoes, suede & leather across Kothrud, Karve Nagar, Bavdhan, Shivaji Nagar & Nanded City. No laundry load with Andes on board.",
    h1: "Shoe & Sneaker Cleaning in Pune",
    h1Accent: "Doorstep pickup & deep restoration across Pune.",
    heroSubtitle:
      "Mud, monsoon splashes, yellowed midsoles, or gym odour — we bring your favourite white sneakers, running shoes, suede loafers, and formal leather pairs back to life with doorstep pickup across Kothrud, Karve Nagar, and nearby Pune.",
    landmarks: [
      "Kothrud & MIT College Belt",
      "Karve Nagar & Cummins College",
      "Shivaji Nagar, FC & JM Road",
      "Bavdhan & Chandani Chowk",
      "Nanded City & Sinhagad Road",
      "Deccan Gymkhana & Erandwane",
      "Warje & Paud Road",
      "Pashan & Baner",
    ],
    nearbyAreas: ["Kothrud", "Karve Nagar", "Shivaji Nagar", "Bavdhan", "Nanded City", "Deccan Gymkhana"],
    highlights: [
      {
        title: "Material-Specific Hand Cleaning",
        body: "Mesh, knit, canvas, suede, nubuck, and leather each get dedicated pH-balanced, eco-friendly cleaning solutions — never tossed blindly into harsh washing machines.",
      },
      {
        title: "Sole Brightening & Deep Deodorising",
        body: "We scrub out ground-in Pune road dust from midsoles, laces, and insoles, then sanitise and air-dry in controlled conditions to protect glue and shoe shape.",
      },
      {
        title: "Doorstep Pickup & OTP Delivery",
        body: "Schedule shoe care alongside your regular laundry or as a standalone pickup from Kothrud, Karve Nagar, Bavdhan, Shivaji Nagar, Nanded City, and nearby 10 km Pune areas.",
      },
    ],
    services: [
      { name: "White Sneaker Deep Clean", price: "From ₹199", detail: "Upper, tongue, laces, insole & midsole brightening for everyday white kicks." },
      { name: "Sports & Running Shoes", price: "From ₹199", detail: "Sweat, mud & odour removal safe for knit mesh and cushioned soles." },
      { name: "Sandals & Crocs Care", price: "From ₹299", detail: "Dry-brush nap restoration and gentle stain lift without water damage." },
      { name: "Loafers & Sneakers", price: "From ₹249", detail: "Deep clean, conditioning & rich polish for office and occasion leather pairs." },
      { name: "Canvas & Casual Loafers", price: "From ₹199", detail: "Colour-safe hand cleaning to remove scuffs and grime." },
      { name: "Combo with Doorstep Laundry", price: "From ₹149 min", detail: "Add your shoes to any regular 24-hour Pune laundry pickup in one tap." },
    ],
    faqs: [
      {
        q: "Do you offer doorstep pickup for sneaker and shoe cleaning in Kothrud and Karve Nagar?",
        a: "Yes! We pick up and deliver shoes right at your doorstep across Kothrud, Karve Nagar, Hingne Budrukh, Bavdhan, Shivaji Nagar, Nanded City, Warje, Erandwane, Deccan, and nearby Pune.",
      },
      {
        q: "Will machine washing ruin my white sneakers or suede shoes?",
        a: "We never blindly machine-wash delicate sneakers or suede. Andes uses material-specific hand cleaning, eco-friendly solutions, and controlled drying so shoe glue, knit mesh, and suede texture stay intact.",
      },
      {
        q: "Can I book shoe cleaning together with my regular laundry order?",
        a: "Yes! Add shoe care alongside Wash & Fold, Wash & Iron, or Dry Cleaning in the Andes App or on andes.co.in in a single doorstep pickup.",
      },
      {
        q: "How do I book shoe cleaning in Pune?",
        a: "Download the Andes App (Google Play & App Store) or click Book Pickup on andes.co.in, pick your Pune slot, and hand over your pairs with your 6-digit OTP.",
      },
    ],
    relatedPaths: [
      "/laundry-in-kothrud",
      "/laundry-in-karve-nagar",
      "/laundry-in-shivaji-nagar",
      "/dry-cleaning-in-pune",
    ],
  },
};

export function buildLocalPageJsonLd(page) {
  const pageUrl = `${CANONICAL_ORIGIN}${page.path}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationSchema(),
      buildLocalBusinessSchema({
        url: pageUrl,
        description: page.description,
      }),
      {
        "@type": "Service",
        "@id": `${pageUrl}#service`,
        name: page.h1,
        serviceType: page.path.includes("shoe")
          ? "Shoe & Sneaker Cleaning"
          : page.path.includes("dry-cleaning")
          ? "Dry Cleaning"
          : "Doorstep Laundry & Dry Cleaning",
        provider: { "@id": `${CANONICAL_ORIGIN}/#localbusiness` },
        areaServed: {
          "@type": "Place",
          name: page.areaName === "Pune" ? "Pune, Maharashtra" : `${page.areaName}, Pune, Maharashtra`,
        },
        description: page.description,
      },
      buildBreadcrumbSchema([
        { name: "Home", url: `${CANONICAL_ORIGIN}/` },
        { name: "Services", url: `${CANONICAL_ORIGIN}/services` },
        { name: page.h1, url: pageUrl },
      ]),
      buildFaqSchema(page.faqs),
    ],
  };
}

export const HOME_FAQS = [
  {
    q: "Are my clothes washed separately from other orders?",
    a: "Yes. Every order is tagged at pickup and washed in its own dedicated RO-water drum with eco-friendly chemicals so garments are never mixed.",
  },
  {
    q: "What is the turnaround time for Andes laundry in Pune?",
    a: "Standard doorstep pickups across Kothrud, Karve Nagar, Bavdhan, Shivaji Nagar, Nanded City & nearby Pune are returned within 24 hours. Need clothes the same day? Choose 4-hour Andes Instant.",
  },
  {
    q: "What is the minimum order value and how does Andes Pass work?",
    a: "Minimum order value is ₹149. Andes Pass (₹49 New Year's Eve Special, regular ₹99 for 30 days) gives you free pickup & delivery on orders above ₹149, priority slots, separate wash, free steam ironing upgrade, and 120-min issue resolution.",
  },
  {
    q: "How do pickup and delivery OTP handovers work?",
    a: "Once a rider is assigned, a private 6-digit OTP appears inside My Orders on both andes.co.in and the Andes mobile app, as well as on WhatsApp. Share it with your rider at the door.",
  },
  {
    q: "Which Pune areas does Andes serve?",
    a: "Operating from our Karvenagar (411052) dark store, Andes serves Kothrud, Karve Nagar, Hingne Budrukh, Shivaji Nagar, Bavdhan, Nanded City, Warje, Paud Road, Erandwane, Deccan Gymkhana, Sinhagad Road, Pashan, Baner, and Dhayari.",
  },
];

// Core public routes metadata for build-time prerendering & server OG consistency
export const CORE_PUBLIC_ROUTES = [
  {
    path: "/",
    title: "Andes Laundry Pune — Laundry, Dry Cleaning & Shoe Care in Kothrud & Karve Nagar",
    description:
      "No laundry load with Andes on board. Doorstep laundry, steam ironing, dry cleaning & shoe care in Kothrud, Karve Nagar, Bavdhan, Shivaji Nagar, Nanded City & Pune. Back in 24 hours, separate RO wash, min order ₹149.",
    ogImage: `${CANONICAL_ORIGIN}/og-image.jpg`,
    ogImageAlt: "Andes Laundry — No laundry load with Andes on board | Pune Doorstep Laundry, Dry Cleaning & Shoe Care",
    themeColor: "#0A6FD8",
    h1: "No laundry load with Andes on board — Doorstep Laundry, Dry Cleaning & Shoe Care in Pune",
    intro:
      "Back in 24 hours across Kothrud, Karve Nagar, Hingne Budrukh, Bavdhan, Shivaji Nagar, Nanded City, Warje, Paud Road, Erandwane, Deccan Gymkhana, Sinhagad Road, Pashan, Baner & Dhayari. Separate RO-water drums, eco-friendly chemicals, Wash & Fold ₹59/kg, Wash & Iron ₹89/kg, Steam Press ₹10/pc, Dry Cleaning from ₹49, Shoe Care from ₹199. Minimum order ₹149.",
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        buildOrganizationSchema(),
        buildLocalBusinessSchema(),
        buildSoftwareAppSchema(),
        {
          "@type": "WebSite",
          "@id": `${CANONICAL_ORIGIN}/#website`,
          url: `${CANONICAL_ORIGIN}/`,
          name: BRAND_NAME,
          description: BRAND_TAGLINE,
          publisher: { "@id": `${CANONICAL_ORIGIN}/#organization` },
        },
        buildFaqSchema(HOME_FAQS),
      ],
    },
  },
  {
    path: "/services",
    title: "Laundry, Dry Cleaning & Shoe Care Rates in Pune (Kothrud & Karve Nagar) | Andes",
    description:
      "No laundry load with Andes on board. Live Pune rates for doorstep Wash & Fold (₹59/kg), Wash & Iron (₹89/kg), Steam Iron (₹10/pc), Dry Cleaning (₹49+) & Shoe Care. Back in 24h across Kothrud, Karve Nagar & Pune.",
    ogImage: `${CANONICAL_ORIGIN}/og/services.jpg?v=1`,
    ogImageAlt: "Andes Laundry Pune services and live pricing",
    themeColor: "#0A6FD8",
    h1: "Doorstep Laundry, Dry Cleaning & Shoe Care Pricing in Pune",
    intro:
      "Transparent per-kg and per-piece rates across Kothrud, Karve Nagar, Bavdhan, Shivaji Nagar, Nanded City & nearby Pune. 24-hour Standard or 4-hour Andes Instant turnaround. Minimum order ₹149.",
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        buildOrganizationSchema(),
        buildLocalBusinessSchema({ url: `${CANONICAL_ORIGIN}/services` }),
        buildBreadcrumbSchema([
          { name: "Home", url: `${CANONICAL_ORIGIN}/` },
          { name: "Services & Pricing", url: `${CANONICAL_ORIGIN}/services` },
        ]),
      ],
    },
  },
  {
    path: "/how-it-works",
    title: "How Andes Works — 24-Hour Doorstep Laundry in Pune | Andes Laundry",
    description:
      "No laundry load with Andes on board. Schedule a pickup slot in Kothrud, Karve Nagar or Pune, hand over with your 6-digit OTP, get 100% separate RO-water washing, and receive crisp laundry back in 24 hours.",
    ogImage: `${CANONICAL_ORIGIN}/og/how-it-works.jpg?v=1`,
    ogImageAlt: "How Andes 24-hour doorstep laundry works in Pune",
    themeColor: "#0A6FD8",
    h1: "How Andes 24-Hour Doorstep Laundry Works in Pune",
    intro:
      "4 simple steps from doorstep to crisp: schedule your Pune slot, hand over with a private 6-digit OTP, let our Karvenagar dark store wash separately in RO water, and receive neatly packed clothes back in 24 hours (or 4-hour Instant).",
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        buildOrganizationSchema(),
        buildBreadcrumbSchema([
          { name: "Home", url: `${CANONICAL_ORIGIN}/` },
          { name: "How It Works", url: `${CANONICAL_ORIGIN}/how-it-works` },
        ]),
      ],
    },
  },
  {
    path: "/andes-assured",
    title: "Andes Assured — 10× Garment Protection & Separate RO Wash in Pune | Andes",
    description:
      "Every Pune laundry, dry cleaning & shoe care order is backed by Andes Assured: up to 10× garment protection, free 24-hour re-wash guarantee, eco-friendly chemicals & 100% separate RO-water drums.",
    ogImage: `${CANONICAL_ORIGIN}/og/andes-assured.jpg?v=1`,
    ogImageAlt: "Andes Assured garment care and 10x protection guarantee",
    themeColor: "#10B981",
    h1: "Andes Assured — Our Pune Garment Care Guarantee",
    intro:
      "100% separate washing and drying in RO water, eco-friendly chemicals, 5-point garment inspection at our Karvenagar dark store, free 24-hour re-wash, and up to 10× damage protection.",
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        buildOrganizationSchema(),
        buildBreadcrumbSchema([
          { name: "Home", url: `${CANONICAL_ORIGIN}/` },
          { name: "Andes Assured", url: `${CANONICAL_ORIGIN}/andes-assured` },
        ]),
      ],
    },
  },
  {
    path: "/pass",
    title: "Andes Pass — VIP Laundry Perks in Pune for ₹49 | Andes Laundry",
    description:
      "Get Andes Pass for ₹49 with the New Year's Eve Special (regular ₹99) for 30 days: free pickup & delivery on orders above ₹149, priority slots, eco-friendly chemicals, separate wash, free steam ironing upgrade & 120-min issue resolution.",
    ogImage: `${CANONICAL_ORIGIN}/og/pass.jpg?v=2`,
    ogImageAlt: "Andes Pass — VIP laundry perks on every order in Pune",
    themeColor: "#C5B089",
    h1: "Andes Pass — Priority Pune Laundry Perks for ₹49",
    intro:
      "For students, working professionals, and families across Pune: free pickup & delivery on orders above ₹149, priority slots, separate washing & drying, eco-friendly chemicals, free steam ironing upgrade, dedicated 24×7 support, and 120-minute issue resolution.",
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        buildOrganizationSchema(),
        buildBreadcrumbSchema([
          { name: "Home", url: `${CANONICAL_ORIGIN}/` },
          { name: "Andes Pass", url: `${CANONICAL_ORIGIN}/pass` },
        ]),
      ],
    },
  },
  {
    path: "/about",
    title: "About Andes — Pune's 24-Hour Doorstep Laundry & Dry Cleaning Team",
    description:
      "No laundry load with Andes on board. Meet the Pune team running our Karvenagar dark store, doorstep logistics, garment care & engineering across Kothrud, Karve Nagar & Pune.",
    ogImage: `${CANONICAL_ORIGIN}/og/about-team.jpg?v=2`,
    ogImageAlt: "About Andes Laundry Pune team",
    themeColor: "#0A6FD8",
    h1: "About Andes — Built in Pune to Take Laundry Day Off Your Week",
    intro:
      "Operating from our Karvenagar, Pune 411052 dark store with our registered corporate office in Thane West, Andes delivers 24-hour doorstep laundry, dry cleaning & shoe care across Pune.",
    jsonLd: {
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
          name: "About Andes — Pune's 24-Hour Doorstep Laundry & Dry Cleaning Team",
          mainEntity: { "@id": `${CANONICAL_ORIGIN}/#organization` },
        },
        ...ABOUT_TEAM_DIRECTORY.map(buildTeamPersonSchema),
        buildLocalBusinessSchema({ url: `${CANONICAL_ORIGIN}/about` }),
        buildBreadcrumbSchema([
          { name: "Home", url: `${CANONICAL_ORIGIN}/` },
          { name: "About Us", url: `${CANONICAL_ORIGIN}/about` },
        ]),
      ],
    },
  },
  {
    path: "/contact",
    title: "Contact Andes Pune — Karvenagar Dark Store & 24/7 Shreya AI | Andes Laundry",
    description:
      "Visit or contact Andes Laundry Pune (Karvenagar 411052 dark store). Call 24/7 Shreya AI on +91 86260 76578, WhatsApp our Pune team (8 AM – 10 PM), or email care@andes.co.in.",
    ogImage: `${CANONICAL_ORIGIN}/og/contact.jpg?v=1`,
    ogImageAlt: "Contact Andes Laundry Pune and 24/7 Shreya AI support",
    themeColor: "#0A6FD8",
    h1: "Contact Andes Laundry Pune & 24/7 Shreya AI Support",
    intro:
      "Pune Dark Store: 7/1/A/28, Dnydeep Colony, Wanawari, Hingne Budrukh, Karvenagar, Pune 411052. Registered Office: Lodha Supremus, Tower II, B-603, Wagle Industrial Estate, Thane West 400604. Call +91 86260 76578 or email care@andes.co.in.",
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        buildOrganizationSchema(),
        buildLocalBusinessSchema({ url: `${CANONICAL_ORIGIN}/contact` }),
        buildBreadcrumbSchema([
          { name: "Home", url: `${CANONICAL_ORIGIN}/` },
          { name: "Contact Us", url: `${CANONICAL_ORIGIN}/contact` },
        ]),
      ],
    },
  },
  {
    path: "/download",
    title: "Download the Andes App (Android & iOS) — Pune 24-Hour Laundry App | Andes",
    description:
      "No laundry load with Andes on board. Download the Andes App on Google Play & App Store to book 24-hour doorstep laundry, dry cleaning & shoe care in Kothrud, Karve Nagar & Pune.",
    ogImage: `${CANONICAL_ORIGIN}/og/download.jpg?v=1`,
    ogImageAlt: "Download the Andes Laundry mobile app for iOS and Android",
    themeColor: "#0A6FD8",
    h1: "Get the Andes App — Pune's 24-Hour Laundry & Shoe Care App",
    intro:
      "Book 24-hour Standard or 4-hour Instant pickups in Kothrud, Karve Nagar, Bavdhan, Shivaji Nagar, Nanded City & Pune, track riders live, view OTPs, and manage Andes Pass & subscriptions.",
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        buildOrganizationSchema(),
        buildSoftwareAppSchema(),
        buildBreadcrumbSchema([
          { name: "Home", url: `${CANONICAL_ORIGIN}/` },
          { name: "Download App", url: `${CANONICAL_ORIGIN}/download` },
        ]),
      ],
    },
  },
  {
    path: "/other",
    title: "Terms & Conditions | Andes Laundry Pune",
    description:
      "Read the Terms & Conditions for ANDES Services Private Limited doorstep laundry, dry cleaning, and shoe care services in Pune.",
    ogImage: `${CANONICAL_ORIGIN}/og/andes-assured.jpg?v=1`,
    ogImageAlt: "Andes Laundry Terms and Conditions",
    themeColor: "#081B33",
    h1: "Terms & Conditions — ANDES Services Private Limited",
    intro:
      "Service terms, garment care policies, and delivery timelines for Andes Laundry in Pune.",
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        buildOrganizationSchema(),
        buildBreadcrumbSchema([
          { name: "Home", url: `${CANONICAL_ORIGIN}/` },
          { name: "Terms & Conditions", url: `${CANONICAL_ORIGIN}/other` },
        ]),
      ],
    },
  },
  {
    path: "/privacypolicy",
    title: "Privacy Policy | Andes Laundry Pune",
    description:
      "Read the Privacy Policy for ANDES Services Private Limited — how we collect, use, and protect your personal and order information.",
    ogImage: `${CANONICAL_ORIGIN}/og/andes-assured.jpg?v=1`,
    ogImageAlt: "Andes Laundry Privacy Policy",
    themeColor: "#081B33",
    h1: "Privacy Policy — ANDES Services Private Limited",
    intro:
      "How ANDES Services Private Limited handles customer privacy, mobile app data, and order security.",
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        buildOrganizationSchema(),
        buildBreadcrumbSchema([
          { name: "Home", url: `${CANONICAL_ORIGIN}/` },
          { name: "Privacy Policy", url: `${CANONICAL_ORIGIN}/privacypolicy` },
        ]),
      ],
    },
  },
];

// Auth, checkout & app routes that must output noindex, nofollow
export const NOINDEX_ROUTES = [
  { path: "/login", title: "Sign In | Andes Laundry" },
  { path: "/signup", title: "Create Account | Andes Laundry" },
  { path: "/order", title: "Book Pickup | Andes Laundry" },
  { path: "/order-confirmation", title: "Order Confirmed | Andes Laundry" },
  { path: "/dashboard", title: "My Dashboard | Andes Laundry" },
  { path: "/team", title: "Team Order Summary | Andes Laundry" },
  { path: "/cococalculator", title: "Revenue Calculator | Andes Laundry" },
];
