import {AlertTriangle} from 'lucide-react';
import {useEffect} from 'react';
import {STRINGS, t} from '../constants/i18n';
import {LanguageMode} from '../types/account';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  language: LanguageMode;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  language,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-backdrop"
      onClick={onCancel}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div
        className="w-full max-w-[380px] rounded-[22px] bg-[#101320] border border-white/12 p-5 shadow-2xl shadow-black/70 animate-sheet"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-[12px] bg-rose-500/15 border border-rose-400/25 flex items-center justify-center text-rose-300 shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 id="confirm-dialog-title" className="text-base font-display font-semibold text-white">
              {title}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">{description}</p>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 h-11 rounded-[14px] bg-white/[0.06] hover:bg-white/[0.1] border border-white/10 text-sm font-medium text-slate-200 transition-colors whitespace-nowrap"
          >
            {t(language, STRINGS.cancel.bn, STRINGS.cancel.en)}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 h-11 rounded-[14px] bg-rose-500 hover:bg-rose-400 text-sm font-semibold text-white transition-colors whitespace-nowrap"
          >
            {confirmLabel ?? t(language, STRINGS.delete.bn, STRINGS.delete.en)}
          </button>
        </div>
      </div>
    </div>
  );
}
