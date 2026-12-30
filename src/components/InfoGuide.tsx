import {Info} from 'lucide-react';
import {STRINGS, t} from '../constants/i18n';
import {LanguageMode} from '../types/account';

interface InfoGuideProps {
  language: LanguageMode;
  compact?: boolean;
}

export function InfoGuide({language, compact = false}: InfoGuideProps) {
  return (
    <section
      aria-label={t(language, STRINGS.profileTipTitle.bn, STRINGS.profileTipTitle.en)}
      className={`rounded-[20px] bg-white/[0.03] border border-white/8 ${compact ? 'p-3.5' : 'p-4'}`}
    >
      <div className="flex items-start gap-3">
        <span className="w-8 h-8 rounded-[10px] bg-cyan-500/12 border border-cyan-400/20 text-cyan-300 flex items-center justify-center shrink-0 mt-0.5">
          <Info className="w-4 h-4" />
        </span>
        <div className="min-w-0">
          <h3 className="text-xs font-semibold text-slate-100">
            {t(language, STRINGS.profileTipTitle.bn, STRINGS.profileTipTitle.en)}
          </h3>
          <p className="mt-1 text-[11.5px] leading-relaxed text-slate-400">
            {t(language, STRINGS.profileTipBody.bn, STRINGS.profileTipBody.en)}
          </p>
        </div>
      </div>
    </section>
  );
}
