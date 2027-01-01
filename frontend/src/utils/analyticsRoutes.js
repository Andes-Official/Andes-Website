import { ABOUT_TEAM_DIRECTORY, LOCAL_SEO_PAGES } from '../data/seoRoutes';

const TEAM_SLUG_MAP = new Map();
ABOUT_TEAM_DIRECTORY.forEach((m) => {
  TEAM_SLUG_MAP.set(m.slug, m);
});

const TEAM_ALIASES = {
  'aryan-gupta': 'aryan',
  aryangupta: 'aryan',
  ceo: 'aryan',
  'gaurav-bind': 'gaurav',
  gauravbind: 'gaurav',
  cto: 'gaurav',
  prathmesh: 'prathamesh',
  'prathamesh-birajdar': 'prathamesh',
  'prathmesh-birajdar': 'prathamesh',
  coo: 'prathamesh',
  'pranay-singh': 'pranay',
  pranaysingh: 'pranay',
  cfo: 'pranay',
  'tanishq-desale': 'tanishq',
  tanishqdesale: 'tanishq',
  cxo: 'tanishq',
  'satya-nayak': 'satya',
  'satya-siba-nayak': 'satya',
  chandan: 'saichandan',
  'saichandan-gorli': 'saichandan',
  'sai-chandan': 'saichandan',
};

function findTeamDirectoryEntry(rawSlug) {
  const clean = String(rawSlug || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!clean) return null;
  if (TEAM_SLUG_MAP.has(clean)) return TEAM_SLUG_MAP.get(clean);
  if (TEAM_ALIASES[clean]) return TEAM_SLUG_MAP.get(TEAM_ALIASES[clean]) || null;
  const compact = clean.replace(/-/g, '');
  if (TEAM_SLUG_MAP.has(compact)) return TEAM_SLUG_MAP.get(compact);
  if (TEAM_ALIASES[compact]) return TEAM_SLUG_MAP.get(TEAM_ALIASES[compact]) || null;
  for (const m of ABOUT_TEAM_DIRECTORY) {
    if (clean.startsWith(`${m.slug}-`)) return m;
  }
  return null;
}

const STATIC_ROUTES = {
  '/': { page_name: 'Home', page_category: 'marketing', page_group: 'landing', route_pattern: '/', track_scroll: true },
  '/services': { page_name: 'Services & Pricing', page_category: 'catalog', page_group: 'services', route_pattern: '/services', track_scroll: true },
  '/how-it-works': { page_name: 'How It Works', page_category: 'marketing', page_group: 'education', route_pattern: '/how-it-works', track_scroll: true },
  '/working': { page_name: 'How It Works', page_category: 'marketing', page_group: 'education', route_pattern: '/how-it-works', track_scroll: true },
  '/andes-assured': { page_name: 'Andes Assured', page_category: 'marketing', page_group: 'trust', route_pattern: '/andes-assured', track_scroll: true },
  '/pass': { page_name: 'Andes Pass', page_category: 'monetization', page_group: 'pass', route_pattern: '/pass', track_scroll: true },
  '/about': { page_name: 'About Us', page_category: 'brand', page_group: 'about', route_pattern: '/about', track_scroll: true },
  '/about/interns': { page_name: 'About Software Interns', page_category: 'brand', page_group: 'about', route_pattern: '/about/interns', track_scroll: true },
  '/about/rezonna': { page_name: 'About AI Partner (Rezonna)', page_category: 'brand', page_group: 'about', route_pattern: '/about/rezonna', track_scroll: true },
  '/contact': { page_name: 'Contact Us', page_category: 'support', page_group: 'contact', route_pattern: '/contact', track_scroll: true },
  '/download': { page_name: 'Download App', page_category: 'acquisition', page_group: 'download', route_pattern: '/download', track_scroll: true },
  '/other': { page_name: 'Terms & Conditions', page_category: 'legal', page_group: 'terms', route_pattern: '/other', track_scroll: true },
  '/privacypolicy': { page_name: 'Privacy Policy', page_category: 'legal', page_group: 'privacy', route_pattern: '/privacypolicy', track_scroll: true },
  '/cococalculator': { page_name: 'Laundry Calculator', page_category: 'tool', page_group: 'calculator', route_pattern: '/cococalculator', track_scroll: false },
  '/login': { page_name: 'Login', page_category: 'auth', page_group: 'login', route_pattern: '/login', track_scroll: false },
  '/signup': { page_name: 'Sign Up', page_category: 'auth', page_group: 'signup', route_pattern: '/signup', track_scroll: false },
  '/order': { page_name: 'Checkout', page_category: 'checkout', page_group: 'order_placement', route_pattern: '/order', track_scroll: false },
  '/order-confirmation': { page_name: 'Order Confirmation', page_category: 'checkout', page_group: 'order_confirmation', route_pattern: '/order-confirmation', track_scroll: false },
  '/dashboard': { page_name: 'Dashboard Overview', page_category: 'dashboard', page_group: 'overview', route_pattern: '/dashboard', track_scroll: false },
  '/dashboard/orders': { page_name: 'My Orders', page_category: 'dashboard', page_group: 'orders', route_pattern: '/dashboard/orders', track_scroll: false },
  '/dashboard/pass': { page_name: 'Dashboard Andes Pass', page_category: 'dashboard', page_group: 'pass', route_pattern: '/dashboard/pass', track_scroll: false },
  '/dashboard/subscriptions': { page_name: 'Subscriptions', page_category: 'dashboard', page_group: 'subscriptions', route_pattern: '/dashboard/subscriptions', track_scroll: false },
  '/dashboard/wallet': { page_name: 'Wallet', page_category: 'dashboard', page_group: 'wallet', route_pattern: '/dashboard/wallet', track_scroll: false },
  '/dashboard/offers': { page_name: 'Offers & Referrals', page_category: 'dashboard', page_group: 'offers', route_pattern: '/dashboard/offers', track_scroll: false },
  '/dashboard/hostel': { page_name: 'Hostel Orders', page_category: 'dashboard', page_group: 'hostel', route_pattern: '/dashboard/hostel', track_scroll: false },
  '/dashboard/complaints': { page_name: 'Complaints & Support', page_category: 'dashboard', page_group: 'complaints', route_pattern: '/dashboard/complaints', track_scroll: false },
  '/dashboard/profile': { page_name: 'Profile & Addresses', page_category: 'dashboard', page_group: 'profile', route_pattern: '/dashboard/profile', track_scroll: false },
  '/team/order-summary': { page_name: 'Team Order Summary', page_category: 'internal', page_group: 'team', route_pattern: '/team/order-summary', track_scroll: false },
  '/qr': { page_name: 'Smart QR Redirect', page_category: 'acquisition', page_group: 'qr', route_pattern: '/qr', track_scroll: false },
  '/go': { page_name: 'Smart QR Redirect', page_category: 'acquisition', page_group: 'qr', route_pattern: '/go', track_scroll: false },
};

export function resolveRouteAnalytics(pathname = '/', search = '') {
  const cleanPath = String(pathname || '/').replace(/\/+$/, '') || '/';
  const lower = cleanPath.toLowerCase();

  if (STATIC_ROUTES[lower]) {
    const base = { ...STATIC_ROUTES[lower], route_path: cleanPath };
    if (lower === '/about' && search) {
      const params = new URLSearchParams(search);
      const qPerson = params.get('person') || params.get('name');
      const member = findTeamDirectoryEntry(qPerson);
      if (member) {
        return {
          ...base,
          page_name: 'Team Member Profile',
          person_slug: member.slug,
          person_name: member.name,
          person_role: member.role,
          team_group: member.group,
        };
      }
    }
    return base;
  }

  if (LOCAL_SEO_PAGES[lower]) {
    const page = LOCAL_SEO_PAGES[lower];
    const serviceType = lower.includes('shoe')
      ? 'shoe_care'
      : lower.includes('dry-cleaning')
      ? 'dry_cleaning'
      : 'laundry_and_dry_cleaning';
    return {
      page_name: 'Local SEO Landing',
      page_category: 'local_seo',
      page_group: 'seo',
      route_pattern: page.path,
      route_path: cleanPath,
      seo_locality: page.areaName,
      seo_pincode: page.pincode,
      seo_service_type: serviceType,
      track_scroll: true,
    };
  }

  const internMatch = lower.match(/^\/about\/interns\/([^/]+)$/);
  if (internMatch) {
    const member = findTeamDirectoryEntry(internMatch[1]);
    return {
      page_name: member ? 'Team Member Profile' : 'About Software Interns',
      page_category: 'brand',
      page_group: 'about',
      route_pattern: '/about/interns/:personSlug',
      route_path: cleanPath,
      track_scroll: true,
      ...(member
        ? {
            person_slug: member.slug,
            person_name: member.name,
            person_role: member.role,
            team_group: member.group,
          }
        : {}),
    };
  }

  const aboutMatch = lower.match(/^\/about\/([^/]+)$/);
  if (aboutMatch) {
    const member = findTeamDirectoryEntry(aboutMatch[1]);
    return {
      page_name: member ? 'Team Member Profile' : 'About Us',
      page_category: 'brand',
      page_group: 'about',
      route_pattern: '/about/:personSlug',
      route_path: cleanPath,
      track_scroll: true,
      ...(member
        ? {
            person_slug: member.slug,
            person_name: member.name,
            person_role: member.role,
            team_group: member.group,
          }
        : {}),
    };
  }

  const qrMatch = cleanPath.match(/^\/qr\/([^/]+)$/i);
  if (qrMatch) {
    return {
      page_name: 'Smart QR Redirect',
      page_category: 'acquisition',
      page_group: 'qr',
      route_pattern: '/qr/:campaign',
      route_path: cleanPath,
      qr_campaign: decodeURIComponent(qrMatch[1]),
      track_scroll: false,
    };
  }

  return {
    page_name: 'Not Found',
    page_category: 'error',
    page_group: 'not_found',
    route_pattern: '*',
    route_path: cleanPath,
    track_scroll: false,
  };
}
