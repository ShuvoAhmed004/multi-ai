export type ServiceId = 'muse' | 'claude' | 'chatgpt' | 'gemini';

export type LanguageMode = 'both' | 'bn' | 'en';

export type NavTab = 'home' | 'services' | 'search' | 'settings';

export interface AiAccount {
  id: string;
  service: ServiceId;
  name: string;
  emailLabel?: string;
  note?: string;
  customUrl?: string;
  createdAt: string;
  lastOpenedAt?: string;
  isDemo?: boolean;
}

export interface ServiceConfig {
  id: ServiceId;
  name: string;
  bnName: string;
  letter: string;
  defaultUrl: string;
  accentHex: string;
  accentSoft: string;
  accentBorder: string;
  avatarBg: string;
  cardGlow: string;
  taglineEn: string;
  taglineBn: string;
}

export interface ExportPayload {
  app: 'Multi AI';
  version: number;
  exportedAt: string;
  note: string;
  accounts: AiAccount[];
}
