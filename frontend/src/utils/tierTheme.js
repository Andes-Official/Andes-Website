/**
 * Visual material system for every Andes membership rank.
 * Hierarchy: Starter (01) -> Student (EDU) -> Plus (02) -> Premium (03) -> Employee Benefit (Atelier).
 * Intentional restraint: tactile paper/linen/slate/obsidian surfaces, hairline borders,
 * serif/sans typography — no neon glows, blur blobs, or grid gimmicks.
 */

export function resolveTierKey(planOrSub) {
  if (!planOrSub) return 'starter';
  if (
    planOrSub.unlimited === true ||
    planOrSub.employeeBenefit === true ||
    String(planOrSub.tier || '').toLowerCase() === 'employee' ||
    String(planOrSub.planId || planOrSub.id || '') === 'soc_employee_benefit' ||
    String(planOrSub.planId || planOrSub.id || '').startsWith('emp_')
  ) {
    return 'employee';
  }
  const tier = String(planOrSub.tier || '').trim().toLowerCase();
  const id = String(planOrSub.planId || planOrSub.id || '').toLowerCase();
  const label = String(planOrSub.label || '').toLowerCase();

  if (planOrSub.isStudent || tier === 'student' || id.startsWith('stu_') || label.includes('student')) {
    return 'student';
  }
  if (tier === 'premium' || label.includes('premium')) return 'premium';
  if (tier === 'plus' || label.includes('plus')) return 'plus';
  if (tier === 'starter' || label.includes('starter')) return 'starter';

  // Fallback by price/allowance if an older plan has no explicit tier field
  const price = Number(planOrSub.price || planOrSub.amount || 0);
  if (price >= 900) return 'premium';
  if (price >= 550) return 'plus';
  return 'starter';
}

export const TIER_THEMES = {
  starter: {
    key: 'starter',
    rank: 1,
    code: 'TIER 01 · STARTER',
    shortName: 'Starter',
    tagline: 'Light, everyday care',
    isDark: false,
    surface: 'bg-[#FDFCFA] border-[#D8E1EC] text-[#081B33]',
    accentSpine: 'bg-[#0A6FD8]',
    innerRule: 'border-[#E6E2D8]',
    eyebrow: 'text-[#0A6FD8]',
    serifAccent: 'text-[#3F556E]',
    muted: 'text-[#526071]',
    valueColor: 'text-[#081B33]',
    meterTrack: 'bg-[#E9EFF6]',
    meterFill: 'bg-[#0A6FD8]',
    pill: 'bg-[#EEF5FC] text-[#084A94] border-[#C9DDF3]',
    badge: 'bg-[#FDFCFA] text-[#081B33] border-[#CBD8E8]',
    badgeDot: 'bg-[#0A6FD8]',
    ctaPrimary: 'bg-[#081B33] hover:bg-[#0A6FD8] text-[#FDFCFA]',
    ctaSecondary: 'bg-white hover:bg-[#F7F5F0] text-[#081B33] border-[#D8E1EC]',
    cardTag: 'bg-[#EEF5FC] text-[#084A94] border-[#C9DDF3]',
    checkoutSurface: 'bg-[#F6FAFE] border-[#C9DDF3] text-[#081B33]',
    checkoutValue: 'text-[#084A94]',
    sidebarCard: 'bg-[#FDFCFA] border-[#D8E1EC] text-[#081B33]',
  },
  student: {
    key: 'student',
    rank: 2,
    code: 'EDU · CAMPUS PASS',
    shortName: 'Student',
    tagline: 'Verified campus care',
    isDark: false,
    surface: 'bg-[#FAF9F6] border-[#C9D3E3] text-[#0C1D3A]',
    accentSpine: 'bg-[#1D3E73]',
    innerRule: 'border-[#DFDDD5]',
    eyebrow: 'text-[#1D3E73]',
    serifAccent: 'text-[#385485]',
    muted: 'text-[#4E5E76]',
    valueColor: 'text-[#0C1D3A]',
    meterTrack: 'bg-[#E5EBF4]',
    meterFill: 'bg-[#1D3E73]',
    pill: 'bg-[#EDF2FA] text-[#1D3E73] border-[#C5D3EA]',
    badge: 'bg-[#EDF2FA] text-[#16315C] border-[#BFCFE8]',
    badgeDot: 'bg-[#1D3E73]',
    ctaPrimary: 'bg-[#1D3E73] hover:bg-[#132B52] text-[#FDFCFA]',
    ctaSecondary: 'bg-white hover:bg-[#F3F5FA] text-[#16315C] border-[#C9D3E3]',
    cardTag: 'bg-[#EDF2FA] text-[#1D3E73] border-[#C5D3EA]',
    checkoutSurface: 'bg-[#F4F7FC] border-[#C5D3EA] text-[#0C1D3A]',
    checkoutValue: 'text-[#1D3E73]',
    sidebarCard: 'bg-[#FAF9F6] border-[#C9D3E3] text-[#0C1D3A]',
  },
  plus: {
    key: 'plus',
    rank: 3,
    code: 'TIER 02 · PLUS',
    shortName: 'Plus',
    tagline: 'Built for busy weeks',
    isDark: true,
    surface: 'bg-[#0C253D] border-[#214566] text-[#F8FAFC]',
    accentSpine: 'bg-[#7CC4FF]',
    innerRule: 'border-white/10',
    eyebrow: 'text-[#89C8FF]',
    serifAccent: 'text-[#B8DCFA]',
    muted: 'text-[#B3C5D7]',
    valueColor: 'text-white',
    meterTrack: 'bg-white/15',
    meterFill: 'bg-[#7CC4FF]',
    pill: 'bg-white/10 text-[#CBE5FF] border-white/15',
    badge: 'bg-[#0C253D] text-[#E6F3FF] border-[#2C557A]',
    badgeDot: 'bg-[#7CC4FF]',
    ctaPrimary: 'bg-[#F7F5F0] hover:bg-white text-[#081B33]',
    ctaSecondary: 'bg-white/10 hover:bg-white/15 text-white border-white/20',
    cardTag: 'bg-[#0C253D] text-[#CFE8FF] border-[#254B6E]',
    checkoutSurface: 'bg-[#0C253D] border-[#214566] text-white',
    checkoutValue: 'text-[#89C8FF]',
    sidebarCard: 'bg-[#0C253D] border-[#214566] text-white',
  },
  premium: {
    key: 'premium',
    rank: 4,
    code: 'TIER 03 · PREMIUM',
    shortName: 'Premium',
    tagline: 'Priority care & 20% off',
    isDark: true,
    surface: 'bg-[#0A1324] border-[#C7A664]/40 text-[#FAF8F3]',
    accentSpine: 'bg-[#C7A664]',
    innerRule: 'border-[#C7A664]/20',
    eyebrow: 'text-[#D6B87A]',
    serifAccent: 'text-[#E3CCA0]',
    muted: 'text-[#AEB8C8]',
    valueColor: 'text-[#FAF8F3]',
    meterTrack: 'bg-white/10',
    meterFill: 'bg-[#C7A664]',
    pill: 'bg-[#C7A664]/15 text-[#E6CFA0] border-[#C7A664]/35',
    badge: 'bg-[#0A1324] text-[#E6CFA0] border-[#C7A664]/45',
    badgeDot: 'bg-[#C7A664]',
    ctaPrimary: 'bg-[#E8D5AE] hover:bg-[#F3E5C5] text-[#0A1324]',
    ctaSecondary: 'bg-white/5 hover:bg-white/10 text-[#FAF8F3] border-[#C7A664]/30',
    cardTag: 'bg-[#0A1324] text-[#E6CFA0] border-[#C7A664]/45',
    checkoutSurface: 'bg-[#0A1324] border-[#C7A664]/40 text-[#FAF8F3]',
    checkoutValue: 'text-[#E3CCA0]',
    sidebarCard: 'bg-[#0A1324] border-[#C7A664]/40 text-[#FAF8F3]',
  },
  employee: {
    key: 'employee',
    rank: 5,
    code: 'ATELIER · TEAM ALL-ACCESS',
    shortName: 'Team All-Access',
    tagline: 'Complimentary, unlimited.',
    isDark: true,
    surface: 'bg-[#0D0F13] border-[#D6BE8A]/40 text-[#F7F5F0]',
    accentSpine: 'bg-[#D6BE8A]',
    innerRule: 'border-white/10',
    eyebrow: 'text-[#D6BE8A]',
    serifAccent: 'text-[#E7D4AA]',
    muted: 'text-[#A6AAB4]',
    valueColor: 'text-[#F7F5F0]',
    meterTrack: 'bg-white/10',
    meterFill: 'bg-[#D6BE8A]',
    pill: 'bg-[#D6BE8A]/15 text-[#E7D4AA] border-[#D6BE8A]/35',
    badge: 'bg-[#0D0F13] text-[#E7D4AA] border-[#D6BE8A]/45',
    badgeDot: 'bg-[#D6BE8A]',
    ctaPrimary: 'bg-[#F7F5F0] hover:bg-white text-[#0D0F13]',
    ctaSecondary: 'bg-transparent hover:bg-white/10 text-[#F7F5F0] border-white/20',
    cardTag: 'bg-[#0D0F13] text-[#E7D4AA] border-[#D6BE8A]/40',
    checkoutSurface: 'bg-[#0D0F13] border-[#D6BE8A]/35 text-[#F7F5F0]',
    checkoutValue: 'text-[#E7D4AA]',
    sidebarCard: 'bg-[#0D0F13] border-[#D6BE8A]/35 text-[#F7F5F0]',
  },
};

export function getTierTheme(planOrSub) {
  return TIER_THEMES[resolveTierKey(planOrSub)] || TIER_THEMES.starter;
}
