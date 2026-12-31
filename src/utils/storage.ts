import {SERVICES} from '../constants/services';
import {AiAccount, ExportPayload, LanguageMode, ServiceId} from '../types/account';

export const STORAGE_KEYS = {
  accounts: 'amar_ai_accounts_v1',
  activeId: 'amar_ai_active_account_v1',
  lang: 'amar_ai_language_v1',
} as const;

export function isValidServiceId(value: unknown): value is ServiceId {
  return typeof value === 'string' && value.trim().length > 0;
}

// Old seeded demo/test accounts must never come back.
export function isDemoAccount(a: {id?: unknown; isDemo?: unknown; emailLabel?: unknown}): boolean {
  if (a.isDemo) return true;
  if (typeof a.id === 'string' && a.id.startsWith('demo-')) return true;
  if (typeof a.emailLabel === 'string' && /@(example\.|company\.example|university\.edu)/i.test(a.emailLabel)) return true;
  return false;
}

export function sanitizeUrl(raw?: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    // Allow users to omit https:// when typing a domain like muse.ai/custom
    if (!trimmed.includes(' ') && /^[a-z0-9.-]+\.[a-z]{2,}/i.test(trimmed)) {
      try {
        const withScheme = new URL(`https://${trimmed}`);
        if (withScheme.protocol === 'https:') {
          return withScheme.toString();
        }
      } catch {
        return undefined;
      }
    }
    return undefined;
  }
}

export function getAccountLaunchUrl(account: AiAccount): string {
  return sanitizeUrl(account.customUrl) ?? SERVICES[account.service]?.defaultUrl ?? 'https://muse.ai';
}

export function loadAccounts(): AiAccount[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.accounts);
    if (raw === null) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .filter((item) => !isDemoAccount(item))
      .filter((item) => isValidServiceId(item.service) && typeof item.name === 'string' && item.name.trim().length > 0)
      .map((item) => ({
        id: typeof item.id === 'string' && item.id.trim() ? item.id : crypto.randomUUID(),
        service: (({muse:'muse',claude:'claude',chatgpt:'chatgpt',gemini:'gemini'} as Record<string,string>)[String(item.service).toLowerCase()] || item.service) as ServiceId,
        name: String(item.name).trim(),
        emailLabel: typeof item.emailLabel === 'string' && item.emailLabel.trim() ? item.emailLabel.trim() : undefined,
        note: typeof item.note === 'string' && item.note.trim() ? item.note.trim() : undefined,
        customUrl: sanitizeUrl(typeof item.customUrl === 'string' ? item.customUrl : undefined),
        createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
        lastOpenedAt: typeof item.lastOpenedAt === 'string' ? item.lastOpenedAt : undefined,
        isDemo: false,
      }));
  } catch {
    return null;
  }
}

export function saveAccounts(accounts: AiAccount[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.accounts, JSON.stringify(accounts));
  } catch {
    // Storage quota exceeded or blocked
  }
}

export function loadActiveId(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEYS.activeId);
  } catch {
    return null;
  }
}

export function saveActiveId(id: string | null): void {
  try {
    if (id) {
      localStorage.setItem(STORAGE_KEYS.activeId, id);
    } else {
      localStorage.removeItem(STORAGE_KEYS.activeId);
    }
  } catch {
    // Ignore storage failures
  }
}

export function loadLanguageMode(): LanguageMode {
  try {
    const val = localStorage.getItem(STORAGE_KEYS.lang);
    if (val === 'bn' || val === 'en' || val === 'both') return val;
  } catch {
    // Ignore
  }
  return 'both';
}

export function saveLanguageMode(mode: LanguageMode): void {
  try {
    localStorage.setItem(STORAGE_KEYS.lang, mode);
  } catch {
    // Ignore
  }
}

export function buildExportPayload(accounts: AiAccount[]): ExportPayload {
  return {
    app: 'Multi AI',
    version: 1,
    exportedAt: new Date().toISOString(),
    note: 'Labels and launch URLs only. No passwords or API keys are stored.',
    accounts: accounts.map((a) => ({
      id: a.id,
      service: a.service,
      name: a.name,
      emailLabel: a.emailLabel,
      note: a.note,
      customUrl: sanitizeUrl(a.customUrl),
      createdAt: a.createdAt,
      lastOpenedAt: a.lastOpenedAt,
      isDemo: a.isDemo,
    })),
  };
}

export function parseImportedAccounts(rawJson: string): {accounts: AiAccount[]; error?: string} {
  try {
    const parsed = JSON.parse(rawJson);
    const list: unknown = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === 'object' && Array.isArray((parsed as {accounts?: unknown}).accounts)
        ? (parsed as {accounts: unknown[]}).accounts
        : null;

    if (!list || !Array.isArray(list)) {
      return {accounts: [], error: 'Invalid JSON structure. Expected a Multi AI export file.'};
    }

    const sanitized: AiAccount[] = [];
    for (const item of list) {
      if (!item || typeof item !== 'object') continue;
      const rec = item as Record<string, unknown>;
      if (isDemoAccount(rec as any)) continue;
      if (!isValidServiceId(rec.service) || typeof rec.name !== 'string' || !rec.name.trim()) continue;
      sanitized.push({
        id: typeof rec.id === 'string' && rec.id.trim() ? rec.id : `imp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        service: rec.service,
        name: rec.name.trim().slice(0, 80),
        emailLabel: typeof rec.emailLabel === 'string' && rec.emailLabel.trim() ? rec.emailLabel.trim().slice(0, 120) : undefined,
        note: typeof rec.note === 'string' && rec.note.trim() ? rec.note.trim().slice(0, 240) : undefined,
        customUrl: sanitizeUrl(typeof rec.customUrl === 'string' ? rec.customUrl : undefined),
        createdAt: typeof rec.createdAt === 'string' ? rec.createdAt : new Date().toISOString(),
        lastOpenedAt: typeof rec.lastOpenedAt === 'string' ? rec.lastOpenedAt : undefined,
        isDemo: false,
      });
    }

    if (sanitized.length === 0) {
      return {accounts: [], error: 'No valid account entries found in that file.'};
    }
    return {accounts: sanitized};
  } catch {
    return {accounts: [], error: 'Could not read JSON file.'};
  }
}

export function formatRelativeTime(iso: string | undefined, mode: LanguageMode): string {
  if (!iso) {
    if (mode === 'bn') return 'কখনো খোলা হয়নি';
    if (mode === 'en') return 'Never opened';
    return 'কখনো খোলা হয়নি / Never';
  }
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return mode === 'bn' ? 'অজানা' : 'Unknown';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) {
    if (mode === 'bn') return 'এইমাত্র';
    if (mode === 'en') return 'Just now';
    return 'এইমাত্র / Just now';
  }
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) {
    if (mode === 'bn') return `${diffMin} মি. আগে`;
    if (mode === 'en') return `${diffMin}m ago`;
    return `${diffMin} মি. / ${diffMin}m ago`;
  }
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) {
    if (mode === 'bn') return `${diffHr} ঘ. আগে`;
    if (mode === 'en') return `${diffHr}h ago`;
    return `${diffHr} ঘ. / ${diffHr}h ago`;
  }
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) {
    if (mode === 'bn') return `${diffDay} দিন আগে`;
    if (mode === 'en') return `${diffDay}d ago`;
    return `${diffDay} দিন / ${diffDay}d ago`;
  }
  const dateStr = new Date(ts).toLocaleDateString('en-US', {month: 'short', day: 'numeric'});
  return dateStr;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'A';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function formatAccountCount(count: number, mode: LanguageMode): string {
  if (mode === 'bn') return `${count}টি অ্যাকাউন্ট`;
  if (mode === 'en') return `${count} ${count === 1 ? 'account' : 'accounts'}`;
  return `${count}টি / ${count} ${count === 1 ? 'account' : 'accounts'}`;
}
