import {Check, ChevronRight, ExternalLink, Plus, Search, X} from 'lucide-react';
import {AccountCard} from '../components/AccountCard';
import {InfoGuide} from '../components/InfoGuide';
import {STRINGS, t} from '../constants/i18n';
import {MULTIAI_LOGO, SERVICE_ORDER, SERVICES} from '../constants/services';
import {ServiceLogo} from '../components/ServiceLogo';
import {AiAccount, LanguageMode, ServiceId} from '../types/account';
import {formatAccountCount} from '../utils/storage';
import {GoogleLoginCard} from '../components/GoogleLoginCard';
import type {GoogleUser} from '../utils/googleAuth';

interface HomeViewProps {
  accounts: AiAccount[];
  activeAccountId: string | null;
  searchQuery: string;
  language: LanguageMode;
  onSearchChange: (q: string) => void;
  onOpenService: (service: ServiceId) => void;
  onAddAccount: (service?: ServiceId) => void;
  onSwitchAccount: (account: AiAccount) => void;
  onOpenAccount: (account: AiAccount) => void;
  onCopyAccount: (account: AiAccount) => void;
  onEditAccount: (account: AiAccount) => void;
  onDeleteAccount: (account: AiAccount) => void;
  onAddCustomService: () => void;
  googleUser: GoogleUser | null;
  onToast: (m: string, tone?: 'success'|'error') => void;
}

export function HomeView({
  accounts,
  activeAccountId,
  searchQuery,
  language,
  onSearchChange,
  onOpenService,
  onAddAccount,
  onSwitchAccount,
  onOpenAccount,
  onCopyAccount,
  onEditAccount,
  onDeleteAccount,
  onAddCustomService,
  googleUser,
  onToast,
}: HomeViewProps) {
  const activeAccount = accounts.find((a) => a.id === activeAccountId) ?? accounts[0] ?? null;

  const recentAccounts = [...accounts].sort((a, b) => {
    const aTime = new Date(a.lastOpenedAt ?? a.createdAt).getTime();
    const bTime = new Date(b.lastOpenedAt ?? b.createdAt).getTime();
    return bTime - aTime;
  });

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredAccounts = normalizedQuery
    ? accounts.filter((acc) => {
        const svc = SERVICES[acc.service];
        return [
          acc.name,
          acc.emailLabel ?? '',
          acc.note ?? '',
          svc.name,
          svc.bnName,
        ]
          .join(' ')
          .toLowerCase()
          .includes(normalizedQuery);
      })
    : [];

  return (
    <div className="px-4 pt-5 pb-36 space-y-5 animate-view">
      {/* Header summary */}
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <img src={MULTIAI_LOGO} alt="Multi AI" className="w-9 h-9 rounded-[12px] object-cover shadow-lg shadow-violet-900/35 shrink-0" />
            <div className="min-w-0">
              <h1 className="text-[20px] leading-tight font-display font-bold tracking-tight text-white truncate">
                Multi AI
              </h1>
              <p className="text-xs text-slate-400 tabular-nums truncate">
                {t(language, STRINGS.totalAccounts.bn, STRINGS.totalAccounts.en)} ·{' '}
                <span className="text-cyan-300 font-semibold">
                  {formatAccountCount(accounts.length, language)}
                </span>
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onAddAccount()}
          className="min-h-[42px] px-3.5 rounded-[14px] bg-white/[0.08] hover:bg-white/[0.14] border border-white/10 text-xs font-semibold text-white inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 active:scale-[0.97] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          <Plus className="w-4 h-4 text-cyan-300" />
          <span>{language === 'both' ? STRINGS.add.bn : t(language, STRINGS.add.bn, STRINGS.add.en)}</span>
        </button>
      </header>

      <GoogleLoginCard user={googleUser} onToast={onToast} />

      {/* Active account spotlight */}
      {activeAccount && !normalizedQuery && (
        <section
          aria-label={t(language, STRINGS.active.bn, STRINGS.active.en)}
          className="relative overflow-hidden rounded-[20px] p-4 bg-gradient-to-br from-violet-500/20 via-[#121526]/95 to-cyan-500/18 border border-violet-400/25"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <ServiceLogo svc={SERVICES[activeAccount.service]} />
              <div className="min-w-0">
                <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-300">
                  <Check className="w-3.5 h-3.5" />
                  {t(language, STRINGS.active.bn, STRINGS.active.en)}
                  <span aria-hidden="true" className="text-slate-500 mx-0.5">·</span>
                  <span className="text-slate-200 font-medium">
                    {SERVICES[activeAccount.service].name}
                  </span>
                </p>
                <h2 className="text-base font-display font-semibold text-white truncate">
                  {activeAccount.name}
                </h2>
                {activeAccount.emailLabel && (
                  <p className="text-xs text-slate-300 truncate">{activeAccount.emailLabel}</p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenAccount(activeAccount)}
              className="min-h-[42px] px-3.5 rounded-[13px] bg-gradient-to-r from-violet-500 to-cyan-500 hover:from-violet-400 hover:to-cyan-400 text-xs font-semibold text-white inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 active:scale-[0.97] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              <span>{language === 'both' ? STRINGS.open.bn : t(language, STRINGS.open.bn, STRINGS.open.en)}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      )}

      {/* Search bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={t(language, STRINGS.searchPlaceholder.bn, STRINGS.searchPlaceholder.en)}
          aria-label={t(language, STRINGS.navSearch.bn, STRINGS.navSearch.en)}
          className="w-full h-12 pl-10 pr-10 rounded-[16px] glass-surface text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20 transition-all"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label={t(language, STRINGS.cancel.bn, STRINGS.cancel.en)}
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:text-white absolute right-1.5 top-1/2 -translate-y-1/2 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Live Search Results */}
      {normalizedQuery ? (
        <section className="space-y-3" aria-live="polite">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-display font-semibold text-white">
              {t(language, STRINGS.searchResults.bn, STRINGS.searchResults.en)}
            </h2>
            <span className="text-xs text-slate-400 tabular-nums">
              {formatAccountCount(filteredAccounts.length, language)}
            </span>
          </div>

          {filteredAccounts.length > 0 ? (
            <div className="space-y-3">
              {filteredAccounts.map((acc) => (
                <AccountCard
                  key={acc.id}
                  account={acc}
                  isActive={acc.id === activeAccount?.id}
                  showServiceName
                  language={language}
                  onSwitch={onSwitchAccount}
                  onOpen={onOpenAccount}
                  onCopy={onCopyAccount}
                  onEdit={onEditAccount}
                  onDelete={onDeleteAccount}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-[20px] glass-surface p-6 text-center">
              <p className="text-sm font-semibold text-slate-200">
                {t(language, STRINGS.noResults.bn, STRINGS.noResults.en)}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {t(language, STRINGS.noResultsHint.bn, STRINGS.noResultsHint.en)}
              </p>
            </div>
          )}
        </section>
      ) : (
        <>
          {accounts.length === 0 && (
            <section className="rounded-[20px] glass-surface p-5 text-center space-y-2">
              <img src={MULTIAI_LOGO} alt="Multi AI" className="mx-auto w-12 h-12 rounded-[14px] object-cover" />
              <p className="text-sm font-semibold text-white">কোনো account নাই / No accounts yet</p>
              <p className="text-xs text-slate-400 leading-relaxed">নিচে Muse, ChatGPT, Claude বা Gemini-তে click করে Add Account করো। এক service-এ অনেক account রাখা যাবে।</p>
            </section>
          )}
          {/* Quick Switch horizontal bar */}
          {recentAccounts.length > 0 && (
            <section aria-label={t(language, STRINGS.quickSwitch.bn, STRINGS.quickSwitch.en)} className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-display font-semibold text-white">
                  {t(language, STRINGS.quickSwitch.bn, STRINGS.quickSwitch.en)}
                </h2>
                <span className="text-[11px] text-slate-400">
                  {t(language, STRINGS.recentAccounts.bn, STRINGS.recentAccounts.en)}
                </span>
              </div>
              <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4">
                {recentAccounts.slice(0, 10).map((acc) => {
                  const svc = SERVICES[acc.service];
                  const isActive = acc.id === activeAccount?.id;
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => onSwitchAccount(acc)}
                      className={`shrink-0 flex items-center gap-2.5 min-h-[52px] pl-2.5 pr-3.5 rounded-[16px] border text-left transition-all duration-150 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                        isActive
                          ? 'bg-gradient-to-r from-violet-500/22 to-cyan-500/18 border-cyan-400/50 text-white'
                          : 'glass-surface text-slate-200 hover:border-white/15'
                      }`}
                    >
                      <ServiceLogo svc={svc} className="w-8 h-8 rounded-[10px]" />
                      <span className="min-w-0 max-w-[116px]">
                        <span className="block text-xs font-semibold truncate">{acc.name}</span>
                        <span className="block text-[10.5px] text-slate-400 truncate">
                          {svc.name}
                          {isActive ? ` · ${language === 'bn' ? STRINGS.active.bn : STRINGS.active.en}` : ''}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* 4 Service cards (2x2 grid) */}
          <section aria-label={t(language, STRINGS.servicesLabel.bn, STRINGS.servicesLabel.en)} className="space-y-2.5">
            <h2 className="text-sm font-display font-semibold text-white">
              {t(language, STRINGS.myAccounts.bn, STRINGS.myAccounts.en)}
            </h2>

            <div className="grid grid-cols-2 gap-3">
              {SERVICE_ORDER.map((id) => {
                const svc = SERVICES[id];
                const count = accounts.filter((a) => a.service === id).length;
                const hasActive = activeAccount?.service === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onOpenService(id)}
                    className={`group relative overflow-hidden rounded-[20px] p-4 text-left glass-surface transition-all duration-150 hover:border-white/18 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                      hasActive ? 'ring-1 ring-white/15' : ''
                    }`}
                  >
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${svc.cardGlow} opacity-80`}
                    />
                    <div className="relative flex items-start justify-between">
                      <ServiceLogo svc={svc} />
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-white group-hover:translate-x-0.5 transition-all mt-1" />
                    </div>

                    <div className="relative mt-4">
                      <h3 className="text-base font-display font-semibold text-white leading-tight">
                        {svc.name}
                      </h3>
                      <p className="mt-1 text-xs text-slate-300 tabular-nums">
                        {formatAccountCount(count, language)}
                      </p>
                      <p className="mt-1 text-[10.5px] text-slate-500 truncate">
                        {language === 'bn' ? svc.taglineBn : svc.taglineEn}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <button type="button" onClick={onAddCustomService}
            className="w-full min-h-[48px] rounded-[16px] border border-dashed border-white/20 text-sm font-semibold text-cyan-300 hover:bg-white/[0.05] active:scale-[0.98] transition-all">
            ＋ Add AI / নতুন AI যোগ করো
          </button>
          {/* Honest browser-profile info */}
          <InfoGuide language={language} compact />
        </>
      )}
    </div>
  );
}
