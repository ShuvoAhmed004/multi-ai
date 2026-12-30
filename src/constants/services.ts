import {AiAccount, ServiceConfig, ServiceId} from '../types/account';

export const SERVICE_ORDER: ServiceId[] = ['muse', 'claude', 'chatgpt', 'gemini'];

export const SERVICES: Record<ServiceId, ServiceConfig> = {
  muse: {
    id: 'muse',
    name: 'Muse',
    bnName: 'মিউজ',
    letter: 'M',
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

const now = Date.now();
const min = 60 * 1000;
const hr = 60 * min;

export const createDemoAccounts = (): AiAccount[] => [
  {
    id: 'demo-muse-ahmed',
    service: 'muse',
    name: 'Ahmed Main',
    emailLabel: 'ahmed.main@example.com',
    note: 'Demo — Creative videos & main projects',
    createdAt: new Date(now - 5 * 24 * hr).toISOString(),
    lastOpenedAt: new Date(now - 18 * min).toISOString(),
    isDemo: true,
  },
  {
    id: 'demo-claude-work',
    service: 'claude',
    name: 'Work',
    emailLabel: 'work@company.example',
    note: 'Demo — Coding reviews & long drafts',
    createdAt: new Date(now - 4 * 24 * hr).toISOString(),
    lastOpenedAt: new Date(now - 2 * hr).toISOString(),
    isDemo: true,
  },
  {
    id: 'demo-chatgpt-personal',
    service: 'chatgpt',
    name: 'Personal',
    emailLabel: 'personal@example.com',
    note: 'Demo — Daily writing & quick questions',
    createdAt: new Date(now - 3 * 24 * hr).toISOString(),
    lastOpenedAt: new Date(now - 6 * hr).toISOString(),
    isDemo: true,
  },
  {
    id: 'demo-gemini-study',
    service: 'gemini',
    name: 'Study',
    emailLabel: 'study@university.edu',
    note: 'Demo — Lecture notes & exam prep',
    createdAt: new Date(now - 2 * 24 * hr).toISOString(),
    lastOpenedAt: new Date(now - 26 * hr).toISOString(),
    isDemo: true,
  },
];
