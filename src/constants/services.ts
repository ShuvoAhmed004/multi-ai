import {ServiceConfig, ServiceId} from '../types/account';

import {LOGO_CHATGPT, LOGO_CLAUDE, LOGO_GEMINI, LOGO_MULTIAI, LOGO_MUSE} from '../assets/logos';
export const MULTIAI_LOGO = LOGO_MULTIAI;

export const SERVICE_ORDER: ServiceId[] = ['muse', 'claude', 'chatgpt', 'gemini'];

export const SERVICES: Record<ServiceId, ServiceConfig> = {
  muse: {
    id: 'muse',
    name: 'Muse',
    bnName: 'মিউজ',
    letter: 'M',
    logo: LOGO_MUSE,
    defaultUrl: 'https://muse.ai',
    accentHex: '#A78BFA',
    accentSoft: 'bg-violet-500/15 text-violet-300',
    accentBorder: 'border-violet-400/30',
    avatarBg: 'from-violet-500 to-fuchsia-500',
    cardGlow: 'from-violet-500/18 via-violet-500/5 to-transparent',
    taglineEn: 'Video & creative AI workspace',
    taglineBn: 'ভিডিও ও ক্রিয়েটিভ AI ওয়ার্কস্পেস',
  },
  claude: {
    id: 'claude',
    name: 'Claude',
    bnName: 'ক্লড',
    letter: 'C',
    logo: LOGO_CLAUDE,
    defaultUrl: 'https://claude.ai',
    accentHex: '#F09070',
    accentSoft: 'bg-orange-500/15 text-orange-300',
    accentBorder: 'border-orange-400/30',
    avatarBg: 'from-amber-500 to-orange-600',
    cardGlow: 'from-orange-500/16 via-amber-500/5 to-transparent',
    taglineEn: 'Long-context writing & coding',
    taglineBn: 'লেখালেখি ও কোডিং অ্যাসিস্ট্যান্ট',
  },
  chatgpt: {
    id: 'chatgpt',
    name: 'ChatGPT',
    bnName: 'চ্যাটজিপিটি',
    letter: 'G',
    logo: LOGO_CHATGPT,
    defaultUrl: 'https://chatgpt.com',
    accentHex: '#34D399',
    accentSoft: 'bg-emerald-500/15 text-emerald-300',
    accentBorder: 'border-emerald-400/30',
    avatarBg: 'from-emerald-500 to-teal-600',
    cardGlow: 'from-emerald-500/16 via-teal-500/5 to-transparent',
    taglineEn: 'Everyday chat & problem solving',
    taglineBn: 'দৈনন্দিন চ্যাট ও সমস্যা সমাধান',
  },
  gemini: {
    id: 'gemini',
    name: 'Gemini',
    bnName: 'জেমিনি',
    letter: '✦',
    logo: LOGO_GEMINI,
    defaultUrl: 'https://gemini.google.com',
    accentHex: '#22D3EE',
    accentSoft: 'bg-cyan-500/15 text-cyan-300',
    accentBorder: 'border-cyan-400/30',
    avatarBg: 'from-cyan-400 to-blue-600',
    cardGlow: 'from-cyan-500/18 via-blue-500/6 to-transparent',
    taglineEn: 'Research, docs & multimodal AI',
    taglineBn: 'গবেষণা, ডকস ও মাল্টিমোডাল AI',
  },
};


// ---- Custom AI services (same as app "Add AI") ----
export const CUSTOM_SERVICES_KEY = 'multiai_custom_services_v1';
export interface CustomService { id: string; name: string; url: string; letter: string; }
const CUSTOM_COLORS = [
  'from-pink-500 to-rose-600','from-indigo-500 to-blue-600','from-teal-500 to-emerald-600',
  'from-amber-500 to-orange-600','from-fuchsia-500 to-purple-600','from-sky-500 to-cyan-600',
];
export function loadCustomServices(): CustomService[] {
  try {
    const raw = JSON.parse(localStorage.getItem(CUSTOM_SERVICES_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((c) => c && c.id && c.name && c.url) : [];
  } catch { return []; }
}
export function registerCustomService(c: CustomService): void {
  if (SERVICES[c.id]) return;
  const color = CUSTOM_COLORS[SERVICE_ORDER.length % CUSTOM_COLORS.length];
  SERVICES[c.id] = {
    id: c.id, name: c.name, bnName: c.name, letter: c.letter || c.name.slice(0, 1).toUpperCase(),
    defaultUrl: c.url, accentHex: '#A78BFA', accentSoft: 'bg-violet-500/15 text-violet-300',
    accentBorder: 'border-violet-400/30', avatarBg: color,
    cardGlow: 'from-violet-500/16 via-violet-500/5 to-transparent',
    taglineEn: 'Custom AI service', taglineBn: 'কাস্টম AI সার্ভিস',
  };
  SERVICE_ORDER.push(c.id);
}
export function saveCustomService(c: CustomService): void {
  const list = loadCustomServices().filter((x) => x.id !== c.id);
  list.push(c);
  try { localStorage.setItem(CUSTOM_SERVICES_KEY, JSON.stringify(list)); } catch {}
  registerCustomService(c);
}
// Register saved custom services at startup so cards/accounts resolve.
loadCustomServices().forEach(registerCustomService);
