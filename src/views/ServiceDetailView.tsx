import {ArrowLeft, ExternalLink, Plus} from 'lucide-react';
import {AccountCard} from '../components/AccountCard';
import {InfoGuide} from '../components/InfoGuide';
import {STRINGS, t} from '../constants/i18n';
import {SERVICES} from '../constants/services';
import {AiAccount, LanguageMode, ServiceId} from '../types/account';
import {formatAccountCount} from '../utils/storage';

interface ServiceDetailViewProps {
  serviceId: ServiceId;
  accounts: AiAccount[];
  activeAccountId: string | null;
  language: LanguageMode;
  onBack: () => void;
  onAddAccount: (service: ServiceId) => void;
  onSwitchAccount: (account: AiAccount) => void;
  onOpenAccount: (account: AiAccount) => void;
  onCopyAccount: (account: AiAccount) => void;
  onEditAccount: (account: AiAccount) => void;
  onDeleteAccount: (account: AiAccount) => void;
}

export function ServiceDetailView({
  serviceId,
  accounts,
  activeAccountId,
  language,
  onBack,
  onAddAccount,
  onSwitchAccount,
  onOpenAccount,
  onCopyAccount,
  onEditAccount,
  onDeleteAccount,
}: ServiceDetailViewProps) {
  const svc = SERVICES[serviceId];
  const serviceAccounts = accounts
    .filter((a) => a.service === serviceId)
    .sort((a, b) => {
      if (a.id === activeAccountId) return -1;
      if (b.id === activeAccountId) return 1;
      const aTime = new Date(a.lastOpenedAt ?? a.createdAt).getTime();
      const bTime = new Date(b.lastOpenedAt ?? b.createdAt).getTime();
      return bTime - aTime;
    });

  return (
    <div className="px-4 pt-4 pb-36 space-y-4 animate-view">
      {/* Top navigation row */}
      <header className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-2 -ml-2 rounded-[14px] text-slate-200 hover:text-white hover:bg-white/[0.06] inline-flex items-center gap-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>{language === 'both' ? STRINGS.back.bn : t(language, STRINGS.back.bn, STRINGS.back.en)}</span>
        </button>

        <button
          type="button"
          onClick={() => onAddAccount(serviceId)}
          className="min-h-[42px] px-3.5 rounded-[14px] bg-gradient-to-r from-violet-500 to-cyan-500 hover:from-violet-400 hover:to-cyan-400 text-xs font-semibold text-white inline-flex items-center gap-1.5 whitespace-nowrap active:scale-[0.97] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          <Plus className="w-4 h-4" />
          <span>{language === 'both' ? STRINGS.add.bn : t(language, STRINGS.add.bn, STRINGS.add.en)}</span>
        </button>
      </header>

      {/* Service hero banner */}
      <section className="relative overflow-hidden rounded-[22px] p-5 glass-surface">
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${svc.cardGlow}`}
        />
        <div className="relative flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <span
              className={`w-13 h-13 rounded-[16px] bg-gradient-to-br ${svc.avatarBg} text-white font-display font-bold text-2xl flex items-center justify-center shrink-0 shadow-lg shadow-black/35`}
            >
              {svc.letter}
            </span>
            <div className="min-w-0">
              <h1 className="text-xl font-display font-bold text-white leading-tight truncate">
                {svc.name}
                {language !== 'en' && (
                  <span className="ml-2 text-sm font-medium text-slate-300">{svc.bnName}</span>
                )}
              </h1>
              <p className="mt-0.5 text-xs text-slate-300 tabular-nums">
                {formatAccountCount(serviceAccounts.length, language)}
              </p>
              <a
                href={svc.defaultUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1 text-[11px] text-cyan-300 hover:underline truncate"
              >
                <span>{svc.defaultUrl.replace(/^https?:\/\//, '')}</span>
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Account cards */}
      {serviceAccounts.length > 0 ? (
        <section className="space-y-3" aria-label={`${svc.name} accounts`}>
          {serviceAccounts.map((acc) => (
            <AccountCard
              key={acc.id}
              account={acc}
              isActive={acc.id === activeAccountId}
              language={language}
              onSwitch={onSwitchAccount}
              onOpen={onOpenAccount}
              onCopy={onCopyAccount}
              onEdit={onEditAccount}
              onDelete={onDeleteAccount}
            />
          ))}
        </section>
      ) : (
        <section className="rounded-[20px] glass-surface p-7 text-center space-y-3">
          <div
            className={`mx-auto w-12 h-12 rounded-[16px] bg-gradient-to-br ${svc.avatarBg} opacity-80 flex items-center justify-center text-white font-display font-bold text-xl`}
          >
            {svc.letter}
          </div>
          <div>
            <h2 className="text-base font-display font-semibold text-white">
              {t(language, STRINGS.emptyServiceTitle.bn, STRINGS.emptyServiceTitle.en)}
            </h2>
            <p className="mt-1 text-xs text-slate-400 leading-relaxed max-w-[290px] mx-auto">
              {t(language, STRINGS.emptyServiceHint.bn, STRINGS.emptyServiceHint.en)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onAddAccount(serviceId)}
            className="mt-1 min-h-[44px] px-5 rounded-[14px] bg-gradient-to-r from-violet-500 to-cyan-500 hover:from-violet-400 hover:to-cyan-400 text-xs font-semibold text-white inline-flex items-center gap-1.5 active:scale-[0.97] transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>{t(language, STRINGS.addAccount.bn, STRINGS.addAccount.en)}</span>
          </button>
        </section>
      )}

      <InfoGuide language={language} />
    </div>
  );
}
