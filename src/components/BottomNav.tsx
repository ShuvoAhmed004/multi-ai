import {Grid2x2, Home, Search, Settings} from 'lucide-react';
import {STRINGS, t} from '../constants/i18n';
import {LanguageMode, NavTab} from '../types/account';

interface BottomNavProps {
  activeTab: NavTab;
  onSelect: (tab: NavTab) => void;
  language: LanguageMode;
}

export function BottomNav({activeTab, onSelect, language}: BottomNavProps) {
  const items: Array<{id: NavTab; icon: typeof Home; bn: string; en: string}> = [
    {id: 'home', icon: Home, bn: STRINGS.navHome.bn, en: STRINGS.navHome.en},
    {id: 'services', icon: Grid2x2, bn: STRINGS.navServices.bn, en: STRINGS.navServices.en},
    {id: 'search', icon: Search, bn: STRINGS.navSearch.bn, en: STRINGS.navSearch.en},
    {id: 'settings', icon: Settings, bn: STRINGS.navSettings.bn, en: STRINGS.navSettings.en},
  ];

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] z-30 glass-surface-strong border-t border-white/10 border-x-0 border-b-0 sm:rounded-b-[28px] pb-safe"
    >
      <div className="grid grid-cols-4 h-[64px] px-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`group relative flex flex-col items-center justify-center min-h-[44px] rounded-[14px] transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 ${
                active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span
                className={`flex items-center justify-center w-11 h-7 rounded-full transition-colors duration-150 ${
                  active
                    ? 'bg-gradient-to-r from-violet-500/30 to-cyan-500/25 text-cyan-300'
                    : 'bg-transparent group-hover:bg-white/5'
                }`}
              >
                <Icon className="w-[19px] h-[19px]" strokeWidth={active ? 2.2 : 1.8} />
              </span>
              <span
                className={`mt-0.5 leading-tight truncate max-w-[92%] ${
                  language === 'both' ? 'text-[9.5px]' : 'text-[10.5px]'
                } ${active ? 'font-semibold text-white' : 'font-medium text-slate-400'}`}
              >
                {t(language, item.bn, item.en)}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
