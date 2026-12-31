import {ChevronRight, Copy, ExternalLink, Plus} from 'lucide-react';
import {InfoGuide} from '../components/InfoGuide';
import {STRINGS, t} from '../constants/i18n';
import {SERVICE_ORDER, SERVICES} from '../constants/services';
import {ServiceLogo} from '../components/ServiceLogo';
import {AiAccount, LanguageMode, ServiceId} from '../types/account';
import {formatAccountCount} from '../utils/storage';

interface ServicesTabViewProps {
  accounts: AiAccount[];
  language: LanguageMode;
  onOpenService: (service: ServiceId) => void;
  onAddAccount: (service: ServiceId) => void;
  onCopyUrl: (url: string, label: string) => void;
  onAddCustomService: () => void;
}

export function ServicesTabView({
  accounts,
  language,
  onOpenService,
  onAddAccount,
  onCopyUrl,
  onAddCustomService,
}: ServicesTabViewProps) {
  return (
    <div className="px-4 pt-5 pb-36 space-y-4 animate-view">
      <header>
        <h1 className="text-[22px] font-display font-bold text-white leading-tight">
          {t(language, STRINGS.servicesLabel.bn, STRINGS.servicesLabel.en)}
        </h1>
        <p className="mt-0.5 text-xs text-slate-400">
          Muse · Claude · ChatGPT · Gemini
        </p>
      </header>

      <div className="space-y-3">
        {SERVICE_ORDER.map((id) => {
          const svc = SERVICES[id];
          const count = accounts.filter((a) => a.service === id).length;
          return (
            <article key={id} className="relative overflow-hidden rounded-[20px] p-4 glass-surface">
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${svc.cardGlow} opacity-75`}
              />
              <div className="relative">
                <button
                  type="button"
                  onClick={() => onOpenService(id)}
                  className="w-full flex items-center justify-between gap-3 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-[12px]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <ServiceLogo svc={svc} className="w-12 h-12 rounded-[15px]" />
                    <div className="min-w-0">
                      <h2 className="text-base font-display font-semibold text-white truncate">
                        {svc.name}
                        {language !== 'en' && (
                          <span className="ml-1.5 text-xs font-medium text-slate-400">
                            {svc.bnName}
                          </span>
                        )}
                      </h2>
                      <p className="text-xs text-slate-300 tabular-nums">
                        {formatAccountCount(count, language)}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">
                        {language === 'bn' ? svc.taglineBn : svc.taglineEn}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-white group-hover:translate-x-0.5 transition-all shrink-0" />
                </button>

                <div className="mt-3.5 pt-3 border-t border-white/8 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenService(id)}
                    className="flex-1 min-h-[40px] px-3 rounded-[12px] bg-white/[0.08] hover:bg-white/[0.14] text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
                  >
                    <span>{t(language, STRINGS.myAccounts.bn, STRINGS.myAccounts.en)}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddAccount(id)}
                    aria-label={`${t(language, STRINGS.add.bn, STRINGS.add.en)} ${svc.name}`}
                    className="min-w-[40px] min-h-[40px] rounded-[12px] bg-white/[0.05] hover:bg-white/[0.11] border border-white/8 text-cyan-300 flex items-center justify-center transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onCopyUrl(svc.defaultUrl, svc.name)}
                    aria-label={`${t(language, STRINGS.copyLink.bn, STRINGS.copyLink.en)} ${svc.name}`}
                    className="min-w-[40px] min-h-[40px] rounded-[12px] bg-white/[0.05] hover:bg-white/[0.11] border border-white/8 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <a
                    href={svc.defaultUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${t(language, STRINGS.open.bn, STRINGS.open.en)} ${svc.name}`}
                    className="min-w-[40px] min-h-[40px] rounded-[12px] bg-white/[0.05] hover:bg-white/[0.11] border border-white/8 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <button type="button" onClick={onAddCustomService}
        className="w-full min-h-[52px] rounded-[16px] border border-dashed border-white/20 text-sm font-semibold text-cyan-300 hover:bg-white/[0.05] active:scale-[0.98] transition-all">
        ＋ Add AI / নতুন AI যোগ করো
      </button>
      <InfoGuide language={language} />
    </div>
  );
}
