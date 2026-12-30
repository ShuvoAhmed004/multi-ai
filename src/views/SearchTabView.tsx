import {Search, X} from 'lucide-react';
import {useState} from 'react';
import {AccountCard} from '../components/AccountCard';
import {STRINGS, t} from '../constants/i18n';
import {SERVICE_ORDER, SERVICES} from '../constants/services';
import {AiAccount, LanguageMode, ServiceId} from '../types/account';
import {formatAccountCount} from '../utils/storage';

interface SearchTabViewProps {
  accounts: AiAccount[];
  activeAccountId: string | null;
  searchQuery: string;
  language: LanguageMode;
  onSearchChange: (q: string) => void;
  onSwitchAccount: (account: AiAccount) => void;
  onOpenAccount: (account: AiAccount) => void;
  onCopyAccount: (account: AiAccount) => void;
  onEditAccount: (account: AiAccount) => void;
  onDeleteAccount: (account: AiAccount) => void;
}

export function SearchTabView({
  accounts,
  activeAccountId,
  searchQuery,
  language,
  onSearchChange,
  onSwitchAccount,
  onOpenAccount,
  onCopyAccount,
  onEditAccount,
  onDeleteAccount,
}: SearchTabViewProps) {
  const [serviceFilter, setServiceFilter] = useState<'all' | ServiceId>('all');

  const normalized = searchQuery.trim().toLowerCase();
  const filtered = accounts
    .filter((acc) => (serviceFilter === 'all' ? true : acc.service === serviceFilter))
    .filter((acc) => {
      if (!normalized) return true;
      const svc = SERVICES[acc.service];
      return [acc.name, acc.emailLabel ?? '', acc.note ?? '', svc.name, svc.bnName]
        .join(' ')
        .toLowerCase()
        .includes(normalized);
    })
    .sort((a, b) => {
      if (a.id === activeAccountId) return -1;
      if (b.id === activeAccountId) return 1;
      return new Date(b.lastOpenedAt ?? b.createdAt).getTime() - new Date(a.lastOpenedAt ?? a.createdAt).getTime();
    });

  return (
    <div className="px-4 pt-5 pb-28 space-y-4 animate-view">
      <header>
        <h1 className="text-[22px] font-display font-bold text-white leading-tight">
          {t(language, STRINGS.navSearch.bn, STRINGS.navSearch.en)}
        </h1>
        <p className="mt-0.5 text-xs text-slate-400 tabular-nums">
          {formatAccountCount(filtered.length, language)}
        </p>
      </header>

      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={t(language, STRINGS.searchPlaceholder.bn, STRINGS.searchPlaceholder.en)}
          autoFocus
          className="w-full h-12 pl-10 pr-10 rounded-[16px] glass-surface text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label={t(language, STRINGS.cancel.bn, STRINGS.cancel.en)}
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:text-white absolute right-1.5 top-1/2 -translate-y-1/2"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Interactive service filter buttons */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4">
        <button
          type="button"
          onClick={() => setServiceFilter('all')}
          className={`min-h-[38px] px-3.5 rounded-[12px] text-xs font-semibold whitespace-nowrap shrink-0 transition-all border ${
            serviceFilter === 'all'
              ? 'bg-gradient-to-r from-violet-500/30 to-cyan-500/25 border-cyan-400/50 text-white'
              : 'bg-white/[0.04] border-white/8 text-slate-300 hover:bg-white/[0.08]'
          }`}
        >
          {t(language, STRINGS.allServices.bn, STRINGS.allServices.en)}
        </button>
        {SERVICE_ORDER.map((id) => {
          const svc = SERVICES[id];
          const active = serviceFilter === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setServiceFilter(id)}
              className={`min-h-[38px] px-3.5 rounded-[12px] text-xs font-semibold whitespace-nowrap shrink-0 transition-all border ${
                active
                  ? `${svc.accentBorder} bg-white/12 text-white`
                  : 'bg-white/[0.04] border-white/8 text-slate-300 hover:bg-white/[0.08]'
              }`}
            >
              {svc.name}
            </button>
          );
        })}
      </div>

      {filtered.length > 0 ? (
        <section className="space-y-3" aria-live="polite">
          {filtered.map((acc) => (
            <AccountCard
              key={acc.id}
              account={acc}
              isActive={acc.id === activeAccountId}
              showServiceName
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
        <div className="rounded-[20px] glass-surface p-7 text-center">
          <p className="text-sm font-semibold text-slate-200">
            {t(language, STRINGS.noResults.bn, STRINGS.noResults.en)}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {t(language, STRINGS.noResultsHint.bn, STRINGS.noResultsHint.en)}
          </p>
        </div>
      )}
    </div>
  );
}
