import {CheckCircle2, AlertCircle} from 'lucide-react';

interface ToastProps {
  message: string | null;
  tone?: 'success' | 'error';
}

export function Toast({message, tone = 'success'}: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[86px] left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-[420px] pointer-events-none flex justify-center"
    >
      <div
        className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-[14px] text-xs font-medium shadow-xl shadow-black/50 animate-toast backdrop-blur-xl border ${
          tone === 'error'
            ? 'bg-rose-950/90 border-rose-400/30 text-rose-100'
            : 'bg-[#131829]/95 border-cyan-400/30 text-slate-100'
        }`}
      >
        {tone === 'error' ? (
          <AlertCircle className="w-4 h-4 text-rose-300 shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 text-cyan-300 shrink-0" />
        )}
        <span className="truncate">{message}</span>
      </div>
    </div>
  );
}
