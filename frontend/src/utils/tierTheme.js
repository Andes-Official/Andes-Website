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
    activeRing: 'ring-2 ring-[#0A6FD8]/35',
    ctaPrimary: 'bg-[#081B33] hover:bg-[#0A6FD8] text-[#FDFCFA]',
    ctaSecondary: 'bg-white hover:bg-[#F7F5F0] text-[#081B33] border-[#D8E1EC]',
    cardTag: 'bg-[#EEF5FC] text-[#084A94] border-[#C9DDF3]',
    checkoutSurface: 'bg-[#F6FAFE] border-[#C9DDF3] text-[#081B33]',
    checkoutValue: 'text-[#084A94]',
    checkoutRule: 'border-[#D4E3F4]',
    checkoutMuted: 'text-[#526071]',
    sidebarCard: 'bg-[#FDFCFA] border-[#D8E1EC] text-[#081B33]',
    softSurface: 'bg-[#FDFCFA] border-[#D8E1EC] text-[#081B33]',
    softAccentSpine: 'bg-[#0A6FD8]',
    softEyebrow: 'text-[#0A6FD8]',
    softMuted: 'text-[#526071]',
    softValue: 'text-[#081B33]',
    softRule: 'border-[#E6E2D8]',
    softCtaSecondary: 'bg-white hover:bg-[#F7F5F0] text-[#081B33] border-[#D8E1EC]',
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
    activeRing: 'ring-2 ring-[#1D3E73]/35',
    ctaPrimary: 'bg-[#1D3E73] hover:bg-[#132B52] text-[#FDFCFA]',
    ctaSecondary: 'bg-white hover:bg-[#F3F5FA] text-[#16315C] border-[#C9D3E3]',
    cardTag: 'bg-[#EDF2FA] text-[#1D3E73] border-[#C5D3EA]',
    checkoutSurface: 'bg-[#F4F7FC] border-[#C5D3EA] text-[#0C1D3A]',
    checkoutValue: 'text-[#1D3E73]',
    checkoutRule: 'border-[#D2DCEF]',
    checkoutMuted: 'text-[#4E5E76]',
    sidebarCard: 'bg-[#FAF9F6] border-[#C9D3E3] text-[#0C1D3A]',
    softSurface: 'bg-[#FAF9F6] border-[#C9D3E3] text-[#0C1D3A]',
    softAccentSpine: 'bg-[#1D3E73]',
    softEyebrow: 'text-[#1D3E73]',
    softMuted: 'text-[#4E5E76]',
    softValue: 'text-[#0C1D3A]',
    softRule: 'border-[#DFDDD5]',
    softCtaSecondary: 'bg-white hover:bg-[#F3F5FA] text-[#16315C] border-[#C9D3E3]',
  },
  plus: {
    key: 'plus',
    rank: 3,
    code: 'TIER 02 · PLUS',
    shortName: 'Plus',
    tagline: 'Built for busy weeks',
    isDark: false,
    surface: 'bg-[#F0F6FC] border-[#B8D2EE] text-[#081B33]',
    accentSpine: 'bg-[#0A5EC2]',
    innerRule: 'border-[#D4E3F4]',
    eyebrow: 'text-[#0A5EC2]',
    serifAccent: 'text-[#28558A]',
    muted: 'text-[#4B6078]',
    valueColor: 'text-[#081B33]',
    meterTrack: 'bg-[#DAE8F7]',
    meterFill: 'bg-[#0A5EC2]',
    pill: 'bg-[#E1EEF9] text-[#08458A] border-[#B8D2EE]',
    badge: 'bg-[#EEF5FD] text-[#0A3D7A] border-[#BDD6F2]',
    badgeDot: 'bg-[#0A6FD8]',
    activeRing: 'ring-2 ring-[#0A5EC2]/40',
    ctaPrimary: 'bg-[#0B2545] hover:bg-[#0A6FD8] text-white',
    ctaSecondary: 'bg-white hover:bg-[#F7FAFE] text-[#081B33] border-[#BDD6F2]',
    cardTag: 'bg-[#EEF5FD] text-[#08458A] border-[#C1D8F2]',
    checkoutSurface: 'bg-[#F0F6FC] border-[#C1D8F2] text-[#081B33]',
    checkoutValue: 'text-[#08458A]',
    checkoutRule: 'border-[#D4E3F4]',
    checkoutMuted: 'text-[#4B6078]',
    sidebarCard: 'bg-[#F2F7FD] border-[#C1D8F2] text-[#081B33]',
    softSurface: 'bg-[#F2F7FD] border-[#C1D8F2] text-[#081B33]',
    softAccentSpine: 'bg-[#0A5EC2]',
    softEyebrow: 'text-[#0A5EC2]',
    softMuted: 'text-[#4B6078]',
    softValue: 'text-[#081B33]',
    softRule: 'border-[#D4E3F4]',
    softCtaSecondary: 'bg-white hover:bg-[#F7FAFE] text-[#081B33] border-[#BDD6F2]',
  },
  premium: {
    key: 'premium',
    rank: 4,
    code: 'TIER 03 · PREMIUM',
    shortName: 'Premium',
    tagline: 'Priority care & 20% off',
    isDark: true,
    surface: 'bg-[#14253D] border-[#C5B089]/25 text-[#F8FAFC]',
    accentSpine: 'bg-[#C2AC84]/80',
    innerRule: 'border-white/10',
    eyebrow: 'text-[#CFBA92]',
    serifAccent: 'text-[#CBD5E1]',
    muted: 'text-[#9FB1C7]',
    valueColor: 'text-[#F8FAFC]',
    meterTrack: 'bg-white/10',
    meterFill: 'bg-[#C9B38A]/85',
    pill: 'bg-white/10 text-[#E2D2B2] border-white/15',
    badge: 'bg-[#14253D] text-[#E8DAC0] border-[#C5B089]/35',
    badgeDot: 'bg-[#BFA575]',
    activeRing: 'ring-2 ring-[#C5B089]/55',
    ctaPrimary: 'bg-[#F7F5F0] hover:bg-white text-[#102038]',
    ctaSecondary: 'bg-white/5 hover:bg-white/10 text-[#F8FAFC] border-white/20',
    cardTag: 'bg-[#FAF6ED] text-[#5C4A24] border-[#E0D2B4]',
    checkoutSurface: 'bg-[#FAF7F0] border-[#DFD2B5] text-[#14253D]',
    checkoutValue: 'text-[#84682E]',
    checkoutRule: 'border-[#E6DBC2]',
    checkoutMuted: 'text-[#526071]',
    sidebarCard: 'bg-[#FDFBF6] border-[#DFD2B5] text-[#14253D]',
    softSurface: 'bg-[#FDFBF6] border-[#DFD2B5] text-[#14253D]',
    softAccentSpine: 'bg-[#B89B63]',
    softEyebrow: 'text-[#876B32]',
    softMuted: 'text-[#526071]',
    softValue: 'text-[#14253D]',
    softRule: 'border-[#ECE4D1]',
    softCtaSecondary: 'bg-white hover:bg-[#FAF6ED] text-[#14253D] border-[#DFD2B5]',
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
    activeRing: 'ring-2 ring-[#D6BE8A]/55',
    ctaPrimary: 'bg-[#F7F5F0] hover:bg-white text-[#0D0F13]',
    ctaSecondary: 'bg-transparent hover:bg-white/10 text-[#F7F5F0] border-white/20',
    cardTag: 'bg-[#0D0F13] text-[#E7D4AA] border-[#D6BE8A]/40',
    checkoutSurface: 'bg-[#0D0F13] border-[#D6BE8A]/35 text-[#F7F5F0]',
    checkoutValue: 'text-[#E7D4AA]',
    checkoutRule: 'border-white/10',
    checkoutMuted: 'text-[#A6AAB4]',
    sidebarCard: 'bg-[#0D0F13] border-[#D6BE8A]/35 text-[#F7F5F0]',
    softSurface: 'bg-[#0D0F13] border-[#D6BE8A]/35 text-[#F7F5F0]',
    softAccentSpine: 'bg-[#D6BE8A]',
    softEyebrow: 'text-[#D6BE8A]',
    softMuted: 'text-[#A6AAB4]',
    softValue: 'text-[#F7F5F0]',
    softRule: 'border-white/10',
    softCtaSecondary: 'bg-transparent hover:bg-white/10 text-[#F7F5F0] border-white/20',
  },
};

export function getTierTheme(planOrSub) {
  return TIER_THEMES[resolveTierKey(planOrSub)] || TIER_THEMES.starter;
}
