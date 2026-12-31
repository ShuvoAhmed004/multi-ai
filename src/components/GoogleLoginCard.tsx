import {useState} from 'react';
import {googleLogin, googleLogout, googleErrorText, type GoogleUser} from '../utils/googleAuth';

export function GoogleLoginCard({user, onToast}: {user: GoogleUser | null; onToast?: (m: string, tone?: 'success'|'error') => void}) {
  const [busy, setBusy] = useState(false);
  const login = async () => {
    setBusy(true);
    try { const u = await googleLogin(); onToast?.(`Google login হইছে: ${u.email} — backup restore হচ্ছে`); }
    catch (e) { onToast?.(googleErrorText(e), 'error'); }
    setBusy(false);
  };
  const logout = async () => { setBusy(true); try { await googleLogout(); onToast?.('Google logout হইছে'); } catch {} setBusy(false); };
  if (user) return (
    <section className="rounded-[20px] p-4 glass-surface flex items-center gap-3">
      {user.photo ? <img src={user.photo} alt="" className="w-11 h-11 rounded-full object-cover shrink-0" referrerPolicy="no-referrer" />
        : <span className="w-11 h-11 rounded-full bg-cyan-600 text-white flex items-center justify-center font-bold shrink-0">{user.name.slice(0,1).toUpperCase()}</span>}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-white truncate">{user.name}</p>
        <p className="text-xs text-slate-300 truncate">{user.email}</p>
        <p className="text-[11px] text-emerald-300">✓ Google login — সব AI account backup-এ save হচ্ছে</p>
      </div>
      <button disabled={busy} onClick={logout} className="shrink-0 rounded-[12px] bg-rose-600/90 text-white text-xs font-semibold px-3 py-2.5 disabled:opacity-50">Logout</button>
    </section>
  );
  return (
    <section className="rounded-[20px] p-4 glass-surface space-y-2.5">
      <p className="text-sm font-semibold text-white">Google Account দিয়ে Login করো</p>
      <p className="text-xs text-slate-300">Login করলে তোমার সব Muse / ChatGPT / Claude / Gemini account backup-এ থাকবে। পরে একই Gmail দিয়ে login করলেই সব automatically ফিরে আসবে।</p>
      <button disabled={busy} onClick={login} className="w-full min-h-[48px] rounded-[14px] bg-white text-slate-900 text-sm font-bold flex items-center justify-center gap-2.5 disabled:opacity-60 active:scale-[0.98] transition">
        <svg width="20" height="20" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>
        {busy ? 'Google খুলতেছে…' : 'Google দিয়ে Login / Sign in with Google'}
      </button>
    </section>
  );
}
