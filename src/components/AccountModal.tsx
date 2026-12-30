import {ShieldCheck, X} from 'lucide-react';
import {FormEvent, useEffect, useState} from 'react';
import {STRINGS, t} from '../constants/i18n';
import {SERVICE_ORDER, SERVICES} from '../constants/services';
import {AiAccount, LanguageMode, ServiceId} from '../types/account';
import {sanitizeUrl} from '../utils/storage';

interface AccountModalProps {
  open: boolean;
  mode: 'add' | 'edit';
  initialService: ServiceId;
  editingAccount: AiAccount | null;
  language: LanguageMode;
  onClose: () => void;
  onSave: (data: {
    id?: string;
    service: ServiceId;
    name: string;
    emailLabel?: string;
    note?: string;
    customUrl?: string;
  }) => void;
}

export function AccountModal({
  open,
  mode,
  initialService,
  editingAccount,
  language,
  onClose,
  onSave,
}: AccountModalProps) {
  const [service, setService] = useState<ServiceId>(initialService);
  const [name, setName] = useState('');
  const [emailLabel, setEmailLabel] = useState('');
  const [note, setNote] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (mode === 'edit' && editingAccount) {
      setService(editingAccount.service);
      setName(editingAccount.name);
      setEmailLabel(editingAccount.emailLabel ?? '');
      setNote(editingAccount.note ?? '');
      setCustomUrl(editingAccount.customUrl ?? '');
    } else {
      setService(initialService);
      setName('');
      setEmailLabel('');
      setNote('');
      setCustomUrl('');
    }
    setError(null);
  }, [open, mode, initialService, editingAccount]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError(
        t(language, 'অনুগ্রহ করে অ্যাকাউন্টের নাম লিখুন।', 'Please enter an account name.')
      );
      return;
    }

    const trimmedUrl = customUrl.trim();
    let validatedUrl: string | undefined;
    if (trimmedUrl) {
      validatedUrl = sanitizeUrl(trimmedUrl);
      if (!validatedUrl) {
        setError(
          t(
            language,
            'সঠিক http:// বা https:// লিংক লিখুন।',
            'Please enter a valid http:// or https:// URL.'
          )
        );
        return;
      }
    }

    onSave({
      id: editingAccount?.id,
      service,
      name: trimmedName,
      emailLabel: emailLabel.trim() || undefined,
      note: note.trim() || undefined,
      customUrl: validatedUrl,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm animate-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-modal-title"
    >
      <div
        className="w-full max-w-[480px] max-h-[92dvh] flex flex-col bg-[#0E111B] border border-white/10 rounded-t-[24px] sm:rounded-[24px] shadow-2xl shadow-black/70 animate-sheet overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pt-2.5 pb-1 flex justify-center sm:hidden">
          <div className="w-10 h-1 rounded-full bg-white/20" />
        </div>

        <div className="flex items-center justify-between px-5 pt-3 pb-3 border-b border-white/8">
          <h2 id="account-modal-title" className="text-lg font-display font-semibold text-white">
            {mode === 'edit'
              ? t(language, STRINGS.editAccount.bn, STRINGS.editAccount.en)
              : t(language, STRINGS.addAccount.bn, STRINGS.addAccount.en)}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(language, STRINGS.cancel.bn, STRINGS.cancel.en)}
            className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-full text-slate-400 hover:text-white hover:bg-white/8 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-5 py-4 space-y-4">
          {/* Zero-password notice */}
          <div className="flex items-start gap-3 p-3.5 rounded-[16px] bg-violet-500/10 border border-violet-400/20">
            <ShieldCheck className="w-5 h-5 text-cyan-300 shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed">
              <p className="font-semibold text-slate-100">
                {t(language, STRINGS.noPasswordNotice.bn, STRINGS.noPasswordNotice.en)}
              </p>
              <p className="text-slate-300 mt-0.5">
                {t(language, STRINGS.noPasswordDetail.bn, STRINGS.noPasswordDetail.en)}
              </p>
            </div>
          </div>

          {/* Service picker */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">
              {t(language, STRINGS.fieldService.bn, STRINGS.fieldService.en)}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {SERVICE_ORDER.map((id) => {
                const svc = SERVICES[id];
                const selected = service === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setService(id)}
                    className={`flex items-center gap-2.5 min-h-[46px] px-3 rounded-[14px] border text-left transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                      selected
                        ? `${svc.accentBorder} bg-white/10 text-white`
                        : 'border-white/8 bg-white/[0.03] text-slate-300 hover:bg-white/[0.06]'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-[9px] bg-gradient-to-br ${svc.avatarBg} text-white font-display font-bold text-xs flex items-center justify-center shrink-0`}
                    >
                      {svc.letter}
                    </span>
                    <span className="text-sm font-medium truncate">
                      {svc.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Name */}
          <div>
            <label htmlFor="acc-name" className="block text-xs font-medium text-slate-300 mb-1.5">
              {t(language, STRINGS.fieldName.bn, STRINGS.fieldName.en)}
            </label>
            <input
              id="acc-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              placeholder={t(language, STRINGS.fieldNamePlaceholder.bn, STRINGS.fieldNamePlaceholder.en)}
              maxLength={80}
              autoFocus
              className="w-full h-11 px-3.5 rounded-[14px] bg-white/[0.04] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/70 focus:ring-2 focus:ring-cyan-400/20"
            />
          </div>

          {/* Email label */}
          <div>
            <label htmlFor="acc-email" className="block text-xs font-medium text-slate-300 mb-1.5">
              {t(language, STRINGS.fieldEmail.bn, STRINGS.fieldEmail.en)}
            </label>
            <input
              id="acc-email"
              type="text"
              inputMode="email"
              autoComplete="off"
              value={emailLabel}
              onChange={(e) => setEmailLabel(e.target.value)}
              placeholder={t(language, STRINGS.fieldEmailPlaceholder.bn, STRINGS.fieldEmailPlaceholder.en)}
              maxLength={120}
              className="w-full h-11 px-3.5 rounded-[14px] bg-white/[0.04] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/70 focus:ring-2 focus:ring-cyan-400/20"
            />
          </div>

          {/* Note */}
          <div>
            <label htmlFor="acc-note" className="block text-xs font-medium text-slate-300 mb-1.5">
              {t(language, STRINGS.fieldNote.bn, STRINGS.fieldNote.en)}
            </label>
            <textarea
              id="acc-note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t(language, STRINGS.fieldNotePlaceholder.bn, STRINGS.fieldNotePlaceholder.en)}
              maxLength={240}
              className="w-full px-3.5 py-2.5 rounded-[14px] bg-white/[0.04] border border-white/10 text-sm text-white placeholder:text-slate-500 resize-none focus:outline-none focus:border-cyan-400/70 focus:ring-2 focus:ring-cyan-400/20"
            />
          </div>

          {/* Custom URL */}
          <div>
            <label htmlFor="acc-url" className="block text-xs font-medium text-slate-300 mb-1.5">
              {t(language, STRINGS.fieldCustomUrl.bn, STRINGS.fieldCustomUrl.en)}
            </label>
            <input
              id="acc-url"
              type="text"
              inputMode="url"
              autoComplete="off"
              value={customUrl}
              onChange={(e) => {
                setCustomUrl(e.target.value);
                if (error) setError(null);
              }}
              placeholder={SERVICES[service].defaultUrl}
              className="w-full h-11 px-3.5 rounded-[14px] bg-white/[0.04] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/70 focus:ring-2 focus:ring-cyan-400/20"
            />
            <p className="mt-1 text-[11px] text-slate-400">
              {t(language, STRINGS.fieldCustomUrlPlaceholder.bn, STRINGS.fieldCustomUrlPlaceholder.en)}
            </p>
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-rose-300 bg-rose-500/10 border border-rose-400/20 rounded-[12px] px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex items-center gap-2.5 pt-2 pb-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-12 rounded-[14px] bg-white/[0.06] hover:bg-white/[0.1] border border-white/10 text-sm font-medium text-slate-200 transition-colors whitespace-nowrap"
            >
              {t(language, STRINGS.cancel.bn, STRINGS.cancel.en)}
            </button>
            <button
              type="submit"
              className="flex-[1.4] h-12 rounded-[14px] bg-gradient-to-r from-violet-500 to-cyan-500 hover:from-violet-400 hover:to-cyan-400 text-sm font-semibold text-white shadow-lg shadow-violet-900/30 active:scale-[0.98] transition-all whitespace-nowrap"
            >
              {t(language, STRINGS.save.bn, STRINGS.save.en)}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
