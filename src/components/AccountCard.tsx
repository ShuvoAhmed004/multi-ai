import {Check, Copy, ExternalLink, Pencil, Trash2} from 'lucide-react';
import {STRINGS, t} from '../constants/i18n';
import {SERVICES} from '../constants/services';
import {AiAccount, LanguageMode} from '../types/account';
import {formatRelativeTime, getAccountLaunchUrl, getInitials} from '../utils/storage';

interface AccountCardProps {
  account: AiAccount;
  isActive: boolean;
  showServiceName?: boolean;
  language: LanguageMode;
  onSwitch: (account: AiAccount) => void;
  onOpen: (account: AiAccount) => void;
  onCopy: (account: AiAccount) => void;
  onEdit: (account: AiAccount) => void;
  onDelete: (account: AiAccount) => void;
}

export function AccountCard({
  account,
  isActive,
  showServiceName = false,
  language,
  onSwitch,
  onOpen,
  onCopy,
  onEdit,
  onDelete,
}: AccountCardProps) {
  const svc = SERVICES[account.service];
  const launchUrl = getAccountLaunchUrl(account);

  return (
    <article
      className={`relative rounded-[20px] p-4 transition-all duration-150 glass-surface ${
        isActive
          ? 'ring-1 ring-cyan-400/60 bg-gradient-to-br from-violet-500/14 via-[#121523]/90 to-cyan-500/10'
          : 'hover:border-white/15'
      }`}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={() => onSwitch(account)}
          aria-label={`${t(language, STRINGS.switchHere.bn, STRINGS.switchHere.en)}: ${account.name}`}
          className={`w-11 h-11 rounded-[14px] bg-gradient-to-br ${svc.avatarBg} text-white font-display font-bold text-sm flex items-center justify-center shrink-0 shadow-md shadow-black/30 active:scale-95 transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400`}
        >
          {getInitials(account.name)}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-[15px] font-display font-semibold text-white truncate">
                  {account.name}
                </h3>
                {isActive && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-300 whitespace-nowrap shrink-0">
                    <Check className="w-3.5 h-3.5" />
                    {t(language, STRINGS.active.bn, STRINGS.active.en)}
                  </span>
                )}
              </div>

              <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400 flex-wrap">
                {showServiceName && (
                  <>
                    <span className="font-medium text-slate-200">{svc.name}</span>
                    <span aria-hidden="true">·</span>
                  </>
                )}
                {account.isDemo && (
                  <>
                    <span className="text-violet-300 font-medium">
                      {t(language, STRINGS.demoLabel.bn, STRINGS.demoLabel.en)}
                    </span>
                    <span aria-hidden="true">·</span>
                  </>
                )}
                <span className="tabular-nums">
                  {formatRelativeTime(account.lastOpenedAt, language)}
                </span>
              </div>
            </div>
          </div>

          {account.emailLabel && (
            <p className="mt-1.5 text-xs text-slate-300 truncate">{account.emailLabel}</p>
          )}
          {account.note && (
            <p className="mt-1 text-xs text-slate-400 leading-relaxed line-clamp-2">{account.note}</p>
          )}
          <p className="mt-1 text-[11px] text-slate-500 truncate">{launchUrl.replace(/^https?:\/\//, '')}</p>
        </div>
      </div>

      {/* Action bar */}
      <div className="mt-3.5 pt-3 border-t border-white/7 flex items-center gap-2">
        <button
          type="button"
          onClick={() => onOpen(account)}
          className="flex-1 min-h-[42px] px-3 rounded-[13px] bg-gradient-to-r from-violet-500 to-cyan-500 hover:from-violet-400 hover:to-cyan-400 text-xs font-semibold text-white flex items-center justify-center gap-1.5 whitespace-nowrap active:scale-[0.98] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{t(language, STRINGS.open.bn, STRINGS.open.en)}</span>
        </button>

        {!isActive && (
          <button
            type="button"
            onClick={() => onSwitch(account)}
            className="min-h-[42px] px-3 rounded-[13px] bg-white/[0.06] hover:bg-white/[0.11] border border-white/8 text-xs font-medium text-slate-200 whitespace-nowrap shrink-0 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            {language === 'both' ? STRINGS.active.bn : t(language, STRINGS.switchHere.bn, STRINGS.switchHere.en)}
          </button>
        )}

        <button
          type="button"
          onClick={() => onCopy(account)}
          aria-label={t(language, STRINGS.copyLink.bn, STRINGS.copyLink.en)}
          title={t(language, STRINGS.copyLink.bn, STRINGS.copyLink.en)}
          className="min-w-[42px] min-h-[42px] rounded-[13px] bg-white/[0.05] hover:bg-white/[0.1] border border-white/8 text-slate-300 hover:text-white flex items-center justify-center shrink-0 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          <Copy className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => onEdit(account)}
          aria-label={t(language, STRINGS.edit.bn, STRINGS.edit.en)}
          title={t(language, STRINGS.edit.bn, STRINGS.edit.en)}
          className="min-w-[42px] min-h-[42px] rounded-[13px] bg-white/[0.05] hover:bg-white/[0.1] border border-white/8 text-slate-300 hover:text-white flex items-center justify-center shrink-0 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          <Pencil className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => onDelete(account)}
          aria-label={t(language, STRINGS.delete.bn, STRINGS.delete.en)}
          title={t(language, STRINGS.delete.bn, STRINGS.delete.en)}
          className="min-w-[42px] min-h-[42px] rounded-[13px] bg-white/[0.05] hover:bg-rose-500/20 border border-white/8 hover:border-rose-400/30 text-slate-300 hover:text-rose-300 flex items-center justify-center shrink-0 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </article>
  );
}
